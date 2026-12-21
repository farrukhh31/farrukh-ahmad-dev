"""
Farrukh Dev Hub — procedural avatar builder (Blender 4.x / 5.x).

Builds a stylised low-poly "developer hero", rigs it with a simple skeleton,
keys three animation clips (Idle, Walk, Wave) and exports a GLB for the web.

Run it either way:
  * Inside Blender:  Scripting tab -> open this file -> Run Script
  * Command line:    blender -b -P avatar/build_avatar.py
  * As a module:     python avatar/build_avatar.py   (needs `pip install bpy`)

Edit the material palette in build_mesh to customize the character.
"""
import math
import os
import sys

import bpy

from mathutils import Matrix, Vector

# --------------------------------------------------------------------------
# CONFIG — change these to customise the avatar
# --------------------------------------------------------------------------
WAVE_ARM = "R"           # which arm waves: "L" or "R"
FPS = 24

HERE = os.path.dirname(os.path.abspath(__file__)) if "__file__" in globals() else os.getcwd()
ROOT = os.path.dirname(HERE)
BLEND_PATH = os.path.join(HERE, "farrukh-avatar.blend")
GLB_PATH = os.path.join(ROOT, "public", "models", "avatar.glb")
PREVIEW_DIR = os.path.join(HERE, "previews")
RENDER_PREVIEWS = "--no-render" not in sys.argv

# --------------------------------------------------------------------------
# helpers
# --------------------------------------------------------------------------

def hex_to_rgba(h, a=1.0):
    h = h.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    # convert sRGB hex -> linear for Blender's colour fields
    lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(r), lin(g), lin(b), a)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scn = bpy.context.scene
    scn.render.fps = FPS
    return scn


def make_material(name, color, roughness=0.55, metallic=0.0, emit=None, emit_strength=0.0, image=None):
    mat = bpy.data.materials.new(name)
    try:
        mat.use_nodes = True  # deprecated (always on) in 5.x, still needed in 4.x
    except Exception:
        pass
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if image is not None:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = image
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    else:
        bsdf.inputs["Base Color"].default_value = hex_to_rgba(color)
    if emit:
        bsdf.inputs["Emission Color"].default_value = hex_to_rgba(emit)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    return mat


PARTS = []


def _finish(ob, name, mat, bone, smooth=True):
    ob.name = name
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if smooth:
        bpy.ops.object.shade_smooth()
    ob.data.materials.append(mat)
    vg = ob.vertex_groups.new(name=bone)
    vg.add(list(range(len(ob.data.vertices))), 1.0, "REPLACE")
    PARTS.append(ob)
    return ob


def sphere(name, loc, scale, mat, bone, rot=(0, 0, 0), seg=32, rings=16):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=loc, segments=seg, ring_count=rings)
    ob = bpy.context.active_object
    ob.scale = scale
    ob.rotation_euler = rot
    return _finish(ob, name, mat, bone)


def box(name, loc, half, mat, bone, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=2, location=loc)
    ob = bpy.context.active_object
    ob.scale = half
    ob.rotation_euler = rot
    return _finish(ob, name, mat, bone, smooth=False)


def torus(name, loc, major, minor, mat, bone, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=32, minor_segments=12, location=loc)
    ob = bpy.context.active_object
    ob.rotation_euler = rot
    return _finish(ob, name, mat, bone)


def limb(name, a, b, radius, mat, bone):
    a, b = Vector(a), Vector(b)
    d = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=d.length, location=(a + b) / 2, vertices=24)
    ob = bpy.context.active_object
    ob.rotation_euler = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_euler()
    return _finish(ob, name, mat, bone)


# --------------------------------------------------------------------------
# build the model
# --------------------------------------------------------------------------

def build_mesh():
    skin, hair, black, ivory, jacket, trim, denim, leather, gold, blush, brown = [
        make_material(name, color, .55) for name,color in zip(
        "Skin Espresso Ink Canvas Petrol Tangerine Denim Leather Brass Warm Iris".split(),
        "#f0c4a8 #201b20 #15131a #f4eee5 #263849 #c46a39 #202938 #50312e #f5ad47 #c98979 #4c251d".split())]
    def oval(loc, size, mat, bone='head', angle=0):
        sphere(mat.name,loc,size,mat,bone,(0,angle,0),24,14)
    def tube(points,rad,mat,bone='head'):
        for p,q in zip(points,points[1:]):
            limb(mat.name,p,q,rad,mat,bone)
        for p in points:
            sphere(mat.name,p,(rad,)*3,mat,bone,seg=10,rings=6)
    def soft(loc,size,mat,bone,r):
        bpy.ops.mesh.primitive_cube_add(size=2,location=loc)
        o=bpy.context.object
        o.scale=size
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        mod=o.modifiers.new('Edge','BEVEL')
        mod.width=r
        mod.segments=4
        bpy.ops.object.modifier_apply(modifier=mod.name)
        _finish(o,mat.name,mat,bone)
    oval((0,0,2.16),(.425,.402,.504),skin)
    oval((0,.073,2.31),(.484,.437,.48),hair)
    oval((0,-.421,2.06),(.049,.057,.045),skin)
    tube([(i*.027,-.384+i*i*.00075,1.935+.002*i*i) for i in range(-4,5)],.011,leather)
    oval((0,-.319,1.823),(.068,.014,.018),leather)
    for i in (-1,1):
        oval((.453*i,0,2.075),(.075,.066,.105),skin)
        oval((.477*i,-.053,2.075),(.034,.017,.058),blush)
        oval((.166*i,-.388,2.151),(.076,.031,.065),ivory)
        oval((.158*i,-.414,2.15),(.054,.023,.054),brown)
        oval((.158*i,-.428,2.155),(.043,.015,.042),black)
        oval((.158*i-.014,-.443,2.186),(.014,.007,.016),ivory)
        tube([(.083*i,-.403,2.275),(.177*i,-.38,2.304),(.251*i,-.333,2.28)],.021,hair)
        oval((.433*i,-.083,2.333),(.058,.138,.18),hair,angle=.15*i)
        oval((.056*i,-.406,1.994),(.056,.009,.012),leather,angle=.12*i)
    for x,y,z,w,h,a in [(-.29,-.24,2.47,.22,.145,-.92),(-.17,-.32,2.55,.31,.144,-.43),(.024,-.29,2.613,.348,.16,-.25),(.185,-.216,2.68,.26,.13,.08),(.362,-.195,2.5,.116,.194,-.43),(-.35,.01,2.55,.16,.17,.1)]:
        oval((x,y,z),(w,.183,h),hair,angle=a)
    limb('Neck',(0,0,1.55),(0,0,1.84),.155,skin,'neck')
    soft((0,0,1.315),(.393,.248,.363),jacket,'spine',.18)
    soft((0,0,1.025),(.365,.235,.065),denim,'spine',.045)
    soft((0,.28,1.35),(.341,.171,.362),trim,'spine',.12)
    soft((0,.446,1.26),(.24,.05,.146),leather,'spine',.04)
    torus('Hood',(0,.055,1.625),.238,.102,jacket,'spine')
    tube([(0,-.245,1.04),(0,-.252,1.57)],.01,ivory,'spine')
    soft((0,-.265,1.503),(.018,.016,.043),gold,'spine',.01)
    soft((.174,-.247,1.421),(.08,.016,.056),trim,'spine',.016)
    tube([(.148,-.268,1.393),(.148,-.268,1.451),(.201,-.268,1.451)],.008,ivory,'spine')
    limb('F',(.148,-.268,1.425),(.184,-.268,1.425),.008,ivory,'spine')
    soft((0,0,.935),(.358,.21,.13),denim,'hips',.09)
    for side,i in [('R',-1),('L',1)]:
        u,f,t,s,b=[n+'.'+side for n in ['upper_arm','forearm','thigh','shin','foot']]
        tube([(.304*i,-.201,1.25),(.313*i,-.214,1.53),(.308*i,-.137,1.633),(.304*i,.17,1.66)],.041,leather,'spine')
        soft((.31*i,-.251,1.386),(.043,.011,.029),gold,'spine',.01)
        oval((.475*i,0,1.446),(.146,.166,.267),jacket,u,-i*.27)
        oval((.545*i,0,1.16),(.133,.15,.222),jacket,f)
        limb('Cuff',(.55*i,0,.953),(.55*i,0,1.043),.127,denim,f)
        torus('Stripe',(.55*i,0,1),.126,.012,trim,f)
        oval((.55*i,-.015,.887),(.096,.105,.114),skin,f)
        oval((.496*i,-.095,.912),(.047,.046,.063),skin,f)
        soft((.202*i,0,.754),(.175,.192,.251),denim,t,.103)
        soft((.36*i,0,.726),(.04,.135,.087),denim,t,.03)
        soft((.21*i,0,.422),(.144,.156,.221),denim,s,.088)
        limb('Sock',(.21*i,0,.166),(.21*i,0,.291),.125,ivory,s)
        soft((.21*i,-.08,.125),(.164,.277,.106),ivory,b,.085)
        soft((.21*i,-.08,.052),(.174,.292,.049),leather,b,.044)
        soft((.21*i,.026,.176),(.17,.186,.086),trim,b,.062)
        for j in range(3):
            limb('Laces',(.21*i-.085,-.125-j*.044,.244-j*.012),(.21*i+.085,-.125-j*.044,.244-j*.012),.012,ivory,b)
    # join everything into ONE skinned mesh ---------------------------------
    bpy.ops.object.select_all(action="DESELECT")
    for ob in PARTS:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = PARTS[0]
    bpy.ops.object.join()
    body = bpy.context.active_object
    body.name = "AvatarBody"
    body.data.name = "AvatarBodyMesh"
    return body


BONES = [
    # name,          head,               tail,                parent
    ("root",        (0, 0, 0),          (0, 0, 0.25),        None),
    ("hips",        (0, 0, 1.0),        (0, 0, 1.25),        "root"),
    ("spine",       (0, 0, 1.25),       (0, 0, 1.65),        "hips"),
    ("neck",        (0, 0, 1.65),       (0, 0, 1.82),        "spine"),
    ("head",        (0, 0, 1.82),       (0, 0, 2.5),         "neck"),
    ("upper_arm.L", (0.5, 0, 1.58),     (0.55, 0, 1.28),     "spine"),
    ("forearm.L",   (0.55, 0, 1.28),    (0.55, 0, 0.9),      "upper_arm.L"),
    ("upper_arm.R", (-0.5, 0, 1.58),    (-0.55, 0, 1.28),    "spine"),
    ("forearm.R",   (-0.55, 0, 1.28),   (-0.55, 0, 0.9),     "upper_arm.R"),
    ("thigh.L",     (0.22, 0, 1.02),    (0.22, 0, 0.58),     "hips"),
    ("shin.L",      (0.22, 0, 0.58),    (0.22, 0, 0.22),     "thigh.L"),
    ("foot.L",      (0.22, 0, 0.22),    (0.22, -0.32, 0.05), "shin.L"),
    ("thigh.R",     (-0.22, 0, 1.02),   (-0.22, 0, 0.58),    "hips"),
    ("shin.R",      (-0.22, 0, 0.58),   (-0.22, 0, 0.22),    "thigh.R"),
    ("foot.R",      (-0.22, 0, 0.22),   (-0.22, -0.32, 0.05), "shin.R"),
]


def build_rig(body):
    data = bpy.data.armatures.new("AvatarRig")
    rig = bpy.data.objects.new("AvatarRig", data)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for name, head, tail, parent in BONES:
        eb = data.edit_bones.new(name)
        eb.head, eb.tail = head, tail
        if parent:
            eb.parent = data.edit_bones[parent]
    bpy.ops.object.mode_set(mode="OBJECT")

    body.parent = rig
    mod = body.modifiers.new("Armature", "ARMATURE")
    mod.object = rig
    return rig


# --------------------------------------------------------------------------
# animation
# --------------------------------------------------------------------------

def rot(pb, frame, axis, degrees):
    """Key a rotation about a WORLD axis ('X','Y','Z') on a pose bone."""
    r_world = Matrix.Rotation(math.radians(degrees), 3, axis)
    r_rest = pb.bone.matrix_local.to_3x3()
    pb.rotation_mode = "QUATERNION"
    pb.rotation_quaternion = (r_rest.inverted() @ r_world @ r_rest).to_quaternion()
    pb.keyframe_insert("rotation_quaternion", frame=frame)


def combine(pb, frame, rotations):
    """Key several world-axis rotations at once (applied in order X, Y, Z)."""
    r_world = Matrix.Identity(3)
    for axis, deg in rotations:
        r_world = Matrix.Rotation(math.radians(deg), 3, axis) @ r_world
    r_rest = pb.bone.matrix_local.to_3x3()
    pb.rotation_mode = "QUATERNION"
    pb.rotation_quaternion = (r_rest.inverted() @ r_world @ r_rest).to_quaternion()
    pb.keyframe_insert("rotation_quaternion", frame=frame)


def lift(pb, frame, dz):
    r_rest = pb.bone.matrix_local.to_3x3()
    pb.location = r_rest.inverted() @ Vector((0, 0, dz))
    pb.keyframe_insert("location", frame=frame)


def new_action(rig, name):
    act = bpy.data.actions.new(name)
    act.use_fake_user = True
    if rig.animation_data is None:
        rig.animation_data_create()
    rig.animation_data.action = act
    return act


def reset_pose(rig):
    for pb in rig.pose.bones:
        pb.rotation_mode = "QUATERNION"
        pb.rotation_quaternion = (1, 0, 0, 0)
        pb.location = (0, 0, 0)


def key_all_rest(rig, frame):
    for pb in rig.pose.bones:
        pb.rotation_mode = "QUATERNION"
        pb.rotation_quaternion = (1, 0, 0, 0)
        pb.keyframe_insert("rotation_quaternion", frame=frame)


def make_idle(rig):
    new_action(rig, "Idle")
    reset_pose(rig)
    P = rig.pose.bones
    n = 72
    for f in range(0, n + 1, 6):
        t = 2 * math.pi * f / n
        s = math.sin(t)
        rot(P["spine"], f, "X", 1.6 * s)
        rot(P["head"], f, "X", -1.2 * s)
        combine(P["head"], f, [("X", -1.2 * s), ("Z", 2.5 * math.sin(t + 1.0))])
        rot(P["upper_arm.L"], f, "Y", -3 - 1.5 * s)
        rot(P["upper_arm.R"], f, "Y", 3 + 1.5 * s)
        rot(P["forearm.L"], f, "X", -5 - 2 * s)
        rot(P["forearm.R"], f, "X", -5 - 2 * s)
        lift(P["hips"], f, 0.012 * s)
    return n


def make_walk(rig):
    new_action(rig, "Walk")
    reset_pose(rig)
    P = rig.pose.bones
    n = 24
    for f in range(0, n + 1, 2):
        ph = 2 * math.pi * f / n
        for side, sgn in (("L", 1), ("R", -1)):
            fwd = 36 * math.sin(ph) * sgn            # thigh forward swing (deg)
            rot(P[f"thigh.{side}"], f, "X", -fwd)    # negative X = forward (-Y)
            bend = 48 * max(0.0, math.cos(ph) * sgn) ** 1.2
            rot(P[f"shin.{side}"], f, "X", bend)     # knee bends foot backwards
            rot(P[f"foot.{side}"], f, "X", -0.35 * fwd + 0.25 * bend)
            arm = -30 * math.sin(ph) * sgn           # arms swing opposite the legs
            rot(P[f"upper_arm.{side}"], f, "X", -arm)
            rot(P[f"forearm.{side}"], f, "X", -(22 + 10 * max(0.0, -arm / 30)))
        lift(P["hips"], f, 0.035 * math.cos(2 * ph))
        rot(P["spine"], f, "Z", 5 * math.sin(ph))
        rot(P["head"], f, "Z", -4 * math.sin(ph))
    return n


def make_wave(rig):
    new_action(rig, "Wave")
    reset_pose(rig)
    P = rig.pose.bones
    arm = P[f"upper_arm.{WAVE_ARM}"]
    fore = P[f"forearm.{WAVE_ARM}"]
    up = 150 if WAVE_ARM == "R" else -150   # raise the arm out and up
    n = 64
    for f in (0, 12, 52, 64):
        raised = 1.0 if f in (12, 52) else 0.0
        rot(arm, f, "Y", up * raised)
        rot(P["spine"], f, "Z", (-4 if WAVE_ARM == "R" else 4) * raised)
        rot(P["head"], f, "Z", (6 if WAVE_ARM == "R" else -6) * raised)
    swing = 28 if WAVE_ARM == "R" else -28
    for f, v in zip((0, 12, 18, 24, 30, 36, 42, 48, 52, 64), (0, 10, swing, -swing, swing, -swing, swing, -swing, 5, 0)):
        rot(fore, f, "Y", v)
    # make sure every other bone sits at rest at both ends of the clip
    for name in ("forearm.L", "upper_arm.L", "thigh.L", "thigh.R", "shin.L", "shin.R"):
        if name == f"upper_arm.{WAVE_ARM}":
            continue
        for f in (0, 64):
            rot(P[name], f, "X", 0)
    return n


def build_animations(rig):
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="POSE")
    bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"
    idle_n = make_idle(rig)
    walk_n = make_walk(rig)
    wave_n = make_wave(rig)
    bpy.ops.object.mode_set(mode="OBJECT")
    return {"Idle": idle_n, "Walk": walk_n, "Wave": wave_n}


# --------------------------------------------------------------------------
# export + previews
# --------------------------------------------------------------------------

def export_glb(rig, body):
    os.makedirs(os.path.dirname(GLB_PATH), exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    rig.select_set(True)
    body.select_set(True)
    bpy.context.view_layer.objects.active = rig
    kwargs = dict(
        filepath=GLB_PATH,
        export_format="GLB",
        use_selection=True,
        export_animations=True,
        export_animation_mode="ACTIONS",
        export_skins=True,
        export_yup=True,
        export_apply=False,
        export_cameras=False,
        export_lights=False,
    )
    bpy.ops.export_scene.gltf(**kwargs)
    print("GLB written:", GLB_PATH, os.path.getsize(GLB_PATH) // 1024, "KB")


def render_previews(rig):
    os.makedirs(PREVIEW_DIR, exist_ok=True)
    scn = bpy.context.scene
    # simple studio
    bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, 0))
    floor = bpy.context.active_object
    floor.data.materials.append(make_material("Floor", "#0a1020", roughness=0.35, metallic=0.4))
    world = bpy.data.worlds.new("W")
    scn.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = hex_to_rgba("#050a18")
    bg.inputs["Strength"].default_value = 0.6

    def light(name, kind, loc, energy, color="#ffffff", size=4):
        d = bpy.data.lights.new(name, kind)
        d.energy = energy
        d.color = hex_to_rgba(color)[:3]
        if kind == "AREA":
            d.size = size
        o = bpy.data.objects.new(name, d)
        scn.collection.objects.link(o)
        o.location = loc
        direction = Vector((0, 0, 1.3)) - Vector(loc)
        o.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        return o

    light("Key", "AREA", (-3.5, -4, 4.5), 700, "#ffffff", 4)
    light("Rim", "AREA", (4, 3, 3.5), 900, "#22d3ee", 3)
    light("Fill", "AREA", (4, -3, 2), 250, "#8b5cf6", 4)

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 60
    cam = bpy.data.objects.new("Cam", cam_d)
    scn.collection.objects.link(cam)
    scn.camera = cam

    scn.render.engine = "CYCLES"
    scn.cycles.device = "CPU"
    scn.cycles.samples = 6
    scn.render.film_transparent=True
    floor.hide_render=True
    scn.cycles.use_denoising = False
    scn.render.resolution_x, scn.render.resolution_y = 720, 900

    shots = [
        ("avatar_front_idle", "Idle", 0, (0, -5.7, 1.55)),
        ("avatar_three_quarter_wave", "Wave", 30, (-5.6, -6.0, 1.45)),
        ("avatar_walk", "Walk", 4, (5.6, -5.8, 1.4)),
    ]
    for fname, action, frame, pos in shots:
        rig.animation_data.action = bpy.data.actions[action]
        scn.frame_set(frame)
        cam.location = pos
        look = Vector((0, 0, 1.4)) - Vector(pos)
        cam.rotation_euler = look.to_track_quat("-Z", "Y").to_euler()
        scn.render.filepath = os.path.join(PREVIEW_DIR, fname + ".png")
        bpy.ops.render.render(write_still=True)
        print("preview:", scn.render.filepath)


def main():
    reset_scene()
    body = build_mesh()
    rig = build_rig(body)
    clips = build_animations(rig)
    rig.animation_data.action = bpy.data.actions["Idle"]
    bpy.context.scene.frame_start = 0
    bpy.context.scene.frame_end = max(clips.values())
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    print("Saved .blend:", BLEND_PATH)
    export_glb(rig, body)
    if RENDER_PREVIEWS:
        render_previews(rig)


if __name__ == "__main__":
    main()
