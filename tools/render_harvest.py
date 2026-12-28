"""Renders the "harvest into the crate" shot with Cycles.

blender -b -P tools/render_harvest.py -- <assets dir> <out dir> <first> <last> [preview]
Assets: Poly Haven (CC0) gltf folders, sky.hdr, table.jpg, table_n.jpg.
"""
import bpy, math, os, random, sys
from mathutils import Vector

assets, out, first, last = sys.argv[sys.argv.index('--') + 1:][:4]
preview = sys.argv[-1] == 'preview'
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
END = 100
scene.frame_start, scene.frame_end = 1, END


def material(name, image=None, normal=None, color=(1, 1, 1, 1), rough=0.6, scale=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Base Color'].default_value = color
    if image:
        coord = nt.nodes.new('ShaderNodeTexCoord')
        mapping = nt.nodes.new('ShaderNodeMapping')
        mapping.inputs['Scale'].default_value = (scale, scale, scale)
        nt.links.new(coord.outputs['Object'], mapping.inputs['Vector'])

        def tex(path, data=False):
            t = nt.nodes.new('ShaderNodeTexImage')
            t.image = bpy.data.images.load(path)
            t.projection = 'BOX'
            t.projection_blend = 0.2
            if data:
                t.image.colorspace_settings.name = 'Non-Color'
            nt.links.new(mapping.outputs['Vector'], t.inputs['Vector'])
            return t

        hsv = nt.nodes.new('ShaderNodeHueSaturation')
        hsv.inputs['Value'].default_value = 2.3 if name == 'wood' else 1.35
        hsv.inputs['Saturation'].default_value = 0.85
        nt.links.new(tex(image).outputs['Color'], hsv.inputs['Color'])
        nt.links.new(hsv.outputs['Color'], bsdf.inputs['Base Color'])
        if normal:
            nm = nt.nodes.new('ShaderNodeNormalMap')
            nt.links.new(tex(normal, True).outputs['Color'], nm.inputs['Color'])
            nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
    return m


wood = material('wood', f'{assets}/table.jpg', f'{assets}/table_n.jpg', rough=0.55, scale=2.2)
table = material('table', f'{assets}/table.jpg', f'{assets}/table_n.jpg', rough=0.42, scale=0.9)


def passive(o, shape='BOX'):
    bpy.context.view_layer.objects.active = o
    bpy.ops.rigidbody.object_add(type='PASSIVE')
    o.rigid_body.collision_shape = shape
    o.rigid_body.friction = 0.8
    o.rigid_body.use_margin = True
    o.rigid_body.collision_margin = 0.001


def slab(name, size, loc, mat, bevel=0.003):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new('bevel', 'BEVEL')
    b.width = bevel
    b.segments = 3
    o.data.materials.append(mat)
    return o


bpy.ops.rigidbody.world_add()
passive(slab('table', (3.0, 1.8, 0.06), (0, 0, -0.03), table))

# Open slatted crate. Inner walls are invisible colliders so nothing slips between slats.
W, D, H = 0.56, 0.38, 0.19
for i in range(5):
    slab('floor', (W, D / 5 - 0.006, 0.012), (0, -D / 2 + D / 10 + i * D / 5, 0.012), wood)
for z in (0.045, 0.105, 0.165):
    for y in (-D / 2, D / 2):
        slab('long', (W + 0.02, 0.014, 0.046), (0, y, z), wood)
    for x in (-W / 2, W / 2):
        slab('short', (0.014, D - 0.014, 0.046), (x, 0, z), wood)
for x in (-W / 2 + 0.012, W / 2 - 0.012):
    for y in (-D / 2 + 0.012, D / 2 - 0.012):
        slab('post', (0.028, 0.028, H + 0.012), (x, y, H / 2), wood)
for loc, size in (((0, D / 2, 0.2), (W, 0.014, 0.4)), ((0, -D / 2, 0.2), (W, 0.014, 0.4)),
                  ((W / 2, 0, 0.2), (0.014, D, 0.4)), ((-W / 2, 0, 0.2), (0.014, D, 0.4)),
                  ((0, 0, 0.006), (W, D, 0.012))):
    c = slab('collider', size, loc, wood, bevel=0.0005)
    passive(c)
    c.hide_render = True
    c.hide_viewport = True


def load(name):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f'{assets}/{name}/{name}.gltf')
    new = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in new if o.type == 'MESH']
    for o in meshes:
        world = o.matrix_world.copy()
        o.parent = None
        o.matrix_world = world
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
    for o in new:
        if o not in meshes:
            bpy.data.objects.remove(o)
    for o in meshes:
        o.location = (0, 5, -5)
        o.hide_render = True
    return meshes


kinds = [(n, load(n)) for n in ('sweet_potato', 'yellow_onion', 'lemon', 'food_apple_01')
         if os.path.exists(f'{assets}/{n}/{n}.gltf')]
assert kinds, 'no produce assets'

COUNT = 90
for i in range(COUNT):
    name, variants = kinds[(i * len(kinds)) // COUNT]  # poured kind by kind, like sorting by grade
    src = random.choice(variants)
    o = src.copy()
    scene.collection.objects.link(o)
    o.hide_render = False
    o.scale = (random.uniform(0.92, 1.08),) * 3
    release = 6 + int(i * 0.72)
    o.location = (random.uniform(-0.19, 0.19), random.uniform(-0.11, 0.11), 0.46 + random.uniform(0, 0.06))
    o.rotation_euler = [random.uniform(0, math.tau) for _ in range(3)]
    bpy.context.view_layer.objects.active = o
    bpy.ops.rigidbody.object_add(type='ACTIVE')
    rb = o.rigid_body
    rb.collision_shape = 'CONVEX_HULL'
    rb.mass = 0.15
    rb.friction = 0.7
    rb.restitution = 0.15
    rb.linear_damping = 0.08
    rb.angular_damping = 0.3
    rb.use_margin = True
    rb.collision_margin = 0.0008
    # Held out of shot until its turn.
    drop = o.location.copy()
    rb.kinematic = True
    rb.keyframe_insert('kinematic', frame=1)
    rb.keyframe_insert('kinematic', frame=release)
    rb.kinematic = False
    rb.keyframe_insert('kinematic', frame=release + 1)
    o.location = (drop.x, drop.y, 2.5 + i * 0.15)
    o.keyframe_insert('location', frame=1)
    o.keyframe_insert('location', frame=release - 4)
    o.location = drop
    o.keyframe_insert('location', frame=release - 3)
    o.keyframe_insert('location', frame=release + 1)

# A few loose pieces on the table for scale and depth.
for k, (x, y) in enumerate([(-0.44, -0.2), (-0.38, -0.29), (0.43, -0.17), (0.47, 0.12), (-0.5, 0.14)]):
    src = kinds[(k + 3) % len(kinds)][1][0]
    o = src.copy()
    scene.collection.objects.link(o)
    o.hide_render = False
    low = min((o.rotation_euler.to_matrix() @ Vector(c)).z for c in o.bound_box)
    o.location = (x, y, -low)
    o.rotation_euler.z = random.uniform(0, math.tau)

world = scene.rigidbody_world
world.substeps_per_frame = 20
world.solver_iterations = 30
world.point_cache.frame_start, world.point_cache.frame_end = 1, END
bpy.ops.ptcache.bake_all(bake=True)

# Sky light plus a warm low key and a cool rim.
w = bpy.data.worlds.new('sky')
scene.world = w
w.use_nodes = True
nt = w.node_tree
env = nt.nodes.new('ShaderNodeTexEnvironment')
env.image = bpy.data.images.load(f'{assets}/sky.hdr')
coord = nt.nodes.new('ShaderNodeTexCoord')
mapping = nt.nodes.new('ShaderNodeMapping')
mapping.inputs['Rotation'].default_value = (0, 0, math.radians(285))
nt.links.new(coord.outputs['Generated'], mapping.inputs['Vector'])
nt.links.new(mapping.outputs['Vector'], env.inputs['Vector'])
nt.links.new(env.outputs['Color'], nt.nodes['Background'].inputs['Color'])
nt.nodes['Background'].inputs['Strength'].default_value = 0.9


def area(energy, color, loc, size):
    light = bpy.data.lights.new('area', 'AREA')
    light.energy, light.color, light.size = energy, color, size
    o = bpy.data.objects.new('area', light)
    scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


area(30, (1.0, 0.72, 0.42), (-1.1, -0.5, 0.75), 0.5)
area(16, (0.65, 0.78, 1.0), (0.9, 0.8, 0.55), 0.4)

cam = bpy.data.cameras.new('cam')
cam.lens = 58
cam.dof.use_dof = True
cam.dof.aperture_fstop = 2.0
camera = bpy.data.objects.new('cam', cam)
scene.collection.objects.link(camera)
scene.camera = camera
target = bpy.data.objects.new('target', None)
scene.collection.objects.link(target)
track = camera.constraints.new('TRACK_TO')
track.target = target
track.track_axis, track.up_axis = 'TRACK_NEGATIVE_Z', 'UP_Y'
cam.dof.focus_object = target
# Wide while the crate fills, then swing round and push in to the finished harvest.
for frame, angle, dist, height, aim in ((1, -38, 1.75, 0.72, 0.17), (50, -14, 1.55, 0.74, 0.13),
                                        (END, 24, 0.96, 0.74, 0.11)):
    a = math.radians(angle)
    camera.location = (math.sin(a) * dist, -math.cos(a) * dist, height)
    camera.keyframe_insert('location', frame=frame)
    target.location = (0, -0.03, aim)
    target.keyframe_insert('location', frame=frame)

r = scene.render
r.engine = 'CYCLES'
r.resolution_x, r.resolution_y = 1280, 720
r.use_motion_blur = True
r.motion_blur_shutter = 0.45
r.image_settings.file_format = 'JPEG'
r.image_settings.quality = 90
r.use_persistent_data = True
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = 0.45
c = scene.cycles
c.samples = 24 if preview else 48
c.use_denoising = True
c.use_adaptive_sampling = True
prefs = bpy.context.preferences.addons['cycles'].preferences
for kind in ('OPTIX', 'CUDA'):
    try:
        prefs.compute_device_type = kind
        prefs.get_devices()
        for d in prefs.devices:
            d.use = d.type == kind
        if any(d.use for d in prefs.devices):
            c.device = 'GPU'
            print('DEVICE', kind)
            break
    except Exception as e:
        print('device', kind, e)

for frame in ([int(first), int(last)] if preview else range(int(first), int(last) + 1)):
    scene.frame_set(frame)
    r.filepath = f'{out}/f{frame:03d}.jpg'
    bpy.ops.render.render(write_still=True)
    print('RENDERED', frame, flush=True)
