"""Read-only geometry review in background Blender. Writes only the audit JSON."""
from collections import Counter
from hashlib import sha256
from itertools import combinations
import json
from pathlib import Path
import struct
import sys

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
from forearm_surfaces import _NEIGHBOURS
SOURCE = ROOT / 'output/review/source/Z-Anatomy.blend'
pin = json.loads((ROOT / 'assets/source.json').read_text())
assert sha256(SOURCE.read_bytes()).hexdigest() == pin['sha256']
registry = json.loads((ROOT / 'assets/forearm.json').read_text())
core_ids = {row['id'] for row in registry}
for file in ['forearm-soft', 'forearm-neurovascular']:
    registry.extend(json.loads((ROOT/f'assets/{file}.json').read_text()))
repairs = json.loads((ROOT/'assets/review/forearm-repairs.json').read_text())
edited = (set(repairs['contacts']) | set(repairs['bones']) | set(repairs['supports']) |
          set(repairs['neighbours']) | set(repairs['ulnarBranches']) | set(repairs['exportMargins']) |
          set(repairs['interfaces']['changes']) | {'flexor_retinaculum', 'extensor_retinaculum'})
hand_file = ROOT/'assets/authored/forearm-palmar-interossei.json'
hand = json.loads(hand_file.read_text())
donor = 'BodyParts3D 4.3/FJ1511'
bindings = {p['id']: p['sources'] for p in registry}
names = [name for group in bindings.values() for name in group]
assert len(bindings) == len(registry) and len(set(names)) == len(names)
assert bindings['hand_palmar_interossei'] == ['Palmar interossei muscles.r', donor]
names.remove(donor)
assert all(name.endswith('.r') for name in names)
with bpy.data.libraries.load(str(ROOT / 'assets/generated/right-forearm.blend')) as (src, dst):
    dst.collections = ['Right forearm']
objects = list(dst.collections[0].all_objects)
parts = {obj['id']: obj for obj in objects}
assert len(parts) == len(objects) and parts.keys() == bindings.keys()

# Fingerprint only the binary payload. Rewording a teaching note need not change it.
glb = (ROOT / 'public/models/right-forearm.glb').read_bytes()
end = 20 + struct.unpack_from('<I', glb, 12)[0]
gltf = json.loads(glb[20:end])
nodes = [n for n in gltf['nodes'] if 'mesh' in n]
export = {n['extras']['id']: n for n in nodes}
assert len(nodes) == len(parts) and export.keys() == parts.keys()
assert glb[end+4:end+8] == b'BIN\0'
report = {'sourceSHA256': pin['sha256'], 'glbBinSHA256': sha256(glb[end+8:]).hexdigest(),
          'handSHA256': sha256(hand_file.read_text().encode()).hexdigest(),
          'selectionCounts': dict(Counter(parts[key]['type'] for key in bindings))}

# Keep the original sample set. Resolve new selections and record remaining omissions.
samples = [
    'Median nerve', 'Ulnar nerve', 'Radial nerve', 'Deep branch of radial nerve',
    'Superficial branch of radial nerve', 'Anterior interosseous nerve of forearm',
    'Posterior interosseous nerve of forearm', 'Ulnar artery', 'Radial artery',
    'Basilic vein', 'Cephalic vein', 'Antebrachial fascia', 'Palmar aponeurosis',
    'Radial collateral ligament', 'Ulnar collateral ligament', 'Articular capsule of elbow joint',
    'Scapholunate interosseous ligament', 'Articular disc of distal radio-ulnar joint',
    'Pisohamate ligament', 'Pisometacarpal ligament', 'Common flexor tendon sheath',
    'Tendon sheath of flexor pollicis longus', 'Tendon sheath of flexor carpi radialis',
    'Tendon sheath - abd. pollicis longus - ext. pollicis brevis',
    'Tendon sheath of extensors carpi radialis', 'Tendon sheath of extensor pollicis longus',
    'Tendon sheath of extensor digitorum and extensor indicis',
    'Tendon sheath of extensor digiti minimi manus', 'Tendon sheath of extensor carpi ulnaris',
    'Lumbrical muscles of hand', 'Dorsal interossei muscles of hand',
]
lookup = {name: key for key, group in bindings.items() for name in group}
extras = [s + '.r' for s in samples if s + '.r' not in lookup]
report['recoveredSamples'] = {s: lookup[s + '.r'] for s in samples if s + '.r' in lookup}
report['editedFaces'] = {}
report['cropped'] = []
with bpy.data.libraries.load(str(SOURCE)) as (src, dst):
    assert set(names + extras) <= set(src.objects)
    dst.objects = names + extras
source = dict(zip(names + extras, dst.objects))
for obj in source.values():
    while obj:
        if obj.name not in bpy.context.scene.objects:
            bpy.context.scene.collection.objects.link(obj)
        obj.hide_viewport = False
        obj = obj.parent
bpy.context.view_layer.update()
graph = bpy.context.evaluated_depsgraph_get()

def upstream(name):
    obj = source[name]
    mesh = bpy.data.meshes.new_from_object(obj.evaluated_get(graph), depsgraph=graph)
    world = (obj.matrix_world @ v.co for v in mesh.vertices)
    return mesh, [Vector((p.x*1000 + 252, p.z*1000 - 698, -p.y*1000)) for p in world]

def faces(mesh, vertices):
    # Compare polygons by exact coordinates, independent of object merging and index order.
    for face in mesh.polygons:
        yield tuple(sorted(tuple(vertices[i]) for i in face.vertices))

def rounded(p):
    return [round(c, 2) for c in p]

def tree(mesh, vertices):
    mesh.calc_loop_triangles()
    return BVHTree.FromPolygons(vertices, [tuple(t.vertices) for t in mesh.loop_triangles],
                                all_triangles=True)


def palm_courses(mesh, vertices, surfaces):
    # Test each course independently. A minimum over the whole grouped
    # selection can hide a duplicated slip or a missing finger.
    neighbours = {v.index: set() for v in mesh.vertices}
    for edge in mesh.edges:
        i, j = edge.vertices
        neighbours[i].add(j)
        neighbours[j].add(i)
    groups = []
    while neighbours:
        stack = [next(iter(neighbours))]
        group = []
        while stack:
            i = stack.pop()
            if i in neighbours:
                stack.extend(neighbours.pop(i))
                group.append(vertices[i])
        groups.append(group)
    assert len(groups) == 3, [len(g) for g in groups]
    result = {}
    for digit, group in zip([2, 4, 5], sorted(groups, key=lambda g: min(p.x for p in g))):
        mc, ph = surfaces[f'metacarpal_{digit}'], surfaces[f'finger_{digit}_proximal']
        mc_dist = min(mc.find_nearest(p)[3] for p in group)
        near = [ph.find_nearest(p) for p in group]
        ph_dist = min(hit[3] for hit in near)
        assert max(mc_dist, ph_dist) < .6, (digit, mc_dist, ph_dist)
        # Index lies on the medial side, ring and little on the lateral side.
        assert all((n.x > 0) == (digit == 2) for _, n, _, d in near if d < 1), digit
        result[str(digit)] = {'vertices': len(group), 'metacarpalMM': round(mc_dist,3),
                              'proximalPhalanxMM': round(ph_dist,3)}
    return result

points, trees, open_edges, materials, duplicates = {}, {}, {}, {}, {}
matched = 0
signature = sha256()
for key, group in bindings.items():
    obj = parts[key]
    assert obj['laterality'] == export[key]['extras']['laterality'] == 'right'
    assert list(obj['sourceObjects']) == group
    mesh = obj.data
    world = (obj.matrix_world @ v.co for v in mesh.vertices)
    pts = points[key] = [Vector((p.x, p.z, -p.y)) for p in world]
    trees[key] = tree(mesh, pts)
    primitive, = gltf['meshes'][export[key]['mesh']]['primitives']
    pos = gltf['accessors'][primitive['attributes']['POSITION']]
    for bound, func in [('min', min), ('max', max)]:
        assert all(abs(func(v[i] for v in pts) - pos[bound][i]) < .05 for i in range(3)), key
    edges = Counter(tuple(sorted(e)) for tri in mesh.loop_triangles for e in combinations(tri.vertices, 2))
    boundary = [e for e, count in edges.items() if count != 2]
    if boundary:
        open_edges[key] = [rounded(pts[i]) for i in sorted({i for e in boundary for i in e})]
    saved = sorted(faces(mesh, pts))
    signature.update(key.encode())
    signature.update(json.dumps(saved, separators=(',', ':')).encode())
    expected = []
    for name in group:
        if name == donor:
            for course in hand['parts']:
                vertices = [Vector(p) for p in course['vertices']]
                expected.extend(tuple(sorted(tuple(vertices[i]) for i in f)) for f in course['faces'])
            continue
        raw, vertices = upstream(name)
        expected.extend(faces(raw, vertices))
        if key in ('extensor_carpi_ulnaris', 'flexor_carpi_ulnaris', 'extensor_digiti_minimi',
                   'extensor_digitorum', 'palmaris_longus'):
            materials[name] = dict(Counter(raw.materials[f.material_index].name for f in raw.polygons))
        bpy.data.meshes.remove(raw)
    assert max(p.y for p in pts) <= 535.001, key
    if max(p[1] for face in expected for p in face) > 535:
        assert abs(max(p.y for p in pts) - 535) < .001, key
        report['cropped'].append(key)
        # Faces crossing the cut and the added cap have no one-to-one counterpart.
        saved = [f for f in saved if max(p[1] for p in f) < 535]
        expected = [f for f in expected if max(p[1] for p in f) < 535]
    expected = Counter(expected)
    actual = Counter(saved)
    if len(expected) != sum(expected.values()):
        duplicates[key] = sum(expected.values()) - len(expected)
    # Allow each upstream surface once, including coincident ulnar branches.
    expected = Counter(expected.keys())
    assert len(saved) == len(actual), key
    if key in edited:
        if key not in report['cropped'] and key not in ('extensor_digitorum','flexor_retinaculum','extensor_retinaculum'):
            assert len(actual) + int(key in repairs['removedIsolatedTriangleMM2']) == len(expected), key
        report['editedFaces'][key] = {'removedOrMoved': sum((expected-actual).values()),
                                      'addedOrMoved': sum((actual-expected).values())}
    else:
        assert actual == expected, (key, len(actual-expected), len(expected-actual))
    matched += sum((actual & expected).values())
report.update(geometrySHA256=signature.hexdigest(), matchedSourceFaces=matched,
              repeatedSourceFaces=duplicates, openEdgeVerticesMM=open_edges,
              sourceFaceMaterials=materials)
palm = 'hand_palmar_interossei'
report['palmarInterossei'] = palm_courses(parts[palm].data, points[palm], trees)

# Whole-target screens, not footprint annotations. ED, EDM and EI use phalanges
# as regional references because the extensor expansions are not separate objects.
h, r, u, m = 'humerus_distal', 'radius', 'ulna', 'forearm_interosseous_membrane'
middle = [f'finger_{i}_middle' for i in range(2, 6)]
distal = [f'finger_{i}_distal' for i in range(2, 6)]
targets = {
    'pronator_teres': [h, u, r], 'flexor_carpi_radialis': [h, 'metacarpal_2', 'metacarpal_3'],
    'palmaris_longus': [h, 'flexor_retinaculum'],
    'flexor_carpi_ulnaris': [h, u, 'pisiform', 'hamate', 'metacarpal_5'],
    'flexor_digitorum_superficialis': [h, u, r] + middle, 'flexor_digitorum_profundus': [u, m] + distal,
    'flexor_pollicis_longus': [r, m, 'finger_1_distal'], 'pronator_quadratus': [u, r],
    'brachioradialis': [h, r], 'extensor_carpi_radialis_longus': [h, 'metacarpal_2'],
    'extensor_carpi_radialis_brevis': [h, 'metacarpal_3'], 'extensor_digitorum': [h] + middle + distal,
    'extensor_digiti_minimi': [h, 'finger_5_proximal', middle[-1], distal[-1], 'extensor_digitorum'],
    'extensor_carpi_ulnaris': [h, u, 'metacarpal_5'], 'anconeus': [h, u], 'supinator': [h, u, r, 'annular_ligament'],
    'abductor_pollicis_longus': [u, r, m, 'metacarpal_1'], 'extensor_pollicis_brevis': [r, m, 'finger_1_proximal'],
    'extensor_pollicis_longus': [u, m, 'finger_1_distal'], 'extensor_indicis': [u, m, middle[0], distal[0]],
    'flexor_retinaculum': ['scaphoid', 'trapezium', 'pisiform', 'hamate', 'extensor_retinaculum'],
    'extensor_retinaculum': [r, u, 'triquetrum', 'pisiform'], m: [r, u], 'annular_ligament': [r, u],
}
assert set(targets) == {key for key in core_ids if parts[key]['type'] != 'bone'}
for key in targets:
    if parts[key]['type'] == 'muscle':
        assert parts[key]['compartment'] == ('anterior' if key.startswith(('flexor_', 'pronator_', 'palmaris_')) else 'posterior')

targets.update({
    'hand_lumbricals': ['flexor_digitorum_profundus','extensor_digitorum'],
    'hand_dorsal_interossei': [f'metacarpal_{i}' for i in range(1,6)],
    'hand_palmar_interossei': [target for d in (2,4,5) for target in (f'metacarpal_{d}', f'finger_{d}_proximal')],
    'extensor_indicis': [u, m, middle[0], distal[0], 'extensor_digitorum'],
    'median_nerve': ['flexor_retinaculum','pronator_teres'],
    'ulnar_nerve': [h, u, 'flexor_carpi_ulnaris'],
    'deep_radial_nerve': ['supinator'],
})
# Opposing sides of the forearm and hand should retain the atlas orientation.
def center(key):
    return [round((min(row) + max(row)) / 2, 2) for row in zip(*points[key])]

centers = report['boundsCentersMM'] = {k: center(k) for k in
    [h, r, u, 'finger_1_distal', 'finger_5_distal', 'flexor_retinaculum', 'extensor_retinaculum']}
assert centers[r][0] < centers[u][0]
assert centers['finger_1_distal'][0] < centers['finger_5_distal'][0]
assert centers[h][1] > centers[r][1] > centers['finger_1_distal'][1]
assert centers['flexor_retinaculum'][2] > centers['extensor_retinaculum'][2]
crossings = {}
counts = Counter()
for a, b in combinations(bindings, 2):
    n = len(trees[a].overlap(trees[b]))
    if n:
        crossings[a,b] = crossings[b,a] = n
        counts['/'.join(sorted([parts[a]['type'], parts[b]['type']]))] += 1
report['intersectingPartPairs'] = dict(counts)
report['targetColumns'] = ['smallest sampled vertex to triangle distance (mm, either direction)',
                           'intersecting triangle pairs']
report['targets'] = {}
for a, group in targets.items():
    values = report['targets'][a] = {}
    for b in group:
        distance = min(trees[y].find_nearest(v)[3] for x, y in [(a,b), (b,a)] for v in points[x])
        values[b] = [round(distance, 3), crossings.get((a,b), 0)]
report['distalExtremaMM'] = {key: rounded(min(points[key], key=lambda p:p.y)) for key in targets}

# Screen all other selections for enclosed vertices in each bone. Require odd
# intersection parity along three oblique rays to reduce grazing-hit artefacts.
directions = [Vector(d).normalized() for d in [(1,.31,.13), (.17,1,-.27), (-.32,.15,1)]]
def odd_hits(bvh, point, direction):
    count = 0
    while True:
        location = bvh.ray_cast(point, direction)[0]
        if location is None:
            return count % 2 == 1
        count += 1
        point = location + direction * .001

inside = []
for bone, obj in parts.items():
    if obj['type'] != 'bone':
        continue
    assert bone not in open_edges
    low, high = [[fn(row) for row in zip(*points[bone])] for fn in (min, max)]
    for muscle in parts:
        if bone == muscle:
            continue
        samples_inside = []
        for p in points[muscle]:
            if not all(low[i] < p[i] < high[i] for i in range(3)):
                continue
            distance = trees[bone].find_nearest(p)[3]
            if distance > .01 and all(odd_hits(trees[bone], p, d) for d in directions):
                samples_inside.append((distance, rounded(p)))
        if samples_inside:
            depth, where = max(samples_inside)
            inside.append([round(depth,3), muscle, bone, where, len(samples_inside)])
report['insideColumns'] = ['maximum sampled depth (mm)', 'selection', 'bone', 'point (mm)', 'vertices >0.01 mm inside']
report['deepestSamples'] = sorted(inside, reverse=True)
assert not inside, inside[:8]
assert not [k for k in counts if 'bone' in k], counts
for band in ['extensor_retinaculum', 'flexor_retinaculum']:
    assert all(distance < .15 and not count for distance, count in list(report['targets'][band].values())[:4])
assert ('extensor_retinaculum', 'flexor_retinaculum') not in crossings
for phalanx in distal[1:]:
    distance, count = report['targets']['extensor_digitorum'][phalanx]
    assert distance < .6 and count == 0, phalanx
report['upstreamColumns'] = ['evaluated polygons', 'minimum Y (mm)', 'maximum Y (mm)']
report['notSelected'] = {}
for name in extras:
    mesh, vertices = upstream(name)
    report['notSelected'][name] = [len(mesh.polygons), round(min(v.y for v in vertices),1),
                                   round(max(v.y for v in vertices),1)]
    trees[name] = tree(mesh, vertices)
    bpy.data.meshes.remove(mesh)

# Use the assembled meshes for selected structures and upstream surfaces for any exclusions.
landmarks = json.loads((ROOT / 'src/forearm-landmarks.json').read_text())
report['markerToNeighbourMM'] = {}
for key, neighbours in {
    'tennis_elbow': [h], 'golfers_elbow': [h], 'cubital_tunnel': ['Ulnar nerve.r', h],
    'radial_tunnel': ['Deep branch of radial nerve.r', 'Posterior interosseous nerve of forearm.r'],
    'intersection_syndrome': ['abductor_pollicis_longus', 'extensor_pollicis_brevis'],
    'pronator_syndrome': ['Median nerve.r'], 'carpal_tunnel': ['Median nerve.r','flexor_retinaculum'],
    'de_quervain': ['Tendon sheath - abd. pollicis longus - ext. pollicis brevis.r'],
    'epl_rupture': ['Tendon sheath of extensor pollicis longus.r'],
    'fcr_tendinopathy': ['Tendon sheath of flexor carpi radialis.r'],
    'jersey_finger': ['flexor_digitorum_profundus'],
    'trigger_finger': ['flexor_digitorum_superficialis', 'flexor_digitorum_profundus'],
}.items():
    for marker in landmarks[key]:
        point = Vector(marker['position'])
        label = key + '/' + marker['partId']
        report['markerToNeighbourMM'][label] = {
            lookup.get(name,name): round(trees[lookup.get(name,name)].find_nearest(point)[3], 3) for name in neighbours
        }

# The visible surface is quantized. Check it separately from the editable
# library, as a very small residual gap can disappear during compression.
prior = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=str(ROOT / 'public/models/right-forearm.glb'))
decoded = {obj['id']: obj for obj in bpy.data.objects if obj not in prior and obj.type == 'MESH'}
assert decoded.keys() == parts.keys()
assert all(obj.matrix_world.is_identity for obj in decoded.values())
decoded_points = {key: [Vector((v.co.x, v.co.z, -v.co.y)) for v in obj.data.vertices]
                  for key, obj in decoded.items()}
surfaces = {key: tree(obj.data, decoded_points[key]) for key, obj in decoded.items()}
report['palmarInterosseiGLB'] = palm_courses(decoded[palm].data, decoded_points[palm], surfaces)
checked = [(a,b) for a,b in combinations(bindings,2) if 'bone' in (parts[a]['type'],parts[b]['type'])]
collisions = [(a,b,len(hits)) for a,b in checked if (hits := surfaces[a].overlap(surfaces[b]))]
assert not collisions, ('Draco contacts', collisions)
neighbours = [(k, b) for k, targets in _NEIGHBOURS.items() for b in targets]
neighbours.extend([('superficial_ulnar_nerve','radiocarpal_capsule'),
                   ('superficial_ulnar_nerve','flexor_retinaculum'),
                   ('deep_ulnar_nerve','flexor_retinaculum'),
                   ('deep_ulnar_nerve','flexor_digitorum_superficialis')])
report['wristBranchGapsMM'] = {}
for label, geometry, positions in [('editable', trees, points), ('decoded', surfaces, decoded_points)]:
    hits = [(a,b) for a,b in neighbours if geometry[a].overlap(geometry[b])]
    assert not hits, (label, hits)
    branch = 'superficial_ulnar_nerve'
    gaps = {k: round(min(geometry[a].find_nearest(p)[3]
                         for a,b in [(branch,k), (k,branch)] for p in positions[b]), 4)
            for k in ('ulnar_nerve', 'deep_ulnar_nerve', 'ulnar_palmar_digital_nerves')}
    assert max(gaps.values()) < .05, (label, gaps)
    report['wristBranchGapsMM'][label] = gaps
report['clearedNeighbours'] = [a+'/'+b for a,b in neighbours]
report['muscleInterfacesGLB'] = {}
for pair, stats in repairs['interfaces']['pairs'].items():
    a, b = pair.split('/')
    n = len(surfaces[a].overlap(surfaces[b]))
    report['muscleInterfacesGLB'][pair] = n
    if stats['after']['trianglePairs'] == 0:
        assert not n, (pair, n)
assert not surfaces['flexor_retinaculum'].overlap(surfaces['extensor_retinaculum'])
errors = [surfaces[m['partId']].find_nearest(Vector(m['position']))[3]
          for group in landmarks.values() for m in group]
assert max(errors) < .025
report['decodedGLB'] = {'selections':len(decoded),'pairsCheckedAgainstBones':len(checked),
                        'boneIntersections':0,'markers':len(errors),'maxMarkerErrorMM':round(max(errors),5)}

out = ROOT / 'assets/review/forearm-accuracy.json'
def compact(value):
    if not isinstance(value, dict):
        return json.dumps(value)
    return '{\n' + ',\n'.join(f'    "{k}": {json.dumps(v)}' for k,v in value.items()) + '\n  }'

out.write_text('{\n' + ',\n'.join(f'  "{k}": {compact(v)}' for k,v in report.items()) + '\n}\n')
print('Audited', len(parts), 'parts,', matched, 'source polygons. Results in', out)
