"""Project teaching targets onto the saved, unmodified right forearm surfaces.

Run in a clean background Blender process. Atlas coordinates in millimetres
are X medial, Y proximal and Z anterior. The scales are symbol radii only.
"""
import hashlib
import json
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

root = Path(__file__).resolve().parents[1]
with bpy.data.libraries.load(str(root / 'assets/generated/right-forearm.blend'), link=False) as (_, data):
    data.collections = ['Right forearm']
meshes = {obj['id']: obj.data for obj in data.collections[0].all_objects}

# Clinical ID, anchor, reviewed surface target, symbol radii, colour key, tissue.
# No artificial nerve, pulley, bursa, tendon sheath or fracture line is generated.
targets = [
    ('tennis_elbow', 'extensor_carpi_radialis_brevis', [6, 410, -50], [5, 9, 5], 'tendinopathy', 'tendon'),
    ('golfers_elbow', 'flexor_carpi_radialis', [59, 410, -27], [5, 8, 5], 'tendinopathy', 'tendon'),
    ('cubital_tunnel', 'humerus_distal', [66, 405, -43], [6, 8, 5], 'landmark', 'bone'),
    ('radial_head_fracture', 'radius', [3, 389, -31], [5, 5, 7], 'fracture', 'cartilage'),
    ('olecranon_bursitis', 'ulna', [38, 401, -60], [10, 10, 5], 'fluid', 'bone'),
    ('radial_tunnel', 'supinator', [2, 372, -24], [5, 8, 6], 'landmark', 'muscle'),
    ('intersection_syndrome', 'extensor_carpi_radialis_longus', [-26, 196, 0], [6, 9, 5], 'fluid', 'tendon'),
    ('ulnar_stress', 'ulna', [25, 275, -20], [6, 13, 6], 'stress', 'bone'),
    ('essex_lopresti', 'forearm_interosseous_membrane', [5, 262, -9], [6, 13, 4], 'landmark', 'fascia'),
    ('pronator_syndrome', 'pronator_teres', [30, 378, -12], [8, 9, 5], 'landmark', 'muscle'),
    ('de_quervain', 'abductor_pollicis_longus', [-37, 163, 13], [4, 8, 4], 'fluid', 'tendon'),
    ('de_quervain', 'extensor_pollicis_brevis', [-35, 163, 9], [4, 8, 4], 'fluid', 'tendon'),
    ('carpal_tunnel', 'flexor_retinaculum', [-9, 156, 40], [9, 6, 4], 'landmark', 'retinaculum'),
    ('distal_radius_fracture', 'radius', [-19, 180, 4], [13, 5, 6], 'fracture', 'bone'),
    ('scaphoid_fracture', 'scaphoid', [-18, 157, 12], [4, 5, 4], 'fracture', 'bone'),
    ('thumb_cmc', 'metacarpal_1', [-38, 149, 29], [6, 5, 6], 'landmark', 'cartilage'),
    ('epl_rupture', 'extensor_pollicis_longus', [-18, 168, 0], [5, 5, 4], 'rupture', 'tendon'),
    ('fcr_tendinopathy', 'flexor_carpi_radialis', [-20, 151, 34], [4, 8, 4], 'tendinopathy', 'tendon'),
    ('jersey_finger', 'finger_4_distal', [-5, 21, 85], [3, 3, 3], 'landmark', 'bone'),
    ('hamate_hook', 'hamate', [-2, 142, 33], [4, 5, 4], 'fracture', 'bone'),
    ('trigger_finger', 'metacarpal_3', [-22, 77, 43], [5, 6, 5], 'landmark', 'cartilage'),
]

palette = json.loads((root / 'src/tissue-palette.json').read_text())


def linear_rgb(tissue):
    rgb = bytes.fromhex(palette[tissue][1:])
    return Vector(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in (n / 255 for n in rgb))


markers, regions = {}, {}
for key, part, target, scale, kind, tissue in targets:
    mesh = meshes[part]
    points = [Vector((v.co.x, v.co.z, -v.co.y)) for v in mesh.vertices]
    # A muscle selection may include both contractile and tendon surfaces.
    # Restrict the projection to the reviewed tissue using its saved corner colour.
    colour = mesh.color_attributes['Color'].data
    expected = linear_rgb(tissue)
    faces = [face for face in mesh.polygons
             if (Vector(colour[face.loop_start].color[:3]) - expected).length < .001]
    if not faces:
        raise ValueError(f'{key}: no {tissue} faces on {part}')
    tree = BVHTree.FromPolygons(points, [list(face.vertices) for face in faces])
    position, _, index, distance = tree.find_nearest(Vector(target))
    if distance > 5:
        raise ValueError(f'{key}: projection moved {distance:.2f} mm. Review target and source.')
    coords = [round(n, 3) for n in position]
    markers.setdefault(key, []).append(dict(partId=part, position=coords, scale=scale, kind=kind))
    regions.setdefault(key, []).append(dict(partId=part, tissue=tissue, target=target,
        sourceFace=faces[index].index, position=coords, targetDistanceMm=round(distance, 4)))
    print(key, part, tissue, coords, round(distance, 3))

audit = dict(glbSha256=hashlib.sha256((root / 'public/models/right-forearm.glb').read_bytes()).hexdigest(),
             coordinates='+X medial, +Y proximal, +Z anterior, mm', regions=regions)
for path, content in [('src/forearm-landmarks.json', markers),
                      ('assets/review/forearm-clinical-registration.json', audit)]:
    (root / path).write_text(json.dumps(content, indent=2) + '\n', encoding='utf-8')
