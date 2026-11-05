"""Pinned, source-preserving contact review. Writes evidence only; no production export."""
import bpy,json,hashlib,math
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from collections import Counter
ROOT=Path(__file__).resolve().parents[4];OUT=Path(__file__).resolve().parent
TMP=ROOT/'output/pillars/anatomy';TMP.mkdir(parents=True,exist_ok=True)
BASE=ROOT/'output/pillars/batch2-baseline-20261105'
pin=json.loads((ROOT/'assets/source.json').read_text())
source=ROOT/'output/review/source/Z-Anatomy.blend'
assert hashlib.sha256(source.read_bytes()).hexdigest()==pin['sha256']
preservation={}
for item in json.loads((BASE/'hashes.json').read_text()):
    assert hashlib.sha256((BASE/item['path']).read_bytes()).hexdigest()==item['sha256'],item['path']
    if item['path'].startswith(('public/models/','assets/generated/','assets/review/')) or item['path'] in ['src/landmarks.json','src/conditions.ts']:
        assert hashlib.sha256((ROOT/item['path']).read_bytes()).hexdigest()==item['sha256'],item['path']
        preservation[item['path']]=item['sha256']
scene=bpy.data.scenes.new('CRUS_Batch2_Plant ar_Review'.replace(' ',''));bpy.context.window.scene=scene
with bpy.data.libraries.load(str(BASE/'assets/generated/crus-atlas.blend'),link=False) as(s,t):t.collections=['Crus atlas']
scene.collection.children.link(t.collections[0]);atlas={o['id']:o for o in t.collections[0].all_objects}
with bpy.data.libraries.load(str(source),link=False) as(s,t):t.objects=['Plantar interossei muscles.r']
original=t.objects[0];o=original
while o:
    if o.name not in scene.objects:scene.collection.objects.link(o)
    o.hide_viewport=False;o=o.parent
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
mesh=bpy.data.meshes.new_from_object(original.evaluated_get(dg),depsgraph=dg)
points=[]
for v in mesh.vertices:
    w=original.matrix_world@v.co;points.append(Vector(((w.x+.075112879)*1000,w.z*1000,-(w.y-.035191711)*1000)))
faces=[list(p.vertices) for p in mesh.polygons]
assert (len(points),len(faces))==(627,1242)
assert all(len(f)==3 for f in faces)
adj=[set() for _ in points]
for f in faces:
    for a,b in zip(f,f[1:]+f[:1]):adj[a].add(b);adj[b].add(a)
comp={};components=[]
for i in range(len(points)):
    if i in comp:continue
    visited={i};stack=[i]
    while stack:
        for j in adj[stack.pop()]-visited:visited.add(j);stack.append(j)
    for j in visited:comp[j]=i
    components.append({'seed':i,'vertexIndices':sorted(visited),'faceIndices':[j for j,f in enumerate(faces) if f[0] in visited]})
assert len(components)==3
ct=BVHTree.FromPolygons(points,faces,all_triangles=True)
dirs=[Vector(v).normalized() for v in [(1,.137,.319),(.213,1,.431),(.331,.271,1)]]
def is_inside(tree,p,direction):
    pos=p.copy();count=0
    for _ in range(200):
        hit,n,index,d=tree.ray_cast(pos,direction,3000)
        if hit is None:return count%2==1
        count+=1;pos=hit+direction*1e-4
    raise RuntimeError('Ray count overflow')
def serial(v):return [round(float(x),6) for x in v]
def bounds(pts):return {'min':[min(v[i] for v in pts) for i in range(3)],'max':[max(v[i] for v in pts) for i in range(3)]}
summary={'sourcePin':pin,'date':'2026-11-05','coordinates':'+X medial,+Y proximal,+Z anterior; nominal mm','baselinePreserved':preservation,
         'candidate':{'sourceObject':'Plantar interossei muscles.r','vertices':627,'faces':1242,'components':components,'bounds':bounds(points),
         'sourceMaterials':dict(Counter(mesh.materials[p.material_index].name for p in mesh.polygons)),
         'positionsSha256':hashlib.sha256(json.dumps([list(p) for p in points]).encode()).hexdigest(),
         'facesSha256':hashlib.sha256(json.dumps(faces).encode()).hexdigest()},'screen':{},'interfaces':{}}
section_data={'candidatePoints':[list(p) for p in points],'candidateFaces':faces,'components':components,'bones':{}}
for id,o in atlas.items():
    o.data.calc_loop_triangles();vs=[Vector((p.x,p.z,-p.y)) for p in [o.matrix_world@v.co for v in o.data.vertices]]
    tris=[list(t.vertices) for t in o.data.loop_triangles];bt=BVHTree.FromPolygons(vs,tris,all_triangles=True)
    pairs=ct.overlap(bt)
    summary['screen'][id]={'type':o.get('type'),'representation':o.get('representation'),'trianglePairs':len(pairs)}
    if not pairs:continue
    source_faces=sorted({a for a,b in pairs});target_tris=sorted({b for a,b in pairs})
    member_vertices=sorted({v for f in source_faces for v in faces[f]})
    record={'pairs':[{'sourceFace':a,'targetLoopTriangle':b,'targetPolygon':o.data.loop_triangles[b].polygon_index} for a,b in pairs],
            'sourceFaces':source_faces,'sourceComponents':sorted({comp[faces[f][0]] for f in source_faces}),
            'candidatePatchBounds':bounds([points[i] for i in member_vertices]),
            'targetPatchBounds':bounds([vs[i] for t in target_tris for i in tris[t]])}
    if o.get('type')=='bone':
        edgeuses=Counter(tuple(sorted((a,b))) for f in tris for a,b in zip(f,f[1:]+f[:1]))
        record['targetBoundaryEdges']=sum(c==1 for c in edgeuses.values())
        record['targetMultiEdges']=sum(c>2 for c in edgeuses.values())
        inside=[];ambiguous=[]
        samples=[('vertex',i,p) for i,p in enumerate(points)]+[('faceCentroid',i,sum((points[j] for j in f),Vector())/3) for i,f in enumerate(faces)]
        for kind,i,p in samples:
            near,normal,ti,dist=bt.find_nearest(p)
            # Skip distant points, which cannot explain an interface contact.
            if dist>12:continue
            votes=[is_inside(bt,p,d) for d in dirs]
            item={'kind':kind,'index':i,'component':comp[i if kind=='vertex' else faces[i][0]],'point':serial(p),'depthMm':round(dist,6),'nearestTargetPoint':serial(near),'targetLoopTriangle':ti,'targetPolygon':o.data.loop_triangles[ti].polygon_index}
            if any(votes)!=all(votes):ambiguous.append(item)
            if sum(votes)>=2:inside.append(item)
        record['insideSamples']=inside;record['ambiguousRaySamples']=ambiguous
        record['maxSampledDepthMm']=max([x['depthMm'] for x in inside],default=0)
        record['deepestSample']=max(inside,key=lambda x:x['depthMm']) if inside else None
        section_data['bones'][id]={'points':[list(p) for p in vs],'faces':tris,'interface':record}
    summary['interfaces'][id]=record
(OUT/'batch2-interface-audit.json').write_text(json.dumps(summary,indent=2))
(TMP/'batch2-section-geometry.json').write_text(json.dumps(section_data))
(TMP/'batch2-candidate-exact.json').write_text(json.dumps({'points':[list(p) for p in points],'faces':faces,'components':components}))
print(json.dumps({'screened':len(atlas),'contacts':{id:{'pairs':len(r['pairs']),'components':r['sourceComponents'],'maxSampledDepthMm':r.get('maxSampledDepthMm'),'ambiguousRays':len(r.get('ambiguousRaySamples',[]))} for id,r in summary['interfaces'].items()},'baselineProtected':True}))
