"""Fresh-process read-back of the staged collection, exact arrays and custom metadata."""
import bpy,json,hashlib
from pathlib import Path
from array import array
ROOT=Path(__file__).resolve().parents[4];OUT=Path(__file__).resolve().parent;STAGE=ROOT/'output/pillars/anatomy/staged'
parts=json.loads((STAGE/'catalogue.json').read_text());metadata={p['id']:p for p in parts}
with bpy.data.libraries.load(str(STAGE/'crus-atlas.blend'),link=False) as(s,t):t.collections=['Crus atlas']
objects={o['id']:o for o in t.collections[0].all_objects};assert set(objects)==set(metadata)
def digest(values,kind='f'):return hashlib.sha256(array(kind,values).tobytes()).hexdigest()
def signature(o):
    m=o.data
    return {'vertices':len(m.vertices),'faces':len(m.polygons),'positions':digest([x for v in m.vertices for x in v.co]),'loops':digest([l.vertex_index for l in m.loops],'i'),
            'faceLoops':digest([x for p in m.polygons for x in (p.loop_start,p.loop_total,p.material_index,int(p.use_smooth))],'i'),'edges':digest([x for e in m.edges for x in e.vertices],'i'),
            'colours':{a.name:{'domain':a.domain,'type':a.data_type,'hash':digest([x for c in a.data for x in c.color])} for a in m.color_attributes},
            'matrix':digest([x for row in o.matrix_world for x in row]),'sourceObjects':list(o['sourceObjects']),'source':o['source'],'representation':o['representation'],
            'hideViewport':o.hide_viewport,'hideRender':o.hide_render}
def plain(v):
    if hasattr(v,'to_dict'):return {k:plain(x) for k,x in v.to_dict().items()}
    if hasattr(v,'to_list'):return [plain(x) for x in v.to_list()]
    if isinstance(v,(list,tuple)):return [plain(x) for x in v]
    if isinstance(v,dict):return {k:plain(x) for k,x in v.items()}
    return v
old=json.loads((STAGE/'library-signatures-before.json').read_text());after={id:signature(o) for id,o in objects.items()};assert old==after
for id,o in objects.items():
    for k,v in metadata[id].items():assert plain(o[k])==v,(id,k,plain(o[k]),v)
result={'date':'2026-11-05','meshes':len(objects),'exactNativeGeometryColourTransformAndSourceSignaturesUnchanged':True,'allCatalogueFieldsMatch':True,'visibilityFlagsUnchanged':True,
        'stagedLibrarySha256':hashlib.sha256((STAGE/'crus-atlas.blend').read_bytes()).hexdigest(),'signatures':after}
(OUT/'batch2-library-readback.json').write_text(json.dumps(result,indent=2));print(json.dumps({k:v for k,v in result.items() if k!='signatures'}))
