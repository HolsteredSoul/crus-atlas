"""Read-only source audit in an isolated background Blender process.
Never saves a .blend or exports production geometry. Outputs only beside this script.
"""
import bpy, json, hashlib, re
from pathlib import Path
from collections import Counter
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[4]
OUT = Path(__file__).resolve().parent
SOURCE = ROOT / 'output/review/source/Z-Anatomy.blend'
pin = json.loads((ROOT/'assets/source.json').read_text())
assert hashlib.sha256(SOURCE.read_bytes()).hexdigest() == pin['sha256']
scene = bpy.data.scenes.new('CRUS_Anatomy_Kickoff_ReadOnly')
bpy.context.window.scene = scene
scene.unit_settings.scale_length = .001
with bpy.data.libraries.load(str(ROOT/'assets/generated/crus-atlas.blend'), link=False) as (src, dst):
    assert 'Crus atlas' in src.collections
    dst.collections = ['Crus atlas']
atlas_collection = dst.collections[0]
scene.collection.children.link(atlas_collection)
atlas = {o.get('id', o.name): o for o in atlas_collection.all_objects}
with bpy.data.libraries.load(str(SOURCE), link=False) as (src, dst):
    inventory = sorted(src.objects)
    pattern = re.compile(r'quadratus plantae|adductor hallucis|abductor digiti minimi.*(foot|pedis)|flexor hallucis brevis|plantar interosse|flexor digiti minimi brevis.*(foot|pedis)|retinaculum|tibionavicular|plantar calcaneonavicular|dorsal interossei muscles of foot|lumbrical muscles of foot', re.I)
    candidates = [n for n in inventory if n.endswith('.r') and pattern.search(n)]
    dst.objects = candidates.copy()
source_objects = dict(zip(candidates, dst.objects))
source_collection = bpy.data.collections.new('Source candidates read only')
scene.collection.children.link(source_collection)
for obj in source_objects.values():
    while obj:
        if obj.name not in scene.objects: source_collection.objects.link(obj)
        obj.hide_viewport = False
        obj = obj.parent
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()

def app_points(obj, mesh, source):
    pts = [obj.matrix_world @ v.co for v in mesh.vertices]
    if source: pts = [Vector(((v.x+.075112879)*1000, (v.y-.035191711)*1000, v.z*1000)) for v in pts]
    return [(v.x, v.z, -v.y) for v in pts]

def bounds(pts):
    return {'min':[min(p[i] for p in pts) for i in range(3)], 'max':[max(p[i] for p in pts) for i in range(3)]} if pts else {}

def inspect(obj, source=False):
    evaluated = obj.evaluated_get(dg)
    mesh = bpy.data.meshes.new_from_object(evaluated, depsgraph=dg)
    pts = app_points(obj, mesh, source)
    parent = list(range(len(mesh.vertices)))
    def root(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]; a = parent[a]
        return a
    for e in mesh.edges:
        a,b = e.vertices; parent[root(b)] = root(a)
    groups = {}
    for v in mesh.vertices: groups.setdefault(root(v.index), []).append(v.index)
    edge_uses = Counter()
    for p in mesh.polygons:
        for edge in p.edge_keys: edge_uses[tuple(sorted(edge))] += 1
    components = []
    for indices in groups.values():
        index_set = set(indices)
        faces = [p for p in mesh.polygons if p.vertices[0] in index_set]
        if not faces: continue
        components.append({'seed':min(indices),'vertices':len(indices),'polygons':len(faces), 'faceIndices':[p.index for p in faces], **bounds([pts[i] for i in indices])})
    if not source:
        for c in components:
            membership=c.pop('faceIndices')
            c['faceIndicesSha256']=hashlib.sha256(json.dumps(membership).encode()).hexdigest()
    result = {'object':obj.name,'vertices':len(mesh.vertices),'polygons':len(mesh.polygons),
              'triangles':sum(len(p.vertices)-2 for p in mesh.polygons),
              'boundaryEdges':sum(n==1 for n in edge_uses.values()),'nonManifoldMultiEdges':sum(n>2 for n in edge_uses.values()),
              'materials':dict(Counter(mesh.materials[p.material_index].name if p.material_index<len(mesh.materials) and mesh.materials[p.material_index] else '(none)' for p in mesh.polygons)),
              'modifiers':[{'type':m.type,'name':m.name} for m in obj.modifiers],
              **bounds(pts),'components':sorted(components,key=lambda c:-c['polygons'])}
    bpy.data.meshes.remove(mesh)
    return result

audit = {'date':'2026-11-05','blender':bpy.app.version_string, 'mode':'isolated background; live Blender not accessed',
         'sourcePin':pin,'sourceObjectCount':len(inventory),'atlasCount':len(atlas),
         'coordinates':'+X medial, +Y proximal, +Z anterior; nominal mm',
         'atlas':{k:inspect(o) for k,o in atlas.items() if o.type=='MESH'},
         'candidates':{k:inspect(o,True) for k,o in source_objects.items() if o.type=='MESH'}}
(OUT/'source-object-names.txt').write_text('\n'.join(inventory),encoding='utf-8')
(OUT/'geometry-audit.json').write_text(json.dumps(audit,indent=2),encoding='utf-8')
print(json.dumps({'blender':audit['blender'],'atlasCount':len(atlas),'candidates':[{ 'name':k, 'faces':v['polygons'],'components':len(v['components'])} for k,v in audit['candidates'].items()]}))
