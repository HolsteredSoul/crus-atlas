"""Local corrections for the pinned right forearm. See docs/reviews/FOREARM-CONTACTS.md."""
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree


# Directions in the atlas frame (+X medial, +Y proximal, +Z anterior).
# For each reviewed interface, follow the side of the attachment or passage.
# The nearest exit from a deep penetration can be on the opposite cortex.
_FDS = 'flexor_digitorum_superficialis'
_FCU = 'flexor_carpi_ulnaris'
_ECU = 'extensor_carpi_ulnaris'
# Pinned vertex on each ulnar and radial slip, then the two withdrawal directions.
_SLIPS = {
    'finger_2_middle': ((6312, (1, -.26, .25)), (6357, (-1, 0, .15))),
    'finger_3_middle': ((5459, (1, .6, 1.35)), (5780, (-1, 0, 0))),
    'finger_4_middle': ((1895, (1, -.23, .25)), (2654, (-1, .5, .75))),
    'finger_5_middle': ((27, (1, .9, 1.25)), (63, (-1, -.28, .05))),
}
_ROUTES = {
    # In the curled fingers, local dorsal is both distal and posterior.
    'extensor_digitorum': {
        'humerus_distal': (-0.4, -0.25, -1),
        'capitate': (0, -0.3, -1),
        'hamate': (0.15, -0.2, -1),
        'metacarpal_3': (-0.2, -0.15, -1),
        'metacarpal_4': (0.1, -0.25, -1),
        'finger_2_proximal': (-0.2, -0.55, -1),
        'finger_2_middle': (-0.2, -0.8, -0.65),
        'finger_3_proximal': (0, -0.6, -0.8),
        'finger_3_middle': (0, -0.73, -0.68),
        'finger_4_proximal': (0, -0.55, -0.8),
        'finger_4_middle': (0, -0.79, -0.62),
        'finger_5_middle': (0.1, -0.67, -0.74),
    },
    'extensor_indicis': {
        'radius': (0, -0.3, -1),
        'ulna': (-0.65, -0.1, -0.75),
        'trapezoid': (0, -0.3, -1),
        'metacarpal_2': (0, -0.3, -1),
        'finger_2_proximal': (-0.25, -0.4, -1),
        'finger_2_middle': (-0.12, -0.65, -0.8),
        'finger_2_distal': (0.05, -0.78, -0.63),
    },
    'supinator': {
        'radius': (-1, 0.15, -0.25),
        'ulna': (-0.85, -0.1, -0.5),
        'humerus_distal': (-0.55, -0.4, -0.75),
    },
    'abductor_pollicis_longus': {
        'radius': (0.23, -0.25, -0.9),
        'ulna': (-0.8, -0.18, -0.6),
        'metacarpal_1': (-0.8, 0.38, -0.5),
    },
    'extensor_pollicis_longus': {
        'ulna': (-0.62, -0.2, -0.75),
        'metacarpal_1': (-0.55, 0.3, -0.8),
        'finger_1_proximal': (-0.75, -0.25, -0.55),
        'finger_1_distal': (-1, -0.05, -0.3),
    },
    # Keep the three triceps heads together at their broad posterior insertion.
    'triceps_brachii': {'ulna': (-.1, .35, -1), 'humerus_distal': (0, 0, -1)},
    'anconeus': {'ulna': (0, 0, -1), 'humerus_distal': (-.35, .05, -1)},
    _FCU: {
        'ulna': (1, 0, -.55), 'humerus_distal': (.2, -.6, -1),
        'triquetrum': (1, 0, .6), 'hamate': (1, .2, .65), 'pisiform': (0, 1, .1),
        'metacarpal_5': (0, .35, 1),
    },
    _ECU: {
        'ulna': (.25, -.35, -1), 'humerus_distal': (-.5, 0, -1),
        'triquetrum': (.9, 0, -1), 'metacarpal_5': (.7, 0, -1),
    },
    'extensor_digiti_minimi': {
        'finger_5_proximal': (.85, -.45, -1), 'metacarpal_5': (.2, 0, -1),
        'hamate': (0, 0, -1), 'humerus_distal': (-.38, -.2, -1),
    },
    _FDS: {
        'radius': (.2, 0, 1), 'humerus_distal': (.15, -1, .15), 'hamate': (0, 0, 1),
        **dict.fromkeys(_SLIPS),
    },
    'extensor_carpi_radialis_longus': {
        'radius': (-1, 0, -.52), 'humerus_distal': (-1, 0, -.65), 'metacarpal_2': (-.7, 0, -1),
    },
    'extensor_carpi_radialis_brevis': {
        'radius': (-.5, 0, -1), 'humerus_distal': (-.75, 0, -1),
        'trapezoid': (-.2, 0, -1), 'metacarpal_3': (0, 0, -1),
    },
    'radial_artery': {'radius': (-.45, 0, 1)},
    'superficial_radial_nerve': {'radius': (-1, .3, .65)},
    'ulnar_veins': {'radius': (.9, .15, 1), 'ulna': (0, .28, 1)},
    'superficial_palmar_arch': {'radius': (-.08, -.42, 1), 'lunate': (0, 0, 1), 'metacarpal_5': (-.25, 0, 1)},
    'common_palmar_digital_arteries': {'metacarpal_2': (-1, .2, .85)},
    'proper_palmar_digital_arteries': {
        'metacarpal_2': (-1, .2, .85), 'finger_1_distal': (.2, .4, 1), 'finger_2_proximal': (-1, .35, .75),
    },
}


def _points(mesh):
    return [Vector((v.co.x, v.co.z, -v.co.y)) for v in mesh.vertices]


def _faces(mesh):
    mesh.calc_loop_triangles()
    return [tuple(f.vertices) for f in mesh.loop_triangles]


def _surface(points, faces):
    return BVHTree.FromPolygons(points, faces, all_triangles=True)


def _regions(key, meshes, source):
    # Keep adjacent heads distinct. Vertex blocks follow the source binding order.
    zones = [0] * len(source)
    if key in (_FCU, _ECU):
        split, count = (1954, 2679) if key == _FCU else (411, 703)
        assert len(source) == count
        zones[split:] = [1] * (count - split)
        assert all(zones[a] == zones[b] for a, b in (e.vertices for e in meshes[key].edges))
    if key == _FDS:
        # The two distal branches are distinct below the proximal end of
        # each middle phalanx. Follow the actual connected mesh on each side.
        adjacent = [set() for p in source]
        for edge in meshes[key].edges:
            i, j = edge.vertices
            adjacent[i].add(j)
            adjacent[j].add(i)
        for bone, slips in _SLIPS.items():
            limit = max(v.co.z for v in meshes[bone].vertices)
            for seed, _ in slips:
                stack = [seed]
                while stack:
                    i = stack.pop()
                    if zones[i] or source[i].y > limit:
                        continue
                    zones[i] = seed
                    stack.extend(adjacent[i])
                assert zones[seed] == seed, (bone, seed)
    return zones


def _withdraw(key, bones, source, points, zones, tree):
    for bone, route in _ROUTES[key].items():
        surface = bones[bone]
        affected = {}
        for i, p in enumerate(points):
            nearest, normal, _, _ = surface.find_nearest(p)
            if (p - nearest).dot(normal) < 0:
                affected.setdefault(zones[i], []).append(i)
        for zone, indices in affected.items():
            if key == _FDS and bone in _SLIPS:
                route = dict(_SLIPS[bone])[zone]
            if key == _ECU and bone == 'ulna':
                # Distal groove on the humeral course, posterior shaft on the ulnar head.
                route = (.4, -.5, -1) if zone == 0 else _ROUTES[key][bone]
            direction = Vector(route).normalized()
            weights = {}
            for i in indices:
                distance = surface.ray_cast(points[i], direction)[3]
                if distance is None:
                    continue
                # Carry the neighbouring tissue with each sample. The maximum
                # smooth falloff avoids adding the shifts of overlapping samples.
                amplitude = distance + .03
                radius = 3.4 * amplitude + 6
                for _, j, separation in tree.find_range(source[i], radius):
                    if zones[j] == zone:
                        x = separation / radius
                        weights[j] = max(weights.get(j, 0), amplitude * (1 - x*x*(3 - 2*x)))
            for i, amplitude in weights.items():
                points[i] += direction * amplitude

    # Smooth displacement, preserving the source relief and the tendon colours.
    for _ in range(6):
        updates = []
        for i, p in enumerate(points):
            if (p - source[i]).length < .0001:
                continue
            neighbours = [(j, (1 - (d/3)**2)**2) for _, j, d in tree.find_range(source[i], 3)
                          if zones[i] == zones[j] or not zones[j] or not zones[i]]
            shift = sum(((points[j] - source[j])*w for j, w in neighbours), Vector())
            shift /= sum(w for j, w in neighbours)
            updates.append((i, p.lerp(source[i] + shift, .3)))
        for i, p in updates:
            points[i] = p


def _protect_faces(points, faces, original):
    # Thin source triangles can fold even with a smooth displacement field.
    # Project the three corners along the gradient of signed projected area.
    for _ in range(18):
        changed = False
        for (i, j, k), (normal, area) in zip(faces, original):
            a, b, c = points[i], points[j], points[k]
            current = (b - a).cross(c - a)
            delta = max(.42 * area, .4 * current.length) - current.dot(normal)
            if delta <= 1e-7:
                continue
            da, db, dc = (b-c).cross(normal), (c-a).cross(normal), (a-b).cross(normal)
            scale = delta / (da.length_squared + db.length_squared + dc.length_squared)
            a += da * scale
            b += db * scale
            c += dc * scale
            changed = True
        if not changed:
            break


def repair_contacts(meshes):
    """Correct reviewed contacts in place before the extensor hood reconstruction."""
    bones = {b: _surface(_points(meshes[b]), _faces(meshes[b]))
             for b in sorted({b for group in _ROUTES.values() for b in group})}
    report = {}
    for key, group in _ROUTES.items():
        if key not in meshes:
            continue
        mesh = meshes[key]
        source, faces = _points(mesh), _faces(mesh)
        points = [p.copy() for p in source]
        before = _surface(source, faces)
        zones = _regions(key, meshes, source)
        tree = KDTree(len(source))
        for i, p in enumerate(source):
            tree.insert(p, i)
        tree.balance()
        original = []
        for i, j, k in faces:
            normal = (source[j] - source[i]).cross(source[k] - source[i])
            original.append((normal.normalized(), normal.length))
        _withdraw(key, bones, source, points, zones, tree)
        if key == _FCU:
            # The Draco round trip brought two faces back across the
            # posterior ulnar crest. Leave a 0.025 mm allowance at that
            # interface, blending into the same posteromedial course.
            crest = Vector((25.8, 298.2, -26.7))
            outward = Vector((.85, -.18, -.45)).normalized()
            for p in points:
                p += outward * (.025 * max(0., 1 - (p-crest).length_squared/100)**2)

        # Even if every vertex is outside, the chords of coarse triangles
        # can intersect a convex ridge. Recheck triangles after every step.
        for _ in range(35):
            _protect_faces(points, faces, original)
            if key == 'triceps_brachii':
                # Keep the proximal crop planar, including cap triangles.
                for p, initial in zip(points, source):
                    if initial.y >= 534.999:
                        p.y = initial.y
            soft = _surface(points, faces)
            residual = {}
            for bone in group:
                surface = bones[bone]
                for face, _ in soft.overlap(surface):
                    i, j, k = faces[face]
                    normal = surface.find_nearest((points[i]+points[j]+points[k])/3)[1]
                    if key == 'triceps_brachii' and max(points[v].y for v in (i, j, k)) > 534.99:
                        normal = Vector((0, 0, -1))
                    for v in (i, j, k):
                        residual[v] = residual.get(v, Vector()) + normal
            if not residual:
                break
            moves, weights = {}, {}
            for i, normal in residual.items():
                for _, j, distance in tree.find_range(source[i], 7.5):
                    if zones[j] == zones[i]:
                        w = (1 - (distance/7.5)**2)**2
                        moves[j] = moves.get(j, Vector()) + normal.normalized() * w
                        weights[j] = max(weights.get(j, 0), w)
            for i, normal in moves.items():
                points[i] += normal.normalized() * .06 * weights[i]
        else:
            raise ValueError(f'Unresolved bone contact on {key}')

        for (i, j, k), (normal, area) in zip(faces, original):
            revised = (points[j] - points[i]).cross(points[k] - points[i])
            assert revised.dot(normal) > .35 * area, (key, i, j, k)
        for v, p in zip(mesh.vertices, points):
            v.co = (p.x, -p.z, p.y)
        mesh.update()
        after = _surface(_points(mesh), _faces(mesh))
        assert not any(after.overlap(t) for t in bones.values()), key
        shifts = [(a-b).length for a, b in zip(points, source)]
        report[key] = {
            'movedVertices': sum(d > 0 for d in shifts),
            'maxShiftMM': round(max(shifts), 3),
            'boneTrianglePairsBefore': {b: len(before.overlap(bones[b])) for b in group},
            'boneTrianglePairsAfter': 0,
        }
    return report
