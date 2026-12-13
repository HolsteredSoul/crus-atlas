"""Read serialized Blender libraries back and verify membership and hidden layers."""
import bpy, json, os, sys
from pathlib import Path
root=Path(os.environ.get('CRUS_ROOT',str(Path(__file__).resolve().parent.parent)))
forearm='--' in sys.argv and sys.argv[sys.argv.index('--')+1:]==['forearm']
catalogue_file='forearm.json' if forearm else 'catalogue.json'
parts=json.loads((root/'output/review'/catalogue_file).read_text(encoding='utf-8-sig'))
libraries=[('assets/generated/right-forearm.blend','Right forearm')] if forearm else [
 ('assets/generated/crus-atlas.blend','Crus atlas'),
 ('assets/review/ligament-candidates.blend','Unaccepted ligament candidates')]
for relative,name in libraries:
 with bpy.data.libraries.load(str(root/relative),link=False) as (src,dst):
  assert name in src.collections,(relative,src.collections)
  dst.collections=[name]
 objects=list(dst.collections[0].all_objects);ids={o.get('id') for o in objects}
 assert len(ids)==len(objects),'Duplicate IDs in editable library'
 if name!='Unaccepted ligament candidates':
  assert ids=={p['id'] for p in parts}
  for obj in objects:
   assert len(obj.data.polygons)>0 and 'Color' in obj.data.color_attributes
   part=next(p for p in parts if p['id']==obj['id'])
   if forearm:
    for key in ('displayName','description','action','coverage'):
     assert obj[key]==part[key],(obj['id'],key)
    assert obj['provenance'].to_dict()==part['provenance'],obj['id']
    assert [ref.to_dict() for ref in obj['teachingReferences']]==part['teachingReferences'],obj['id']
   hidden=part.get('defaultHidden',part['type'] in ['fascia','joint','sheath'] or part['id']=='tibial_cartilage')
   assert obj.hide_viewport==hidden,(obj['id'],'visibility mismatch')
 else:assert ids=={'candidate_spring','tibia','fibula','talus','calcaneus','navicular','deltoid','syndesmosis','interosseous_membrane'}
 print('Verified editable library:',relative,len(objects),'objects')
