"""Shared helpers collected from the finished videos (runs inside Blender): from rbx.kitbag import *
fx: sparkle dust smoke splash hearts money_rain | keys: ck krot pop gone arc squash | sets: kitchen bank shop house
props: bus bag top_hat torus pigeon2 bob_head | people: people person_src ring_pts cop robber"""
import math, os, random
import bpy
from mathutils import Vector
from . import ASSETS, story, core, chars, sets, locs, fx, acting, world as W, world2 as W2
from .core import *            # noqa: F401,F403
from .core import D, F, _obj, noise, set_interp
from .story import *           # noqa: F401,F403
from .story import _live
from .sets import set_obj_visible, checker_mat, planks, tiles, wood

TEX = os.path.join(ASSETS, "tex")
TABLE = (1.0, -1.0)
RB1 = (1.3, -49.0, 0.0)
T = w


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
        flail(k, t0, t1)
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


def arc(o, t0, t1, a, b, h=6.0, spin_=(0, 0, 0), n=8):
    """World-space throw from a to b with height h."""
    a, b = Vector(a), Vector(b)
    r0 = tuple(o.rotation_euler)
    for k in range(n + 1):
        u = k / n
        o.location = tuple(a + (b - a) * u + Vector((0, 0, 4 * h * u * (1 - u))))
        o.rotation_euler = tuple(r0[i] + math.radians(spin_[i]) * u for i in range(3))
        f = F(t0 + (t1 - t0) * u)
        o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_euler", frame=f)
        set_interp(o, "location", f, "LINEAR"); set_interp(o, "rotation_euler", f, "LINEAR")


def gone(o, t):
    s = tuple(o.scale)
    o.keyframe_insert("scale", frame=F(t - 0.04))
    o.scale = (0.001,) * 3
    o.keyframe_insert("scale", frame=F(t))
    o.scale = s


def hearts(name, loc, t0, t1, n=6, s=1.0):
    M = mat("heart_red", hexc("#ff2f5a"), 0.4, emit=hexc("#ff2f5a"), estr=1.0)
    rnd = random.Random(4)
    pts = []
    for k in range(24):
        a = k / 24 * math.tau
        pts.append((0.03 * 16 * math.sin(a) ** 3, 0.03 * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a))))
    for i in range(n):
        x = rnd.uniform(-2.2, 2.2) * s
        o = poly_extrude(f"{name}{i}", pts, 0.1, (loc[0] + x, loc[1], loc[2]), M)
        ts = t0 + i * (t1 - t0) / (n + 1) * 0.7
        for tt, z, k in ((ts, 0, 0.01), (ts + 0.15, 0.4, 1.0 * s), (ts + 0.9, 3.0 * s, 0.6 * s)):
            o.location = (loc[0] + x, loc[1], loc[2] + z); o.scale = (k,) * 3
            o.keyframe_insert("location", frame=F(tt)); o.keyframe_insert("scale", frame=F(tt))


def house(name, loc=(0, 0, 0), s=1.0, col="#6fb3e0"):
    r = empty(name, loc); r.scale = (s,) * 3
    box(name + "_b", (9, 7, 6), (0, 0, 3), mat("hs_" + col, hexc(col), 0.7), 0.1, parent=r)
    poly_extrude(name + "_r", [(-5.3, 0), (5.3, 0), (0, 4.0)], 8.0, (0, 4.0, 6.0), mat("hs_roof", hexc("#a33b2f"), 0.7), parent=r)
    box(name + "_d", (1.8, 0.2, 3.6), (0, -3.55, 1.8), mat("door_brown", hexc("#6b4226"), 0.5), 0.04, parent=r)
    for sx in (-1, 1):
        box(f"{name}_w{sx}", (1.8, 0.2, 1.8), (sx * 2.9, -3.55, 3.4), mat("win_blue", hexc("#9fd3f2"), 0.1, emit=hexc("#9fd3f2"), estr=0.4), 0.04, parent=r)
        box(f"{name}_wf{sx}", (2.1, 0.12, 2.1), (sx * 2.9, -3.52, 3.4), mat("trim_w", hexc("#ffffff"), 0.5), 0.04, parent=r)
    box(name + "_c", (1.2, 1.2, 2.6), (2.8, 0, 9.2), mat("hs_brick", hexc("#8a4a3a"), 0.8), 0.04, parent=r)
    return r


def pigeon2(name, loc, s=1.6, rot=0.0):
    """Big chunky pigeon facing -Y (rot like a character). Returns (root, head pivot)."""
    root = empty(name, loc, rot=(0, 0, rot))
    root.scale = (s,) * 3
    Mg = mat("pg_grey", hexc("#9aa0ac"), 0.7)
    Md = mat("pg_dark", hexc("#5a5f6c"), 0.7)
    Mn = mat("pg_neck", hexc("#5fa58e"), 0.35, metal=0.3)
    Mo = mat("pg_orange", hexc("#e8833a"), 0.5)
    Mw = mat("pg_white", hexc("#ffffff"), 0.3)
    Mk = mat("pg_black", hexc("#111111"), 0.3)
    body = sphere(name + "_body", 0.5, (0, 0.05, 0.85), Mg, (0.85, 1.25, 0.9), parent=root, seg=20)
    sphere(name + "_chest", 0.36, (0, -0.32, 0.98), Mn, (1.05, 0.8, 1.0), parent=root, seg=16)
    box(name + "_tail", (0.5, 0.6, 0.1), (0, 0.75, 0.75), Md, 0.05, parent=root, rot=(25, 0, 0))
    for sx in (-1, 1):
        wg = sphere(f"{name}_wing{sx}", 0.5, (sx * 0.4, 0.15, 0.92), Md, (0.16, 1.0, 0.55), parent=root, seg=14)
        noise(wg, "rotation_euler", 1, 0.05, 6)
        cyl(f"{name}_leg{sx}", 0.05, 0.5, (sx * 0.16, -0.05, 0.25), Mo, 8, parent=root)
        box(f"{name}_foot{sx}", (0.22, 0.3, 0.05), (sx * 0.16, -0.15, 0.03), Mo, 0.02, parent=root)
    hp = empty(name + "_headpiv", (0, -0.4, 1.28), parent=root)
    sphere(name + "_head", 0.3, (0, -0.05, 0.1), Md, (1, 1.05, 1), parent=hp, seg=18)
    cyl(name + "_beak", 0.07, 0.24, (0, -0.4, 0.06), mat("pg_beak", hexc("#3a3a3a"), 0.5), 10, parent=hp, rot=(90, 0, 0), r2=0.01)
    for sx in (-1, 1):
        sphere(f"{name}_eye{sx}", 0.085, (sx * 0.16, -0.26, 0.16), Mo, parent=hp, seg=12)
        sphere(f"{name}_pup{sx}", 0.045, (sx * 0.17, -0.33, 0.17), Mk, parent=hp, seg=10)
    noise(hp, "rotation_euler", 2, 0.12, 10)
    return root, hp


def bob_head(hp, t0, t1, rate=3.0, amp=0.12):
    """Pigeon head bob (forward-back)."""
    t, k = t0, 0
    while t <= t1:
        hp.location = (0, -0.4 - (amp if k % 2 else 0), 1.28)
        hp.keyframe_insert("location", frame=F(t))
        t += 1.0 / (rate * 2); k += 1


def top_hat(name, parent=None, loc=(0, 0, 0), s=1.0, coll=None):
    root = empty(name, loc, parent=parent, coll=coll)
    Mk = mat("hat_black", hexc("#16161a"), 0.4)
    cyl(name + "_brim", 0.95 * s, 0.1 * s, (0, 0, 0), Mk, 24, parent=root, coll=coll)
    cyl(name + "_top", 0.62 * s, 1.3 * s, (0, 0, 0.65 * s), Mk, 24, parent=root, coll=coll)
    cyl(name + "_band", 0.64 * s, 0.22 * s, (0, 0, 0.18 * s), mat("hat_band", hexc("#c8261e"), 0.4), 24, parent=root, coll=coll)
    return root


def squash(ch, t, s, t_up):
    """Flattened under a foot at t, pops back at t_up."""
    r = ch.root
    for dt, sx, sz in ((-0.02, s, s), (0.03, s * 1.5, s * 0.14)):
        r.scale = (sx, sx, sz)
        r.keyframe_insert("scale", frame=F(t + dt))
    r.keyframe_insert("scale", frame=F(t_up))
    for dt, sx, sz in ((0.08, s * 0.85, s * 1.3), (0.18, s * 1.05, s * 0.95), (0.26, s, s)):
        r.scale = (sx, sx, sz)
        r.keyframe_insert("scale", frame=F(t_up + dt))


def splash(name, center, t, n=60, s=1.0, h=14.0):
    rnd = random.Random(7)
    Mw = mat("splash_w", hexc("#bfe6ff"), 0.1, emit=hexc("#8fd0ff"), estr=0.6)
    for i in range(n):
        a = rnd.uniform(0, math.tau)
        r = rnd.uniform(2, 9) * s
        p0 = Vector(center) + Vector((math.cos(a) * 2, math.sin(a) * 2, 1.5))
        top = Vector(center) + Vector((math.cos(a) * r * 0.6, math.sin(a) * r * 0.6, h * s * rnd.uniform(0.5, 1.0)))
        end = Vector(center) + Vector((math.cos(a) * r * 1.3, math.sin(a) * r * 1.3, 0.5))
        ob = sphere(f"{name}{i}", rnd.uniform(0.35, 0.9) * s, tuple(p0), Mw, seg=10)
        ob.scale = (0.01,) * 3
        ts = t + rnd.uniform(0, 0.06)
        ob.keyframe_insert("scale", frame=F(ts - 0.02))
        ob.keyframe_insert("location", frame=F(ts - 0.02))
        ob.scale = (1, 1, 1)
        ob.keyframe_insert("scale", frame=F(ts + 0.08))
        ob.location = tuple(top)
        ob.keyframe_insert("location", frame=F(ts + 0.45))
        ob.location = tuple(end)
        ob.keyframe_insert("location", frame=F(ts + 1.1))
        ob.scale = (0.3, 0.3, 0.3)
        ob.keyframe_insert("scale", frame=F(ts + 1.1))
        set_interp(ob, "location", F(ts - 0.02), "BEZIER", "EASE_OUT")
        set_interp(ob, "location", F(ts + 0.45), "BEZIER", "EASE_IN")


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


def cop(i, t0, t1, expr="worried", p=(0, 0, 0), rot=0.0):
    C = chars.kid(70 + i, shirt="#2a4fa0", pants="#1e2a4a", hair="cap", hair_color="#1e2a4a")
    _live(C, t0, t1, expr)
    C.pose(t0, loc=p, rot=rot)
    return C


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


def clear_desks():
    for o in list(D.objects):
        if o.name.startswith(("cd_desk", "cd_dl", "cd_seat", "cd_cback")):
            D.objects.remove(o, do_unlink=True)


def bag(name, parent=None, loc=(0, 0, 0), s=1.0):
    root = empty(name, loc, parent=parent)
    Mb = mat("bag_tan", hexc("#d8c08a"), 0.85)
    sphere(name + "_b", 1.15 * s, (0, 0, 0), Mb, (1, 0.9, 1.05), parent=root, seg=20)
    cyl(name + "_n", 0.35 * s, 0.7 * s, (0, 0, 1.2 * s), Mb, 12, parent=root)
    cyl(name + "_tie", 0.4 * s, 0.14 * s, (0, 0, 1.0 * s), mat("bag_rope", hexc("#7a4a22"), 0.8), 12, parent=root)
    card(name + "_d", 1.1 * s, 1.1 * s, (0, -1.06 * s, 0.05), img_mat("dollar", os.path.join(TEX, "dollar.png"), 0.5, alpha=True), "-Y",
         parent=root)
    card(name + "_d2", 1.1 * s, 1.1 * s, (0, 1.06 * s, 0.05), img_mat("dollar", os.path.join(TEX, "dollar.png"), 0.5, alpha=True), "+Y",
         parent=root)
    return root


def robber(t0, t1, expr="smug", loc=RB1, rot=180, carry=True):
    R = chars.Char("Robber", skin="#e9c9a8", shirt="#f2f2f2", shirt_kind="stripes", shirt_c2="#1b1b1b", pants="#1b1b1b",
                   hair="cap", hair_color="#1b1b1b", face="villain", sleeves="long")
    R.pose(t0, loc=loc, rot=rot)
    _live(R, t0, t1, expr)
    if carry:
        b = bag("bag", parent=R.shR, loc=(0.0, 0.0, -2.9), s=0.85)
        R.pose(t0, armR=(8, 18))
        R.bag = b
    return R



# ------------------------------------------------------------------ everyday cast + sets
ST = (0.0, -34.0, 0.0)            # open street in front of the school


def street(sunrot=(50, 0, 25), power=4.2):
    town_scene()
    W.sun(power, rot=sunrot)


def _at(ch, t0, p, rot, look):
    ch.pose(t0, loc=p, rot=facing(p, look) if look else rot)
    return ch


def ed(t0, t1, expr="neutral", p=ST, rot=0.0, look=None, **kw):
    return _at(eddie(t0, t1, expr, **kw), t0, p, rot, look)


def leo2(t0, t1, expr="neutral", p=(-3, -36, 0), rot=0.0, look=None):
    return _at(leo(t0, t1, expr), t0, p, rot, look)


def granny(t0, t1, expr="joy", p=ST, rot=0.0, look=None, **kw):
    a = dict(skin="#f2dcc8", shirt="#9a6ad6", pants="#6a5a8a", hair="bun", hair_color="#dcdcdc", face="girl", sleeves="long", extras=("glasses",))
    a.update(kw)
    return _at(_live(chars.Char("Granny", **a), t0, t1, expr), t0, p, rot, look)


def mom(t0, t1, expr="joy", p=ST, rot=0.0, look=None):
    return _at(_live(chars.Char("Mom", skin="#f1dfc6", shirt="#e8579a", pants="#3a3a6a", hair="bob", hair_color="#7c4426", face="girl"), t0, t1, expr), t0, p, rot, look)


def dad3(t0, t1, expr="neutral", p=ST, rot=0.0, look=None):
    return _at(_live(chars.dad(), t0, t1, expr), t0, p, rot, look)


def teach(t0, t1, expr="joy", p=(0, 11, 0), rot=0.0, look=None):
    return _at(_live(chars.Char("Teach", skin="#e8c4a0", shirt="#3fa8a0", pants="#3a3a6a", hair="bun", hair_color="#7a2f22", face="girl", sleeves="long",
                                extras=("glasses", "collar:#f4f4f4")), t0, t1, expr), t0, p, rot, look)


def mailman(t0, t1, expr="joy", p=ST, rot=0.0, look=None):
    return _at(_live(chars.Char("Mail", skin="#d9a982", shirt="#5fa0e0", pants="#27406e", hair="pilot", face="mustache", extras=("collar:#27406e",)), t0, t1, expr), t0, p, rot, look)


def big_ground(name, m, z=0.3, dip=None, half=170.0, n=90, wave=None):
    """One huge ground mesh, dense in the middle. dip=(x, y, depth, radius) adds shape key 'dip' (value 0)."""
    cx, cy = (dip[0], dip[1]) if dip else (0.0, -34.0)
    ax = [((2 * i / n - 1)) for i in range(n + 1)]
    ax = [half * (0.18 * a + 0.82 * a ** 3) for a in ax]
    verts = [(cx + x, cy + y, 0) for y in ax for x in ax]
    faces = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    me = D.meshes.new(name); me.from_pydata(verts, [], faces); me.materials.append(m)
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    ob = _obj(name, me, None, (0, 0, z), (0, 0, 0), None)
    if dip:
        ob.shape_key_add(name="Basis"); k = ob.shape_key_add(name="dip")
        for i, v in enumerate(verts):
            r2 = ((v[0] - cx) ** 2 + (v[1] - cy) ** 2) / dip[3] ** 2
            k.data[i].co = (v[0], v[1], -dip[2] * math.exp(-r2))
        ob["_"] = 1
    return ob


def dipkey(ob, t, v):
    k = ob.data.shape_keys.key_blocks["dip"]; k.value = v; k.slider_min = -1; k.keyframe_insert("value", frame=F(t))


def strip_ground():
    for o in list(D.objects):
        if o.name.startswith(("se_lawn", "se_path", "se_plaza", "tw_lawn", "tw_road")):
            D.objects.remove(o, do_unlink=True)


def grid_mat(name, base, line, step=3.0, w_=0.05, rough=0.5):
    """World-space grid lines."""
    if name in core._MATS:
        return core._MATS[name]
    m = mat(name, hexc(base), rough); nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    g = nt.nodes.new("ShaderNodeNewGeometry"); br = nt.nodes.new("ShaderNodeTexBrick")
    br.offset = 0.0; br.inputs["Scale"].default_value = 1.0
    br.inputs["Color1"].default_value = (*hexc(base), 1); br.inputs["Color2"].default_value = (*[c * 1.25 for c in hexc(base)], 1)
    br.inputs["Mortar"].default_value = (*hexc(line), 1); br.inputs["Mortar Size"].default_value = w_ * step
    br.inputs["Brick Width"].default_value = step; br.inputs["Row Height"].default_value = step
    nt.links.new(g.outputs["Position"], br.inputs["Vector"]); nt.links.new(br.outputs["Color"], b.inputs["Base Color"])
    return m


def label3d(name, body, loc, size=2.0, col="#ffe14a", rot=(90, 0, 0), parent=None):
    font = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    a = text(name, body, loc, size, mat("lbl" + col, hexc(col), 0.4, emit=hexc(col), estr=0.6), rot, 0.06 * size, font=font, parent=parent)
    b = text(name + "k", body, (0, 0, -0.05 * size), size, mat("lbl_k", (0.004, 0.004, 0.006), 1.0, spec=0.0), (0, 0, 0), 0.05 * size, font=font, parent=a)
    b.data.offset = 0.05 * size
    return a


def flail(ch, t0, t1, rate=6.0):
    """Panic with the arms OUT to the sides, so they never cover the face."""
    ch.wiggle(t0, t1, "armL", (18, 22), rate, (15, 105)); ch.wiggle(t0 + 0.5 / rate, t1, "armR", (18, 22), rate, (15, 105))
    return ch
