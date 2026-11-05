"""Read-only FHB candidate audit. Run with isolated Blender --background --factory-startup.
Writes only this evidence folder and ignored output/pillars/anatomy/batch3.
"""
import bpy, json, hashlib
from pathlib import Path
from collections import Counter
from mathutils import Vector
from mathutils.bvhtree import BVHTree

OUT=Path(__file__).resolve().parent
ROOT=OUT.parents[4]
TMP=ROOT/'output/pillars/anatomy/batch3'
TMP.mkdir(parents=True,exist_ok=True)
def digest(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
protected=['src/catalogue.ts','src/conditions.ts','src/landmarks.json','assets/source.json',
    'assets/supplements.json','assets/unresolved.json','public/models/right-lower-leg.glb',
    'public/models/manifest.json','public/models/partition-audit.json',
    'assets/generated/crus-atlas.blend','assets/review/foot-clinical-registration.json']
before={p:digest(ROOT/p) for p in protected}
pin=json.loads((ROOT/'assets/source.json').read_text())
source=ROOT/'output/review/source/Z-Anatomy.blend'
assert digest(source)==pin['sha256']
scene=bpy.data.scenes.new('CRUS_Batch3_FHB_review')
bpy.context.window.scene=scene
with bpy.data.libraries.load(str(ROOT/'assets/generated/crus-atlas.blend'),link=False) as(s,t):
    t.collections=['Crus atlas']
scene.collection.children.link(t.collections[0])
atlas={o['id']:o for o in t.collections[0].all_objects if o.type=='MESH'}
assert len(atlas)==94
names={'medial':'Medial head of flexor hallucis brevis.r','lateral':'Lateral head of flexor hallucis brevis.r'}
# Independent registration control: use the accepted first metatarsal's original object.
control_name='First metatarsal bone.r'
with bpy.data.libraries.load(str(source),link=False) as(s,t):
    inventory=set(s.objects)
    assert all(n in inventory for n in names.values())
    controls=[n for n in s.objects if 'metatarsal' in n.lower() and n.endswith('.r')]
    if control_name not in inventory:
        control_name=next(n for n in controls if n.lower().startswith('1st'))
    t.objects=list(names.values())+[control_name]
originals=t.objects[:]
for original in originals:
    o=original
    while o:
        if o.name not in scene.objects:scene.collection.objects.link(o)
        o.hide_viewport=False
        o=o.parent
bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get()
def serial(v):return [round(float(x),6) for x in v]
def bounds(points):return {'min':[min(p[i] for p in points) for i in range(3)],'max':[max(p[i] for p in points) for i in range(3)]}
def topology(faces):
    edges=Counter(tuple(sorted((a,b))) for f in faces for a,b in zip(f,f[1:]+f[:1]))
    return {'boundaryEdges':sum(n==1 for n in edges.values()),'multiUseEdges':sum(n>2 for n in edges.values())}
def geometry(o,is_source=False):
    m=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg) if is_source else o.data
    m.calc_loop_triangles()
    world=[o.matrix_world@v.co for v in m.vertices]
    vs=[Vector(((p.x+.075112879)*1000,p.z*1000,-(p.y-.035191711)*1000)) for p in world] if is_source else [Vector((p.x,p.z,-p.y)) for p in world]
    faces=[list(p.vertices) for p in m.polygons]
    tris=[list(t.vertices) for t in m.loop_triangles]
    ti=[t.polygon_index for t in m.loop_triangles]
    adj=[set() for p in vs]
    for f in faces:
        for a,b in zip(f,f[1:]+f[:1]):adj[a].add(b);adj[b].add(a)
    seen=set();comps=[]
    for i in range(len(vs)):
        if i in seen:continue
        part={i};stack=[i]
        while stack:
            for j in adj[stack.pop()]-part:part.add(j);stack.append(j)
        seen|=part
        comps.append({'seed':i,'vertexIndices':sorted(part),'faceIndices':[j for j,f in enumerate(faces) if f[0] in part],
                      'bounds':bounds([vs[j] for j in part])})
    mats={str(i):m.name for i,m in enumerate(m.materials)}
    return {'points':[list(v) for v in vs],'faces':faces,'triangles':tris,'triangleToPolygon':ti,
            'materialByPolygon':[p.material_index for p in m.polygons],'materials':mats,'components':comps,
            'bounds':bounds(vs),'topology':topology(faces)}
raw={k:geometry(atlas[k]) for k in atlas}
candidates={k:geometry(o,True) for k,o in zip(names,originals[:2])}
control=geometry(originals[2],True)
assert control['faces']==raw['metatarsal_1']['faces']
registration=max((Vector(a)-Vector(b)).length for a,b in zip(control['points'],raw['metatarsal_1']['points']))
assert len(control['points'])==len(raw['metatarsal_1']['points']) and registration<.001
trees={k:BVHTree.FromPolygons(g['points'],g['triangles'],all_triangles=True) for k,g in raw.items()}
trees.update({k:BVHTree.FromPolygons(g['points'],g['triangles'],all_triangles=True) for k,g in candidates.items()})
dirs=[Vector(v).normalized() for v in [(1,.137,.319),(.213,1,.431),(.331,.271,1)]]
def inside(tree,p,direction):
    pos=p.copy();count=0
    for _ in range(200):
        hit,n,index,d=tree.ray_cast(pos,direction,3000)
        if hit is None:return count%2==1
        count+=1;pos=hit+direction*1e-4
    raise RuntimeError('Ray overflow')
def brief(g):
    return {k:g[k] for k in ['bounds','components','topology','materials']}|{
        'vertices':len(g['points']),'polygons':len(g['faces']),'triangles':len(g['triangles']),
        'materialPolygonCounts':dict(Counter(g['materials'][str(i)] for i in g['materialByPolygon'])),
        'positionsSha256':hashlib.sha256(json.dumps(g['points']).encode()).hexdigest(),
        'facesSha256':hashlib.sha256(json.dumps(g['faces']).encode()).hexdigest()}
def crossing_point(g,target,pairs):
    # Find a segment/triangle crossing, not merely a triangle centroid near contact.
    for a,b in sorted(pairs,key=lambda ab:sum(g['points'][j][2] for j in g['triangles'][ab[0]])):
        av=[Vector(g['points'][j]) for j in g['triangles'][a]]
        bv=[Vector(target['points'][j]) for j in target['triangles'][b]]
        for edge_tri,face_tri in [(av,bv),(bv,av)]:
            for start,end in zip(edge_tri,edge_tri[1:]+edge_tri[:1]):
                direction=end-start;e1=face_tri[1]-face_tri[0];e2=face_tri[2]-face_tri[0]
                h=direction.cross(e2);det=e1.dot(h)
                if abs(det)<1e-9:continue
                s=start-face_tri[0];u=s.dot(h)/det;q=s.cross(e1);v=direction.dot(q)/det
                t=e2.dot(q)/det
                if u>=-1e-6 and v>=-1e-6 and u+v<=1+1e-6 and -1e-6<=t<=1+1e-6:
                    hit=start+direction*t
                    return {'point':serial(hit),'sourceTriangle':a,'sourcePolygon':g['triangleToPolygon'][a],
                            'targetTriangle':b,'targetPolygon':target['triangleToPolygon'][b]}
    return None
audit={'date':'2026-11-05','blender':bpy.app.version_string,'mode':'isolated background; live scene not accessed',
       'sourcePin':pin,'sourceObjectCount':len(inventory),'atlasCount':len(atlas),
       'coordinates':'+X medial,+Y proximal,+Z anterior; nominal millimetres',
       'registrationControl':{'sourceObject':control_name,'targetId':'metatarsal_1','topologyEqual':True,'maxVertexDifferenceMm':registration},
       'candidates':{},'preservationBefore':before}
key_targets=['fhl_tendon','sesamoids','toe_1_proximal','metatarsal_1','cuboid','lateral_cuneiform','medial_cuneiform','tp_tendon','abductor_hallucis']
for key,g in candidates.items():
    item=brief(g)|{'sourceObject':names[key],'modifiers':[{'name':m.name,'type':m.type,'viewport':m.show_viewport} for m in originals[list(names).index(key)].modifiers],
                  'screen':{},'interfaces':{},'nearestKeyTargets':{}}
    vs=[Vector(v) for v in g['points']]
    samples=[('vertex',i,p) for i,p in enumerate(vs)]+[('faceCentroid',i,sum((vs[j] for j in f),Vector())/len(f)) for i,f in enumerate(g['faces'])]
    for id,target in (raw|candidates).items():
        if id==key:continue
        tree=trees[id];pairs=trees[key].overlap(tree)
        representation=atlas[id].get('representation') if id in atlas else 'candidate'
        kind=atlas[id].get('type') if id in atlas else 'muscle'
        item['screen'][id]={'trianglePairs':len(pairs),'type':kind,'representation':representation}
        if id in key_targets:
            near=min(({'sourceVertex':i,'point':serial(p),'targetPoint':serial(tree.find_nearest(p)[0]),'distanceMm':tree.find_nearest(p)[3]} for i,p in enumerate(vs)),key=lambda x:x['distanceMm'])
            item['nearestKeyTargets'][id]=near
        if not pairs and id not in key_targets:continue
        rec={'pairs':[{'sourceTriangle':a,'sourcePolygon':g['triangleToPolygon'][a],'targetTriangle':b,'targetPolygon':target['triangleToPolygon'][b]} for a,b in pairs],
             'sourcePolygons':sorted({g['triangleToPolygon'][a] for a,b in pairs}),'targetTopology':target['topology']}
        if pairs:
            rec['crossingSample']=crossing_point(g,target,pairs)
            rec['sourcePatchBounds']=bounds([vs[j] for a,b in pairs for j in g['triangles'][a]])
        closed=target['topology']['boundaryEdges']==0 and target['topology']['multiUseEdges']==0
        rec['insideMethod']='three-ray majority, every source vertex and polygon centroid within 12 nominal mm' if closed else 'not applied: target not closed manifold'
        enclosed=[];ambiguous=[]
        if closed:
            for sk,si,p in samples:
                near,normal,ti,dist=tree.find_nearest(p)
                if dist>12:continue
                votes=[inside(tree,p,d) for d in dirs]
                if sum(votes)<2 and len(set(votes))==1:continue
                entry={'kind':sk,'index':si,'point':serial(p),'depthMm':round(dist,6),'votes':votes,
                       'nearestTargetPoint':serial(near),'targetTriangle':ti,'targetPolygon':target['triangleToPolygon'][ti]}
                if sum(votes)>=2:enclosed.append(entry)
                if len(set(votes))>1:ambiguous.append(entry)
        rec.update(insideSamples=enclosed,ambiguousRaySamples=ambiguous,maxSampledDepthMm=max([s['depthMm'] for s in enclosed],default=0),
                   deepestSample=max(enclosed,key=lambda s:s['depthMm']) if enclosed else None)
        item['interfaces'][id]=rec
    audit['candidates'][key]=item
after={p:digest(ROOT/p) for p in protected}
assert before==after
audit['preservationAfter']=after
audit['allProtectedBytesUnchanged']=True
(OUT/'fhb-audit.json').write_text(json.dumps(audit,indent=2))
(TMP/'geometry.json').write_text(json.dumps({'candidates':candidates,'atlas':raw}))
print(json.dumps({'registration':audit['registrationControl'],'candidates':{k:{'vertices':r['vertices'],'polygons':r['polygons'],'materials':r['materialPolygonCounts'],
    'contacts':{i:{'pairs':len(v['pairs']),'depth':v['maxSampledDepthMm'],'ambiguous':len(v['ambiguousRaySamples'])} for i,v in r['interfaces'].items() if v['pairs'] or v['insideSamples']}} for k,r in audit['candidates'].items()},'unchanged':True}))
