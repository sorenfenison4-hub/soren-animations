"""lie_hair: "In this town, every time you tell a lie, your hair grows a foot." Shots keyed to script words."""
from shotkit import *
from rbx import story
from rbx.story import *
import math, os, random
from mathutils import Vector
from rbx.sets import wood, planks
from rbx.core import noise
from rbx.story import _live

V = Video(__file__)
story.bind(V)
TEX = os.path.join(rbx.ASSETS, "tex")
T = w

# ------------------------------------------------------------------ layout (W.town: school at y 12..26, open street x -40..40, y -55..10)
EC = (0.0, -14.0, 0.0)          # Eddie at the climax (faces -Y, the school behind him)
LC = (3.4, -15.0, 0.0)          # Leo beside him
POLE = (-12.0, -2.0, 0.0)       # flagpole in front of the school
FREDP = (-12.0, -3.1, 0.0)      # Fred tied to the pole (faces -Y)
BANKF = (0.0, -58.5, 0.0)       # bank steps (bank front faces +Y at y -60.45)
FRED_ST = (0.0, -47.0, 0.0)     # Fred in the street in front of the bank
BARB = (-14.0, -20.0)           # barber shop front (faces -Y)
HAIR_E = "#7c4426"
HAIR_F = "#1d1a1a"


# ------------------------------------------------------------------ hair kit
def hair_mat(col):
    return mat("lh_hair" + col, hexc(col), rough=0.38, coat=0.3)


def rope(name, pts, r, col, keys=None, closed=False, parent=None, order=3, res=10):
    """Smooth tube through pts (NURBS). keys = [(t, end_factor), ...] grows it along its length."""
    cu = D.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = r
    cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new("NURBS")
    sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (p[0], p[1], p[2], 1.0)
    sp.order_u = min(order, len(pts))
    sp.use_endpoint_u = not closed
    sp.use_cyclic_u = closed
    sp.resolution_u = res
    cu.bevel_factor_mapping_end = "SPLINE"
    ob = D.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(ob)
    if parent is not None:
        ob.parent = parent
    cu.materials.append(hair_mat(col))
    if keys:
        for t, k in keys:
            cu.bevel_factor_end = k
            cu.keyframe_insert("bevel_factor_end", frame=F(t))
    return ob


def helix(c, r, z0, z1, turns, n_per=10, phase=0.0):
    pts = []
    n = int(turns * n_per)
    for i in range(n + 1):
        a = phase + i / n_per * math.tau
        pts.append((c[0] + math.cos(a) * r, c[1] + math.sin(a) * r, z0 + (z1 - z0) * i / n))
    return pts


def ring(c, rx, ry, z, n=16, phase=0.0):
    return [(c[0] + math.cos(phase + i / n * math.tau) * rx, c[1] + math.sin(phase + i / n * math.tau) * ry, z) for i in range(n)]


def mane(ch, col, L=0.0, keys=()):
    """Long hair hanging down the back (head-local). keys = [(t, length)], each a 'Fwoomp' with overshoot."""
    piv = empty(ch.name + "_manep", (0, 0.7, 0.45), parent=ch.head, coll=ch.coll)
    box(ch.name + "_mane", (1.34, 0.32, 1.0), (0, 0, -0.5), hair_mat(col), 0.1, parent=piv, coll=ch.coll)
    piv.scale = (1, 1, max(L, 0.01))
    piv.keyframe_insert("scale", frame=1)
    last = max(L, 0.01)
    for t, Ln in keys:
        piv.scale = (1, 1, last)
        piv.keyframe_insert("scale", frame=F(t - 0.02))
        piv.scale = (1.25, 1.6, Ln * 1.12 + 0.2)
        piv.keyframe_insert("scale", frame=F(t + 0.08))
        piv.scale = (1, 1, Ln)
        piv.keyframe_insert("scale", frame=F(t + 0.22))
        last = Ln
    ch.mane = piv
    return piv


def pile(ch, col, s=0.0, keys=(), off=(0, 1.4, 0.0)):
    """A heap of hair on the floor behind a standing character (root-local)."""
    rt = empty(ch.name + "_pilep", off, parent=ch.root, coll=ch.coll)
    M = hair_mat(col)
    rnd = random.Random(len(ch.name))
    for k in range(7):
        a = k / 7 * math.tau
        sphere(f"{ch.name}_pile{k}", 0.9, (math.cos(a) * 0.9, math.sin(a) * 0.9 + 0.4, 0.15), M,
               (1.4, 1.2, 0.55 + rnd.uniform(0, 0.25)), parent=rt, coll=ch.coll, seg=14)
    sphere(f"{ch.name}_pilec", 1.2, (0, 0.4, 0.4), M, (1.3, 1.3, 0.7), parent=rt, coll=ch.coll, seg=16)
    rt.scale = (max(s, 0.01),) * 3
    rt.keyframe_insert("scale", frame=1)
    last = max(s, 0.01)
    for t, sn in keys:
        rt.scale = (last,) * 3
        rt.keyframe_insert("scale", frame=F(t - 0.02))
        rt.scale = (sn * 1.15,) * 3
        rt.keyframe_insert("scale", frame=F(t + 0.1))
        rt.scale = (sn,) * 3
        rt.keyframe_insert("scale", frame=F(t + 0.24))
        last = sn
    return rt


def afro(ch, col, keys=()):
    """Big round hair ball on the head (head-local)."""
    ob = sphere(ch.name + "_afro", 1.0, (0, 0.25, 0.75), hair_mat(col), (1, 1, 0.9), parent=ch.head, coll=ch.coll, seg=24)
    ob.scale = (0.01,) * 3
    ob.keyframe_insert("scale", frame=1)
    last = 0.01
    for t, s in keys:
        ob.scale = (last, last, last * 0.9)
        ob.keyframe_insert("scale", frame=F(t - 0.02))
        ob.scale = (s * 1.15, s * 1.15, s)
        ob.keyframe_insert("scale", frame=F(t + 0.08))
        ob.scale = (s, s, s * 0.9)
        ob.keyframe_insert("scale", frame=F(t + 0.22))
        last = s
    return ob


def fwoomp(name, loc, t, s=1.0, snd=True, col="#ffe14a"):
    """The 'grow' burst: ring + streaks + sound."""
    rnd = random.Random(hash(name) % 991)
    Ms = mat("fw_" + col, hexc(col), 0.3, emit=hexc(col), estr=8.0)
    for i in range(8):
        a = i / 8 * math.tau
        st = sphere(f"{name}_s{i}", 0.1 * s, tuple(loc), Ms, seg=8)
        st.scale = (0.01,) * 3
        st.keyframe_insert("scale", frame=F(t - 0.03))
        st.keyframe_insert("location", frame=F(t - 0.03))
        st.scale = (1.4, 1.4, 1.4)
        st.keyframe_insert("scale", frame=F(t + 0.05))
        st.location = tuple(Vector(loc) + Vector((math.cos(a) * 1.5, rnd.uniform(-0.5, 0.5), math.sin(a) * 1.5)) * s)
        st.scale = (0.01,) * 3
        st.keyframe_insert("location", frame=F(t + 0.35))
        st.keyframe_insert("scale", frame=F(t + 0.35))
    if snd:
        sfx(t, "fwoomp")


def drop(name, ob, t, z=-0.8):
    """Object pops in at t."""
    ob.scale = (0.01,) * 3
    ob.keyframe_insert("scale", frame=F(t - 0.02))
    ob.scale = (1.2,) * 3
    ob.keyframe_insert("scale", frame=F(t + 0.08))
    ob.scale = (1,) * 3
    ob.keyframe_insert("scale", frame=F(t + 0.18))


# ------------------------------------------------------------------ the big rope: Eddie -> around the school -> flagpole
def school_loop_pts():
    pts = []
    for z in (7.0, 10.0, 13.0):
        pts += [(-0.5, 3.6, z), (-12.8, 3.6, z), (-13.6, 13.6, z), (-35.0, 13.8, z), (-35.4, 26.2, z),
                (35.4, 26.2, z + 0.6), (35.0, 13.8, z + 0.8), (13.6, 13.6, z + 0.9), (12.8, 3.6, z + 1.0), (0.5, 3.6, z + 1.0)]
    return pts


def big_rope(keys, e_pos=EC):
    head = (e_pos[0], e_pos[1] + 0.8, e_pos[2] + 5.0)
    pts = [head, (head[0], head[1] + 2.0, head[2] + 3.0), (0, -3, 9.0), (0, 2.0, 7.2)]
    pts += school_loop_pts()
    pts += [(-6, 0.5, 13.0), (-11.0, -1.0, 9.0), (POLE[0] + 1.5, POLE[1] - 1.0, 4.6)]
    pts += helix((POLE[0], POLE[1] - 0.6), 1.45, 4.0, 1.0, 3.5, n_per=8, phase=0.0)
    return rope("bigrope", pts, 0.55, HAIR_E, keys)


def flagpole():
    Mp = mat("pole_steel", hexc("#d8dce2"), 0.25, metal=0.8)
    cyl("flagpole", 0.22, 19.0, (POLE[0], POLE[1], 9.5), Mp, 16)
    sphere("flag_ball", 0.4, (POLE[0], POLE[1], 19.2), mat("gold", hexc("#e2b23a"), 0.3, metal=0.6), seg=12)
    box("flag", (0.08, 4.4, 2.8), (POLE[0], POLE[1] - 2.3, 17.2), mat("flag_red", hexc("#d9302a"), 0.6), 0.02)
    box("flag_base", (2.2, 2.2, 0.5), (POLE[0], POLE[1], 0.25), mat("step_grey", hexc("#bdbab2"), 0.8), 0.05)


# ------------------------------------------------------------------ sets + props
def town_set():
    town_scene()
    W.sun(4.0, rot=(50, 0, 25))
    flagpole()


def shop(name, x, y, w=14, h=10, color="#f2c14e", sign=None):
    box(name, (w, 10, h), (x, y + 5, h / 2), mat(name + "_wall", hexc(color), 0.7), 0.1)
    box(name + "_roof", (w + 1, 11, 1.0), (x, y + 5, h + 0.5), mat("roof_dark", hexc("#6a3b2f"), 0.7), 0.1)
    box(name + "_door", (2.6, 0.3, 5.0), (x, y - 0.05, 2.5), mat("door_brown", hexc("#6b4226"), 0.5), 0.05)
    for sx in (-1, 1):
        box(name + f"_win{sx}", (3.2, 0.2, 2.8), (x + sx * w * 0.3, y - 0.05, 4.0),
            mat("win_blue", hexc("#9fd3f2"), 0.1, emit=hexc("#9fd3f2"), estr=0.4), 0.05)
    if sign:
        card(name + "_sign", w * 0.75, w * 0.75 * 0.286, (x, y - 0.25, h - 1.7), img_mat(sign, os.path.join(TEX, sign + ".png"), 0.5), "-Y")


def barber_shop():
    shop("barber", BARB[0], BARB[1], 14, 10, "#f4f1ea", "barber_sign")
    # striped barber pole
    for k in range(6):
        cyl(f"bpole{k}", 0.4, 0.5, (BARB[0] + 6.0, BARB[1] - 0.6, 2.0 + k * 0.5),
            mat("bp_red" if k % 2 else "bp_white", hexc("#d9302a" if k % 2 else "#f8f8f8"), 0.4), 16)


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


def broccoli(name, parent, coll=None):
    root = empty(name, (0, -0.4, -2.35), parent=parent, coll=coll)
    cyl(name + "_st", 0.16, 0.9, (0, 0, 0), mat("broc_stem", hexc("#8fcf5a"), 0.6), 12, parent=root, coll=coll)
    Mg = mat("broc_head", hexc("#2f8f2f"), 0.8)
    for k, (x, y, z) in enumerate(((0, 0, 0.6), (0.3, 0, 0.5), (-0.3, 0, 0.5), (0, 0.28, 0.5), (0, -0.28, 0.5))):
        sphere(f"{name}_h{k}", 0.3, (x, y, z), Mg, parent=root, coll=coll, seg=12)
    return root


def paper(name, parent, tex=None, coll=None, s=1.0, loc=(0, -0.5, -2.4)):
    M = img_mat(tex, os.path.join(TEX, tex + ".png"), 0.6) if tex else mat("paper_white", hexc("#f8f8f2"), 0.7)
    return card(name, 1.6 * s, 2.0 * s, loc, M, "-Y", parent=parent, coll=coll)


def messy_room():
    world((0.85, 0.9, 1.0), 0.4)
    box("mr_floor", (24, 24, 0.4), (0, 0, -0.2), planks("floor_wood"), 0)
    Mw = mat("mr_wall", hexc("#c4d0e8"), 0.85)
    box("mr_back", (24, 0.4, 13), (0, 8, 6.5), Mw, 0)
    box("mr_left", (0.4, 24, 13), (-10, 0, 6.5), Mw, 0)
    box("mr_right", (0.4, 24, 13), (10, 0, 6.5), Mw, 0)
    box("mr_bed", (6, 9, 2.2), (-6, 3, 1.1), mat("bed_blue", hexc("#3f6fd0"), 0.7), 0.2)
    box("mr_pillow", (4.4, 1.8, 0.8), (-6, 6.6, 2.5), mat("pillow", hexc("#f4f4f0"), 0.7), 0.3)
    box("mr_door", (3.4, 0.3, 7.0), (6.0, 7.8, 3.5), mat("door_brown", hexc("#6b4226"), 0.5), 0.05)
    rnd = random.Random(4)
    cols = ["#d9453a", "#f2c14e", "#4fbf5a", "#9b8fd6", "#f59bb5", "#3f7fd9", "#ffffff"]
    for k in range(16):
        box(f"mr_junk{k}", (rnd.uniform(0.8, 2.0), rnd.uniform(0.8, 2.0), rnd.uniform(0.2, 0.6)),
            (rnd.uniform(-8, 8), rnd.uniform(-6, 6), 0.25), mat("junk" + str(k % 7), hexc(cols[k % 7]), 0.6), 0.1,
            rot=(0, 0, rnd.uniform(0, 90)))
    for k in range(4):
        sphere(f"mr_ball{k}", 0.5, (rnd.uniform(-7, 7), rnd.uniform(-6, 5), 0.5), mat("junk" + str(k % 7), hexc(cols[k % 7]), 0.6), seg=14)
    light("mr_key", "AREA", (0, -2, 12.5), 7000, (1.0, 0.97, 0.92), 12, target=(0, 0, 0))
    light("mr_fill", "AREA", (0, -14, 7), 2500, (0.95, 0.97, 1.0), 10, target=(0, 2, 3))


# ------------------------------------------------------------------ cast
def ed(t0, t1, expr="neutral", p=EC, rot=0.0, L=0.0, keys=(), pl=0.0, pkeys=()):
    E = eddie(t0, t1, expr)
    E.pose(t0, loc=p, rot=rot)
    mane(E, HAIR_E, L, keys)
    if pl or pkeys:
        pile(E, HAIR_E, pl, pkeys)
    return E


def leo_at(t0, t1, expr="neutral", p=LC, rot=0.0):
    L = leo(t0, t1, expr)
    L.pose(t0, loc=p, rot=rot)
    return L


def fred(t0, t1, expr="smug", p=FRED_ST, rot=0.0, L=0.0, keys=(), pl=0.0, pkeys=()):
    Fd = chars.Char("Fred", skin="#e9c9a8", shirt="#4b2a7a", pants="#1b1b1b", hair="slick", hair_color=HAIR_F, face="villain",
                    sleeves="long", vneck="#f2f2f2")
    _live(Fd, t0, t1, expr)
    Fd.pose(t0, loc=p, rot=rot)
    box("Fred_mask", (1.36, 0.1, 0.34), (0, -0.62, 0.12), mat("mask_black", hexc("#151515"), 0.5), 0.04, parent=Fd.head, coll=Fd.coll)
    mane(Fd, HAIR_F, L, keys)
    if pl or pkeys:
        pile(Fd, HAIR_F, pl, pkeys)
    return Fd


def granny(t0, t1, expr="smug", p=(0, -30, 0), rot=0.0):
    G = chars.Char("Granny", skin="#f2dcc8", shirt="#9a6ad6", pants="#6a5a8a", hair="bun", hair_color="#dcdcdc",
                   face="girl", sleeves="long", extras=("glasses",))
    _live(G, t0, t1, expr)
    G.pose(t0, loc=p, rot=rot)
    return G


def mom(t0, t1, expr="angry", p=(5.5, 5.0, 0), rot=0.0):
    M = chars.Char("Mom", skin="#f1dfc6", shirt="#e8579a", pants="#3a3a6a", hair="bob", hair_color="#7c4426", face="girl")
    _live(M, t0, t1, expr)
    M.pose(t0, loc=p, rot=rot)
    return M


def barber(t0, t1, expr="grin", p=(BARB[0] - 2.5, BARB[1] - 3.0, 0), rot=10):
    B = chars.Char("Barber", skin="#c99a72", shirt="#f4f4f2", pants="#22232a", hair="tophat", hair_color="#151515", face="mustache")
    _live(B, t0, t1, expr)
    B.pose(t0, loc=p, rot=rot)
    return B


def cop(i, t0, t1, expr="worried", p=(0, 0, 0), rot=0.0):
    C = chars.kid(70 + i, shirt="#2a4fa0", pants="#1e2a4a", hair="cap", hair_color="#1e2a4a")
    _live(C, t0, t1, expr)
    C.pose(t0, loc=p, rot=rot)
    return C


def crowd_pts(center, r0, r1, n, a0, a1, seed=1):
    rnd = random.Random(seed)
    out = []
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * (i + 0.5) / n + rnd.uniform(-6, 6))
        r = rnd.uniform(r0, r1)
        out.append((center[0] + math.cos(a) * r, center[1] + math.sin(a) * r, 0.0))
    return out


def person_src(name, i, t0, t1, mode):
    src = D.collections.new(name)
    k = chars.kid(i, coll=src)
    k.pose(t0, loc=(0, 0, 0), rot=0)
    k.blink(t0, t1)
    if mode == "watch":
        k.face(t0, "happy" if i % 2 else "smile")
        k.nod(t0 + 0.2 + (i % 3) * 0.1, 2, 10)
    elif mode == "cheer":
        k.face(t0, "joy")
        k.act(t0, "cheer")
        k.jump(t0 + (i % 3) * 0.1, 1.2, 0.45)
        k.jump(t0 + 0.6 + (i % 3) * 0.1, 1.2, 0.45)
    elif mode == "scared":
        k.face(t0, "scream")
        k.panic(t0, t1)
    return src


def people(t0, t1, mode, pts, look=None, seed=0):
    srcs = [person_src(f"P_{mode}{j}", 500 + j * 3, t0, t1, mode) for j in range(4)]
    rnd = random.Random(seed)
    obs = []
    for k, p in enumerate(pts):
        r = facing(p, look) if look else 0
        obs.append(instance(f"pp{mode}{k}", srcs[rnd.randrange(4)], p, rot=(0, 0, r + rnd.uniform(-12, 12))))
    return obs


def flee(obs, t0, t1, d=14.0, seed=5):
    rnd = random.Random(seed)
    for ob in obs:
        p = Vector(ob.location)
        dirv = Vector((p.x, p.y + 30, 0))
        if dirv.length < 0.1:
            dirv = Vector((1, 0, 0))
        dirv.normalize()
        ob.keyframe_insert("location", frame=F(t0))
        ob.location = p + dirv * d * rnd.uniform(0.7, 1.2)
        ob.keyframe_insert("location", frame=F(t1))
        set_interp(ob, "location", F(t0), "LINEAR")


def ck(cam, t, loc, tgt, lens=24, fstop=8, ease=None):
    cam.key(t, loc, tgt, lens=lens, focus=tgt, fstop=fstop, ease=ease)


def head_of(p, z=4.8):
    return (p[0], p[1], p[2] + z)


# lie times
T_LEO = T(75)                    # Fwoomp after "Yes." to Leo
T_F1, T_F2 = T(90), T(94)        # Fred's two Fwoomps
T_E1, T_E2, T_E3 = T(137), T(142), T(149)
T_END = T(184)

# Eddie's hair state at the climax (mane length + pile size)
E_CLIMAX_KEYS = [(T_E1, 4.6), ]
E_PILE_KEYS = [(T_E2, 1.2), (T_E3, 2.4)]
F_KEYS = [(T_F1, 3.0), (T_F2, 4.6)]
F_PILE = [(T_F2, 1.3)]


# ================================================================== HOOK
@S(1, 0, 3, "HOOK: low angle, Eddie big in front, his hair goes up and wraps three times around the school, Fred tied to the flagpole")
def s01(t0, t1):
    town_set()
    E = ed(t0, t1, "shock", L=4.6, pl=1.5)
    E.act(t0, "hands_head", 1.0)
    big_rope([(t0, 0.93), (t1, 1.0)])
    Fd = fred(t0, t1, "furious", p=FREDP, L=4.6)
    Fd.pose(t0, armL=(10, -8), armR=(10, -8))
    cam = Cam()
    ck(cam, t0, (3.4, -23.5, 2.2), (0.3, -12, 7.2), lens=18, fstop=11)
    ck(cam, t1, (2.6, -21.5, 2.6), (0.2, -12, 6.8), lens=20, fstop=11)
    cam.crash(t0, 15, 18, 0.14)
    cam.handheld(1.3)
    sfx(0.0, "fwoomp")
    sfx(0.05, "whoosh", 0.7)


@S(2, 3, 9, "every time you tell a lie: a kid with a cookie jar, chocolate on his mouth, says 'I didn't'")
def s02(t0, t1):
    town_set()
    p = (-4, -32, 0)
    K = townie(3, t0, t1, "smug")
    K.pose(t0, loc=p, rot=-10)
    K.act(t0, "hold")
    jar = cyl("jar", 0.7, 1.4, (0, -0.9, -2.0), mat("jar_glass", (0.85, 0.92, 1.0), 0.05, alpha=0.35), 20, parent=K.shR)
    for k in range(3):
        cyl(f"cookie{k}", 0.4, 0.12, (0.1 * k, -0.9, -2.3 + k * 0.2), mat("cookie", hexc("#b97a3c"), 0.8), 16, parent=K.shR)
    sphere("choco", 0.12, (0.18, -0.62, -0.28), mat("choc", hexc("#4a2a14"), 0.6), (1.6, 0.5, 0.8), parent=K.head)
    lips(K, t0, t1)
    K.shake(t0 + 0.3, 3, 14)
    cam = Cam()
    cam.push(t0, t1, head_of(p, 4.2), 6.5, 5.0, yaw=-14, pitch=2, lens=26, fstop=4, yaw1=-4)
    cam.handheld(1.0)


@S(3, 9, 14, "your hair grows a foot: FWOOMP, his hair shoots down his back")
def s03(t0, t1):
    town_set()
    p = (-4, -32, 0)
    K = townie(3, t0, t1, "smug")
    K.pose(t0, loc=p, rot=-10)
    tg = t0 + 0.25
    mane(K, "#3a2a1a", 0.0, [(tg, 2.4)])
    K.face(tg + 0.05, "shock")
    K.act(tg + 0.05, "shock")
    fwoomp("fw3", head_of(p, 5.0), tg, 1.0)
    cam = Cam()
    cam.push(t0, t1, head_of(p, 3.4), 7.5, 6.6, yaw=-60, pitch=4, lens=24, fstop=5, yaw1=-95)
    cam.crash(tg, 22, 28, 0.1)
    cam.handheld(1.3)


@S(4, 14, 18, "And my hair was: Eddie close-up, terror, his hair rising out of frame")
def s04(t0, t1):
    town_set()
    E = ed(t0, t1, "terror", L=4.6, pl=2.4)
    big_rope([(t0, 1.0)])
    E.pose(t0, head=(0, -14, 0))
    E.act(t0, "hands_head", 0.9)
    cam = Cam()
    cam.push(t0, t1, head_of(EC, 4.6), 6.0, 4.4, yaw=-8, pitch=-6, lens=26, fstop=4, pitch1=-14)
    cam.handheld(1.2)


@S(5, 18, 23, "wrapped around the whole school!: high aerial orbit, three loops of hair around the school")
def s05(t0, t1):
    town_set()
    E = ed(t0, t1, "terror", L=4.6, pl=2.4)
    E.act(t0, "hands_head")
    big_rope([(t0, 1.0)])
    fred(t0, t1, "furious", p=FREDP, L=4.6)
    cam = Cam()
    cam.orbit(t0, t1, (0, 8, 6), 70, -30, -5, pitch=42, lens=22, steps=3, fstop=16)
    cam.handheld(0.6)
    sfx(t0, "whoosh", 0.8)


# ================================================================== SOCIETY
@S(6, 23, 28, "You see, nobody here lies: street of townsfolk with neat short hair, nodding")
def s06(t0, t1):
    town_set()
    pts = crowd_pts((0, -34, 0), 3, 11, 14, 200, 340, seed=6)
    people(t0, t1, "watch", pts, look=(0, -60, 0), seed=6)
    cam = Cam()
    cam.push(t0, t1, (0, -38, 3.5), 16, 11, yaw=-12, pitch=6, lens=22, fstop=11, yaw1=10)
    cam.handheld(0.8)


@S(7, 28, 35, "Barbers are the richest people in town: barber with a money bag, cash raining")
def s07(t0, t1):
    town_set()
    barber_shop()
    B = barber(t0, t1, "grin")
    p = (BARB[0] - 2.5, BARB[1] - 3.0, 0)
    B.act(t0, "cheer", 0.8)
    bag("bbag", parent=B.shR, loc=(0, 0, -2.9), s=0.8)
    box("b_scissor", (0.12, 0.9, 0.12), (0, -0.4, -2.3), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 0.02, parent=B.shL)
    money_rain("cash7_", (p[0], p[1] - 1, 0), t0, t1, n=24, spread=5, h=8)
    B.jump(t0 + 0.4, 0.8, 0.5)
    cam = Cam()
    cam.push(t0, t1, head_of(p, 3.0), 14, 10, yaw=10, pitch=4, lens=22, fstop=8, yaw1=-4)
    cam.handheld(0.9)
    sfx(t0 + 0.1, "cashier", 0.8)
    sfx(t0 + 0.7, "coin", 0.6)


@S(8, 35, 43, "Kids who say 'My dog ate my homework': kid at the teacher's desk, his hair puffs into a giant afro")
def s08(t0, t1):
    world((0.85, 0.9, 1.0), 0.45)
    R = W.classroom_day(board="chalk_boring.png")
    Tch = chars.teacher()
    _live(Tch, t0, t1, "sus")
    Tch.pose(t0, loc=(-9.8, 6.5, 0), rot=facing((-9.8, 6.5), (-5.5, 3.5)))
    Tch.act(t0, "cross")
    p = (-5.5, 3.5, 0)
    K = townie(5, t0, t1, "smile")
    K.pose(t0, loc=p, rot=facing(p, (-1.0, 10.5)) - 35)
    lips(K, t0, T(42))
    tg = T(42) + 0.05
    afro(K, "#2a1d16", [(tg, 2.2)])
    fwoomp("fw8", head_of(p, 6.0), tg, 1.2)
    K.face(tg + 0.1, "shock")
    Tch.face(tg + 0.1, "smug")
    cam = Cam()
    ck(cam, t0, (-2.4, 9.6, 6.0), (-5.8, 3.8, 5.4), lens=22, fstop=6)
    ck(cam, t1, (-2.8, 9.0, 6.4), (-5.8, 3.8, 5.8), lens=24, fstop=6)
    cam.crash(tg, 24, 30, 0.1)
    cam.handheld(0.9)


@S(9, 43, 48, "can't fit through the door: the afro jams in the school doorway, BONK")
def s09(t0, t1):
    town_set()
    p0, p1 = (-1.8, 4.0, 0), (-1.8, 8.6, 0)
    K = townie(5, t0, t1, "determined")
    K.pose(t0, loc=p0, rot=180)
    K.walk(t0, t0 + 0.4, p0, p1, rate=3.0)
    afro(K, "#2a1d16", [(t0 - 1.0, 2.2)])
    tb = t0 + 0.42
    K.pose(tb, loc=p1)
    K.pose(tb + 0.12, loc=(p1[0], p1[1] - 0.8, 0), torso=(0, -14, 0))
    K.face(tb, "furious")
    K.act(tb + 0.15, "push")
    K.wiggle(tb + 0.3, t1, "armL", (15, 10), 8, (90, -8))
    K.wiggle(tb + 0.3, t1, "armR", (15, 10), 8.5, (90, -8))
    sfx(tb, "bonk")
    cam = Cam()
    ck(cam, t0, (9.0, -3.0, 5.0), (-1.8, 7.0, 5.5), lens=22, fstop=8)
    ck(cam, t1, (8.0, -1.0, 5.4), (-1.8, 8.0, 5.8), lens=24, fstop=8)
    cam.handheld(1.0)


@S(10, 48, 53, "And Grandma says she's twenty-nine: grandma wink close-up, Fwoomp")
def s10(t0, t1):
    town_set()
    p = (6, -27, 0)
    G = granny(t0, t1, "smug", p=p, rot=-20)
    lips(G, t0, T(53))
    G.face(T(52), "wink")
    tg = T(52) + 0.3
    fwoomp("fw10", head_of(p, 5.0), tg, 1.0)
    G.act(t0, "cross")
    cam = Cam()
    cam.push(t0, t1, head_of(p, 4.4), 7.0, 5.4, yaw=-20, pitch=2, lens=26, fstop=4, yaw1=-10)
    cam.handheld(0.8)


def braid(prefix, p, length, t_keys=None):
    head = (p[0] - 0.6, p[1], p[2] + 4.8)
    pts = [head, (p[0] - 1.6, p[1], 3.0), (p[0] - 2.8, p[1], 0.5)]
    x = p[0] - 4.0
    while x > p[0] - length:
        pts.append((x, p[1] + 0.25 * math.sin(x * 0.7), 0.45))
        x -= 2.0
    ob = rope(prefix, pts, 0.42, "#dcdcdc", t_keys)
    return ob


@S(11, 53, 61, "so her braid is longer than the bus: wide, grandma walks, her braid runs past the whole bus")
def s11(t0, t1):
    town_set()
    p0, p1 = (5.0, -33.0, 0), (6.2, -33.0, 0)
    G = granny(t0, t1, "smug", p=p0, rot=-90)
    G.walk(t0, t1, p0, p1, rate=2.0)
    braid("braid11", p0, 19.0)
    bus("bus11", (-3.0, -26.0, 0))
    cam = Cam()
    ck(cam, t0, (-2, -55, 10), (-1, -30, 1.5), lens=16, fstop=11)
    ck(cam, t1, (0, -53, 9), (0, -30, 1.8), lens=17, fstop=11)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "whoosh", 0.5)


# ================================================================== MY LIE
def class_set(t0, t1, kids=8):
    world((0.85, 0.9, 1.0), 0.45)
    R = W.classroom_day(board="chalk_joke.png")
    ks = []
    desks = [d for d in R["desks"] if d not in (E_DESK, L_DESK)]
    for i, d in enumerate(desks[:kids]):
        k = townie(i, t0, t1)
        W.sit(k, t0, d)
        k.desk = d
        ks.append(k)
    return R, ks


def eddie_desk(t0, t1, expr="smile", L=0.0, keys=()):
    E = eddie(t0, t1, expr)
    W.sit(E, t0, E_DESK)
    mane(E, HAIR_E, L, keys)
    return E


def leo_desk(t0, t1, expr="happy", drawing=True):
    L = leo(t0, t1, expr)
    W.sit(L, t0, L_DESK)
    L.pose(t0, rot=150, armR=(95, -20), armL=(95, 20))
    if drawing:
        paper("leo_draw", L.hip, "leo_drawing", L.coll, 0.85, loc=(0, -0.75, 1.0))
        L.pose(t0, armR=(70, -14), armL=(70, -14))
    return L


@S(12, 61, 64, "I never lie: Eddie at his desk, proud, hands on hips")
def s12(t0, t1):
    R, ks = class_set(t0, t1)
    E = eddie_desk(t0, t1, "smug")
    E.pose(t0, armL=(30, 70), armR=(30, 70), head=(0, -8, 0))
    E.nod(t0 + 0.15, 2, 10)
    sx, sy, sz = W.seat_pos(E_DESK)
    cam = Cam()
    cam.push(t0, t1, (sx, sy, sz + 4.6), 7.0, 5.6, yaw=190, pitch=4, lens=26, fstop=4, yaw1=178)
    cam.handheld(0.8)


@S(13, 64, 70, "Then Leo showed me his drawing: Leo turns, holds up a terrible crayon dog; insert push")
def s13(t0, t1):
    R, ks = class_set(t0, t1)
    E = eddie_desk(t0, t1, "neutral")
    L = leo_desk(t0, t1, "joy")
    L.pose(t0, armR=(20, -10), armL=(20, -10))
    L.pose(t0 + 0.3, armR=(70, -14), armL=(70, -14))
    look_at(E, t0 + 0.2, (7.5, 5, 5))
    lx, ly, lz = W.seat_pos(L_DESK)
    cam = Cam()
    ck(cam, t0, (lx - 1.5, ly + 7.5, lz + 6.0), (lx - 1.0, ly - 0.5, lz + 4.0), lens=24, fstop=6)
    ck(cam, t1, (lx - 2.0, ly + 5.0, lz + 5.2), (lx - 0.8, ly - 0.8, lz + 3.6), lens=28, fstop=5)
    cam.handheld(0.8)
    sfx(t0 + 0.3, "paper", 0.7)


@S(14, 70, 74, "Do you like it?: Leo close-up, hopeful, big eyes")
def s14(t0, t1):
    R, ks = class_set(t0, t1, kids=4)
    E = eddie_desk(t0, t1, "neutral")
    L = leo_desk(t0, t1, "happy")
    lips(L, t0, t1)
    lx, ly, lz = W.seat_pos(L_DESK)
    cam = Cam()
    cam.push(t0, t1, (lx, ly, lz + 4.7), 5.6, 4.4, yaw=150, pitch=2, lens=26, fstop=4)
    cam.handheld(0.8)


@S(15, 74, 75, "Yes.: Eddie close-up, forced smile, sweating")
def s15(t0, t1):
    R, ks = class_set(t0, t1, kids=4)
    E = eddie_desk(t0, t1, "grin")
    E.face(t0, eyes="half", mouth="grimace")
    lips(E, t0, t1)
    sx, sy, sz = W.seat_pos(E_DESK)
    cam = Cam()
    cam.push(t0, t1, (sx, sy, sz + 4.7), 5.0, 4.0, yaw=200, pitch=0, lens=28, fstop=4)
    cam.handheld(1.0)


@S(16, 75, 76, "Fwoomp!: his hair blasts down to the floor, crash zoom")
def s16(t0, t1):
    R, ks = class_set(t0, t1, kids=4)
    E = eddie_desk(t0, t1, "grin", 0.0, [(T_LEO, 4.4)])
    E.face(T_LEO + 0.05, "shock")
    E.act(T_LEO + 0.05, "shock")
    sx, sy, sz = W.seat_pos(E_DESK)
    fwoomp("fw16", (sx, sy, sz + 5.2), T_LEO, 1.1)
    cam = Cam()
    cam.push(t0, t1, (sx, sy, sz + 3.0), 9.0, 7.5, yaw=235, pitch=6, lens=22, fstop=6)
    cam.crash(T_LEO, 20, 28, 0.08)
    cam.handheld(1.6)


@S(17, 76, 80, "The whole class laughed: kids point and laugh, Eddie with floor-length hair slumps")
def s17(t0, t1):
    R, ks = class_set(t0, t1, kids=8)
    E = eddie_desk(t0, t1, "cry", 4.4)
    E.act(t0, "hands_head", 0.8)
    L = leo_desk(t0, t1, "joy", drawing=True)
    laugh(L, t0, t1, rate=5.0)
    for i, k in enumerate(ks):
        laugh(k, t0, t1, rate=4.5 + (i % 3) * 0.6)
        k.pose(t0 + 0.1, rot=180 + (25 if k.desk[0] < E_DESK[0] else -25))
        k.act(t0 + 0.05 * i, "point" if i % 2 else "hands_head", 0.8)
    sx, sy, sz = W.seat_pos(E_DESK)
    cam = Cam()
    ck(cam, t0, (1.0, 12.8, 7.6), (2.0, 1.0, 4.4), lens=18, fstop=11)
    ck(cam, t1, (2.0, 12.0, 7.2), (2.2, 1.5, 4.6), lens=19, fstop=11)
    cam.handheld(1.0)
    sfx(t0, "kids_laugh", 0.9)


# ================================================================== FIBBING FRED
@S(18, 80, 86, "Then Fibbing Fred robbed the bank: doors burst open, Fred runs out with a money bag")
def s18(t0, t1):
    town_set()
    doors = bank()
    open_doors(doors, t0 + 0.05)
    p0, p1 = (0, -60.5, 0.6), (0.5, -52.0, 0)
    Fd = fred(t0, t1, "smug", p=p0, rot=180)
    Fd.run(t0 + 0.1, t1, p0, p1, rate=3.4)
    bag("fbag18", parent=Fd.shR, loc=(0, 0, -2.9), s=0.8)
    cam = Cam()
    ck(cam, t0, (6, -40, 5.5), (0, -58, 4.5), lens=22, fstop=8)
    ck(cam, t1, (5, -42, 5.0), (0.5, -53, 4.0), lens=24, fstop=8)
    cam.crash(t0 + 0.05, 20, 24, 0.12)
    cam.handheld(1.1)
    sfx(t0 + 0.05, "door")
    sfx(t0 + 0.2, "alarm", 0.5, dur=1.5)


def fred_street(t0, t1, expr="smug", L=0.0, keys=(), pl=0.0, pkeys=(), with_bag=True):
    town_set()
    bank()
    Fd = fred(t0, t1, expr, p=FRED_ST, rot=0, L=L, keys=keys, pl=pl, pkeys=pkeys)
    if with_bag:
        bag("fbag", parent=Fd.shR, loc=(0, 0, -2.9), s=0.8)
        Fd.pose(t0, armR=(8, 18))
    return Fd


def cops_pair(t0, t1, expr="angry"):
    c1 = cop(1, t0, t1, expr, p=(-3.0, -40.0, 0), rot=facing((-3, -40), FRED_ST))
    c2 = cop(2, t0, t1, expr, p=(3.2, -40.5, 0), rot=facing((3.2, -40.5), FRED_ST))
    for c in (c1, c2):
        c.act(t0, "point", 0.9)
    return c1, c2


@S(19, 86, 90, "I'm not a robber!: Fred close, smug, to the cops")
def s19(t0, t1):
    Fd = fred_street(t0, t1, "smug")
    lips(Fd, t0, t1, "shout")
    Fd.act(t0, "shrug")
    cam = Cam()
    cam.push(t0, t1, head_of(FRED_ST, 4.4), 6.0, 4.8, yaw=14, pitch=2, lens=26, fstop=4, yaw1=4)
    cam.handheld(1.0)


@S(20, 90, 91, "Fwoomp!: his hair shoots down his back")
def s20(t0, t1):
    Fd = fred_street(t0, t1, "smug", 0.0, [(T_F1, 3.0)])
    Fd.face(T_F1 + 0.05, "shock")
    fwoomp("fw20", head_of(FRED_ST, 5.2), T_F1, 1.0)
    cam = Cam()
    cam.push(t0, t1, head_of(FRED_ST, 3.0), 8.0, 7.2, yaw=150, pitch=4, lens=24, fstop=5, yaw1=140)
    cam.crash(T_F1, 20, 26, 0.08)
    cam.handheld(1.4)


@S(21, 91, 94, "This isn't money!: Fred holds up the bag, dollar bills spilling")
def s21(t0, t1):
    Fd = fred_street(t0, t1, "grin", 3.0, with_bag=False)
    b = bag("fbag21", parent=Fd.shR, loc=(0, 0, -2.9), s=0.8)
    Fd.pose(t0, armR=(110, -45))
    lips(Fd, t0, t1, "shout")
    cops_pair(t0, t1, "angry")
    cam = Cam()
    cam.push(t0, t1, head_of(FRED_ST, 4.6), 9.0, 7.0, yaw=28, pitch=6, lens=24, fstop=6, yaw1=16)
    cam.handheld(1.0)


@S(22, 94, 95, "Fwoomp!: even longer, hair piles up at his feet")
def s22(t0, t1):
    Fd = fred_street(t0, t1, "grin", 3.0, [(T_F2, 4.6)], 0.0, F_PILE)
    fwoomp("fw22", head_of(FRED_ST, 5.2), T_F2, 1.1)
    cam = Cam()
    cam.push(t0, t1, head_of(FRED_ST, 2.6), 12.0, 10.0, yaw=125, pitch=10, lens=22, fstop=6)
    cam.crash(T_F2, 18, 24, 0.08)
    cam.handheld(1.3)


@S(23, 95, 102, "He swung his hair like a rope: Fred twirls a lasso of his own hair over his head")
def s23(t0, t1):
    Fd = fred_street(t0, t1, "furious", 4.6, (), 1.3)
    Fd.act(t0, "wave")
    Fd.pose(t0, armR=(170, 20))
    spin = empty("lasso_spin", head_of(FRED_ST, 7.4))
    rope("lasso23", ring((0, 0), 3.0, 3.0, 0, 18), 0.32, HAIR_F, closed=True, parent=spin)
    rope("lasso23s", [head_of(FRED_ST, 5.1), (0.4, -46.2, 6.4), (1.2, -47, 7.4), (3.0, -47, 7.4)], 0.32, HAIR_F)
    spin.keyframe_insert("rotation_euler", index=2, frame=F(t0))
    spin.rotation_euler[2] = math.radians(360 * (t1 - t0) * 1.6)
    spin.keyframe_insert("rotation_euler", index=2, frame=F(t1))
    set_interp(spin, "rotation_euler", F(t0), "LINEAR")
    cam = Cam()
    cam.push(t0, t1, head_of(FRED_ST, 5.0), 14.0, 11.0, yaw=-20, pitch=-6, lens=20, fstop=8, yaw1=10)
    cam.handheld(1.1)
    sfx(t0 + 0.1, "whoosh", 0.6)
    sfx(t0 + 0.5, "whoosh", 0.5)


@S(24, 102, 107, "He tied up the cops: two cops wrapped back to back in a coil of hair")
def s24(t0, t1):
    town_set()
    bank()
    c = (-6.0, -42.0)
    c1 = cop(1, t0, t1, "terror", p=(c[0] - 0.7, c[1], 0), rot=-90)
    c2 = cop(2, t0, t1, "scared", p=(c[0] + 0.7, c[1], 0), rot=90)
    for k in (c1, c2):
        k.pose(t0, armL=(0, -6), armR=(0, -6))
        k.wiggle(t0 + 0.4, t1, "head", (0, 12), 7, (0, 0))
    rope("coil24", helix(c, 1.75, 0.8, 3.6, 4.0, 12), 0.3, HAIR_F, [(t0, 0.0), (t0 + 0.4, 1.0)])
    rope("coil24s", [(c[0] + 1.75, c[1], 3.6), (c[0] + 4, c[1] - 1.5, 2.0), (FRED_ST[0] - 1, FRED_ST[1] + 0.5, 0.4)], 0.3, HAIR_F)
    Fd = fred(t0, t1, "smug", p=FRED_ST, rot=facing(FRED_ST, c), L=4.6, pl=1.3)
    Fd.act(t0, "cross")
    cam = Cam()
    cam.push(t0, t1, (c[0], c[1], 3.2), 9.0, 7.5, yaw=-55, pitch=8, lens=24, fstop=6, yaw1=-40)
    cam.handheld(1.0)
    sfx(t0 + 0.05, "rope")


@S(25, 107, 111, "He lassoed the bus: a hair lasso snaps around the bus and yanks it")
def s25(t0, t1):
    town_set()
    bank()
    Fd = fred(t0, t1, "furious", p=FRED_ST, rot=70, L=4.6, pl=1.3)
    Fd.act(t0, "reach")
    b = bus("bus25", (16, -40, 0), (0, 0, 0))
    tl = t0 + 0.3
    ring_ob = rope("lasso25", ring((0, 0), 5.8, 2.3, 2.6, 18), 0.32, HAIR_F, closed=True, parent=b)
    ring_ob.scale = (1.8, 1.8, 1)
    ring_ob.location = (0, 0, 5)
    ring_ob.keyframe_insert("scale", frame=F(tl - 0.15))
    ring_ob.keyframe_insert("location", frame=F(tl - 0.15))
    ring_ob.scale = (1, 1, 1)
    ring_ob.location = (0, 0, 0)
    ring_ob.keyframe_insert("scale", frame=F(tl))
    ring_ob.keyframe_insert("location", frame=F(tl))
    rope("lasso25s", [head_of(FRED_ST, 5.1), (4, -44, 6), (10, -42, 4), (10.2, -40, 2.6)], 0.32, HAIR_F)
    b.keyframe_insert("location", frame=F(tl + 0.05))
    b.location = (12.5, -40.5, 0)
    b.rotation_euler[2] = math.radians(-12)
    b.keyframe_insert("location", frame=F(t1))
    b.keyframe_insert("rotation_euler", index=2, frame=F(t1))
    cam = Cam()
    ck(cam, t0, (6.5, -59.5, 9.5), (6.0, -43, 2.6), lens=13, fstop=11)
    ck(cam, t1, (6.5, -58.5, 9.0), (6.5, -43, 2.6), lens=14, fstop=11)
    cam.handheld(1.1)
    sfx(tl - 0.1, "whoosh", 0.7)
    sfx(tl + 0.05, "rope")
    sfx(tl + 0.2, "crash", 0.5)


@S(26, 111, 115, "Nobody could stop him: Fred laughs, townsfolk run away screaming")
def s26(t0, t1):
    town_set()
    bank()
    Fd = fred(t0, t1, "joy", p=FRED_ST, rot=0, L=4.6, pl=1.3)
    laugh(Fd, t0, t1, rate=5)
    pts = crowd_pts(FRED_ST, 6, 11, 10, 20, 160, seed=9)
    obs = people(t0, t1, "scared", pts, look=FRED_ST, seed=9)
    flee(obs, t0, t1, 10)
    cam = Cam()
    cam.push(t0, t1, head_of(FRED_ST, 4.0), 9.0, 7.2, yaw=10, pitch=-4, lens=22, fstop=6, yaw1=-6)
    cam.handheld(1.2)
    sfx(t0, "crowd", 0.6)


# ================================================================== THE IDEA
@S(27, 115, 119, "Then I noticed something: Eddie close, thinking, eyes slide down")
def s27(t0, t1):
    town_set()
    E = ed(t0, t1, "sus", L=4.4)
    E.act(t0, "think")
    E.face(t0 + 0.5, "lookdown")
    cam = Cam()
    cam.push(t0, t1, head_of(EC, 4.6), 5.4, 4.2, yaw=12, pitch=0, lens=28, fstop=3.5, yaw1=4)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "ding", 0.5)


@S(28, 119, 122, "Lies make hair: insert, his long hair, he holds the end up")
def s28(t0, t1):
    town_set()
    E = ed(t0, t1, "sus", L=4.4, rot=150)
    E.pose(t0, armR=(60, -30), head=(0, 14, 25))
    cam = Cam()
    cam.push(t0, t1, (EC[0], EC[1], 3.4), 6.0, 4.8, yaw=170, pitch=6, lens=26, fstop=4)
    cam.handheld(0.9)
    sfx(t0, "sparkle", 0.5)


@S(29, 122, 126, "And hair makes rope: Eddie grins, Fred's lasso spinning in the background")
def s29(t0, t1):
    town_set()
    bank()
    E = ed(t0, t1, "grin", L=4.4, rot=180)
    E.act(t0, "fists")
    spin = empty("lasso_spin29", (FRED_ST[0], FRED_ST[1], 7.4))
    Fd = fred(t0, t1, "furious", p=FRED_ST, rot=0, L=4.6, pl=1.3)
    Fd.pose(t0, armR=(170, 20))
    rope("lasso29", ring((0, 0), 3.0, 3.0, 0, 18), 0.32, HAIR_F, closed=True, parent=spin)
    spin.keyframe_insert("rotation_euler", index=2, frame=F(t0))
    spin.rotation_euler[2] = math.radians(500)
    spin.keyframe_insert("rotation_euler", index=2, frame=F(t1))
    cam = Cam()
    cam.push(t0, t1, head_of(EC, 4.4), 6.0, 5.0, yaw=180 + 12, pitch=4, lens=26, fstop=4, yaw1=180)
    cam.handheld(0.9)


# ================================================================== LYING ON PURPOSE
@S(30, 126, 134, "So I lied as fast as I could: Eddie in the street, deep breath, determined")
def s30(t0, t1):
    town_set()
    E = ed(t0, t1, "determined", L=4.4)
    E.act(t0, "fists")
    L = leo_at(t0, t1, "worried")
    cam = Cam()
    cam.push(t0, t1, head_of(EC, 3.6), 9.0, 7.0, yaw=-14, pitch=2, lens=24, fstop=5, yaw1=4)
    cam.handheld(0.9)


@S(31, 134, 137, "I love broccoli!: holds up broccoli, disgusted face")
def s31(t0, t1):
    town_set()
    E = ed(t0, t1, "grin", L=4.4)
    E.pose(t0, armR=(110, -15))
    broccoli("broc", E.shR, E.coll)
    lips(E, t0, t1, "shout")
    E.face(t0 + 0.1, eyes="squint", mouth="grimace")
    cam = Cam()
    cam.push(t0, t1, head_of(EC, 4.2), 6.0, 4.8, yaw=-10, pitch=2, lens=26, fstop=4)
    cam.handheld(1.0)


@S(32, 137, 138, "Fwoomp!: hair pile appears at his feet")
def s32(t0, t1):
    town_set()
    E = ed(t0, t1, "shock", L=4.4, keys=[(T_E1, 4.6)], pkeys=[(T_E1, 1.0)])
    E.pose(t0, armR=(110, -15))
    broccoli("broc", E.shR, E.coll)
    fwoomp("fw32", head_of(EC, 5.2), T_E1, 1.1)
    cam = Cam()
    cam.push(t0, t1, head_of(EC, 2.4), 11.0, 9.5, yaw=145, pitch=8, lens=22, fstop=6)
    cam.crash(T_E1, 18, 24, 0.08)
    cam.handheld(1.4)


@S(33, 138, 142, "I did my homework!: Eddie points at a blank sheet, shouting")
def s33(t0, t1):
    town_set()
    E = ed(t0, t1, "grin", L=4.6, pl=1.0)
    E.pose(t0, armR=(110, -15))
    paper("hw", E.shR, None, E.coll, 0.9)
    lips(E, t0, t1, "shout")
    cam = Cam()
    cam.push(t0, t1, head_of(EC, 4.0), 7.0, 5.4, yaw=16, pitch=2, lens=26, fstop=4, yaw1=6)
    cam.handheld(1.0)


@S(34, 142, 143, "Fwoomp!: the pile doubles")
def s34(t0, t1):
    town_set()
    E = ed(t0, t1, "grin", L=4.6, pl=1.0, pkeys=[(T_E2, 1.8)])
    fwoomp("fw34", head_of(EC, 5.2), T_E2, 1.2)
    E.act(T_E2, "cheer")
    cam = Cam()
    cam.push(t0, t1, head_of(EC, 2.0), 13.0, 11.5, yaw=-150, pitch=14, lens=22, fstop=6)
    cam.crash(T_E2, 18, 24, 0.08)
    cam.handheld(1.4)


@S(35, 143, 148, "Leo is taller than me!: Eddie points at Leo, Leo's jaw drops")
def s35(t0, t1):
    town_set()
    E = ed(t0, t1, "smug", L=4.6, pl=1.8, rot=facing(EC, LC) * 0.5)
    E.act(t0, "point_l", 1.0)
    lips(E, t0, t1, "shout")
    L = leo_at(t0, t1, "confused", rot=facing(LC, EC) * 0.5)
    cam = Cam()
    ck(cam, t0, (2.0, -24.5, 4.2), (1.7, -14.5, 3.8), lens=24, fstop=6)
    ck(cam, t1, (2.0, -23.0, 4.4), (1.7, -14.5, 4.0), lens=26, fstop=6)
    cam.handheld(0.9)


@S(36, 148, 149, "Hey!: Leo close, furious")
def s36(t0, t1):
    town_set()
    L = leo_at(t0, t1, "furious", rot=-30)
    L.act(t0, "fists")
    lips(L, t0, t1, "shout")
    cam = Cam()
    cam.push(t0, t1, head_of(LC, 4.6), 4.6, 3.8, yaw=-24, pitch=0, lens=28, fstop=3.5)
    cam.crash(t0, 24, 30, 0.08)
    cam.handheld(1.4)


@S(37, 149, 150, "Fwoomp!: a mountain of hair, high shot")
def s37(t0, t1):
    town_set()
    E = ed(t0, t1, "joy", L=4.6, pl=1.8, pkeys=[(T_E3, 3.0)])
    E.act(T_E3, "cheer")
    fwoomp("fw37", head_of(EC, 5.4), T_E3, 1.4)
    L = leo_at(t0, t1, "shock", rot=-30)
    cam = Cam()
    cam.push(t0, t1, (EC[0], EC[1], 2.0), 16.0, 14.0, yaw=-20, pitch=40, lens=22, fstop=8)
    cam.crash(T_E3, 18, 22, 0.08)
    cam.handheld(1.3)


# ================================================================== THE WIN
@S(38, 150, 157, "I threw my hair around the school: aerial, the hair flies up and wraps around the school")
def s38(t0, t1):
    town_set()
    E = ed(t0, t1, "determined", L=4.6, pl=1.6)
    E.act(t0, "cheer")
    E.pose(t0 + 0.25, armL=(60, 30), armR=(60, 30), torso=(0, 10, 0))
    big_rope([(t0, 0.0), (t1, 0.82)])
    Fd = fred(t0, t1, "shock", p=(FREDP[0] + 2.0, FREDP[1] - 4.0, 0), rot=0, L=4.6)
    cam = Cam()
    ck(cam, t0, (20, -40, 22), (0, 4, 6), lens=20, fstop=16)
    ck(cam, t1, (34, -26, 30), (0, 8, 8), lens=20, fstop=16)
    cam.handheld(0.7)
    sfx(t0 + 0.05, "whoosh")
    sfx(t0 + 0.5, "rope", 0.6)
    sfx(t0 + 1.0, "whoosh", 0.7)


@S(39, 157, 163, "and tied Fred to the flagpole: the coil cinches Fred tight to the pole")
def s39(t0, t1):
    town_set()
    big_rope([(t0, 0.82), (t0 + 0.6, 1.0)])
    Fd = fred(t0, t1, "terror", p=FREDP, rot=0, L=4.6)
    Fd.pose(t0, armL=(10, -8), armR=(10, -8))
    Fd.wiggle(t0 + 0.6, t1, "head", (0, 14), 7, (0, 0))
    cam = Cam()
    cam.push(t0, t1, (FREDP[0], FREDP[1], 4.0), 13.0, 10.5, yaw=-24, pitch=6, lens=24, fstop=6, yaw1=-12)
    cam.handheld(1.1)
    sfx(t0 + 0.3, "rope")
    sfx(t0 + 0.6, "thud", 0.6)


@S(40, 163, 165, "Got him!: Eddie cheers, the crowd cheers, confetti")
def s40(t0, t1):
    town_set()
    E = ed(t0, t1, "joy", L=4.6, pl=1.6)
    E.act(t0, "cheer")
    E.jump(t0 + 0.05, 1.4, 0.5)
    big_rope([(t0, 1.0)])
    pts = crowd_pts(EC, 6, 11, 12, 20, 160, seed=12)
    people(t0, t1, "cheer", pts, look=EC, seed=12)
    confetti("cf40", head_of(EC, 6), (8, 8, 2), t0)
    cam = Cam()
    cam.push(t0, t1, head_of(EC, 3.4), 9.0, 7.0, yaw=8, pitch=0, lens=24, fstop=5)
    cam.handheld(1.2)
    sfx(t0, "cheer", 0.8)
    sfx(t0 + 0.05, "confetti", 0.6)


@S(41, 165, 175, "That's how my hair got wrapped around the whole school: callback to the hook, pull back high")
def s41(t0, t1):
    town_set()
    E = ed(t0, t1, "smug", L=4.6, pl=1.5)
    E.act(t0, "cross")
    big_rope([(t0, 1.0)])
    Fd = fred(t0, t1, "furious", p=FREDP, L=4.6)
    cam = Cam()
    ck(cam, t0, (2.6, -21.5, 2.6), (0.2, -12, 6.8), lens=20, fstop=11)
    ck(cam, t1, (14, -62, 40), (0, 6, 4), lens=22, fstop=16)
    cam.handheld(0.7)


# ================================================================== BUTTON
@S(42, 175, 178, "Then Mom asked: messy bedroom, Mom in the doorway, arms crossed")
def s42(t0, t1):
    messy_room()
    M = mom(t0, t1, "angry", p=(6.0, 5.5, 0), rot=facing((6, 5.5), (0, -2)))
    M.act(t0, "cross")
    E = eddie(t0, t1, "neutral")
    E.pose(t0, loc=(0, -2, 0), rot=facing((0, -2), (6, 5.5)))
    cam = Cam()
    ck(cam, t0, (-4, -13, 6.5), (3, 2, 3.5), lens=20, fstop=8)
    ck(cam, t1, (-3, -11.5, 6.0), (3, 2.5, 3.6), lens=21, fstop=8)
    cam.handheld(0.8)
    sfx(t0, "door", 0.6)


@S(43, 178, 183, "Did you clean your room?: Mom close-up, suspicious")
def s43(t0, t1):
    messy_room()
    p = (6.0, 5.5, 0)
    M = mom(t0, t1, "sus", p=p, rot=facing((6, 5.5), (0, -2)))
    M.act(t0, "cross")
    lips(M, t0, t1)
    cam = Cam()
    cam.push(t0, t1, head_of(p, 4.5), 5.6, 4.6, yaw=facing((6, 5.5), (0, -2)) + 10, pitch=2, lens=26, fstop=4)
    cam.handheld(0.8)


@S(44, 183, 184, "Yes.: Eddie close, innocent smile")
def s44(t0, t1):
    messy_room()
    p = (0, -2, 0)
    E = eddie(t0, t1, "grin")
    r = facing((0, -2), (6, 5.5))
    E.pose(t0, loc=p, rot=r)
    lips(E, t0, t1)
    cam = Cam()
    cam.push(t0, t1, head_of(p, 4.6), 4.8, 4.0, yaw=r - 10, pitch=0, lens=28, fstop=3.5)
    cam.handheld(0.9)


@S(45, 184, None, "Fwoomp.: hair blasts to the floor, Mom facepalms, crash zoom")
def s45(t0, t1):
    messy_room()
    p = (0, -2, 0)
    E = eddie(t0, t1, "grin")
    r = facing((0, -2), (6, 5.5))
    E.pose(t0, loc=p, rot=r)
    mane(E, HAIR_E, 0.0, [(T_END, 4.6)])
    E.face(T_END + 0.05, "shock")
    E.act(T_END + 0.05, "shock")
    fwoomp("fw45", head_of(p, 5.2), T_END, 1.1)
    M = mom(t0, t1, "angry", p=(6.0, 5.5, 0), rot=facing((6, 5.5), (0, -2)))
    M.act(t0 + 0.15, "facepalm")
    cam = Cam()
    cam.push(t0, t1, head_of(p, 3.6), 9.0, 8.0, yaw=r - 40, pitch=6, lens=22, fstop=6)
    cam.crash(T_END, 20, 26, 0.08)
    cam.handheld(1.4)
