"""Local contact correction on the pinned, bone-fitted right forearm."""
from mathutils import Vector
from math import cos, hypot, sin
from forearm_residual import _BONES
from forearm_surfaces import Surface
from forearm_contacts import _points, _faces, _protect_faces, _surface

ECU, FCU = 'extensor_carpi_ulnaris', 'flexor_carpi_ulnaris'
FDS, FDP = 'flexor_digitorum_superficialis', 'flexor_digitorum_profundus'
ED, EI, EDM = 'extensor_digitorum', 'extensor_indicis', 'extensor_digiti_minimi'
AN, TB, SUP = 'anconeus', 'triceps_brachii', 'supinator'
ECRL, ECRB = 'extensor_carpi_radialis_longus', 'extensor_carpi_radialis_brevis'
EPB, APL = 'extensor_pollicis_brevis', 'abductor_pollicis_longus'
PT = 'pronator_teres'

# Pair, proximal coordinate interval, separation axis (+X medial, +Y proximal, +Z volar),
# proportion of combined displacement on the first muscle.
ROUTES = [
    # Keep brachialis on the anterior ulna. Its medial neighbours turn
    # round the elbow, so the local separation axes change along the shaft.
    (PT, 'brachialis', 340, 394, (.62, -.45, .65), .55),
    (PT, 'brachialis', 394, 435, (.78, -.62, -.15), .56),
    (FDP, 'brachialis', 330, 359, (.4, -.37, .9), .62),
    (FDP, 'brachialis', 359, 397, (.82, -.5, .28), .60),
    (TB, 'brachioradialis', 440, 519, (-.2, 0, -.99), .96),
    (PT, 'biceps_brachii', 337, 392, (.62, -.22, .75), .86),
    (ED, APL, 190, 265, (.04, -.26, -.96), .56),
    (FDP, 'flexor_pollicis_longus', 210, 300, (.82, .07, .56), .68),
    (ECU, FCU, 200, 340, (.02, -.2, -1), .21),
    (ECU, FCU, 100, 185, (.9, -.15, -.55), .21),
    (ECU, AN, 280, 340, (-.66, -.22, -.79), .71),
    (ECU, AN, 340, 392, (-.55, -.14, .93), .48),
    (ECU, ED, 270, 392, (.88, -.04, .49), .35),
    (FCU, AN, 320, 390, (.9, .1, .45), .71),
    (FCU, TB, 380, 427, (1, -.2, .42), .66),
    (AN, TB, 360, 410, (-.4, -.2, .9), .7),
    (FDS, FDP, 0, 290, (0, .25, 1), .55),
    (FDS, FDP, 290, 383, (0, .21, 1), .56),
    (ECRL, EPB, 145, 200, (.68, .15, .78), .09),
    (ECRB, EPB, 145, 200, (.68, .15, .78), .09),
    (ECRL, APL, 152, 220, (.72, .12, .76), .16),
    (ECRB, APL, 152, 220, (.72, .12, .76), .16),
    (ECRB, SUP, 270, 398, (-.72, -.08, -.7), .68),
    (ECRL, SUP, 370, 430, (-.9, .1, -.42), .72),
    (EDM, SUP, 340, 398, (.2, 0, -1), .6),
    (APL, SUP, 298, 340, (.96, -.28, .05), .7),
    (PT, SUP, 270, 325, (-.9, 0, .52), .65),
    (FDS, SUP, 280, 340, (-.55, .14, .75), .75),
    (ED, EI, 115, 199, (.08, -.3, -.95), .85),
]


def _bone_surface(meshes):
    points, faces = [], []
    for key in _BONES:
        offset = len(points)
        faces.extend(tuple(i + offset for i in f) for f in _faces(meshes[key]))
        points.extend(_points(meshes[key]))
    return _surface(points, faces)


def _ulnar_border(muscle):
    # The narrow edge of the second ECU head crosses completely through
    # FCU in several sections. Turn the edge posteriorly about the local
    # ulnar crest, easing to zero at the crest and both ends of the patch.
    assert len(muscle.p) == 703
    assert all((a < 411) == (b < 411) for a, b in (e.vertices for e in muscle.mesh.edges))
    profile = [(202, 0), (222, .24), (245, .44), (260, .60), (275, .72),
               (284, .72), (296, .52), (310, .15), (325, 0)]
    for p in muscle.p[411:]:
        for (a, first), (b, last) in zip(profile, profile[1:]):
            if a <= p.y < b:
                x0, z0 = 17 + .11*(p.y-250), -14 - .35*(p.y-250)
                x, z = p.x-x0, p.z-z0
                t = max(0, min(1, (hypot(x, z)-1)/8))
                angle = (first + (last-first)*(p.y-a)/(b-a)) * t*t*(3-2*t)
                p.x = x0 + x*cos(angle) + z*sin(angle)
                p.z = z0 - x*sin(angle) + z*cos(angle)
                break
    _protect_faces(muscle.p, muscle.faces, muscle.normals)
    muscle.tree = _surface(muscle.p, muscle.faces)


def _split(x):
    # Following each pair of FDS slips proximally along the source edges,
    # they first connect at Y = 40.8, 38.2, 43.4 and 56.7 mm (digits 2–5).
    return 41 if x < -41 else 39 if x < -16 else 44 if x < 8 else 57


def _impulses(parts):
    moves = {k: {} for k in parts}
    for a, b, lo, hi, axis, fraction in ROUTES:
        left, right = parts[a], parts[b]
        outer, inner = set(), set()
        for i, j in left.tree.overlap(right.tree):
            p = sum((left.initial[u] for u in left.faces[i]), Vector()) / 3
            if lo <= p.y < hi and (b != FDP or p.y >= _split(p.x)+5):
                outer.update(left.faces[i])
                inner.update(right.faces[j])
        for key, ids, share in ((a, outer, fraction), (b, inner, fraction-1)):
            muscle = parts[key]
            radius = 13 if key in (AN, ED, ECU) and lo > 190 else 4
            if b in ('brachialis', 'brachioradialis', 'biceps_brachii', 'flexor_pollicis_longus'):
                radius = 15 if key in ('brachialis', 'biceps_brachii') else 8
                if key == TB:
                    radius = 10
            weights = {}
            for i in sorted(ids):
                for _, j, d in muscle.kd.find_range(muscle.initial[i], radius):
                    weights[j] = max(weights.get(j, 0), (1-(d/radius)**2)**2)
            for j, w in weights.items():
                p = muscle.initial[j]
                # Taper before the retained upper-arm crop at Y = 535 mm.
                if p.y > 515:
                    w *= max(0, (527-p.y)/12)
                direction = axis
                if b == FDP:
                    w *= min(1, max(0, (p.y-_split(p.x))/5))
                    if lo == 290 and p.x > 24:
                        direction = (.85, .15, .68)  # ulnar side of the deep belly
                elif a == ECU and b == AN and key == ECU and j >= 411:
                    direction = (.95, -.1, -.31)  # ulnar head beside anconeus
                step = Vector(direction).normalized() * (.13*share)
                moves[key][j] = moves[key].get(j, Vector()) + step*w
    return moves


def _apply(key, muscle, delta, bone, fascia):
    points, source = muscle.p, muscle.initial
    for i, v in delta.items():
        _, n, _, d = bone.find_nearest(points[i])
        if d < .45 and v.dot(n) < 0:
            v -= n*v.dot(n)*(1-d/.45)
        points[i] += v
    if key in (AN, ED, ECU, 'brachialis', 'biceps_brachii'):
        # Smooth changes of direction near the elbow without smoothing
        # the mesh itself. Keep the source relief and tendon boundaries.
        for i in delta:
            if points[i].y < 310:
                continue
            neighbours = [(j, (1-(d/6)**2)**2) for _, j, d in muscle.kd.find_range(source[i], 6)]
            avg = sum(((points[j]-source[j])*w for j, w in neighbours), Vector())
            points[i] = points[i].lerp(source[i] + avg/sum(w for j, w in neighbours), .35)
    if key in (APL, ED):
        for i in delta:
            limit = .42 * fascia.find_nearest(source[i])[3]
            disp = points[i]-source[i]
            if disp.length > limit:
                points[i] = source[i] + disp.normalized()*limit

    # Recheck whole triangles. A chord can cross bone even if its ends clear.
    for _ in range(6):
        _protect_faces(points, muscle.faces, muscle.normals)
        muscle.tree = _surface(points, muscle.faces)
        hits = muscle.tree.overlap(bone)
        if not hits:
            break
        for i in sorted({v for f, _ in hits for v in muscle.faces[f]}):
            points[i] += bone.find_nearest(points[i])[1]*.055


_RAYS = [Vector(d).normalized() for d in [(1, .31, .13), (.17, 1, -.27), (-.32, .15, 1)]]


def _odd(tree, p, ray):
    odd = False
    while True:
        q = tree.ray_cast(p, ray)[0]
        if q is None:
            return odd
        odd = not odd
        p = q + ray*.001


def _depth(left, right):
    # Same three-ray vertex screen as the assembly audit. Overlapping
    # components within one selection can affect parity.
    low, high = [[fn(row) for row in zip(*right.p)] for fn in (min, max)]
    peak = 0.
    for p in left.p:
        if all(low[i] < p[i] < high[i] for i in range(3)):
            d = right.tree.find_nearest(p)[3]
            if d > max(.01, peak) and all(_odd(right.tree, p, ray) for ray in _RAYS):
                peak = d
    return round(peak, 3)


def _measure(parts):
    result = {}
    for a, b in dict.fromkeys((a, b) for a, b, *_ in ROUTES):
        left, right = parts[a], parts[b]
        result[a+'/'+b] = dict(trianglePairs=len(left.tree.overlap(right.tree)),
                               maxDepthMM=[_depth(left, right), _depth(right, left)])
    return result


def repair_interfaces(meshes):
    """After wrist, digital and bone repairs, adjust muscle vertices only."""
    parts = {k: Surface(meshes[k]) for k in sorted({k for a, b, *_ in ROUTES for k in (a, b)})}
    bone = _bone_surface(meshes)
    fascia = meshes['antebrachial_fascia']
    fascia = _surface(_points(fascia), _faces(fascia))
    before = _measure(parts)
    _ulnar_border(parts[ECU])
    # Limit travel in the tightly packed extensor group. Reaching zero
    # crossings would separate shared origins or distort the heads.
    for _ in range(25):
        for key, delta in _impulses(parts).items():
            if delta:
                _apply(key, parts[key], delta, bone, fascia)

    changes = {}
    for key, muscle in parts.items():
        changes[key] = muscle.save()
        muscle.tree = _surface(muscle.p, _faces(muscle.mesh))
        assert not muscle.tree.overlap(bone), ('Bone contact after muscle correction', key)
    after = _measure(parts)
    return {'changes': changes,
            'pairs': {pair: {'before': row, 'after': after[pair]} for pair, row in before.items()}}
