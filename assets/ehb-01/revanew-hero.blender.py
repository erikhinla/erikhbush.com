# RevAnew hero: one dark video slab on a paper desk, ten paper sheets fanning out. Text-free.
import bpy, math, random
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = 160; sc.cycles.use_denoising = True
sc.cycles.device = 'CPU'
sc.render.resolution_x, sc.render.resolution_y = 1600, 1000
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'

def mat(name, rgb, rough=0.6, emit=None, strength=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*rgb, 1); bs.inputs["Roughness"].default_value = rough
    if emit:
        bs.inputs["Emission Color"].default_value = (*emit, 1); bs.inputs["Emission Strength"].default_value = strength
    return m

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)

desk = mat("desk", srgb("#d9cfbd"), 0.85)
paper = mat("paper", srgb("#fffdf9"), 0.7)
ink = mat("ink", srgb("#141414"), 0.35)
screen = mat("screen", srgb("#1b1b1b"), 0.2, emit=srgb("#f3ede2"), strength=0.0)
red = mat("red", srgb("#d9261c"), 0.4, emit=srgb("#d9261c"), strength=1.2)

bpy.ops.mesh.primitive_plane_add(size=400); bpy.context.object.data.materials.append(desk)

# the source video: dark slab with a lit frame and a red play mark
bpy.ops.mesh.primitive_cube_add(location=(-0.9, 0.1, 0.06)); s = bpy.context.object
s.scale = (2.0, 1.15, 0.06); s.rotation_euler[2] = math.radians(-6); s.data.materials.append(ink)
bpy.ops.mesh.primitive_plane_add(size=1, location=(-0.9, 0.1, 0.125)); f = bpy.context.object
f.scale = (3.7, 2.05, 1); f.rotation_euler[2] = math.radians(-6)
gl = mat("glow", srgb("#0c0c0c"), 0.15, emit=srgb("#3a2a22"), strength=0.6); f.data.materials.append(gl)
bpy.ops.mesh.primitive_cylinder_add(vertices=3, radius=0.32, depth=0.02, location=(-0.9, 0.1, 0.14))
t = bpy.context.object; t.rotation_euler[2] = math.radians(-6); t.data.materials.append(red)

# ten sheets fanning out to the right, slight lift and curl
for i in range(10):
    a = math.radians(-50 + i * 11.0)
    r = 1.25 + 0.03 * i
    x = 0.45 + r * math.cos(a); y = 0.1 + r * math.sin(a)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, 0.015 + 0.009 * i)); p = bpy.context.object
    p.scale = (0.85, 1.1, 1); p.rotation_euler = (math.radians(random.uniform(-2, 2)), math.radians(random.uniform(-2, 2)), a + math.radians(random.uniform(-4, 4)))
    bpy.ops.object.modifier_add(type='SOLIDIFY'); p.modifiers[-1].thickness = 0.008
    p.data.materials.append(paper)
    # one red-edged sheet as the accent
    if i == 6:
        bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, 0.035 + 0.012 * i)); e = bpy.context.object
        e.scale = (0.85, 0.06, 1); e.rotation_euler[2] = a; e.data.materials.append(red)
    # faint ink lines on each sheet, no letters
    for k in range(4):
        bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0)); ln = bpy.context.object
        ln.scale = (0.55 - 0.08 * (k % 2), 0.025, 1)
        ln.parent = p; ln.location = (-0.04, 0.32 - k * 0.16, 0.02)
        lm = mat(f"line{i}{k}", srgb("#4d4a44"), 0.8); ln.data.materials.append(lm)

# camera: low raking three-quarter view
bpy.ops.object.camera_add(location=(0.25, -7.4, 4.0)); cam = bpy.context.object
d = (0.25 - 0.25, 0.45 + 7.4, 0.0 - 4.0); import mathutils
cam.rotation_euler = mathutils.Vector(d).to_track_quat('-Z', 'Y').to_euler()
cam.data.lens = 32; cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 8.0; cam.data.dof.aperture_fstop = 5.6
sc.camera = cam

# light: warm window key from left, soft fill
bpy.ops.object.light_add(type='AREA', location=(-28, 8, 6.0)); k = bpy.context.object
k.data.energy = 150000; k.data.size = 3.5; k.data.color = (1.0, 0.9, 0.78)
k.rotation_euler = mathutils.Vector((28, -8, -6.0)).to_track_quat('-Z', 'Y').to_euler()
bpy.ops.object.light_add(type='AREA', location=(7, 6, 6)); fl = bpy.context.object
fl.data.energy = 35; fl.data.size = 8; fl.data.color = (0.85, 0.9, 1.0)
fl.rotation_euler = mathutils.Vector((-7, -6, -6)).to_track_quat('-Z', 'Y').to_euler()
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.35, 0.31, 0.27, 1)

bpy.ops.object.light_add(type="SUN", location=(0,0,10)); sn = bpy.context.object; sn.data.energy = 0.9; sn.data.angle = 0.6; sn.rotation_euler = (0.5, -0.6, 0)
for o in bpy.data.objects:
    if o.type == "LIGHT": o.visible_camera = False
sc.render.filepath = "/root/.hermes/cache/scratch/revanew-hero.png"
bpy.ops.render.render(write_still=True)
print("RENDERED")
