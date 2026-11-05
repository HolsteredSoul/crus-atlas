"""After geometry preservation proofs, refresh only the registration GLB checksum."""
import bpy,json,hashlib
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ROOT=Path(__file__).resolve().parents[4];OUT=Path(__file__).resolve().parent;BASE=ROOT/'output/pillars/batch2-baseline-20261105'
proof=json.loads((OUT/'batch2-final-geometry-proof.json').read_text());assert proof['allOriginalDecodedArraysAndTransformsIdentical'] and proof['originalMeshes']==proof['currentMeshes']==94
libraryproof=json.loads((OUT/'batch2-library-readback.json').read_text());assert libraryproof['exactNativeGeometryColourTransformAndSourceSignaturesUnchanged']
assert hashlib.sha256((ROOT/'assets/generated/crus-atlas.blend').read_bytes()).hexdigest()==libraryproof['stagedLibrarySha256']
for p in ['src/conditions.ts','src/landmarks.json','public/models/partition-audit.json','public/models/manifest.json']:
    assert (ROOT/p).read_bytes()==(BASE/p).read_bytes(),p
with bpy.data.libraries.load(str(ROOT/'assets/generated/crus-atlas.blend'),link=False) as(s,t):t.collections=['Crus atlas']
objects={o['id']:o for o in t.collections[0].all_objects};markers=json.loads((ROOT/'src/landmarks.json').read_text())
baseline=json.loads((BASE/'assets/review/foot-clinical-registration.json').read_text());audit=json.loads((ROOT/'assets/review/foot-clinical-registration.json').read_text());assert audit==baseline
checks={}
for id,r in audit['regions'].items():
    o=objects[r['partId']];vs=[Vector((v.co.x,v.co.z,-v.co.y)) for v in o.data.vertices];bt=BVHTree.FromPolygons(vs,[list(p.vertices) for p in o.data.polygons])
    p,n,face,d=bt.find_nearest(Vector(r['target']));pos=[round(x,3) for x in (Vector(r['target']) if r['method']=='internal' else p)]
    assert pos==r['position']==markers[id][0]['position'],id
    assert face==r['nearestSourceFace'],id
    assert round(d,4)==r['targetDistanceMm'],id
    checks[id]={'position':pos,'sourceFace':face,'targetDistanceMm':round(d,4),'method':r['method'],'unchanged':True}
newhash=hashlib.sha256((ROOT/'public/models/right-lower-leg.glb').read_bytes()).hexdigest();assert newhash==proof['currentGlb']
audit['glbSha256']=newhash;assert audit['regions']==baseline['regions']
(ROOT/'assets/review/foot-clinical-registration.json').write_text(json.dumps(audit,indent=2)+'\n')
result={'date':'2026-11-05','markerInstances':sum(len(v) for v in markers.values()),'allLandmarkBytesUnchanged':True,'conditionBytesUnchanged':True,'manifestBytesUnchanged':True,'partitionAuditBytesUnchanged':True,
        'onlyRegistrationFieldChanged':'glbSha256','oldGlbSha256':baseline['glbSha256'],'newGlbSha256':newhash,'sixFootRegistrations':checks}
(OUT/'batch2-marker-preservation.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items() if k!='sixFootRegistrations'}))
