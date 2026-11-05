"""Update collection custom properties only, staging outside production for read-back."""
import bpy,json,hashlib
from pathlib import Path
from array import array
ROOT=Path(__file__).resolve().parents[4];OUT=Path(__file__).resolve().parent
BASE=ROOT/'output/pillars/batch2-baseline-20261105';STAGE=ROOT/'output/pillars/anatomy/staged'
parts=json.loads((STAGE/'catalogue.json').read_text());metadata={p['id']:p for p in parts}
assert hashlib.sha256((ROOT/'src/catalogue.ts').read_bytes()).hexdigest()=='60828aae7ace97d77e3e07e2665bca373159e307a32dac9d21586acd242e3557'
with bpy.data.libraries.load(str(BASE/'assets/generated/crus-atlas.blend'),link=False) as(s,t):t.collections=['Crus atlas']
collection=t.collections[0];objects={o['id']:o for o in collection.all_objects};assert set(objects)==set(metadata)
def digest(values,kind='f'):
    return hashlib.sha256(array(kind,values).tobytes()).hexdigest()
def signature(o):
    m=o.data
    return {'vertices':len(m.vertices),'faces':len(m.polygons),
            'positions':digest([x for v in m.vertices for x in v.co]),
            'loops':digest([l.vertex_index for l in m.loops],'i'),
            'faceLoops':digest([x for p in m.polygons for x in (p.loop_start,p.loop_total,p.material_index,int(p.use_smooth))],'i'),
            'edges':digest([x for e in m.edges for x in e.vertices],'i'),
            'colours':{a.name:{'domain':a.domain,'type':a.data_type,'hash':digest([x for c in a.data for x in c.color])} for a in m.color_attributes},
            'matrix':digest([x for row in o.matrix_world for x in row]),
            'sourceObjects':list(o['sourceObjects']),'source':o['source'],'representation':o['representation'],
            'hideViewport':o.hide_viewport,'hideRender':o.hide_render}
before={id:signature(o) for id,o in objects.items()}
for id,o in objects.items():
    for key,value in metadata[id].items():o[key]=value
assert before=={id:signature(o) for id,o in objects.items()}
bpy.data.libraries.write(str(STAGE/'crus-atlas.blend'),{collection},path_remap='RELATIVE',fake_user=True,compress=True)
(STAGE/'library-signatures-before.json').write_text(json.dumps(before,indent=2))
print('Staged metadata-only Crus atlas collection, retaining all 94 geometry signatures')
