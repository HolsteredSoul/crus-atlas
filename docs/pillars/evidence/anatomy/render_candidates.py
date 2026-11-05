"""Disposable source/atlas renders and collision screening; no production writes."""
import runpy, math, os
from mathutils.bvhtree import BVHTree
g=runpy.run_path(str(__import__('pathlib').Path(__file__).with_name('inspect_source.py')))
globals().update({k:v for k,v in g.items() if not k.startswith('__')})
scene.render.engine='CYCLES'
scene.cycles.samples=16
scene.render.resolution_x=1100; scene.render.resolution_y=850; scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('AuditWorld');scene.world.use_nodes=True
background=next(n for n in scene.world.node_tree.nodes if n.type=='BACKGROUND')
background.inputs[0].default_value=(.06,.08,.10,1);background.inputs[1].default_value=.6
scene.view_settings.view_transform='AgX'
palette=json.loads((ROOT/'src/tissue-palette.json').read_text())
def material(name,colour):
    m=bpy.data.materials.new(name);m.use_nodes=True
    n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    h=colour.lstrip('#');n.inputs['Base Color'].default_value=tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    n.inputs['Roughness'].default_value=.7
    return m
mats={k:material('Audit '+k,c) for k,c in palette.items()}
candidate_meshes={}
for name,obj in source_objects.items():
    ev=obj.evaluated_get(dg);mesh=bpy.data.meshes.new_from_object(ev,depsgraph=dg)
    types=['tendon' if p.material_index<len(mesh.materials) and mesh.materials[p.material_index] and 'tendon' in mesh.materials[p.material_index].name.lower() else 'muscle' for p in mesh.polygons]
    for v in mesh.vertices:
        w=obj.matrix_world @ v.co;v.co=((w.x+.075112879)*1000,(w.y-.035191711)*1000,w.z*1000)
    mesh.materials.clear();mesh.materials.append(mats['muscle']);mesh.materials.append(mats['tendon'])
    for p,t in zip(mesh.polygons,types):p.material_index=1 if t=='tendon' else 0;p.use_smooth=True
    copy=bpy.data.objects.new('Review '+name,mesh);scene.collection.objects.link(copy);candidate_meshes[name]=copy
for obj in scene.objects:obj.hide_render=True
def point(p):return Vector((p[0],-p[2],p[1]))
cam=bpy.data.objects.new('Audit camera',bpy.data.cameras.new('Audit camera'));scene.collection.objects.link(cam);scene.camera=cam
cam.data.type='ORTHO';cam.data.clip_end=10000
lights=[]
for i,(pos,energy) in enumerate([((-300,500,400),2.2),((250,250,-400),1.3),((0,-450,150),1.5)]):
    light=bpy.data.objects.new('Audit light '+str(i),bpy.data.lights.new('Audit light '+str(i),'SUN'));scene.collection.objects.link(light)
    light.data.energy=energy;light.data.angle=.2;light.location=point(pos);lights.append(light)
def render(name,ids,candidates,target,direction,scale):
    wanted=os.environ.get('CRUS_ANATOMY_RENDER_ONLY')
    if wanted and name not in wanted.split(','):return
    for obj in scene.objects:obj.hide_render=True
    for id in ids:atlas[id].hide_render=False
    for name_ in candidates:candidate_meshes[name_].hide_render=False
    for light in lights:
        light.hide_render=False;light.rotation_euler=(point(target)-light.location).to_track_quat('-Z','Y').to_euler()
    cam.location=point(target)+point(direction);cam.rotation_euler=(point(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=scale
    scene.render.filepath=str(OUT/(name+'.png'));bpy.ops.render.render(write_still=True,scene=scene.name)

footbones=['calcaneus','talus','navicular','cuboid','medial_cuneiform','intermediate_cuneiform','lateral_cuneiform','sesamoids']+['metatarsal_'+str(i) for i in range(1,6)]+['toe_'+str(i)+'_'+seg for i in range(1,6) for seg in ['proximal','middle','distal'] if not(i==1 and seg=='middle')]
qp='Quadratus plantae muscle.r';pi='Plantar interossei muscles.r'
render('quadratus-sole',footbones+['fdl_tendon','fhl_tendon','foot_lumbricals'],[qp],[-18,30,40],[0,-650,60],250)
render('quadratus-medial',footbones+['fdl_tendon','fhl_tendon'],[qp],[-10,28,18],[400,-200,50],175)
render('plantar-interossei-sole',footbones+['foot_interossei'],[pi],[-25,27,87],[0,-650,30],150)
render('lumbrical-coverage',footbones+['fdl_tendon','foot_lumbricals'],[],[-25,25,83],[0,-650,30],175)
render('quadratus-layer-context',footbones+['fdl_tendon','fhl_tendon','flexor_digitorum_brevis','abductor_hallucis','plantar_aponeurosis'],[qp],[-15,25,40],[450,-400,10],250)
render('plantar-interossei-isolated',footbones,[pi],[-34,27,84],[0,-650,30],145)
render('plantar-interossei-oblique',footbones,[pi],[-34,27,84],[-300,-450,120],145)

def tree(o):
    o.data.calc_loop_triangles();vs=[o.matrix_world@v.co for v in o.data.vertices]
    tris=[list(t.vertices) for t in o.data.loop_triangles]
    return BVHTree.FromPolygons(vs,tris,all_triangles=True),vs
screen={}
for name in [qp,pi]:
    obj=candidate_meshes[name];ct,vs=tree(obj)
    targets=footbones+['fdl_tendon','fhl_tendon','foot_interossei','foot_lumbricals','flexor_digitorum_brevis','plantar_aponeurosis','abductor_hallucis']
    screen[name]={}
    for id in targets:
        bt,_=tree(atlas[id]);hits=ct.overlap(bt)
        near=[bt.find_nearest(v) for v in vs];best=min(range(len(vs)),key=lambda i:near[i][3])
        p,n,face,dist=near[best]
        screen[name][id]={'intersectingTrianglePairs':len(hits),'minVertexToSurfaceMm':dist,'candidateVertex':best,
                         'candidatePointApp':[vs[best].x,vs[best].z,-vs[best].y],'targetPointApp':[p.x,p.z,-p.y],
                         'targetLoopTriangle':face,'verticesWithinHalfMm':sum(v[3]<=.5 for v in near),
                         'verticesWithinOneMm':sum(v[3]<=1 for v in near)}
        if hits:
            ids=sorted({i for pair in hits for i in obj.data.loop_triangles[pair[0]].vertices})
            hitpts=[(vs[i].x,vs[i].z,-vs[i].y) for i in ids]
            screen[name][id]['intersectionCandidateBoundsApp']=bounds(hitpts)
            screen[name][id]['candidateTriangleIndices']=sorted({pair[0] for pair in hits})
(OUT/'candidate-contact-screen.json').write_text(json.dumps(screen,indent=2),encoding='utf-8')
print('Finished review renders and triangle-intersection screen. Intersections are candidates for review, not automatically defects.')
