"""
Membangun model 3D final lewat Blender (tanpa GUI) lalu mengekspornya ke .glb.

    blender --background --factory-startup --python tools/blender/build_assets.py -- <folder-keluaran>

Hasil (sebelum kompresi, lihat tools/compress-models.mjs):
    arm.raw.glb          lengan robot; tiap sendi = node terpisah dengan pivot di titik putar
    desk-props.raw.glb   meja dan alat-alat (tiap benda = node akar di origin lokalnya)

Konvensi
- Koordinat ditulis dalam sistem three.js (Y ke atas, Z ke arah kamera); fungsi T()
  mengubahnya ke Blender (Z ke atas). Exporter glTF mengembalikannya ke Y-up.
- Nama material = kunci MAT di src/scene/materials.ts. Material di sini hanya untuk
  pratinjau; scene mengganti material sesuai namanya.
- Nama node sendi lengan (turret, shoulder, elbow, wrist, hand, fingerL, fingerR)
  dibaca oleh src/scene/arm/RobotArm.tsx. Jarak antarsendi harus sama dengan ARM di
  src/scene/arm/ik.ts; src/scene/arm/model.test.ts memeriksanya.
"""

import math
import os
import sys

import bpy

OUT = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "."

# ---------------------------------------------------------------- dimensi lengan (= ik.ts)
L1, L2 = 2.4, 2.3
TURRET_Y = 0.38
SHOULDER_Y = 0.75
UPPER_X = 0.3  # offset samping lengan atas, gaya cobot
FINGER_Y = 0.47


# ---------------------------------------------------------------- utilitas
def T(x, y, z):
    """three.js (Y-up) → Blender (Z-up)."""
    return (x, -z, y)


def srgb(hex_):
    h = hex_.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c]


def material(name, color, metal=0.0, rough=0.5):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*srgb(color), 1)
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    return m


M = {
    "armShell": ("#e4e6e8", 0.45, 0.3),
    "armJoint": ("#1b1c1f", 0.25, 0.48),
    "armRubber": ("#121316", 0.0, 0.72),
    "armPlate": ("#cdd0d4", 1.0, 0.34),
    "hole": ("#0c0d0f", 0.0, 0.9),
    "led": ("#f08a4b", 0.0, 0.5),
    "metal": ("#a7adb4", 1.0, 0.32),
    "chrome": ("#e2e5e9", 1.0, 0.14),
    "graphite": ("#2e3136", 0.6, 0.42),
    "rubber": ("#1b1c1f", 0.0, 0.85),
    "plastic": ("#8e9298", 0.05, 0.55),
    "brass": ("#d8b24a", 1.0, 0.3),
    "pcb": ("#1f6b45", 0.0, 0.45),
    "chip": ("#18191b", 0.0, 0.6),
    "capacitor": ("#2c4fa0", 0.0, 0.4),
    "resistor": ("#c9b48a", 0.0, 0.55),
    "sponge": ("#e0b23a", 0.0, 0.95),
    "solderWire": ("#c8ccd1", 0.9, 0.25),
    "desk": ("#efefec", 0.0, 0.42),
    "deskLeg": ("#e4e4e1", 0.25, 0.35),
    "ironCollar": ("#f08a4b", 0.0, 0.5),
    "ledGreen": ("#5cff8a", 0.0, 0.5),
    "handle": ("#d94f2b", 0.0, 0.35),
}


def mat(key):
    c, metal, rough = M[key]
    return material(key, c, metal, rough)


def link(o, parent, pos=(0, 0, 0)):
    o.parent = parent
    o.location = T(*pos)
    return o


def empty(name, parent=None, pos=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(o)
    return link(o, parent, pos)


def finish(o, name, parent, pos, matkey, bevel=0.0, bseg=3, angle=35, rot=None):
    """Nama, material, bevel (diterapkan), halus per sudut, lalu parent."""
    o.name = name
    o.data.name = name
    if rot:
        o.rotation_euler = rot
    if matkey:
        o.data.materials.append(mat(matkey))
    if bevel > 0:
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = bseg
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(40)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier=mod.name)
    me = o.data
    try:
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(angle))
    except AttributeError:  # Blender < 4.1
        for p in me.polygons:
            p.use_smooth = True
        me.use_auto_smooth = True
        me.auto_smooth_angle = math.radians(angle)
    return link(o, parent, pos)


# sumbu silinder: Blender membuat silinder searah Z (= three Y)
AX_Y = None
AX_X = (0, math.radians(90), 0)
AX_Z = (math.radians(90), 0, 0)


def cyl(name, parent, r1, r2, h, pos=(0, 0, 0), matkey=None, axis=AX_Y, seg=48, bevel=0.0, bseg=3):
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r1, radius2=r2, depth=h)
    return finish(bpy.context.active_object, name, parent, pos, matkey, bevel, bseg, rot=axis)


def box(name, parent, w, h, d, pos=(0, 0, 0), matkey=None, bevel=0.0, bseg=3, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.active_object
    o.scale = (w, d, h)  # three (w, h, d) → Blender (x, y, z)
    bpy.ops.object.transform_apply(scale=True)
    return finish(o, name, parent, pos, matkey, bevel, bseg, rot=rot)


def torus(name, parent, R, r, pos=(0, 0, 0), matkey=None, seg=64, rseg=10, rot=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=rseg)
    return finish(bpy.context.active_object, name, parent, pos, matkey, rot=rot)


def sphere(name, parent, r, pos=(0, 0, 0), matkey=None, seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=seg // 2)
    return finish(bpy.context.active_object, name, parent, pos, matkey)


def housing(name, parent, r, width, pos, matkey="armShell"):
    """Rumah sendi melintang (sumbu x) dengan tutup membulat, gaya cobot."""
    cap = min(r * 0.55, width * 0.5)
    return cyl(name, parent, r, r, width + cap * 2, pos, matkey, axis=AX_X, seg=64, bevel=cap, bseg=8)


def link_shell(name, parent, r0, r1, length, pos, matkey="armShell"):
    """Segmen lengan meruncing dengan ujung membulat."""
    o = cyl(name, parent, r0, r1, length, (pos[0], pos[1] + length / 2, pos[2]), matkey, seg=64, bevel=min(r1 * 0.6, 0.12), bseg=6)
    return o


def boolean_diff(target, cutters):
    for c in cutters:
        mod = target.modifiers.new("cut", "BOOLEAN")
        mod.operation = "DIFFERENCE"
        mod.object = c
        bpy.context.view_layer.objects.active = target
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.data.objects.remove(c, do_unlink=True)


def join_by_material(node):
    """Gabungkan mesh anak langsung yang materialnya sama: lebih sedikit draw call."""
    groups = {}
    for c in list(node.children):
        if c.type == "MESH" and len(c.data.materials) == 1:
            groups.setdefault(c.data.materials[0].name, []).append(c)
    for key, objs in groups.items():
        if len(objs) < 2:
            objs[0].name = f"{node.name}_{key}"
            continue
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join()
        objs[0].name = f"{node.name}_{key}"


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for m in list(bpy.data.materials):
        bpy.data.materials.remove(m)


def export(path):
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_texcoords=False,
        export_normals=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
    )
    print("exported", path, os.path.getsize(path), "bytes")


# ================================================================ LENGAN
def build_arm():
    reset()
    root = empty("arm")
    base = empty("base", root)

    # pelat dasar aluminium dengan lubang baut tembus
    plate = box("plate", base, 1.5, 0.07, 1.5, (0, 0.035, 0), "armPlate", bevel=0.02, bseg=3)
    holes = []
    for x in (-0.6, 0, 0.6):
        for z in (-0.6, 0, 0.6):
            if x == 0 and z == 0:
                continue
            bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.045, depth=0.3, location=T(x, 0.035, z))
            holes.append(bpy.context.active_object)
    boolean_diff(plate, holes)
    for x in (-0.6, 0, 0.6):
        for z in (-0.6, 0, 0.6):
            if x == 0 and z == 0:
                continue
            # baut tanam di dalam lubang
            cyl("bolt", base, 0.03, 0.03, 0.03, (x, 0.05, z), "metal", seg=6, bevel=0.004)
            cyl("holeShadow", base, 0.044, 0.044, 0.004, (x, 0.002, z), "hole", seg=24)

    # flens & leher hitam berusuk
    cyl("flange", base, 0.53, 0.5, 0.1, (0, 0.12, 0), "armJoint", seg=72, bevel=0.012)
    for i in range(6):
        a = i / 6 * math.tau + 0.3
        cyl("screw", base, 0.03, 0.03, 0.02, (math.cos(a) * 0.47, 0.175, math.sin(a) * 0.47), "metal", seg=6, bevel=0.004)
    cyl("collar", base, 0.46, 0.44, 0.22, (0, 0.27, 0), "armJoint", seg=72, bevel=0.01)
    for y in (0.2, 0.25, 0.3):
        torus("rib", base, 0.452, 0.012, (0, y, 0), "armJoint")
    torus("ledRing", base, 0.445, 0.014, (0, 0.36, 0), "led")
    join_by_material(base)

    turret = empty("turret", base, (0, TURRET_Y, 0))
    cyl("turretShell", turret, 0.42, 0.4, 0.26, (0, 0.13, 0), "armShell", seg=72, bevel=0.05, bseg=5)
    cyl("turretBand", turret, 0.425, 0.425, 0.035, (0, 0.02, 0), "armJoint", seg=72)
    join_by_material(turret)

    shoulder = empty("shoulder", turret, (0, SHOULDER_Y - TURRET_Y, 0))
    housing("shoulderHousing", shoulder, 0.34, 0.46, (0.12, 0, 0))
    for dx in (-0.23, 0.23):
        cyl("shoulderRing", shoulder, 0.346, 0.346, 0.04, (0.12 + dx, 0, 0), "armJoint", axis=AX_X, seg=72)
    cyl("shoulderCap", shoulder, 0.2, 0.2, 0.02, (0.12 - 0.42, 0, 0), "armJoint", axis=AX_X, seg=48, bevel=0.006)
    link_shell("upper", shoulder, 0.25, 0.21, L1, (UPPER_X, 0, 0))
    for y in (0.5, L1 - 0.45):
        cyl("upperBand", shoulder, 0.255, 0.255, 0.04, (UPPER_X, y, 0), "armJoint", seg=64)
    join_by_material(shoulder)

    elbow = empty("elbow", shoulder, (0, L1, 0))
    housing("elbowHousing", elbow, 0.28, 0.48, (0.15, 0, 0))
    for dx in (-0.24, 0.24):
        cyl("elbowRing", elbow, 0.286, 0.286, 0.035, (0.15 + dx, 0, 0), "armJoint", axis=AX_X, seg=72)
    cyl("elbowCap", elbow, 0.17, 0.17, 0.02, (0.15 + 0.41, 0, 0), "armJoint", axis=AX_X, seg=48, bevel=0.006)
    link_shell("fore", elbow, 0.2, 0.165, L2, (0, 0, 0))
    for y in (0.42, L2 - 0.34):
        cyl("foreBand", elbow, 0.205, 0.205, 0.035, (0, y, 0), "armJoint", seg=64)
    join_by_material(elbow)

    wrist = empty("wrist", elbow, (0, L2, 0))
    housing("wristHousing", wrist, 0.19, 0.24, (0, 0, 0))
    for dx in (-0.12, 0.12):
        cyl("wristRing", wrist, 0.195, 0.195, 0.03, (dx, 0, 0), "armJoint", axis=AX_X, seg=64)
    join_by_material(wrist)

    hand = empty("hand", wrist)
    cyl("wristUnit", hand, 0.17, 0.16, 0.1, (0, 0.2, 0), "armShell", seg=64, bevel=0.015)
    cyl("wristFlange", hand, 0.18, 0.17, 0.07, (0, 0.28, 0), "armJoint", seg=64, bevel=0.01)
    box("gripperBody", hand, 0.46, 0.11, 0.22, (0, 0.36, 0), "armJoint", bevel=0.03, bseg=4)
    # rel pemandu jari
    box("rail", hand, 0.4, 0.02, 0.05, (0, 0.425, 0.06), "metal", bevel=0.005)
    box("rail", hand, 0.4, 0.02, 0.05, (0, 0.425, -0.06), "metal", bevel=0.005)
    join_by_material(hand)

    for name, side in (("fingerL", -1), ("fingerR", 1)):
        f = empty(name, hand, (side * 0.075, FINGER_Y, 0))
        box("finger", f, 0.07, 0.25, 0.15, (0, 0, 0), "armJoint", bevel=0.015)
        box("tip", f, 0.05, 0.06, 0.13, (side * -0.01, 0.135, 0), "armJoint", bevel=0.012)
        for y in (-0.08, -0.04, 0, 0.04, 0.08):
            box("tooth", f, 0.022, 0.018, 0.13, (side * -0.04, y, 0), "armRubber", bevel=0.004, bseg=2)
        join_by_material(f)

    export(os.path.join(OUT, "arm.raw.glb"))


# ================================================================ MEJA & ALAT
def build_props():
    reset()

    # meja putih
    desk = empty("desk")
    box("top", desk, 9.4, 0.2, 5.6, (0, -0.1, 0.3), "desk", bevel=0.04, bseg=4)
    for x, z in ((-4.45, -2.2), (4.45, -2.2), (-4.45, 2.8), (4.45, 2.8)):
        box("leg", desk, 0.16, 3.8, 0.16, (x, -2.1, z), "deskLeg", bevel=0.03, bseg=3)
        cyl("foot", desk, 0.07, 0.08, 0.04, (x, -4.0, z), "rubber", seg=24)
    box("bar", desk, 8.9, 0.12, 0.1, (0, -0.32, -2.2), "deskLeg", bevel=0.02)
    join_by_material(desk)

    # solder station (layar dirender oleh kode)
    st = empty("station")
    box("body", st, 1.15, 0.5, 0.85, (0, 0.25, 0), "graphite", bevel=0.05, bseg=4)
    box("panel", st, 1.0, 0.36, 0.02, (0, 0.26, 0.425), "chip", bevel=0.008)
    for x in (-0.45, 0.45):
        for z in (-0.32, 0.32):
            cyl("foot", st, 0.05, 0.05, 0.03, (x, 0.0, z), "rubber", seg=20)
    knob = cyl("knob", st, 0.1, 0.095, 0.08, (0.3, 0.27, 0.47), "chrome", axis=AX_Z, seg=48, bevel=0.012)
    knob.name = "knob"
    for i in range(16):
        a = i / 16 * math.tau
        box("knurl", st, 0.012, 0.012, 0.07, (0.3 + math.cos(a) * 0.098, 0.27 + math.sin(a) * 0.098, 0.47), "metal")
    sphere("led", st, 0.03, (0.3, 0.12, 0.43), "ledGreen", seg=16)
    cyl("socket", st, 0.05, 0.05, 0.04, (-0.35, 0.12, 0.44), "chrome", axis=AX_Z, seg=24, bevel=0.006)
    join_by_material(st)

    # dudukan solder
    hd = empty("holder")
    cyl("base", hd, 0.42, 0.46, 0.08, (0, 0.04, 0), "graphite", seg=64, bevel=0.02)
    box("tray", hd, 0.46, 0.03, 0.34, (0.05, 0.085, 0.18), "metal", bevel=0.008)
    box("sponge", hd, 0.42, 0.06, 0.3, (0.05, 0.11, 0.18), "sponge", bevel=0.012)
    coil = empty("coil", hd, (-0.08, 0.08, -0.1))
    # rotasi +0,75 rad pada sumbu x three sama dengan +0,75 pada sumbu x Blender
    coil.rotation_euler = (0.75, 0, 0)
    # pegas spiral dari kurva
    curve = bpy.data.curves.new("helix", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 0.011
    curve.bevel_resolution = 3
    sp = curve.splines.new("POLY")
    n = 300
    sp.points.add(n - 1)
    for i in range(n):
        t = i / (n - 1)
        a = t * math.tau * 7
        r = 0.09 + t * 0.06
        x, y, z = T(math.cos(a) * r, t * 0.75, math.sin(a) * r)
        sp.points[i].co = (x, y, z, 1)
    co = bpy.data.objects.new("spring", curve)
    bpy.context.collection.objects.link(co)
    bpy.context.view_layer.objects.active = co
    bpy.ops.object.select_all(action="DESELECT")
    co.select_set(True)
    bpy.ops.object.convert(target="MESH")
    co = bpy.context.active_object
    finish(co, "spring", coil, (0, 0, 0), "chrome")
    cyl("springBase", coil, 0.04, 0.03, 0.12, (0, 0, 0), "chrome", seg=24)
    iron = empty("iron", coil, (0, 0.08, 0))
    cyl("ironTip", iron, 0.0, 0.018, 0.14, (0, 0.07, 0), "chrome", seg=20)
    cyl("ironShaft", iron, 0.03, 0.03, 0.5, (0, 0.39, 0), "chrome", seg=24)
    cyl("ironCollar", iron, 0.045, 0.055, 0.1, (0, 0.68, 0), "ironCollar", seg=32, bevel=0.01)
    cyl("ironGrip", iron, 0.06, 0.07, 0.55, (0, 0.98, 0), "rubber", seg=40, bevel=0.02)
    for i in range(6):
        torus("gripRing", iron, 0.066, 0.006, (0, 0.8 + i * 0.07, 0), "rubber", seg=40, rseg=6)
    cyl("ironTail", iron, 0.05, 0.03, 0.14, (0, 1.31, 0), "rubber", seg=24)
    join_by_material(iron)
    join_by_material(coil)
    join_by_material(hd)

    # gulungan timah
    spool = empty("spool")
    cyl("flangeB", spool, 0.22, 0.22, 0.05, (0, 0.025, 0), "rubber", seg=48, bevel=0.01)
    cyl("wire", spool, 0.17, 0.17, 0.18, (0, 0.14, 0), "solderWire", seg=48)
    for i in range(14):
        torus("turn", spool, 0.172, 0.006, (0, 0.06 + i * 0.012, 0), "solderWire", seg=48, rseg=6)
    cyl("flangeT", spool, 0.22, 0.22, 0.05, (0, 0.255, 0), "rubber", seg=48, bevel=0.01)
    cyl("hub", spool, 0.05, 0.05, 0.3, (0, 0.14, 0), "plastic", seg=24)
    join_by_material(spool)

    # PCB kecil
    pcb = empty("pcb")
    box("board", pcb, 1.05, 0.035, 0.7, (0, 0, 0), "pcb", bevel=0.006)
    box("mcu", pcb, 0.34, 0.06, 0.34, (-0.2, 0.04, 0), "chip", bevel=0.008)
    for i in range(8):
        for side in (-1, 1):
            box("pin", pcb, 0.02, 0.012, 0.05, (-0.34 + i * 0.04 + 0.0, 0.025, side * 0.19), "chrome")
    box("ic", pcb, 0.16, 0.05, 0.1, (0.25, 0.035, -0.18), "chip", bevel=0.006)
    for i in range(8):
        box("header", pcb, 0.025, 0.12, 0.025, (-0.4 + i * 0.07, 0.07, 0.29), "brass")
        box("headerBase", pcb, 0.06, 0.03, 0.04, (-0.4 + i * 0.07, 0.03, 0.29), "chip")
    cyl("cap", pcb, 0.06, 0.06, 0.14, (0.3, 0.08, 0.12), "capacitor", seg=32, bevel=0.01)
    cyl("capTop", pcb, 0.058, 0.058, 0.005, (0.3, 0.152, 0.12), "chrome", seg=32)
    for i in range(4):
        box("resistor", pcb, 0.06, 0.02, 0.03, (0.05 + i * 0.07, 0.03, 0.15), "resistor", bevel=0.005)
    join_by_material(pcb)

    # wadah organizer (isi diatur kode)
    W, D, H, Tk = 1.9, 1.25, 0.42, 0.045
    org = empty("organizer")
    box("floor", org, W, Tk, D, (0, Tk / 2, 0), "plastic", bevel=0.01)
    box("front", org, W, H, Tk, (0, H / 2, D / 2), "plastic", bevel=0.012)
    box("back", org, W, H, Tk, (0, H / 2, -D / 2), "plastic", bevel=0.012)
    box("left", org, Tk, H, D, (-W / 2, H / 2, 0), "plastic", bevel=0.012)
    box("right", org, Tk, H, D, (W / 2, H / 2, 0), "plastic", bevel=0.012)
    box("div1", org, Tk, H * 0.85, D, (-0.15, H * 0.42, 0), "plastic", bevel=0.01)
    box("div2", org, W / 2 + 0.15, H * 0.85, Tk, (0.45, H * 0.42, 0), "plastic", bevel=0.01)
    join_by_material(org)

    # obeng (satu model, warna gagang diatur kode lewat material "handle")
    sd = empty("screwdriver")
    cyl("handle", sd, 0.1, 0.085, 0.42, (0, 0.21, 0), "handle", seg=10, bevel=0.025, bseg=3)
    cyl("grip", sd, 0.1, 0.1, 0.05, (0, 0.02, 0), "rubber", seg=32, bevel=0.012)
    cyl("neck", sd, 0.085, 0.06, 0.08, (0, 0.45, 0), "rubber", seg=32, bevel=0.01)
    cyl("shaft", sd, 0.022, 0.022, 0.6, (0, 0.79, 0), "chrome", seg=16)
    box("tip", sd, 0.05, 0.07, 0.012, (0, 1.1, 0), "chrome", bevel=0.003)
    join_by_material(sd)

    # baut & mur untuk instancing
    bolt = empty("bolt")
    cyl("head", bolt, 0.07, 0.07, 0.05, (0, 0, 0), "chrome", seg=6, bevel=0.008)
    cyl("thread", bolt, 0.028, 0.028, 0.28, (0, 0.165, 0), "chrome", seg=12)
    for i in range(10):
        torus("threadRing", bolt, 0.028, 0.004, (0, 0.05 + i * 0.025, 0), "chrome", seg=12, rseg=4)
    join_by_material(bolt)

    nut = empty("nut")
    n_ = cyl("hex", nut, 0.07, 0.07, 0.045, (0, 0, 0), "chrome", seg=6, bevel=0.006)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.032, depth=0.2)
    boolean_diff(n_, [bpy.context.active_object])
    join_by_material(nut)

    export(os.path.join(OUT, "desk-props.raw.glb"))


build_arm()
build_props()
print("SELESAI")
