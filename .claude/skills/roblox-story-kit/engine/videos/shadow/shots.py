"""shadow: "In this town, your shadow does whatever you secretly want to do."
Shots keyed to script words. Shadows are real characters in one dark material with glowing eyes
(shadow_char), tied to their owner's feet by a flat dark streak (tether); owners cast no real shadow."""
from shotkit import *
from rbx import story
from rbx.story import *
import math, os, random
from mathutils import Vector
from rbx.sets import set_obj_visible, checker_mat
from rbx.core import noise
from rbx.story import _live

V = Video(__file__)
story.bind(V)
TEX = os.path.join(rbx.ASSETS, "tex")
T = w

# ------------------------------------------------------------------ layout (W.town: school front y 12, open street x -40..40, y -55..10)
TABLE = (1.0, -1.0)
EP = (4.0, -30.0, 0.0)            # Eddie at the climax
SP = (0.0, -20.0, 0.0)            # Mister Smiles
GP = (-3.0, -3.0, 0.0)            # his giant shadow
GS = 7.0                          # giant scale (36 units, the school is 26)
CY, PU, GY = "#58d8ff", "#ff3a6a", "#b8b0ff"     # rim colours: Eddie's shadow, the robber's, everyone else's


def ck(cam, t, loc, tgt, lens=24, fstop=8, ease=None):
    cam.key(t, loc, tgt, lens=lens, focus=tgt, fstop=fstop, ease=ease)


def head_of(p, s=1.0, dz=0.0):
    return (p[0], p[1], p[2] + FH * s + dz)


def torus(name, R, r, loc, m, parent=None, coll=None, rot=(0, 0, 0), scale=(1, 1, 1), seg=20, ring=8):
    """Torus in the XZ plane (ring faces -Y)."""
    from rbx.core import _obj
    verts, faces = [], []
    for i in range(seg):
        a = i / seg * math.tau
        for j in range(ring):
            b = j / ring * math.tau
            rr = R + r * math.cos(b)
            verts.append((rr * math.cos(a), r * math.sin(b), rr * math.sin(a)))
    for i in range(seg):
        for j in range(ring):
            a0 = i * ring + j; a1 = i * ring + (j + 1) % ring
            b0 = ((i + 1) % seg) * ring + j; b1 = ((i + 1) % seg) * ring + (j + 1) % ring
            faces.append((a0, b0, b1, a1))
    me = D.meshes.new(name)
    me.from_pydata(verts, [], faces)
    for poly in me.polygons:
        poly.use_smooth = True
    me.materials.append(m)
    ob = _obj(name, me, coll, loc, rot, parent)
    ob.scale = scale
    return ob


def sparkle(name, loc, t, s=1.0, n=10, col="#ffe14a", light_=True):
    rnd = random.Random(hash(name) % 997)
    Ms = mat("spark_" + col, hexc(col), 0.3, emit=hexc(col), estr=10.0)
    for i in range(n):
        a = i / n * math.tau
        st = sphere(f"{name}_s{i}", 0.12 * s, tuple(loc), Ms, (1, 1, 1), seg=8)
        st.scale = (0.01,) * 3
        st.keyframe_insert("scale", frame=F(t - 0.03))
        st.keyframe_insert("location", frame=F(t - 0.03))
        st.scale = (1.3, 1.3, 1.3)
        st.keyframe_insert("scale", frame=F(t + 0.05))
        st.location = tuple(Vector(loc) + Vector((math.cos(a) * 1.6, rnd.uniform(-0.6, 0.6), math.sin(a) * 1.6 + 0.4)) * s)
        st.scale = (0.01,) * 3
        st.keyframe_insert("location", frame=F(t + 0.4))
        st.keyframe_insert("scale", frame=F(t + 0.4))
    ring = torus(name + "_ring", 0.6 * s, 0.03 * s, tuple(loc), Ms)
    ring.scale = (0.01, 0.01, 0.01)
    ring.keyframe_insert("scale", frame=F(t - 0.02))
    ring.scale = (1.8, 1.8, 1.8)
    ring.keyframe_insert("scale", frame=F(t + 0.14))
    ring.scale = (0.01, 0.01, 0.01)
    ring.keyframe_insert("scale", frame=F(t + 0.24))
    if light_:
        lt = light(name + "_fl", "POINT", tuple(Vector(loc) + Vector((0, -1, 1))), 0, (1.0, 0.92, 0.5), 1.0)
        lt.data.keyframe_insert("energy", frame=F(t - 0.03))
        lt.data.energy = 300 * s
        lt.data.keyframe_insert("energy", frame=F(t + 0.03))
        lt.data.energy = 0
        lt.data.keyframe_insert("energy", frame=F(t + 0.3))


def dust(name, loc, t, s=1.0, n=8):
    rnd = random.Random(hash(name) % 991)
    Md = mat("dust", hexc("#d8ccb4"), 0.95, emit=hexc("#b8ab92"), estr=0.3)
    for i in range(n):
        a = i / n * math.tau
        p = Vector(loc) + Vector((math.cos(a), math.sin(a), 0.3)) * s
        ob = sphere(f"{name}{i}", 1.0 * s, tuple(p), Md, (1, 1, 0.7), seg=12)
        ob.scale = (0.01,) * 3
        ob.keyframe_insert("scale", frame=F(t - 0.02))
        ob.keyframe_insert("location", frame=F(t - 0.02))
        ob.scale = (1.3,) * 3
        ob.location = tuple(Vector(loc) + Vector((math.cos(a) * 3.2, math.sin(a) * 3.2, 0.8 + rnd.uniform(0, 1))) * s)
        ob.keyframe_insert("scale", frame=F(t + 0.3))
        ob.keyframe_insert("location", frame=F(t + 0.3))
        ob.scale = (0.01,) * 3
        ob.keyframe_insert("scale", frame=F(t + 1.0))


def person_src(name, i, t0, t1, mode):
    src = D.collections.new(name)
    k = chars.kid(i, coll=src)
    k.pose(t0, loc=(0, 0, 0), rot=0)
    k.blink(t0, t1)
    if mode == "laugh":
        laugh(k, t0, t1, rate=4.5 + (i % 3))
        k.act(t0, "hands_head" if i % 2 else "point", 0.8)
    elif mode == "cheer":
        k.face(t0, "joy")
        k.act(t0, "cheer")
        k.jump(t0 + (i % 3) * 0.1, 1.2, 0.45)
        k.jump(t0 + 0.6 + (i % 3) * 0.1, 1.2, 0.45)
    elif mode == "scared":
        k.face(t0, "scream")
        k.panic(t0, t1)
    elif mode == "lookup":
        k.face(t0, "terror")
        k.pose(t0, head=(0, -30, 0), armL=(40, 50), armR=(40, 50))
    return src


def people(t0, t1, mode, pts, look=None, seed=0):
    srcs = [person_src(f"P_{mode}{j}", 500 + j * 3, t0, t1, mode) for j in range(4)]
    rnd = random.Random(seed)
    obs = []
    for k, p in enumerate(pts):
        r = facing(p, look) if look else 0
        obs.append(instance(f"pp{mode}{k}", srcs[rnd.randrange(4)], p, rot=(0, 0, r + rnd.uniform(-12, 12))))
    return obs


def ring_pts(center, r0, r1, n, a0=0, a1=360, seed=1):
    rnd = random.Random(seed)
    out = []
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * (i + 0.5) / n + rnd.uniform(-6, 6))
        r = rnd.uniform(r0, r1)
        out.append((center[0] + math.cos(a) * r, center[1] + math.sin(a) * r, 0.0))
    return out


def superman(ch, t, tilt=78):
    ch.pose(t, armR=(175, 6), armL=(-10, 10), legL=(-4, 2), legR=(6, 2), head=(0, -55, 0))
    ch.root.rotation_euler[0] = math.radians(tilt)
    ch.root.keyframe_insert("rotation_euler", index=0, frame=F(t))


def shop(name, x, y, w=14, h=10, color="#f2c14e", sign=None):
    box(name, (w, 10, h), (x, y + 5, h / 2), mat(name + "_wall", hexc(color), 0.7), 0.1)
    box(name + "_roof", (w + 1, 11, 1.0), (x, y + 5, h + 0.5), mat("roof_dark", hexc("#6a3b2f"), 0.7), 0.1)
    box(name + "_door", (2.6, 0.3, 5.0), (x, y - 0.05, 2.5), mat("door_brown", hexc("#6b4226"), 0.5), 0.05)
    for sx in (-1, 1):
        box(name + f"_win{sx}", (3.2, 0.2, 2.8), (x + sx * w * 0.3, y - 0.05, 4.0),
            mat("win_blue", hexc("#9fd3f2"), 0.1, emit=hexc("#9fd3f2"), estr=0.4), 0.05)
    if sign:
        card(name + "_sign", w * 0.75, w * 0.75 * 0.286, (x, y - 0.25, h - 1.7), img_mat(sign, os.path.join(TEX, sign + ".png"), 0.5), "-Y")


def bank():
    Ms = mat("bank_stone", hexc("#e9e3d2"), 0.7)
    box("bank_body", (20, 9, 13), (0, -65, 6.5), Ms, 0.1)
    box("bank_roof", (21, 10, 1.2), (0, -65, 13.6), mat("bank_roofc", hexc("#b9b2a0"), 0.6), 0.1)
    box("bank_steps", (10, 3, 0.6), (0, -59.0, 0.3), Ms, 0.05)
    for k, x in enumerate((-8, -5, 5, 8)):
        cyl(f"bank_col{k}", 0.6, 9.5, (x, -59.7, 5.4), mat("bank_col", hexc("#f6f3ea"), 0.5), 16)
    card("bank_sign", 10, 2.86, (0, -60.45, 11.0), img_mat("bank_sign", os.path.join(TEX, "bank_sign.png"), 0.5), "+Y")
    box("bank_doorway", (4.4, 0.2, 6.2), (0, -60.45, 3.1), mat("bank_dark", hexc("#1b1712"), 0.9), 0)
    Md = mat("bank_door", hexc("#5a3a22"), 0.5)
    doors = []
    for sx in (-1, 1):
        h = empty(f"door_h{sx}", (sx * 2.2, -60.25, 0.0))
        box(f"door{sx}", (2.2, 0.25, 6.1), (-sx * 1.1, 0, 3.05), Md, 0.04, parent=h)
        doors.append(h)
    return doors


def open_doors(doors, t):
    for sx, h in zip((-1, 1), doors):
        h.keyframe_insert("rotation_euler", index=2, frame=F(t))
        h.rotation_euler[2] = math.radians(sx * 115)
        h.keyframe_insert("rotation_euler", index=2, frame=F(t + 0.2))
        h.rotation_euler[2] = math.radians(sx * 100)
        h.keyframe_insert("rotation_euler", index=2, frame=F(t + 0.35))


def bag(name, parent=None, loc=(0, 0, 0), s=1.0):
    root = empty(name, loc, parent=parent)
    Mb = mat("bag_tan", hexc("#d8c08a"), 0.85)
    sphere(name + "_b", 1.15 * s, (0, 0, 0), Mb, (1, 0.9, 1.05), parent=root, seg=20)
    cyl(name + "_n", 0.35 * s, 0.7 * s, (0, 0, 1.2 * s), Mb, 12, parent=root)
    cyl(name + "_tie", 0.4 * s, 0.14 * s, (0, 0, 1.0 * s), mat("bag_rope", hexc("#7a4a22"), 0.8), 12, parent=root)
    for sy, fc in ((-1, "-Y"), (1, "+Y")):
        card(name + f"_d{sy}", 1.1 * s, 1.1 * s, (0, sy * 1.06 * s, 0.05), img_mat("dollar", os.path.join(TEX, "dollar.png"), 0.5, alpha=True),
             fc, parent=root)
    return root


def money_rain(prefix, center, t0, t1, n=26, spread=6.0, h=9.0, seed=1):
    rnd = random.Random(seed)
    M = img_mat("dollar", os.path.join(TEX, "dollar.png"), 0.5, alpha=True)
    for i in range(n):
        p0 = (center[0] + rnd.uniform(-spread, spread), center[1] + rnd.uniform(-spread * 0.5, spread * 0.5), center[2] + h + rnd.uniform(0, 4))
        ob = card(f"{prefix}{i}", 0.9, 0.9, p0, M, "-Y")
        ts = t0 + rnd.uniform(-0.6, 0.3)
        ob.keyframe_insert("location", frame=F(ts))
        ob.location = (p0[0] + rnd.uniform(-1, 1), p0[1], p0[2] - (t1 - ts) * rnd.uniform(4, 6))
        ob.keyframe_insert("location", frame=F(t1 + 0.2))
        set_interp(ob, "location", F(ts), "LINEAR")
        ob.rotation_euler = (math.radians(90), rnd.uniform(-1, 1), rnd.uniform(-1, 1))
        noise(ob, "rotation_euler", 1, 0.6, 6)


def cop(i, t0, t1, expr="worried", p=(0, 0, 0), rot=0.0):
    C = chars.kid(70 + i, shirt="#2a4fa0", pants="#1e2a4a", hair="cap", hair_color="#1e2a4a")
    _live(C, t0, t1, expr)
    C.pose(t0, loc=p, rot=rot)
    return C


def zzz(name, base, t0, t1, yaw=0.0, s=1.0, n=3):
    M = mat("zzz_white", (1, 1, 1), 0.4, emit=(0.75, 0.85, 1.0), estr=1.6)
    for k in range(n):
        ob = text(f"{name}{k}", "Z", base, 0.9 * s, M, rot=(90, 0, yaw), extrude=0.06)
        ts = t0 + k * 0.32
        p = Vector(base)
        side = Vector((math.cos(math.radians(yaw)), math.sin(math.radians(yaw)), 0))
        ob.scale = (0.01,) * 3
        ob.location = p
        ob.keyframe_insert("scale", frame=F(ts))
        ob.keyframe_insert("location", frame=F(ts))
        ob.scale = (1 + 0.35 * k,) * 3
        ob.location = p + side * (0.6 + 0.5 * k) * s + Vector((0, 0, (1.0 + 0.9 * k) * s))
        ob.keyframe_insert("scale", frame=F(ts + 0.5))
        ob.keyframe_insert("location", frame=F(ts + 0.5))
        ob.location = p + side * (1.0 + 0.6 * k) * s + Vector((0, 0, (2.2 + 1.0 * k) * s))
        ob.keyframe_insert("location", frame=F(max(t1, ts + 1.0)))


def medal(name, ch):
    root = empty(name, (0, -0.56, 1.35), parent=ch.hip)
    Mr = mat("ribbon_blue", hexc("#2f6fd0"), 0.6)
    box(name + "_r1", (0.18, 0.04, 1.2), (-0.35, 0, 0.55), Mr, 0.01, parent=root, rot=(0, -25, 0))
    box(name + "_r2", (0.18, 0.04, 1.2), (0.35, 0, 0.55), Mr, 0.01, parent=root, rot=(0, 25, 0))
    cyl(name + "_m", 0.42, 0.1, (0, -0.06, 0), mat("gold_medal", hexc("#f2c14e"), 0.25, metal=0.8, emit=hexc("#f2c14e"), estr=0.4),
        24, parent=root, rot=(90, 0, 0))
    return root


def kitchen(fire=None):
    world((0.9, 0.92, 1.0), 0.5)
    c = collection("KITCHEN")
    box("k_floor", (40, 40, 0.4), (0, 0, -0.2), checker_mat("k_floor", "#f4f1ea", "#5aa0d8", 6.0), 0, coll=c)
    box("k_back", (40, 0.5, 16), (0, 6.6, 8), mat("k_wall", hexc("#f6e3a8"), 0.85), 0, coll=c)
    box("k_left", (0.5, 30, 16), (-12, -6, 8), mat("k_wall2", hexc("#f0d690"), 0.85), 0, coll=c)
    Mwd = mat("k_cab", hexc("#4fae9a"), 0.55)
    box("k_counter", (13, 2.6, 3.5), (-4.5, 5.0, 1.75), Mwd, 0.08, coll=c)
    box("k_top", (13.3, 2.9, 0.3), (-4.5, 4.9, 3.62), mat("k_top", hexc("#e8e8ec"), 0.3), 0.04, coll=c)
    box("k_upper", (9, 1.6, 3.2), (-6.5, 5.6, 10.2), Mwd, 0.08, coll=c)
    box("k_stove", (3.2, 2.7, 3.6), (-7.5, 4.95, 1.8), mat("k_stove", hexc("#f4f4f4"), 0.3), 0.06, coll=c)
    for k, x in enumerate((-8.3, -6.7)):
        cyl(f"k_burn{k}", 0.55, 0.1, (x, 4.6, 3.82), mat("k_burner", hexc("#1b1b1f"), 0.5), 20, coll=c)
    cyl("k_pan", 0.9, 0.35, (-6.7, 4.6, 4.05), mat("k_pan", hexc("#30323a"), 0.3, metal=0.5), 24, coll=c)
    box("k_toaster", (1.6, 1.0, 1.1), (0.5, 4.8, 4.3), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 0.2, coll=c)
    box("k_fridge", (3.4, 2.8, 9.0), (7.0, 4.9, 4.5), mat("k_fridge", hexc("#f2f6f8"), 0.25), 0.2, coll=c)
    box("k_handle", (0.2, 0.3, 2.4), (5.6, 3.4, 6.0), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 0.05, coll=c)
    locs.window("k_win", -1.0, 6.3, 8.6, 4.6, 3.6, c, "-Y", sky=(0.75, 0.9, 1.0), estr=2.2)
    Mt = mat("k_table", hexc("#b07a4a"), 0.6)
    box("k_tbl", (5.4, 3.4, 0.3), (TABLE[0], TABLE[1], 2.9), Mt, 0.06, coll=c)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(f"k_tl{sx}{sy}", (0.3, 0.3, 2.8), (TABLE[0] + sx * 2.3, TABLE[1] + sy * 1.3, 1.4), Mt, 0.02, coll=c)
    cyl("k_plate", 0.85, 0.08, (TABLE[0] + 0.6, TABLE[1] - 0.6, 3.1), mat("plate", hexc("#ffffff"), 0.3), 24, coll=c)
    light("k_key", "AREA", (-3, -12, 13), 6000, (1.0, 0.96, 0.9), 10, coll=c, target=(0, 2, 3))
    light("k_fill", "AREA", (10, -6, 7), 1800, (0.9, 0.95, 1.0), 6, coll=c, target=(0, 2, 3))
    if fire is not None:
        fl = fx.fire_cluster("kf", (-7.2, 4.6, 3.9), spread=(1.6, 0.5, 0), n=6, h=(2.4, 4.4), w=(1.4, 2.4), coll=c)
        fl += fx.fire_cluster("kf2", (-5.0, 5.6, 9.5), spread=(2.5, 0.2, 0), n=5, h=(2.0, 3.5), w=(1.4, 2.4), coll=c, seed=4)
        for o in fl:
            o.scale = (0.01,) * 3
            o.keyframe_insert("scale", frame=F(fire - 0.02))
            o.scale = (1, 1, 1)
            o.keyframe_insert("scale", frame=F(fire + 0.2))
        lt = light("k_fire", "POINT", (-6, 2, 6), 0, (1.0, 0.45, 0.12), 2.0, coll=c)
        lt.data.keyframe_insert("energy", frame=F(fire - 0.02))
        lt.data.energy = 9000
        lt.data.keyframe_insert("energy", frame=F(fire + 0.2))
    return c


def soup_bowl(name, parent, coll=None, loc=(0, -0.3, -2.3)):
    root = empty(name, loc, parent=parent, coll=coll)
    cyl(name + "_bowl", 0.55, 0.4, (0, 0, 0), mat("bowl_white", hexc("#f6f6f2"), 0.3), 20, parent=root, coll=coll, r2=0.35)
    cyl(name + "_soup", 0.5, 0.05, (0, 0, 0.2), mat("soup", hexc("#e8892a"), 0.25), 20, parent=root, coll=coll)
    return root

# ------------------------------------------------------------------ shadows
def no_shadow(coll):
    for ob in coll.all_objects:
        ob.visible_shadow = False


def shadow_mat(rim):
    nm = "shadow_" + rim
    if nm in core._MATS:
        return core._MATS[nm]
    base = {CY: "#080d22", PU: "#260830", GY: "#0f0d1c"}[rim]
    m = mat(nm, hexc(base), 0.9, spec=0.1)
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.35
    p3 = nt.nodes.new("ShaderNodeMath"); p3.operation = "POWER"; p3.inputs[1].default_value = 4.0
    pw = nt.nodes.new("ShaderNodeMath"); pw.operation = "MULTIPLY"; pw.inputs[1].default_value = 0.55
    nt.links.new(lw.outputs["Facing"], p3.inputs[0]); nt.links.new(p3.outputs[0], pw.inputs[0])
    nt.links.new(pw.outputs[0], b.inputs["Emission Strength"])
    b.inputs["Emission Color"].default_value = (*hexc(rim), 1)
    return m


EYES = {"normal": (1, 1, 0), "wide": (1.4, 1.45, 0), "sleep": (1.3, 0.12, 0), "angry": (1.35, 0.8, 28),
        "happy": (1.2, 0.45, -14), "scared": (1.2, 1.3, -22)}


def shadow_char(name, rim, t0, p=(0, 0, 0), rot=0.0, s=1.0, eyes="normal", smile=None, **kw):
    a = dict(hair="short"); a.update(kw)
    C = chars.Char(name, face=None, scale=s, **a)
    M = shadow_mat(rim)
    for ob in C.coll.all_objects:
        if ob.type == "MESH":
            ob.data.materials.clear(); ob.data.materials.append(M)
            for poly in ob.data.polygons:
                poly.material_index = 0
    Me = mat("sheye_" + rim, (1, 1, 1), 0.3, emit=hexc("#ffd23a") if rim == PU else (0.9, 0.97, 1.0), estr=5.0)
    C.eyes = []
    for sx in (-1, 1):
        C.eyes.append(sphere(f"{name}_ey{sx}", 0.13, (sx * 0.24, -0.6, 0.12), Me, (1, 0.4, 1.5), parent=C.head, coll=C.coll, seg=14))
    n = 9
    pts = [(math.cos(math.pi + i / (n - 1) * math.pi) * 0.34, math.sin(math.pi + i / (n - 1) * math.pi) * 0.26) for i in range(n)]
    pts += [(x * 0.95, y * 0.35) for x, y in reversed(pts[1:-1])]
    C.mouth = poly_extrude(name + "_mouth", pts, 0.05, (0, -0.6, -0.12), Me, rot=(90, 0, 0), parent=C.head, coll=C.coll)
    sh_eyes(C, t0, eyes)
    sh_smile(C, t0, 0.0 if smile is None else smile)
    C.breathe(0.8)
    C.pose(t0, loc=p, rot=rot)
    no_shadow(C.coll)
    return C


def sh_eyes(C, t, kind):
    x, z, tilt = EYES[kind]
    for sx, e in zip((-1, 1), C.eyes):
        e.scale = (x, 0.4, 1.5 * z)
        e.rotation_euler = (0, math.radians(-sx * tilt), 0)
        for path in ("scale", "rotation_euler"):
            e.keyframe_insert(path, frame=F(t))
            set_interp(e, path, F(t), "CONSTANT")


def sh_smile(C, t, k):
    C.mouth.scale = (max(k, 0.001),) * 3
    C.mouth.keyframe_insert("scale", frame=F(t))
    set_interp(C.mouth, "scale", F(t), "CONSTANT")


def sh_ed(t0, t1, p=(0, 0, 0), rot=0.0, s=1.0, eyes="normal", smile=None):
    return shadow_char("ShEddie", CY, t0, p, rot, s, eyes, smile, hair="spiky")


def boater(ch, m=None):
    Ms = m or mat("straw", hexc("#f3dc9a"), 0.7)
    cyl(ch.name + "_bbrim", 1.02, 0.08, (0, 0, 0.56), Ms, 32, parent=ch.head, coll=ch.coll)
    cyl(ch.name + "_bcrown", 0.66, 0.5, (0, 0, 0.82), Ms, 32, parent=ch.head, coll=ch.coll)
    cyl(ch.name + "_bband", 0.675, 0.18, (0, 0, 0.7), m or mat("boater_red", hexc("#d9302a"), 0.5), 32, parent=ch.head, coll=ch.coll)


def sh_smiles(t0, t1, p=(0, 0, 0), rot=0.0, s=1.0, eyes="angry", smile=1.0, loot=False):
    C = shadow_char("ShSmiles", PU, t0, p, rot, s, eyes, smile, hair="slick")
    boater(C, shadow_mat(PU))
    if loot:
        for sh, nm in ((C.shL, "L"), (C.shR, "R")):
            bag("lootbag" + nm, parent=sh, loc=(0, -0.2, -2.7), s=0.75)
    no_shadow(C.coll)
    return C


def tether(name, own, Sh, t0, t1, w=1.5, rim=GY, step=0.1):
    """Flat dark streak on the ground from the owner's feet to the shadow's feet (sampled)."""
    sc = bpy.context.scene
    piv = empty(name, (0, 0, 0.13))
    b = box(name + "_b", (w, 1.0, 0.03), (0, 0.5, 0), mat("tether_" + rim, hexc({CY: "#0b1330", PU: "#2a0a34", GY: "#141226"}[rim]), 1.0, spec=0.0), 0, parent=piv)
    b.visible_shadow = False
    cap = cyl(name + "_c", w * 0.75, 0.03, (0, 0, 0.13), mat("tether_" + rim), 24)
    cap.visible_shadow = False
    t = t0
    while t <= t1 + step:
        sc.frame_set(F(t))
        A = Vector(own) if isinstance(own, tuple) else own.root.matrix_world.translation.copy()
        B = Vector(Sh) if isinstance(Sh, tuple) else Sh.root.matrix_world.translation.copy()
        d = B - A; d.z = 0
        piv.location = (A.x, A.y, 0.13); cap.location = (A.x, A.y, 0.13)
        piv.rotation_euler = (0, 0, math.atan2(-d.x, d.y))
        piv.scale = (1, max(d.length, 0.02), 1)
        for ob, path in ((piv, "location"), (piv, "rotation_euler"), (piv, "scale"), (cap, "location")):
            ob.keyframe_insert(path, frame=F(t))
        t += step
    fix_euler(piv)
    return piv


def flat_on_ground(Sh, t, rot=0.0):
    Sh.root.rotation_euler = (math.radians(-90), 0, math.radians(rot))
    Sh.root.scale = (1, 0.04, 1)
    Sh.root.keyframe_insert("rotation_euler", frame=F(t)); Sh.root.keyframe_insert("scale", frame=F(t))


def stand_up(Sh, t, dur=0.35, rot=0.0):
    flat_on_ground(Sh, t, rot)
    for k, a, sy in ((0.6, 12, 1.1), (1.0, 0, 1.0)):
        Sh.root.rotation_euler = (math.radians(a), 0, math.radians(rot))
        Sh.root.scale = (1, sy, 1)
        Sh.root.keyframe_insert("rotation_euler", frame=F(t + dur * k)); Sh.root.keyframe_insert("scale", frame=F(t + dur * k))


def scale_key(ch, t, s):
    ch.root.scale = (s,) * 3
    ch.root.keyframe_insert("scale", frame=F(t))


def dance(ch, t0, t1, p, rot=0.0, rate=4.2, seed=0):
    """Big silly disco: arm points, hip rolls, hops, a full spin in the middle."""
    k, t = seed, t0
    n = max(1, int((t1 - t0) * rate))
    while t <= t1 + 0.2:
        s = 1 if k % 2 else -1
        up_, dn = (172, 24), (35, 40)
        spin_ = 360 if (k - seed) > n * 0.55 else 0
        ch.pose(t, armR=up_ if s > 0 else dn, armL=dn if s > 0 else up_, torso=(12 * s, 0, 15 * s), head=(-10 * s, -8, -12 * s),
                legL=(28 if s > 0 else -6, 8), legR=(-6 if s > 0 else 28, 8), rot=rot + 18 * s + spin_,
                loc=(p[0] + 0.45 * s, p[1], p[2]))
        ch.pose(t + 0.5 / rate, loc=(p[0], p[1], p[2] + 0.6))
        t += 1 / rate; k += 1
    return ch


# ------------------------------------------------------------------ props
def cone(name, parent=None, coll=None, loc=(0, -0.3, -2.3), s=1.0, col="#ff9ac8", rot=(0, 0, 0)):
    root = empty(name, loc, parent=parent, coll=coll, rot=rot)
    cyl(name + "_c", 0.05 * s, 0.9 * s, (0, 0, 0), mat("waffle", hexc("#d99a4a"), 0.7), 14, parent=root, coll=coll, r2=0.36 * s)
    sphere(name + "_s", 0.42 * s, (0, 0, 0.62 * s), mat("scoop" + col, hexc(col), 0.5), parent=root, coll=coll, seg=16)
    sphere(name + "_ch", 0.12 * s, (0, 0, 1.08 * s), mat("cherry", hexc("#d9202a"), 0.25), parent=root, coll=coll, seg=10)
    return root


def cart(name, loc, rot=0.0):
    root = empty(name, loc, rot=(0, 0, rot))
    Mp, Mw_ = mat("cart_pink", hexc("#ff8fc0"), 0.4), mat("cart_white", hexc("#fffafc"), 0.4)
    box(name + "_b", (4.6, 2.4, 2.4), (0, 0, 1.9), Mp, 0.12, parent=root)
    box(name + "_t", (4.9, 2.7, 0.25), (0, 0, 3.2), Mw_, 0.05, parent=root)
    card(name + "_s", 4.2, 1.2, (0, -1.24, 2.0), img_mat("ice_sign", os.path.join(TEX, "ice_sign.png"), 0.5), "-Y", parent=root)
    for sx in (-1, 1):
        cyl(f"{name}_w{sx}", 0.75, 0.25, (sx * 1.4, -1.3, 0.75), Mw_, 20, rot=(90, 0, 0), parent=root)
    cyl(name + "_p", 0.09, 5.0, (0, 0.4, 5.4), Mw_, 10, parent=root)
    for k in range(10):
        a0, a1 = k / 10 * math.tau, (k + 1) / 10 * math.tau
        me = D.meshes.new(f"{name}_u{k}")
        me.from_pydata([(0, 0, 1.2), (math.cos(a0) * 3, math.sin(a0) * 3, 0), (math.cos(a1) * 3, math.sin(a1) * 3, 0)], [], [(0, 1, 2)])
        me.materials.append(Mp if k % 2 else Mw_)
        core._obj(f"{name}_u{k}", me, None, (0, 0.4, 7.3), (0, 0, 0), root)
    for i, c in enumerate(("#ff9ac8", "#fff0b8", "#9adfb8")):
        cone(f"{name}_co{i}", root, None, (-1.2 + i * 1.2, 0, 3.85), 0.9, c)
    return root


def teddy(name, loc=(0, 0, 0), parent=None, s=1.0, rot=(0, 0, 0)):
    root = empty(name, loc, parent=parent, rot=rot)
    root.scale = (s,) * 3
    M, Ml, Mk = mat("ted", hexc("#a8683a"), 0.8), mat("ted_l", hexc("#e6be8c"), 0.8), mat("ted_k", hexc("#151515"), 0.3)
    sphere(name + "_b", 1.0, (0, 0, 1.0), M, (1, 0.9, 1.1), parent=root, seg=18)
    sphere(name + "_bl", 0.65, (0, -0.42, 1.0), Ml, parent=root, seg=16)
    sphere(name + "_h", 0.8, (0, 0, 2.5), M, parent=root, seg=18)
    sphere(name + "_m", 0.36, (0, -0.62, 2.35), Ml, parent=root, seg=14)
    sphere(name + "_n", 0.12, (0, -0.95, 2.45), Mk, parent=root, seg=8)
    for sx in (-1, 1):
        sphere(f"{name}_e{sx}", 0.3, (sx * 0.6, 0, 3.1), M, parent=root, seg=12)
        sphere(f"{name}_y{sx}", 0.1, (sx * 0.3, -0.7, 2.72), Mk, parent=root, seg=8)
        sphere(f"{name}_a{sx}", 0.36, (sx * 1.0, -0.2, 1.4), M, (1.5, 1, 1), parent=root, seg=12)
        sphere(f"{name}_l{sx}", 0.42, (sx * 0.6, -0.7, 0.35), M, (1, 1.4, 1), parent=root, seg=12)
    return root


def cake(name, loc):
    root = empty(name, loc)
    box(name + "_tbl", (4.0, 3.0, 2.4), (0, 0, 1.2), mat("cloth", hexc("#f7f7ff"), 0.8), 0.08, parent=root)
    for k, (r, c) in enumerate(((1.35, "#ff9ac8"), (1.0, "#fff4dc"), (0.65, "#ff9ac8"))):
        cyl(f"{name}_l{k}", r, 0.8, (0, 0, 2.8 + k * 0.8), mat("cake" + c, hexc(c), 0.6), 28, bev=0.1, parent=root)
    sphere(name + "_ch", 0.25, (0, 0, 5.1), mat("cherry", hexc("#d9202a"), 0.25), parent=root, seg=12)
    return root


# ------------------------------------------------------------------ sets
def street(sun_rot=(50, 0, 25), strength=4.0):
    town_scene()
    W.sun(strength, rot=sun_rot)


def bank_set():
    street(sun_rot=(48, 0, 205))
    return bank()


def clear_desks():
    for o in list(D.objects):
        if o.name.startswith(("cd_desk", "cd_dl", "cd_seat", "cd_cback")):
            D.objects.remove(o, do_unlink=True)


def class_monday(t0, t1, kids=8):
    R, ks = class_scene(t0, t1, kids=kids, board="chalk_monday.png")
    return R, ks


LK_Y = 10.6


def hall():
    world((0.9, 0.92, 1.0), 0.45)
    W.hallway_day()


def open_locker():
    """Three lockers on the right wall become one open locker (the shadow hides inside)."""
    for i in (6, 7, 8):
        o = D.objects.get(f"hd_lk1{i}")
        if o:
            D.objects.remove(o, do_unlink=True)
    box("ol_back", (0.1, 5.4, 7.0), (5.93, LK_Y, 3.5), mat("ol_in", hexc("#8fa4c8"), 0.6), 0)
    box("ol_top", (1.3, 5.4, 0.2), (5.3, LK_Y, 6.95), mat("ol_in", hexc("#8fa4c8")), 0)
    h = empty("ol_hinge", (4.65, LK_Y + 2.7, 3.5))
    box("ol_door", (0.12, 5.2, 6.9), (0, -2.6, 0), mat("hd_lk_b", hexc("#2f6fd0"), 0.4, metal=0.3), 0.04, parent=h)
    for k in range(4):
        box(f"ol_vent{k}", (0.05, 1.6, 0.1), (-0.09, -2.6, 2.4 - k * 0.3), mat("vent", hexc("#17305e"), 0.6), 0, parent=h)
    light("ol_l", "POINT", (3.0, LK_Y - 1.5, 6.0), 160, (0.9, 0.95, 1), 1.0)
    return h


# ------------------------------------------------------------------ cast
def ed(t0, t1, expr="neutral", p=EP, rot=None, look=None, real=False):
    E = eddie(t0, t1, expr)
    E.pose(t0, loc=p, rot=facing(p, look) if look else (rot or 0))
    if not real:
        no_shadow(E.coll)
    return E


def smiles(t0, t1, expr="grin", p=SP, rot=0.0):
    M = chars.Char("Smiles", skin="#f3d3b4", shirt="#ffffff", pants="#fafafa", hair="slick", hair_color="#e8b84a", face="hero",
                   sleeves="long", shirt_kind="stripes", shirt_c2="#ff7fae")
    boater(M)
    Mr = mat("bow_red", hexc("#d9302a"), 0.4)
    for sx in (-1, 1):
        cyl(f"Smiles_bow{sx}", 0.05, 0.45, (sx * 0.24, -0.56, 1.8), Mr, 4, rot=(0, sx * 90, 0), parent=M.hip, coll=M.coll, r2=0.26)
    _live(M, t0, t1, expr)
    M.pose(t0, loc=p, rot=rot)
    no_shadow(M.coll)
    return M


def granny(t0, t1, expr="smug", p=(0, -34, 0), rot=0.0):
    G = chars.Char("Granny", skin="#f2dcc8", shirt="#9a6ad6", pants="#6a5a8a", hair="bun", hair_color="#dcdcdc",
                   face="girl", sleeves="long", extras=("glasses",))
    _live(G, t0, t1, expr)
    G.pose(t0, loc=p, rot=rot)
    no_shadow(G.coll)
    return G


def sh_granny(t0, t1, p, rot=0.0, eyes="happy", smile=0.8):
    return shadow_char("ShGranny", GY, t0, p, rot, 1.0, eyes, smile, hair="bun")


def teacher2(t0, t1, expr="joy", p=(0, 11, 0), rot=0.0):
    M = chars.Char("Teach", skin="#e8c4a0", shirt="#3fa8a0", pants="#3a3a6a", hair="bob", hair_color="#7a2f22", face="girl",
                   sleeves="long", extras=("glasses",))
    _live(M, t0, t1, expr)
    M.pose(t0, loc=p, rot=rot)
    no_shadow(M.coll)
    return M


def dad2(t0, t1, expr="grin", p=(1.0, 1.8, 0), rot=0.0):
    M = chars.dad()
    _live(M, t0, t1, expr)
    M.pose(t0, loc=p, rot=rot)
    no_shadow(M.coll)
    return M


def giant(t0, t1, s=GS, eyes="angry", smile=1.0, p=GP, rot=None, loot=True):
    return sh_smiles(t0, t1, p=p, rot=facing(p, EP) if rot is None else rot, s=s, eyes=eyes, smile=smile, loot=loot)


def ghead(dz=0.0):
    return (GP[0], GP[1], FH * GS + dz)


def impact(t0, t1, th, seed):
    """Eddie's shadow slams into the giant's face at th; the giant's head snaps back, money bursts out."""
    street()
    G = giant(t0, t1, rot=0, loot=False)
    G.pose(t0, armL=(8, 30), armR=(8, 30))
    G.pose(th, head=(0, 0, 0), torso=(0, 0, 0))
    G.pose(th + 0.12, head=(6, -22, 8), torso=(0, -5, 0), armL=(15, 50), armR=(15, 50))
    sh_eyes(G, th, "wide"); sh_smile(G, th, 0.0)
    H = sh_ed(t0, t1, rot=180, s=2.0, eyes="angry")
    a, b = (-3.0, -31.0, 29.5), (-3.0, -17.6, 32.0)
    t_a = th - 0.45
    H.pose(t_a, loc=a); H.pose(th, loc=b)
    k0 = max(0.0, (t0 - t_a) / 0.45)
    H.pose(t0, loc=tuple(a[i] + (b[i] - a[i]) * k0 for i in range(3)))
    set_interp(H.root, "location", F(t_a), "LINEAR"); set_interp(H.root, "location", F(t0), "LINEAR")
    superman(H, t0, 80)
    H.pose(t0, armL=(170, 8), armR=(170, 8))
    H.pose(th + 0.35, loc=(-3.0, -16.4, 33.0))
    sparkle(f"imp{seed}", (-3.0, -8.5, 32.5), th, 4.0, n=14)
    money_rain(f"mb{seed}", (-3, -9, 24), t0 - 0.2, t1 + 0.4, 34, 11.0, 12.0, seed)
    return G, H


T_BOOM = T(176)


# ================================================================== HOOK
@S(1, 0, 3, "HOOK: Eddie's small shadow slams into the giant shadow's grinning face, money flies")
def s01(t0, t1):
    impact(t0, t1, 0.32, 1)
    sfx(0.0, "whoosh")
    sfx(0.32, "boom", 0.9)
    cam = Cam()
    ck(cam, t0, (15, -31, 30), (-3.2, -16.5, 32), lens=16, fstop=16)
    ck(cam, t1, (13.5, -29, 30), (-3.0, -14.5, 32.5), lens=17, fstop=16)
    cam.crash(0.24, 15, 18, 0.12)
    cam.handheld(2.2)


@S(2, 3, 7, "your shadow does whatever: Eddie stands politely, his flat shadow peels up off the ground")
def s02(t0, t1):
    street()
    p = (-1.4, -34, 0)
    E = ed(t0, t1, "smile", p=p)
    Sh = sh_ed(t0, t1, p=(1.8, -33.2, 0.1), eyes="happy", smile=0.8)
    stand_up(Sh, t0 + 0.12, 0.35)
    Sh.act(t0 + 0.5, "cheer")
    E.look(t0 + 0.5, 40, 0); E.face(t0 + 0.55, "shock")
    tether("te02", E, (1.8, -33.2, 0), t0, t1, rim=CY)
    sfx(t0 + 0.12, "fwoomp", 0.8)
    cam = Cam()
    cam.push(t0, t1, (0.4, -33.6, 3.0), 11, 9, yaw=-14, pitch=10, lens=20, fstop=8, yaw1=-4)
    cam.handheld(1.0)


@S(3, 7, 12, "you secretly want to do: Leo waits politely by a cake, his shadow dives into it face first")
def s03(t0, t1):
    street()
    cake("ck03", (2.2, -33, 0))
    L = leo(t0, t1, "smile"); L.pose(t0, loc=(-2.8, -34, 0), rot=20, armL=(40, -30), armR=(40, -30))
    no_shadow(L.coll)
    Sh = shadow_char("ShLeo", GY, t0, (0.0, -31.6, 0), 60, 1.0, "happy", 0.9, hair="messy")
    td = T(9)
    Sh.pose(t0, armL=(150, 25), armR=(150, 25))
    Sh.pose(td, loc=(0.0, -31.6, 0), torso=(0, 0, 0))
    Sh.pose(td + 0.16, loc=(0.4, -32.2, 0), torso=(0, 55, 0), armL=(95, 10), armR=(95, 10))
    Sh.wiggle(td + 0.2, t1, "head", (0, 14), 9, (0, 10))
    dust("cr03", (2.2, -33.2, 4.0), td + 0.14, 0.35, 8)
    L.face(td + 0.3, "worried"); L.look(td + 0.2, 40, 0)
    tether("te03", L, Sh, t0, t1)
    sfx(td + 0.14, "splat"); sfx(td + 0.4, "chomp", 0.7)
    cam = Cam()
    cam.push(t0, t1, (0.0, -33, 3.4), 11, 9, yaw=-4, pitch=8, lens=18, fstop=8, yaw1=6)
    cam.handheld(1.0)


@S(4, 12, 16, "And mine just tackled: Eddie's shadow leaps off the street past him toward the giant")
def s04(t0, t1):
    street()
    giant(t0, t1)
    E = ed(t0, t1, "shock", p=(2.6, -34, 0), rot=150)
    E.act(t0, "shock")
    H = sh_ed(t0, t1, p=(-1.0, -40, 0), rot=180, eyes="angry")
    H.pose(t0, loc=(-1, -40, 0)); H.pose(t1 + 0.2, loc=(-9.5, -20, 23))
    set_interp(H.root, "location", F(t0), "LINEAR")
    superman(H, t0, 45); H.pose(t0, armL=(165, 10), armR=(165, 10))
    sfx(t0 + 0.05, "whoosh")
    cam = Cam()
    ck(cam, t0, (4.5, -47, 2.2), (-3, -20, 14), lens=17, fstop=16)
    ck(cam, t1, (4.0, -46, 2.0), (-4, -14, 20), lens=17, fstop=16)
    cam.handheld(1.8)


@S(5, 16, 19, "a bank robber!: the giant shadow grins with two money bags, low angle")
def s05(t0, t1):
    street()
    G = giant(t0, t1, rot=0)
    G.pose(t0, armL=(5, 40), armR=(5, 40), head=(0, 20, 0))
    noise(G.hip, "rotation_euler", 1, 0.08, 6)
    sfx(t0, "zombie", 0.6)
    cam = Cam()
    ck(cam, t0, (6, -40, 12), (-3, -6, 26), lens=19, fstop=16)
    ck(cam, t1, (4, -36, 14), (-3, -6, 28), lens=20, fstop=16)
    cam.handheld(1.4)


@S(6, 19, 20, "Boom!: impact from the other side")
def s06(t0, t1):
    impact(t0, t1, t0 + 0.05, 6)
    sfx(t0 + 0.05, "boom"); sfx(t0 + 0.06, "confetti", 0.6)
    cam = Cam()
    ck(cam, t0, (-24, -30, 33), (-3.2, -14.5, 32), lens=17, fstop=16)
    ck(cam, t1, (-25, -31, 33), (-3.2, -13.5, 32), lens=17, fstop=16)
    cam.crash(t0 + 0.03, 15, 18, 0.08)
    cam.handheld(2.4)


# ================================================================== RULE + EXAMPLES
@S(7, 20, 25, "Nobody can hide anything here: two neighbours smile and wave, their shadows brawl behind them")
def s07(t0, t1):
    street()
    A, B = townie(3, t0, t1, "smile"), townie(6, t0, t1, "smile")
    for k, (C, x, r) in enumerate(((A, -3.0, 60), (B, 3.0, -60))):
        C.pose(t0, loc=(x, -35, 0), rot=r)
        C.act(t0, "wave")
        no_shadow(C.coll)
    S1 = shadow_char("ShA", GY, t0, (-1.3, -31.5, 0), 90, 1.0, "angry", hair="short")
    S2 = shadow_char("ShB", GY, t0, (1.3, -31.5, 0), -90, 1.0, "angry", hair="short")
    for Sx, ph in ((S1, 0), (S2, 0.1)):
        Sx.wiggle(t0 + ph, t1, "armL", (45, 6), 7, (95, 0))
        Sx.wiggle(t0 + ph + 0.08, t1, "armR", (45, 6), 7, (95, 0))
        noise(Sx.root, "rotation_euler", 1, 0.25, 5)
    tether("te07a", A, S1, t0, t1); tether("te07b", B, S2, t0, t1)
    dust("d07", (0, -31.0, 0.4), t0 + 0.3, 0.45, 7)
    for k in range(3):
        sfx(t0 + 0.25 + k * 0.35, "bonk", 0.6)
    cam = Cam()
    cam.push(t0, t1, (0, -33, 3.2), 13, 10.5, yaw=-6, pitch=9, lens=17, fstop=11, yaw1=5)
    cam.handheld(1.0)


@S(8, 25, 31, "My teacher says she loves Mondays: teacher beaming, arms up in front of I LOVE MONDAYS")
def s08(t0, t1):
    class_monday(t0, t1, 0); clear_desks()
    M = teacher2(t0, t1, "joy", p=(0.5, 11, 0))
    lips(M, t0, t1, "laugh")
    M.act(t0 + 0.1, "cheer")
    M.jump(t0 + 0.7, 0.8, 0.4)
    cam = Cam()
    cam.push(t0, t1, (-0.3, 11.5, 5.0), 11.5, 9.5, yaw=6, pitch=2, lens=19, fstop=11, yaw1=-3)
    cam.handheld(0.8)
    sfx(t0 + 0.15, "ding", 0.5)


@S(9, 31, 38, "Her shadow is asleep on the desk: shadow flat out across the teacher's desk, Zzz")
def s09(t0, t1):
    class_monday(t0, t1, 0); clear_desks()
    M = teacher2(t0, t1, "grin", p=(-2.4, 10.2, 0), rot=0)
    M.look(t0 + 0.9, -50, 15); M.face(t0 + 1.0, "shock")
    Sh = shadow_char("ShTeach", GY, t0, (-4.3, 10.0, 4.45), 0, 1.0, "sleep", hair="bob")
    Sh.root.rotation_euler = (0, math.radians(-90), 0)
    Sh.root.keyframe_insert("rotation_euler", frame=F(t0))
    Sh.pose(t0, armR=(0, 0), armL=(25, -6), legL=(12, 0), head=(0, 10, 0))
    noise(Sh.root, "location", 2, 0.12, 12)
    zzz("z09", (-8.4, 9.2, 6.0), t0 - 0.3, t1, s=0.9)
    tether("te09", M, (-4.2, 9.0, 0), t0, t1)
    sfx(t0 + 0.05, "snore", 0.9)
    cam = Cam()
    cam.push(t0, t1, (-5.6, 10.0, 4.6), 13.5, 12, yaw=8, pitch=12, lens=18, fstop=11, yaw1=0)
    cam.handheld(0.7)


def dinner(t0, t1, expr="grin"):
    kitchen()
    M = dad2(t0, t1, expr, p=(TABLE[0], 1.6, 0))
    b = soup_bowl("soup", None, None, (TABLE[0], TABLE[1] - 0.2, 3.25))
    b.scale = (1.15,) * 3
    return M


@S(10, 38, 45, "My dad says the soup is delicious: dad with a forced grin and thumbs, green soup")
def s10(t0, t1):
    M = dinner(t0, t1)
    M.pose(t0, armR=(60, 10), armL=(30, 10))
    lips(M, t0, t1)
    M.act(t0 + 0.5, "cheer", 0.75)
    M.face(T(44) + 0.3, eyes="side_r", mouth="grin")
    cam = Cam()
    cam.push(t0, t1, (TABLE[0], 1.0, 4.5), 9.5, 8, yaw=-8, pitch=10, lens=24, fstop=8, yaw1=4)
    cam.handheld(0.8)
    sfx(t0 + 0.4, "ding", 0.4)


@S(11, 45, 52, "His shadow feeds it to the dog: shadow kneels beside the table and tips the bowl for the dog")
def s11(t0, t1):
    kitchen()
    M = dad2(t0, t1, "grin", p=(TABLE[0] + 1.2, 1.8, 0))
    M.act(t0, "think")
    Sh = shadow_char("ShDad", GY, t0, (-3.2, -2.0, 0), 65, 1.0, "happy", 0.8, hair="short")
    Sh.pose(t0, torso=(0, 24, 0), armL=(70, -10), armR=(70, -10))
    piv = empty("hb11", (0, -0.75, -2.1), parent=Sh.shL, coll=Sh.coll)
    soup_bowl("sb11", piv, Sh.coll, (0.9, 0, 0)).scale = (1.4,) * 3
    dg = W.dog("dog11", (0.6, -3.6, 0))
    dg.rotation_euler = (0, 0, math.radians(-62))
    noise(dg, "location", 2, 0.12, 4)
    tether("te11", M, Sh, t0, t1)
    sfx(t0 + 0.4, "chomp", 0.7); sfx(t0 + 0.75, "gulp", 0.7)
    cam = Cam()
    cam.push(t0, t1, (-0.8, -2.0, 3.0), 11, 9.5, yaw=-6, pitch=10, lens=18, fstop=11, yaw1=6)
    cam.handheld(0.8)


@S(12, 52, 57, "And my grandma says: grandma close, prim, shaking her head")
def s12(t0, t1):
    street()
    p = (0, -34, 0)
    G = granny(t0, t1, "bored", p=p)
    lips(G, t0, t1)
    G.act(t0, "cross")
    G.shake(t0 + 0.3, 4, 14, 6)
    cam = Cam()
    cam.push(t0, t1, up(p, 4.2), 6.4, 5.2, yaw=12, pitch=3, lens=26, fstop=4)
    cam.handheld(0.8)


@S(13, 57, 61, "too old to dance: wide, her shadow breaks into a wild disco beside her")
def s13(t0, t1):
    street()
    G = granny(t0, t1, "bored", p=(-2.3, -34.5, 0))
    G.act(t0 - 0.2, "cross")
    G.face(t0 + 0.5, "sus"); G.look(t0 + 0.5, 45, 0)
    Sh = sh_granny(t0, t1, (1.8, -33.0, 0))
    dance(Sh, t0, t1, (1.8, -33.0, 0))
    tether("te13", G, Sh, t0, t1)
    sfx(t0, "sparkle", 0.6); sfx(t0 + 0.35, "whoosh", 0.6)
    cam = Cam()
    cam.push(t0, t1, (0, -33.8, 3.6), 11.5, 10, yaw=-6, pitch=5, lens=19, fstop=11, yaw1=5)
    cam.handheld(1.2)


# ================================================================== MY SECRET
HE = (0.0, 12.0, 0.0)


@S(14, 61, 62, "Me?: Eddie close, points at himself")
def s14(t0, t1):
    hall()
    E = ed(t0, t1, "confused", p=HE)
    E.act(t0, "point", 1.0, armR=(40, -60))
    cam = Cam()
    cam.push(t0, t1, head_of(HE), 4.6, 4.0, yaw=10, pitch=0, lens=30, fstop=4)
    cam.handheld(1.0)


@S(15, 62, 70, "I told everyone I wasn't scared of anything: chest out, hands on hips, kids behind him")
def s15(t0, t1):
    hall()
    people(t0, t1, "watch", [(-3.4, 16.5, 0), (-1.2, 18, 0), (1.4, 17.4, 0), (3.6, 16.2, 0)], look=HE, seed=12)
    E = ed(t0, t1, "smug", p=HE)
    E.pose(t0, armL=(-15, 55), armR=(-15, 55), torso=(0, -10, 0), head=(0, -8, 0))
    lips(E, T(65), t1)
    E.face(t1 - 0.2, "smug")
    cam = Cam()
    cam.push(t0, t1, (0, 12, 3.7), 10, 7.5, yaw=-10, pitch=-3, lens=22, fstop=8, yaw1=6)
    cam.handheld(0.8)
    sfx(t0 + 0.2, "sparkle", 0.4)


@S(16, 70, 77, "My shadow was hiding in a locker: door creaks open, two scared eyes, trembling")
def s16(t0, t1):
    hall()
    h = open_locker()
    for tt, a in ((t0, -12), (T(73), -14), (T(73) + 0.3, -112), (T(73) + 0.45, -104)):
        h.rotation_euler[2] = math.radians(a)
        h.keyframe_insert("rotation_euler", index=2, frame=F(tt))
    Sh = sh_ed(t0, t1, p=(5.3, LK_Y, 0.05), rot=-90, eyes="scared")
    Sh.pose(t0, armL=(120, -28), armR=(120, -28), head=(0, 6, 0))
    noise(Sh.root, "location", 1, 0.10, 2); noise(Sh.root, "rotation_euler", 1, 0.03, 2)
    tether("te16", (-0.5, 15.5, 0), (5.3, LK_Y, 0), t0, t1, rim=CY)
    E = ed(t0, t1, "worried", p=(-0.6, 15.5, 0), look=(5.3, LK_Y, 0))
    sfx(T(73), "door", 0.8)
    cam = Cam()
    ck(cam, t0, (-3.6, 5.6, 4.6), (4.6, 11.0, 3.8), lens=20, fstop=11)
    ck(cam, t1, (-1.6, 7.4, 4.4), (5.0, 10.8, 4.0), lens=21, fstop=11)
    cam.handheld(0.9)


@S(17, 77, 81, "The whole hallway laughed: kids point and laugh, Eddie slumps")
def s17(t0, t1):
    hall()
    people(t0, t1, "laugh", [(-3.8, 14.6, 0), (-2.0, 17, 0), (0.3, 18, 0), (2.4, 16.8, 0), (4.0, 14.4, 0)], look=(0, 9, 0), seed=5)
    E = ed(t0, t1, "cry", p=(0, 11.0, 0))
    E.act(t0, "slump", 0.7)
    sfx(t0, "kids_laugh")
    cam = Cam()
    cam.push(t0, t1, (0, 13, 3.6), 11.5, 10, yaw=5, pitch=7, lens=20, fstop=11)
    cam.handheld(1.0)


# ================================================================== MISTER SMILES
@S(18, 81, 87, "Then Mister Smiles came to town: strolls in with his ice cream cart, arms wide, a tooth glint")
def s18(t0, t1):
    street()
    cart("ct18", (3.6, -28.5, 0), 0)
    M = smiles(t0, t1, "grin", p=(0, -29, 0))
    M.walk(t0, t0 + 1.0, (-1.2, -24, 0), (-0.6, -32, 0), rate=2.4)
    M.act(t0 + 1.0, "cheer", 0.8)
    sparkle("gl18", (-0.4, -33.0, 4.4), t0 + 1.25, 0.6, 8, "#ffffff", light_=False)
    sfx(t0 + 1.25, "ding", 0.8)
    cam = Cam()
    ck(cam, t0, (1.0, -45, 2.4), (1.2, -30, 4.6), lens=16, fstop=11)
    ck(cam, t1, (0.6, -43, 2.6), (0.6, -31, 4.4), lens=18, fstop=11)
    cam.handheld(0.9)


@S(19, 87, 93, "He gave everyone free ice cream: hands out cones, happy kids")
def s19(t0, t1):
    street()
    cart("ct19", (0, -27.0, 0), 0)
    M = smiles(t0, t1, "grin", p=(0, -31.0, 0))
    cols = ("#ff9ac8", "#fff0b8", "#9adfb8")
    for sh, c in ((M.shL, cols[0]), (M.shR, cols[1])):
        cone("cn19" + c, sh, M.coll, (0, -0.35, -2.0), 1.1, c, rot=(90, 0, 0))
    M.act(t0, "reach", 1.0, armL=(95, 14), armR=(95, 14))
    for i, (x, r) in enumerate(((-3.7, 0), (3.7, 0))):
        k = townie(2 + i * 5, t0, t1, "joy")
        k.pose(t0, loc=(x, -33.0, 0), rot=-x * 13, armR=(105, -10), armL=(20, 10))
        cone(f"kc{i}", k.shR, k.coll, (0, -0.35, -2.0), 1.1, cols[i + 1], rot=(90, 0, 0))
        k.jump(t0 + 0.2 + i * 0.25, 1.0, 0.45)
        k.pose(t0 + 0.9, armR=(118, -14))
    sfx(t0 + 0.2, "pop", 0.8); sfx(t0 + 0.6, "pop", 0.8); sfx(t0 + 0.3, "cheer", 0.4)
    cam = Cam()
    cam.push(t0, t1, (0, -30, 4.0), 13, 11.5, yaw=-8, pitch=8, lens=18, fstop=11, yaw1=6)
    cam.handheld(0.9)


@S(20, 93, 98, "He even hugged the mayor: big squeeze, the mayor's feet leave the ground")
def s20(t0, t1):
    street()
    M = smiles(t0, t1, "joy", p=(-1.1, -34, 0), rot=60)
    Y = mayor(t0, t1, "happy")
    Y.pose(t0, loc=(1.1, -34.2, 0), rot=-50, armL=(20, 20), armR=(20, 20))
    M.pose(t0, armL=(80, 30), armR=(80, 30))
    th = T(95)
    M.pose(th + 0.12, armL=(88, -25), armR=(88, -25), loc=(-0.75, -34, 0))
    Y.pose(th, loc=(1.1, -34.2, 0)); Y.pose(th + 0.25, loc=(0.75, -34.2, 0.8), armL=(60, 60), armR=(60, 60))
    Y.face(th + 0.1, "shock"); Y.face(th + 0.55, "joy")
    Y.wiggle(th + 0.2, t1, "legL", (25, 0), 6, (0, 4))
    sfx(th + 0.1, "squeak", 0.8)
    cam = Cam()
    cam.push(t0, t1, (0, -34, 4.0), 9.5, 7.5, yaw=-4, pitch=4, lens=20, fstop=8, yaw1=6)
    cam.handheld(1.0)


@S(21, 98, 101, "Everybody loved him: crowd cheers around him, confetti")
def s21(t0, t1):
    street()
    p = (0, -32, 0)
    M = smiles(t0, t1, "joy", p=p)
    M.act(t0, "cheer")
    people(t0, t1, "cheer", ring_pts(p, 4.2, 6.5, 12, 0, 185, seed=3), look=p, seed=3)
    confetti("cf21", (0, -32, 8), (7, 5, 4), t0 - 0.3, 1.8, 60, 2, 9)
    sfx(t0, "cheer", 0.8)
    cam = Cam()
    cam.push(t0, t1, (0, -32, 4.0), 13, 10.5, yaw=-8, pitch=7, lens=21, fstop=11, yaw1=6)
    cam.handheld(1.2)


@S(22, 101, 105, "But that same day: ground level at his shoes, a purple shadow slips away from under them")
def s22(t0, t1):
    street()
    p = (-1.0, -34, 0)
    M = smiles(t0, t1, "grin", p=p)
    M.act(t0, "wave")
    ShM = mat("puddle", hexc("#2a0a34"), 0.9, emit=hexc(PU), estr=0.05)
    bl = sphere("puddle", 1.4, (-1, -34, 0.12), ShM, (1.0, 1.0, 0.05), seg=28)
    Me = mat("sheye_pud", (1, 1, 1), 0.3, emit=hexc("#ffd23a"), estr=5.0)
    for sx in (-1, 1):
        e = sphere(f"pe{sx}", 0.18, (sx * 0.4, -0.7, 1.4), Me, (1.4, 0.8, 8), parent=bl, seg=12)
    for tt, x, y, sx_ in ((t0 + 0.15, -1, -34, 1.0), (t0 + 0.5, 1.6, -36.0, 1.5), (t1, 6.0, -36.5, 1.9)):
        bl.location = (x, y, 0.12); bl.scale = (sx_, 1.0, 0.05)
        bl.keyframe_insert("location", frame=F(tt)); bl.keyframe_insert("scale", frame=F(tt))
    bl.visible_shadow = False
    sfx(t0 + 0.2, "zip", 0.8)
    cam = Cam()
    ck(cam, t0, (0.5, -44, 2.6), (0.0, -34.5, 1.8), lens=19, fstop=11)
    ck(cam, t1, (1.8, -43, 2.4), (1.8, -35.0, 1.4), lens=20, fstop=11)
    cam.handheld(1.0)


@S(23, 105, 109, "somebody robbed the bank: doors burst open, a dark blur shoots out with a money bag")
def s23(t0, t1):
    doors = bank_set()
    tb = T(106)
    open_doors(doors, tb)
    ShM = shadow_mat(PU)
    r = empty("blur23", (0, -60.5, 2.6))
    sphere("blur23b", 1.5, (0, 0, 0), ShM, (0.9, 2.0, 1.1), parent=r, seg=20).visible_shadow = False
    bag("bg23", parent=r, loc=(0.8, 1.2, 1.4), s=0.9)
    for tt, p in ((tb, (0, -61.5, 2.6)), (tb + 0.3, (0.5, -52, 2.8)), (tb + 0.65, (9.5, -44, 3.4))):
        r.location = p; r.keyframe_insert("location", frame=F(tt))
    money_rain("mr23", (0, -56, 0), tb, t1 + 0.4, 18, 5.0, 5.0, 23)
    dust("d23", (0, -58, 1.5), tb, 0.8, 8)
    sfx(tb, "crash", 0.9); sfx(tb + 0.3, "whoosh"); sfx(tb + 0.1, "alarm", 0.5, dur=1.0)
    cam = Cam()
    ck(cam, t0, (-3, -39, 3.0), (0, -60, 5.6), lens=21, fstop=11)
    ck(cam, t1, (-2, -41, 2.8), (0.6, -60, 5.2), lens=21, fstop=11)
    cam.handheld(1.4)


@S(24, 109, 113, "Then the toy store: a dark arm yanks the giant teddy away")
def s24(t0, t1):
    street()
    shop("toys", 0, -24, 16, 11, "#8fd0ff", "toy_sign")
    td = teddy("ted24", (0, -26.5, 0), s=1.7)
    ty = T(111)
    arm = empty("arm24", (9.0, -27.5, 3.6))
    ShM = shadow_mat(PU)
    box("arm24a", (10, 1.0, 1.0), (5.0, 0, 0), ShM, 0.1, parent=arm).visible_shadow = False
    for tt, x in ((t0, 9.0), (ty - 0.1, 1.4), (ty, 1.3), (ty + 0.32, 13.0)):
        arm.location.x = x; arm.keyframe_insert("location", frame=F(tt))
    td.keyframe_insert("location", frame=F(ty)); td.keyframe_insert("rotation_euler", frame=F(ty))
    td.location = (11.5, -26.5, 1.0); td.rotation_euler = (0, math.radians(35), 0)
    td.keyframe_insert("location", frame=F(ty + 0.32)); td.keyframe_insert("rotation_euler", frame=F(ty + 0.32))
    sfx(t0 + 0.05, "fwip", 0.7); sfx(ty + 0.05, "whoosh"); sfx(ty + 0.3, "pop", 0.6)
    cam = Cam()
    ck(cam, t0, (-1.5, -41, 3.2), (0.4, -26, 4.8), lens=18, fstop=11)
    ck(cam, t1, (-1.0, -40, 3.2), (0.8, -26, 4.8), lens=18, fstop=11)
    cam.handheld(1.0)


@S(25, 113, 116, "Then the school!: the classroom without a single desk, kids sitting on the floor in shock")
def s25(t0, t1):
    R, ks = class_monday(t0, t1, 0)
    for o in list(D.objects):
        if o.name.startswith(("cd_desk", "cd_dl", "cd_seat", "cd_cback", "cd_tdesk")):
            D.objects.remove(o, do_unlink=True)
    for i, (x, y) in enumerate(((-6.5, 7), (-2.2, 8.2), (2.2, 7), (6.2, 8.2), (-4.2, 3.5), (0.2, 3.2), (4.4, 3.6))):
        k = townie(i, t0, t1, "shock" if i % 2 else "confused")
        k.pose(t0, loc=(x, y, -1.45), rot=(-1) ** i * 12, legL=(88, 10), legR=(88, 10), armL=(35, 45), armR=(35, 45))
        k.look(t0 + 0.2 + i * 0.05, 35 * (-1) ** i, 0)
    sfx(t0, "gasp", 0.8); sfx(t0 + 0.1, "crickets", 0.5)
    cam = Cam()
    cam.push(t0, t1, (0, 7, 3.4), 13.5, 11.5, yaw=-5, pitch=14, lens=17, fstop=16, yaw1=4)
    cam.handheld(1.0)


@S(26, 116, 121, "Nobody saw who did it: two cops and the mayor shrug")
def s26(t0, t1):
    bank_set()
    for i, x in enumerate((-2.9, 2.9)):
        c = cop(i, t0, t1, "confused", (x, -53, 0), 180 + x * 3)
        c.act(t0 + 0.15 + i * 0.12, "shrug")
        c.shake(t0 + 0.4, 3, 12, 6)
    Y = mayor(t0, t1, "worried")
    Y.pose(t0, loc=(0, -52, 0), rot=180)
    Y.act(t0 + 0.05, "shrug")
    cam = Cam()
    cam.push(t0, t1, (0, -53, 4.4), 11.5, 10, yaw=174, pitch=5, lens=18, fstop=11, yaw1=184)
    cam.handheld(0.9)
    sfx(t0 + 0.2, "crowd", 0.4, dur=1.0)


# ================================================================== THE TURN
@S(27, 121, 125, "Then I noticed something: Eddie licking an ice cream, freezes, eyes narrow")
def s27(t0, t1):
    street()
    p = (0, -36, 0)
    E = ed(t0, t1, "smile", p=p)
    cone("cn27", E.shR, E.coll, (0, -0.35, -2.0), 1.1, "#ff9ac8", rot=(90, 0, 0))
    E.pose(t0, armR=(108, -8))
    E.face(t0 + 0.45, "sus"); E.look(t0 + 0.45, 12, 6)
    cam = Cam()
    cam.push(t0, t1, head_of(p, 1, -0.2), 6.4, 4.4, yaw=-10, pitch=2, lens=28, fstop=4)
    cam.handheld(0.8)
    sfx(t0 + 0.5, "ding", 0.8)


@S(28, 125, 131, "Mister Smiles didn't have a shadow: high angle, everyone has a long shadow except him, a ring pulses")
def s28(t0, t1):
    street(sun_rot=(66, 0, -30), strength=5.0)
    p = (0, -33, 0)
    M = smiles(t0, t1, "grin", p=p)
    M.act(t0, "wave")
    for i, (x, y) in enumerate(((-4.6, -31), (4.6, -31.5), (-3.9, -36.8), (4.2, -37))):
        k = townie(i + 1, t0, t1, "happy")
        k.pose(t0, loc=(x, y, 0), rot=facing((x, y), p)); k.act(t0, "wave" if i % 2 else "cheer")
    Mr = mat("ring_y", hexc("#ffe14a"), 0.3, emit=hexc("#ffe14a"), estr=4.0)
    rg = torus("rg28", 1.9, 0.12, (0, -33, 0.25), Mr, rot=(90, 0, 0), seg=36)
    tr = T(127)
    for tt, s in ((tr - 0.02, 0.01), (tr + 0.15, 1.25), (tr + 0.28, 1.0), (tr + 0.55, 1.15), (tr + 0.8, 1.0)):
        rg.scale = (s,) * 3; rg.keyframe_insert("scale", frame=F(tt))
    rg.visible_shadow = False
    sfx(tr, "rise", 0.5); sfx(tr + 0.1, "glitch", 0.6)
    cam = Cam()
    ck(cam, t0, (0, -46, 13), (0, -33.5, 2.4), lens=17, fstop=16)
    ck(cam, t1, (0, -42.5, 9.5), (0, -33.2, 2.4), lens=17, fstop=16)
    cam.handheld(0.7)


def loot_scene(t0, t1):
    cart("ctL", (3.4, -31, 0), 0)
    M = smiles(t0, t1, "grin", p=(-0.6, -32.5, 0))
    return M


@S(29, 131, 135, "I looked behind him: Eddie leans sideways to peek past Smiles")
def s29(t0, t1):
    street()
    M = smiles(t0, t1, "grin", p=(-1.4, -29, 0), rot=0)
    E = ed(t0, t1, "sus", p=(1.6, -34.5, 0), rot=0)
    E.pose(t0, torso=(0, 0, 0)); E.pose(t0 + 0.4, torso=(-20, 0, -20), head=(-35, 0, 0), loc=(2.6, -34.5, 0))
    E.face(t0 + 0.6, "shock")
    cam = Cam()
    cam.push(t0, t1, (0.5, -33, 4.0), 8.5, 7.0, yaw=8, pitch=3, lens=18, fstop=8, yaw1=-2)
    cam.handheld(1.0)


@S(30, 135, 138, "There it was: his purple shadow tiptoes behind him with two bags")
def s30(t0, t1):
    street()
    M = smiles(t0, t1, "grin", p=(-2.6, -35, 0)); M.act(t0 - 0.3, "wave")
    Sh = sh_smiles(t0, t1, p=(0, -30.5, 0), rot=40, loot=True)
    Sh.walk(t0, t1, (-1.0, -30.2, 0), (2.8, -31.2, 0), rate=2.6, swing=30, arm=10)
    Sh.pose(t0, torso=(0, 14, 0), rot=45); Sh.pose(t1, rot=30)
    tether("te30", M, Sh, t0, t1, rim=PU)
    sfx(t0, "zombie", 0.6); sfx(t0 + 0.1, "footsteps", 0.6)
    cam = Cam()
    ck(cam, t0, (-1.0, -46, 3.4), (-0.8, -32, 3.6), lens=19, fstop=11)
    ck(cam, t1, (1.0, -43.5, 3.4), (1.0, -31.5, 3.6), lens=20, fstop=11)
    cam.handheld(1.4)


@S(31, 138, 142, "Carrying all the money!: close, bags, the teddy and bills, it turns its yellow eyes to us")
def s31(t0, t1):
    street()
    p = (0, -32, 0)
    Sh = sh_smiles(t0, t1, p=p, rot=60, loot=True)
    Sh.pose(t0, armL=(8, 48), armR=(8, 48), rot=60)
    Sh.pose(t0 + 0.55, rot=60); Sh.pose(t0 + 0.75, rot=0, head=(0, 8, 0))
    sh_eyes(Sh, t0 + 0.6, "wide"); sh_smile(Sh, t0 + 0.6, 0.0)
    sh_eyes(Sh, t0 + 0.95, "angry"); sh_smile(Sh, t0 + 0.95, 1.15)
    teddy("ted31", (0, 1.1, 1.0), parent=Sh.hip, s=0.85)
    money_rain("mr31", (0, -32, -2), t0, t1 + 0.3, 14, 4.0, 5.0, 31)
    sfx(t0, "coin", 0.6); sfx(t0 + 0.65, "whoosh", 0.7)
    cam = Cam()
    cam.push(t0, t1, up(p, 3.9), 10, 7.8, yaw=6, pitch=2, lens=21, fstop=8)
    cam.handheld(1.2)


@S(32, 142, 144, "Hey! Stop!: Eddie points and shouts")
def s32(t0, t1):
    street()
    E = ed(t0, t1, "shout", p=EP)
    lips(E, t0, t1, "shout")
    E.act(t0, "point", 1.0, armR=(88, 12))
    cam = Cam()
    cam.push(t0, t1, up(EP, 4.3), 6.6, 5.4, yaw=-16, pitch=0, lens=25, fstop=4)
    cam.crash(t0, 21, 26, 0.1)
    cam.handheld(1.6)
    sfx(t0, "whoosh", 0.6)


@S(33, 144, 147, "He stopped smiling: Smiles close, the grin drops")
def s33(t0, t1):
    street()
    M = smiles(t0, t1, "grin", p=SP)
    ts = T(145)
    M.face(ts, "bored"); M.face(T(146), "angry"); M.face(T(146), eyes="angry", mouth="frown")
    M.pose(ts, head=(0, 0, 0)); M.pose(T(146) + 0.1, head=(0, 14, 0))
    cam = Cam()
    cam.push(t0, t1, head_of(SP, 1, 0.1), 5.6, 3.7, yaw=4, pitch=-2, lens=28, fstop=4)
    cam.handheld(0.7)
    sfx(ts, "glitch", 0.6)


@S(34, 147, 153, "And his shadow started to grow: the shadow swells up behind him in jumps")
def s34(t0, t1):
    street()
    M = smiles(t0, t1, "angry", p=SP)
    M.pose(t0, armL=(10, 8), armR=(10, 8)); M.pose(t1, armL=(60, 60), armR=(60, 60))
    G = giant(t0, t1, s=1.0, p=(-1.5, -14, 0), rot=0)
    t_g = T(150)
    scale_key(G, t0, 1.0); scale_key(G, t_g - 0.1, 1.0)
    for k, s in enumerate((1.8, 2.7, 3.8)):
        tt = t_g + k * 0.26
        scale_key(G, tt + 0.1, s * 1.1); scale_key(G, tt + 0.18, s)
        sfx(tt, "fwoomp", 0.8)
    G.pose(t0, armL=(30, 25), armR=(30, 25)); G.pose(t1, armL=(10, 58), armR=(10, 58))
    tether("te34", M, G, t0, t1, w=2.2, rim=PU)
    sfx(t_g, "rise", 0.8)
    cam = Cam()
    ck(cam, t0, (4, -35, 2.4), (-0.6, -17, 5.0), lens=20, fstop=16)
    ck(cam, t_g, (4, -36, 2.2), (-0.8, -17, 6.0), lens=20, fstop=16)
    ck(cam, t1, (5, -40, 2.0), (-1, -15, 11.0), lens=18, fstop=16)
    cam.handheld(1.3)


@S(35, 153, 157, "Taller than the school!: wide, the giant towers over the school roof")
def s35(t0, t1):
    street()
    M = smiles(t0, t1, "angry", p=SP)
    G = giant(t0, t1, s=4.5, rot=0)
    scale_key(G, t0, 4.5); scale_key(G, t0 + 0.35, GS * 1.07); scale_key(G, t0 + 0.5, GS)
    G.pose(t0, armL=(5, 35), armR=(5, 35)); G.pose(t0 + 0.6, armL=(5, 62), armR=(5, 62))
    E = ed(t0, t1, "terror", p=EP, look=GP)
    tether("te35", M, G, t0, t1, w=5.0, rim=PU)
    sfx(t0 + 0.3, "boom", 0.9); sfx(t0 + 0.4, "zombie", 0.7)
    cam = Cam()
    ck(cam, t0, (9, -62, 3.0), (-1, -4, 17), lens=17, fstop=16)
    ck(cam, t1, (8, -60, 2.6), (-1, -4, 20), lens=16, fstop=16)
    cam.handheld(1.5)


@S(36, 157, 159, "Everyone ran: people stream past the lens, the giant behind")
def s36(t0, t1):
    street()
    giant(t0, t1, rot=0)
    obs = people(t0, t1, "scared", [(-5, -24, 0), (-2, -27, 0), (1.5, -25, 0), (5, -28, 0), (-4, -32, 0), (3, -33, 0), (0, -21, 0)],
                 look=(0, -80, 0), seed=5)
    for ob in obs:
        ob.keyframe_insert("location", frame=F(t0))
        ob.location = (ob.location[0] * 1.6, ob.location[1] - 11, 0)
        ob.keyframe_insert("location", frame=F(t1 + 0.1))
        set_interp(ob, "location", F(t0), "LINEAR")
    sfx(t0, "crowd", 0.7, dur=1.0); sfx(t0, "stomp", 0.8)
    cam = Cam()
    ck(cam, t0, (1, -50, 2.8), (-1, -20, 12), lens=17, fstop=16)
    ck(cam, t1, (1, -51, 2.6), (-1, -20, 12.5), lens=17, fstop=16)
    cam.handheld(2.2)


@S(37, 159, 161, "I froze: Eddie close, stiff, terrified")
def s37(t0, t1):
    street()
    E = ed(t0, t1, "terror", p=EP)
    E.pose(t0, armL=(0, 14), armR=(0, 14))
    noise(E.root, "location", 0, 0.05, 2)
    cam = Cam()
    cam.push(t0, t1, head_of(EP), 5.2, 3.8, yaw=6, pitch=0, lens=28, fstop=4)
    cam.handheld(1.2)
    sfx(t0, "gasp", 0.8)


@S(38, 161, 166, "I couldn't move my legs: he tugs at his own knee, legs shake, stuck")
def s38(t0, t1):
    street()
    E = ed(t0, t1, "panic", p=EP)
    E.pose(t0, torso=(0, 28, 0), armL=(38, -10), armR=(38, -10), head=(0, -14, 0), legL=(28, 0), legR=(28, 0))
    E.wiggle(t0, t1, "legL", (5, 3), 13, (28, 0)); E.wiggle(t0, t1, "legR", (5, 3), 12, (28, 0))
    for k in range(3):
        E.pose(t0 + 0.2 + k * 0.38, torso=(0, 34, 0)); E.pose(t0 + 0.36 + k * 0.38, torso=(0, 18, 0))
        sfx(t0 + 0.3 + k * 0.38, "squeak", 0.5)
    cam = Cam()
    cam.push(t0, t1, up(EP, 2.7), 9.5, 8.0, yaw=-22, pitch=2, lens=24, fstop=8, yaw1=-10)
    cam.handheld(1.2)


@S(39, 166, 170, "But my shadow could: his shadow rises beside him, eyes determined")
def s39(t0, t1):
    street()
    E = ed(t0, t1, "terror", p=EP)
    q = (EP[0] - 3.4, EP[1] - 0.6, 0.1)
    Sh = sh_ed(t0, t1, p=q, eyes="normal")
    stand_up(Sh, t0 + 0.1, 0.4)
    Sh.act(t0 + 0.5, "fists")
    sh_eyes(Sh, T(169), "angry")
    E.look(t0 + 0.55, -45, 0); E.face(t0 + 0.6, "gasp")
    tether("te39", E, (q[0], q[1], 0), t0, t1, rim=CY)
    sfx(t0 + 0.1, "fwoomp", 0.9); sfx(T(169), "ding", 0.6)
    cam = Cam()
    cam.push(t0, t1, (EP[0] - 1.8, EP[1] - 0.4, 3.5), 10.5, 8.5, yaw=6, pitch=-2, lens=18, fstop=8, yaw1=-6)
    cam.handheld(1.0)


@S(40, 170, 176, "It ran straight at the giant: sprint across the plaza, then a huge leap")
def s40(t0, t1):
    street()
    giant(t0, t1, rot=0)
    Sh = sh_ed(t0, t1, p=(0, -44, 0), rot=180, eyes="angry")
    tl = t0 + (t1 - t0) * 0.62
    Sh.run(t0, tl, (1.0, -44, 0), (-2.0, -24, 0), rate=4.6)
    Sh.pose(tl, rot=180)
    Sh.pose(t1 + 0.1, loc=(-10, -16, 25), armL=(170, 10), armR=(170, 10), legL=(-20, 4), legR=(10, 4))
    E = ed(t0, t1, "shock", p=EP, look=GP)
    tether("te40", E, Sh, t0, t1, rim=CY)
    sfx(t0, "footsteps", 0.9); sfx(tl, "whoosh"); sfx(tl, "rise", 0.5)
    cam = Cam()
    ck(cam, t0, (6.5, -54, 3.2), (-0.5, -30, 6.5), lens=18, fstop=16)
    ck(cam, tl, (6.0, -48, 2.8), (-1.5, -20, 11), lens=18, fstop=16)
    ck(cam, t1, (5.5, -46, 2.4), (-4.5, -10, 22), lens=17, fstop=16)
    cam.handheld(1.8)


@S(41, 176, 177, "Boom!: slams into the giant's face")
def s41(t0, t1):
    impact(t0, t1, t0 + 0.1, 41)
    sfx(t0 + 0.08, "boom"); sfx(t0 + 0.1, "smack", 0.9)
    cam = Cam()
    ck(cam, t0, (16, -30, 31), (-3.0, -15, 32), lens=17, fstop=16)
    ck(cam, t1, (15, -29, 30), (-3.0, -14, 32.5), lens=17, fstop=16)
    cam.crash(t0 + 0.06, 15, 18, 0.1)
    cam.handheld(2.6)


@S(42, 177, 182, "Money rained all over town: the giant shrinks away, bills pour down on cheering people")
def s42(t0, t1):
    street()
    G = giant(t0, t1, rot=0, eyes="wide", smile=0.0)
    G.pose(t0, torso=(0, -20, 0), armL=(5, 70), armR=(5, 70))
    scale_key(G, t0, GS); scale_key(G, t0 + 0.7, 0.4)
    dust("d42", (-3, -4, 2), t0 + 0.6, 2.2, 8)
    p = (0, -36, 0)
    people(t0, t1, "cheer", ring_pts(p, 3.5, 9.0, 11, 20, 165, seed=8), look=(0, -60, 0), seed=8)
    money_rain("mr42", (0, -36, 0), t0 - 0.4, t1 + 0.6, 60, 9.0, 9.0, 42)
    sfx(t0 + 0.05, "deflate", 0.8); sfx(t0 + 0.5, "cheer", 0.8); sfx(t0 + 0.3, "cashier", 0.5)
    cam = Cam()
    ck(cam, t0, (3, -56, 3.0), (-1, -20, 11), lens=17, fstop=16)
    ck(cam, t1, (2, -53, 2.8), (0, -30, 4.5), lens=20, fstop=16)
    cam.handheld(1.2)


@S(43, 182, 186, "Turns out, I secretly: Eddie looks up at his shadow walking back to him")
def s43(t0, t1):
    street()
    E = ed(t0, t1, "gasp", p=(-2.2, -34, 0), rot=55)
    Sh = sh_ed(t0, t1, p=(6, -32, 0), rot=-60, eyes="happy", smile=0.7)
    Sh.walk(t0 - 0.2, t1, (6.0, -31, 0), (2.4, -34, 0), rate=2.4)
    tether("te43", E, Sh, t0, t1, rim=CY)
    money_rain("mr43", (0, -30, 0), t0 - 0.8, t1 + 0.6, 16, 8.0, 7.0, 43)
    cam = Cam()
    cam.push(t0, t1, (0.4, -33.6, 3.7), 11, 9.5, yaw=-6, pitch=4, lens=18, fstop=8, yaw1=4)
    cam.handheld(0.8)


@S(44, 186, 190, "wanted to be brave: fist bump, sparkle, Eddie smiles")
def s44(t0, t1):
    street()
    E = ed(t0, t1, "smile", p=(-2.0, -34, 0), rot=62)
    Sh = sh_ed(t0, t1, p=(2.0, -34, 0), rot=-62, eyes="happy", smile=0.8)
    tb = T(189)
    E.pose(t0, armL=(20, 5), armR=(5, 5)); Sh.pose(t0, armR=(20, 5), armL=(5, 5))
    E.pose(tb, armL=(88, -22)); Sh.pose(tb, armR=(88, -22))
    E.face(tb, "joy")
    sparkle("sp44", (0, -34.8, 3.5), tb, 0.9)
    tether("te44", E, Sh, t0, t1, rim=CY)
    sfx(tb, "smack", 0.6); sfx(tb + 0.03, "sparkle", 0.8)
    cam = Cam()
    cam.push(t0, t1, (0, -34, 3.9), 9.2, 7.4, yaw=-4, pitch=2, lens=19, fstop=8, yaw1=3)
    cam.handheld(0.7)


# ================================================================== PAYOFF + BUTTON
def ceremony(t0, t1):
    street()
    p = (-1.8, -34, 0)
    E = ed(t0, t1, "happy", p=p, rot=10)
    medal("md", E)
    return E, p


@S(45, 190, 196, "The mayor gave me a medal: mayor claps, medal shines, cops hold Mister Smiles behind")
def s45(t0, t1):
    E, p = ceremony(t0, t1)
    E.pose(t0, torso=(0, -8, 0))
    Y = mayor(t0, t1, "joy"); Y.pose(t0, loc=(1.9, -33.6, 0), rot=-35)
    Y.wiggle(t0, t1, "armL", (4, 16), 9, (78, -12)); Y.wiggle(t0, t1, "armR", (4, 16), 9, (78, -12))
    M = smiles(t0, t1, "cry", p=(-0.4, -27.5, 0)); M.pose(t0, armL=(0, 0), armR=(0, 0), head=(0, 18, 0))
    for i, x in enumerate((-3.6, 2.8)):
        cop(i, t0, t1, "angry", (x, -27.3, 0), -x * 8)
    sparkle("sp45", (p[0] - 0.1, -35.0, 3.4), t0 + 0.55, 0.6)
    sfx(t0 + 0.55, "sparkle", 0.8); sfx(t0 + 0.1, "cheer", 0.6)
    cam = Cam()
    cam.push(t0, t1, (0, -33.5, 3.9), 11, 9, yaw=-7, pitch=7, lens=21, fstop=11, yaw1=2)
    cam.handheld(0.8)


@S(46, 196, 204, "I told him it was no big deal: Eddie shrugs, playing it cool")
def s46(t0, t1):
    E, p = ceremony(t0, t1)
    E.face(t0, "smug"); lips(E, T(199), t1)
    E.act(t0 + 0.5, "shrug")
    E.face(t1 - 0.1, "smug")
    cam = Cam()
    cam.push(t0, t1, up(p, 4.1), 7.0, 5.2, yaw=8, pitch=1, lens=26, fstop=5, yaw1=0)
    cam.handheld(0.8)


@S(47, 204, None, "My shadow is still dancing with Grandma's: both shadows disco, Eddie and Grandma watch")
def s47(t0, t1):
    street(strength=2.2)
    E = ed(t0, t1, "shock", p=(-4.5, -33.5, 0), rot=30)
    G = granny(t0, t1, "bored", p=(4.5, -33.5, 0), rot=-30)
    E.face(t0 + 1.2, "facepalm" if False else "worried"); E.act(t0 + 1.2, "facepalm")
    G.act(t0, "cross"); G.nod(t0 + 0.8, 5, 8, 4)
    A = sh_ed(t0, t1, p=(-1.45, -34.5, 0), eyes="happy", smile=0.9)
    B = sh_granny(t0, t1, (1.45, -34.5, 0))
    dance(A, t0, t1, (-1.45, -34.5, 0), seed=0); dance(B, t0, t1, (1.45, -34.5, 0), seed=1)
    tether("te47a", E, A, t0, t1, rim=CY); tether("te47b", G, B, t0, t1)
    for i, c in enumerate(((1, 0.25, 0.6), (0.2, 0.8, 1), (1, 0.85, 0.2))):
        lt = light(f"disco{i}", "POINT", (-5 + i * 5, -37, 7), 0, c, 1.0, shadow=False)
        for k in range(int((t1 - t0) * 6) + 2):
            lt.data.energy = 2600 if k % 3 == i else 150
            lt.data.keyframe_insert("energy", frame=F(t0 + k / 6))
    confetti("cf47", (0, -34, 8), (7, 3, 4), t0 - 0.4, 2.2, 50, 7, 10)
    sfx(t0, "sparkle", 0.6); sfx(t0 + 0.3, "cheer", 0.6); sfx(t1 - 0.5, "rimshot", 0.7)
    cam = Cam()
    cam.push(t0, t1, (0, -35, 3.5), 16.5, 14.5, yaw=-7, pitch=6, lens=17, fstop=11, yaw1=7)
    cam.handheld(1.0)
