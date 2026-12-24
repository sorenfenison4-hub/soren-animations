"""dragon_exam (Power University 2): fail the final exam and you lose your superpower. The exam is a dragon, and every laugh is a fireball.
Shots keyed to script words. Helpers up to the DRAGON section come from power_uni."""
from shotkit import *
from rbx import story
from rbx.story import *
import math, os, random
from mathutils import Vector
from rbx.sets import set_obj_visible
from rbx.core import noise
from rbx.story import _live

V = Video(__file__)
story.bind(V)
TEX = os.path.join(rbx.ASSETS, "tex")
T = w

# ------------------------------------------------------------------ layout (W.town: school y 12..26, open street x -40..40, y -55..10)
GS = 6.0                         # Iron Ivan's scale (~32 units, "thirty feet")
G0 = (0.0, -8.0, 0.0)            # Ivan stands here, facing -Y (the street)
EP = (3.5, -27.0, 0.0)           # Eddie at the climax
LP = (-5.0, -31.0, 0.0)          # Leo at the climax
SCH = (0.0, 18.0, 0.0)           # school rig rest
SCH_UP = (0.0, -9.0, 35.0)       # school held over Ivan's head
ST = (0.0, -34.0, 0.0)           # main street spot
TICK = "#ffe14a"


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


# ------------------------------------------------------------------ effects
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


def hand_pos(ch, t, side="R"):
    bpy.context.scene.frame_set(F(t))
    sh = ch.shR if side == "R" else ch.shL
    return sh.matrix_world @ Vector((0, 0, -2.15 if not getattr(ch, "_long", None) else -2.15))


def fingers(ch):
    """Four little wiggling fingers on each hand (the tickle hands)."""
    Ms = D.materials.get(ch.name + "_skin") or mat(ch.name + "_fing", ch.skin_c, 0.45)
    for side, sh in (("L", ch.shL), ("R", ch.shR)):
        for k in range(4):
            x = -0.33 + k * 0.22
            f = empty(f"{ch.name}_fpiv{side}{k}", (x, -0.1, -1.55), parent=sh, coll=ch.coll)
            box(f"{ch.name}_fing{side}{k}", (0.16, 0.16, 0.5), (0, 0, -0.22), Ms, 0.06, parent=f, coll=ch.coll)
            noise(f, "rotation_euler", 0, 0.9, 1.2 + k * 0.1)


def tickle_rays(name, ch, target, t0, t1, every=0.07, fly=0.4, s=1.0, wave=0.6):
    """Little yellow stars and squiggles stream from both hands to the target point."""
    rnd = random.Random(hash(name) % 977)
    Ms = mat("tick_star", hexc(TICK), 0.3, emit=hexc(TICK), estr=9.0)
    Mp = mat("tick_pink", hexc("#ff8ad8"), 0.3, emit=hexc("#ff8ad8"), estr=7.0)
    tg = Vector(target)
    t, k = t0, 0
    while t < t1 - 0.05:
        side = "R" if k % 2 else "L"
        a = hand_pos(ch, t, side)
        b = tg + Vector((rnd.uniform(-1, 1), rnd.uniform(-0.5, 0.5), rnd.uniform(-1, 1))) * s * 0.6
        mid = (a + b) / 2 + Vector((rnd.uniform(-wave, wave), 0, rnd.uniform(-wave, wave) + 0.5)) * s
        ob = sphere(f"{name}{k}", 0.14 * s, tuple(a), Ms if k % 3 else Mp, (1, 1, 1), seg=8)
        ob.scale = (0.01,) * 3
        ob.keyframe_insert("scale", frame=F(t - 0.02))
        ob.keyframe_insert("location", frame=F(t - 0.02))
        ob.scale = (1.2,) * 3
        ob.keyframe_insert("scale", frame=F(t + 0.06))
        ob.location = tuple(mid)
        ob.keyframe_insert("location", frame=F(t + fly / 2))
        ob.location = tuple(b)
        ob.keyframe_insert("location", frame=F(t + fly))
        ob.keyframe_insert("scale", frame=F(t + fly))
        ob.scale = (0.01,) * 3
        ob.keyframe_insert("scale", frame=F(t + fly + 0.06))
        t += every
        k += 1
    lt = light(name + "_gl", "POINT", tuple(tg), 0, (1.0, 0.9, 0.4), 1.5)
    lt.data.keyframe_insert("energy", frame=F(t0))
    lt.data.energy = 400 * s * s
    lt.data.keyframe_insert("energy", frame=F(t0 + fly))
    lt.data.keyframe_insert("energy", frame=F(t1))


def tickle_hands(ch, t0, t1, fwd=(95, 18)):
    """Both arms forward, wiggling."""
    ch.pose(t0, armL=fwd, armR=fwd)
    ch.wiggle(t0, t1, "armL", (6, 6), 11, fwd)
    ch.wiggle(t0, t1, "armR", (6, 6), 12, fwd)


def glow_squiggles(name, loc, t0, t1, s=1.0, n=6):
    """Tickle squiggles popping around a target (little arcs that spin)."""
    rnd = random.Random(hash(name) % 911)
    Ms = mat("tick_star", hexc(TICK), 0.3, emit=hexc(TICK), estr=9.0)
    for i in range(n):
        a = i / n * math.tau
        p = Vector(loc) + Vector((math.cos(a) * 1.4, -0.6, math.sin(a) * 1.4)) * s
        o = torus(f"{name}{i}", 0.35 * s, 0.05 * s, tuple(p), Ms, seg=12, ring=6)
        o.scale = (0.01,) * 3
        tt = t0 + i * (t1 - t0) / (n + 1)
        o.keyframe_insert("scale", frame=F(tt))
        o.scale = (1, 1, 0.5)
        o.keyframe_insert("scale", frame=F(tt + 0.12))
        o.scale = (0.01,) * 3
        o.keyframe_insert("scale", frame=F(tt + 0.45))
        o.rotation_euler = (0, rnd.uniform(0, 3), 0)
        o.keyframe_insert("rotation_euler", frame=F(tt))
        o.rotation_euler = (0, rnd.uniform(4, 8), 0)
        o.keyframe_insert("rotation_euler", frame=F(tt + 0.45))


def bolt_strike(name, top, bot, t, dur=0.22, r=0.22):
    """Zig-zag lightning from top to bottom, on for dur, with a flash."""
    rnd = random.Random(hash(name) % 919)
    Mb = mat("bolt_white", hexc("#fffbe0"), 0.2, emit=hexc("#fff3a0"), estr=25.0)
    a, b = Vector(top), Vector(bot)
    pts = [a]
    for i in range(1, 7):
        p = a + (b - a) * (i / 7)
        pts.append(p + Vector((rnd.uniform(-1.4, 1.4), rnd.uniform(-0.6, 0.6), 0)))
    pts.append(b)
    for i in range(len(pts) - 1):
        p, q = pts[i], pts[i + 1]
        d = q - p
        piv = empty(f"{name}_p{i}", tuple(p))
        piv.rotation_mode = "QUATERNION"
        piv.rotation_quaternion = d.to_track_quat("Z", "Y")
        cyl(f"{name}_c{i}", r, d.length, (0, 0, d.length / 2), Mb, 8, parent=piv)
        piv.scale = (0.01,) * 3
        piv.keyframe_insert("scale", frame=F(t - 0.04))
        piv.scale = (1, 1, 1)
        piv.keyframe_insert("scale", frame=F(t - 0.01))
        piv.keyframe_insert("scale", frame=F(t + dur))
        piv.scale = (0.01,) * 3
        piv.keyframe_insert("scale", frame=F(t + dur + 0.04))
    lt = light(name + "_fl", "POINT", tuple(b + Vector((0, -2, 3))), 0, (1.0, 0.95, 0.7), 2.0)
    lt.data.keyframe_insert("energy", frame=F(t - 0.03))
    lt.data.energy = 6000
    lt.data.keyframe_insert("energy", frame=F(t))
    lt.data.energy = 0
    lt.data.keyframe_insert("energy", frame=F(t + dur + 0.1))


def streaks(name, ch, t0, t1, n=4, length=3.0, col="#c9a8ff"):
    """Speed lines trailing a runner (parented to the root, behind = +Y local)."""
    Ms = mat("streak_" + col, hexc(col), 0.4, emit=hexc(col), estr=5.0)
    obs = []
    for k in range(n):
        o = box(f"{name}{k}", (0.12, length, 0.12), ((k - n / 2 + 0.5) * 0.5, length / 2 + 0.6, 1.0 + (k % 2) * 1.6), Ms, 0.04,
                parent=ch.root, coll=ch.coll)
        set_obj_visible(o, t0 - 0.5, False)
        set_obj_visible(o, t0, True)
        set_obj_visible(o, t1, False)
        obs.append(o)
    return obs


# ------------------------------------------------------------------ props
def bus(name, loc=(0, 0, 0), rot=(0, 0, 0), s=1.0):
    root = empty(name, loc, rot=rot)
    My = mat("bus_yellow", hexc("#f4b81c"), 0.45)
    Mk = mat("bus_black", hexc("#1b1b1f"), 0.35)
    Mw = mat("bus_window", hexc("#9fd3f2"), 0.15, emit=hexc("#9fd3f2"), estr=0.3)
    box(name + "_body", (10 * s, 3.6 * s, 3.4 * s), (0, 0, 2.3 * s), My, 0.3, parent=root)
    box(name + "_hood", (1.6 * s, 3.4 * s, 1.8 * s), (5.6 * s, 0, 1.5 * s), My, 0.25, parent=root)
    for sy in (-1, 1):
        box(name + f"_stripe{sy}", (10.05 * s, 0.05, 0.18 * s), (0, sy * 1.81 * s, 2.0 * s), Mk, 0, parent=root)
        for k in range(6):
            box(name + f"_w{sy}{k}", (1.2 * s, 0.06, 1.0 * s), ((-4 + k * 1.6) * s, sy * 1.81 * s, 3.2 * s), Mw, 0.04, parent=root)
        for k, x in enumerate((-3.2, 3.6)):
            cyl(name + f"_wh{sy}{k}", 0.75 * s, 0.5 * s, (x * s, sy * 1.6 * s, 0.75 * s), Mk, 20, rot=(90, 0, 0), parent=root)
    box(name + "_wind", (0.06, 3.0 * s, 1.1 * s), (5.02 * s, 0, 3.2 * s), Mw, 0.02, parent=root)
    return root


def hamster(name, loc=(0, 0, 0), parent=None, coll=None, s=1.0, rot=(0, 0, 0)):
    """Round glowing hamster (faces -Y)."""
    root = empty(name, loc, parent=parent, coll=coll, rot=rot)
    root.scale = (s,) * 3
    Mf = mat("ham_fur", hexc("#e8a050"), 0.6, emit=hexc("#9dff6a"), estr=1.6)
    Mw = mat("ham_belly", hexc("#fff0d8"), 0.6, emit=hexc("#9dff6a"), estr=0.8)
    Mk = mat("ham_eye", hexc("#111111"), 0.2)
    Mp = mat("ham_pink", hexc("#ff9ab8"), 0.5)
    sphere(name + "_body", 0.5, (0, 0, 0.45), Mf, (1.0, 1.15, 0.9), parent=root, coll=coll, seg=18)
    sphere(name + "_belly", 0.34, (0, -0.32, 0.38), Mw, (1.0, 0.6, 0.9), parent=root, coll=coll, seg=14)
    for sx in (-1, 1):
        sphere(f"{name}_ear{sx}", 0.13, (sx * 0.28, -0.12, 0.88), Mp, (1, 0.5, 1), parent=root, coll=coll, seg=10)
        sphere(f"{name}_eye{sx}", 0.07, (sx * 0.17, -0.5, 0.58), Mk, parent=root, coll=coll, seg=8)
        box(f"{name}_tooth{sx}", (0.07, 0.04, 0.12), (sx * 0.04, -0.56, 0.32), mat("tooth", hexc("#ffffff"), 0.3), 0.01,
            parent=root, coll=coll)
    sphere(name + "_nose", 0.06, (0, -0.58, 0.45), Mp, parent=root, coll=coll, seg=8)
    lt = light(name + "_gl", "POINT", (0, -0.6, 0.6), 60 * s, (0.6, 1.0, 0.4), 0.4, coll=coll)
    lt.parent = root
    return root


def feather(name, parent=None, coll=None, loc=(0, 0, 0), s=1.0, rot=(0, 0, 0)):
    root = empty(name, loc, parent=parent, coll=coll, rot=rot)
    sphere(name + "_v", 0.22 * s, (0, 0, 0.35 * s), mat("feather_glow", hexc("#fff6c8"), 0.6, emit=hexc("#ffe680"), estr=3.0),
           (0.55, 0.15, 1.9), parent=root, coll=coll, seg=12)
    cyl(name + "_q", 0.03 * s, 1.2 * s, (0, 0, 0.3 * s), mat("quill", hexc("#8a8f9a"), 0.5), 6, parent=root, coll=coll)
    return root


def soup_pot(name, loc, s=1.0):
    root = empty(name, loc)
    Mm = mat("pot_metal", hexc("#b9c0c8"), 0.25, metal=0.9)
    Ms = mat("soup_green", hexc("#8ccf4a"), 0.2, emit=hexc("#8ccf4a"), estr=0.6)
    cyl(name + "_pot", 2.0 * s, 3.0 * s, (0, 0, 1.5 * s), Mm, 32, parent=root)
    cyl(name + "_soup", 1.85 * s, 0.1, (0, 0, 2.9 * s), Ms, 32, parent=root)
    for sx in (-1, 1):
        box(f"{name}_h{sx}", (0.6 * s, 0.3 * s, 0.25 * s), (sx * 2.1 * s, 0, 2.6 * s), Mm, 0.05, parent=root)
    noise(D.objects[name + "_soup"], "location", 2, 0.03, 4)
    return root


def splash(name, center, t, n=30, s=1.0, h=5.0, col="#8ccf4a"):
    rnd = random.Random(hash(name) % 991)
    Mw = mat("splash_" + col, hexc(col), 0.1, emit=hexc(col), estr=0.8)
    c = Vector(center)
    for i in range(n):
        a = rnd.uniform(0, math.tau); r = rnd.uniform(0.3, 1.6) * s
        ob = sphere(f"{name}{i}", rnd.uniform(0.12, 0.3) * s, tuple(c), Mw, seg=8)
        ob.scale = (0.01,) * 3
        ob.keyframe_insert("scale", frame=F(t - 0.02))
        ob.keyframe_insert("location", frame=F(t - 0.02))
        ob.scale = (1, 1, 1)
        ob.keyframe_insert("scale", frame=F(t + 0.05))
        top = c + Vector((math.cos(a) * r, math.sin(a) * r, rnd.uniform(0.5, 1) * h * s))
        ob.location = tuple(top)
        ob.keyframe_insert("location", frame=F(t + 0.3))
        ob.location = tuple(c + Vector((math.cos(a) * r * 2, math.sin(a) * r * 2, -1)))
        ob.keyframe_insert("location", frame=F(t + 0.75))
        ob.scale = (0.01,) * 3
        ob.keyframe_insert("scale", frame=F(t + 0.75))


def coils(name, center, t0, n=3, R=2.6, gap=1.4, col="#f1d2b8", t_snap=None):
    """Rings of stretched arm wrapped around a leg; they burst at t_snap."""
    M = mat("coil_" + col, hexc(col), 0.45)
    obs = []
    for i in range(n):
        o = torus(f"{name}{i}", R, 0.32, (center[0], center[1], center[2] + i * gap), M, rot=(90, 0, 0))
        o.scale = (0.01,) * 3
        o.keyframe_insert("scale", frame=F(t0 + i * 0.09))
        o.scale = (1.15, 1.15, 1.15)
        o.keyframe_insert("scale", frame=F(t0 + i * 0.09 + 0.1))
        o.scale = (1, 1, 1)
        o.keyframe_insert("scale", frame=F(t0 + i * 0.09 + 0.18))
        if t_snap is not None:
            o.keyframe_insert("scale", frame=F(t_snap - 0.02))
            o.scale = (1.8, 1.8, 0.2)
            o.keyframe_insert("scale", frame=F(t_snap + 0.06))
            o.scale = (0.01,) * 3
            o.keyframe_insert("scale", frame=F(t_snap + 0.14))
        obs.append(o)
    return obs


def tray(name, loc, rot=0):
    root = empty(name, loc, rot=(0, 0, rot))
    box(name + "_t", (2.2, 1.5, 0.12), (0, 0, 0), mat("tray_orange", hexc("#f08a3a"), 0.4), 0.05, parent=root)
    sphere(name + "_food", 0.4, (-0.4, 0, 0.2), mat("mash", hexc("#f4ecd4"), 0.6), (1, 1, 0.6), parent=root, seg=10)
    box(name + "_milk", (0.4, 0.4, 0.6), (0.6, 0.1, 0.35), mat("milk", hexc("#ffffff"), 0.5), 0.04, parent=root)
    return root


# ------------------------------------------------------------------ sets
def street():
    town_scene(banner="banner_exam.png")
    for ob in [o for o in D.objects if o.name.startswith("fence")]:
        ob.hide_render = ob.hide_viewport = True
    W.sun(4.0, rot=(50, 0, 25))
    sg = D.objects.get("se_sign")
    if sg:
        sg.data.materials.clear()
        sg.data.materials.append(img_mat("school_sign_pu", os.path.join(TEX, "school_sign_pu.png"), 0.5))


def school_rig():
    """Parent the school (and its banner) to one empty at SCH so it can be lifted."""
    rig = D.objects.get("SCHOOL_RIG")
    if rig:
        return rig
    rig = empty("SCHOOL_RIG", SCH)
    keep = ("se_lawn", "se_path", "se_plaza")
    c = D.collections.get("SCHOOL_EXT")
    obs = [ob for ob in (c.objects if c else []) if not ob.name.startswith(keep) and not ob.name.startswith("fence")
           and ob.parent is None]
    bn = D.objects.get("joke_banner")
    if bn:
        obs.append(bn)
    for ob in obs:
        ob.parent = rig
        ob.location = (ob.location[0] - SCH[0], ob.location[1] - SCH[1], ob.location[2] - SCH[2])
    return rig


def rig_key(rig, t, loc, rot=(0, 0, 0)):
    rig.location = loc
    rig.rotation_euler = tuple(math.radians(a) for a in rot)
    rig.keyframe_insert("location", frame=F(t))
    rig.keyframe_insert("rotation_euler", frame=F(t))


def school_up(t, wob=0.0, Iv=None):
    rig = school_rig()
    rig_key(rig, t, SCH_UP)
    if Iv is not None:
        a, b = hand_pos(Iv, t, "L"), hand_pos(Iv, t, "R")
        m = (a + b) / 2
        rig_key(rig, t, (m.x, m.y - 1.0, m.z + 0.4)); print("SCHOOL_UP_AT", tuple(round(v, 2) for v in (m.x, m.y - 1.0, m.z + 0.4)))
    if wob:
        noise(rig, "rotation_euler", 1, 0.04 * wob, 3)
        noise(rig, "location", 0, 0.5 * wob, 3)
    return rig


def cafeteria(t0, t1):
    world((0.9, 0.92, 1.0), 0.45)
    W.hallway_day()
    box("caf_counter", (12.0, 2.2, 3.0), (0, 22, 1.5), mat("counter_steel", hexc("#c8ccd2"), 0.3, metal=0.7), 0.06)
    box("caf_glass", (11.0, 0.1, 1.4), (0, 21.2, 3.9), mat("sneeze_glass", hexc("#cfeaff"), 0.05, alpha=0.3), 0.02)
    card("caf_sign", 7.0, 2.0, (0, 23.5, 9.0), img_mat("cafe_lunch", os.path.join(TEX, "cafe_lunch.png"), 0.5), "-Y")
    for k in range(3):
        tray(f"caf_tray{k}", (-4 + k * 4, 21.3, 3.08))


def class_set(t0, t1, kids=8):
    R, ks = class_scene(t0, t1, kids=kids, board="chalk_powers.png")
    return R, ks


# ------------------------------------------------------------------ cast
def ed(t0, t1, expr="neutral", p=EP, rot=None, look=None, tickle=False, bald=False):
    E = eddie(t0, t1, expr, **(dict(hair="bald") if bald else {}))
    if bald:
        soot(E)
    E.pose(t0, loc=p, rot=facing(p, look) if look else (rot if rot is not None else 0))
    if tickle:
        fingers(E)
    return E


def eddie_desk(t0, t1, expr="smile", tickle=False):
    E = eddie(t0, t1, expr)
    W.sit(E, t0, E_DESK)
    if tickle:
        fingers(E)
    return E


def leo2(t0, t1, expr="neutral", p=LP, rot=None, look=None):
    L = leo(t0, t1, expr)
    L.pose(t0, loc=p, rot=facing(p, look) if look else (rot if rot is not None else 0))
    return L


def mia(t0, t1, expr="happy", p=(0, -34, 0), rot=None, look=None):
    M = chars.Char("Mia", skin="#a8714a", shirt="#9b6ad6", pants="#2d3a58", hair="bob", hair_color="#151212",
                   face="girl", bolt="#ffd23a")
    _live(M, t0, t1, expr)
    M.pose(t0, loc=p, rot=facing(p, look) if look else (rot if rot is not None else 0))
    return M


def lunch_lady(t0, t1, expr="happy", p=(0, 16, 0), rot=None, look=None):
    Ll = chars.Char("Lunch", skin="#f1d2b8", shirt="#f08fb0", pants="#4a5a8a", hair="bun", hair_color="#bdbdbd",
                    face="girl", sleeves="short", extras=("glasses",))
    _live(Ll, t0, t1, expr)
    box("Lunch_apron", (1.7, 0.08, 2.6), (0, -0.55, 0.0), mat("apron", hexc("#fbfbf6"), 0.6), 0.04, parent=Ll.hip, coll=Ll.coll)
    sphere("Lunch_net", 0.72, (0, 0.05, 1.05), mat("hairnet", hexc("#e8e8e8"), 0.6, alpha=0.5), (1, 1, 0.75),
           parent=Ll.head, coll=Ll.coll, seg=14)
    Ll.pose(t0, loc=p, rot=facing(p, look) if look else (rot if rot is not None else 0))
    return Ll


def stretch(ch, t, k, side="both", dur=0.18):
    """Rubber arms: scale the arm pivots along their length to k at t (with overshoot)."""
    shs = (ch.shL, ch.shR) if side == "both" else ((ch.shL,) if side == "L" else (ch.shR,))
    for sh in shs:
        sh.keyframe_insert("scale", frame=F(t - dur))
        sh.scale = (1, 1, k * 1.12)
        sh.keyframe_insert("scale", frame=F(t - dur * 0.2))
        sh.scale = (1, 1, k)
        sh.keyframe_insert("scale", frame=F(t))


def metalize(name="Ivan"):
    for m in D.materials:
        if m.name.startswith(name + "_") and m.node_tree and not m.name.endswith("_face"):
            b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
            if b:
                b.inputs["Metallic"].default_value = 0.65
                b.inputs["Roughness"].default_value = 0.28


def ivan(t0, t1, expr="angry", p=G0, rot=0.0, s=GS):
    Iv = chars.Char("Ivan", skin="#aeb6c0", shirt="#6f7a86", pants="#4d555f", hair="bald", hair_color="#aeb6c0",
                    face="villain", sleeves="none", scale=s)
    _live(Iv, t0, t1, expr, 0.6)
    Iv.pose(t0, loc=p, rot=rot)
    Mr = mat("rivet", hexc("#d9dee4"), 0.2, metal=1.0)
    for i in range(3):
        for j in range(2):
            sphere(f"Ivan_rv{i}{j}", 0.08, (-0.7 + i * 0.7, -0.52, 0.45 + j * 1.1), Mr, (1, 0.5, 1), parent=Iv.hip, coll=Iv.coll, seg=8)
    box("Ivan_plate", (1.4, 0.06, 0.6), (0, -0.52, 1.5), mat("ivan_plate", hexc("#3b4048"), 0.3, metal=0.8), 0.05,
        parent=Iv.hip, coll=Iv.coll)
    cyl("Ivan_bolt", 0.16, 0.35, (0, 0, 1.38), Mr, 6, parent=Iv.head, coll=Iv.coll)
    for sx in (-1, 1):
        cyl(f"Ivan_nut{sx}", 0.14, 0.2, (sx * 0.66, 0, 0.55), Mr, 6, rot=(0, 90, 0), parent=Iv.head, coll=Iv.coll)
    metalize("Ivan")
    return Iv


def ivan_stomp(Iv, t, side="L", lift=35):
    leg = "legL" if side == "L" else "legR"
    other = "legR" if side == "L" else "legL"
    Iv.pose(t - 0.35, **{leg: (0, 0), other: (0, 0)})
    Iv.pose(t - 0.18, **{leg: (lift, 0), other: (-6, 0)}, torso=(0, -4, 0))
    Iv.pose(t, **{leg: (0, 0), other: (0, 0)}, torso=(0, 3, 0))
    Iv.pose(t + 0.15, torso=(0, 0, 0))


def holding(Iv, t):
    Iv.pose(t, armL=(178, 4), armR=(178, 4), head=(0, -6, 0))


def big_laugh(Iv, t0, t1, rate=6.0, amp=1.4):
    laugh(Iv, t0, t1, rate=rate, belly=False, amp=amp)


# ------------------------------------------------------------------ crowds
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
    for k, p in enumerate(pts):
        r = facing(p, look) if look else 0
        instance(f"pp{mode}{k}", srcs[rnd.randrange(4)], p, rot=(0, 0, r + rnd.uniform(-12, 12)))


def ring_pts(center, r0, r1, n, a0=0, a1=360, seed=1):
    rnd = random.Random(seed)
    out = []
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * (i + 0.5) / n + rnd.uniform(-6, 6))
        r = rnd.uniform(r0, r1)
        out.append((center[0] + math.cos(a) * r, center[1] + math.sin(a) * r, 0.0))
    return out


def hero_kid(i, t0, t1, cape_c="#d9302a", expr="joy"):
    H = townie(20 + i, t0, t1, expr)
    M = mat("cape_" + cape_c, hexc(cape_c), 0.6)
    cp = box(f"{H.name}_cape", (1.9, 0.12, 3.2), (0, 0.6, 0.3), M, 0.05, parent=H.hip, coll=H.coll, rot=(-12, 0, 0))
    noise(cp, "rotation_euler", 0, 0.15, 4)
    return H


def superman(ch, t, tilt=78):
    ch.pose(t, armR=(175, 6), armL=(-10, 10), legL=(-4, 2), legR=(6, 2), head=(0, -55, 0))
    ch.root.rotation_euler[0] = math.radians(tilt)
    ch.root.keyframe_insert("rotation_euler", index=0, frame=F(t))


# ------------------------------------------------------------------ DRAGON
DP = (0.0, -8.0, 0.0)            # dragon sits here facing -Y
CP = (0.0, -18.5, 0.0)           # treasure chest between his feet
MOUTH = (0.0, -14.5, 14.0)       # rough mouth position
BELLY = (0.0, -12.0, 6.0)
DHEAD = (0.0, -12.0, 14.8)


def soot(E):
    Mk = mat("soot", hexc("#151313"), 0.9)
    for i, (x, y, a) in enumerate(((-0.25, 0.0, -20), (0.05, -0.15, 5), (0.3, 0.1, 25), (0.0, 0.3, -8))):
        cyl(f"soot{i}", 0.05, 0.42, (x, y, 0.72), Mk, 6, rot=(0, a, 0), parent=E.head, coll=E.coll, r2=0.02)
    sphere("soot_cap", 0.5, (0, 0.02, 0.46), Mk, (1.0, 1.0, 0.32), parent=E.head, coll=E.coll, seg=16)


def smoke(name, loc, t0, t1, s=1.0, n=6, rise=3.0, col="#5b5b5f"):
    rnd = random.Random(sum(map(ord, name)))
    M = mat("smoke_" + col, hexc(col), 0.95)
    step = max(0.08, (t1 - t0) / n)
    for i in range(n):
        ts = t0 + i * step * 0.7
        o = sphere(f"{name}{i}", 0.4 * s, tuple(loc), M, seg=10)
        o.scale = (0.01,) * 3
        o.keyframe_insert("scale", frame=F(ts)); o.keyframe_insert("location", frame=F(ts))
        o.scale = (1.1,) * 3
        o.keyframe_insert("scale", frame=F(ts + 0.35))
        o.location = tuple(Vector(loc) + Vector((rnd.uniform(-0.7, 0.7) * s, rnd.uniform(-0.4, 0.4) * s, rise * s)))
        o.scale = (0.01,) * 3
        o.keyframe_insert("location", frame=F(ts + 0.9)); o.keyframe_insert("scale", frame=F(ts + 0.9))


def krot(o, t, rx=None, ry=None, rz=None):
    for i, v in enumerate((rx, ry, rz)):
        if v is not None:
            o.rotation_euler[i] = math.radians(v)
            o.keyframe_insert("rotation_euler", index=i, frame=F(t))


def pop(o, t, s=1.0):
    o.scale = (0.01,) * 3; o.keyframe_insert("scale", frame=F(t - 0.03))
    o.scale = (1.25 * s,) * 3; o.keyframe_insert("scale", frame=F(t + 0.08))
    o.scale = (s,) * 3; o.keyframe_insert("scale", frame=F(t + 0.16))


def arc_eye(name, r, loc, parent, th=0.16, down=False):
    """Happy closed eye: an upside-down U on the -Y side."""
    M = mat("ink_eye", hexc("#101010"), 0.4)
    root = empty(name, loc, parent=parent)
    n = 21
    for i in range(n):
        a = math.pi * i / (n - 1)
        sphere(f"{name}_{i}", th, (math.cos(a) * r, 0, math.sin(a) * r * (-1 if down else 1)), M, seg=8, parent=root)
    return root


class Dragon:
    def __init__(self, t0, t1, expr="angry", loc=DP, rot=0.0, s=1.0, tail=-24.0):
        self.root = R = empty("Drg", loc, rot=(0, 0, rot)); R.scale = (s,) * 3
        G = mat("drg_green", hexc("#35b558"), 0.45); Gd = mat("drg_dark", hexc("#1f8a45"), 0.5)
        Y = mat("drg_belly", hexc("#ffe39a"), 0.55); Yd = mat("drg_bellyd", hexc("#eec468"), 0.55)
        Wh = mat("drg_white", hexc("#fffdf5"), 0.3); K = mat("ink_eye", hexc("#101010"), 0.4)
        O = mat("drg_orange", hexc("#ff8a2a"), 0.45); Rd = mat("drg_mouth", hexc("#b52a3c"), 0.5)
        for sx in (-1, 1):
            box(f"Drg_foot{sx}", (3.0, 5.0, 1.8), (sx * 3.4, -2.0, 0.9), G, 0.4, parent=R)
            sphere(f"Drg_thigh{sx}", 2.6, (sx * 3.6, 0.4, 2.6), G, (0.8, 1.1, 1.0), parent=R)
            for k in range(3):
                cyl(f"Drg_toe{sx}{k}", 0.35, 0.9, (sx * 3.4 - 0.9 + k * 0.9, -4.8, 0.5), Wh, 10, rot=(90, 0, 0), parent=R, r2=0.05)
        self.hip = H = empty("Drg_hip", (0, 0, 0.8), parent=R)
        box("Drg_body", (7.6, 6.4, 9.0), (0, 0, 4.5), G, 1.1, parent=H)
        self.belly = B = empty("Drg_bpiv", (0, -3.0, 4.2), parent=H)
        box("Drg_belly", (5.2, 1.0, 7.4), (0, 0, 0), Y, 0.45, parent=B)
        for k in range(4):
            box(f"Drg_bl{k}", (4.6, 0.12, 0.16), (0, -0.5, -2.4 + k * 1.6), Yd, 0.03, parent=B)
        self.arms = []
        for sx in (-1, 1):
            a = empty(f"Drg_arm{sx}", (sx * 4.2, -1.6, 7.6), parent=H); self.arms.append(a)
            box(f"Drg_armb{sx}", (1.8, 1.9, 4.2), (0, 0, -1.8), G, 0.45, parent=a)
            for k in range(3):
                cyl(f"Drg_cl{sx}{k}", 0.25, 0.8, (-0.5 + k * 0.5, -0.5, -4.2), Wh, 8, rot=(180, 0, 0), parent=a, r2=0.03)
            a.rotation_euler = (math.radians(-30), 0, 0)
        # wings
        self.wings = []
        pts = [(0, 0), (2.5, 4.5), (7.5, 6.0), (7.0, 2.8), (5.6, 3.4), (5.0, 0.6), (3.6, 1.6), (2.6, -1.4), (1.4, 0.0)]
        for sx in (-1, 1):
            wv = empty(f"Drg_wing{sx}", (sx * 2.8, 2.8, 7.0), parent=H); self.wings.append(wv)
            P2 = [(x * sx, z) for x, z in pts]
            if sx < 0:
                P2 = P2[::-1]
            poly_extrude(f"Drg_wb{sx}", P2, 0.35, (0, 0, 0), O, parent=wv)
        # neck + head
        self.neck = N = empty("Drg_neck", (0, -0.6, 8.6), parent=H)
        box("Drg_neckb", (3.6, 3.4, 3.2), (0, 0, 1.0), G, 0.6, parent=N)
        self.head = Hd = empty("Drg_head", (0, -0.2, 2.2), parent=N)
        box("Drg_skull", (6.4, 5.0, 4.6), (0, -0.6, 2.4), G, 1.0, parent=Hd)
        box("Drg_snout", (5.0, 3.4, 1.8), (0, -4.0, 1.5), G, 0.6, parent=Hd)
        for sx in (-1, 1):
            sphere(f"Drg_nos{sx}", 0.3, (sx * 1.1, -5.6, 1.9), Gd, (1, 0.5, 1), parent=Hd, seg=10)
            cyl(f"Drg_horn{sx}", 0.6, 2.8, (sx * 2.0, 0.4, 5.6), O, 14, rot=(-15, sx * 18, 0), parent=Hd, r2=0.06)
            sphere(f"Drg_ear{sx}", 1.0, (sx * 3.6, 0.2, 3.4), Gd, (1.2, 0.35, 0.7), parent=Hd, rot=(0, sx * -25, 0))
            cyl(f"Drg_fang{sx}", 0.3, 0.9, (sx * 1.7, -5.2, 0.4), Wh, 8, rot=(180, 0, 0), parent=Hd, r2=0.03)
        box("Drg_mouthin", (4.2, 4.2, 0.3), (0, -3.2, 0.62), Rd, 0.05, parent=Hd)
        self.jaw = J = empty("Drg_jaw", (0, -1.6, 0.4), parent=Hd)
        box("Drg_jawb", (4.6, 4.0, 1.0), (0, -1.9, -0.45), G, 0.4, parent=J)
        box("Drg_tongue", (2.6, 3.0, 0.3), (0, -1.9, 0.1), mat("drg_tongue", hexc("#ff7a8e"), 0.4), 0.12, parent=J)
        for k in range(4):
            cyl(f"Drg_lt{k}", 0.22, 0.55, (-1.5 + k * 1.0, -3.6, 0.25), Wh, 8, parent=J, r2=0.03)
        self.open_eyes, self.happy_eyes, self.brows = [], [], []
        for sx in (-1, 1):
            e = empty(f"Drg_eye{sx}", (sx * 1.55, -3.05, 3.5), parent=Hd)
            sphere(f"Drg_ew{sx}", 1.05, (0, 0, 0), Wh, (1, 0.35, 1.1), parent=e)
            p = sphere(f"Drg_ep{sx}", 0.46, (-sx * 0.15, -0.32, -0.1), K, (1, 0.4, 1.15), parent=e, seg=14)
            sphere(f"Drg_eg{sx}", 0.13, (-sx * 0.02, -0.52, 0.18), Wh, parent=e, seg=8)
            self.open_eyes += [o for o in D.objects if o.name in (f"Drg_ew{sx}", f"Drg_ep{sx}", f"Drg_eg{sx}")]
            h = arc_eye(f"Drg_he{sx}", 0.8, (sx * 1.55, -3.2, 3.2), Hd, 0.17)
            self.happy_eyes += [o for o in D.objects if o.name.startswith(f"Drg_he{sx}_")]
            b = box(f"Drg_brow{sx}", (2.2, 0.45, 0.45), (sx * 1.55, -3.35, 4.75), Gd, 0.15, parent=Hd)
            self.brows.append((sx, b))
        for k in range(3):
            cyl(f"Drg_sp{k}", 0.6, 1.4, (0, 2.0, 5.0 - k * 1.6), O, 4, rot=(-60, 0, 0), parent=Hd, r2=0.05)
        # tail
        self.tail = []
        par, loc_ = H, (0, 2.8, 1.2)
        for k in range(8):
            pv = empty(f"Drg_t{k}", loc_, parent=par)
            pv.rotation_euler[2] = math.radians(tail if k else tail * 0.5)
            if k == 0:
                pv.rotation_euler[1] = math.radians(-12)
            r = 2.1 - k * 0.17
            box(f"Drg_tb{k}", (r * 1.5, 2.9, r * 1.3), (0, 1.1, 0), G if k % 2 == 0 else Gd, 0.3, parent=pv)
            self.tail.append(pv); par, loc_ = pv, (0, 2.3, 0)
        cyl("Drg_tip", 1.3, 2.0, (0, 3.0, 0), O, 4, rot=(-90, 0, 0), parent=self.tail[-1], r2=0.05)
        self.face(t0, expr)
        noise(self.neck, "rotation_euler", 2, 0.05, 28)
        noise(self.hip, "scale", 2, 0.012, 22)

    def face(self, t, k):
        hap = k == "happy"
        for o in self.open_eyes:
            set_obj_visible(o, t, not hap)
        for o in self.happy_eyes:
            set_obj_visible(o, t, hap)
        ang = dict(angry=22, happy=-12, sad=-24, wide=-8, bored=0)[k]
        dz = dict(angry=-0.35, happy=0.2, sad=0.15, wide=0.6, bored=-0.55)[k]
        for sx, b in self.brows:
            b.rotation_euler[1] = math.radians(ang * sx) * -1
            b.location[2] = 4.4 + dz
            b.keyframe_insert("rotation_euler", index=1, frame=F(t)); b.keyframe_insert("location", index=2, frame=F(t))
            set_interp(b, "location", F(t), "CONSTANT"); set_interp(b, "rotation_euler", F(t), "CONSTANT")

    def look(self, t, yaw=0, pitch=0, settle=0.0):
        krot(self.head, t + settle, pitch, None, yaw)

    def mouth(self, t, a):
        krot(self.jaw, t, a)

    def laugh(self, t0, t1, rate=6.0, amp=1.0, pitch=-8, face=True):
        if face:
            self.face(t0, "happy")
        t, k = t0, 0
        while t < t1 + 0.1:
            u = k % 2
            krot(self.jaw, t, 34 if u else 18)
            krot(self.head, t, (pitch - 7 * u) * 1.0)
            krot(self.hip, t, None, (2.5 if k % 4 < 2 else -2.5) * amp)
            for sx, a in zip((-1, 1), self.arms):
                krot(a, t, -62 + 10 * u, sx * 22)
            t += 1.0 / rate; k += 1

    def wag(self, t0, t1, amp=10, rate=3.0, base=-24):
        t, k = t0, 0
        while t < t1 + 0.2:
            for i, p in enumerate(self.tail):
                krot(p, t + i * 0.02, None, None, base * (0.5 if i == 0 else 1) + (amp if k % 2 else -amp))
            t += 0.5 / rate * 2; k += 1

    def flap(self, t0, t1, amp=25, rate=4.0):
        t, k = t0, 0
        while t < t1 + 0.1:
            for sx, wv in zip((-1, 1), self.wings):
                krot(wv, t, None, sx * (amp if k % 2 else -amp * 0.4))
            t += 0.5 / rate; k += 1

    def mouth_at(self, t):
        bpy.context.scene.frame_set(F(t))
        return self.head.matrix_world @ Vector((0, -5.4, 0.2))

    def fire(self, t0, t1, length=16.0, r2=3.2, pitch=0, vol=1.0):
        """Cone of fire out of the mouth for t0..t1."""
        Mf = mat("fire_breath", hexc("#3a0c00"), 0.9, emit=(1.0, 0.115, 0.0), estr=1.15)
        Mc = mat("fire_core", hexc("#4a2a00"), 0.9, emit=(1.0, 0.47, 0.0), estr=1.35)
        nm = f"DF{int(t0 * 100)}"
        pv = empty(nm, (0, -5.0, 0.3), parent=self.head, rot=(pitch, 0, 0))
        cyl(nm + "_c", 0.6, length, (0, -length / 2, 0), Mf, 20, rot=(90, 0, 0), parent=pv, r2=r2)
        cyl(nm + "_k", 0.4, length * 0.75, (0, -length * 0.375, 0.02), Mc, 16, rot=(90, 0, 0), parent=pv, r2=r2 * 0.55)
        rnd = random.Random(5)
        for i in range(12):
            u = rnd.uniform(0.5, 1.05); a = rnd.uniform(0, math.tau); rr = r2 * u * 0.8
            b = sphere(f"{nm}_b{i}", r2 * rnd.uniform(0.3, 0.55), (math.cos(a) * rr, -length * u, math.sin(a) * rr), Mf if i % 3 else Mc, parent=pv, seg=12)
            noise(b, "location", 0, 0.8, 3); noise(b, "location", 2, 0.8, 3)
        for t, s in ((t0 - 0.03, 0.01), (t0 + 0.1, 1.0), (t1 - 0.05, 1.0), (t1 + 0.06, 0.01)):
            pv.scale = (max(s, 0.01), s, max(s, 0.01)); pv.keyframe_insert("scale", frame=F(t))
        lt = light(nm + "_l", "POINT", (0, -4, 0), 0, (1.0, 0.5, 0.15), 2.0); lt.parent = pv
        for t, e in ((t0 - 0.02, 0), (t0 + 0.08, 5000), (t1, 5000), (t1 + 0.06, 0)):
            lt.data.energy = e; lt.data.keyframe_insert("energy", frame=F(t))
        sfx(t0, "flame", vol)
        return pv


def fireball(name, a, b, t0, t1, s=1.0, arc=0.0):
    Mf = mat("fire_ball", hexc("#3a0c00"), 0.9, emit=(1.0, 0.115, 0.0), estr=1.15)
    Mc = mat("fire_core", hexc("#4a2a00"), 0.9, emit=(1.0, 0.47, 0.0), estr=1.35)
    a, b = Vector(a), Vector(b)
    rnd = random.Random(4)
    for i in range(9):
        lag = i * 0.022
        o = sphere(f"{name}{i}", (1.25 - i * 0.11) * s, tuple(a), Mc if i in (1, 4) else Mf, seg=20)
        n = 6
        for k in range(n + 1):
            u = k / n
            p = a + (b - a) * u + Vector((rnd.uniform(-.2, .2) * i * s * 0.4, 0, arc * 4 * u * (1 - u) + rnd.uniform(-.2, .2) * i * s * 0.4))
            o.location = tuple(p); o.keyframe_insert("location", frame=F(t0 + lag + (t1 - t0) * u))
        o.scale = (0.01,) * 3; o.keyframe_insert("scale", frame=F(t0 + lag - 0.03))
        o.scale = (1,) * 3; o.keyframe_insert("scale", frame=F(t0 + lag + 0.07))
        o.keyframe_insert("scale", frame=F(t1 + lag)); o.scale = (0.01,) * 3; o.keyframe_insert("scale", frame=F(t1 + lag + 0.05))
    for i in range(12):      # flame blobs boiling around the leading ball
        d = Vector((rnd.uniform(-1, 1), rnd.uniform(-0.6, 0.6), rnd.uniform(-1, 1))).normalized() * 0.95 * s
        o = sphere(f"{name}_f{i}", rnd.uniform(0.4, 0.75) * s, tuple(a + d), Mc if i % 2 else Mf, seg=12)
        o.keyframe_insert("location", frame=F(t0)); o.location = tuple(b + d); o.keyframe_insert("location", frame=F(t1))
        for fc in range(1):
            set_interp(o, "location", F(t0), "LINEAR")
        for tt, sc in ((t0 - 0.03, 0.01), (t0 + 0.07, 1), (t1, 1), (t1 + 0.05, 0.01)):
            o.scale = (sc,) * 3; o.keyframe_insert("scale", frame=F(tt))
        noise(o, "scale", 0, 0.5, 2); noise(o, "scale", 2, 0.5, 2)
    lt = light(name + "_l", "POINT", tuple(a), 2500 * s, (1.0, 0.5, 0.15), 2.0)
    lt.keyframe_insert("location", frame=F(t0)); lt.location = tuple(b); lt.keyframe_insert("location", frame=F(t1))


def boom_fx(name, loc, t, s=1.0):
    Mf = mat("fire_ball", hexc("#3a0c00"), 0.9, emit=(1.0, 0.115, 0.0), estr=1.15)
    Mc = mat("fire_core", hexc("#4a2a00"), 0.9, emit=(1.0, 0.47, 0.0), estr=1.35)
    rnd = random.Random(6)
    for i in range(16):
        d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(0, 1.3)))
        o = sphere(f"{name}{i}", rnd.uniform(0.8, 1.6) * s, tuple(loc), Mf if i % 3 else Mc, seg=12)
        for tt, k, sc in ((t - 0.03, 0, 0.01), (t + 0.12, 1.6, 1.2), (t + 0.45, 3.0, 0.01)):
            o.location = tuple(Vector(loc) + d * k * s); o.scale = (sc,) * 3
            o.keyframe_insert("location", frame=F(tt)); o.keyframe_insert("scale", frame=F(tt))


# ------------------------------------------------------------------ chest + diploma
def diploma(name, loc=(0, 0, 0), s=1.0, parent=None, coll=None, rot=(0, 0, 0)):
    r = empty(name, loc, parent=parent, coll=coll, rot=rot); r.scale = (s,) * 3
    box(name + "_b", (2.5, 0.12, 1.85), (0, 0.08, 0), mat("dip_gold", hexc("#e8a91c"), 0.25, metal=0.7), 0.05, parent=r, coll=coll)
    card(name + "_c", 2.35, 1.7, (0, 0.0, 0), img_mat("diploma", os.path.join(TEX, "diploma.png"), 0.4, emit=0.35), "-Y", parent=r, coll=coll)
    return r


class Chest:
    def __init__(self, loc=CP, s=1.0, rot=0.0, eyes_at=None):
        self.root = R = empty("Chs", loc, rot=(0, 0, rot)); R.scale = (s,) * 3
        self.body = B = empty("Chs_b", (0, 0, 0), parent=R)
        W_ = mat("chs_wood", hexc("#8a4f26"), 0.6); Wd = mat("chs_woodd", hexc("#6b3a1a"), 0.6)
        G = mat("chs_gold", hexc("#f2b92e"), 0.25, metal=0.75)
        box("Chs_base", (5.0, 3.2, 2.3), (0, 0, 1.15), W_, 0.12, parent=B)
        box("Chs_in", (4.5, 2.7, 0.1), (0, 0, 2.31), mat("chs_glow", hexc("#ffd84a"), 0.3, emit=hexc("#ffc83a"), estr=4.0), 0, parent=B)
        self.lid = L = empty("Chs_lid", (0, 1.6, 2.35), parent=B)
        box("Chs_lidb", (5.1, 3.3, 1.5), (0, -1.6, 0.72), Wd, 0.5, parent=L)
        for x in (-1.9, 1.9):
            box(f"Chs_band{x}", (0.5, 3.34, 2.34), (x, 0, 1.15), G, 0.06, parent=B)
            box(f"Chs_lband{x}", (0.5, 3.42, 1.58), (x, -1.6, 0.72), G, 0.45, parent=L)
        self.lock = box("Chs_lock", (1.0, 0.35, 1.0), (0, -1.75, 2.05), G, 0.12, parent=B)
        box("Chs_key", (0.2, 0.1, 0.45), (0, -1.95, 2.0), mat("ink_eye", hexc("#101010"), 0.4), 0.02, parent=B)
        for k in range(5):
            cyl(f"Chs_tooth{k}", 0.2, 0.5, (-1.3 + k * 0.65, -3.0, -0.05), mat("drg_white", hexc("#fffdf5"), 0.3), 8, rot=(180, 0, 0), parent=L, r2=0.03)
        self.eyes = []
        if eyes_at is not None:
            for sx in (-1, 1):
                e = arc_eye(f"Chs_he{sx}", 0.38, (sx * 0.95, -3.35, 0.72), L, 0.1)
                self.eyes.append(e); pop(e, eyes_at)

    def open(self, t, a):
        krot(self.lid, t, -a)

    def giggle(self, t0, t1, amp=1.0, rate=7.0, hop=0.3):
        t, k = t0, 0
        z = self.root.location[2]
        while t < t1 + 0.1:
            u = k % 2
            self.open(t, (26 if u else 6) * amp)
            krot(self.body, t, None, (5 if k % 4 < 2 else -5) * amp)
            self.body.location[2] = hop * u; self.body.keyframe_insert("location", index=2, frame=F(t))
            t += 1.0 / rate; k += 1


def timer(tex, loc, s=1.0):
    r = empty("Tmr", loc); r.scale = (s,) * 3
    Mp = mat("tmr_post", hexc("#3a3f48"), 0.4, metal=0.5)
    for sx in (-1, 1):
        cyl(f"Tmr_p{sx}", 0.18, 5.0, (sx * 2.2, 0.2, 2.5), Mp, 10, parent=r)
    box("Tmr_b", (6.4, 0.5, 3.4), (0, 0.3, 5.6), Mp, 0.15, parent=r)
    card("Tmr_c", 6.0, 3.0, (0, 0.03, 5.6), img_mat(tex, os.path.join(TEX, tex + ".png"), 0.4, emit=1.6), "-Y", parent=r)
    return r


def paper(ch, side="R"):
    sh = ch.shR if side == "R" else ch.shL
    return sh


def janitor(t0, t1, expr="happy", p=(0, -20, 0), rot=0, mop=True):
    J = chars.Char("Janitor", skin="#d9a77e", shirt="#7c8ea3", pants="#46566b", hair="cap", hair_color="#3b5f8a",
                   face="mustache", sleeves="short")
    _live(J, t0, t1, expr); J.pose(t0, loc=p, rot=rot)
    if mop:
        r = empty("Mop", (0, -0.2, -1.6), parent=J.shR, coll=J.coll, rot=(90, 0, 0))
        cyl("Mop_s", 0.09, 5.0, (0, 0, 0.8), mat("mop_wood", hexc("#c89a5a"), 0.6), 8, parent=r, coll=J.coll)
        for k in range(7):
            sphere(f"Mop_h{k}", 0.35, (math.cos(k) * 0.3, math.sin(k) * 0.3, 3.4), mat("mop_white", hexc("#eeeae0"), 0.9), (1, 1, 1.4), parent=r, coll=J.coll, seg=8)
    return J


def coach(t0, t1, expr="happy", p=(0, -20, 0), rot=0):
    C = chars.Char("Coach", skin="#e6b48c", shirt="#e0483c", pants="#f2f2f2", hair="buzz", hair_color="#5a3a22",
                   face="mustache", sleeves="none", scale=1.15)
    _live(C, t0, t1, expr); C.pose(t0, loc=p, rot=rot)
    cyl("Coach_band", 0.68, 0.2, (0, 0.02, 0.36), mat("band_red", hexc("#ffffff"), 0.6), 24, parent=C.head, coll=C.coll)
    sphere("Coach_wh", 0.2, (0, -0.6, 1.3), mat("chs_gold", hexc("#f2b92e"), 0.25, metal=0.75), parent=C.hip, coll=C.coll, seg=10)
    return C


def failed_card(name, w_, loc, parent=None, coll=None, rot=(0, 0, 0)):
    r = empty(name, loc, parent=parent, coll=coll, rot=rot)
    card(name + "_c", w_, w_ * 0.8, (0, 0, 0), img_mat("failed_exam", os.path.join(TEX, "failed_exam.png"), 0.5, emit=0.3), "-Y", parent=r, coll=coll)
    return r


def look_up_at(E, t, pitch=-25):
    E.pose(t, head=(0, pitch, 0))


# ================================================================== HOOK
@S(1, 0, 3, "HOOK: the dragon laughs fire right over Eddie, who runs at the lens")
def s01(t0, t1):
    street()
    Dg = Dragon(t0, t1, "happy"); Dg.laugh(t0 - 0.2, t1 + 0.3, pitch=6)
    krot(Dg.neck, t0, None, None, -34); Dg.fire(t0 - 0.2, t1 + 0.4, 13, 2.6, pitch=8)
    E = ed(t0, t1, "scream", p=(1.8, -26, 0), rot=0)
    E.run(t0, t1 + 0.3, (2.2, -25, 0), (1.4, -28.5, 0), rate=4.5)
    E.face(t0, "scream")
    E.panic(t0, t1 + 0.3)
    sfx(0.0, "roar"); sfx(0.03, "boom", 0.5)
    cam = Cam()
    ck(cam, t0, (0.0, -36.5, 2.6), (0.0, -20, 7.6), lens=18, fstop=16)
    ck(cam, t1 + 0.05, (0.2, -37.5, 2.2), (0.0, -20, 7.6), lens=18.5, fstop=16)
    cam.crash(t0, 16, 18.5, 0.16)
    cam.handheld(2.2)


@S(2, 3, 9, "if you fail the final exam: a kid holds up a FAILED paper")
def s02(t0, t1):
    street()
    p = (0, -24, 0)
    k = hero_kid(4, t0, t1, expr="cry"); k.pose(t0, loc=p, rot=0, armL=(70, -22), armR=(70, -22))
    pc = failed_card("f02", 2.3, (0, -2.0, 1.15), parent=k.hip, coll=k.coll)
    pop(pc, t0 + 0.1); sfx(t0 + 0.1, "paper", 0.9); sfx(t0 + 0.2, "buzzer", 0.6)
    cam = Cam()
    cam.push(t0, t1, up(p, 3.9), 9.0, 7.2, yaw=-3, pitch=4, lens=25, fstop=6)
    cam.handheld(1.0)


@S(3, 9, 12, "at Power University: low push to the school, caped kids fly past")
def s03(t0, t1):
    street()
    for i, (c, z, dx) in enumerate((("#d9302a", 15, -1), ("#2f6fd0", 23, 1), ("#3fb04a", 12, -1))):
        H = hero_kid(i, t0, t1, c); y = -4 - i * 2
        H.pose(t0, loc=(dx * -20, y, z), rot=90 * dx); H.pose(t1, loc=(dx * 20, y, z + 2))
        set_interp(H.root, "location", F(t0), "LINEAR"); superman(H, t0, 75)
    sfx(t0 + 0.1, "whoosh", 0.8)
    cam = Cam()
    ck(cam, t0, (-3, -30, 2.0), (0, 10, 13), lens=18, fstop=16)
    ck(cam, t1, (-1, -24, 3.0), (0, 11, 14), lens=19, fstop=16)
    cam.handheld(0.8)


@S(4, 12, 17, "you lose your superpower forever: a flying kid fizzles and drops flat on the street")
def s04(t0, t1):
    street()
    H = hero_kid(1, t0, t1, "#2f6fd0", "joy")
    tf, tl = t0 + 0.4, t0 + 0.85
    H.pose(t0, loc=(-9, -26, 8.5), rot=70); superman(H, t0, 70)
    H.pose(tf, loc=(-3.6, -26, 9.0))
    H.pose(tl, loc=(-2.4, -26, 0.7))
    set_interp(H.root, "location", F(tf), "QUAD", "EASE_IN")
    H.face(tf, "terror"); H.wiggle(tf, t1, "armL", (30, 20), 8, (120, 40)); H.face(tl, "cry")
    smoke("sm04", (-2.0, -26, 9), tf, t1, 0.8, 5)
    dust("d04", (0.3, -23.5, 0), tl, 0.4)
    sfx(tf, "deflate", 0.7); sfx(tl, "thud")
    cam = Cam()
    ck(cam, t0, (3, -42, 4), (-3.0, -26, 8), lens=18, fstop=8)
    ck(cam, tf, (3, -42, 4), (-0.5, -26, 7.5), lens=18, fstop=8)
    ck(cam, tl + 0.05, (2.4, -36, 3), (0.4, -26, 1.8), lens=22, fstop=8)
    ck(cam, t1, (2.2, -35, 3), (0.4, -26, 1.6), lens=24, fstop=8)
    cam.handheld(1.2)


@S(5, 17, 24, "And I just made the dragon laugh: wide, tickling Eddie, HA, a fireball flies at us")
def s05(t0, t1):
    street()
    Dg = Dragon(t0, t1, "angry")
    tl = T(23) - 0.1
    E = ed(t0, t1, "grin", p=EP, look=DP, tickle=True)
    tickle_hands(E, t0, t1, (110, 15)); tickle_rays("r05", E, BELLY, t0, tl, s=1.4, fly=0.35)
    Dg.mouth(t0, 0); Dg.look(t0, 0, 4)
    Dg.face(t0 + 0.4, "wide"); Dg.laugh(tl, t1, pitch=0)
    a = Dg.mouth_at(tl + 0.05)
    fireball("fb05", a, (-3.0, -46, 8.5), tl + 0.05, t1 + 0.05, 1.5)
    E.face(tl + 0.1, "shock"); E.act(tl + 0.1, "recoil")
    sfx(t0 + 0.1, "tickle", 0.8); sfx(tl, "roar"); sfx(tl + 0.05, "flame")
    cam = Cam()
    ck(cam, t0, (-5, -46, 4.0), (0.5, -12, 9), lens=18, fstop=16)
    ck(cam, t1, (-4, -43, 3.4), (0.5, -12, 9.5), lens=18, fstop=16)
    cam.handheld(1.2)


# ================================================================== WHO FAILED
@S(6, 24, 31, "the janitor used to fly: he soars past the school windows with his mop")
def s06(t0, t1):
    street()
    J = janitor(t0, t1, "joy", p=(13, 2, 12), rot=-55)
    J.pose(t0, loc=(13, 2, 12)); J.pose(t1, loc=(-9, 0, 16)); set_interp(J.root, "location", F(t0), "LINEAR")
    superman(J, t0, 48); J.pose(t0, head=(45, -14, 0), rot=-38)
    streaks("st06", J, t0, t1, 3, 3.0, "#dff2ff")
    sfx(t0 + 0.2, "whoosh"); sfx(t0 + 0.7, "sparkle", 0.6)
    cam = Cam()
    ck(cam, t0, (7, -14, 12), (11, 2, 14.6), lens=20, fstop=11)
    ck(cam, t1, (-13, -14, 16), (-10, 0, 18.6), lens=20, fstop=11)
    cam.handheld(1.0)


@S(7, 31, 33, "He failed: FAILED paper slaps down in front of his shocked face")
def s07(t0, t1):
    street()
    p = (0, -24, 0)
    J = janitor(t0, t1, "shock", p=p, mop=False)
    J.act(t0, "hands_head")
    f = failed_card("f07", 2.4, (0.2, -26.2, 2.3), rot=(0, 8, 0)); pop(f, t0 + 0.1)
    sfx(t0 + 0.1, "buzzer", 0.8); sfx(t0 + 0.08, "paper")
    cam = Cam()
    cam.push(t0, t1, (0, -24.6, 3.7), 8.5, 7.2, yaw=6, pitch=2, lens=25, fstop=11)
    cam.crash(t0 + 0.06, 21, 26, 0.1); cam.handheld(1.4)


@S(8, 33, 37, "Now he just jumps: tiny hops, flapping his arms")
def s08(t0, t1):
    street()
    p = (0, -24, 0)
    J = janitor(t0, t1, "determined", p=p, rot=-15, mop=False)
    J.wiggle(t0, t1, "armL", (4, 40), 6, (10, 70)); J.wiggle(t0, t1, "armR", (4, 40), 6, (10, 70))
    t = t0
    while t < t1 - 0.1:
        J.jump(t, 0.9, 0.36, loc=p); sfx(t, "boing", 0.45); t += 0.4
    k = townie(7, t0, t1, "bored"); k.pose(t0, loc=(4.2, -21, 0), rot=35); k.act(t0, "cross")
    cam = Cam()
    cam.push(t0, t1, up(p, 3.4), 11, 9.6, yaw=8, pitch=2, lens=23, fstop=8)
    cam.handheld(0.8)


@S(9, 37, 44, "The gym teacher used to be invisible: a dumbbell, headband and whistle float by themselves")
def s09(t0, t1):
    street()
    p = Vector((0, -24, 0))
    Mk = mat("db_black", hexc("#22242a"), 0.35, metal=0.5)
    r = empty("Dbl", (0, -25, 3.0))
    cyl("Dbl_b", 0.14, 4.2, (0, 0, 0), Mk, 10, rot=(0, 90, 0), parent=r)
    for sx in (-1, 1):
        cyl(f"Dbl_w{sx}", 0.95, 0.5, (sx * 2.0, 0, 0), Mk, 24, rot=(0, 90, 0), parent=r)
        cyl(f"Dbl_x{sx}", 0.65, 0.35, (sx * 2.45, 0, 0), Mk, 24, rot=(0, 90, 0), parent=r)
    t, k = t0, 0
    while t < t1 + 0.3:
        r.location = (0, -25, 5.6 if k % 2 else 3.0); r.keyframe_insert("location", frame=F(t)); t += 0.38; k += 1
    torus("Hbd", 0.7, 0.13, (0, -24, 4.95), mat("band_red2", hexc("#e0483c"), 0.6), rot=(90, 0, 0))
    wh = sphere("Whs", 0.3, (0, -24.7, 3.6), mat("chs_gold", hexc("#f2b92e"), 0.25, metal=0.75), (1.3, 1, 1), seg=12)
    noise(wh, "location", 2, 0.15, 6)
    for i, (x, lk) in enumerate(((-4.0, 1), (4.0, -1))):
        q = townie(12 + i, t0, t1, "shock"); q.pose(t0, loc=(x, -22.5, 0), rot=50 * lk); q.act(t0 + 0.2, "shock")
    sfx(t0 + 0.2, "sparkle", 0.6); sfx(t0 + 0.55, "gasp", 0.7)
    cam = Cam()
    cam.push(t0, t1, (0, -24, 4.0), 13, 11, yaw=-6, pitch=3, lens=21, fstop=11, yaw1=5)
    cam.handheld(0.9)


@S(10, 44, 50, "Now he hides behind a plant: a big man crouched behind a tiny potted plant")
def s10(t0, t1):
    street()
    p = (0, -23, 0)
    C = coach(t0, t1, "worried", p=p); C.pose(t0, armL=(25, -25), armR=(25, -25), torso=(0, 8, 0))
    C.look(t0 + 0.3, 30, 0); C.look(t0 + 0.75, -30, 0)
    C.face(t0 + 0.3, "side_l"); C.face(t0 + 0.75, "side_r")
    r = empty("Plt", (0, -25.3, 0))
    cyl("Plt_p", 0.6, 1.2, (0, 0, 0.6), mat("terracotta", hexc("#c8704a"), 0.6), 20, parent=r, r2=0.8)
    Ml = mat("leaf_g", hexc("#3fae4c"), 0.6)
    for i in range(7):
        a = i / 7 * math.tau
        sphere(f"Plt_l{i}", 0.3, (math.cos(a) * 0.45, math.sin(a) * 0.3, 2.0), Ml, (0.7, 0.4, 2.6), parent=r, seg=10, rot=(0, math.degrees(math.cos(a)) * 0.6, 0))
    noise(r, "rotation_euler", 1, 0.08, 4)
    sfx(t0 + 0.1, "crickets", 0.6); sfx(T(49), "rimshot", 0.5)
    cam = Cam()
    cam.push(t0, t1, (0, -23.5, 3.4), 11.5, 9.0, yaw=5, pitch=2, lens=22, fstop=11)
    cam.handheld(0.8)


# ================================================================== TICKLE BOY
@S(11, 50, 51, "Me?: Eddie points at himself, close")
def s11(t0, t1):
    street()
    E = ed(t0, t1, "confused", p=ST, rot=0); E.act(t0, "point", 1.0, armR=(40, -60))
    cam = Cam(); cam.push(t0, t1, head_of(ST), 5.0, 4.3, yaw=10, pitch=0, lens=28, fstop=4); cam.handheld(1.0)


@S(12, 51, 55, "My superpower is tickling: fingers wiggle at the lens")
def s12(t0, t1):
    street()
    p = ST
    E = ed(t0, t1, "grin", p=p, rot=0, tickle=True)
    tickle_hands(E, t0, t1, (100, 24)); glow_squiggles("sq12", up(p, 4.6), t0, t1, 0.8)
    cam = Cam(); cam.push(t0, t1, up(p, 4.1), 7.0, 5.4, yaw=-10, pitch=4, lens=26, fstop=5); cam.handheld(1.0)
    sfx(t0 + 0.1, "tickle", 0.8)


@S(13, 55, 60, "I can make anything ticklish: he tickles a parked car and it giggles and bounces")
def s13(t0, t1):
    street()
    cr = W.car("car13", (-2.4, -24, 0), "#e2543f", rot=0)
    e1 = arc_eye("ce1", 0.42, (-1.0, -2.0, 3.6), cr, 0.12); e2 = arc_eye("ce2", 0.42, (1.0, -2.0, 3.6), cr, 0.12)
    Mk = mat("ink_eye", hexc("#101010"), 0.4)
    mo = arc_eye("ce3", 0.8, (0, -4.55, 2.2), cr, 0.13, down=True)
    for e in (e1, e2, mo):
        pop(e, t0 + 0.3)
    t, k = t0 + 0.3, 0
    while t < t1 + 0.1:
        cr.location = (-2.4, -24, 0.6 * (k % 2)); cr.keyframe_insert("location", frame=F(t))
        krot(cr, t, None, 5 if k % 4 < 2 else -5); t += 0.11; k += 1
    E = ed(t0, t1, "grin", p=(3.6, -27, 0), look=(-1, -25.5, 0), tickle=True)
    E.pose(t0, rot=-55)
    tickle_hands(E, t0, t1, (85, 12)); tickle_rays("r13", E, (-1.6, -27.6, 2.6), t0, t1, s=0.8, fly=0.25)
    sfx(t0 + 0.1, "tickle", 0.8); sfx(t0 + 0.35, "squeak", 0.7); sfx(t0 + 0.6, "squeak", 0.7)
    cam = Cam(); cam.push(t0, t1, (0.4, -26, 3.0), 14, 12, yaw=4, pitch=6, lens=20, fstop=11); cam.handheld(1.0)


@S(14, 60, 65, "Everybody calls me Tickle Boy: Leo, Mia and the kids point and laugh around Eddie")
def s14(t0, t1):
    street()
    p = (0, -25, 0)
    E = ed(t0, t1, "bored", p=p, rot=0); E.pose(t0, armL=(0, 3), armR=(0, 3), head=(0, 4, 0))
    L = leo2(t0, t1, "joy", p=(-3.9, -25.4, 0), rot=45); Mi = mia(t0, t1, "joy", p=(3.9, -25.4, 0), rot=-45)
    laugh(L, t0, t1, rate=5, belly=False); laugh(Mi, t0, t1, rate=5.6, belly=False)
    L.act(t0, "point_l", 0.8); Mi.act(t0, "point", 0.8)
    for i, x in enumerate((-1.8, 1.8)):
        q = townie(20 + i, t0, t1, "joy"); q.pose(t0, loc=(x, -20.4, 0), rot=0); laugh(q, t0, t1, rate=6)
    sfx(t0, "kids_laugh", 0.9)
    cam = Cam(); cam.push(t0, t1, up(p, 3.7), 13.6, 12.2, yaw=0, pitch=7, lens=18, fstop=11); cam.handheld(0.9)


# ================================================================== THE EXAM
@S(15, 65, 68, "The final exam?: the red FINAL EXAM banner, crash zoom")
def s15(t0, t1):
    street()
    cam = Cam()
    ck(cam, t0, (-5, -12, 14), (0, 12, 19.6), lens=24, fstop=16)
    ck(cam, t1, (-2, -8, 16), (0, 12, 19.8), lens=24, fstop=16)
    cam.crash(t0 + 0.02, 17, 24, 0.14); cam.handheld(1.0)
    sfx(t0 + 0.02, "whoosh", 0.8); sfx(t0 + 0.12, "boom", 0.5)


@S(16, 68, 72, "Grab the golden diploma: it spins and glitters")
def s16(t0, t1):
    street()
    d = diploma("dp16", (0, -24, 4.0), 1.25)
    krot(d, t0, None, None, -70); krot(d, t0 + 0.35, None, None, 8); krot(d, t1, None, None, -6)
    noise(d, "location", 2, 0.1, 8)
    sparkle("sp16", (1.35, -24.4, 4.9), t0 + 0.35, 0.6)
    sfx(t0 + 0.05, "whoosh", 0.5); sfx(t0 + 0.35, "sparkle")
    cam = Cam(); cam.push(t0, t1, (0, -24, 4.0), 7.6, 6.0, yaw=0, pitch=-3, lens=24, fstop=6); cam.handheld(0.9)


@S(17, 72, 78, "It's locked in a treasure chest: the lid slams, the lock clicks")
def s17(t0, t1):
    street()
    C = Chest((0, -24, 0))
    d = diploma("dp17", (0, -24, 4.6), 1.0); ts = t0 + 0.42
    d.keyframe_insert("location", frame=F(t0)); d.location = (0, -24, 1.4); d.keyframe_insert("location", frame=F(ts - 0.08))
    set_obj_visible(D.objects["dp17_b"], t0, True); set_obj_visible(D.objects["dp17_c"], t0, True)
    set_obj_visible(D.objects["dp17_b"], ts - 0.05, False); set_obj_visible(D.objects["dp17_c"], ts - 0.05, False)
    C.open(t0, 95); C.open(ts - 0.16, 95); C.open(ts, 0); C.open(ts + 0.07, 5); C.open(ts + 0.13, 0)
    sfx(ts, "thud"); sfx(ts + 0.25, "click"); sfx(ts + 0.28, "clink", 0.6)
    cam = Cam(); cam.push(t0, t1, (0, -24.5, 2.4), 10.5, 7.4, yaw=-14, pitch=12, lens=22, fstop=8, yaw1=0); cam.handheld(1.0)


@S(18, 78, 82, "Guarded by a dragon: tilt from the chest up the dragon, he growls smoke")
def s18(t0, t1):
    street()
    Dg = Dragon(t0, t1, "angry"); Chest()
    Dg.look(t0, 0, 10); Dg.look(t1, 0, 16); Dg.mouth(t0, 0); Dg.mouth(t0 + 0.4, 4); Dg.mouth(t0 + 0.55, 26); Dg.mouth(t1, 18)
    Dg.flap(t0, t1, 14, 1.6)
    for sx in (-1, 1):
        smoke(f"sm18{sx}", (sx * 1.2, -15.6, 14.5), t0 + 0.2, t1 + 0.3, 0.9, 5)
    cam = Cam()
    ck(cam, t0, (4.0, -36, 2.0), (0, -18, 2.5), lens=20, fstop=16)
    ck(cam, t0 + 0.42, (4.0, -36, 2.0), (0, -11, 11), lens=18, fstop=16)
    ck(cam, t1, (3.4, -34.5, 2.0), (0, -11, 11.4), lens=18, fstop=16)
    cam.handheld(1.6)
    sfx(t0 + 0.05, "whoosh", 0.6); sfx(t0 + 0.42, "roar"); sfx(t0 + 0.42, "boom", 0.6)


@S(19, 82, 87, "And you get one minute: the timer pops up, Leo, Mia and Eddie at the start line")
def s19(t0, t1):
    street()
    tm = timer("timer_100", (0, -21, 2.4)); pop(tm, t0 + 0.12)
    for ch in (leo2(t0, t1, "determined", p=(-3.7, -25, 0), rot=0), ed(t0, t1, "worried", p=(0, -25.6, 0), rot=0), mia(t0, t1, "smug", p=(3.7, -25, 0), rot=0)):
        ch.act(t0 + 0.2, "brace", 0.8)
    sfx(t0 + 0.12, "ding"); sfx(T(85), "alarm", 0.5, dur=0.5)
    cam = Cam(); cam.push(t0, t1, (0, -24, 5.2), 16.0, 14.8, yaw=0, pitch=0, lens=18, fstop=16); cam.handheld(1.0)


# ================================================================== LEO + MIA
@S(20, 87, 91, "Leo has super strength: Leo pumps a car overhead")
def s20(t0, t1):
    street()
    p = ST
    L = leo2(t0, t1, "smug", p=p, rot=0); L.pose(t0, armL=(176, 12), armR=(176, 12))
    cr = W.car("car20", (0, -34, 5.4), "#3f7fd9", rot=90)
    t, k = t0, 0
    while t < t1 + 0.3:
        cr.location = (0, -34, 6.1 if k % 2 else 5.3); cr.keyframe_insert("location", frame=F(t)); t += 0.24; k += 1
    cam = Cam()
    ck(cam, t0, (3.0, -46, 2.2), (0, -34, 4.9), lens=20, fstop=8)
    ck(cam, t1, (2.0, -45, 2.0), (0, -34, 5.0), lens=21, fstop=8)
    cam.handheld(1.0); sfx(t0 + 0.05, "boom", 0.4)
    light("l20", "AREA", (1, -42, 2.5), 900, (1, 0.97, 0.9), 3, target=(0, -34, 4.6))


@S(21, 91, 96, "He punched the dragon's belly: Leo leaps, fist first")
def s21(t0, t1):
    street()
    Dg = Dragon(t0, t1, "bored"); Dg.look(t0, 0, 24); Dg.mouth(t0, 0)
    p0, p1 = (-9, -24, 0), (-0.6, -13.3, 3.2)
    L = leo2(t0, t1, "furious", p=p0, look=BELLY)
    tj = t0 + 0.3
    L.pose(t0, loc=p0, armR=(-40, 10), torso=(0, 12, 0)); L.pose(tj, loc=(-7.5, -22, 0), armR=(-60, 10))
    L.pose(t1, loc=p1, armR=(95, 0), armL=(-30, 10), legL=(40, 0), legR=(-20, 0))
    sfx(tj, "whoosh", 0.8)
    cam = Cam()
    ck(cam, t0, (-14, -31, 3.0), (-4, -16, 6.0), lens=18, fstop=11)
    ck(cam, t1, (-12.5, -29, 3.4), (-2, -13, 6.2), lens=18, fstop=11)
    cam.handheld(1.2)


@S(22, 96, 97, "Boing!: the belly squashes in and springs Leo away")
def s22(t0, t1):
    street()
    Dg = Dragon(t0, t1, "bored"); Dg.look(t0, 0, 24); Dg.mouth(t0, 0)
    B = Dg.belly
    for dt, sy, sx in ((0, 1, 1), (0.06, 0.4, 1.12), (0.14, 2.6, 0.95), (0.24, 0.8, 1.04), (0.34, 1.2, 1)):
        B.scale = (sx, sy, sx); B.keyframe_insert("scale", frame=F(t0 + dt))
    L = leo2(t0, t1, "furious", p=(-0.6, -13.3, 3.2), look=BELLY)
    L.pose(t0, armR=(95, 0)); L.pose(t0 + 0.08, loc=(-0.6, -13.0, 3.2)); L.pose(t1, loc=(-6, -22, 9), rot=60, armR=(150, 50), armL=(150, 50), legL=(40, 20), legR=(-30, 20))
    L.face(t0 + 0.08, "terror")
    sparkle("sp22", (-0.4, -13.2, 6.0), t0 + 0.06, 1.2)
    sfx(t0 + 0.04, "boing"); sfx(t0 + 0.02, "bonk", 0.7)
    cam = Cam()
    ck(cam, t0, (-12.5, -29, 3.4), (-1.5, -13, 6.0), lens=20, fstop=11)
    ck(cam, t1, (-13, -30, 3.6), (-3, -15, 7.0), lens=18, fstop=11)
    cam.crash(t0 + 0.04, 19, 23, 0.08); cam.handheld(2.0)


@S(23, 97, 102, "He bounced over the school: Leo sails over the roof, spinning")
def s23(t0, t1):
    street()
    Dg = Dragon(t0, t1, "bored"); Dg.look(t0, 0, -18); Dg.mouth(t0, 0)
    L = leo2(t0, t1, "scream", p=(-15, -22, 12), rot=0)
    n = 8
    for i in range(n + 1):
        u = i / n
        L.pose(t0 + (t1 - t0) * u, loc=(-11 + 19 * u, -33 + 40 * u, 12 + 19 * math.sin(math.pi * min(1, u * 0.75 + 0.05))), interp="LINEAR")
        L.root.rotation_euler[1] = math.radians(-300 * u); L.root.keyframe_insert("rotation_euler", index=1, frame=F(t0 + (t1 - t0) * u))
    L.panic(t0, t1); L.face(t0, "scream")
    sfx(t0 + 0.05, "whoosh"); sfx(t0 + 0.3, "fwip", 0.6)
    cam = Cam()
    ck(cam, t0, (-3, -50, 3), (-1, -6, 19), lens=22, fstop=16)
    ck(cam, t1, (-1, -48, 3), (1, -4, 23), lens=22, fstop=16)
    cam.handheld(1.0)


@S(24, 102, 106, "Mia has super speed: she zooms down the street toward us")
def s24(t0, t1):
    street()
    Mi = mia(t0, t1, "joy", p=(-18, -30, 0), rot=-90)
    Mi.run(t0, t1, (-20, -30, 0), (20, -30, 0), rate=8.0); set_interp(Mi.root, "location", F(t0), "LINEAR")
    streaks("st24", Mi, t0, t1, 4, 5.0)
    cam = Cam()
    ck(cam, t0, (-13, -41, 3.0), (-17, -30, 3.0), lens=22, fstop=8)
    ck(cam, t1, (15, -41, 3.0), (18.5, -30, 3.0), lens=22, fstop=8)
    cam.handheld(0.8); sfx(t0, "whoosh"); sfx(t0 + 0.5, "whoosh", 0.7)


@S(25, 106, 112, "She ran straight into the tail: Mia sprints, the tail sweeps out in front of her")
def s25(t0, t1):
    street()
    Dg = Dragon(t0, t1, "bored"); Dg.look(t0, 40, 20); Dg.mouth(t0, 0)
    for i, p in enumerate(Dg.tail):
        krot(p, t0, None, None, -10); krot(p, t0 + 0.45, None, None, -10); krot(p, t1, None, None, -21)
    Mi = mia(t0, t1, "determined", p=(24, -22, 0))
    Mi.run(t0, t1, (17, -27, 0), (11.6, -10.5, 0), rate=7.0); streaks("st25", Mi, t0, t1, 4, 4.0)
    Mi.face(t1 - 0.25, "shock")
    sfx(t0 + 0.1, "whoosh", 0.7); sfx(t1 - 0.3, "whoosh", 0.8)
    cam = Cam()
    ck(cam, t0, (9, -37, 4.5), (12, -14, 4.0), lens=20, fstop=11)
    ck(cam, t1, (11, -33, 4.0), (10, -10, 4.0), lens=22, fstop=11)
    cam.handheld(1.2)


@S(26, 112, 113, "Smack!: the tail swats her into the air")
def s26(t0, t1):
    street()
    Dg = Dragon(t0, t1, "smug" if False else "bored"); Dg.look(t0, 40, 20); Dg.mouth(t0, 0)
    for i, p in enumerate(Dg.tail):
        krot(p, t0, None, None, -21); krot(p, t0 + 0.12, None, None, -29)
    Mi = mia(t0, t1, "terror", p=(11.6, -9.5, 0), rot=140)
    Mi.pose(t0 + 0.05, loc=(11.6, -10, 0.4)); Mi.pose(t1 + 0.1, loc=(15.5, -21, 8.5), rot=20, armL=(150, 50), armR=(150, 50), legL=(50, 20), legR=(-40, 20))
    sparkle("sp26", (11.4, -10.5, 3.2), t0 + 0.04, 1.4)
    sfx(t0 + 0.02, "smack"); sfx(t0 + 0.04, "bonk", 0.7)
    cam = Cam()
    ck(cam, t0, (11, -33, 4.0), (10.5, -10, 4.4), lens=22, fstop=11)
    ck(cam, t1, (11, -35, 4.0), (12, -14, 6.0), lens=20, fstop=11)
    cam.crash(t0 + 0.02, 18, 23, 0.08); cam.handheld(2.2)


# ================================================================== IT BACKFIRES
@S(27, 113, 118, "So I wiggled my fingers: Eddie steps up, hands out")
def s27(t0, t1):
    street()
    E = ed(t0, t1, "determined", p=EP, rot=0, tickle=True)
    E.pose(t0, armL=(20, 10), armR=(20, 10)); tw = T(115)
    E.face(tw, "smug"); tickle_hands(E, tw, t1, (105, 22)); glow_squiggles("sq27", up(EP, 4.4), tw, t1, 0.8)
    sfx(tw, "tickle")
    cam = Cam(); cam.push(t0, t1, up(EP, 4.0), 7.4, 5.4, yaw=14, pitch=2, lens=26, fstop=5); cam.handheld(1.0)


@S(28, 118, 120, "Tickle, tickle: rays hit the belly, the dragon's eyes go wide")
def s28(t0, t1):
    street()
    Dg = Dragon(t0, t1, "angry"); Chest()
    Dg.look(t0, 0, 12); Dg.mouth(t0, 0); Dg.face(t0 + 0.28, "wide"); Dg.look(t0 + 0.4, 0, 2); Dg.mouth(t1, 8)
    noise(Dg.hip, "rotation_euler", 1, 0.05, 3)
    E = ed(t0, t1, "grin", look=DP, tickle=True); tickle_hands(E, t0, t1, (110, 15))
    tickle_rays("r28", E, BELLY, t0 - 0.4, t1, s=1.5, fly=0.35); glow_squiggles("sq28", (0, -13, 6), t0 - 0.2, t1, 1.8, 6)
    cam = Cam()
    ck(cam, t0, (-7, -37, 4.5), (0.3, -12, 8.6), lens=19, fstop=16)
    ck(cam, t1, (-6, -35, 4.5), (0.3, -12, 9.0), lens=19, fstop=16)
    cam.handheld(1.0); sfx(t0, "tickle")


@S(29, 120, 121, "Ha!: the dragon's huge face bursts out laughing")
def s29(t0, t1):
    street()
    Dg = Dragon(t0, t1, "happy"); Dg.laugh(t0, t1 + 0.1, rate=7, pitch=0)
    cam = Cam()
    ck(cam, t0, (2.5, -34, 13), (0, -12, 14.2), lens=26, fstop=16)
    ck(cam, t1, (2.0, -31, 13), (0, -12, 14.4), lens=26, fstop=16)
    cam.crash(t0, 21, 28, 0.1); cam.handheld(2.0); sfx(t0, "roar")


@S(30, 121, 123, "A fireball!: it flies right at Eddie, he ducks")
def s30(t0, t1):
    street()
    Dg = Dragon(t0, t1, "happy"); Dg.laugh(t0, t1, pitch=4)
    E = ed(t0, t1, "shock", p=(0.6, -28, 0), rot=180)
    E.pose(t0, rot=30); E.face(t0, "scream")
    fireball("fb30", (0, -15, 13), (-3.4, -39.5, 6.4), t0, t1 - 0.05, 1.7)
    E.act(t0, "shock"); E.pose(t0 + 0.2, hipz=0); E.pose(t0 + 0.36, loc=(0.6, -28, -0.9), torso=(0, 28, 0), armL=(165, -20), armR=(165, -20))
    sfx(t0 + 0.02, "flame"); sfx(t0 + 0.32, "whoosh")
    cam = Cam()
    ck(cam, t0, (-0.8, -40, 3.0), (0, -20, 7.6), lens=19, fstop=16)
    ck(cam, t1, (-0.8, -39, 2.6), (0, -20, 7.2), lens=19, fstop=16)
    cam.handheld(2.2)


@S(31, 123, 130, "Every time he laughs, he breathes fire: two laughs, two blasts, Eddie sprints back and forth")
def s31(t0, t1):
    street()
    Dg = Dragon(t0, t1, "happy"); Dg.laugh(t0, t1, pitch=0)
    krot(Dg.neck, t0, None, None, -24); krot(Dg.neck, T(126), None, None, -24); krot(Dg.neck, T(127), None, None, 26); krot(Dg.neck, t1, None, None, 18)
    Dg.fire(t0 + 0.12, t0 + 0.62, 15, 3.0, pitch=10); Dg.fire(T(128), t1 - 0.1, 15, 3.0, pitch=10)
    E = ed(t0, t1, "scream", p=(-5, -30, 0))
    tm = T(126)
    E.run(t0, tm, (-4, -31, 0), (4.6, -31, 0), rate=5); E.run(tm + 0.03, t1, (4.6, -31, 0), (-4, -32, 0), rate=5); E.face(t0, "scream")
    sfx(t0 + 0.08, "roar", 0.8); sfx(T(127), "roar", 0.8)
    cam = Cam()
    ck(cam, t0, (0, -50, 5), (0, -14, 9.0), lens=18, fstop=16)
    ck(cam, t1, (0, -47, 4.4), (0, -14, 9.0), lens=18, fstop=16)
    cam.handheld(1.4)


@S(32, 130, 131, "Ha!: side view, a fireball bursts from his mouth")
def s32(t0, t1):
    street()
    Dg = Dragon(t0, t1, "happy"); Dg.laugh(t0, t1, pitch=0); krot(Dg.neck, t0, None, None, -35)
    a = Dg.mouth_at(t0 + 0.05); fireball("fb32", a, (-14, -34, 5), t0 + 0.05, t1 + 0.12, 1.6)
    cam = Cam()
    ck(cam, t0, (-15, -29, 9), (-2, -13, 13), lens=20, fstop=16)
    ck(cam, t1, (-16, -30, 9), (-3, -14, 12.6), lens=20, fstop=16)
    cam.crash(t0, 17, 21, 0.1); cam.handheld(2.0); sfx(t0, "roar"); sfx(t0 + 0.05, "flame", 0.8)


@S(33, 131, 135, "There goes the bus: BOOM, the yellow bus turns to a black smoking wreck")
def s33(t0, t1):
    street()
    tb = T(132)
    b = bus("bus33", (0, -26, 0))
    fireball("fb33", (6, -14, 14), (0, -26, 3), t0, tb, 1.5)
    boom_fx("bm33", (0, -27, 2.5), tb, 1.6)
    # black wreck swaps in under the flash
    b2 = bus("wrk33", (0, -26, 0)); Mk = mat("charred", hexc("#1a1818"), 0.95)
    for o in D.objects:
        if o.name.startswith("wrk33_"):
            o.data.materials.clear(); o.data.materials.append(Mk)
            set_obj_visible(o, t0, False); set_obj_visible(o, tb + 0.08, True)
        elif o.name.startswith("bus33_"):
            set_obj_visible(o, t0, True); set_obj_visible(o, tb + 0.08, False)
    krot(b2, tb + 0.1, 0, 0); krot(b2, tb + 0.3, 0, 7); b2.location = (0, -26, -0.5)
    for k in range(3):
        smoke(f"sm33{k}", (-3 + k * 3, -27, 4.0), tb + 0.2, t1 + 0.4, 1.3, 5)
    sfx(tb, "boom"); sfx(tb + 0.03, "crash")
    cam = Cam()
    ck(cam, t0, (-6, -46, 4.5), (0, -26, 4.0), lens=18, fstop=16)
    ck(cam, t1, (-5, -44, 4.0), (0, -26, 3.6), lens=18, fstop=16)
    cam.handheld(1.8)


@S(34, 135, 136, "Ha!: a blast hits Eddie's hair, his spikes on fire")
def s34(t0, t1):
    street()
    E = ed(t0, t1, "scream", p=EP, rot=0); E.act(t0, "shock")
    Mf = mat("fire_ball", hexc("#3a0c00"), 0.9, emit=(1.0, 0.115, 0.0), estr=1.15); Mc = mat("fire_core", hexc("#4a2a00"), 0.9, emit=(1.0, 0.47, 0.0), estr=1.35)
    for i in range(10):
        a = i / 10 * math.tau
        o = cyl(f"hf{i}", 0.36, 1.5, (math.cos(a) * 0.42, math.sin(a) * 0.42 + 0.05, 1.25 + (i % 3) * 0.15), Mf if i % 3 else Mc, 10, parent=E.head, coll=E.coll, r2=0.03)
        noise(o, "rotation_euler", 1, 0.4, 3); noise(o, "scale", 2, 0.4, 3); pop(o, t0 + 0.05 + 0.01 * i)
    lt = light("hfl", "POINT", up(EP, 6.6), 500, (1, 0.5, 0.15), 1.0)
    cam = Cam(); cam.push(t0, t1, head_of(EP, 1, 0.5), 6.6, 5.6, yaw=-8, pitch=0, lens=25, fstop=6); cam.handheld(2.2)
    sfx(t0, "roar"); sfx(t0 + 0.05, "flame")


@S(35, 136, 140, "There goes my hair: bald, sooty, smoking, deadpan")
def s35(t0, t1):
    street()
    E = ed(t0, t1, "bored", p=EP, rot=0, bald=True); E.face(T(138), eyes="up", mouth="wavy")
    smoke("sm35", up(EP, 5.7), t0 - 0.4, t1, 0.8, 8, 2.6)
    sfx(t0 + 0.05, "poof", 0.8); sfx(T(139), "aww", 0.6)
    cam = Cam(); cam.push(t0, t1, head_of(EP, 1, 0.2), 6.0, 4.6, yaw=6, pitch=0, lens=26, fstop=5); cam.handheld(0.7)


@S(36, 140, 143, "Ten seconds left!: the timer flashes red 0:10")
def s36(t0, t1):
    street()
    timer("timer_010", (0, -23, 3.4))
    lt = light("tml", "POINT", (0, -27, 6), 400, (1, 0.15, 0.1), 1.0)
    E = ed(t0, t1, "terror", p=(0, -26, 0), rot=0, bald=True); E.act(t0 + 0.05, "shock")
    cam = Cam(); cam.push(t0, t1, (0, -25, 5.7), 14.0, 12.4, yaw=0, pitch=-4, lens=22, fstop=16); cam.crash(t0, 18, 22, 0.12); cam.handheld(1.8)
    sfx(t0, "alarm", 0.7, dur=0.7)


# ================================================================== THE TURN
@S(37, 143, 147, "Then I noticed something: Eddie's eyes narrow")
def s37(t0, t1):
    street()
    E = ed(t0, t1, "sus", p=EP, rot=0, bald=True); E.act(t0 + 0.15, "think")
    sparkle("sp37", head_of(EP, 1, 1.2), t1 - 0.25, 0.6); sfx(t1 - 0.25, "ding", 0.7)
    cam = Cam(); cam.push(t0, t1, head_of(EP), 5.6, 4.0, yaw=-10, pitch=2, lens=27, fstop=4); cam.handheld(0.8)


@S(38, 147, 152, "I can make anything ticklish: slow push to the locked chest between the dragon's feet")
def s38(t0, t1):
    street()
    Dg = Dragon(t0, t1, "angry"); Dg.look(t0, 0, 10); Dg.mouth(t0, 0); Chest()
    sparkle("sp38", (0, -20.6, 2.2), T(150), 0.9)
    cam = Cam()
    ck(cam, t0, (3.0, -36, 5.0), (0, -17, 5.0), lens=20, fstop=11)
    ck(cam, t1, (0.6, -27.5, 3.2), (0, -18.5, 2.2), lens=22, fstop=8)
    cam.handheld(0.8); sfx(t0, "rise", 0.6); sfx(T(150), "sparkle", 0.7)


@S(39, 152, 153, "Anything.: a big grin")
def s39(t0, t1):
    street()
    E = ed(t0, t1, "smug", p=EP, rot=0, bald=True, tickle=True); tickle_hands(E, t0, t1, (100, 30))
    cam = Cam(); cam.push(t0, t1, head_of(EP, 1, -0.2), 5.4, 4.4, yaw=8, pitch=-3, lens=27, fstop=4); cam.handheld(1.0)


@S(40, 153, 159, "So I tickled the treasure chest: rays hit the chest, the dragon looks down puzzled")
def s40(t0, t1):
    street()
    Dg = Dragon(t0, t1, "angry"); Dg.look(t0, 0, 8); Dg.mouth(t0, 0); Dg.face(t0 + 0.5, "wide"); Dg.look(t0 + 0.7, 8, 30)
    C = Chest(); krot(C.body, t0 + 0.5, None, 0)
    noise(C.body, "rotation_euler", 1, 0.08, 2)
    E = ed(t0, t1, "grin", p=(3.6, -26, 0), look=CP, tickle=True, bald=True)
    tickle_hands(E, t0, t1, (75, 12)); tickle_rays("r40", E, (0.2, -20.4, 2.0), t0, t1, s=0.9, fly=0.28)
    glow_squiggles("sq40", (0, -21, 2.4), t0 + 0.2, t1, 1.2, 6)
    sfx(t0 + 0.1, "tickle"); sfx(t0 + 0.8, "tickle", 0.7)
    cam = Cam()
    ck(cam, t0, (-6, -39, 4.0), (2.6, -17, 6.8), lens=17, fstop=16)
    ck(cam, t1, (-5, -36.5, 3.6), (2.6, -17, 6.4), lens=17, fstop=16)
    cam.handheld(1.0)


def chest_close(t0, t1, amp, d0, d1, yaw, hop, eyes_at, rate=7.0):
    street()
    C = Chest(eyes_at=eyes_at); C.giggle(t0, t1, amp, rate, hop)
    cam = Cam(); cam.push(t0, t1, (0, -19.5, 2.4), d0, d1, yaw=yaw, pitch=7, lens=23, fstop=8); cam.handheld(1.4)
    return C, cam


@S(41, 159, 160, "Heh.: the lid twitches, two happy eyes pop on")
def s41(t0, t1):
    chest_close(t0, t1, 0.35, 11.0, 10.0, -10, 0.05, t0 + 0.02); sfx(t0, "creak", 0.8); sfx(t0 + 0.03, "pop", 0.6)


@S(42, 160, 161, "Hehe.: the lid flaps")
def s42(t0, t1):
    chest_close(t0, t1, 0.6, 11.0, 10.0, 12, 0.15, t0 - 0.5); sfx(t0, "creak")


@S(43, 161, 166, "Ha ha ha: the chest hops and cackles, lid flapping like a mouth")
def s43(t0, t1):
    C, cam = chest_close(t0, t1, 1.15, 11.5, 9.5, -6, 0.7, t0 - 0.5, 8.0)
    glow_squiggles("sq43", (0, -20.5, 3), t0 - 0.1, t1, 1.8, 7)
    cam.crash(t0, 18, 23, 0.1)
    for k in range(4):
        sfx(t0 + k * 0.22, "creak", 0.7)
    sfx(t0, "kids_laugh", 0.5)


@S(44, 166, 170, "It laughed so hard: wide, the chest jumps around, the dragon stares at it")
def s44(t0, t1):
    street()
    Dg = Dragon(t0, t1, "wide"); Dg.look(t0, 0, 30); Dg.mouth(t0, 14)
    C = Chest(eyes_at=t0 - 0.5); C.giggle(t0, t1, 1.0, 8, 1.6)
    krot(Dg.neck, t0, None, None, -8); krot(Dg.neck, t0 + 0.4, None, None, 8); krot(Dg.neck, t1, None, None, -6)
    E = ed(t0, t1, "joy", p=(4.4, -25, 0), look=CP, tickle=True, bald=True); tickle_hands(E, t0, t1, (80, 12))
    tickle_rays("r44", E, (0.2, -20.2, 2.5), t0 - 0.3, t1, s=0.9, fly=0.28)
    sfx(t0 + 0.1, "thud", 0.6); sfx(t0 + 0.4, "thud", 0.6); sfx(t0 + 0.2, "creak")
    cam = Cam()
    ck(cam, t0, (4, -40, 3.6), (0.8, -16, 7.2), lens=19, fstop=16)
    ck(cam, t1, (3, -38, 3.4), (0.8, -16, 7.2), lens=19, fstop=16)
    cam.handheld(1.2)


@S(45, 170, 174, "it popped right open: gold light, the diploma shoots out")
def s45(t0, t1):
    street()
    C = Chest(eyes_at=t0 - 0.5); tp = T(171)
    C.open(t0, 8); C.open(tp, 0); C.open(tp + 0.08, 118); C.open(tp + 0.18, 100); C.open(t1, 104)
    lt = light("chl", "POINT", (0, -19, 4), 0, (1, 0.8, 0.3), 1.0)
    for t, e in ((tp, 0), (tp + 0.1, 1800), (t1, 900)):
        lt.data.energy = e; lt.data.keyframe_insert("energy", frame=F(t))
    d = diploma("dp45", (0, -19, 1.2), 1.1)
    d.keyframe_insert("location", frame=F(tp)); d.location = (0, -20.4, 6.6); d.keyframe_insert("location", frame=F(tp + 0.28)); d.location = (0, -20.6, 6.0); d.keyframe_insert("location", frame=F(t1))
    krot(d, tp, None, -30, 0); krot(d, tp + 0.28, None, 372, 0); krot(d, t1, None, 360, 0)
    for o in ("dp45_b", "dp45_c"):
        set_obj_visible(D.objects[o], t0, False); set_obj_visible(D.objects[o], tp + 0.03, True)
    sparkle("sp45", (0, -20.6, 5.0), tp + 0.1, 2.0, n=14); confetti("cf45", (0, -19.5, 6), (3, 1.5, 3), tp + 0.05, 1.0, 26, 3, 6)
    sfx(tp, "pop"); sfx(tp + 0.05, "confetti", 0.8); sfx(tp + 0.2, "sparkle")
    cam = Cam(); cam.push(t0, t1, (0, -19.5, 4.0), 12.5, 11.0, yaw=-6, pitch=3, lens=21, fstop=11); cam.crash(tp, 24, 21, 0.1); cam.handheld(1.4)


@S(46, 174, 179, "I grabbed the golden diploma: Eddie jumps and snatches it out of the air")
def s46(t0, t1):
    street()
    p = (0, -25, 0); tg = T(175) + 0.15
    E = ed(t0, t1, "determined", p=p, rot=0, bald=True)
    d = diploma("dp46", (0, -25.6, 9.6), 1.0)
    d.keyframe_insert("location", frame=F(t0)); d.location = (0, -25.7, 8.3); d.keyframe_insert("location", frame=F(tg))
    E.pose(t0, loc=p, armL=(30, 10), armR=(30, 10), torso=(0, 14, 0)); E.pose(tg, loc=up(p, 2.2), armL=(172, -8), armR=(172, -8), torso=(0, -4, 0), legL=(-20, 8), legR=(25, 8))
    E.pose(tg + 0.32, loc=p, legL=(0, 0), legR=(0, 0)); d.location = (0, -25.7, 6.4); d.keyframe_insert("location", frame=F(tg + 0.32))
    E.face(tg, "joy"); sparkle("sp46", (0, -26.2, 8.2), tg, 1.0)
    sfx(t0 + 0.05, "whoosh", 0.7); sfx(tg, "swat", 0.8); sfx(tg + 0.05, "sparkle", 0.7)
    cam = Cam()
    ck(cam, t0, (3, -38, 2.2), (0, -25, 5.6), lens=20, fstop=11); ck(cam, t1, (2, -36, 2.2), (0, -25, 4.8), lens=22, fstop=11); cam.handheld(1.0)


@S(47, 179, 181, "I passed!: diploma to the lens, confetti, Leo and Mia cheer behind")
def s47(t0, t1):
    street()
    p = (0, -27, 0)
    E = ed(t0, t1, "joy", p=p, rot=0, bald=True); E.pose(t0, armL=(82, -18), armR=(82, -18))
    d = diploma("dp47", (0, -2.35, 0.75), 1.0, parent=E.hip, coll=E.coll)
    L = leo2(t0, t1, "joy", p=(-3.0, -23.5, 0), rot=0); Mi = mia(t0, t1, "joy", p=(3.0, -23.5, 0), rot=0)
    for c in (L, Mi):
        c.act(t0, "cheer"); c.jump(t0 + 0.1, 1.2, 0.45)
    confetti("cf47", (0, -26, 6), (5, 3, 4), t0, 1.0, 45, 5, 8)
    sfx(t0, "cheer"); sfx(t0 + 0.05, "confetti", 0.7)
    cam = Cam(); cam.push(t0, t1, up(p, 3.9), 9.5, 7.8, yaw=0, pitch=2, lens=23, fstop=11); cam.handheld(1.0)


# ================================================================== BUTTON
@S(48, 181, 188, "But now the dragon follows me everywhere: Eddie walks down the street, the dragon bounces after him like a puppy")
def s48(t0, t1):
    street()
    Dg = Dragon(t0, t1, "happy", loc=(-1, -16, 0)); Dg.look(t0, 0, 20); Dg.mouth(t0, 16); Dg.wag(t0, t1, 12, 3.0); Dg.flap(t0, t1, 22, 3)
    t, k, n = t0, 0, 8
    while t < t1 + 0.1:
        u = (t - t0) / (t1 - t0)
        Dg.root.location = (-1, -16 - 7 * u, 1.6 * (k % 2)); Dg.root.keyframe_insert("location", frame=F(t))
        if k % 2 == 0 and k:
            sfx(t, "stomp", 0.5)
        t += 0.21; k += 1
    E = ed(t0, t1, "bored", p=(1.2, -31, 0), bald=True)
    E.walk(t0, t1, (1.2, -30, 0), (1.2, -36, 0), rate=2.4); E.face(T(185), "side_r")
    cam = Cam()
    ck(cam, t0, (-3.6, -46, 2.4), (0.2, -24, 7.8), lens=17, fstop=16)
    ck(cam, t1, (-3.6, -51, 2.4), (0.2, -29, 7.6), lens=17, fstop=16)
    cam.handheld(1.2); sfx(t0 + 0.1, "crickets", 0.3)


@S(49, 188, None, "Again! Again!: his giant grinning head beside Eddie, begging for more tickles")
def s49(t0, t1):
    street()
    Dg = Dragon(t0, t1, "happy", loc=(-1.4, -12, 0)); Dg.wag(t0, t1, 12, 4)
    krot(Dg.hip, t0, 38); krot(Dg.neck, t0, 12); krot(Dg.head, t0, -44)
    for a, b in ((t0, 30), (t0 + 0.18, 6), (T(189), 32), (T(189) + 0.2, 10), (t1, 26)):
        Dg.mouth(a, b)
    noise(Dg.root, "location", 2, 0.5, 5)
    E = ed(t0, t1, "bored", p=(3.0, -29.5, 0), rot=0, bald=True); E.face(T(189), "terror")
    sfx(t0, "roar", 0.7); sfx(T(189), "roar", 0.8); sfx(T(189) + 0.1, "stomp", 0.6)
    cam = Cam()
    ck(cam, t0, (0.8, -41, 4.6), (0.9, -24, 6.2), lens=21, fstop=16)
    ck(cam, t1, (1.0, -40.6, 4.4), (1.1, -24, 6.4), lens=21.5, fstop=16)
    cam.handheld(1.4)
