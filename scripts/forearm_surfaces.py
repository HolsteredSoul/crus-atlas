"""Contact constraints for the pinned carpal and digital joint surfaces.
Work in assembled atlas mm. Retain vertex indices, faces and tissue colours.
"""
from itertools import combinations
from mathutils import Vector
from mathutils.kdtree import KDTree

from forearm_contacts import _points, _faces, _surface, _protect_faces


class Surface:
    def __init__(self, mesh):
        self.mesh = mesh
        self.initial = _points(mesh)
        self.p = [v.copy() for v in self.initial]
        self.faces = _faces(mesh)
        self.normals = []
        for i, j, k in self.faces:
            n = (self.p[j] - self.p[i]).cross(self.p[k] - self.p[i])
            self.normals.append((n.normalized(), n.length))
        self.kd = KDTree(len(self.p))
        for i, p in enumerate(self.p):
            self.kd.insert(p, i)
        self.kd.balance()
        self.tree = _surface(self.p, self.faces)

    def resolve(self, contact, radius, step):
        # Share each contact impulse across the adjacent source patch.
        # The zero slope at the edge leaves the shaft geometry untouched.
        delta, peak = {}, {}
        for i, axis in contact.items():
            move = axis.normalized()
            for _, j, d in self.kd.find_range(self.initial[i], radius):
                w = (1 - (d/radius)**2)**2
                delta[j] = delta.get(j, Vector()) + move*w
                peak[j] = max(peak.get(j, 0),w)
        for j, move in delta.items():
            self.p[j] += move.normalized()*step*peak[j]
        _protect_faces(self.p, self.faces, self.normals)
        self.tree = _surface(self.p, self.faces)

    def save(self):
        shifts = [(a-b).length for a, b in zip(self.p, self.initial)]
        if not max(shifts):
            return None
        # Signed area limits also guard against flipping thin triangles.
        ratios = [((self.p[j]-self.p[i]).cross(self.p[k]-self.p[i])).dot(n)/area
                  for (i,j,k),(n,area) in zip(self.faces,self.normals) if area>1e-8]
        assert min(ratios) > .34, (self.mesh.name, min(ratios))
        for v, p in zip(self.mesh.vertices, self.p):
            v.co = (p.x, -p.z, p.y)
        self.mesh.update()
        return dict(movedVertices=sum(s>0 for s in shifts), maxShiftMM=round(max(shifts),4),
                    minProjectedAreaRatio=round(min(ratios),3))


def joint_clearance(bones):
    # Split the correction between complementary patches. Project each
    # reaction on its own inward normal to avoid pushing adjacent facets
    # outward into structures already fitted against the original bone.
    stats = {}
    for iteration in range(45):
        contact = {}
        for (a, left), (b, right) in combinations(bones.items(), 2):
            pairs = left.tree.overlap(right.tree)
            if not pairs:
                continue
            if not iteration:
                stats[a+'/'+b] = len(pairs)
            for first, second in pairs:
                for key, obj, face in [(a, left, first),(b, right, second)]:
                    zone = contact.setdefault(key, {})
                    local = obj.normals[face][0]
                    for i in obj.faces[face]:
                        zone[i] = zone.get(i, Vector()) - local
        if not contact:
            break
        for key, impulse in contact.items():
            bones[key].resolve(impulse, 3.7, .042)
    else:
        raise ValueError('Review opposing surfaces', list(contact))
    return stats


def support_clearance(name, soft, bones):
    stats = {}
    # Use broader transition zones for long or thin paired walls.
    radius = {'elbow_capsule': 9., 'radiocarpal_capsule': 7., 'common_flexor_sheath': 9.,
              'digital_fibrous_sheaths': 9., 'radial_extensor_sheath': 7.,
              'fpl_sheath': 7.}.get(name, 5.5)
    for iteration in range(115):
        push = {}
        totals = {}
        for key, bone in bones.items():
            hits = soft.tree.overlap(bone.tree)
            if not hits:
                continue
            if not iteration:
                stats[key] = len(hits)
            totals[key] = len(hits)
            for patch, facet in hits:
                normal = bone.normals[facet][0]
                for i in soft.faces[patch]:
                    push[i] = push.get(i, Vector()) + normal
            for i, p in enumerate(soft.p):
                q, n, _, _ = bone.tree.find_nearest(p, 5)
                if q is not None and (p-q).dot(n) < -.01:
                    push[i] = push.get(i, Vector()) + (q-p).normalized()*3
        # Keep the common sheath radial to the hook of the hamate.
        if name == 'common_flexor_sheath':
            for i in push:
                p=soft.initial[i]
                if p.x>-8 and p.y<156:
                    push[i] = Vector((-1.,0.,0.))
        # Clear the ulnar styloid and pisotriquetral region as a sleeve.
        # Moving opposite walls independently can invert the capsule.
        if name == 'radiocarpal_capsule':
            for i in push:
                x,y,z=soft.initial[i]
                if x>0 and y>158 and z<23:
                    push[i] = Vector((x-5,0.,z-14.7))
                if x>1 and y<155 and z>24:
                    push[i] = Vector((x-4,0.,z-21))
        if not push:
            break
        soft.resolve(push, radius, .065)
    else:
        raise ValueError("Unresolved bone contact", name, totals)
    return stats


def repair_supports(meshes, metadata):
    bones = {k: Surface(meshes[k]) for k, p in metadata.items() if p['type'] == 'bone'}
    pairs = joint_clearance(bones)
    supports, initial = {}, {}
    for k, p in metadata.items():
        if p['type'] in ('bone', 'nerve', 'vessel', 'retinaculum', 'muscle'):
            continue
        surface = Surface(meshes[k])
        before = support_clearance(k, surface, bones)
        if before:
            initial[k] = surface.initial
            supports[k] = {**surface.save(), 'boneTrianglePairsBefore': before}
    moved = {k: result for k, s in bones.items() if (result := s.save())}
    margins = quantization_clearance(meshes, bones)
    adjacent = fit_neighbours(meshes, initial)
    branches = fit_ulnar_branches(meshes)
    return {'neighbours': adjacent, 'ulnarBranches': branches, 'jointPairsBefore': pairs, 'bones': moved, 'supports': supports,
            'exportMargins': margins}


def quantization_clearance(meshes, bones):
    # At 16-bit position precision, nearly tangent surfaces may touch again
    # in the decoded viewer. Check a 6 micrometre envelope of the fitted bones.
    envelopes = {}
    for key, s in bones.items():
        expanded = [p + .006 * Vector((v.normal.x, v.normal.z, -v.normal.y))
                    for p, v in zip(s.p, s.mesh.vertices)]
        envelopes[key] = _surface(expanded, s.faces)
    changes = {}
    for key, mesh in meshes.items():
        if key in bones:
            continue
        surface = Surface(mesh)
        for _ in range(8):
            push = {}
            for b, envelope in envelopes.items():
                for face, facet in surface.tree.overlap(envelope):
                    normal = bones[b].normals[facet][0]
                    for i in surface.faces[face]:
                        push[i] = push.get(i, Vector()) + normal
            if not push:
                break
            surface.resolve(push, 2., .012)
        else:
            raise ValueError('Contact inside export margin', key)
        if change := surface.save():
            changes[key] = change
    return changes


# Pinned neighbours of fitted supports. Work outwards, so the sheaths
# settle before the fascia and the dorsal retinaculum. These interfaces
# were clear before fitting or involve one of the registered hand courses.
_NEIGHBOURS = {
    'abductor_digiti_minimi_hand': ['radiocarpal_capsule'],
    'abductor_pollicis_longus': ['radiocarpal_capsule'],
    'antebrachial_fascia': ['elbow_capsule', 'radiocarpal_capsule'],
    'apl_epb_sheath': ['radiocarpal_capsule'],
    'radial_artery': ['bicipitoradial_bursa'],
    'cephalic_vein': ['radiocarpal_capsule'],
    'proper_palmar_digital_arteries': ['common_flexor_sheath', 'radiocarpal_capsule', 'hand_palmar_interossei'],
    'deep_ulnar_nerve': ['fpl_sheath', 'radiate_carpal_ligament'],
    'dorsal_carpal_arteries': ['dorsal_intercarpal_ligaments'],
    'extensor_carpi_radialis_brevis': ['dorsal_cmc_ligaments'],
    'extensor_digiti_minimi': ['dorsal_cmc_ligaments'],
    'extensor_digitorum': ['dorsal_cmc_ligaments'],
    'extensor_indicis': ['dorsal_cmc_ligaments'],
    'dorsal_hand_veins': ['mcp_capsules'],
    'dorsal_ulnar_nerve': ['mcp_capsules', 'radiocarpal_capsule'],
    'extensor_pollicis_brevis': ['radiocarpal_capsule'],
    'extensor_pollicis_longus': ['radiocarpal_capsule'],
    'flexor_carpi_ulnaris': ['palmar_ulnocarpal_ligaments', 'pisotriquetral_ligament', 'wrist_ulnar_collateral'],
    'flexor_pollicis_brevis': ['palmar_cmc_ligaments'],
    'median_nerve': ['radiocarpal_capsule'],
    'opponens_pollicis': ['palmar_ulnocarpal_ligaments'],
    'palmar_aponeurosis': ['radiocarpal_capsule'],
    'superficial_palmar_arch': ['palmar_cmc_ligaments', 'radiate_carpal_ligament', 'stt_ligament'],
    'pronator_quadratus': ['radiocarpal_capsule'],
    'radial_extensor_sheath': ['radiocarpal_capsule'],
    'adductor_pollicis': ['hand_palmar_interossei'],
    'median_antebrachial_vein': ['pronator_quadratus'],
    'edm_sheath': ['ecu_sheath'],
    'dorsal_hand_fascia': ['ed_ei_sheath', 'edm_sheath', 'dorsal_carpal_arteries'],
    'extensor_retinaculum': ['radial_extensor_sheath'],
}

# Follow the local displacement of the underlying patch by default.
# Constrain the direction where a vessel, tendon or wider sheet passes
# a second barrier. Coordinates use the same +X medial, +Z palmar frame.
_SLIDE = {
    'dorsal_hand_fascia': (0, -0.18, -1),
    'dorsal_ulnar_nerve': (1, -0.1, -0.45),
    'pronator_quadratus': (0, 1, 0.05),
    'abductor_digiti_minimi_hand': (0.4, -0.76, 1),
    'adductor_pollicis': (0.1, 0.32, 1),
    'extensor_retinaculum': (-0.7, -0.1, -1),
    'median_antebrachial_vein': (0.1, 0.45, 1),
}


def fit_neighbours(meshes, initial):
    changes = {}
    for key, targets in _NEIGHBOURS.items():
        surface = Surface(meshes[key])
        layers = {name: Surface(meshes[name]) for name in targets}
        radius = {'dorsal_ulnar_nerve': 12., 'extensor_pollicis_brevis': 4.5}.get(key, 6.)
        for _ in range(62):
            push = {}
            for name, layer in layers.items():
                for face, contact in surface.tree.overlap(layer.tree):
                    if key in _SLIDE:
                        direction = Vector(_SLIDE[key])
                    elif name == 'hand_palmar_interossei':
                        direction = Vector((.72, -.2, 1))
                    else:
                        direction = sum((layer.p[i] - initial[name][i]
                                         for i in layer.faces[contact]), Vector())
                    for i in surface.faces[face]:
                        push[i] = push.get(i, Vector()) + direction
            if not push:
                break
            surface.resolve(push, radius, .08)
        else:
            raise ValueError('Review neighbouring structures', key)
        if key == 'extensor_retinaculum':
            # Preserve the radial corner fitted by wrist() when the sheet
            # bows over the sheath of the two radial wrist extensors.
            pin = 84 + 93
            for _ in range(20):
                surface.p[pin] = surface.initial[pin].copy()
                _protect_faces(surface.p, surface.faces, surface.normals)
        if change := surface.save():
            changes[key] = change
    return changes


def fit_ulnar_branches(meshes):
    # Keep the digital and deep branches together as the division follows
    # the palmar side of the fitted capsule. Blend to zero at the margins
    # and leave the proximal junction with the original trunk untouched.
    division = Vector((3.1, 146., 34.4))
    shift = Vector((3., 1.5, 5.5))
    obstacles = [_surface(_points(meshes[k]), _faces(meshes[k]))
                 for k in ('flexor_retinaculum', 'flexor_digitorum_superficialis')]
    changes = {}
    for key in ('superficial_ulnar_nerve', 'deep_ulnar_nerve', 'ulnar_palmar_digital_nerves'):
        nerve = Surface(meshes[key])
        for p in nerve.p:
            if key == 'superficial_ulnar_nerve':
                d = max(0., p.y-156.)/18
            else:
                d = max(0., (p-division).length-3.)/14
            p += shift * max(0., 1-d*d)**2
        _protect_faces(nerve.p, nerve.faces, nerve.normals)
        if key == 'deep_ulnar_nerve':
            nerve.tree = _surface(nerve.p, nerve.faces)
            for _ in range(40):
                border = {i: Vector((1., -.5, .3)) for wall in obstacles
                          for f, _ in nerve.tree.overlap(wall) for i in nerve.faces[f]}
                if not border:
                    break
                nerve.resolve(border, 4., .12)
            else:
                raise ValueError('Deep ulnar branch still crosses the flexor compartment')
        changes[key] = nerve.save()
    return changes
