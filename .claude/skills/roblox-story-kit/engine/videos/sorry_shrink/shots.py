"""sorry_shrink: "In this town, every time you say sorry, you shrink to half your size." Shots keyed to script words."""
from shotkit import *
from rbx import story
from rbx.story import *
import math, os, random
from mathutils import Vector, Matrix
from rbx.sets import wood, planks, set_obj_visible
from rbx.core import noise
from rbx.story import _live

V = Video(__file__)
story.bind(V)
TEX = os.path.join(rbx.ASSETS, "tex")
T = w

# ------------------------------------------------------------------ layout (W.town: school y 12..26, open street x -40..40, y -55..10)
EP = (0.0, -32.0, 0.0)          # tiny Eddie in the street (climax + hook)
PIG = (1.15, -31.4, 0.0)        # the pigeon beside him
BAK = (-14.0, -20.0)            # bakery front (faces -Y)
BUSP = (12.0, -22.0, 0.0)       # the bus Stan kicks over
MAYP = (6.0, -27.0, 0.0)
SS = 1.6                        # Stan's starting scale
ES1 = 0.25                      # Eddie after two sorries
ES2 = 0.125                     # Eddie after the last one


def head_of(p, s=1.0, dz=0.0):
    return (p[0], p[1], p[2] + FH * s + dz)


def ck(cam, t, loc, tgt, lens=24, fstop=8, ease=None):
    cam.key(t, loc, tgt, lens=lens, focus=tgt, fstop=fstop, ease=ease)


def scale_at(ch, s):
    ch.root.scale = (s,) * 3
    ch.root.keyframe_insert("scale", frame=1)


# ------------------------------------------------------------------ the shrink
def zip_fx(name, loc, t, s=1.0):
    """Sparkles that fly IN to the character (the opposite of a burst) + a ring that closes."""
    rnd = random.Random(hash(name) % 997)
    Ms = mat("zip_spark", hexc("#fff0a0"), 0.3, emit=hexc("#ffe27a"), estr=9.0)
    Mr = mat("zip_ring", hexc("#ffffff"), 0.3, emit=hexc("#cfe9ff"), estr=5.0)
    c = Vector(loc)
    for i in range(10):
        a = i / 10 * math.tau + rnd.uniform(-0.2, 0.2)
        p0 = c + Vector((math.cos(a) * 2.6, rnd.uniform(-0.6, 0.6), math.sin(a) * 2.6)) * s
        st = sphere(f"{name}_z{i}", 0.13 * s, tuple(p0), Ms, seg=8)
        st.scale = (0.01,) * 3
        st.keyframe_insert("scale", frame=F(t - 0.06))
        st.keyframe_insert("location", frame=F(t - 0.06))
        st.scale = (1.3,) * 3
        st.keyframe_insert("scale", frame=F(t - 0.01))
        st.location = tuple(c)
        st.scale = (0.01,) * 3
        st.keyframe_insert("location", frame=F(t + 0.24))
        st.keyframe_insert("scale", frame=F(t + 0.24))
    rg = D.objects.new(name + "_ring", None)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.05, location=tuple(c), rotation=(math.radians(90), 0, 0))
    ring = bpy.context.active_object
    ring.name = name + "_ringm"
    ring.data.materials.append(Mr)
    ring.scale = (0.01,) * 3
    ring.keyframe_insert("scale", frame=F(t - 0.04))
    ring.scale = (2.6 * s,) * 3
    ring.keyframe_insert("scale", frame=F(t - 0.01))
    ring.scale = (0.01,) * 3
    ring.keyframe_insert("scale", frame=F(t + 0.22))


def shrink(ch, t, s0, s1, fx=True, snd=True, gain=0.0):
    """Zip! root scale s0 -> s1 with a squash and an overshoot (feet stay on the ground)."""
    r = ch.root
    for dt, sx, sz in ((-0.04, s0, s0), (0.03, s0 * 1.12, s0 * 0.88), (0.12, s1 * 0.85, s1 * 0.8),
                       (0.2, s1 * 0.95, s1 * 1.15), (0.3, s1, s1)):
        r.scale = (sx, sx, sz)
        r.keyframe_insert("scale", frame=F(t + dt))
    if fx:
        p = r.location
        bpy.context.scene.frame_set(F(t))
        p = ch.root.matrix_world.translation
        zip_fx(ch.name + f"_zf{int(t * 100)}", (p.x, p.y, p.z + FH * s0 * 0.55), t, max(s0, 0.18))
    if snd:
        sfx(t, "zip", gain)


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


# ------------------------------------------------------------------ props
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


def shop(name, x, y, w=14, h=10, color="#f2c14e", sign=None):
    """A building whose front faces -Y at y."""
    box(name, (w, 10, h), (x, y + 5, h / 2), mat(name + "_wall", hexc(color), 0.7), 0.1)
    box(name + "_roof", (w + 1, 11, 1.0), (x, y + 5, h + 0.5), mat("roof_dark", hexc("#6a3b2f"), 0.7), 0.1)
    box(name + "_door", (2.6, 0.3, 5.0), (x, y - 0.05, 2.5), mat("door_brown", hexc("#6b4226"), 0.5), 0.05)
    box(name + "_step", (4, 1.6, 0.3), (x, y - 0.8, 0.15), mat("step_grey", hexc("#bdbab2"), 0.8), 0.03)
    for sx in (-1, 1):
        box(name + f"_win{sx}", (3.2, 0.2, 2.8), (x + sx * w * 0.3, y - 0.05, 4.0),
            mat("win_blue", hexc("#9fd3f2"), 0.1, emit=hexc("#9fd3f2"), estr=0.4), 0.05)
    if sign:
        card(name + "_sign", w * 0.75, w * 0.75 * 0.286, (x, y - 0.25, h - 1.7), img_mat(sign, os.path.join(TEX, sign + ".png"), 0.5), "-Y")


def bakery():
    shop("bakery", BAK[0], BAK[1], 14, 10, "#f6d7b0", "bakery_sign")
    Mb = mat("bread", hexc("#d99a4e"), 0.7)
    for k in range(4):
        sphere(f"bk_loaf{k}", 0.55, (BAK[0] - 5.4 + k * 1.0, BAK[1] - 0.4, 3.0), Mb, (1.4, 0.8, 0.8), seg=12)


def dollhouse(name, loc, rot=0.0):
    """Pink dollhouse (front faces -Y), about 4.6 tall: a door for a half-size person."""
    root = empty(name, loc, rot=(0, 0, rot))
    Mp = mat("dh_pink", hexc("#f59bc4"), 0.6)
    Mr = mat("dh_roof", hexc("#b8457a"), 0.6)
    Mw = mat("dh_white", hexc("#fff8f0"), 0.5)
    box(name + "_body", (5.0, 4.0, 3.4), (0, 0, 1.7), Mp, 0.08, parent=root)
    for sx in (-1, 1):
        box(f"{name}_roof{sx}", (3.2, 4.4, 0.25), (sx * 1.25, 0, 4.15), Mr, 0.05, parent=root, rot=(0, sx * 32, 0))
    box(name + "_door", (1.2, 0.12, 2.4), (0, -2.02, 1.2), mat("dh_door", hexc("#7a3a5a"), 0.5), 0.04, parent=root)
    for sx in (-1, 1):
        box(f"{name}_win{sx}", (0.9, 0.12, 0.9), (sx * 1.6, -2.02, 2.2), mat("win_blue", hexc("#9fd3f2"), 0.1, emit=hexc("#9fd3f2"), estr=0.4), 0.03, parent=root)
        box(f"{name}_sh{sx}", (0.2, 0.14, 1.0), (sx * 1.6 + 0.6, -2.03, 2.2), Mw, 0.02, parent=root)
    box(name + "_porch", (2.6, 1.0, 0.18), (0, -2.5, 0.09), Mw, 0.03, parent=root)
    for k in range(5):
        box(f"{name}_fence{k}", (0.12, 0.12, 0.7), (-2.4 + k * 0.35, -2.6, 0.35), Mw, 0.02, parent=root)
        box(f"{name}_fenceR{k}", (0.12, 0.12, 0.7), (1.0 + k * 0.35, -2.6, 0.35), Mw, 0.02, parent=root)
    return root


def bumper_car(name, loc, rot=0.0, col="#e8453a"):
    root = empty(name, loc, rot=(0, 0, rot))
    box(name + "_body", (2.6, 3.4, 1.0), (0, 0, 0.8), mat("bc_" + col, hexc(col), 0.35), 0.4, parent=root)
    box(name + "_bump", (3.0, 3.8, 0.5), (0, 0, 0.35), mat("bc_rubber", hexc("#222226"), 0.6), 0.25, parent=root)
    box(name + "_seat", (1.6, 1.0, 1.2), (0, 0.8, 1.5), mat("bc_seat", hexc("#2a2a30"), 0.6), 0.2, parent=root)
    cyl(name + "_pole", 0.07, 5.0, (0, 1.4, 3.3), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 10, parent=root)
    cyl(name + "_wheel", 0.5, 0.25, (0, -0.6, 1.6), mat("bc_rubber", hexc("#222226"), 0.6), 16, parent=root, rot=(60, 0, 0))
    return root


def top_hat(name, parent=None, loc=(0, 0, 0), s=1.0, coll=None):
    root = empty(name, loc, parent=parent, coll=coll)
    Mk = mat("hat_black", hexc("#16161a"), 0.4)
    cyl(name + "_brim", 0.95 * s, 0.1 * s, (0, 0, 0), Mk, 24, parent=root, coll=coll)
    cyl(name + "_top", 0.62 * s, 1.3 * s, (0, 0, 0.65 * s), Mk, 24, parent=root, coll=coll)
    cyl(name + "_band", 0.64 * s, 0.22 * s, (0, 0, 0.18 * s), mat("hat_band", hexc("#c8261e"), 0.4), 24, parent=root, coll=coll)
    return root


def soup_bowl(name, parent, coll=None, loc=(0, -0.3, -2.3)):
    root = empty(name, loc, parent=parent, coll=coll)
    cyl(name + "_bowl", 0.55, 0.4, (0, 0, 0), mat("bowl_white", hexc("#f6f6f2"), 0.3), 20, parent=root, coll=coll, r2=0.35)
    cyl(name + "_soup", 0.5, 0.05, (0, 0, 0.2), mat("soup", hexc("#e8892a"), 0.25), 20, parent=root, coll=coll)
    return root


def cafe(x=9.0, y=-29.0):
    box("cafe_table", (0.2, 0.2, 2.9), (x, y, 1.45), mat("desk_leg", hexc("#3a3a3a"), 0.4, metal=0.6), 0)
    cyl("cafe_top", 1.6, 0.18, (x, y, 2.95), mat("cafe_top", hexc("#f4f1ea"), 0.4), 28)
    box("cafe_chair", (1.8, 1.8, 0.2), (x - 1.6, y + 1.5, 2.0), mat("chair_red", hexc("#d9453a"), 0.5), 0.05)
    box("cafe_chairb", (1.8, 0.2, 2.0), (x - 1.6, y + 2.4, 3.0), mat("chair_red", hexc("#d9453a"), 0.5), 0.05)
    shop("cafe", x + 2.0, y + 7.0, 14, 10, "#cfe8c8", "cafe_sign")


# ------------------------------------------------------------------ cast
def town_set():
    town_scene()
    W.sun(4.0, rot=(50, 0, 25))


def street():
    town_set()
    bakery()


def ed(t0, t1, expr="neutral", p=EP, rot=0.0, s=ES1):
    E = eddie(t0, t1, expr)
    scale_at(E, s)
    E.pose(t0, loc=p, rot=rot)
    return E


def stan(t0, t1, expr="smug", p=(0, -24, 0), rot=0.0, s=SS):
    St = chars.Char("Stan", skin="#e7c3a0", shirt="#c8261e", pants="#24242c", hair="buzz", hair_color="#2a1a10",
                    face="villain", sleeves="short", scale=s)
    _live(St, t0, t1, expr, 0.5)
    St.pose(t0, loc=p, rot=rot)
    box("Stan_skull", (2.1, 0.06, 0.5), (0, -0.53, 1.0), mat("skull_white", hexc("#f4f4f4"), 0.5), 0.04, parent=St.hip, coll=St.coll)
    return St


def granny(t0, t1, expr="smug", p=(0, -30, 0), rot=0.0, s=1.0):
    G = chars.Char("Granny", skin="#f2dcc8", shirt="#9a6ad6", pants="#6a5a8a", hair="bun", hair_color="#dcdcdc",
                   face="girl", sleeves="long", extras=("glasses",), scale=s)
    _live(G, t0, t1, expr)
    G.pose(t0, loc=p, rot=rot)
    return G


def waiter(t0, t1, expr="smug", p=(0, 0, 0), rot=0.0):
    Wt = chars.Char("Waiter", skin="#d9b08c", shirt="#f4f4f4", pants="#16161a", hair="slick", hair_color="#1a1410",
                    face="mustache", sleeves="long", extras=("collar:#16161a",))
    _live(Wt, t0, t1, expr)
    Wt.pose(t0, loc=p, rot=rot)
    return Wt


def mayor_b(t0, t1, expr="joy", p=MAYP, rot=0.0, hat=True):
    M = chars.Char("Mayor", skin="#efd9c0", shirt="#22232a", pants="#22232a", hair="bald", face="mustache",
                   sleeves="long", extras=("collar:#f4f4f4",))
    box("Mayor_sash", (0.3, 0.05, 2.3), (0.35, -0.55, 1.05), mat("sash_gold", hexc("#e2b23a"), 0.35, 0.4), 0.02,
        parent=M.hip, coll=M.coll, rot=(0, 30, 0))
    _live(M, t0, t1, expr)
    M.pose(t0, loc=p, rot=rot)
    M.hat = top_hat("Mayor_hat", M.head, (0, 0, 1.25), 1.0, M.coll) if hat else None
    return M


def cat_at(name, loc, rot=0.0, scale=0.6):
    return W2.cat(name, loc, rot=rot, scale=scale)


def stomp(St, t, s, target, rot=0.0, lift=0.4, step=1.4, leg="legR"):
    """St's foot comes down on target (world xy) at t. The foot hovers over it from t - lift."""
    side = -1 if leg == "legR" else 1
    a = math.radians(rot)
    off = Vector((side * 0.5 * s, 0, 0))
    off = Vector((off.x * math.cos(a) - off.y * math.sin(a), off.x * math.sin(a) + off.y * math.cos(a), 0))
    fwd = Vector((math.sin(a), -math.cos(a), 0))          # facing direction
    land = Vector((target[0], target[1], 0)) - off
    back = land - fwd * step * s
    kw = {leg: (70, 0)}
    St.pose(t - lift, loc=tuple(back), **kw)
    other = "legL" if leg == "legR" else "legR"
    St.pose(t - lift, **{other: (-10, 0)})
    kw = {leg: (0, 0)}
    St.pose(t, loc=tuple(land), interp="LINEAR", **kw)
    St.pose(t, **{other: (0, 0)})
    St.pose(t, torso=(0, 6, 0))
    St.pose(t + 0.15, torso=(0, 0, 0))
    return tuple(land)


def people_src(name, i, t0, t1, mode):
    src = D.collections.new(name)
    k = chars.kid(i, coll=src)
    k.pose(t0, loc=(0, 0, 0), rot=0)
    k.blink(t0, t1)
    if mode == "smug":
        k.face(t0, "smug")
        k.act(t0, "cross")
        k.shake(t0 + 0.3 + (i % 3) * 0.1, 2, 12)
    elif mode == "cheer":
        k.face(t0, "joy")
        k.act(t0, "cheer")
        k.jump(t0 + (i % 3) * 0.1, 1.2, 0.45)
        k.jump(t0 + 0.6 + (i % 3) * 0.1, 1.2, 0.45)
    elif mode == "scared":
        k.face(t0, "scream")
        k.panic(t0, t1)
    elif mode == "laugh":
        laugh(k, t0, t1, rate=5.0 + (i % 3) * 0.4)
        k.act(t0, "point", 0.8)
    return src


def people(t0, t1, mode, pts, look=None, seed=0):
    srcs = [people_src(f"P_{mode}{j}", 500 + j * 3, t0, t1, mode) for j in range(4)]
    rnd = random.Random(seed)
    obs = []
    for k, p in enumerate(pts):
        r = facing(p, look) if look else 0
        obs.append(instance(f"pp{mode}{k}", srcs[rnd.randrange(4)], p, rot=(0, 0, r + rnd.uniform(-12, 12))))
    return obs


def crowd_pts(center, r0, r1, n, a0, a1, seed=1):
    rnd = random.Random(seed)
    out = []
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * (i + 0.5) / n + rnd.uniform(-6, 6))
        r = rnd.uniform(r0, r1)
        out.append((center[0] + math.cos(a) * r, center[1] + math.sin(a) * r, 0.0))
    return out


# school hallway (+Y down the hall, walls at x +-6.25): Eddie at HE faces -Y toward cameras at y ~6
def hall_set(t0, t1, kids=8, mode="watch", look=(0, 12, 0)):
    world((0.9, 0.92, 1.0), 0.45)
    W.hallway_day()
    pts = [(-4.0, 20.0, 0), (-1.6, 21.5, 0), (1.2, 20.5, 0), (3.8, 21.8, 0), (-3.0, 24.5, 0), (0.0, 25.0, 0),
           (2.8, 24.2, 0), (4.4, 26.0, 0)][:kids]
    if kids:
        people(t0, t1, mode, pts, look=look, seed=12)


HE = (0.0, 14.0, 0.0)
HL = (1.6, 14.5, 0.0)


# times
T_HOOK = 0.12
T_Z1, T_Z2 = T(66), T(73)                   # Eddie's two Zips in class
T_ST0 = T(115)                              # first stomp
T_SZ0 = T(119)                              # Stan's first Zip
T_STOMPS = [T(142), T(146), T(150)]
T_SZIPS = [T(145), T(149), T(153)]
STAN_S = [SS, SS / 2, SS / 4, SS / 8, SS / 16]


# ================================================================== HOOK
@S(1, 0, 3, "HOOK: ground level, tiny Eddie beside a giant pigeon, ZIP he shrinks even smaller, crash zoom")
def s01(t0, t1):
    street()
    E = ed(t0, t1, "terror", rot=-25)
    E.act(t0, "hands_head", 1.0)
    shrink(E, T_HOOK, ES1, ES2, gain=2.0)
    pr, hp = pigeon2("pig1", PIG, 1.6, rot=facing(PIG, EP))
    bob_head(hp, t0, t1, 3.0)
    cam = Cam()
    ck(cam, t0, (-0.6, -35.2, 0.7), (0.5, -31.6, 1.0), lens=20, fstop=5)
    ck(cam, t1, (-0.35, -34.6, 0.6), (0.45, -31.6, 0.8), lens=22, fstop=5)
    cam.crash(T_HOOK, 18, 26, 0.12)
    cam.handheld(1.4)
    sfx(0.0, "whoosh", 0.6)
    sfx(0.3, "pigeon", 0.4)


@S(2, 3, 8, "every time you say sorry: a man bumps a lady with his shopping, says sorry")
def s02(t0, t1):
    street()
    p, q = (-3.6, -36.0, 0), (-0.7, -36.3, 0)
    K = townie(3, t0, t1, "worried")
    K.pose(t0, loc=p, rot=facing(p, q) - 40)
    L = townie(6, t0, t1, "angry")
    L.pose(t0, loc=q, rot=facing(q, p) + 20)
    K.act(t0 + 0.05, "shock", 0.6)
    L.act(t0 + 0.05, "cross")
    lips(K, T(6), T(8))
    sfx(t0 + 0.05, "bonk", 0.6)
    cam = Cam()
    ck(cam, t0, (-2.1, -44.0, 4.2), (-2.1, -36.3, 3.9), lens=26, fstop=5)
    ck(cam, t1, (-2.1, -42.8, 4.2), (-2.1, -36.3, 3.9), lens=27, fstop=5)
    cam.handheld(0.9)


@S(3, 8, 14, "you shrink to half your size: ZIP, the man shrinks to half, his shopping bag now bigger than him")
def s03(t0, t1):
    street()
    p, q = (-3.6, -36.0, 0), (-0.7, -36.3, 0)
    K = townie(3, t0, t1, "worried")
    K.pose(t0, loc=p, rot=facing(p, q) - 40)
    L = townie(6, t0, t1, "smug")
    L.pose(t0, loc=q, rot=facing(q, p) + 20)
    tz = T(9) + 0.05
    shrink(K, tz, 1.0, 0.5)
    K.face(tz + 0.1, "shock")
    K.act(tz + 0.1, "hands_head")
    L.face(tz + 0.2, "smug")
    cam = Cam()
    ck(cam, t0, (-2.4, -43.5, 3.8), (-2.3, -36.3, 3.4), lens=26, fstop=5)
    ck(cam, tz + 0.2, (-2.8, -40.6, 1.9), (-2.8, -36.2, 1.7), lens=26, fstop=5)
    ck(cam, t1, (-2.8, -40.3, 1.8), (-2.8, -36.2, 1.6), lens=27, fstop=5)
    cam.crash(tz, 22, 28, 0.1)
    cam.handheld(1.1)


@S(4, 14, 17, "And I was: tiny Eddie close-up, terror, a shadow falls over him")
def s04(t0, t1):
    street()
    E = ed(t0, t1, "terror", rot=-15)
    E.act(t0, "brace", 0.9)
    pr, hp = pigeon2("pig4", PIG, 1.6, rot=facing(PIG, EP))
    cam = Cam()
    cam.push(t0, t1, head_of(EP, ES1), 3.0, 2.2, yaw=-18, pitch=-8, lens=30, fstop=3.2, pitch1=-14)
    cam.handheld(1.2)


@S(5, 17, 21, "smaller than a pigeon!: low wide, the pigeon leans down and stares at him, Eddie shakes")
def s05(t0, t1):
    street()
    E = ed(t0, t1, "scared", rot=-30)
    E.act(t0, "recoil")
    E.wiggle(t0, t1, "armL", (12, 8), 9, (40, 40))
    pr, hp = pigeon2("pig5", PIG, 1.6, rot=facing(PIG, EP))
    hp.rotation_euler = (0, 0, 0)
    hp.keyframe_insert("rotation_euler", frame=F(t0))
    hp.rotation_euler = (math.radians(28), 0, math.radians(-10))
    hp.keyframe_insert("rotation_euler", frame=F(t0 + 0.35))
    sfx(t0 + 0.2, "pigeon", 0.8)
    cam = Cam()
    ck(cam, t0, (3.6, -36.5, 0.5), (0.9, -31.6, 1.2), lens=20, fstop=6)
    ck(cam, t1, (3.0, -35.6, 0.45), (0.9, -31.6, 1.3), lens=22, fstop=6)
    cam.handheld(0.9)


# ================================================================== SOCIETY
@S(6, 21, 27, "You see, nobody here ever apologizes: street full of people with crossed arms, shaking heads")
def s06(t0, t1):
    street()
    pts = crowd_pts((0, -32, 0), 3, 11, 14, 200, 340, seed=6)
    people(t0, t1, "smug", pts, look=(0, -60, 0), seed=6)
    cam = Cam()
    cam.push(t0, t1, (0, -38, 3.5), 16, 11, yaw=-12, pitch=6, lens=22, fstop=11, yaw1=10)
    cam.handheld(0.8)


@S(7, 27, 31, "Waiters spill soup on you: waiter tips a bowl of soup onto a customer's head, SPLASH")
def s07(t0, t1):
    town_set()
    cafe()
    cp = (7.4, -27.5, 0.25)
    C = townie(4, t0, t1, "happy")
    C.pose(t0, loc=cp, rot=-20, legL=(85, 3), legR=(85, -3), armL=(40, 6), armR=(40, 6), hipz=-0.1)
    wp = (5.2, -27.0, 0)
    Wt = waiter(t0, t1, "smug", p=wp, rot=facing(wp, cp) - 10)
    Wt.act(t0, "hold")
    soup_bowl("bowl7", Wt.shR, Wt.coll, (0, -0.3, -2.3))
    ts = T(28) + 0.05
    Wt.pose(ts, armR=(150, -30))
    # soup blobs fall onto the customer's head
    Ms = mat("soup", hexc("#e8892a"), 0.25)
    rnd = random.Random(7)
    for k in range(9):
        p0 = Vector((cp[0] - 0.8 + rnd.uniform(-0.3, 0.3), cp[1] + rnd.uniform(-0.3, 0.3), 7.4))
        b = sphere(f"soup7_{k}", 0.22, tuple(p0), Ms, seg=10)
        b.scale = (0.01,) * 3
        b.keyframe_insert("scale", frame=F(ts))
        b.keyframe_insert("location", frame=F(ts))
        b.scale = (1, 1, 1.3)
        b.keyframe_insert("scale", frame=F(ts + 0.05))
        b.location = (cp[0] + rnd.uniform(-1.3, 1.3), cp[1] + rnd.uniform(-1.0, 1.0), rnd.uniform(1.5, 4.5))
        b.keyframe_insert("location", frame=F(ts + 0.3))
    cap = sphere("soup_cap7", 0.78, (0, 0.0, 1.0), Ms, (1.0, 1.0, 0.35), parent=C.head, coll=C.coll, seg=18)
    cap.scale = (0.01,) * 3
    cap.keyframe_insert("scale", frame=F(ts + 0.18))
    cap.scale = (1, 1, 0.35)
    cap.keyframe_insert("scale", frame=F(ts + 0.26))
    C.face(ts + 0.2, "shock")
    C.act(ts + 0.2, "shock")
    sfx(ts + 0.22, "splash", 0.8)
    cam = Cam()
    cam.push(t0, t1, (6.5, -27.3, 4.6), 9.0, 7.0, yaw=-10, pitch=6, lens=24, fstop=5, yaw1=4)
    cam.handheld(1.0)


@S(8, 31, 36, "and just walk away: waiter strolls off smug, soup-soaked customer fumes")
def s08(t0, t1):
    town_set()
    cafe()
    cp = (7.4, -27.5, 0.25)
    C = townie(4, t0, t1, "furious")
    C.pose(t0, loc=cp, rot=-20, legL=(85, 3), legR=(85, -3), armL=(60, 30), armR=(60, 30), hipz=-0.1)
    sphere("soup_cap8", 0.78, (0, 0.0, 1.0), mat("soup", hexc("#e8892a"), 0.25), (1.0, 1.0, 0.35), parent=C.head, coll=C.coll, seg=18)
    Ms = mat("soup", hexc("#e8892a"), 0.25)
    for k in range(4):
        sphere(f"drip8_{k}", 0.12, (0.5 - k * 0.3, -0.55, 0.3 - (k % 2) * 0.3), Ms, (1, 1, 1.6), parent=C.head, coll=C.coll, seg=8)
    w0, w1 = (5.0, -28.0, 0), (-1.5, -31.5, 0)
    Wt = waiter(t0, t1, "smug", p=w0)
    Wt.walk(t0, t1, w0, w1, rate=2.2)
    Wt.pose(t0, head=(25, -10, 0))
    lips(C, t0, t1, "shout")
    cam = Cam()
    ck(cam, t0, (3.0, -38.5, 3.8), (4.4, -28.6, 3.6), lens=22, fstop=8)
    ck(cam, t1, (1.0, -38.0, 3.8), (2.6, -29.4, 3.6), lens=22, fstop=8)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "footsteps", 0.5)


@S(9, 36, 40, "Bumper cars are banned: a bumper car, a big BANNED sign slams down in front of it, buzzer")
def s09(t0, t1):
    town_set()
    bumper_car("bc9", (0.0, -30.0, 0), rot=-25)
    bumper_car("bc9b", (4.2, -27.5, 0), rot=30, col="#3f7fd9")
    tb = T(39) - 0.05
    sg = empty("ban9", (1.8, -33.2, 0))
    cyl("ban9_post", 0.12, 4.0, (0, 0, 2.0), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 10, parent=sg)
    card("ban9_card", 3.4, 3.4, (0, -0.15, 4.6), img_mat("banned_bumper", os.path.join(TEX, "banned_bumper.png"), 0.5), "-Y", parent=sg)
    sg.location = (1.8, -33.2, 12.0)
    sg.keyframe_insert("location", frame=F(t0))
    sg.keyframe_insert("location", frame=F(tb - 0.15))
    sg.location = (1.8, -33.2, -0.3)
    sg.keyframe_insert("location", frame=F(tb))
    sg.location = (1.8, -33.2, 0.0)
    sg.keyframe_insert("location", frame=F(tb + 0.1))
    sfx(tb, "thud")
    sfx(tb + 0.05, "buzzer", 0.7)
    cam = Cam()
    ck(cam, t0, (4.0, -43.0, 4.2), (1.5, -31.0, 3.4), lens=24, fstop=8)
    ck(cam, t1, (3.6, -41.5, 4.0), (1.6, -31.5, 3.6), lens=26, fstop=8)
    cam.crash(tb, 24, 30, 0.08)
    cam.handheld(1.0)


@S(10, 40, 48, "And Grandma said sorry once in nineteen seventy: Grandma beside a 1970 calendar says sorry, ZIP")
def s10(t0, t1):
    street()
    p = (6.0, -31.0, 0)
    G = granny(t0, t1, "worried", p=p, rot=-20)
    G.act(t0, "hands_face", 0.6)
    lips(G, T(42), T(44))
    cal = card("cal10", 2.4, 3.0, (8.6, -31.5, 4.8), img_mat("cal_1970", os.path.join(TEX, "cal_1970.png"), 0.6), "-Y")
    cal.rotation_euler[1] = math.radians(-6)
    tz = T(47) + 0.1
    shrink(G, tz, 1.0, 0.5)
    G.face(tz + 0.1, "shock")
    sfx(T(46), "paper", 0.5)
    cam = Cam()
    ck(cam, t0, (7.6, -40.0, 5.0), (7.2, -31.0, 4.4), lens=26, fstop=6)
    ck(cam, tz, (7.4, -38.8, 4.4), (7.2, -31.0, 3.8), lens=28, fstop=6)
    ck(cam, t1, (7.2, -38.2, 3.0), (6.6, -31.0, 2.4), lens=28, fstop=6)
    cam.handheld(0.8)


@S(11, 48, 55, "so now she lives in a dollhouse: half-size Grandma waves from the porch of a pink dollhouse")
def s11(t0, t1):
    street()
    dh = (5.0, -27.0, 0)
    dollhouse("dh11", dh)
    p = (5.6, -30.0, 0)
    G = granny(t0, t1, "joy", p=p, rot=-10, s=0.5)
    G.act(t0, "wave")
    G.wiggle(t0 + 0.2, t1, "armR", (18, 10), 4.0, (165, 25))
    K = townie(2, t0, t1, "smile")
    K.walk(t0, t1, (12, -31.5, 0), (8.5, -31.8, 0), rate=2.0)
    cam = Cam()
    cam.push(t0, t1, (5.2, -28.5, 2.2), 10.5, 8.0, yaw=8, pitch=4, lens=22, fstop=8, yaw1=-4)
    cam.handheld(0.7)
    sfx(t0 + 0.2, "ding", 0.5)


# ================================================================== MY PROBLEM
@S(12, 55, 61, "But I say sorry for everything: full-size Eddie in the school hallway, sheepish shrug")
def s12(t0, t1):
    hall_set(t0, t1, 6)
    E = eddie(t0, t1, "worried")
    E.pose(t0, loc=HE, rot=-10)
    E.act(t0, "shrug")
    lips(E, T(57), T(59))
    cam = Cam()
    cam.push(t0, t1, head_of(HE, 1.0, -0.4), 7.0, 5.2, yaw=8, pitch=2, lens=24, fstop=4, yaw1=-4)
    cam.handheld(0.8)


@S(13, 61, 65, "I bumped into Leo: Eddie walks, BONK into Leo")
def s13(t0, t1):
    hall_set(t0, t1, 6)
    L = leo(t0, t1, "neutral")
    L.pose(t0, loc=HL, rot=-70)
    e0, e1 = (-3.2, 14.2, 0), (0.3, 14.3, 0)
    E = eddie(t0, t1, "happy")
    tb = T(63) + 0.1
    E.walk(t0, tb, e0, e1, rate=2.4)
    E.pose(tb, torso=(0, 0, 0))
    E.pose(tb + 0.12, loc=(e1[0] - 0.4, e1[1], 0), torso=(0, -12, 0))
    E.face(tb, "shock")
    L.pose(tb + 0.1, loc=(HL[0] + 0.6, HL[1], 0), torso=(0, 14, 0))
    L.face(tb + 0.1, "angry")
    L.pose(tb + 0.3, rot=-130)
    sfx(tb, "bonk")
    cam = Cam()
    ck(cam, t0, (-0.6, 5.8, 4.4), (-0.4, 14.3, 3.8), lens=24, fstop=6)
    ck(cam, t1, (0.2, 6.4, 4.2), (0.4, 14.3, 3.8), lens=25, fstop=6)
    cam.handheld(1.0)


HE2 = (-0.1, 14.3, 0.0)


@S(14, 65, 66, "Sorry!: Eddie close-up, wincing apology")
def s14(t0, t1):
    hall_set(t0, t1, 4)
    E = eddie(t0, t1, "worried")
    E.pose(t0, loc=HE2, rot=-50)
    E.act(t0, "hands_face", 0.6)
    lips(E, t0, t1, "shout")
    cam = Cam()
    cam.push(t0, t1, head_of(HE2, 1.0), 4.8, 3.8, yaw=-20, pitch=0, lens=28, fstop=3.5)
    cam.handheld(1.0)


@S(15, 66, 67, "Zip!: Eddie shrinks to half, crash zoom")
def s15(t0, t1):
    hall_set(t0, t1, 4)
    p = HE2
    E = eddie(t0, t1, "worried")
    E.pose(t0, loc=p, rot=-20)
    shrink(E, T_Z1, 1.0, 0.5)
    E.face(T_Z1 + 0.1, "shock")
    E.act(T_Z1 + 0.1, "shock")
    cam = Cam()
    ck(cam, t0, (p[0] + 0.5, p[1] - 6.5, 4.4), (p[0], p[1], 3.6), lens=24, fstop=5)
    ck(cam, t1, (p[0] + 0.4, p[1] - 5.0, 2.3), (p[0], p[1], 1.9), lens=26, fstop=5)
    cam.crash(T_Z1, 20, 28, 0.08)
    cam.handheld(1.5)


CAT = (1.9, 13.0, 0.0)


@S(16, 67, 71, "I stepped on a cat: half-size Eddie steps back onto a cat, MEOW, cat leaps")
def s16(t0, t1):
    hall_set(t0, t1, 6)
    p0, p1 = (-0.1, 14.3, 0), (0.9, 13.6, 0)
    E = eddie(t0, t1, "worried")
    scale_at(E, 0.5)
    E.walk(t0, t0 + 0.5, p0, p1, rate=2.0, face_dir=False)
    E.pose(t0, rot=-40)
    ct = cat_at("cat16", CAT, rot=facing(CAT, p1), scale=0.6)
    tm = T(70)
    ct.keyframe_insert("location", frame=F(tm))
    ct.location = (CAT[0] + 0.4, CAT[1] - 0.3, 1.6)
    ct.keyframe_insert("location", frame=F(tm + 0.2))
    ct.location = (CAT[0] + 0.8, CAT[1] - 0.6, 0.0)
    ct.keyframe_insert("location", frame=F(tm + 0.45))
    E.face(tm, "shock")
    E.act(tm, "recoil")
    sfx(tm, "meow")
    cam = Cam()
    ck(cam, t0, (0.6, 7.6, 2.0), (1.0, 13.6, 1.4), lens=22, fstop=5)
    ck(cam, t1, (0.9, 8.2, 1.8), (1.2, 13.5, 1.5), lens=24, fstop=5)
    cam.handheld(1.0)


CAT2 = (2.7, 12.4, 0.0)
EH = (0.9, 13.6, 0.0)


@S(17, 71, 73, "Sorry!: half-size Eddie apologizes to the cat, the cat glares")
def s17(t0, t1):
    hall_set(t0, t1, 4)
    E = eddie(t0, t1, "worried")
    scale_at(E, 0.5)
    E.pose(t0, loc=EH, rot=facing(EH, CAT2))
    E.act(t0, "hands_face", 0.6)
    lips(E, t0, t1, "shout")
    W2.cat("cat17", CAT2, rot=facing(CAT2, EH), scale=0.6)
    cam = Cam()
    ck(cam, t0, (3.4, 8.6, 2.4), (1.7, 13.1, 1.7), lens=24, fstop=4)
    ck(cam, t1, (3.2, 9.0, 2.3), (1.7, 13.1, 1.7), lens=26, fstop=4)
    cam.handheld(0.9)


@S(18, 73, 74, "Zip!: Eddie shrinks again, now pigeon-sized, the cat towers over him")
def s18(t0, t1):
    hall_set(t0, t1, 4)
    E = eddie(t0, t1, "worried")
    scale_at(E, 0.5)
    E.pose(t0, loc=EH, rot=facing(EH, CAT2))
    shrink(E, T_Z2, 0.5, ES1)
    E.face(T_Z2 + 0.1, "terror")
    W2.cat("cat18", CAT2, rot=facing(CAT2, EH), scale=0.6)
    cam = Cam()
    ck(cam, t0, (3.2, 9.0, 2.0), (1.6, 13.1, 1.4), lens=24, fstop=4)
    ck(cam, t1, (2.7, 10.2, 0.9), (1.3, 13.4, 0.8), lens=26, fstop=4)
    cam.crash(T_Z2, 20, 28, 0.08)
    cam.handheld(1.5)


@S(19, 74, 78, "The whole class laughed: kids in the hallway point and laugh, tiny Eddie slumps in front")
def s19(t0, t1):
    world((0.9, 0.92, 1.0), 0.45)
    W.hallway_day()
    p = (0.0, 12.0, 0)
    E = eddie(t0, t1, "cry")
    scale_at(E, ES1)
    E.pose(t0, loc=p, rot=-10)
    E.act(t0, "slump")
    pts = crowd_pts((0, 13.0, 0), 3.0, 6.0, 12, 25, 155, seed=19)
    people(t0, t1, "laugh", pts, look=p, seed=19)
    sfx(t0, "kids_laugh")
    cam = Cam()
    ck(cam, t0, (0.4, 8.6, 0.9), (0.0, 16.0, 3.4), lens=18, fstop=8)
    ck(cam, t1, (0.3, 9.0, 0.85), (0.0, 16.0, 3.2), lens=19, fstop=8)
    cam.handheld(1.0)


# ================================================================== STOMPY STAN
@S(20, 78, 83, "Then Stompy Stan came to town: low angle, a big bully stomps down the street, ground shaking")
def s20(t0, t1):
    street()
    p0, p1 = (0.0, -16.0, 0), (0.0, -23.0, 0)
    St = stan(t0, t1, "smug", p=p0)
    St.walk(t0, t1, p0, p1, rate=1.6, swing=26)
    St.pose(t0, armL=(10, 12), armR=(10, 12))
    step = 1.0 / 3.2
    t = t0 + 0.05
    while t < t1:
        sfx(t, "stomp", 0.4)
        t += step
    cam = Cam()
    ck(cam, t0, (2.4, -36.0, 1.0), (0.0, -19.0, 6.4), lens=22, fstop=11)
    ck(cam, t1, (2.0, -34.0, 1.0), (0.0, -22.0, 6.0), lens=22, fstop=11)
    cam.handheld(2.2)


@S(21, 83, 87, "Biggest bully ever: Stan close-up, cracks his knuckles, smug")
def s21(t0, t1):
    street()
    p = (0.0, -23.0, 0)
    St = stan(t0, t1, "smug", p=p)
    St.act(t0, "fists")
    St.nod(t0 + 0.3, 2, 8)
    cam = Cam()
    cam.push(t0, t1, head_of(p, SS, -0.6), 9.0, 7.0, yaw=-14, pitch=-6, lens=26, fstop=4, yaw1=-4)
    cam.handheld(0.9)
    sfx(t0 + 0.25, "click", 0.6)
    sfx(t0 + 0.45, "click", 0.6)


@S(22, 87, 94, "He never said sorry in his life: Stan shoves a townie aside, shakes his head, arms crossed")
def s22(t0, t1):
    street()
    p = (0.0, -24.0, 0)
    St = stan(t0, t1, "smug", p=p)
    k0 = (-1.6, -27.0, 0)
    K = townie(7, t0, t1, "happy")
    K.pose(t0, loc=k0, rot=facing(k0, p))
    tp = t0 + 0.35
    St.act(t0, "push")
    St.act(tp + 0.2, "cross")
    St.shake(tp + 0.5, 3, 14)
    K.pose(tp, loc=k0)
    K.pose(tp + 0.35, loc=(-6.0, -29.5, 0), rot=facing(k0, p) + 60)
    K.face(tp, "shock")
    K.act(tp, "recoil")
    sfx(tp, "swat", 0.7)
    cam = Cam()
    ck(cam, t0, (4.5, -38.0, 4.6), (-0.8, -25.0, 5.2), lens=22, fstop=8)
    ck(cam, t1, (3.5, -36.0, 4.6), (-0.4, -24.5, 5.6), lens=24, fstop=8)
    cam.handheld(1.0)


@S(23, 94, 99, "He kicked over the bus: Stan kicks the school bus, it tips onto its side, CRASH")
def s23(t0, t1):
    street()
    B = bus("bus23", BUSP)
    p = (BUSP[0], BUSP[1] - 4.4, 0)
    St = stan(t0, t1, "furious", p=p, rot=180)
    tk = T(96)
    St.pose(tk - 0.25, legR=(-30, 0), torso=(0, -6, 0))
    St.pose(tk, legR=(80, 0), torso=(0, -10, 0))
    St.pose(tk + 0.3, legR=(0, 0), torso=(0, 0, 0))
    B.keyframe_insert("rotation_euler", frame=F(tk))
    B.keyframe_insert("location", frame=F(tk))
    B.rotation_euler = (math.radians(-92), 0, 0)
    B.location = (BUSP[0], BUSP[1] + 2.0, 0.0)
    B.keyframe_insert("rotation_euler", frame=F(tk + 0.4))
    B.keyframe_insert("location", frame=F(tk + 0.4))
    B.rotation_euler = (math.radians(-88), 0, 0)
    B.keyframe_insert("rotation_euler", frame=F(tk + 0.55))
    sfx(tk, "smack", 0.7)
    sfx(tk + 0.38, "crash")
    dust("d23", (BUSP[0], BUSP[1] + 3.5, 0.5), tk + 0.4, 1.4, 10)
    cam = Cam()
    ck(cam, t0, (BUSP[0] + 15.0, BUSP[1] - 14.0, 4.5), (BUSP[0] - 0.5, BUSP[1] - 1.0, 4.4), lens=22, fstop=11)
    ck(cam, t1, (BUSP[0] + 13.0, BUSP[1] - 13.0, 4.2), (BUSP[0] - 0.5, BUSP[1] - 0.5, 3.6), lens=22, fstop=11)
    cam.crash(tk + 0.38, 18, 24, 0.12)
    cam.handheld(1.6)


@S(24, 99, 104, "He stole the mayor's hat: Stan snatches the top hat off the mayor's bald head and puts it on")
def s24(t0, t1):
    street()
    M = mayor_b(t0, t1, "joy", p=MAYP, rot=-10)
    sp = (MAYP[0] + 0.6, MAYP[1] + 2.6, 0)
    St = stan(t0, t1, "smug", p=sp, rot=-10)
    th = T(102)
    St.pose(th - 0.25, armR=(150, -10))
    St.pose(th, armR=(118, -8))
    St.pose(th + 0.35, armR=(175, 15))
    # the hat in Stan's hand (on top of his head after the grab)
    h2 = top_hat("Stan_hat", St.head, (0, 0, 1.25), 1.0, St.coll)
    set_obj_visible(h2, t0, False)
    for ob in h2.children_recursive:
        set_obj_visible(ob, t0, False)
    for ob in [h2] + list(h2.children_recursive):
        set_obj_visible(ob, th, True)
    for ob in [M.hat] + list(M.hat.children_recursive):
        set_obj_visible(ob, th - 1.0 / 30, True)
        set_obj_visible(ob, th, False)
    M.face(th + 0.05, "shock")
    M.act(th + 0.05, "hands_head")
    St.face(th + 0.1, "grin")
    sfx(th, "fwip", 0.8)
    cam = Cam()
    ck(cam, t0, (MAYP[0] - 1.5, MAYP[1] - 13.0, 5.0), (MAYP[0] + 0.3, MAYP[1] + 0.8, 6.0), lens=22, fstop=8)
    ck(cam, t1, (MAYP[0] - 1.2, MAYP[1] - 11.8, 5.2), (MAYP[0] + 0.3, MAYP[1] + 0.8, 6.4), lens=23, fstop=8)
    cam.handheld(0.9)


@S(25, 104, 108, "He smashed the bakery: Stan punches the bakery front, bread flies, sign falls")
def s25(t0, t1):
    street()
    sp = (BAK[0] + 1.0, BAK[1] - 3.6, 0)
    St = stan(t0, t1, "furious", p=sp, rot=170)
    th = T(106)
    St.pose(th - 0.25, armR=(40, 30), torso=(-20, 0, 0))
    St.pose(th, armR=(95, 0), torso=(20, 6, 0))
    St.pose(th + 0.3, armR=(70, 0), torso=(0, 0, 0))
    Mb = mat("bread", hexc("#d99a4e"), 0.7)
    rnd = random.Random(25)
    for k in range(10):
        a = Vector((BAK[0] + rnd.uniform(-4, 4), BAK[1] - 0.5, rnd.uniform(2, 8)))
        o = sphere(f"bread25_{k}", 0.55, tuple(a), Mb, (1.4, 0.8, 0.8), seg=12)
        o.scale = (0.01,) * 3
        o.keyframe_insert("scale", frame=F(th - 0.02))
        o.keyframe_insert("location", frame=F(th))
        o.scale = (1, 1, 1)
        o.keyframe_insert("scale", frame=F(th + 0.02))
        o.location = tuple(a + Vector((rnd.uniform(-8, 8), -rnd.uniform(6, 12), rnd.uniform(-1, 5))))
        o.keyframe_insert("location", frame=F(th + 0.9))
        spin(o, th, th + 0.9, 0, seed=k)
    sign = D.objects.get("bakery_sign")
    if sign:
        sign.keyframe_insert("rotation_euler", frame=F(th))
        sign.keyframe_insert("location", frame=F(th))
        sign.rotation_euler[1] = math.radians(35)
        sign.location[2] -= 4
        sign.keyframe_insert("rotation_euler", frame=F(th + 0.3))
        sign.keyframe_insert("location", frame=F(th + 0.3))
    dust("d25", (BAK[0], BAK[1] - 2, 1), th, 1.2, 10)
    cam = Cam()
    ck(cam, t0, (BAK[0] + 9.0, BAK[1] - 17.0, 5.0), (BAK[0] + 1.0, BAK[1] - 2.0, 6.0), lens=20, fstop=11)
    ck(cam, t1, (BAK[0] + 8.0, BAK[1] - 15.5, 4.6), (BAK[0] + 0.5, BAK[1] - 2.0, 5.5), lens=22, fstop=11)
    cam.crash(th, 18, 24, 0.1)
    cam.handheld(1.6)
    sfx(th, "crash")


# ================================================================== THE STOMP
@S(26, 108, 115, "And he was coming right at me: ground level, tiny Eddie in front, Stan's giant boot rising behind him")
def s26(t0, t1):
    street()
    E = ed(t0, t1, "terror", rot=-10)
    E.act(t0, "hands_head")
    E.wiggle(t0 + 0.3, t1, "armL", (10, 8), 9, (155, 30))
    p0 = (EP[0] + 0.8, EP[1] + 9.0, 0)
    p1 = (EP[0] + 0.8, EP[1] + 3.2, 0)
    St = stan(t0, t1, "smug", p=p0)
    St.walk(t0, t1 - 0.05, p0, p1, rate=1.4, swing=26)
    St.pose(t1 - 0.05, legR=(55, 0))
    t = t0 + 0.1
    while t < t1:
        sfx(t, "stomp", 0.45)
        t += 1.0 / 2.8
    cam = Cam()
    ck(cam, t0, (0.5, -35.6, 0.6), (0.2, -29.5, 3.2), lens=20, fstop=11)
    ck(cam, t1, (0.4, -35.0, 0.55), (0.2, -29.5, 3.8), lens=20, fstop=11)
    cam.handheld(2.0)


def stomp_scene(t0, t1, s, tst, e_expr="terror", squash_up=None, cam_side=1):
    """Stan (scale s) brings his right foot down on tiny Eddie at tst."""
    E = ed(t0, t1, e_expr, rot=-10)
    St = stan(t0, t1, "smug", p=(EP[0], EP[1] + 3, 0), s=s)
    stomp(St, tst, s, EP, rot=0.0, lift=0.4, step=1.2)
    if squash_up:
        squash(E, tst, ES1, squash_up)
    dust(f"dst{int(tst * 100)}", (EP[0], EP[1], 0.1), tst, 0.25 * max(s, 0.6), 8)
    sfx(tst, "stomp")
    return E, St


@S(27, 115, 116, "Stomp!: side view, the boot comes down on Eddie, dust ring")
def s27(t0, t1):
    street()
    E, St = stomp_scene(t0, t1, SS, T_ST0, squash_up=T(116) + 0.05)
    cam = Cam()
    ck(cam, t0, (7.5, -35.0, 1.4), (0.3, -31.5, 2.4), lens=22, fstop=8)
    ck(cam, t1, (7.0, -34.6, 1.2), (0.3, -31.5, 2.0), lens=24, fstop=8)
    cam.crash(T_ST0, 20, 26, 0.1)
    cam.handheld(2.2)
    sfx(T_ST0 + 0.02, "boom", 0.4)


@S(28, 116, 117, "Ow!: the boot lifts, flattened Eddie pops back up, dizzy stars")
def s28(t0, t1):
    street()
    E = ed(t0, t1, "cry", rot=-15)
    tu = t0 + 0.05
    squash(E, t0 - 0.4, ES1, tu)
    lips(E, t0, t1, "shout")
    stars_ring(E, t0, t1, z=5.6)
    St = stan(t0, t1, "smug", p=(EP[0] + 0.8, EP[1], 0))
    St.pose(t0, legR=(0, 0))
    St.pose(tu + 0.15, legR=(-35, 0), loc=(EP[0] + 0.8, EP[1] + 1.4, 0))
    cam = Cam()
    ck(cam, t0, (-2.6, -34.6, 0.7), (0.0, -32.0, 0.9), lens=28, fstop=5)
    ck(cam, t1, (-2.4, -34.4, 0.65), (0.0, -32.0, 0.9), lens=30, fstop=5)
    cam.handheld(1.4)
    sfx(t0 + 0.08, "boing", 0.6)


@S(29, 117, 119, "Oh, sorry!: Stan close-up looking down, oops face, hand over mouth")
def s29(t0, t1):
    street()
    p = (EP[0] + 0.8, EP[1] + 1.0, 0)
    St = stan(t0, t1, "worried", p=p)
    St.pose(t0, head=(0, 22, 0), torso=(0, 10, 0))
    St.act(t0 + 0.05, "hands_face", 0.6)
    lips(St, t0, t1)
    cam = Cam()
    cam.push(t0, t1, head_of(p, SS, -0.5), 7.5, 6.0, yaw=-12, pitch=-18, lens=26, fstop=4)
    cam.handheld(0.9)


@S(30, 119, 120, "Zip!: Stan shrinks to half his size, crash zoom")
def s30(t0, t1):
    street()
    p = (EP[0] + 0.8, EP[1] + 1.0, 0)
    St = stan(t0, t1, "worried", p=p)
    shrink(St, T_SZ0, SS, SS / 2)
    St.face(T_SZ0 + 0.1, "shock")
    St.act(T_SZ0 + 0.1, "shock")
    E = ed(t0, t1, "gasp", p=(EP[0] - 0.8, EP[1] - 0.6, 0), rot=30)
    cam = Cam()
    ck(cam, t0, (2.0, -45.0, 5.5), (0.6, -31.0, 5.0), lens=22, fstop=11)
    ck(cam, t1, (1.6, -42.0, 3.2), (0.6, -31.0, 2.6), lens=24, fstop=11)
    cam.crash(T_SZ0, 18, 24, 0.1)
    cam.handheld(1.4)


# ================================================================== THE TURN
@S(31, 120, 124, "Then I noticed something: tiny Eddie close-up, eyes narrow, a sparkle")
def s31(t0, t1):
    street()
    E = ed(t0, t1, "sus", rot=-10)
    E.act(t0, "think")
    sfx(t0 + 0.4, "sparkle", 0.8)
    St = stan(t0, t1, "worried", p=(EP[0] + 1.4, EP[1] + 3.0, 0), s=SS / 2)
    cam = Cam()
    cam.push(t0, t1, head_of(EP, ES1), 2.8, 2.0, yaw=-14, pitch=-4, lens=30, fstop=3.2, yaw1=-4)
    cam.handheld(0.8)


@S(32, 124, 128, "Nobody can help it: half-size Stan stares at his shrunken hands, horrified")
def s32(t0, t1):
    street()
    p = (EP[0] + 1.4, EP[1] + 3.0, 0)
    St = stan(t0, t1, "shock", p=p, s=SS / 2)
    St.pose(t0, armL=(70, -20), armR=(70, -20), head=(0, 25, 0))
    St.shake(t0 + 0.4, 2, 10)
    cam = Cam()
    cam.push(t0, t1, head_of(p, SS / 2), 4.6, 3.6, yaw=-20, pitch=6, lens=26, fstop=4, yaw1=-8)
    cam.handheld(0.8)


@S(33, 128, 136, "When you step on someone, you say sorry: a townie steps on a man's foot, blurts sorry, ZIP")
def s33(t0, t1):
    street()
    p, q = (-5.0, -36.0, 0), (-3.2, -35.6, 0)
    A = townie(1, t0, t1, "happy")
    A.pose(t0, loc=q, rot=facing(q, p) - 10)
    B = townie(5, t0, t1, "neutral")
    ts = T(130)
    B.walk(t0, ts, (-6.8, -36.6, 0), (-4.3, -35.9, 0), rate=2.2)
    A.face(ts, "furious")
    A.act(ts, "recoil")
    sfx(ts, "stomp", 0.5)
    B.face(ts + 0.05, "worried")
    lips(B, T(133), T(136))
    tz = T(135) + 0.2
    if tz < t1:
        shrink(B, tz, 1.0, 0.5)
    cam = Cam()
    ck(cam, t0, (-3.8, -48.0, 3.6), (-4.2, -35.8, 3.0), lens=22, fstop=8)
    ck(cam, t1, (-3.8, -46.0, 2.6), (-4.2, -35.8, 2.2), lens=24, fstop=8)
    cam.handheld(0.9)


@S(34, 136, 142, "So I ran under his feet: low tracking shot, tiny Eddie sprints toward half-size Stan's boots")
def s34(t0, t1):
    street()
    sp = (EP[0] + 1.4, EP[1] + 3.0, 0)
    St = stan(t0, t1, "angry", p=sp, s=SS / 2)
    e0 = (EP[0] - 3.0, EP[1] - 1.5, 0)
    E = ed(t0, t1, "determined", p=e0)
    E.run(t0, t1, e0, (EP[0] + 0.7, EP[1] + 1.8, 0)) if hasattr(E, "run") else E.walk(t0, t1, e0, EP, rate=4.0)
    cam = Cam()
    ck(cam, t0, (EP[0] - 4.2, EP[1] - 4.2, 0.7), (EP[0] - 2.6, EP[1] - 1.0, 0.8), lens=24, fstop=6)
    ck(cam, t1, (EP[0] - 1.6, EP[1] - 3.2, 0.7), (EP[0] + 0.8, EP[1] + 1.6, 1.4), lens=24, fstop=6)
    cam.handheld(1.4)
    sfx(t0 + 0.1, "footsteps", 0.6)


def cycle(t0, t1, k, camf):
    """Stomp k (0..2): Stan at STAN_S[k+1] stomps tiny Eddie, says sorry, shrinks to STAN_S[k+2]."""
    street()
    s, s2 = STAN_S[k + 1], STAN_S[k + 2]
    tst, tz = T_STOMPS[k], T_SZIPS[k]
    E = ed(t0, t1, "cry", rot=-20 + k * 30)
    St = stan(t0, t1, "smug", p=(EP[0], EP[1] + 3, 0), s=s)
    stomp(St, tst, s, (EP[0] + (0.0 if k < 2 else 0.35), EP[1]), rot=0.0, lift=max(0.25, min(0.4, tst - t0)), step=1.2)
    tu = tst + 0.3
    if k < 2:
        squash(E, tst, ES1, tu)
    else:
        E.face(tst, "cry")
        E.jump(tst + 0.05, 0.4, 0.3)
    St.pose(tu, legR=(30, 0))
    St.pose(tu + 0.15, legR=(0, 0))
    E.face(tu, "cry")
    lips(E, T(143 + 4 * k), T(144 + 4 * k), "shout")
    St.face(tu + 0.05, "worried")
    lips(St, T(144 + 4 * k), tz)
    shrink(St, tz, s, s2)
    St.face(tz + 0.1, "shock")
    dust(f"dc{k}", (EP[0], EP[1], 0.1), tst, 0.25, 8)
    sfx(tst, "stomp")
    sfx(tu, "boing", 0.4)
    camf(Cam(), s)


@S(35, 142, 146, "Stomp! Ow! Sorry! Zip!: side view, Stan stomps, apologizes, halves again")
def s35(t0, t1):
    def camf(cam, s):
        ck(cam, t0, (5.4, -35.2, 1.2), (0.4, -31.0, 1.8), lens=22, fstop=8)
        ck(cam, t1, (4.8, -34.8, 0.9), (0.4, -31.0, 1.4), lens=24, fstop=8)
        cam.crash(T_STOMPS[0], 20, 26, 0.08)
        cam.handheld(2.0)
    cycle(t0, t1, 0, camf)


@S(36, 146, 150, "Stomp! Ow! Sorry! Zip!: front low view, Stan now knee-high")
def s36(t0, t1):
    def camf(cam, s):
        ck(cam, t0, (-0.6, -35.6, 0.7), (0.3, -31.0, 1.2), lens=24, fstop=6)
        ck(cam, t1, (-0.4, -35.0, 0.6), (0.3, -31.0, 0.9), lens=26, fstop=6)
        cam.crash(T_STOMPS[1], 22, 28, 0.08)
        cam.handheld(1.8)
    cycle(t0, t1, 1, camf)


@S(37, 150, 154, "Stomp! Ow! Sorry! Zip!: the last one, Stan stomps Eddie's toe, ZIP, now ant-sized next to him")
def s37(t0, t1):
    def camf(cam, s):
        ck(cam, t0, (-1.6, -34.8, 0.55), (0.2, -31.9, 0.55), lens=24, fstop=5)
        ck(cam, t1, (-1.4, -34.5, 0.5), (0.2, -31.9, 0.5), lens=26, fstop=5)
        cam.crash(T_STOMPS[2], 24, 30, 0.08)
        cam.handheld(1.6)
    cycle(t0, t1, 2, camf)


# ================================================================== PAYOFF
@S(38, 154, 160, "Now Stan was smaller than me: tiny Eddie, hands on hips, towers over the micro Stan who looks up")
def s38(t0, t1):
    street()
    E = ed(t0, t1, "smug", rot=20)
    E.pose(t0, armL=(30, 70), armR=(30, 70), head=(0, 18, 0))
    E.nod(t0 + 0.3, 2, 10)
    sp = (EP[0] + 0.6, EP[1] - 0.5, 0)
    St = stan(t0, t1, "cry", p=sp, rot=facing(sp, EP), s=STAN_S[4])
    St.act(t0, "hands_head")
    St.pose(t0, head=(0, -20, 0))
    sfx(t0 + 0.2, "cheer", 0.6)
    cam = Cam()
    ck(cam, t0, (1.6, -34.2, 0.25), (0.3, -31.9, 0.8), lens=24, fstop=5)
    ck(cam, t1, (1.3, -33.8, 0.25), (0.3, -31.9, 0.9), lens=26, fstop=5)
    cam.handheld(0.8)


@S(39, 160, 162, "And me?: tiny Eddie shrugs at the camera")
def s39(t0, t1):
    street()
    E = ed(t0, t1, "smile", rot=0)
    E.act(t0, "shrug")
    cam = Cam()
    cam.push(t0, t1, head_of(EP, ES1), 2.4, 1.9, yaw=4, pitch=-2, lens=30, fstop=3.2)
    cam.handheld(0.8)


@S(40, 162, 167, "Still smaller than a pigeon: callback wide, tiny Eddie and the giant pigeon side by side")
def s40(t0, t1):
    street()
    E = ed(t0, t1, "bored", rot=-25)
    pr, hp = pigeon2("pig40", PIG, 1.6, rot=facing(PIG, EP))
    bob_head(hp, t0, t1, 2.5)
    cam = Cam()
    ck(cam, t0, (-0.6, -35.2, 0.7), (0.5, -31.6, 1.0), lens=20, fstop=5)
    ck(cam, t1, (-0.4, -34.8, 0.65), (0.5, -31.6, 0.95), lens=21, fstop=5)
    cam.handheld(0.7)


@S(41, 167, 174, "A pigeon landed right next to me: the pigeon swoops down and lands beside him, wind")
def s41(t0, t1):
    street()
    E = ed(t0, t1, "gasp", rot=-25)
    E.act(t0 + 0.2, "recoil")
    pr, hp = pigeon2("pig41", PIG, 1.6, rot=facing(PIG, EP))
    tl = T(169) + 0.15
    pr.location = (PIG[0] + 4.0, PIG[1] + 3.0, 7.0)
    pr.keyframe_insert("location", frame=F(t0))
    pr.location = PIG
    pr.keyframe_insert("location", frame=F(tl))
    for nm in ("pig41_wing-1", "pig41_wing1"):
        wg = D.objects.get(nm)
        if wg:
            sx = -1 if nm.endswith("-1") else 1
            t = t0
            k = 0
            while t < tl:
                wg.rotation_euler = (0, math.radians(sx * (70 if k % 2 else -10)), 0)
                wg.keyframe_insert("rotation_euler", frame=F(t))
                t += 0.09; k += 1
            wg.rotation_euler = (0, 0, 0)
            wg.keyframe_insert("rotation_euler", frame=F(tl + 0.1))
    sfx(t0 + 0.05, "wind", 0.6)
    sfx(tl, "thud", 0.5)
    sfx(tl + 0.1, "pigeon", 0.6)
    cam = Cam()
    ck(cam, t0, (-1.6, -37.0, 1.2), (1.4, -31.0, 2.4), lens=20, fstop=6)
    ck(cam, tl, (-1.3, -36.4, 0.8), (1.0, -31.4, 1.4), lens=22, fstop=6)
    ck(cam, t1, (-1.2, -36.2, 0.8), (1.0, -31.4, 1.3), lens=22, fstop=6)
    cam.handheld(0.9)


@S(42, 174, 178, "It stared at me: pigeon's head close-up from Eddie's level, head tilts, slow push")
def s42(t0, t1):
    street()
    E = ed(t0, t1, "worried", rot=-25)
    pr, hp = pigeon2("pig42", PIG, 1.6, rot=facing(PIG, EP))
    hp.rotation_euler = (0, 0, 0)
    hp.keyframe_insert("rotation_euler", frame=F(t0))
    hp.rotation_euler = (math.radians(18), math.radians(-20), 0)
    hp.keyframe_insert("rotation_euler", frame=F(t0 + 0.4))
    hp.rotation_euler = (math.radians(18), math.radians(20), 0)
    hp.keyframe_insert("rotation_euler", frame=F(t0 + 1.0))
    bpy.context.scene.frame_set(F(t0))
    hw = hp.matrix_world.translation
    cam = Cam()
    ck(cam, t0, (EP[0] - 0.6, EP[1] - 2.6, 1.2), (hw.x, hw.y, hw.z), lens=30, fstop=3.5)
    ck(cam, t1, (EP[0] - 0.2, EP[1] - 1.6, 1.25), (hw.x, hw.y, hw.z), lens=32, fstop=3.5)
    cam.handheld(0.6)
    sfx(t0 + 0.3, "crickets", 0.5)


@S(43, 178, 181, "So I said...: tiny Eddie nervous grin, sweating, looking up")
def s43(t0, t1):
    street()
    E = ed(t0, t1, "grin", rot=-25)
    E.face(t0, eyes="worried", mouth="grimace")
    E.pose(t0, head=(20, -15, 0))
    pigeon2("pig43", PIG, 1.6, rot=facing(PIG, EP))
    cam = Cam()
    cam.push(t0, t1, head_of(EP, ES1), 2.4, 1.9, yaw=-30, pitch=-6, lens=30, fstop=3.2)
    cam.handheld(0.9)


@S(44, 181, 182, "Sorry.: Eddie mumbles it")
def s44(t0, t1):
    street()
    E = ed(t0, t1, "worried", rot=-25)
    E.act(t0, "hands_face", 0.5)
    lips(E, t0, t1)
    pigeon2("pig44", PIG, 1.6, rot=facing(PIG, EP))
    cam = Cam()
    cam.push(t0, t1, head_of(EP, ES1), 2.2, 1.9, yaw=-20, pitch=-4, lens=30, fstop=3.2)
    cam.handheld(0.9)


@S(45, 182, None, "Zip.: back to the hook frame, he shrinks again beside the pigeon (loops to frame 0)")
def s45(t0, t1):
    street()
    E = ed(t0, t1, "terror", rot=-25)
    E.act(t0, "hands_head", 1.0)
    tz = t0 + 0.08
    shrink(E, tz, ES1, ES2)
    pr, hp = pigeon2("pig45", PIG, 1.6, rot=facing(PIG, EP))
    bob_head(hp, t0, t1, 3.0)
    cam = Cam()
    ck(cam, t0, (-0.6, -35.2, 0.7), (0.5, -31.6, 1.0), lens=20, fstop=5)
    ck(cam, t1, (-0.4, -34.7, 0.6), (0.45, -31.6, 0.8), lens=21, fstop=5)
    cam.crash(tz, 18, 26, 0.12)
    cam.handheld(1.2)
