"""Recheck pinned foot-marker registration without modifying the registry."""
import bpy,json,hashlib
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
OUT=Path(__file__).resolve().parent;ROOT=OUT.parents[3]
with bpy.data.libraries.load(str(ROOT/'assets/generated/crus-atlas.blend'),link=False) as (s,t):t.collections=['Crus atlas']
objects={o.get('id'):o for o in t.collections[0].all_objects}
landmarks=json.loads((ROOT/'src/landmarks.json').read_text())
pinned=json.loads((ROOT/'assets/review/foot-clinical-registration.json').read_text())
result={'glbSha256':hashlib.sha256((ROOT/'public/models/right-lower-leg.glb').read_bytes()).hexdigest(),'checks':{}}
assert result['glbSha256']==pinned['glbSha256']
for id,r in pinned['regions'].items():
    o=objects[r['partId']];pts=[Vector((v.co.x,v.co.z,-v.co.y)) for v in o.data.vertices]
    tree=BVHTree.FromPolygons(pts,[list(p.vertices) for p in o.data.polygons])
    p,n,face,d=tree.find_nearest(Vector(r['target']))
    if r['method']=='internal':p=Vector(r['target'])
    actual=[round(x,3) for x in p]
    assert actual==r['position']==landmarks[id][0]['position'],id
    assert face==r['nearestSourceFace'],id
    centre_dist=tree.find_nearest(Vector(actual))[3]
    result['checks'][id]={'partId':r['partId'],'position':actual,'method':r['method'],'matchesPinnedFaceAndPosition':True,'centreDistanceToSurfaceMm':centre_dist}
(OUT/'marker-recheck.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result))
