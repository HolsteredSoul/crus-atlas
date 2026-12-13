"""Resolve shallow contacts on the pinned right arm after source cleanup."""
from mathutils import Vector
from mathutils.kdtree import KDTree

from forearm_contacts import _faces, _points, _protect_faces, _surface


# Reviewed bone contacts on the 148-part assembly, including grazing triangles.
_TARGETS = (
    'abductor_digiti_minimi_hand', 'abductor_pollicis_brevis', 'adductor_pollicis',
    'biceps_brachii', 'brachialis', 'brachioradialis', 'extensor_pollicis_brevis',
    'flexor_carpi_radialis', 'flexor_digiti_minimi_brevis_hand', 'flexor_digitorum_profundus',
    'flexor_pollicis_brevis', 'flexor_pollicis_longus', 'hand_dorsal_interossei',
    'hand_lumbricals', 'hand_palmar_interossei', 'opponens_digiti_minimi',
    'opponens_pollicis', 'pronator_quadratus', 'pronator_teres',
    'median_palmar_digital_nerves', 'radial_dorsal_digital_nerves',
    'ulnar_palmar_digital_nerves', 'basilic_vein', 'dorsal_metacarpal_arteries',
    'radial_veins', 'recurrent_interosseous_artery',
)
_BONES = (
    'radius', 'ulna', 'humerus_distal', 'scaphoid', 'lunate', 'triquetrum', 'pisiform',
    'trapezium', 'trapezoid', 'capitate', 'hamate', *(f'metacarpal_{i}' for i in range(1, 6)),
    *(f'finger_{i}_{end}' for i in range(1, 6) for end in ('proximal', 'middle', 'distal')
      if i != 1 or end != 'middle'),
)


def _normal(points, face):
    i, j, k = face
    return (points[j] - points[i]).cross(points[k] - points[i])


def _bone(mesh):
    points, faces = _points(mesh), _faces(mesh)
    normals = [_normal(points, f).normalized() for f in faces]
    # Test an outward offset as well as the original bone. The offset allows
    # for coordinate quantization in the GLB. Do not modify the bone itself.
    envelope = [p + .03*Vector((v.normal.x, v.normal.z, -v.normal.y))
                for p, v in zip(points, mesh.vertices)]
    return _surface(points, faces), _surface(envelope, faces), normals


# Keep these originally separate surfaces clear. Unconstrained movement can
# enter a nearby vein or the superficial fascia on the other side of a muscle.
_NEIGHBOURS = {
    'abductor_pollicis_brevis': ('superficial_palmar_arch', 'palmar_aponeurosis', 'fpl_sheath'),
    'flexor_pollicis_longus': ('flexor_carpi_radialis',),
    'flexor_pollicis_brevis': ('palmar_aponeurosis',),
    'pronator_quadratus': ('median_antebrachial_vein',),
    'hand_lumbricals': ('dorsal_hand_fascia', 'superficial_transverse_metacarpal_ligament'),
}


def _spread(key, point):
    # Atlas mm. Keep opposite walls of the adductor's narrow carpal origin
    # distinct. Coarser forearm triangles need a wider blend than hand slips.
    if key == 'adductor_pollicis':
        return 2.
    if key in ('abductor_pollicis_brevis', 'pronator_teres'):
        return 5.
    if key in ('flexor_digitorum_profundus', 'flexor_pollicis_longus', 'pronator_quadratus'):
        return 7.5 if key == 'pronator_quadratus' or point.y > 210 else 5.
    return 3.5


def _direction(key, bone, normal):
    # Atlas coordinates (+X medial, +Y proximal, +Z anterior). Follow local
    # bone faces on either side of each finger, even within one nerve group.
    if bone == 'humerus_distal' and normal.y > .999:
        # The brachialis touches the lateral rim of the humeral section.
        return Vector((-1, 0, 0))
    if key == 'flexor_digitorum_profundus' and bone == 'radius':
        # Move toward the anterior interosseous membrane and ulnar origin.
        return Vector((1, 0, .65)).normalized()
    if key == 'abductor_pollicis_brevis' and bone == 'trapezium':
        # Stay proximal and palmar at the tubercle instead of wrapping under it.
        return Vector((.2, 1, .25)).normalized()
    return normal


def _correct(key, mesh, bones, neighbours):
    source, faces = _points(mesh), _faces(mesh)
    points = [p.copy() for p in source]
    surface = _surface(source, faces)
    hits = {bone: len(pairs) for bone, (bvh, _, _) in bones.items() if (pairs := bvh.overlap(surface))}
    checks = list(hits)
    if key == 'adductor_pollicis':
        # The capitate exit is tight against the adjacent trapezoid.
        checks.append('trapezoid')
    original = [(n.normalized(), n.length) for n in (_normal(source, f) for f in faces)]
    tree = KDTree(len(points))
    for i, p in enumerate(source):
        tree.insert(p, i)
    tree.balance()

    # Limit displacement close to protected soft tissue. For long triangles
    # a chord can still graze the adjacent surface. Anchor its original corners.
    taper = [min([1.] + [max(0., (b.find_nearest(p)[3] - .35)/1.5) for b in neighbours]) for p in source]
    pinned = set()
    for _ in range(65):
        offsets = {}
        for bone in checks:
            real, offset, normals = bones[bone]
            for i, j in offset.overlap(surface) or real.overlap(surface):
                n = _direction(key, bone, normals[i])
                for v in faces[j]:
                    offsets[v] = offsets.get(v, Vector()) + n
        blocked = [faces[i] for b in neighbours for i, _ in surface.overlap(b)]
        if not offsets and not blocked:
            break
        for face in blocked:
            pinned.update(face)

        # Spread each small step continuously in the original source frame.
        # Limit the proposed step to 0.07 mm even at a dense patch of contacts.
        sums, weights = {}, {}
        for i, normal in offsets.items():
            radius = _spread(key, source[i])
            for _, j, d in tree.find_range(source[i], radius):
                w = (1 - (d/radius)**2)**2
                sums[j] = sums.get(j, Vector()) + normal.normalized()*w
                weights[j] = weights.get(j, 0) + w
        for j, shift in sums.items():
            points[j] += shift * (.07 * taper[j] / (weights[j] + .6))
        for i in pinned:
            points[i] = source[i].copy()
        _protect_faces(points, faces, original)
        if key == 'brachialis':
            for p, q in zip(points, source):
                if q.y > 534.999:
                    p.y = q.y
        surface = _surface(points, faces)
    else:
        raise ValueError(f'Unresolved bone or soft-tissue contact on {key}')

    for f, (normal, area) in zip(faces, original):
        assert _normal(points, f).dot(normal) > .35*area, (key, f)
    for v, p in zip(mesh.vertices, points):
        v.co = (p.x, -p.z, p.y)
    mesh.update()
    after = _surface(_points(mesh), _faces(mesh))
    assert not any(after.overlap(b) for b, _, _ in bones.values()), key
    assert not any(after.overlap(b) for b in neighbours), key
    shifts = [(a-b).length for a, b in zip(points, source)]
    return {
        'movedVertices': sum(d > 0 for d in shifts),
        'maxShiftMM': round(max(shifts), 3),
        'boneTrianglePairsBefore': hits,
        'boneTrianglePairsAfter': 0,
    }


def repair_residual_contacts(meshes):
    """Run after the isolated triangle and duplicate nerve branch are removed."""
    bones = {b: _bone(meshes[b]) for b in _BONES}
    report = {}
    for key in _TARGETS:
        neighbours = [_surface(_points(meshes[k]), _faces(meshes[k])) for k in _NEIGHBOURS.get(key, ())]
        report[key] = _correct(key, meshes[key], bones, neighbours)
    return report
