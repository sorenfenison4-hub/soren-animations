"""power_uni: "In this town, every kid goes to Power University, and everybody gets a superpower. Mine was tickling."
Shots keyed to script words."""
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
EP = (5.0, -30.0, 0.0)           # Eddie at the climax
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
    town_scene(banner="banner_poweru.png")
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
def ed(t0, t1, expr="neutral", p=EP, rot=None, look=None, tickle=False):
    E = eddie(t0, t1, expr)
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


# times
T_HA = T(150)
T_DOWN = T(163)


# ================================================================== HOOK
@S(1, 0, 3, "HOOK: Iron Ivan laughing with the school over his head, Eddie tickling from below, crash zoom")
def s01(t0, t1):
    street()
    Iv = ivan(t0, t1, "joy")
    holding(Iv, t0)
    school_up(t0, wob=1.5, Iv=Iv)
    big_laugh(Iv, t0, t1 + 0.5, amp=0.8)
    holding(Iv, t0)
    glow_squiggles("sq01", (0, -12, 15), t0 - 0.3, t1 + 0.3, 2.2, 6)
    E = ed(t0, t1, "grin", p=(3.0, -24, 0), look=G0, tickle=True)
    tickle_hands(E, t0, t1, (125, 15))
    tickle_rays("r01", E, (0, -10, 15), t0 - 0.5, t1, s=2.0, fly=0.5)
    sfx(0.0, "tickle")
    sfx(0.02, "boing", 0.6)
    cam = Cam()
    ck(cam, t0, (7, -44, 12), (0, -9, 25), lens=17, fstop=16)
    ck(cam, t1, (6, -42, 12.5), (0, -9, 26), lens=18, fstop=16)
    cam.crash(t0, 14, 17, 0.14)
    cam.handheld(1.6)


@S(2, 3, 9, "every kid goes to Power University: low push up to the banner, caped kids fly past")
def s02(t0, t1):
    street()
    for i, (c, z, dx) in enumerate((("#d9302a", 16, -1), ("#2f6fd0", 20, 1), ("#3fb04a", 12.5, -1))):
        H = hero_kid(i, t0, t1, c)
        y = -2 - i * 3
        p0 = (dx * -34, y, z); p1 = (dx * 34, y, z + 2)
        H.pose(t0, loc=p0, rot=90 * dx)
        H.pose(t1, loc=p1)
        set_interp(H.root, "location", F(t0), "LINEAR")
        superman(H, t0, 75)
    people(t0, t1, "cheer", [(-6, 2, 0), (-2.5, 3, 0), (3, 2.5, 0), (6.5, 3.4, 0)], look=(0, -30, 0), seed=2)
    sfx(t0 + 0.3, "whoosh", 0.8)
    sfx(t0 + 0.8, "whoosh", 0.7)
    cam = Cam()
    ck(cam, t0, (0, -26, 2.0), (0, 10, 10), lens=18, fstop=16)
    ck(cam, t1, (0, -19, 3.0), (0, 11, 18), lens=22, fstop=16)
    cam.handheld(0.8)


@S(3, 9, 14, "everybody gets a superpower: kids on the plaza, one floats, one has fire hands, one shoots lasers")
def s03(t0, t1):
    street()
    pts = [(-4.5, -2, 0), (0, -1, 0), (4.5, -2, 0)]
    A = townie(3, t0, t1, "joy"); A.pose(t0, loc=pts[0], rot=-10)
    A.pose(t0 + 0.2, loc=pts[0]); A.pose(t1, loc=up(pts[0], 3.0))
    A.act(t0 + 0.2, "cheer")
    B = townie(5, t0, t1, "grin"); B.pose(t0, loc=pts[1], rot=0)
    B.act(t0 + 0.1, "fists")
    for side, sh in (("L", B.shL), ("R", B.shR)):
        sphere(f"fire{side}", 0.55, (0, 0, -2.3), mat("fire_orb", hexc("#ff7a1a"), 0.3, emit=hexc("#ff7a1a"), estr=14), parent=sh,
               coll=B.coll, seg=12)
    lt = light("fire_l", "POINT", (0, -1.5, 3.0), 300, (1, 0.5, 0.2), 1.0); lt.parent = B.root
    C = townie(6, t0, t1, "determined"); C.pose(t0, loc=pts[2], rot=15)
    Mr = mat("laser_red", hexc("#ff2a1a"), 0.2, emit=hexc("#ff3a22"), estr=18.0)
    for sx in (-1, 1):
        piv = empty(f"las{sx}", (sx * 0.24, -0.6, 0.08), parent=C.head, coll=C.coll)
        cyl(f"las{sx}_c", 0.07, 14, (0, -7, 0), Mr, 10, rot=(90, 0, 0), parent=piv, coll=C.coll)
        piv.scale = (1, 0.01, 1); piv.keyframe_insert("scale", frame=F(t0 + 0.4))
        piv.scale = (1, 1, 1); piv.keyframe_insert("scale", frame=F(t0 + 0.5))
    sparkle("sp03", up(pts[0], 4.5), t0 + 0.25, 0.8)
    sfx(t0 + 0.2, "sparkle", 0.7)
    sfx(t0 + 0.4, "laser", 0.6)
    sfx(t0 + 0.1, "flame", 0.5)
    cam = Cam()
    cam.push(t0, t1, (0, -1.5, 3.6), 19, 16, yaw=0, pitch=6, lens=24, fstop=8, yaw1=8)
    cam.handheld(0.8)


@S(4, 14, 17, "Mine was tickling: Eddie close, wiggling fingers at the lens, squiggles")
def s04(t0, t1):
    street()
    p = ST
    E = ed(t0, t1, "grin", p=p, rot=0, tickle=True)
    tickle_hands(E, t0, t1, (100, 22))
    glow_squiggles("sq04", up(p, 4.6), t0, t1, 0.8)
    cam = Cam()
    cam.push(t0, t1, up(p, 4.2), 6.5, 4.8, yaw=-8, pitch=4, lens=28, fstop=4)
    cam.handheld(1.0)
    sfx(t0 + 0.1, "tickle", 0.8)


@S(5, 17, 24, "And it just saved the whole school: wide, Ivan laughing, school overhead, Eddie below")
def s05(t0, t1):
    street()
    Iv = ivan(t0, t1, "joy")
    holding(Iv, t0)
    school_up(t0, wob=2.0, Iv=Iv)
    big_laugh(Iv, t0, t1)
    holding(Iv, t0)
    E = ed(t0, t1, "smug", look=G0, tickle=True)
    tickle_hands(E, t0, t1, (125, 15))
    tickle_rays("r05", E, (0, -9, 14), t0, t1, s=2.0, fly=0.55)
    people(t0, t1, "lookup", ring_pts(EP, 6, 9, 6, 200, 340, seed=4), look=G0, seed=4)
    cam = Cam()
    ck(cam, t0, (-6, -52, 6), (0, -10, 24), lens=16, fstop=16)
    ck(cam, t1, (-3, -50, 3), (0, -10, 26), lens=16, fstop=16)
    cam.handheld(1.0)
    sfx(t0 + 0.3, "kids_laugh", 0.4)


# ================================================================== RULE + EXAMPLES
@S(6, 24, 33, "nobody knows how they'll get their power: Eddie shrugs on the plaza, question marks of sparkle")
def s06(t0, t1):
    street()
    p = (0, -2, 0)
    E = ed(t0, t1, "confused", p=p, rot=0)
    E.act(t0 + 0.1, "shrug")
    E.look(t0 + 0.8, 25, 0)
    E.look(t0 + 1.2, -25, 0)
    for i, (x, y) in enumerate(((-3.2, 0.5), (3.0, 0.2))):
        k = townie(11 + i, t0, t1, "confused")
        k.pose(t0, loc=(x, y, 0), rot=facing((x, y, 0), (0, -20, 0)))
        k.act(t0 + 0.2 + i * 0.1, "shrug" if i else "think")
    cam = Cam()
    cam.push(t0, t1, up(p, 3.6), 10, 8, yaw=-6, pitch=6, lens=24, fstop=6, yaw1=6)
    cam.handheld(0.8)


@S(7, 33, 37, "Leo got bitten: Leo yelps, the hamster clamped on his finger")
def s07(t0, t1):
    street()
    p = ST
    L = leo2(t0, t1, "happy", p=p, rot=0)
    tb = T(35)
    L.pose(t0, armR=(80, 10))
    hm = hamster("ham07", (0, -0.35, -2.55), parent=L.shR, coll=L.coll, s=0.9, rot=(180, 0, 0))
    L.face(tb, "scream")
    L.act(tb, "recoil")
    L.wiggle(tb, t1, "armR", (18, 12), 10, (95, 20))
    sfx(tb, "squeak")
    sfx(tb + 0.02, "chomp", 0.7)
    cam = Cam()
    cam.push(t0, t1, up(p, 3.8), 7.0, 5.0, yaw=-25, pitch=4, lens=26, fstop=4)
    cam.crash(tb, 24, 30, 0.1)
    cam.handheld(1.4)


@S(8, 37, 40, "by a glowing hamster: insert close, the green-glowing hamster chewing")
def s08(t0, t1):
    street()
    hp = (0, -34, 2.0)
    box("ham_box", (2.4, 2.0, 2.0), (0, -33.8, 1.0), mat("crate", hexc("#b08050"), 0.7), 0.08)
    hm = hamster("ham08", hp, s=1.0)
    noise(hm, "rotation_euler", 2, 0.25, 3)
    noise(hm, "location", 2, 0.03, 12)
    sparkle("sp08", (0, -34.6, 3.0), t0 + 0.15, 0.6, col="#9dff6a")
    cam = Cam()
    cam.push(t0, t1, (0, -34, 2.5), 4.2, 3.0, yaw=8, pitch=8, lens=32, fstop=3)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "sparkle", 0.6)
    sfx(t0 + 0.3, "squeak", 0.5)


@S(9, 40, 42, "Super strength!: Leo lifts a car over his head, flexing")
def s09(t0, t1):
    street()
    p = ST
    L = leo2(t0, t1, "joy", p=p, rot=0)
    L.pose(t0, armL=(176, 12), armR=(176, 12))
    cr = W.car("car09", (0, -34, 5.4), "#3f7fd9", rot=90)
    cr.keyframe_insert("location", frame=F(t0))
    cr.location = (0, -34, 6.0)
    cr.keyframe_insert("location", frame=F(t0 + 0.3))
    L.pose(t0 + 0.3, loc=up(p, 0.0))
    sparkle("sp09", (0, -34.8, 5.5), t0 + 0.05, 0.9, col="#ff8a2a")
    cam = Cam()
    ck(cam, t0, (3.0, -46, 1.6), (0, -34, 5.5), lens=19, fstop=8)
    ck(cam, t1, (2.4, -44.5, 1.5), (0, -34, 6.0), lens=20, fstop=8)
    cam.crash(t0, 16, 20, 0.12)
    cam.handheld(1.2)
    sfx(t0, "boom", 0.5)
    sfx(t0 + 0.05, "cheer", 0.5)


@S(10, 42, 46, "Mia got hit: Mia waiting by the bus door, looks up at a dark cloud")
def s10(t0, t1):
    street()
    bus("bus10", (-2, -27, 0), rot=(0, 0, 0))
    p = (1.5, -31, 0)
    Mi = mia(t0, t1, "happy", p=p, rot=0)
    Mi.pose(t0 + 0.4, head=(0, -25, 0))
    Mi.face(t0 + 0.4, "lookup")
    W.cloud("cl10", (1.5, -30, 16), 1.4)
    tb = T(44)
    bolt_strike("b10", (1.5, -30.5, 14), (1.5, -31, 5.0), tb, 0.25)
    Mi.face(tb, "shock")
    Mi.act(tb, "shock")
    sfx(tb, "bolt")
    cam = Cam()
    cam.push(t0, t1, up(p, 4.0), 11, 9, yaw=-15, pitch=8, lens=22, fstop=8, pitch1=12)
    cam.handheld(1.0)


@S(11, 46, 50, "by lightning on the bus: second bolt, Mia's hair smoking, sparks, flash")
def s11(t0, t1):
    street()
    bus("bus11", (-2, -27, 0))
    p = (1.5, -31, 0)
    Mi = mia(t0, t1, "terror", p=p, rot=0)
    Mi.pose(t0, armL=(130, 60), armR=(130, 60))
    noise(Mi.root, "location", 0, 0.06, 30)
    bolt_strike("b11", (2.5, -30.5, 18), (1.5, -31, 5.2), t0 + 0.05, 0.3, r=0.3)
    sparkle("sp11", up(p, 5.3), t0 + 0.1, 0.8, col="#fff3a0")
    Ms = mat("smoke", hexc("#6b6b6b"), 0.9)
    for i in range(4):
        o = sphere(f"smk{i}", 0.35, (1.5 + (i - 1.5) * 0.3, -31, 5.6), Ms, seg=10)
        o.keyframe_insert("location", frame=F(t0 + 0.2))
        o.location = (1.5 + (i - 1.5) * 0.6, -31, 7.5 + i * 0.3)
        o.keyframe_insert("location", frame=F(t1))
    sfx(t0 + 0.05, "bolt")
    cam = Cam()
    cam.push(t0, t1, up(p, 4.5), 6.0, 5.0, yaw=20, pitch=0, lens=26, fstop=4)
    cam.crash(t0 + 0.05, 22, 28, 0.08)
    cam.handheld(1.8)


@S(12, 50, 52, "Super speed!: Mia zooms down the street, streaks")
def s12(t0, t1):
    street()
    Mi = mia(t0, t1, "joy", p=(-20, -34, 0), rot=-90)
    Mi.run(t0, t1, (-22, -34, 0), (22, -34, 0), rate=8.0)
    set_interp(Mi.root, "location", F(t0), "LINEAR")
    streaks("st12", Mi, t0, t1, 4, 5.0)
    cam = Cam()
    ck(cam, t0, (-12, -44, 3.0), (-14, -34, 3.0), lens=24, fstop=8)
    ck(cam, t1, (10, -44, 3.0), (14, -34, 3.0), lens=24, fstop=8)
    cam.handheld(1.0)
    sfx(t0, "whoosh")


@S(13, 52, 57, "And the lunch lady fell into: cafeteria, she slips and tips over the giant pot")
def s13(t0, t1):
    cafeteria(t0, t1)
    pot = soup_pot("pot13", (0, 19, 0), 1.1)
    p = (0, 16.2, 0)
    Ll = lunch_lady(t0, t1, "happy", p=p, rot=0)
    tf = T(56)
    Ll.pose(tf - 0.1, loc=p, torso=(0, 0, 0))
    Ll.pose(tf + 0.25, loc=(0, 17.6, 2.2), torso=(0, -60, 0), armL=(170, 40), armR=(170, 40), legL=(-30, 10), legR=(-40, 10))
    Ll.face(tf, "scream")
    sfx(tf, "whoosh", 0.6)
    cam = Cam()
    cam.push(t0, t1, (0, 17.0, 3.8), 10, 8, yaw=-20, pitch=8, lens=22, fstop=6)
    cam.handheld(1.0)


@S(14, 57, 60, "the soup: SPLASH, only her legs stick out of the pot")
def s14(t0, t1):
    cafeteria(t0, t1)
    pot = soup_pot("pot14", (0, 19, 0), 1.1)
    Ll = lunch_lady(t0, t1, "scream", p=(0, 19, 4.6), rot=180)
    Ll.root.rotation_euler = (math.radians(180), 0, math.radians(180))
    Ll.root.keyframe_insert("rotation_euler", frame=F(t0))
    Ll.pose(t0, legL=(10, 15), legR=(-10, -15))
    Ll.wiggle(t0, t1, "legL", (20, 10), 7, (10, 15))
    Ll.wiggle(t0, t1, "legR", (20, 10), 8, (-10, -15))
    splash("spl14", (0, 19, 3.2), t0 + 0.02, 34, 1.1)
    sfx(t0 + 0.02, "splash")
    cam = Cam()
    cam.push(t0, t1, (0, 19, 4.0), 9, 7.5, yaw=-10, pitch=14, lens=24, fstop=6)
    cam.crash(t0 + 0.02, 20, 26, 0.1)
    cam.handheld(1.4)


@S(15, 60, 63, "Now she stretches: green-tinged lunch lady's arm stretches across the room to grab a tray")
def s15(t0, t1):
    cafeteria(t0, t1)
    soup_pot("pot15", (4.5, 19, 0), 1.1)
    p = (-3.5, 12.0, 0)
    Ll = lunch_lady(t0, t1, "grin", p=p, rot=-90)
    Ll.pose(t0, armR=(90, 0))
    stretch(Ll, t0 + 0.5, 5.0, "R", 0.35)
    sfx(t0 + 0.2, "fwip", 0.8)
    sfx(t0 + 0.5, "boing", 0.6)
    cam = Cam()
    cam.push(t0, t1, (0.5, 12, 3.8), 9, 8, yaw=-5, pitch=8, lens=20, fstop=8)
    cam.handheld(0.8)


# ================================================================== MY POWER
@S(16, 63, 64, "Me?: Eddie points at himself, close")
def s16(t0, t1):
    street()
    E = ed(t0, t1, "confused", p=ST, rot=0)
    E.act(t0, "point", 1.0, armR=(40, -60))
    cam = Cam()
    cam.push(t0, t1, head_of(ST), 4.4, 3.8, yaw=10, pitch=0, lens=30, fstop=3.5)
    cam.handheld(1.0)


@S(17, 64, 71, "A glowing feather landed on my nose: the feather drifts down and lands, cross-eyed Eddie")
def s17(t0, t1):
    street()
    E = ed(t0, t1, "confused", p=ST, rot=0)
    E.pose(t0, head=(0, -10, 0))
    tl = T(67) + 0.1
    fe = feather("fe17", parent=E.head, coll=E.coll, loc=(1.2, -0.7, 4.0), s=0.9, rot=(0, 30, 0))
    fe.keyframe_insert("location", frame=F(t0))
    fe.keyframe_insert("rotation_euler", frame=F(t0))
    fe.location = (-0.5, -0.8, 1.8)
    fe.rotation_euler = (0, math.radians(-30), 0)
    fe.keyframe_insert("location", frame=F((t0 + tl) / 2))
    fe.keyframe_insert("rotation_euler", frame=F((t0 + tl) / 2))
    fe.location = (0, -0.72, -0.05)
    fe.rotation_euler = (math.radians(70), 0, 0)
    fe.keyframe_insert("location", frame=F(tl))
    fe.keyframe_insert("rotation_euler", frame=F(tl))
    E.face(tl, eyes="down", mouth="o")
    bpy.context.scene.frame_set(F(tl))
    sparkle("sp17", tuple(E.head.matrix_world @ Vector((0, -0.8, -0.05))), tl, 0.8)
    sfx(tl, "sparkle")
    cam = Cam()
    cam.push(t0, t1, head_of(ST, 1, 0.6), 5.6, 3.4, yaw=-12, pitch=4, lens=30, fstop=3.5)
    cam.handheld(0.8)


@S(18, 71, 77, "Now I can make anything ticklish: Eddie tickles a desk, the desk wiggles and giggles")
def s18(t0, t1):
    R, ks = class_set(t0, t1, kids=0)
    p = (2.5, 9.0, 0.0)
    E = ed(t0, t1, "grin", p=p, rot=0, tickle=True)
    tg = (2.5, 7.0, 3.3)
    tickle_hands(E, t0 + 0.1, t1, (70, 10))
    tickle_rays("r18", E, tg, t0 + 0.15, t1, s=0.6, fly=0.25)
    for nm in [o.name for o in D.objects if o.name.startswith(("cd_desk00", "cd_dl00", "cd_seat00", "cd_cback00"))] + \
              [o.name for o in D.objects if o.name.startswith(("cd_desk01", "cd_dl01", "cd_seat01", "cd_cback01"))]:
        pass
    dk = D.objects.get("cd_desk02")
    if dk:
        noise(dk, "rotation_euler", 1, 0.12, 2)
        noise(dk, "location", 2, 0.12, 2)
    glow_squiggles("sq18", tg, t0 + 0.4, t1, 0.6, 5)
    sfx(t0 + 0.2, "tickle", 0.8)
    cam = Cam()
    cam.push(t0, t1, (2.5, 8.0, 3.8), 8.5, 7, yaw=-15, pitch=14, lens=22, fstop=6, yaw1=-5)
    cam.handheld(0.8)


@S(19, 77, 81, "The whole class laughed: wide, kids point and laugh, Eddie standing slumped")
def s19(t0, t1):
    R, ks = class_set(t0, t1)
    p = (-6.0, 11.0, 0)
    E = ed(t0, t1, "cry", p=p, rot=20)
    E.act(t0, "slump")
    for i, k in enumerate(ks):
        laugh(k, t0, t1, rate=4.5 + i % 3)
        k.act(t0, "point" if i % 2 else "hands_head", 0.8)
    cam = Cam()
    cam.push(t0, t1, (-1.5, 4, 3.4), 9.0, 8.0, yaw=165, pitch=16, lens=18, fstop=11, yaw1=175)
    cam.handheld(1.0)
    sfx(t0, "kids_laugh")


@S(20, 81, 86, "Leo called me Tickle Boy: Leo at the board, TICKLE BOY in chalk, smirking")
def s20(t0, t1):
    R, ks = class_set(t0, t1, kids=0)
    card("tk_board", 12.6, 5.0, (-1.5, 13.9, 7.0), img_mat("chalk_tickle", os.path.join(TEX, "chalk_tickle.png"), 0.85), "-Y")
    p = (3.5, 11.5, 0)
    p = (1.5, 11.0, 0)
    L = leo2(t0, t1, "smug", p=p, rot=-20)
    L.act(t0 + 0.1, "point_l" if False else "point", 1.0)
    lips(L, T(84), t1)
    E = ed(t0, t1, "worried", p=(-4.5, 9.5, 0), look=(3.5, 11.5, 0))
    cam = Cam()
    cam.push(t0, t1, (-0.5, 11, 5.0), 12, 10.5, yaw=0, pitch=8, lens=20, fstop=11)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "paper", 0.5)


# ================================================================== IRON IVAN
@S(21, 86, 89, "Then Iron Ivan: a giant metal foot slams down on the street, BOOM, dust")
def s21(t0, t1):
    street()
    Iv = ivan(t0, t1, "angry", p=(0, -24, 0), rot=0)
    ts = t0 + 0.25
    ivan_stomp(Iv, ts, "L", 30)
    dust("d21", (3, -26, 0), ts, 1.3, 8)
    sfx(ts, "stomp")
    sfx(ts, "boom", 0.8)
    cam = Cam()
    ck(cam, t0, (10, -44, 1.0), (3, -26, 5.0), lens=18, fstop=8)
    ck(cam, t1, (9, -42, 1.0), (3, -26, 6.5), lens=19, fstop=8)
    cam.crash(ts, 16, 20, 0.1)
    cam.handheld(2.0)


@S(22, 89, 92, "stomped into town: wide, Ivan striding past the school, kids flee")
def s22(t0, t1):
    street()
    Iv = ivan(t0, t1, "angry", p=(-16, -4, 0), rot=0)
    Iv.walk(t0, t1, (-16, -4, 0), (-2, -10, 0), rate=1.2, swing=30, arm=22)
    for k, tt in enumerate((t0 + 0.4, t0 + 1.2)):
        sfx(tt, "stomp", 0.9)
    people(t0, t1, "scared", [(6, -30, 0), (9, -33, 0), (-6, -36, 0), (3, -38, 0), (12, -36, 0)], look=(0, -60, 0), seed=5)
    cam = Cam()
    ck(cam, t0, (14, -58, 5), (-6, -8, 16), lens=16, fstop=16)
    ck(cam, t1, (12, -56, 4), (-2, -10, 17), lens=16, fstop=16)
    cam.handheld(1.2)
    sfx(t0 + 0.2, "crowd", 0.5, dur=1.2)


@S(23, 92, 94, "Solid metal: close on his shiny chest plate and rivets, a glint, CLANG as he pounds it")
def s23(t0, t1):
    street()
    Iv = ivan(t0, t1, "smug")
    tc = t0 + 0.2
    Iv.pose(t0, armR=(40, -30))
    Iv.pose(tc, armR=(80, -70))
    Iv.pose(tc + 0.15, armR=(60, -60))
    sparkle("sp23", (-1.6, -11.4, 21), tc, 2.0, col="#ffffff")
    sfx(tc, "clang")
    cam = Cam()
    ck(cam, t0, (-3, -26, 21), (0, -8, 22), lens=24, fstop=8)
    ck(cam, t1, (-2, -24, 22), (0, -8, 24), lens=26, fstop=8)
    cam.handheld(1.0)


@S(24, 94, 97, "Thirty feet tall: from Eddie's feet, tilt all the way up to Ivan's head")
def s24(t0, t1):
    street()
    Iv = ivan(t0, t1, "angry")
    Iv.pose(t0, head=(0, 20, 0))
    E = ed(t0, t1, "shock", p=(2.5, -18, 0), look=G0)
    E.pose(t0, head=(0, -40, 0))
    cam = Cam()
    ck(cam, t0, (6.5, -26, 1.2), (2.5, -18, 3.5), lens=18, fstop=11)
    ck(cam, t1, (6.5, -26, 1.2), (0.5, -9, 30), lens=16, fstop=11)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "rise", 0.6)


@S(25, 97, 100, "Leo punched him: Leo leaps with a fist at Ivan's shin")
def s25(t0, t1):
    street()
    Iv = ivan(t0, t1, "bored")
    p0, p1 = (-6, -17, 0), (-1.8, -10.2, 4.0)
    L = leo2(t0, t1, "furious", p=p0, look=(0, -8, 0))
    tp = t1 - 0.02
    L.pose(t0, loc=p0, armR=(20, 10))
    L.pose(tp, loc=p1, armR=(95, 0), armL=(-30, 10), legL=(40, 0), legR=(-20, 0))
    set_interp(L.root, "location", F(t0), "BEZIER", "EASE_IN")
    sfx(t0 + 0.1, "whoosh", 0.8)
    cam = Cam()
    ck(cam, t0, (-14, -20, 3.0), (-3, -12, 4.0), lens=22, fstop=8)
    ck(cam, t1, (-12, -18, 3.0), (-2, -11, 4.0), lens=24, fstop=8)
    cam.handheld(1.2)


@S(26, 100, 101, "Clang!: Leo's fist on the metal shin, sparks, he bounces back holding his hand")
def s26(t0, t1):
    street()
    Iv = ivan(t0, t1, "bored")
    p1, p2 = (-1.8, -10.2, 4.0), (-5, -15, 0)
    L = leo2(t0, t1, "furious", p=p1, look=(0, -8, 0))
    L.pose(t0, loc=p1, armR=(95, 0))
    L.pose(t0 + 0.1, loc=up(p1, 0.6), armR=(120, 0))
    L.pose(t1, loc=p2, armR=(60, -50), armL=(60, 50))
    L.face(t0 + 0.06, "terror")
    sparkle("sp26", (-1.5, -9.6, 4.6), t0 + 0.02, 1.0, col="#fff3a0")
    sfx(t0 + 0.02, "clang")
    cam = Cam()
    ck(cam, t0, (-12, -21, 4.0), (-2.5, -10.5, 4.6), lens=24, fstop=6)
    ck(cam, t1, (-12.5, -22, 3.8), (-3.5, -12, 4.0), lens=22, fstop=6)
    cam.crash(t0 + 0.02, 22, 30, 0.08)
    cam.handheld(2.2)


@S(27, 101, 106, "Mia ran circles around him: high wide, a purple streak loops his feet")
def s27(t0, t1):
    street()
    Iv = ivan(t0, t1, "bored")
    Iv.pose(t0, head=(0, 25, 0))
    Mi = mia(t0, t1, "determined", p=(9, -8, 0))
    n = 10
    for i in range(n + 1):
        a = i / n * math.tau * 2.2
        tt = t0 + (t1 - t0) * i / n
        p = (math.cos(a) * 9, -8 + math.sin(a) * 9, 0)
        Mi.pose(tt, loc=p, rot=math.degrees(a) + 180, legL=(40 if i % 2 else -40, 0), legR=(-40 if i % 2 else 40, 0),
                torso=(0, 15, 0), interp="LINEAR")
    streaks("st27", Mi, t0, t1, 4, 6.0)
    sfx(t0 + 0.1, "whoosh", 0.8)
    sfx(t0 + 0.6, "whoosh", 0.8)
    cam = Cam()
    ck(cam, t0, (-30, -30, 4.0), (0, -9, 5.0), lens=18, fstop=16)
    ck(cam, t1, (-29, -32, 3.5), (0, -9, 6.0), lens=18, fstop=16)
    cam.handheld(0.8)


@S(28, 106, 107, "Whoosh!: Mia whips past the lens")
def s28(t0, t1):
    street()
    Iv = ivan(t0, t1, "bored")
    Mi = mia(t0, t1, "joy", p=(-8, -20, 0), rot=-90)
    Mi.run(t0, t1, (-10, -20, 0), (10, -20, 0), rate=9.0)
    set_interp(Mi.root, "location", F(t0), "LINEAR")
    streaks("st28", Mi, t0, t1, 4, 4.0)
    cam = Cam()
    ck(cam, t0, (0, -30, 3.5), (0, -8, 12), lens=18, fstop=11)
    ck(cam, t1, (1, -29, 3.5), (0, -8, 13), lens=18, fstop=11)
    cam.handheld(1.4)
    sfx(t0, "whoosh")


@S(29, 107, 108, "Nothing.: Ivan's bored face, he yawns")
def s29(t0, t1):
    street()
    Iv = ivan(t0, t1, "bored")
    Iv.face(t0 + 0.15, "yawn")
    Iv.pose(t0 + 0.15, head=(0, -12, 0))
    cam = Cam()
    cam.push(t0, t1, head_of(G0, GS, 0.5), 22, 19, yaw=-10, pitch=-4, lens=26, fstop=8)
    cam.handheld(0.8)
    sfx(t0, "crickets", 0.6)


@S(30, 108, 114, "The lunch lady wrapped him up: her rubber arms coil round and round his legs")
def s30(t0, t1):
    street()
    Iv = ivan(t0, t1, "bored")
    p = (-7, -16, 0)
    Ll = lunch_lady(t0, t1, "determined", p=p, look=(0, -8, 0))
    tw = T(111)
    Ll.pose(t0, armL=(90, 10), armR=(90, -10))
    stretch(Ll, tw, 3.2, "both", 0.2)
    Ll.wiggle(tw, t1, "armL", (8, 8), 6, (90, 10))
    coils("coil30", (0, -8, 2.2), tw + 0.1, 4, 3.4, 1.8)
    Iv.face(tw + 0.5, "sus")
    sfx(tw, "fwip", 0.8)
    sfx(tw + 0.2, "rope", 0.7)
    cam = Cam()
    ck(cam, t0, (-14, -30, 5), (-2, -10, 4.5), lens=20, fstop=8)
    ck(cam, t1, (-12, -28, 5), (-2, -10, 5.0), lens=21, fstop=8)
    cam.handheld(1.0)


@S(31, 114, 115, "Snap!: the coils burst, the lunch lady flies backward")
def s31(t0, t1):
    street()
    Iv = ivan(t0, t1, "angry")
    Iv.pose(t0, legL=(0, 12), legR=(0, -12))
    p = (-7, -16, 0)
    Ll = lunch_lady(t0, t1, "terror", p=p, look=(0, -8, 0))
    ts = t0 + 0.06
    coils("coil31", (0, -8, 2.2), t0 - 0.5, 4, 3.4, 1.8, t_snap=ts)
    Ll.pose(ts, loc=p, armL=(90, 10), armR=(90, -10))
    Ll.pose(t1, loc=(-12, -22, 3.0), armL=(160, 60), armR=(160, 60), legL=(40, 20), legR=(-40, -20))
    for sh in (Ll.shL, Ll.shR):
        sh.scale = (1, 1, 3.2)
        sh.keyframe_insert("scale", frame=F(ts))
        sh.scale = (1, 1, 1)
        sh.keyframe_insert("scale", frame=F(ts + 0.12))
    sfx(ts, "snap")
    cam = Cam()
    ck(cam, t0, (-14, -30, 5), (-4, -12, 4.5), lens=20, fstop=8)
    ck(cam, t1, (-15, -31, 5), (-6, -15, 4.5), lens=20, fstop=8)
    cam.crash(ts, 18, 24, 0.08)
    cam.handheld(2.0)


@S(32, 115, 119, "Then he grabbed the school: Ivan turns and grips the school roof")
def s32(t0, t1):
    street()
    Iv = ivan(t0, t1, "angry", p=(0, 0, 0), rot=180)
    school_rig()
    Iv.pose(t0, armL=(40, 10), armR=(40, 10), torso=(0, 0, 0))
    Iv.pose(t1 - 0.1, armL=(110, 25), armR=(110, 25), torso=(0, 15, 0))
    cam = Cam()
    ck(cam, t0, (-30, -22, 10), (0, 8, 16), lens=18, fstop=16)
    ck(cam, t1, (-28, -20, 12), (0, 8, 18), lens=18, fstop=16)
    cam.handheld(1.0)
    sfx(t1 - 0.1, "clang", 0.6)


@S(33, 119, 126, "and lifted it over his head: low wide, the school tears off the ground and rises above him")
def s33(t0, t1):
    street()
    Iv = ivan(t0, t1, "grin")
    rig = school_rig()
    tl = T(121)
    rig_key(rig, tl - 0.05, SCH)
    rig_key(rig, (tl + t1) / 2, (0, 4, 44), (6, 0, 0))
    rig_key(rig, t1 - 0.1, SCH_UP)
    Iv.pose(tl - 0.05, armL=(100, 20), armR=(100, 20))
    holding(Iv, t1 - 0.1)
    dust("d33", (0, 18, 0), tl, 3.0, 10)
    people(t0, t1, "lookup", ring_pts((0, -40, 0), 4, 8, 7, 200, 340, seed=6), look=G0, seed=6)
    cam = Cam()
    ck(cam, t0, (-10, -62, 3), (0, -6, 20), lens=16, fstop=16)
    ck(cam, t1, (-8, -60, 2), (0, -6, 30), lens=15, fstop=16)
    cam.handheld(1.6)
    sfx(tl, "rise", 0.8)
    sfx(tl + 0.05, "boom", 0.7)
    sfx(tl + 0.2, "crowd", 0.6, dur=1.2)


# ================================================================== THE TURN
@S(34, 126, 130, "Then I noticed something: Eddie close, eyes narrow, a sparkle")
def s34(t0, t1):
    street()
    E = ed(t0, t1, "sus", look=G0)
    E.act(t0 + 0.2, "think")
    sparkle("sp34", head_of(EP, 1, 1.4), t1 - 0.3, 0.6)
    cam = Cam()
    cam.push(t0, t1, head_of(EP), 5.0, 3.6, yaw=200, pitch=2, lens=30, fstop=3.5)
    cam.handheld(0.8)
    sfx(t1 - 0.3, "ding", 0.7)


@S(35, 130, 134, "Iron Ivan never smiled: Ivan's metal face close, a hard frown under the school")
def s35(t0, t1):
    street()
    Iv = ivan(t0, t1, "angry")
    Iv.face(t0, eyes="half", mouth="frown")
    holding(Iv, t0)
    school_up(t0, 0.5, Iv=Iv)
    cam = Cam()
    cam.push(t0, t1, head_of(G0, GS, 0.6), 24, 20, yaw=12, pitch=-10, lens=26, fstop=8)
    cam.handheld(0.8)


@S(36, 134, 136, "Not once: different angle, his frown, a crow flies past, nothing")
def s36(t0, t1):
    street()
    Iv = ivan(t0, t1, "angry")
    Iv.face(t0, eyes="half", mouth="frown")
    holding(Iv, t0)
    school_up(t0, 0.5, Iv=Iv)
    cam = Cam()
    cam.push(t0, t1, head_of(G0, GS, 0.6), 20, 18, yaw=-25, pitch=-6, lens=28, fstop=8)
    cam.handheld(0.8)


@S(37, 136, 141, "Nobody had ever tickled him: Eddie looks down at his fingers, slow grin")
def s37(t0, t1):
    street()
    E = ed(t0, t1, "confused", look=G0, tickle=True)
    E.pose(t0, armL=(60, 20), armR=(60, 20), head=(0, 20, 0))
    E.face(t0 + 0.8, "smug")
    E.pose(t0 + 0.8, head=(0, -10, 0))
    cam = Cam()
    cam.push(t0, t1, head_of(EP, 1, -0.6), 5.0, 3.8, yaw=190, pitch=6, lens=30, fstop=3.5)
    cam.handheld(0.8)


@S(38, 141, 146, "So I wiggled my fingers: low hero angle under Eddie, fingers wiggle, rays shoot up at Ivan")
def s38(t0, t1):
    street()
    Iv = ivan(t0, t1, "angry")
    holding(Iv, t0)
    school_up(t0, 0.5, Iv=Iv)
    E = ed(t0, t1, "determined", look=G0, tickle=True)
    tw = T(143)
    tickle_hands(E, tw, t1, (125, 15))
    tickle_rays("r38", E, (0, -9, 14), tw + 0.1, t1, s=2.0, fly=0.6)
    sfx(tw, "tickle")
    cam = Cam()
    ck(cam, t0, (13, -33, 1.2), (1.5, -16, 13), lens=17, fstop=11)
    ck(cam, t1, (12.5, -32.5, 1.0), (1, -14, 15), lens=16, fstop=11)
    cam.handheld(1.0)


@S(39, 146, 148, "Tickle, tickle: the rays hit Ivan's metal belly, squiggles, he twitches")
def s39(t0, t1):
    street()
    Iv = ivan(t0, t1, "angry")
    holding(Iv, t0)
    school_up(t0, 0.7, Iv=Iv)
    E = ed(t0, t1, "grin", look=G0, tickle=True)
    tickle_hands(E, t0, t1, (125, 15))
    tickle_rays("r39", E, (0, -10, 14), t0 - 0.5, t1, s=2.0, fly=0.6)
    glow_squiggles("sq39", (0, -12, 15), t0, t1, 2.0, 6)
    noise(Iv.hip, "rotation_euler", 2, 0.06, 20)
    cam = Cam()
    cam.push(t0, t1, (0, -8, 15), 22, 19, yaw=5, pitch=4, lens=24, fstop=8)
    cam.handheld(1.0)
    sfx(t0, "tickle")


@S(40, 148, 149, "Heh.: Ivan's mouth twitches into a smirk, close")
def s40(t0, t1):
    street()
    Iv = ivan(t0, t1, "smug")
    holding(Iv, t0)
    school_up(t0, 0.6, Iv=Iv)
    glow_squiggles("sq40", (0, -12, 15), t0, t1, 2.0, 3)
    cam = Cam()
    cam.push(t0, t1, head_of(G0, GS, 0.4), 16, 13, yaw=-8, pitch=-6, lens=30, fstop=8)
    cam.handheld(1.0)


@S(41, 149, 150, "Hehe.: grin, shoulders shake, the school wobbles")
def s41(t0, t1):
    street()
    Iv = ivan(t0, t1, "grin")
    holding(Iv, t0)
    school_up(t0, 1.2, Iv=Iv)
    noise(Iv.hip, "rotation_euler", 1, 0.05, 20)
    cam = Cam()
    cam.push(t0, t1, head_of(G0, GS, 0.4), 18, 15, yaw=12, pitch=-6, lens=28, fstop=8)
    cam.handheld(1.2)


@S(42, 150, 155, "Ha ha ha ha ha!: Ivan bursts out laughing, school wobbling wildly overhead, wide")
def s42(t0, t1):
    street()
    Iv = ivan(t0, t1, "joy")
    holding(Iv, t0)
    school_up(t0, 3.0, Iv=Iv)
    big_laugh(Iv, t0, t1, rate=6.5, amp=1.6)
    holding(Iv, t0)
    E = ed(t0, t1, "joy", look=G0, tickle=True)
    tickle_hands(E, t0, t1, (125, 15))
    tickle_rays("r42", E, (0, -9, 14), t0, t1, s=2.0, fly=0.6, every=0.1)
    cam = Cam()
    ck(cam, t0, (-12, -50, 3), (0, -9, 22), lens=16, fstop=16)
    ck(cam, t1, (-14, -52, 4), (0, -9, 24), lens=15, fstop=16)
    cam.crash(t0, 13, 16, 0.12)
    cam.handheld(2.0)
    sfx(t0, "boing", 0.6)
    sfx(t0 + 0.2, "kids_laugh", 0.4)


# ================================================================== PAYOFF
@S(43, 155, 164, "He laughed so hard he put the school down: the school lands back in place, dust, the crowd cheers")
def s43(t0, t1):
    street()
    Iv = ivan(t0, t1, "joy")
    rig = school_rig()
    rig_key(rig, t0, SCH_UP)
    rig_key(rig, (t0 + T_DOWN) / 2, (0, 6, 40), (-4, 0, 0))
    rig_key(rig, T_DOWN, SCH)
    holding(Iv, t0)
    Iv.pose(T_DOWN, armL=(100, 20), armR=(100, 20))
    big_laugh(Iv, t0, t1, rate=6.0, amp=1.3)
    Iv.pose(t0, armL=(176, 14), armR=(176, 14))
    Iv.pose(T_DOWN, armL=(100, 20), armR=(100, 20))
    dust("d43", (0, 14, 0), T_DOWN, 3.0, 10)
    people(t0, t1, "cheer", ring_pts((0, -40, 0), 4, 8, 7, 200, 340, seed=7), look=G0, seed=7)
    cam = Cam()
    ck(cam, t0, (14, -60, 4), (0, -2, 24), lens=16, fstop=16)
    ck(cam, t1, (12, -58, 3), (0, 4, 14), lens=16, fstop=16)
    cam.handheld(1.2)
    sfx(T_DOWN, "boom", 0.8)
    sfx(T_DOWN + 0.05, "thud")
    sfx(T_DOWN + 0.2, "cheer", 0.7)


@S(44, 164, 174, "Then he rolled on the ground and couldn't get up: Ivan on his side, rolling, legs kicking, laughing")
def s44(t0, t1):
    street()
    p = (-14, -10, 2.0 * GS * 0.5)
    Iv = ivan(t0, t1, "joy", p=(-19, -12, 3.0), rot=0)
    Iv.root.rotation_euler = (0, math.radians(88), 0)
    Iv.root.keyframe_insert("rotation_euler", frame=F(t0))
    t, k = t0, 0
    while t < t1:
        Iv.root.rotation_euler = (math.radians(14 if k % 2 else -14), math.radians(88), 0)
        Iv.root.keyframe_insert("rotation_euler", frame=F(t))
        t += 0.32; k += 1
    big_laugh(Iv, t0, t1, rate=6.0, amp=1.2)
    Iv.pose(t0, armL=(40, 40), armR=(40, 40))
    Iv.wiggle(t0, t1, "legL", (35, 10), 5, (20, 0))
    Iv.wiggle(t0, t1, "legR", (35, 10), 5.5, (-20, 0))
    E = ed(t0, t1, "smug", p=(14, -30, 0), look=(0, -12, 0))
    E.act(t0 + 0.3, "cross")
    cam = Cam()
    ck(cam, t0, (0, -52, 7), (-1, -12, 5), lens=16, fstop=16)
    ck(cam, t1, (-2, -48, 6), (-1, -12, 5), lens=17, fstop=16)
    cam.handheld(1.0)
    sfx(t0 + 0.1, "thud", 0.8)
    sfx(t0 + 0.4, "rimshot", 0.5)


# ================================================================== BUTTON
@S(45, 174, 180, "Leo still calls me Tickle Boy: Leo smirks and says it to Eddie's face")
def s45(t0, t1):
    street()
    pe, pl = (1.2, -34, 0), (-1.2, -34, 0)
    E = ed(t0, t1, "bored", p=pe, look=pl)
    L = leo2(t0, t1, "smug", p=pl, look=pe)
    lips(L, T(178), t1)
    L.act(T(178), "point", 0.8)
    cam = Cam()
    cam.push(t0, t1, (0, -34, 4.4), 8.0, 6.5, yaw=-20, pitch=4, lens=26, fstop=5)
    cam.handheld(0.8)


@S(46, 180, None, "Tickle, tickle.: Eddie wiggles his fingers, Leo collapses laughing on the street")
def s46(t0, t1):
    street()
    pe, pl = (1.2, -34, 0), (-1.2, -34, 0)
    E = ed(t0, t1, "grin", p=pe, look=pl, tickle=True)
    tickle_hands(E, t0, t1, (85, 15))
    L = leo2(t0, t1, "joy", p=pl, look=pe)
    tickle_rays("r46", E, up(pl, 3.0), t0, t1, s=0.6, fly=0.25)
    laugh(L, t0 + 0.2, t1 + 0.5, rate=7, flail=True)
    L.pose(t0 + 0.2, loc=pl)
    L.pose(t0 + 0.6, loc=up(pl, -0.6), torso=(0, 30, 10))
    sfx(t0, "tickle")
    sfx(t0 + 0.2, "kids_laugh", 0.6)
    cam = Cam()
    cam.push(t0, t1, (0, -34, 3.8), 8.0, 6.0, yaw=15, pitch=6, lens=24, fstop=5)
    cam.handheld(1.0)
