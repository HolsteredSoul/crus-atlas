"""Source-based repairs in the assembled right forearm, before Draco export.

All landmarks use viewer millimetres (+Y proximal, +Z palmar). The paired
wrist sheet indices and the tendon graft are specific to the pinned release.
"""
from collections import Counter
import bmesh
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def atlas(p):
    return Vector((p.x, p.z, -p.y))


def blender(p):
    return Vector((p.x, -p.z, p.y))


def points(mesh):
    return [atlas(v.co) for v in mesh.vertices]


def tree(mesh):
    mesh.calc_loop_triangles()
    return BVHTree.FromPolygons(points(mesh), [tuple(f.vertices) for f in mesh.loop_triangles],
                                all_triangles=True)


def landmark(meshes, key, aim):
    point, normal, _, distance = tree(meshes[key]).find_nearest(Vector(aim))
    assert distance < 5, (key, aim, distance)
    return point + normal * .055


def sheet_coordinates(mesh, corners):
    # Retain the source tessellation and relative spacing. Unwrap the inner
    # face of the doubled, closed sheet using its four boundary arcs.
    n = len(mesh.vertices) // 2
    pts = points(mesh)[n:]
    edges = Counter(e for face in mesh.polygons if max(face.vertices) < n for e in face.edge_keys)
    border = [e for e in edges if edges[e] == 1]
    adj = [set() for _ in pts]
    for i, j in edges:
        adj[i].add(j)
        adj[j].add(i)
    path = [corners[0]]
    while border:
        e = next(e for e in border if path[-1] in e)
        border.remove(e)
        path.append(sum(e) - path[-1])
    if path.index(corners[1]) > path.index(corners[3]):
        path.reverse()
    uv = [Vector((.5, .5)) for _ in pts]
    anchors = [Vector(pair) for pair in [(0, 0), (1, 0), (1, 1), (0, 1), (0, 0)]]
    offsets = [path.index(c) for c in corners] + [len(path)-1]
    for k, (start, stop) in enumerate(zip(offsets, offsets[1:])):
        arc = path[start:stop+1]
        ds = [0.]
        for i, j in zip(arc, arc[1:]):
            ds.append(ds[-1] + (pts[i]-pts[j]).length)
        for i, d in zip(arc, ds):
            uv[i] = anchors[k].lerp(anchors[k+1], d/ds[-1])
    inner = sorted(set(range(n)) - set(path))
    for _ in range(100):
        for i in inner:
            w = [(j, 1/(pts[i]-pts[j]).length) for j in sorted(adj[i])]
            uv[i] = sum((uv[j]*s for j, s in w), Vector((0, 0))) / sum(s for _, s in w)
    return uv


def wrist(meshes):
    # The original sheets share two lateral seams around the entire wrist.
    # Fit the transverse portion of the volar sheet to the scaphoid tubercle,
    # pisiform, hamate hook and trapezial ridge, retaining the source vault.
    flex = meshes['flexor_retinaculum']
    assert len(flex.vertices) == 264
    corners = [96, 129, 32, 121]
    uv = sheet_coordinates(flex, corners)
    a, b, c, d = [landmark(meshes, key, aim) for key, aim in [
        ('scaphoid', (-25, 161, 25)), ('pisiform', (6, 149, 38)),
        ('hamate', (-3, 142, 35)), ('trapezium', (-26, 150, 36))]]
    roof = max(p.z for p in points(flex)[132:])
    for i, (u, v) in enumerate(uv):
        left, right = a.lerp(d, v), b.lerp(c, v)
        inner = left.lerp(right, u)
        inner.z += 4*u*(1-u)*(roof - (left.z+right.z)/2)
        inner.z += 6.2*4*v*(1-v)*(1-u)**3
        inner.y += 2.0*4*v*(1-v)*(1-u)**4
        inner.y += 4*u*(1-u)*(3.7 - v*6)
        flex.vertices[i+132].co = blender(inner)
        flex.vertices[i].co = blender(inner + Vector((0, 0, 1)))
    flex.update()
    # On the dorsal band preserve the central arch and move the side edges
    # with a smooth local falloff. Its distal ulnar margin turns onto pisiform.
    ext = meshes['extensor_retinaculum']
    assert len(ext.vertices) == 186
    ps = points(ext)
    controls = [
        (84, 'radius', (-38, 174, 18), 9),
        (86, 'ulna', (13, 162, 12), 9),
        (89, 'triquetrum', (15, 149, 23), 7),
        (91, 'pisiform', (15, 146, 31), 8)]
    moves = [(ps[i+93], landmark(meshes, k, aim) - ps[i+93], radius)
             for i, k, aim, radius in controls]
    for i, p in enumerate(ps[93:]):
        shift = Vector()
        for center, delta, radius in moves:
            t = min(1., (p-center).length/radius)
            shift += delta*((1-t)**2*(1+2*t))
        for j in (i, i+93):
            ext.vertices[j].co = blender(ps[j]+shift)
    # Follow the curved ulnar border from the triquetrum to pisiform.
    # Without these stations the broad margin doubles back between anchors.
    for i, point in [(90, (13, 156.8, 16)), (88, (12.9, 147.1, 27)),
                     (17, (12.6, 141.4, 22.5)), (11, (12.5, 144.9, 18.3))]:
        ext.vertices[i+93].co = blender(Vector(point))
        ext.vertices[i].co = blender(Vector(point) + Vector((1,0,0)))
    ext.update()
    # Resolve chords grazing the styloid and carpal ridges. Hold the four
    # footprints fixed. Move paired vertices together, along the outer side
    # of that landmark only, until the triangulated sheets clear the bone.
    for sheet, locked, constraints in [
        (flex, corners, [('trapezium', (0, .15, 1))]),
        (ext, [i for i, *_ in controls], [('radius', (-1, 0, 0)),
            ('ulna', (1, 0, 0)), ('triquetrum', (1, 0, 0)), ('pisiform', (1, 0, 0))])]:
        n = len(sheet.vertices)//2
        for bone, direction in constraints:
            bvh = tree(meshes[bone])
            for _ in range(36):
                hits = tree(sheet).overlap(bvh)
                if not hits:
                    break
                affected = {i%n for face, _ in hits for i in sheet.loop_triangles[face].vertices}
                for i in affected.difference(locked):
                    for j in (i, i+n):
                        sheet.vertices[j].co += blender(Vector(direction))*.09
                sheet.update()
            else:
                raise ValueError('Check wrist surface against ' + bone)

def digital_frame(meshes, digit):
    # Find the articular ends of each middle phalanx in its own shaft frame.
    ps = points(meshes[f'finger_{digit}_middle'])
    def mean(rows):
        return sum(rows, Vector()) / len(rows)
    def pole(way):
        return mean(sorted(ps, key=lambda p: p.dot(way))[-16:])
    direction = Vector((0, -1, 1))
    for _ in range(3):
        head, base = pole(direction), pole(-direction)
        direction = (head - base).normalized()
    dorsal = direction.cross(Vector((-1, 0, 0))).normalized()
    lateral = dorsal.cross(direction).normalized()
    return base, direction, lateral, dorsal, (head-base).length

def extensor_graft(meshes, rgba, source):
    # The pinned index extensor already contains the terminal path of the
    # shared index expansion. Transfer its tendon topology to digits 3–5.
    # Preserve the original common extensor central slips and the single
    # terminal insertion at the index. Do not duplicate EDM past the hood.
    common = meshes['extensor_digitorum']
    base, axis, across, back, length = digital_frame(meshes, 2)
    target = bmesh.new()
    target.from_mesh(common)
    color = target.loops.layers.float_color['Color']
    for digit in (3, 4, 5):
        start, along, side, dorsal, span = digital_frame(meshes, digit)
        drift = {3: -.5, 4: -.4, 5: 1.6}[digit]
        for branch, low, high in [(-1, -4, 17), (1, -4, 17), (0, 15, 32)]:
            patch = bmesh.new()
            patch.from_mesh(source)
            for t, clear_start in [(low, True), (high, False)]:
                bmesh.ops.bisect_plane(patch, geom=list(patch.verts)+list(patch.edges)+list(patch.faces),
                    plane_co=blender(base+axis*t), plane_no=blender(axis), dist=.0001,
                    clear_inner=clear_start, clear_outer=not clear_start)
                bmesh.ops.holes_fill(patch, edges=[e for e in patch.edges if e.is_boundary])
            bmesh.ops.triangulate(patch, faces=list(patch.faces))
            bmesh.ops.subdivide_edges(patch, edges=list(patch.edges), cuts=2, use_grid_fill=True)
            graft = {}
            for v in patch.verts:
                q = atlas(v.co) - base
                t, x, z = q.dot(axis), q.dot(across), q.dot(back)
                f = t / length
                # Match width of the tapering lateral bands to the confluence.
                spread = 1 - ((t-4)/14)**2*.87
                width = .51 if branch else .92
                center = start + along*(t + (span-length)*f) + side*(drift*f)
                pos = center + side*(branch*spread*2.25 + width*x)
                # Per-digit correction of the dorsal height, fitted to the
                # middle phalanx shaft and dorsal distal base in this pose.
                level = z*.68 + {3:-.32+f*3.84-1.97*f*f, 4:.05+2.8*f-1.66*f*f, 5:2.4-1.5*f+1.15*f*f}[digit]
                if digit == 4:
                    level -= max(0., f-.80)**2*12
                graft[v] = target.verts.new(blender(pos + dorsal*level))
            for face in patch.faces:
                new = target.faces.new([graft[v] for v in face.verts])
                for loop in new.loops:
                    loop[color] = rgba('tendon')
                new.smooth = True
            patch.free()
    target.to_mesh(common)
    target.free()
    common.update()

def remove_speck(mesh):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    loose = [f for f in bm.faces if len(f.verts) == 3 and all(len(v.link_faces)==1 for v in f.verts)]
    assert len(loose)==1, (mesh.name, len(loose))
    area = loose[0].calc_area()
    bmesh.ops.delete(bm, geom=list(loose[0].verts), context='VERTS')
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    return area


def repair(meshes, rgba, metadata):
    from forearm_residual import repair_residual_contacts
    from forearm_interfaces import repair_interfaces
    from forearm_surfaces import repair_supports
    from forearm_contacts import repair_contacts
    # The fitted offsets use the original index tendon as their reference.
    donor = meshes['extensor_indicis'].copy()
    contacts = repair_contacts(meshes)
    specks = {key: remove_speck(meshes[key]) for key in ['extensor_carpi_radialis_longus', 'adductor_pollicis']}
    # One complete branch is repeated in the two grouped ulnar subdivisions.
    # Only remove faces if the entire coincident coordinate set matches.
    digital = meshes['ulnar_palmar_digital_nerves']
    bm = bmesh.new()
    bm.from_mesh(digital)
    seen, repeated = set(), []
    for face in bm.faces:
        coords = tuple(sorted(tuple(v.co) for v in face.verts))
        if coords in seen:
            repeated.append(face)
        seen.add(coords)
    assert len(repeated) == 288
    bmesh.ops.delete(bm, geom=repeated, context='FACES')
    bm.to_mesh(digital)
    bm.free()
    digital.update()
    contacts.update(repair_residual_contacts(meshes))
    wrist(meshes)
    extensor_graft(meshes, rgba, donor)
    bpy.data.meshes.remove(donor)
    interfaces = repair_interfaces(meshes)
    supports = repair_supports(meshes, metadata)
    return {'contacts': contacts, 'interfaces': interfaces, **supports, 'removedIsolatedTriangleMM2': specks,
            'duplicateUlnarDigitalFacesRemoved': len(repeated)}
