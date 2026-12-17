"""breath: "In this town, you only have a superpower while you're holding your breath." Shots keyed to script words."""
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

# ------------------------------------------------------------------ layout (W.town: open street x -40..40, y -55..10)
GS = 6.0                         # giant scale (about 32 units tall, the school is ~26)
G0 = (0.0, -12.0, 0.0)           # giant stands here (faces -Y, toward the fountain)
FOUNT = (0.0, -42.0, 0.0)
EP = (14.0, -34.0, 0.0)          # Eddie at the climax
LP = (17.0, -36.5, 0.0)          # Leo at the climax
GMP = (-15.0, -33.0, 0.0)        # grandma at the climax
BE, BL = (0.0, -32.0, 0.0), (2.8, -32.6, 0.0)    # birthday: Eddie, Leo (face +Y)
GHEAD = (0.0, -12.0, 4.62 * GS)


def gtop(p=G0, z=4.62 * GS):
    return (p[0], p[1], p[2] + z)


def torus(name, R, r, loc, m, parent=None, coll=None, rot=(0, 0, 0), scale=(1, 1, 1), seg=20, ring=8):
    """Torus in the XZ plane (ring faces -Y)."""
    from rbx.core import _obj, _link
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


# ------------------------------------------------------------------ shoes + laces
def shoes(ch, kind="laced", color="#6b3f22", lace_len=1.0, untie=None, untied=False):
    """Shoes on both feet. kind laced | velcro. untie = {"L": t, "R": t} times the bows pop.
    Returns dict side -> list of long-lace pivots (for the step-on gag)."""
    Mshoe = mat(ch.name + "_shoe", hexc(color), 0.55)
    Msole = mat("sole_white", hexc("#f2f2f2"), 0.6)
    Mlace = mat("lace_white", hexc("#fbfbf6"), 0.5)
    Mvel = mat("velcro_grey", hexc("#2b2d33"), 0.9)
    out = {}
    for side, piv in (("L", ch.hpL), ("R", ch.hpR)):
        n = ch.name + "_shoe" + side
        box(n, (1.12, 1.55, 0.58), (0, -0.24, -1.74), Mshoe, 0.16, parent=piv, coll=ch.coll)
        box(n + "_sole", (1.16, 1.6, 0.14), (0, -0.24, -2.0), Msole, 0.05, parent=piv, coll=ch.coll)
        if kind == "velcro":
            for k, y in enumerate((-0.45, -0.85)):
                box(n + f"_v{k}", (1.24, 0.3, 0.14), (0, y, -1.42), Mvel, 0.03, parent=piv, coll=ch.coll)
            continue
        # criss-cross lace bars on top
        for k, y in enumerate((-0.35, -0.6, -0.85)):
            box(n + f"_x{k}", (0.6, 0.06, 0.05), (0, y, -1.44), Mlace, 0.01, parent=piv, coll=ch.coll, rot=(0, 0, 20 if k % 2 else -20))
        bow = empty(n + "_bow", (0, -0.55, -1.38), parent=piv, coll=ch.coll)
        sphere(n + "_knot", 0.11, (0, 0, 0), Mlace, parent=bow, coll=ch.coll, seg=10)
        k = lace_len ** 0.5
        for sx in (-1, 1):
            torus(n + f"_loop{sx}", 0.17 * k, 0.035 * k, (sx * 0.2 * k, 0, 0.04), Mlace, parent=bow, coll=ch.coll,
                  rot=(0, sx * 25, 0), scale=(1.25, 1, 0.75))
            box(n + f"_tail{sx}", (0.07, 0.06, 0.55 * lace_len ** 0.6), (sx * 0.12, -0.05, -0.27 * lace_len ** 0.6), Mlace, 0.01,
                parent=bow, coll=ch.coll, rot=(0, sx * 18, 0))
        # long loose laces (hidden until untied): pivots at the knot, strands along local -Y
        strands = []
        L = 1.6 * lace_len
        drop = math.degrees(math.atan2(0.6, L))
        for sx in (-1, 1):
            sp = empty(n + f"_sp{sx}", (sx * 0.08, -0.55, -1.42), parent=piv, coll=ch.coll)
            box(n + f"_str{sx}", (0.08, L, 0.05), (0, -L / 2, 0), Mlace, 0.01, parent=sp, coll=ch.coll)
            strands.append((sp, sx, drop))
        t = (untie or {}).get(side)
        if untied or (t is not None and t < -50):
            bow.scale = (0.01,) * 3
            for sp, sx, dr in strands:
                sp.rotation_euler = (math.radians(-dr), 0, math.radians(sx * 14))
        elif t is not None:
            bow.keyframe_insert("scale", frame=F(t - 0.03))
            bow.scale = (1.5,) * 3
            bow.keyframe_insert("scale", frame=F(t + 0.03))
            bow.scale = (0.01,) * 3
            bow.keyframe_insert("scale", frame=F(t + 0.1))
            for sp, sx, dr in strands:
                sp.scale = (1, 0.01, 1)
                sp.rotation_euler = (math.radians(70), 0, math.radians(sx * 40))
                sp.keyframe_insert("scale", frame=F(t))
                sp.keyframe_insert("rotation_euler", frame=F(t))
                sp.scale = (1, 1.1, 1)
                sp.rotation_euler = (math.radians(25), 0, math.radians(sx * 22))
                sp.keyframe_insert("scale", frame=F(t + 0.12))
                sp.keyframe_insert("rotation_euler", frame=F(t + 0.12))
                sp.scale = (1, 1, 1)
                sp.rotation_euler = (math.radians(-dr - 6), 0, math.radians(sx * 12))
                sp.keyframe_insert("scale", frame=F(t + 0.3))
                sp.keyframe_insert("rotation_euler", frame=F(t + 0.3))
                sp.rotation_euler = (math.radians(-dr), 0, math.radians(sx * 14))
                sp.keyframe_insert("rotation_euler", frame=F(t + 0.42))
        else:
            for sp, sx, dr in strands:
                sp.scale = (0.01,) * 3
        out[side] = strands
    return out


def sparkle(name, loc, t, s=1.0, n=10, col="#ffe14a"):
    """Magic burst where the power lands: a flash ring + stars flying out."""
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
    lt = light(name + "_fl", "POINT", tuple(Vector(loc) + Vector((0, -1, 1))), 0, (1.0, 0.92, 0.5), 1.0)
    lt.data.keyframe_insert("energy", frame=F(t - 0.03))
    lt.data.energy = 600 * s
    lt.data.keyframe_insert("energy", frame=F(t + 0.03))
    lt.data.energy = 0
    lt.data.keyframe_insert("energy", frame=F(t + 0.3))


def zap(name, ch, target, t, dur=0.16, s=1.0):
    """A thin magic line from the character's pointing hand to the target."""
    sc = bpy.context.scene
    sc.frame_set(F(t))
    hand = ch.shR.matrix_world @ Vector((0, 0, -2.15))
    tg = Vector(target)
    d = tg - hand
    Mz = mat("zap_yel", hexc("#fff3a0"), 0.3, emit=hexc("#ffe14a"), estr=14.0)
    piv = empty(name, tuple(hand))
    piv.rotation_mode = "QUATERNION"
    piv.rotation_quaternion = d.to_track_quat("Z", "Y")
    cyl(name + "_c", 0.06 * s, d.length, (0, 0, d.length / 2), Mz, 8, parent=piv)
    piv.scale = (1, 1, 0.01)
    piv.keyframe_insert("scale", frame=F(t - 0.05))
    piv.scale = (1, 1, 1)
    piv.keyframe_insert("scale", frame=F(t + 0.02))
    piv.keyframe_insert("scale", frame=F(t + dur))
    piv.scale = (0.01, 0.01, 1)
    piv.keyframe_insert("scale", frame=F(t + dur + 0.08))


# ------------------------------------------------------------------ props
def bus(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, s=1.0):
    root = empty(name, loc, parent=parent, rot=rot)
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


def cape(ch, color="#d9302a"):
    c = box(ch.name + "_cape", (1.9, 0.08, 3.4), (0, 0.6, 0.35), mat("cape_" + color, hexc(color), 0.6), 0.04,
            parent=ch.hip, coll=ch.coll, rot=(12, 0, 0))
    noise(c, "rotation_euler", 0, 0.12, 4)
    return c


def grocery_bag(name, parent, coll=None):
    root = empty(name, (0, 0, -2.4), parent=parent, coll=coll)
    box(name + "_b", (0.9, 0.7, 1.0), (0, 0, -0.2), mat("paperbag", hexc("#c9a46a"), 0.9), 0.05, parent=root, coll=coll)
    sphere(name + "_l", 0.3, (0.15, 0, 0.4), mat("leafy", hexc("#4fae3a"), 0.7), (1, 1, 1.3), parent=root, coll=coll)
    cyl(name + "_br", 0.12, 0.8, (-0.2, 0, 0.45), mat("bread", hexc("#e2b06a"), 0.8), 10, parent=root, coll=coll)
    return root


def party_hat(ch, color="#e8579a"):
    cyl(ch.name + "_hat", 0.45, 1.1, (0.1, 0, 1.2), mat("hat_" + color, hexc(color), 0.5), 16, parent=ch.head, coll=ch.coll,
        r2=0.02, rot=(0, 10, 0))
    sphere(ch.name + "_pom", 0.14, (0.2, 0, 1.78), mat("pom_y", hexc("#ffd23a"), 0.6), parent=ch.head, coll=ch.coll)


def package(name, loc, rot=(0, 0, 0)):
    root = empty(name, loc, rot=rot)
    box(name + "_b", (1.2, 1.0, 0.9), (0, 0, 0.45), mat("cardboard", hexc("#c79a5c"), 0.85), 0.05, parent=root)
    box(name + "_t", (1.22, 0.2, 0.92), (0, 0, 0.45), mat("tape", hexc("#a87a3e"), 0.6), 0.0, parent=root)
    return root


def lasers(name, ch, t0, t1, length=12.0, aim=None, grow=0.08, r=0.07):
    """Red beams out of both eyes, parented to the head (head local -Y is forward)."""
    Mr = mat("laser_red", hexc("#ff2a1a"), 0.2, emit=hexc("#ff3a22"), estr=18.0)
    beams = []
    for sx in (-1, 1):
        piv = empty(f"{name}{sx}", (sx * 0.24, -0.6, 0.08), parent=ch.head, coll=ch.coll)
        cyl(f"{name}{sx}_c", r, length, (0, -length / 2, 0), Mr, 10, rot=(90, 0, 0), parent=piv, coll=ch.coll)
        sphere(f"{name}{sx}_g", 0.16, (0, -0.02, 0), Mr, parent=piv, coll=ch.coll, seg=10)
        piv.scale = (1, 0.01, 1)
        piv.keyframe_insert("scale", frame=F(t0 - 0.02))
        piv.scale = (1, 1, 1)
        piv.keyframe_insert("scale", frame=F(t0 + grow))
        piv.keyframe_insert("scale", frame=F(t1))
        piv.scale = (0.01, 0.01, 0.01)
        piv.keyframe_insert("scale", frame=F(t1 + 0.06))
        beams.append(piv)
    lt = light(name + "_glow", "POINT", (0, -0.9, 0.1), 0, (1, 0.2, 0.1), 0.5, coll=ch.coll)
    lt.parent = ch.head
    lt.data.keyframe_insert("energy", frame=F(t0 - 0.02))
    lt.data.energy = 300
    lt.data.keyframe_insert("energy", frame=F(t0 + 0.05))
    lt.data.keyframe_insert("energy", frame=F(t1))
    lt.data.energy = 0
    lt.data.keyframe_insert("energy", frame=F(t1 + 0.06))
    return beams


def beam(name, a, b, t0, t1, r=0.4, col="#ff3a22"):
    """World-space beam from a to b (for the bounce)."""
    Mr = mat("beam_" + col, hexc(col), 0.2, emit=hexc(col), estr=18.0)
    a, b = Vector(a), Vector(b)
    d = b - a
    piv = empty(name, tuple(a))
    piv.rotation_mode = "QUATERNION"
    piv.rotation_quaternion = d.to_track_quat("Z", "Y")
    cyl(name + "_c", r, d.length, (0, 0, d.length / 2), Mr, 12, parent=piv)
    piv.scale = (1, 1, 0.01)
    piv.keyframe_insert("scale", frame=F(t0 - 0.02))
    piv.scale = (1, 1, 1)
    piv.keyframe_insert("scale", frame=F(t0 + 0.1))
    piv.keyframe_insert("scale", frame=F(t1))
    return piv


def fountain(water_up=True):
    c = collection("FOUNTAIN")
    x, y, _ = FOUNT
    Ms = mat("fountain_stone", hexc("#d8d3c8"), 0.7)
    Mw = mat("fountain_water", hexc("#4fb3ea"), 0.08, emit=hexc("#3a9be0"), estr=0.25)
    cyl("ft_basin", 7.0, 1.6, (x, y, 0.8), Ms, 48, bev=0.15, coll=c)
    cyl("ft_water", 6.4, 0.1, (x, y, 1.52), Mw, 48, coll=c)
    if water_up:
        cyl("ft_pillar", 0.7, 3.4, (x, y, 2.6), Ms, 20, coll=c)
        cyl("ft_bowl", 2.0, 0.5, (x, y, 4.3), Ms, 32, bev=0.1, coll=c, r2=1.2)
        cyl("ft_spout", 0.3, 1.6, (x, y, 5.2), Mw, 12, coll=c)
        sphere("ft_top", 0.7, (x, y, 6.0), Mw, (1, 1, 0.6), coll=c)
    return c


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


def shopfront(name, x, y, w=16, h=10, color="#f2c14e", sign=None, door=True, face="+Y"):
    """A building whose front faces +Y at y (the street side)."""
    box(name, (w, 10, h), (x, y - 5, h / 2), mat(name + "_wall", hexc(color), 0.7), 0.1)
    box(name + "_roof", (w + 1, 11, 1.0), (x, y - 5, h + 0.5), mat("roof_dark", hexc("#6a3b2f"), 0.7), 0.1)
    if door:
        box(name + "_door", (2.6, 0.3, 5.0), (x, y + 0.05, 2.5), mat("door_brown", hexc("#6b4226"), 0.5), 0.05)
        sphere(name + "_knob", 0.15, (x + 0.9, y + 0.3, 2.5), mat("gold", hexc("#e2b23a"), 0.3, metal=0.6))
        box(name + "_step", (4, 1.6, 0.3), (x, y + 0.8, 0.15), mat("step_grey", hexc("#bdbab2"), 0.8), 0.03)
    for sx in (-1, 1):
        box(name + f"_win{sx}", (3.2, 0.2, 2.8), (x + sx * w * 0.3, y + 0.05, 4.2),
            mat("win_blue", hexc("#9fd3f2"), 0.1, emit=hexc("#9fd3f2"), estr=0.4), 0.05)
    if sign:
        card(name + "_sign", w * 0.7, w * 0.7 * 0.29 if "grocery" in sign else w * 0.42, (x, y + 0.2, h - 1.6 if "grocery" in sign else h * 0.62),
             img_mat(sign, os.path.join(TEX, sign + ".png"), 0.5), "+Y")


def bday_banner(y=-44.0):
    Mp = mat("pole_white", hexc("#f2f2f2"), 0.5)
    for sx in (-1, 1):
        cyl(f"bb_pole{sx}", 0.15, 9.0, (sx * 8.2, y, 4.5), Mp, 10)
    card("bb_banner", 16, 4.0, (0, y + 0.1, 7.4), img_mat("banner_bday", os.path.join(TEX, "banner_bday.png"), 0.5), "+Y")
    Mb = [mat("balloon" + c, hexc(c), 0.25) for c in ("#e8574a", "#4aa5e8", "#f2c14e", "#63c06a")]
    for k, x in enumerate((-8.2, 8.2)):
        for j in range(3):
            sphere(f"bb_bal{k}{j}", 0.7, (x + (j - 1) * 0.6, y + 0.3, 9.4 + (j % 2) * 0.6), Mb[(k * 3 + j) % 4], (1, 1, 1.2), seg=16)


def town_set():
    town_scene()
    W.sun(4.0, rot=(50, 0, 25))


# ------------------------------------------------------------------ cast
def eddie_at(t0, t1, expr="neutral", p=EP, rot=None, look=None, hat=False, shoe_kind=None):
    E = eddie(t0, t1, expr)
    E.pose(t0, loc=p, rot=facing(p, look or G0) if rot is None else rot)
    if hat:
        party_hat(E)
    if shoe_kind:
        shoes(E, shoe_kind, color="#2f3f7a")
    return E


def leo_at(t0, t1, expr="neutral", p=LP, rot=None, look=None, untie=None, untied=False, shoe_kind="laced"):
    L = leo(t0, t1, expr)
    L.pose(t0, loc=p, rot=facing(p, look or G0) if rot is None else rot)
    if shoe_kind:
        shoes(L, shoe_kind, color="#e8574a", untie=untie, untied=untied)
    return L


def grandma_at(t0, t1, expr="angry", p=GMP, rot=None, look=None):
    G = chars.Char("Granny", skin="#f2dcc8", shirt="#9a6ad6", pants="#6a5a8a", hair="bun", hair_color="#dcdcdc",
                   face="girl", sleeves="long", extras=("glasses",))
    _live(G, t0, t1, expr)
    G.pose(t0, loc=p, rot=facing(p, look or G0) if rot is None else rot)
    return G


def mom_at(t0, t1, expr="happy"):
    M = chars.Char("Mom", skin="#f1dfc6", shirt="#e8579a", pants="#3a3a6a", hair="bob", hair_color="#7c4426", face="girl")
    _live(M, t0, t1, expr)
    cape(M, "#ffd23a")
    return M


def mailman_at(t0, t1, expr="grin"):
    M = chars.Char("Mailman", skin="#c99a72", shirt="#3f6fd0", pants="#26365e", hair="cap", hair_color="#26365e", face="mustache")
    _live(M, t0, t1, expr)
    box("Mailman_bag", (0.5, 1.4, 1.3), (1.25, 0, 0.6), mat("mailbag", hexc("#7a5230"), 0.8), 0.08, parent=M.hip, coll=M.coll)
    return M


def hero(i, t0, t1, color, cape_c):
    H = chars.Char(f"Hero{i}", skin=["#f1dfc6", "#a8714a", "#d9b48f"][i % 3], shirt=color, pants="#22232a",
                   hair=["short", "slick", "messy"][i % 3], hair_color="#2a1d16", face="hero" if i % 2 else "plain",
                   bolt="#ffffff" if i == 1 else None)
    _live(H, t0, t1, "determined")
    cape(H, cape_c)
    return H


def superman(ch, t, tilt=78):
    """Flying pose: body forward, one fist ahead."""
    ch.pose(t, armR=(175, 6), armL=(-10, 10), legL=(-4, 2), legR=(6, 2), head=(0, -55, 0))
    ch.root.rotation_euler[0] = math.radians(tilt)
    ch.root.keyframe_insert("rotation_euler", index=0, frame=F(t))


def giant(t0, t1, expr="angry", p=G0, rot=0.0, untie=None, untied=False):
    Gi = chars.Char("Giant", skin="#d9b48f", shirt="#8a3b2e", pants="#3b4a2e", hair="buzz", hair_color="#2a1d16",
                    face="villain", sleeves="none", scale=GS)
    _live(Gi, t0, t1, expr, 0.6)
    Gi.pose(t0, loc=p, rot=rot)
    box("Giant_belt", (2.06, 1.06, 0.3), (0, 0, 0.12), mat("belt", hexc("#2a1d16"), 0.5), 0.04, parent=Gi.hip, coll=Gi.coll)
    box("Giant_buckle", (0.5, 0.06, 0.34), (0, -0.54, 0.12), mat("gold", hexc("#e2b23a"), 0.3, metal=0.6), 0.02,
        parent=Gi.hip, coll=Gi.coll)
    strands = shoes(Gi, "laced", color="#4a2f1c", lace_len=2.6, untie=untie, untied=untied)
    Gi.strands = strands
    return Gi


def stomp(Gi, t, side="L", fwd=0.0, lift=35):
    """One heavy step: knee up, slam down at t (moves the root forward by fwd)."""
    leg = "legL" if side == "L" else "legR"
    other = "legR" if side == "L" else "legL"
    Gi.pose(t - 0.35, **{leg: (0, 0), other: (0, 0)}, torso=(0, 0, 0))
    Gi.pose(t - 0.18, **{leg: (lift, 0), other: (-6, 0)}, torso=(0, -4, 0))
    Gi.pose(t, **{leg: (0, 0), other: (0, 0)}, torso=(0, 3, 0))
    Gi.pose(t + 0.15, torso=(0, 0, 0))


def topple(Gi, t0, t1, ang=88):
    """Giant falls forward (toward -Y), pivoting on his feet, then bounces a bit."""
    r = Gi.root
    r.keyframe_insert("rotation_euler", index=0, frame=F(t0))
    r.rotation_euler[0] = math.radians(ang)
    r.keyframe_insert("rotation_euler", index=0, frame=F(t1))
    set_interp(r, "rotation_euler", F(t0), "BEZIER", "EASE_IN")
    r.rotation_euler[0] = math.radians(ang - 4)
    r.keyframe_insert("rotation_euler", index=0, frame=F(t1 + 0.12))
    r.rotation_euler[0] = math.radians(ang)
    r.keyframe_insert("rotation_euler", index=0, frame=F(t1 + 0.24))
    Gi.pose(t0, armL=(20, 10), armR=(20, 10))
    Gi.pose(t0 + (t1 - t0) * 0.6, armL=(150, 60), armR=(150, 60))
    Gi.pose(t1, armL=(170, 70), armR=(170, 70))


def lying(Gi, t, ang=88):
    Gi.root.rotation_euler[0] = math.radians(ang)
    Gi.root.keyframe_insert("rotation_euler", index=0, frame=F(t))
    Gi.pose(t, armL=(170, 70), armR=(170, 70), legL=(-8, 6), legR=(-14, 6))


# ------------------------------------------------------------------ crowds (instanced people)
def person_src(name, i, t0, t1, mode):
    src = D.collections.new(name)
    k = chars.kid(i, coll=src)
    k.pose(t0, loc=(0, 0, 0), rot=0)
    k.blink(t0, t1)
    if mode == "watch":
        k.face(t0, "happy" if i % 2 else "smile")
    elif mode == "laugh":
        laugh(k, t0, t1, rate=4.5 + (i % 3))
        k.act(t0, "hands_head" if i % 2 else "point", 0.8)
    elif mode == "cheer":
        k.face(t0, "joy")
        k.act(t0, "cheer")
        k.jump(t0 + (i % 3) * 0.1, 1.2, 0.45)
        k.jump(t0 + 0.6 + (i % 3) * 0.1, 1.2, 0.45)
        k.talk(t0, t1, open_m="open_smile", wide_m="laugh", rest="open_smile", syll=0.12)
    elif mode == "scared":
        k.face(t0, "scream")
        k.panic(t0, t1)
    elif mode == "lookup":
        k.face(t0, "terror")
        k.pose(t0, head=(0, -30, 0), armL=(40, 50), armR=(40, 50))
    elif mode == "wobble":
        k.face(t0, "scared")
        k.panic(t0, t1, rate=9)
    elif mode == "silent":
        k.face(t0, "bored" if i % 2 else "sus")
    return src


def people(t0, t1, mode, pts, look=None, seed=0, yaw=None):
    srcs = [person_src(f"P_{mode}{j}", 500 + j * 3, t0, t1, mode) for j in range(4)]
    rnd = random.Random(seed)
    obs = []
    for k, p in enumerate(pts):
        r = yaw if yaw is not None else (facing(p, look) if look else 0)
        ob = instance(f"pp{mode}{k}", srcs[rnd.randrange(4)], p, rot=(0, 0, r + rnd.uniform(-12, 12)))
        obs.append(ob)
    return obs


def ring_pts(center, r0, r1, n, a0=0, a1=360, seed=1):
    rnd = random.Random(seed)
    out = []
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * (i + 0.5) / n + rnd.uniform(-6, 6))
        r = rnd.uniform(r0, r1)
        out.append((center[0] + math.cos(a) * r, center[1] + math.sin(a) * r, 0.0))
    return out


BDAY_CROWD = ring_pts(BE, 6.0, 9.5, 16, 190, 350, seed=3) + ring_pts(BE, 10.5, 13.0, 12, 200, 340, seed=4)
CLIMAX_CROWD = [(x, y, 0) for x, y in ((20, -30), (22, -34), (19.5, -39), (24, -38), (-19, -29), (-21, -36), (-24, -32),
                                       (-18.5, -40), (26, -31), (-26, -38))]


def run_away(ch_or_ob, t0, t1, p0, p1):
    ch_or_ob.location = p0
    ch_or_ob.keyframe_insert("location", frame=F(t0))
    ch_or_ob.location = p1
    ch_or_ob.keyframe_insert("location", frame=F(t1))
    set_interp(ch_or_ob, "location", F(t0), "LINEAR")


def eye(ch):
    return up(tuple(ch.root.location), FH * ch.root.scale[2])


def ck(cam, t, loc, tgt, lens=24, fstop=8, ease=None):
    cam.key(t, loc, tgt, lens=lens, focus=tgt, fstop=fstop, ease=ease)


def climax_set(fount=True):
    town_set()
    if fount:
        fountain()



T = w   # alias

# ================================================================== HIGH-FIVE KIT
ST = (0.0, -34.0, 0.0)          # the main street spot (open area)
POW = {"fly": "#4aa5ff", "ice": "#bff3ff", "str": "#ff8a2a", "laser": "#ff3a22", "hand": "#ffe14a", "any": "#ffe14a"}


def hand_pos(ch, t, side="R"):
    sc = bpy.context.scene
    sc.frame_set(F(t))
    sh = ch.shR if side == "R" else ch.shL
    return sh.matrix_world @ Vector((0, 0, -2.15))


def chest(ch, t):
    bpy.context.scene.frame_set(F(t))
    s = ch.root.scale[2]
    return ch.root.matrix_world.translation + Vector((0, 0, 3.0 * s))


def raise_hand(ch, t, side="R", speed=0.3, arm=(148, 0), rest=(0, 4)):
    """Hand goes from rest to the high-five pose, arriving at t."""
    k = "armR" if side == "R" else "armL"
    ch.pose(t - speed, **{k: rest})
    ch.pose(t, **{k: arm})


def high_five(A, B, t, first="A", sideA="R", sideB="L", lagB=0.22, lagA=0.3, s=1.0, col=None, orb=True, snd=True,
              arm=(148, 0)):
    """A and B already posed facing each other ~2.4 apart. Hands meet at t. The one whose hand rose first steals."""
    la, lb = (lagA + 0.25, lagB) if first == "A" else (lagB, lagA + 0.25)
    raise_hand(A, t, sideA, la, arm)
    raise_hand(B, t, sideB, lb, arm)
    # small recoil after the smack
    ka = "armR" if sideA == "R" else "armL"
    kb = "armR" if sideB == "R" else "armL"
    A.pose(t + 0.08, **{ka: (arm[0] + 12, arm[1])})
    B.pose(t + 0.08, **{kb: (arm[0] + 12, arm[1])})
    p = (hand_pos(A, t, sideA) + hand_pos(B, t, sideB)) / 2
    sparkle(f"hf{A.name}{B.name}{int(t*100)}", tuple(p), t, 0.9 * s, n=12, col="#ffffff")
    if snd:
        sfx(t, "smack")
    if orb:
        win, lose = (A, B) if first == "A" else (B, A)
        power_orb(f"orb{A.name}{B.name}{int(t*100)}", lose, win, t + 0.04, t + 0.42, col or POW["any"], s)
    return p


def power_orb(name, frm, to, t0, t1, col, s=1.0, arc=1.6):
    """A glowing ball pulled out of one chest and into another."""
    a = chest(frm, t0)
    b = chest(to, t1)
    mid = (a + b) / 2 + Vector((0, 0, arc))
    Mo = mat("orb_" + col, hexc(col), 0.2, emit=hexc(col), estr=12.0)
    ob = sphere(name, 0.38 * s, tuple(a), Mo, seg=14)
    ob.scale = (0.01,) * 3
    ob.keyframe_insert("scale", frame=F(t0 - 0.02))
    ob.keyframe_insert("location", frame=F(t0 - 0.02))
    ob.scale = (1.2,) * 3
    ob.keyframe_insert("scale", frame=F(t0 + 0.06))
    ob.location = tuple(mid)
    ob.keyframe_insert("location", frame=F((t0 + t1) / 2))
    ob.location = tuple(b)
    ob.scale = (1, 1, 1)
    ob.keyframe_insert("location", frame=F(t1))
    ob.keyframe_insert("scale", frame=F(t1))
    ob.scale = (0.01,) * 3
    ob.keyframe_insert("scale", frame=F(t1 + 0.05))
    lt = light(name + "_l", "POINT", (0, 0, 0), 0, hexc(col)[:3] if len(hexc(col)) > 3 else hexc(col), 0.5)
    lt.parent = ob
    lt.data.keyframe_insert("energy", frame=F(t0 - 0.02))
    lt.data.energy = 250 * s
    lt.data.keyframe_insert("energy", frame=F(t0 + 0.05))
    lt.data.keyframe_insert("energy", frame=F(t1))
    lt.data.energy = 0
    lt.data.keyframe_insert("energy", frame=F(t1 + 0.06))
    sparkle(name + "_in", tuple(b), t1, 0.7 * s, n=8, col=col)
    return ob


def aura(ch, t0, t1, cols=("#4aa5ff", "#bff3ff", "#ff8a2a", "#ff3a22", "#ffe14a"), r=1.9, z=3.0, spin=2.0, appear=None):
    """Coloured orbs circling a character (he has all the powers)."""
    piv = empty(ch.name + "_aura", (0, 0, z), parent=ch.root, coll=ch.coll)
    for i, c in enumerate(cols):
        a = i / len(cols) * math.tau
        Mo = mat("orb_" + c, hexc(c), 0.2, emit=hexc(c), estr=12.0)
        sphere(f"{ch.name}_au{i}", 0.26, (math.cos(a) * r, math.sin(a) * r, 0.5 * math.sin(a * 2)), Mo, parent=piv, coll=ch.coll, seg=12)
    piv.keyframe_insert("rotation_euler", index=2, frame=F(t0))
    piv.rotation_euler[2] = math.tau * spin * (t1 - t0)
    piv.keyframe_insert("rotation_euler", index=2, frame=F(t1))
    set_interp(piv, "rotation_euler", F(t0), "LINEAR")
    if appear is not None:
        piv.scale = (0.01,) * 3
        piv.keyframe_insert("scale", frame=F(appear))
        piv.scale = (1, 1, 1)
        piv.keyframe_insert("scale", frame=F(appear + 0.25))
    lt = light(ch.name + "_aura_l", "POINT", (0, -1.5, 3.5), 220, (1.0, 0.9, 0.6), 1.0, coll=ch.coll)
    lt.parent = ch.root
    return piv


def streak(name, ch, t, side="R", length=2.4):
    """Speed lines under a hand that shoots up."""
    Ms = mat("streak", hexc("#ffffff"), 0.5, emit=hexc("#ffffff"), estr=2.0)
    p = hand_pos(ch, t, side)
    obs = []
    for k in range(3):
        o = box(f"{name}{k}", (0.06, 0.06, length), tuple(p + Vector(((k - 1) * 0.35, 0.2, -length / 2 - 0.4))), Ms, 0)
        set_obj_visible(o, t - 0.5, False)
        set_obj_visible(o, t - 0.03, True)
        set_obj_visible(o, t + 0.22, False)
        obs.append(o)
    return obs


def mitts(ch, color="#d9302a"):
    M = mat("mitt_" + color, hexc(color), 0.75)
    for side, sh in (("L", ch.shL), ("R", ch.shR)):
        box(f"{ch.name}_mitt{side}", (0.78, 0.78, 1.05), (0, 0, -2.15), M, 0.3, parent=sh, coll=ch.coll)
        box(f"{ch.name}_mittc{side}", (0.86, 0.86, 0.22), (0, 0, -1.62), mat("mitt_cuff", hexc("#f2f2f2"), 0.8), 0.08,
            parent=sh, coll=ch.coll)


def glove(ch, side="R", color="#ffffff"):
    sh = ch.shR if side == "R" else ch.shL
    sphere(f"{ch.name}_glove{side}", 0.48, (0, 0, -2.2), mat("glove_" + color, hexc(color), 0.5), (1, 0.8, 1.15),
           parent=sh, coll=ch.coll, seg=16)


def ice_breath(name, ch, t0, t1, length=9.0):
    Mi = mat("ice_breath", hexc("#dff8ff"), 0.15, emit=hexc("#a8ecff"), estr=4.0, alpha=0.8)
    piv = empty(name, (0, -0.62, -0.22), parent=ch.head, coll=ch.coll)
    cyl(name + "_c", 0.12, length, (0, -length / 2, 0), Mi, 16, rot=(90, 0, 0), parent=piv, coll=ch.coll, r2=1.5)
    piv.scale = (1, 0.01, 1)
    piv.keyframe_insert("scale", frame=F(t0 - 0.02))
    piv.scale = (1, 1, 1)
    piv.keyframe_insert("scale", frame=F(t0 + 0.12))
    piv.keyframe_insert("scale", frame=F(t1))
    piv.scale = (0.01, 0.01, 0.01)
    piv.keyframe_insert("scale", frame=F(t1 + 0.08))
    noise(piv, "rotation_euler", 2, 0.05, 3)
    return piv


def frost(name, loc, t, s=1.0, n=10):
    rnd = random.Random(hash(name) % 977)
    Mi = mat("frost_bits", hexc("#e8fbff"), 0.1, emit=hexc("#bff3ff"), estr=2.0)
    for i in range(n):
        p = Vector(loc) + Vector((rnd.uniform(-1.5, 1.5), rnd.uniform(-1.5, 1.5), rnd.uniform(0, 1.2))) * s
        o = box(f"{name}{i}", (0.5 * s, 0.5 * s, rnd.uniform(0.8, 1.8) * s), tuple(p), Mi, 0.05,
                rot=(rnd.uniform(-30, 30), rnd.uniform(-30, 30), rnd.uniform(0, 90)))
        o.scale = (0.01,) * 3
        o.keyframe_insert("scale", frame=F(t + i * 0.02))
        o.scale = (1, 1, 1)
        o.keyframe_insert("scale", frame=F(t + i * 0.02 + 0.12))


def helmet(ch):
    Mr = mat("helmet_red", hexc("#c8261e"), 0.35)
    cyl(ch.name + "_helm", 0.78, 0.6, (0, 0, 0.82), Mr, 24, parent=ch.head, coll=ch.coll, r2=0.62)
    cyl(ch.name + "_brim", 0.98, 0.1, (0, 0.12, 0.56), Mr, 24, parent=ch.head, coll=ch.coll)
    box(ch.name + "_badge", (0.4, 0.06, 0.4), (0, -0.72, 0.85), mat("gold", hexc("#e2b23a"), 0.3, metal=0.6), 0.03,
        parent=ch.head, coll=ch.coll)


def tray(ch):
    root = empty(ch.name + "_tray", (0, 0, -2.2), parent=ch.shL, coll=ch.coll)
    cyl(ch.name + "_trayp", 1.0, 0.08, (0, -0.2, 0.1), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 24, parent=root, coll=ch.coll)
    for k, x in enumerate((-0.4, 0.35)):
        cyl(ch.name + f"_glass{k}", 0.18, 0.55, (x, -0.2, 0.42), mat("juice", hexc("#ff9a2a"), 0.1, emit=hexc("#ff9a2a"), estr=0.3),
            12, parent=root, coll=ch.coll)
    return root


# ------------------------------------------------------------------ cast
def sam_at(t0, t1, expr="smug", p=(-1.2, -34, 0), rot=None, look=None):
    S_ = chars.Char("Sam", skin="#e9cdb0", shirt="#6b2fa0", pants="#22232a", hair="slick", hair_color="#151212",
                    face="villain", sleeves="none")
    _live(S_, t0, t1, expr)
    S_.pose(t0, loc=p, rot=facing(p, look) if look else (rot or 0))
    glove(S_, "R", "#ffd23a")
    glove(S_, "L", "#ffd23a")
    box("Sam_belt", (2.06, 1.06, 0.3), (0, 0, 0.12), mat("belt", hexc("#2a1d16"), 0.5), 0.04, parent=S_.hip, coll=S_.coll)
    cape(S_, "#1b1b1f")
    return S_


def ed(t0, t1, expr="neutral", p=(1.2, -34, 0), rot=None, look=None):
    E = eddie(t0, t1, expr)
    E.pose(t0, loc=p, rot=facing(p, look) if look else (rot or 0))
    return E


def leo2(t0, t1, expr="neutral", p=(4, -36, 0), rot=None, look=None):
    L = leo(t0, t1, expr)
    L.pose(t0, loc=p, rot=facing(p, look) if look else (rot or 0))
    return L


def mayor_at(t0, t1, expr="joy", p=(1.2, -34, 0), rot=None, look=None):
    M = mayor(t0, t1, expr)
    M.pose(t0, loc=p, rot=facing(p, look) if look else (rot or 0))
    return M


def fire_at(t0, t1, expr="determined", p=(1.2, -34, 0), rot=None, look=None):
    Fi = chars.Char("Fireman", skin="#a8714a", shirt="#c8261e", pants="#2a2a30", hair="buzz", hair_color="#1d1a1a",
                    face="mustache", sleeves="long")
    _live(Fi, t0, t1, expr)
    helmet(Fi)
    Fi.pose(t0, loc=p, rot=facing(p, look) if look else (rot or 0))
    return Fi


def gma_at(t0, t1, expr="angry", p=(1.2, -34, 0), rot=None, look=None):
    return grandma_at(t0, t1, expr, p=p, rot=facing(p, look) if look else (rot or 0))


def waiter_at(t0, t1, expr="smug", p=(-1.2, -34, 0), rot=None, look=None):
    Wt = chars.Char("Waiter", skin="#f0dcc3", shirt="#f4f4f4", pants="#1b1b1f", hair="slick", hair_color="#151212",
                    face="mustache", sleeves="long", extras=("collar:#1b1b1f",))
    _live(Wt, t0, t1, expr)
    box("Waiter_bow", (0.6, 0.08, 0.26), (0, -0.56, 2.05), mat("bow_black", hexc("#151515"), 0.4), 0.05, parent=Wt.hip, coll=Wt.coll)
    Wt.pose(t0, loc=p, rot=facing(p, look) if look else (rot or 0))
    return Wt


def dad_at(t0, t1, expr="happy", p=(1.5, -34, 0), rot=None, look=None):
    Dd = chars.Char("Dad", skin="#f1dfc6", shirt="#3f7fd9", pants="#4a4a52", hair="short", hair_color="#6b3a1e",
                    face="beard" if False else "mustache", sleeves="short")
    _live(Dd, t0, t1, expr)
    Dd.pose(t0, loc=p, rot=facing(p, look) if look else (rot or 0))
    return Dd


def baby_at(t0, t1, expr="joy", p=(-1.0, -34, 0), rot=None, look=None):
    B = chars.Char("Baby", skin="#f6dcc6", shirt="#a8e0ff", pants="#a8e0ff", hair="bald", hair_color="#e0c060",
                   face="plain", scale=0.45)
    _live(B, t0, t1, expr)
    B.pose(t0, loc=p, rot=facing(p, look) if look else (rot or 0))
    return B


def teacher_at(t0, t1, expr="happy", p=(-3.0, 11.0, 0), rot=0):
    Tc = chars.Char("Teacher", skin="#d9b48f", shirt="#3fa38a", pants="#3a3a4a", hair="bun", hair_color="#5a3a2a",
                    face="girl", sleeves="long", extras=("glasses",))
    _live(Tc, t0, t1, expr)
    Tc.pose(t0, loc=p, rot=rot)
    return Tc


def school_lift(t0, t1, dz=7.0, t_up=None):
    """Parent the school building to one empty and raise it."""
    t_up = t_up or t1
    rig = empty("SCHOOL_RIG", (0, 18, 0))
    keep = ("se_lawn", "se_path", "se_plaza")
    c = D.collections.get("SCHOOL_EXT")
    for ob in list(c.objects if c else []):
        if ob.name.startswith(keep) or ob.name.startswith("fence") or ob.parent is not None:
            continue
        ob.parent = rig
        ob.location = (ob.location[0], ob.location[1] - 18, ob.location[2])
    rig.keyframe_insert("location", frame=F(t0))
    rig.location = (0, 18, dz)
    rig.keyframe_insert("location", frame=F(t_up))
    set_interp(rig, "location", F(t0), "BEZIER", "EASE_OUT")
    noise(rig, "location", 0, 0.08, 3)
    return rig


def street(sun=True):
    town_set()


def bystanders(t0, t1, mode, n=10, center=ST, r0=7, r1=12, a0=200, a1=340, seed=2, look=None):
    return people(t0, t1, mode, ring_pts(center, r0, r1, n, a0, a1, seed=seed), look=look or center, seed=seed)


def class_set(t0, t1, kids=8, board="chalk_joke.png"):
    R, ks = class_scene(t0, t1, kids=kids, board=board)
    return R, ks


def eddie_desk(t0, t1, expr="smile"):
    E = eddie(t0, t1, expr)
    W.sit(E, t0, E_DESK)
    return E


def hand_shoot(E, t, side="R", seated=True, arm=(178, -4)):
    k = "armR" if side == "R" else "armL"
    E.pose(t - 0.06, **{k: (76, 6) if seated else (0, 4)})
    E.pose(t, **{k: arm})
    E.pose(t + 0.06, **{k: (arm[0] - 8, arm[1])})
    E.pose(t + 0.14, **{k: arm})
    streak(f"stk{E.name}{int(t*100)}", E, t, side)
    sfx(t - 0.08, "whoosh", 0.8)


# ================================================================== BREAKFAST KIT
from rbx import fx
from rbx.sets import checker_mat

GSC = 1.5                              # Greg's scale
EDP = (1.7, -33.0, 0.0)                # Eddie on the street (faces -Y, toward the camera)
GRP = (-1.9, -31.5, 0.0)               # Greg lands here
BAK = (-14.0, -20.0)                   # bakery front (faces -Y)
GMH = (14.0, -20.0)                    # grandma's house front (faces -Y)
ROOF = (14.0, -15.5, 9.0)              # grandma stands on the roof
TABLE = (1.0, -1.0)                    # kitchen table
PINK = "#ff6fae"


def face_pt(ch, z=None):
    s = ch.root.scale[2]
    p = ch.root.location
    return (p[0], p[1], p[2] + (z if z is not None else FH * s))


def mouth_pos(ch, t):
    bpy.context.scene.frame_set(F(t))
    return ch.head.matrix_world @ Vector((0, -0.62, -0.25))


def shop(name, x, y, w=14, h=10, color="#f2c14e", sign=None, sign_h=None):
    """A building whose front faces -Y at y (toward the cameras on the street)."""
    box(name, (w, 10, h), (x, y + 5, h / 2), mat(name + "_wall", hexc(color), 0.7), 0.1)
    box(name + "_roof", (w + 1, 11, 1.0), (x, y + 5, h + 0.5), mat("roof_dark", hexc("#6a3b2f"), 0.7), 0.1)
    box(name + "_door", (2.6, 0.3, 5.0), (x, y - 0.05, 2.5), mat("door_brown", hexc("#6b4226"), 0.5), 0.05)
    box(name + "_step", (4, 1.6, 0.3), (x, y - 0.8, 0.15), mat("step_grey", hexc("#bdbab2"), 0.8), 0.03)
    for sx in (-1, 1):
        box(name + f"_win{sx}", (3.2, 0.2, 2.8), (x + sx * w * 0.3, y - 0.05, 4.0),
            mat("win_blue", hexc("#9fd3f2"), 0.1, emit=hexc("#9fd3f2"), estr=0.4), 0.05)
    if sign:
        card(name + "_sign", w * 0.75, w * 0.75 * (sign_h or 0.286), (x, y - 0.25, h - 1.7),
             img_mat(sign, os.path.join(TEX, sign + ".png"), 0.5), "-Y")


def bakery(smashed=None):
    shop("bakery", BAK[0], BAK[1], 14, 10, "#f6d7b0", "bakery_sign")
    Mb = mat("bread", hexc("#d99a4e"), 0.7)
    for k in range(4):
        sphere(f"bk_loaf{k}", 0.55, (BAK[0] - 5.4 + k * 1.0, BAK[1] - 0.4, 3.0), Mb, (1.4, 0.8, 0.8), seg=12)


def gma_house():
    shop("gmhouse", GMH[0], GMH[1], 12, 8, "#f59bb5")


def street(bake=True, house=True):
    town_set()
    if bake:
        bakery()
    if house:
        gma_house()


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


# ------------------------------------------------------------------ food props
def item(kind, name, parent=None, coll=None, loc=(0, -0.4, -2.45), s=1.0, rot=(0, 0, 0)):
    root = empty(name, loc, parent=parent, coll=coll, rot=rot)
    if kind == "chili":
        cyl(name + "_b", 0.3 * s, 1.4 * s, (0, 0, 0), mat("chili", hexc("#e0241a"), 0.25), 14, parent=root, coll=coll, r2=0.04)
        cyl(name + "_st", 0.1 * s, 0.4 * s, (0, 0, 0.85 * s), mat("stem", hexc("#3f9a2a"), 0.5), 8, parent=root, coll=coll)
    elif kind == "brick":
        box(name + "_b", (1.1 * s, 0.55 * s, 0.5 * s), (0, 0, 0), mat("brick", hexc("#b5492f"), 0.9), 0.04, parent=root, coll=coll)
    elif kind == "popsicle":
        for k, (z, col) in enumerate(((0.95, "#e8302a"), (0.55, "#f4f4f4"), (0.15, "#2f6fe0"))):
            cyl(f"{name}_p{k}", 0.34 * s, 0.42 * s, (0, 0, z * s), mat("pops" + col, hexc(col), 0.2, emit=hexc(col), estr=0.15),
                16, parent=root, coll=coll, r2=0.34 * s if k else 0.12 * s)
        box(name + "_stick", (0.14 * s, 0.06 * s, 0.7 * s), (0, 0, -0.35 * s), mat("stick", hexc("#e0c38a"), 0.7), 0.02,
            parent=root, coll=coll)
    elif kind == "gum":
        sphere(name + "_b", 0.28 * s, (0, 0, 0), mat("gum", hexc(PINK), 0.3), (1, 1, 0.8), parent=root, coll=coll, seg=14)
    elif kind == "toast":
        box(name + "_cr", (1.25 * s, 0.22 * s, 1.25 * s), (0, 0.02, 0), mat("crust", hexc("#9a5a26"), 0.8), 0.18, parent=root, coll=coll)
        box(name + "_in", (1.05 * s, 0.24 * s, 1.0 * s), (0, 0, -0.05 * s), mat("toast_in", hexc("#e8b66a"), 0.85), 0.1, parent=root, coll=coll)
    elif kind == "ice":
        cyl(name + "_bowl", 0.7 * s, 0.5 * s, (0, 0, 0), mat("bowl_blue", hexc("#4a8fe0"), 0.3), 20, parent=root, coll=coll, r2=0.95 * s)
        Mi = mat("icecube", hexc("#dff6ff"), 0.05, emit=hexc("#bfeaff"), estr=0.6, alpha=0.85)
        for k in range(6):
            a = k / 6 * math.tau
            box(f"{name}_c{k}", (0.32 * s,) * 3, (math.cos(a) * 0.45 * s, math.sin(a) * 0.45 * s, 0.35 * s), Mi, 0.05,
                parent=root, coll=coll, rot=(10 * k, 20, 15 * k))
    return root


def pop_in(ob, t, s=1.0):
    ob.scale = (0.01,) * 3
    ob.keyframe_insert("scale", frame=F(t - 0.02))
    ob.scale = (s * 1.2,) * 3
    ob.keyframe_insert("scale", frame=F(t + 0.08))
    ob.scale = (s,) * 3
    ob.keyframe_insert("scale", frame=F(t + 0.18))


def gone(ob, t):
    ob.keyframe_insert("scale", frame=F(t - 0.02))
    ob.scale = (0.01,) * 3
    ob.keyframe_insert("scale", frame=F(t + 0.03))


def bite(ch, food, t, side="R"):
    """Food in hand goes to the mouth and disappears at t (Chomp)."""
    k = "armR" if side == "R" else "armL"
    ch.pose(t - 0.4, **{k: (40, 4)})
    ch.pose(t - 0.06, **{k: (118, -28)})
    ch.pose(t + 0.15, **{k: (108, -24)})
    ch.pose(t + 0.45, **{k: (30, 6)})
    ch.face(t - 0.25, eyes="happy", mouth="scream")
    ch.face(t + 0.02, eyes="happy", mouth="grimace")
    ch.face(t + 0.25, "grin")
    gone(food, t)
    sfx(t, "chomp")


# ------------------------------------------------------------------ powers
def breath_fire(name, ch, t0, t1, length=10.0, r=0.2):
    Mf = mat("fire_breath", hexc("#ffb02a"), 0.3, emit=hexc("#ff7a1a"), estr=14.0, alpha=0.9)
    Mc = mat("fire_core", hexc("#fff2a0"), 0.3, emit=hexc("#fff2a0"), estr=18.0)
    piv = empty(name, (0, -0.62, -0.25), parent=ch.head, coll=ch.coll)
    cyl(name + "_c", r, length, (0, -length / 2, 0), Mf, 16, rot=(90, 0, 0), parent=piv, coll=ch.coll, r2=1.8)
    cyl(name + "_k", r * 0.6, length * 0.7, (0, -length * 0.35, 0), Mc, 12, rot=(90, 0, 0), parent=piv, coll=ch.coll, r2=0.9)
    piv.scale = (1, 0.01, 1)
    piv.keyframe_insert("scale", frame=F(t0 - 0.02))
    piv.scale = (1, 1, 1)
    piv.keyframe_insert("scale", frame=F(t0 + 0.12))
    piv.keyframe_insert("scale", frame=F(t1))
    piv.scale = (0.01, 0.01, 0.01)
    piv.keyframe_insert("scale", frame=F(t1 + 0.08))
    noise(piv, "rotation_euler", 2, 0.06, 3)
    noise(piv, "scale", 0, 0.12, 2)
    lt = light(name + "_l", "POINT", (0, -3, 0), 0, (1.0, 0.5, 0.15), 1.5, coll=ch.coll)
    lt.parent = piv
    lt.data.keyframe_insert("energy", frame=F(t0 - 0.02))
    lt.data.energy = 3000
    lt.data.keyframe_insert("energy", frame=F(t0 + 0.08))
    lt.data.keyframe_insert("energy", frame=F(t1))
    lt.data.energy = 0
    lt.data.keyframe_insert("energy", frame=F(t1 + 0.08))
    sfx(t0, "flame")
    return piv


def stone_fists(ch, t=None):
    Ms = mat("stone", hexc("#8d8f94"), 0.95)
    Md = mat("stone_dk", hexc("#6b6d72"), 0.95)
    out = []
    for side, sh in (("L", ch.shL), ("R", ch.shR)):
        r = empty(f"{ch.name}_fist{side}", (0, 0, -2.2), parent=sh, coll=ch.coll)
        box(f"{ch.name}_fistb{side}", (1.15, 1.15, 1.15), (0, 0, 0), Ms, 0.18, parent=r, coll=ch.coll, rot=(8, 12, 5))
        box(f"{ch.name}_fistc{side}", (0.5, 1.2, 0.4), (0.2, 0, 0.35), Md, 0.1, parent=r, coll=ch.coll)
        if t is not None:
            pop_in(r, t)
        out.append(r)
    return out


def rocket_feet(ch, t_on=None, t_off=None, s=1.0):
    Mf = mat("rocket_flame", hexc("#ffb02a"), 0.3, emit=hexc("#ff8a1a"), estr=16.0)
    obs = []
    for side, piv in (("L", ch.hpL), ("R", ch.hpR)):
        r = empty(f"{ch.name}_jet{side}", (0, -0.24, -2.15), parent=piv, coll=ch.coll)
        cyl(f"{ch.name}_jetc{side}", 0.5 * s, 2.0 * s, (0, 0, -1.0 * s), Mf, 14, parent=r, coll=ch.coll, r2=0.03)
        noise(r, "scale", 2, 0.25, 2)
        if t_on is not None:
            r.scale = (0.01,) * 3
            r.keyframe_insert("scale", frame=F(t_on - 0.02))
            r.scale = (1, 1, 1)
            r.keyframe_insert("scale", frame=F(t_on + 0.1))
        if t_off is not None:
            r.keyframe_insert("scale", frame=F(t_off))
            r.scale = (0.01,) * 3
            r.keyframe_insert("scale", frame=F(t_off + 0.1))
        obs.append(r)
    lt = light(ch.name + "_jetl", "POINT", (0, 0, -0.5), 1500 * s, (1.0, 0.55, 0.2), 1.0, coll=ch.coll)
    lt.parent = ch.root
    return obs


def balloon(ch, t=None, r=1.75):
    """Pink balloon body (Greg after the gum). t = inflate time, None = already inflated."""
    Mb = mat("balloon_pink", hexc(PINK), 0.18, emit=hexc(PINK), estr=0.12)
    b = sphere(ch.name + "_balloon", r, (0, 0, 0.05), Mb, parent=ch.hip, coll=ch.coll, seg=32)
    hl = sphere(ch.name + "_bhl", r * 0.22, (-r * 0.45, -r * 0.82, r * 0.45 + 0.05), mat("bal_hl", hexc("#ffffff"), 0.1, emit=hexc("#ffe4f0"), estr=1.0),
                (1, 0.4, 1.3), parent=ch.hip, coll=ch.coll, seg=12)
    if t is not None:
        for o in (b, hl):
            o.scale = (0.25,) * 3 if o is b else (0.01,) * 3
            o.keyframe_insert("scale", frame=F(t - 0.02))
        b.scale = (1.15, 1.15, 1.15)
        b.keyframe_insert("scale", frame=F(t + 0.09))
        b.scale = (0.95, 0.95, 1.05)
        b.keyframe_insert("scale", frame=F(t + 0.2))
        b.scale = (1, 1, 1)
        b.keyframe_insert("scale", frame=F(t + 0.32))
        hl.scale = (1, 0.4, 1.3)
        hl.keyframe_insert("scale", frame=F(t + 0.12))
        sfx(t, "pop")
        sfx(t - 0.05, "inflate", 0.6)
    ch.balloon = None
    return b


def balloon_pose(ch, t):
    ch.pose(t, armL=(30, 85), armR=(30, 85), legL=(-10, 25), legR=(10, 25), head=(0, 0, 0))


def bib(ch):
    box(ch.name + "_bib", (1.45, 0.06, 1.35), (0, -0.56, 1.15), mat("bib_white", hexc("#fbfbf6"), 0.7), 0.05,
        parent=ch.hip, coll=ch.coll)
    for k in range(3):
        box(ch.name + f"_bibr{k}", (1.46, 0.07, 0.12), (0, -0.565, 0.75 + k * 0.4), mat("bib_red", hexc("#e8402a"), 0.6), 0.01,
            parent=ch.hip, coll=ch.coll)


def greg(t0, t1, expr="smug", p=GRP, rot=None, look=None, fists=False, jets=False, puffed=False):
    G = chars.Char("Greg", skin="#e6bd92", shirt="#e8762c", pants="#3b3f4a", hair="buzz", hair_color="#2a1e16",
                   face="villain", sleeves="none", scale=GSC)
    _live(G, t0, t1, expr, 0.7)
    G.pose(t0, loc=p, rot=facing(p, look) if look else (rot or 0))
    bib(G)
    if fists:
        stone_fists(G)
    if jets:
        rocket_feet(G)
    if puffed:
        balloon(G)
        balloon_pose(G, t0)
    return G


def gm(t0, t1, expr="joy", p=ROOF, rot=0, look=None, pops=True, jets=False):
    G = gma_at(t0, t1, expr, p=p, rot=rot, look=look)
    if pops:
        it = item("popsicle", "gm_pops", parent=G.shR, coll=G.coll, loc=(0, -0.3, -2.4), s=0.8)
    if jets:
        rocket_feet(G, s=0.8)
    return G


def eddie_st(t0, t1, expr="neutral", p=EDP, rot=None, look=None):
    return ed(t0, t1, expr, p=p, rot=rot, look=look)


def crowd_back(t0, t1, mode, n=12, center=(0, -32, 0), r0=8, r1=13, seed=3, look=None):
    """Bystanders on the far (+Y) side so the camera on -Y sees them behind the action."""
    return people(t0, t1, mode, ring_pts(center, r0, r1, n, 25, 155, seed=seed), look=look or (center[0], center[1] - 10, 0), seed=seed)


def flee(obs, t0, t1, d=14.0, seed=5):
    rnd = random.Random(seed)
    for o in obs:
        p0 = Vector(o.location)
        dirv = Vector((p0.x, 0, 0)).normalized() if abs(p0.x) > 0.5 else Vector((1, 0, 0))
        p1 = p0 + dirv * d * rnd.uniform(0.8, 1.2) + Vector((0, rnd.uniform(2, 6), 0))
        o.rotation_euler[2] = math.atan2(dirv.x, -dirv.y) + math.pi
        run_away(o, t0, t1, tuple(p0), tuple(p1))


def throw_obj(name, kind, a, b, t0, t1, arc=2.0, s=1.0):
    ob = item(kind, name, s=s, loc=tuple(a))
    mid = (Vector(a) + Vector(b)) / 2 + Vector((0, 0, arc))
    ob.keyframe_insert("location", frame=F(t0))
    ob.location = tuple(mid)
    ob.keyframe_insert("location", frame=F((t0 + t1) / 2))
    ob.location = tuple(b)
    ob.keyframe_insert("location", frame=F(t1))
    for ax in range(3):
        ob.rotation_euler[ax] = 0
    ob.keyframe_insert("rotation_euler", frame=F(t0))
    ob.rotation_euler = (4, 6, 3)
    ob.keyframe_insert("rotation_euler", frame=F(t1))
    gone(ob, t1 + 0.02)
    return ob


def sky_greg(center=(0, 0, 60), seed=4):
    sky_scene(center=center, seed=seed, n=26)


def near_clouds(prefix, center, n=6, seed=2, r=(9, 18), dz=(-6, 6)):
    rnd = random.Random(seed)
    for i in range(n):
        a = rnd.uniform(0, math.tau)
        rr = rnd.uniform(*r)
        W.cloud(f"{prefix}{i}", (center[0] + math.cos(a) * rr, center[1] + abs(math.sin(a)) * rr + 4, center[2] + rnd.uniform(*dz)),
                rnd.uniform(1.0, 2.0), None, seed * 50 + i)


def rising(ch, t0, t1, p0, p1):
    ch.pose(t0, loc=p0)
    ch.pose(t1, loc=p1)
    set_interp(ch.root, "location", F(t0), "LINEAR")
    drift(ch, 1.0)


GFACE = lambda p=GRP: up(p, FH * GSC)
EFACE = lambda p=EDP: up(p, FH)


# ================================================================== BREATH KIT
BSC = 1.45                               # Brad's scale
BRP = (-1.9, -31.5, 0.0)                 # Brad on the street
SKYC = (0.0, 0.0, 60.0)                  # sky centre for the climax
AIR = 14.0                               # "forty feet up" over the street
FTN = (0.0, -42.0, 0.0)


def _mix(a, b, k):
    return tuple(a[i] * (1 - k) + b[i] * k for i in range(3))


def cheeks(ch, t_on=None, t_off=None, s=1.0, red=0.38):
    """Two puffed cheeks on the head. t_on None = already puffed. Returns the pivots."""
    col = _mix(ch.skin_c, (0.95, 0.25, 0.25), red)
    Mc = mat(ch.name + "_cheek", col, 0.38)
    obs = []
    for sx in (-1, 1):
        o = sphere(f"{ch.name}_cheek{sx}", 0.25 * s, (sx * 0.36, -0.52, -0.22), Mc, (1.0, 0.85, 0.95), parent=ch.head,
                   coll=ch.coll, seg=16)
        obs.append(o)
    if t_on is not None:
        for o in obs:
            o.scale = (0.01,) * 3
            o.keyframe_insert("scale", frame=F(t_on - 0.02))
            o.scale = (1.25, 1.05, 1.2)
            o.keyframe_insert("scale", frame=F(t_on + 0.1))
            o.scale = (1.0, 0.85, 0.95)
            o.keyframe_insert("scale", frame=F(t_on + 0.22))
    else:
        for o in obs:
            o.scale = (1.0, 0.85, 0.95)
    for o in obs:
        noise(o, "scale", 0, 0.04, 3)
    if t_off is not None:
        cheeks_off(obs, t_off)
    return obs


def cheeks_off(obs, t):
    for o in obs:
        o.keyframe_insert("scale", frame=F(t - 0.03))
        o.scale = (0.01,) * 3
        o.keyframe_insert("scale", frame=F(t + 0.07))


def strain(ch, t):
    ch.face(t, eyes="angry", mouth="flat")


def gasp(ch, t, obs=None, snd=True):
    if obs:
        cheeks_off(obs, t)
    ch.face(t, eyes="wide", mouth="o")
    if snd:
        sfx(t, "gasp")


def stopwatch(name, loc, tex, s=1.0, facing_="-Y", t=None):
    root = empty(name, loc)
    cyl(name + "_b", 1.0 * s, 0.35 * s, (0, 0, 0), mat("watch_silver", hexc("#c9ccd2"), 0.2, metal=0.8), 32, rot=(90, 0, 0),
        parent=root)
    cyl(name + "_btn", 0.18 * s, 0.4 * s, (0, 0, 1.15 * s), mat("watch_silver", hexc("#c9ccd2"), 0.2, metal=0.8), 12, parent=root)
    card(name + "_f", 1.7 * s, 1.7 * s, (0, -0.19 * s, 0), img_mat(tex, os.path.join(TEX, tex + ".png"), 0.4, emit=0.4),
         "-Y", parent=root)
    noise(root, "rotation_euler", 1, 0.08, 6)
    if t is not None:
        pop_in(root, t, 1.0)
        sfx(t, "click", 0.8)
    return root


def water_jet(name, ch, t0, t1, length=10.0, r=0.18, snd=True):
    Mw = mat("water_jet", hexc("#bfe8ff"), 0.08, emit=hexc("#6fc3ff"), estr=1.6, alpha=0.85)
    Mc = mat("water_core", hexc("#ffffff"), 0.1, emit=hexc("#dff4ff"), estr=2.5)
    piv = empty(name, (0, -0.62, -0.25), parent=ch.head, coll=ch.coll)
    cyl(name + "_c", r, length, (0, -length / 2, 0), Mw, 16, rot=(90, 0, 0), parent=piv, coll=ch.coll, r2=0.9)
    cyl(name + "_k", r * 0.5, length * 0.8, (0, -length * 0.4, 0), Mc, 12, rot=(90, 0, 0), parent=piv, coll=ch.coll, r2=0.4)
    piv.scale = (1, 0.01, 1)
    piv.keyframe_insert("scale", frame=F(t0 - 0.02))
    piv.scale = (1, 1, 1)
    piv.keyframe_insert("scale", frame=F(t0 + 0.12))
    piv.keyframe_insert("scale", frame=F(t1))
    piv.scale = (0.01, 0.01, 0.01)
    piv.keyframe_insert("scale", frame=F(t1 + 0.08))
    noise(piv, "rotation_euler", 2, 0.04, 3)
    noise(piv, "scale", 0, 0.1, 2)
    if snd:
        sfx(t0, "spray", 0.9)
    return piv


def air_jet(name, ch, t0, t1, length=4.0):
    Ma = mat("air_jet", hexc("#ffffff"), 0.3, emit=hexc("#eef6ff"), estr=1.2, alpha=0.55)
    piv = empty(name, (0, -0.62, -0.25), parent=ch.head, coll=ch.coll)
    cyl(name + "_c", 0.12, length, (0, -length / 2, 0), Ma, 12, rot=(90, 0, 0), parent=piv, coll=ch.coll, r2=1.1)
    piv.scale = (1, 0.01, 1)
    piv.keyframe_insert("scale", frame=F(t0 - 0.02))
    piv.scale = (1, 1, 1)
    piv.keyframe_insert("scale", frame=F(t0 + 0.08))
    piv.keyframe_insert("scale", frame=F(t1))
    piv.scale = (0.01, 0.01, 0.01)
    piv.keyframe_insert("scale", frame=F(t1 + 0.1))
    noise(piv, "scale", 0, 0.25, 1.5)
    return piv


def swimcap(ch):
    Mc = mat("cap_red", hexc("#e8302a"), 0.3)
    sphere(ch.name + "_cap", 0.66, (0, 0, 0.2), Mc, (1.0, 1.0, 0.78), parent=ch.head, coll=ch.coll, seg=24)
    Mg = mat("goggle_lens", hexc("#2fd0ff"), 0.05, emit=hexc("#2fd0ff"), estr=0.6)
    Mk = mat("goggle_rim", hexc("#1b1b1f"), 0.4)
    for sx in (-1, 1):
        cyl(f"{ch.name}_gog{sx}", 0.2, 0.12, (sx * 0.26, -0.62, 0.42), Mk, 16, rot=(90, 0, 0), parent=ch.head, coll=ch.coll)
        cyl(f"{ch.name}_gogl{sx}", 0.15, 0.14, (sx * 0.26, -0.63, 0.42), Mg, 16, rot=(90, 0, 0), parent=ch.head, coll=ch.coll)


def medal(ch):
    Mg = mat("gold", hexc("#e2b23a"), 0.3, metal=0.6)
    box(ch.name + "_rib", (0.25, 0.06, 0.9), (0, -0.53, 1.6), mat("ribbon_blue", hexc("#2f6fe0"), 0.6), 0.02, parent=ch.hip, coll=ch.coll)
    cyl(ch.name + "_medal", 0.3, 0.08, (0, -0.56, 1.1), Mg, 24, rot=(90, 0, 0), parent=ch.hip, coll=ch.coll)


def brad(t0, t1, expr="smug", p=BRP, rot=None, look=None, puff=True, t_puff=None, cs=1.2):
    B = chars.Char("Brad", skin="#e9c39a", shirt="#e9c39a", pants="#2f6fe0", hair="bald", face="villain", sleeves="none",
                   scale=BSC)
    _live(B, t0, t1, expr, 0.6)
    B.pose(t0, loc=p, rot=facing(p, look) if look else (rot or 0))
    swimcap(B)
    medal(B)
    B.ck = cheeks(B, t_puff, s=cs) if puff or t_puff else []
    if puff:
        B.face(t0, eyes="half", mouth="flat")
    return B


def pizza_guy(t0, t1, expr="determined", p=(0, -34, 0), rot=0):
    P = chars.Char("Pizza", skin="#c99a72", shirt="#e8302a", pants="#22232a", hair="cap", hair_color="#e8302a", face="kid")
    _live(P, t0, t1, expr)
    P.pose(t0, loc=p, rot=rot)
    return P


def pizza_box(name, parent=None, coll=None, loc=(0, -0.4, -2.3), s=1.0):
    root = empty(name, loc, parent=parent, coll=coll)
    box(name + "_b", (1.8 * s, 1.8 * s, 0.3 * s), (0, 0, 0), mat("pizza_box", hexc("#f2ead8"), 0.8), 0.03, parent=root, coll=coll)
    c = card(name + "_lid", 1.6 * s, 1.6 * s, (0, 0, 0.16 * s), img_mat("pizza_lid", os.path.join(TEX, "pizza_lid.png"), 0.6),
             "-Y", parent=root, coll=coll)
    c.rotation_euler = (0, 0, 0)
    return root


def feather(name, parent=None, coll=None, loc=(0, 0, 0), s=1.0, rot=(0, 0, 0)):
    root = empty(name, loc, parent=parent, coll=coll, rot=rot)
    sphere(name + "_v", 0.22 * s, (0, 0, 0.35 * s), mat("feather", hexc("#e9ecf2"), 0.6, emit=hexc("#ffffff"), estr=0.2),
           (0.55, 0.15, 1.9), parent=root, coll=coll, seg=12)
    cyl(name + "_q", 0.03 * s, 1.2 * s, (0, 0, 0.3 * s), mat("quill", hexc("#8a8f9a"), 0.5), 6, parent=root, coll=coll)
    return root


def fire_on(name, loc, t_on=None, t_off=None, n=6, spread=(4, 0.5, 0)):
    fl = fx.fire_cluster(name, loc, spread=spread, n=n, h=(2.4, 4.4), w=(1.4, 2.4), seed=len(name))
    for o in fl:
        if t_off is not None:
            o.keyframe_insert("scale", frame=F(t_off))
            o.scale = (0.01,) * 3
            o.keyframe_insert("scale", frame=F(t_off + 0.35))
    lt = light(name + "_l", "POINT", (loc[0], loc[1] - 3, loc[2] + 3), 6000, (1.0, 0.45, 0.12), 2.0)
    if t_off is not None:
        lt.data.keyframe_insert("energy", frame=F(t_off))
        lt.data.energy = 0
        lt.data.keyframe_insert("energy", frame=F(t_off + 0.35))
    return fl


def lift_overhead(ch, ob, t):
    ch.pose(t, armL=(172, 8), armR=(172, 8))
    ob.parent = ch.root
    ob.location = (0, 0, 7.4)


def spiral(ch, t0, t1, p0, p1, turns=2.5, r0=7.0, steps=28):
    """Deflating-balloon flight: a shrinking spiral from p0 to p1 with tumbling."""
    for i in range(steps + 1):
        k = i / steps
        t = t0 + (t1 - t0) * k
        a = k * turns * math.tau
        r = r0 * (1 - k) + 1.0
        c = Vector(p0).lerp(Vector(p1), k)
        loc = (c.x + math.cos(a) * r, c.y + math.sin(a) * r * 0.6, c.z + math.sin(a * 1.7) * 1.2)
        ch.root.location = loc
        ch.root.keyframe_insert("location", frame=F(t))
        ch.root.rotation_euler = (math.radians(70 * math.sin(a)), math.radians(k * 720), a)
        ch.root.keyframe_insert("rotation_euler", frame=F(t))
    set_interp(ch.root, "location", F(t0), "LINEAR")


def eddie_fly(t0, t1, expr="determined", p=(0, -34, AIR), rot=0, puff=True, t_puff=None, tilt=60):
    E = ed(t0, t1, expr, p=p, rot=rot)
    superman(E, t0, tilt)
    cape(E, "#2f6fe0")
    drift(E, 0.8)
    E.ck = cheeks(E, t_puff) if (puff or t_puff) else []
    if puff:
        strain(E, t0)
    return E


def ef(t, p):
    """Eddie's face point when flying (root tilt ~60): roughly above and ahead of the root."""
    return up(p, 3.0)


def gma(t0, t1, expr="smug", p=(4.0, -34.0, 0), rot=0, look=None, puff=True, t_puff=None):
    G = gma_at(t0, t1, expr, p=p, rot=rot, look=look)
    G.ck = cheeks(G, t_puff, red=0.45) if (puff or t_puff) else []
    if puff:
        G.face(t0, eyes="half", mouth="flat")
    return G


def puff_people(t0, t1, pts, look=(0, -60, 0), seed=0, mode="watch"):
    """Instanced townsfolk with puffed cheeks."""
    srcs = []
    for j in range(4):
        src = D.collections.new(f"PP_puff{seed}_{j}")
        k = chars.kid(600 + j * 3, coll=src)
        k.pose(t0, loc=(0, 0, 0), rot=0)
        k.blink(t0, t1)
        k.face(t0, eyes="half" if j % 2 else "normal", mouth="flat")
        cheeks(k, s=0.95)
        if mode == "cheer":
            k.act(t0, "cheer")
            k.jump(t0 + (j % 3) * 0.1, 1.2, 0.45)
        srcs.append(src)
    rnd = random.Random(seed)
    out = []
    for i, p in enumerate(pts):
        out.append(instance(f"ppf{seed}_{i}", srcs[rnd.randrange(4)], p, rot=(0, 0, facing(p, look) + rnd.uniform(-12, 12))))
    return out


# ================================================================== HOOK
@S(1, 0, 3, "HOOK: Eddie flying at the lens over the town, cheeks puffed, cape flapping")
def s01(t0, t1):
    street()
    p0, p1 = (3, -33, AIR + 1.2), (1, -38.5, AIR)
    E = eddie_fly(t0, t1, "determined", p=p0, rot=facing(p0, p1))
    E.pose(t1, loc=p1)
    cam = Cam()
    ck(cam, t0, (-1, -44, AIR + 3.5), ef(t0, p0), lens=24, fstop=6)
    ck(cam, t1, (-1.5, -43.5, AIR + 3.2), ef(t1, p1), lens=26, fstop=6)
    cam.crash(t0, 16, 22, 0.14)
    cam.handheld(1.4)
    sfx(0.0, "whoosh")
    sfx(0.02, "wind", 0.6, dur=1.0)


@S(2, 3, 8, "you only have a superpower: close-up, Eddie's puffed cheeks, sparkles around him")
def s02(t0, t1):
    street()
    p = (0, -36, AIR)
    E = eddie_fly(t0, t1, "determined", p=p, rot=0, tilt=20)
    E.pose(t0, armR=(175, 6), armL=(175, 6), head=(0, -10, 0))
    sparkle("sp2", up(p, 6.0), t0 + 0.1, 1.0)
    cam = Cam()
    cam.push(t0, t1, up(p, 4.4), 7.0, 5.0, yaw=-14, pitch=-4, lens=26, fstop=4, yaw1=-4)
    cam.handheld(0.9)
    sfx(t0 + 0.1, "sparkle", 0.7)


@S(3, 8, 13, "while you're holding your breath: extreme close-up, the cheeks swell even bigger")
def s03(t0, t1):
    street()
    p = (0, -36, AIR)
    E = eddie_fly(t0, t1, "determined", p=p, rot=0, tilt=12)
    for o in E.ck:
        o.keyframe_insert("scale", frame=F(t0))
        o.scale = (1.3, 1.1, 1.25)
        o.keyframe_insert("scale", frame=F(t0 + 0.5))
    E.face(t0 + 0.3, eyes="closed", mouth="flat")
    cam = Cam()
    cam.push(t0, t1, up(p, 4.6), 4.2, 3.3, yaw=10, pitch=0, lens=30, fstop=3.5)
    cam.handheld(1.0)
    sfx(t0 + 0.05, "inflate", 0.5)


@S(4, 13, 19, "And I was forty feet up: high wide, tiny Eddie hovering way above the street")
def s04(t0, t1):
    street()
    p = (0, -36, AIR)
    E = eddie_fly(t0, t1, "worried", p=p, rot=0, tilt=10)
    E.pose(t0, armL=(60, 40), armR=(60, 40))
    stopwatch("sw4", (3.5, -38, AIR + 4.5), "watch_3s", 0.9, t=t0 + 0.4)
    cam = Cam()
    ck(cam, t0, (10, -58, AIR + 6), (0, -36, AIR - 3), lens=20, fstop=11)
    ck(cam, t1, (7, -56, AIR + 9), (0, -36, AIR - 1), lens=22, fstop=11)
    cam.handheld(0.8)
    sfx(t0, "wind", 0.5, dur=1.2)


@S(5, 19, 22, "out of air!: cheeks pop, he gasps and drops, crash zoom")
def s05(t0, t1):
    street()
    p = (0, -36, AIR)
    E = eddie_fly(t0, t1, "worried", p=p, rot=0, tilt=10)
    tg = T(20)
    gasp(E, tg, E.ck)
    E.face(tg + 0.25, "terror")
    E.pose(tg, loc=p)
    E.pose(t1 + 0.3, loc=up(p, -4.5))
    E.pose(tg + 0.1, armL=(120, 60), armR=(120, 60))
    E.wiggle(tg + 0.15, t1 + 0.3, "armL", (20, 15), 9, (120, 60))
    E.wiggle(tg + 0.15, t1 + 0.3, "armR", (20, 15), 9.5, (120, 60))
    cam = Cam()
    cam.push(t0, t1, up(p, 4.0), 6.0, 6.5, yaw=-8, pitch=6, lens=24, fstop=5, pitch1=-6)
    cam.crash(tg, 22, 30, 0.1)
    cam.handheld(1.6)
    sfx(tg + 0.15, "whoosh", 0.7)


# ================================================================== SOCIETY
@S(6, 22, 31, "everyone here holds their breath all day: street of townsfolk, every face puffed")
def s06(t0, t1):
    street()
    pts = ring_pts((0, -32, 0), 4, 12, 16, 20, 340, seed=6)
    pts = [p for p in pts if not (abs(p[0]) < 2.5 and p[1] < -36)]
    puff_people(t0, t1, pts, look=(0, -60, 0), seed=6)
    cam = Cam()
    cam.push(t0, t1, (0, -32, 4.0), 22, 16, yaw=-10, pitch=8, lens=22, fstop=11, yaw1=8)
    cam.handheld(0.8)


@S(7, 31, 35, "Firefighters puff up: fireman's cheeks and chest swell")
def s07(t0, t1):
    street()
    fire_on("bkf7", (BAK[0], BAK[1] - 0.5, 4.0), n=6)
    p = (-8.0, -30.0, 0)
    Fi = fire_at(t0, t1, "determined", p=p, look=(BAK[0], BAK[1], 3))
    tp = T(32)
    Fi.ck = cheeks(Fi, tp, s=1.1)
    Fi.face(tp, eyes="angry", mouth="flat")
    Fi.torso.keyframe_insert("scale", frame=F(tp - 0.02))
    Fi.torso.scale = (1.15, 1.25, 1.05)
    Fi.torso.keyframe_insert("scale", frame=F(tp + 0.15))
    sfx(tp - 0.05, "inflate", 0.8)
    cam = Cam()
    r = facing(p, (BAK[0], BAK[1], 3))
    cam.push(t0, t1, up(p, 4.2), 6.5, 4.8, yaw=r + 35, pitch=2, lens=26, fstop=4, yaw1=r + 25)
    cam.crash(tp, 24, 30, 0.1)
    cam.handheld(1.0)


@S(8, 35, 39, "and spray water like hoses: water jet from his mouth puts out the burning bakery")
def s08(t0, t1):
    street()
    fire_on("bkf8", (BAK[0], BAK[1] - 0.5, 4.0), t_off=t0 + 0.8, n=6)
    p = (-8.0, -30.0, 0)
    Fi = fire_at(t0, t1, "determined", p=p, look=(BAK[0], BAK[1], 3))
    Fi.torso.scale = (1.15, 1.25, 1.05)
    Fi.ck = cheeks(Fi, s=1.1)
    Fi.face(t0, eyes="angry", mouth="o")
    Fi.pose(t0, head=(0, -12, 0))
    water_jet("wj8", Fi, t0 + 0.05, t1, length=12.0)
    cam = Cam()
    ck(cam, t0, (6, -44, 4.0), (-11, -26, 4.2), lens=20, fstop=11)
    ck(cam, t1, (5, -42, 4.4), (-11, -25, 4.6), lens=22, fstop=11)
    cam.handheld(1.0)
    sfx(t0 + 0.8, "splash", 0.5)


@S(9, 39, 45, "The pizza guy holds it: pizza guy close, cheeks puff, pizza box in hand")
def s09(t0, t1):
    street()
    p = (-6.0, -34.0, 0)
    P = pizza_guy(t0, t1, "smug", p=p, rot=-10)
    P.pose(t0, armR=(80, -10))
    pizza_box("pz9", parent=P.shR, coll=P.coll, loc=(0, -0.6, -2.3), s=0.9)
    tp = T(42)
    P.ck = cheeks(P, tp)
    P.face(tp, eyes="angry", mouth="flat")
    sfx(tp - 0.05, "inflate", 0.6)
    cam = Cam()
    cam.push(t0, t1, up(p, 4.0), 7.0, 5.2, yaw=-16, pitch=2, lens=26, fstop=4, yaw1=-6)
    cam.handheld(0.9)


@S(10, 45, 49, "and delivers in one second: zip, dust trail, the pizza is already in dad's hands")
def s10(t0, t1):
    street()
    pd = (GMH[0], GMH[1] - 2.0, 0)
    Dd = dad_at(t0, t1, "shock", p=pd, rot=0)
    Dd.pose(t0, armL=(75, -14), armR=(75, -14))
    tz = t0 + 0.25
    P = pizza_guy(t0, t1, "determined", p=(-30, -28, 0), rot=-90)
    P.run(tz - 0.12, tz, (-30, -28, 0), (GMH[0] - 3.5, GMH[1] - 3.0, 0), rate=12)
    P.run(tz + 0.02, tz + 0.17, (GMH[0] - 3.5, GMH[1] - 3.0, 0), (GMH[0] + 30, -28, 0), rate=12)
    P.ck = cheeks(P)
    pz = pizza_box("pz10", parent=Dd.root, coll=Dd.coll, loc=(0, -1.3, 3.0), s=0.9)
    pop_in(pz, tz, 1.0)
    for k in range(5):
        dust(f"d10_{k}", (-20 + k * 7, -28, 0.3), tz - 0.1 + k * 0.03, 0.45, 4)
    Dd.face(tz + 0.1, "shock")
    cam = Cam()
    ck(cam, t0, (6, -42, 4.0), (GMH[0] - 1, GMH[1] - 2, 3.6), lens=24, fstop=8)
    ck(cam, t1, (7, -39, 4.2), (GMH[0], GMH[1] - 2, 4.2), lens=26, fstop=8)
    cam.crash(tz, 22, 28, 0.08)
    cam.handheld(1.2)
    sfx(tz - 0.1, "whoosh")
    sfx(tz + 0.05, "ding", 0.6)


@S(11, 49, 55, "And Grandma can hold hers: grandma close-up, cheeks puffed, stopwatch 10:00 pops up")
def s11(t0, t1):
    street()
    p = (2.0, -34.0, 0)
    G = gma(t0, t1, "smug", p=p, rot=-8, t_puff=t0 + 0.15)
    G.face(t0 + 0.15, eyes="half", mouth="flat")
    stopwatch("sw11", (5.0, -35.5, 5.2), "watch_10m", 0.8, t=T(55))
    cam = Cam()
    cam.push(t0, t1, up(p, 4.4), 7.5, 6.0, yaw=14, pitch=2, lens=26, fstop=5, yaw1=4)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "inflate", 0.6)


@S(12, 55, 57, "for ten minutes: grandma lifts a car over her head")
def s12(t0, t1):
    street()
    p = (2.0, -34.0, 0)
    G = gma(t0, t1, "smug", p=p, rot=0)
    car = W.car("car12", (0, 0, 0), "#3f7fd9", rot=90)
    car.scale = (0.55,) * 3
    car.parent = G.root
    car.location = (0, 0, 2.0)
    car.keyframe_insert("location", frame=F(t0))
    G.pose(t0, armL=(60, 8), armR=(60, 8))
    car.location = (0, 0, 7.6)
    car.keyframe_insert("location", frame=F(t0 + 0.35))
    G.pose(t0 + 0.35, armL=(172, 8), armR=(172, 8))
    noise(car, "rotation_euler", 1, 0.05, 4)
    cam = Cam()
    cam.push(t0, t1, up(p, 5.5), 16, 13, yaw=-8, pitch=-6, lens=22, fstop=8)
    cam.handheld(1.0)
    sfx(t0 + 0.1, "whoosh", 0.6)


@S(13, 57, 62, "so nobody messes with Grandma: Leo backs away, grandma glares with the car up")
def s13(t0, t1):
    street()
    p = (2.0, -34.0, 0)
    G = gma(t0, t1, "angry", p=p, rot=-30)
    car = W.car("car13", (0, 0, 0), "#3f7fd9", rot=90)
    car.scale = (0.55,) * 3
    car.parent = G.root
    car.location = (0, 0, 7.6)
    G.pose(t0, armL=(172, 8), armR=(172, 8))
    G.face(t0, eyes="angry", mouth="flat")
    pl = (-3.5, -37, 0)
    L = leo2(t0, t1, "terror", p=pl, look=up(p, 4))
    L.act(t0, "recoil")
    L.pose(t0, loc=pl)
    L.pose(t1, loc=(-5.0, -39, 0))
    L.panic(t0 + 0.3, t1)
    cam = Cam()
    ck(cam, t0, (3, -52, 4.5), (-1.0, -35.5, 5.0), lens=18, fstop=8)
    ck(cam, t1, (2.5, -50, 4.2), (-1.2, -35.5, 5.2), lens=19, fstop=8)
    cam.handheld(1.0)


# ================================================================== MY POWER
@S(14, 62, 66, "My power is flying: Eddie puffs his cheeks and lifts out of his seat in class")
def s14(t0, t1):
    R, ks = class_set(t0, t1)
    E = eddie_desk(t0, t1, "grin")
    sx, sy, sz = W.seat_pos(E_DESK)
    tp = t0 + 0.2
    E.ck = cheeks(E, tp)
    strain(E, tp)
    E.pose(tp, loc=(sx, sy, sz))
    E.pose(t1, loc=(sx, sy, sz + 2.4), legL=(20, 4), legR=(-10, -4), armL=(60, 40), armR=(60, 40))
    sparkle("sp14", (sx, sy, sz + 7), t1 - 0.3, 0.8)
    cam = Cam()
    cam.push(t0, t1, (sx, sy, sz + 4.4), 8.0, 6.5, yaw=180, pitch=4, lens=24, fstop=5, pitch1=10)
    cam.handheld(0.8)
    sfx(tp, "inflate", 0.6)
    sfx(t1 - 0.3, "rise", 0.6)


@S(15, 66, 76, "But I can only hold my breath for three seconds: hovering, the 0:03 stopwatch ticks")
def s15(t0, t1):
    R, ks = class_set(t0, t1)
    E = eddie_desk(t0, t1, "determined")
    sx, sy, sz = W.seat_pos(E_DESK)
    E.ck = cheeks(E)
    strain(E, t0)
    E.pose(t0, loc=(sx, sy, sz + 2.4), legL=(20, 4), legR=(-10, -4), armL=(60, 40), armR=(60, 40))
    drift(E, 1.0)
    stopwatch("sw15", (sx - 2.8, sy + 1.5, sz + 7.2), "watch_3s", 0.75, facing_="+Y", t=T(74))
    D.objects["sw15"].rotation_euler[2] = math.radians(180)
    for k in ks[:6]:
        k.face(t0, "sus")
    cam = Cam()
    cam.push(t0, t1, (sx - 1.0, sy, sz + 5.4), 7.6, 6.6, yaw=170, pitch=8, lens=20, fstop=8, yaw1=186)
    cam.handheld(0.8)


@S(16, 76, 79, "One, two, three: extreme close-up, his face shaking, eyes squeezing")
def s16(t0, t1):
    R, ks = class_set(t0, t1, kids=0)
    E = eddie_desk(t0, t1, "determined")
    sx, sy, sz = W.seat_pos(E_DESK)
    E.ck = cheeks(E)
    E.pose(t0, loc=(sx, sy, sz + 2.4), legL=(20, 4), legR=(-10, -4))
    for i, wi in enumerate((76, 77, 78)):
        tt = T(wi)
        E.face(tt, eyes=("angry", "squint", "closed")[i], mouth="flat")
        sfx(tt, "click", 0.9)
        for o in E.ck:
            o.keyframe_insert("scale", frame=F(tt))
            o.scale = (1.0 + 0.12 * (i + 1), 0.9 + 0.06 * (i + 1), 0.95 + 0.1 * (i + 1))
            o.keyframe_insert("scale", frame=F(tt + 0.08))
    noise(E.root, "location", 0, 0.05, 30)
    cam = Cam()
    cam.push(t0, t1, (sx, sy, sz + 2.4 + FH), 4.2, 3.0, yaw=180, pitch=2, lens=30, fstop=3.5)
    cam.handheld(1.4)


@S(17, 79, 80, "Gasp!: cheeks pop, mouth wide open")
def s17(t0, t1):
    R, ks = class_set(t0, t1, kids=0)
    E = eddie_desk(t0, t1, "determined")
    sx, sy, sz = W.seat_pos(E_DESK)
    E.ck = cheeks(E)
    E.pose(t0, loc=(sx, sy, sz + 2.4), legL=(20, 4), legR=(-10, -4))
    gasp(E, t0 + 0.04, E.ck)
    E.act(t0 + 0.04, "shock")
    cam = Cam()
    cam.push(t0, t1, (sx, sy, sz + 2.4 + FH), 3.6, 4.4, yaw=180, pitch=2, lens=28, fstop=3.5)
    cam.crash(t0 + 0.04, 34, 24, 0.08)
    cam.handheld(1.6)


@S(18, 80, 81, "Bonk!: he drops face first onto his desk, stars")
def s18(t0, t1):
    R, ks = class_set(t0, t1)
    E = eddie_desk(t0, t1, "terror")
    sx, sy, sz = W.seat_pos(E_DESK)
    E.pose(t0, loc=(sx, sy, sz + 2.0))
    tb = t0 + 0.14
    E.pose(tb, loc=(sx, sy, sz), torso=(0, 40, 0), head=(0, 25, 0), armL=(100, 30), armR=(100, 30))
    E.face(tb, eyes="closed", mouth="wavy")
    stars_ring(E, tb, t1 + 0.3, z=4.8)
    cam = Cam()
    cam.push(t0, t1, (sx, sy, sz + 3.6), 6.0, 5.6, yaw=150, pitch=14, lens=26, fstop=5)
    cam.crash(tb, 22, 28, 0.08)
    cam.handheld(1.8)
    sfx(tb, "bonk")


@S(19, 81, 85, "The whole class laughed: wide, every kid points and laughs, Eddie slumped on the desk")
def s19(t0, t1):
    R, ks = class_set(t0, t1)
    E = eddie_desk(t0, t1, "cry")
    E.pose(t0, torso=(0, 30, 0), head=(0, 10, 0))
    for i, k in enumerate(ks):
        laugh(k, t0, t1, rate=4.5 + i % 3)
        k.act(t0, "point" if i % 2 else "hands_head", 0.8)
    cam = Cam()
    cam.push(t0, t1, (1, 0, 3.0), 11, 10, yaw=180, pitch=16, lens=18, fstop=11, yaw1=170)
    cam.handheld(1.0)
    sfx(t0, "kids_laugh")


# ================================================================== BUBBLE BRAD
@S(20, 85, 91, "Then Bubble Brad came to town: he drops onto the street, cheeks huge, dust ring")
def s20(t0, t1):
    street()
    tl = T(87)
    B = brad(t0, t1, "smug", p=up(BRP, 18), rot=0)
    B.pose(t0, loc=up(BRP, 18), legL=(-20, 6), legR=(20, -6))
    B.pose(tl, loc=BRP, legL=(-10, 4), legR=(10, -4), armL=(40, 40), armR=(40, 40))
    B.pose(tl + 0.15, loc=up(BRP, -0.4), armL=(10, 10), armR=(10, 10))
    B.pose(tl + 0.35, loc=BRP)
    set_interp(B.root, "location", F(t0), "BEZIER", "EASE_IN")
    dust("d20", up(BRP, 0.3), tl, 0.8, 10)
    obs = people(t0, t1, "scared", ring_pts(BRP, 8, 13, 10, 20, 160, seed=20), look=BRP, seed=20)
    flee(obs, tl, t1 + 0.4, 6, seed=20)
    cam = Cam()
    ck(cam, t0, (4, -50, 4.0), up(BRP, 9), lens=18, fstop=11)
    ck(cam, t1, (3, -47, 3.6), up(BRP, 6.0), lens=20, fstop=11)
    cam.crash(tl, 16, 22, 0.1)
    cam.handheld(1.8)
    sfx(t0, "whoosh", 0.8)
    sfx(tl, "stomp")
    sfx(tl + 0.05, "boom", 0.6)


@S(21, 91, 93, "Champion diver: low-angle close-up, goggles, gold medal glints")
def s21(t0, t1):
    street()
    B = brad(t0, t1, "smug", p=BRP, rot=0)
    B.act(t0, "fists")
    sparkle("sp21", (BRP[0], BRP[1] - 1.0, 2.0 * BSC + 1.1 * BSC), t0 + 0.15, 0.6)
    cam = Cam()
    cam.push(t0, t1, up(BRP, 4.5 * BSC), 7.0, 5.6, yaw=12, pitch=-12, lens=24, fstop=5, yaw1=-4)
    cam.handheld(0.8)
    sfx(t0 + 0.15, "sparkle", 0.8)


@S(22, 93, 101, "He can hold his breath for an hour: orbit Brad, the 60:00 stopwatch pops beside him")
def s22(t0, t1):
    street()
    B = brad(t0, t1, "smug", p=BRP, rot=0)
    B.act(t0, "cross")
    stopwatch("sw22", (BRP[0] + 4.2, BRP[1] - 1.5, 7.4), "watch_60m", 1.0, t=T(99))
    obs = people(t0, t1, "lookup", ring_pts(BRP, 9, 13, 8, 30, 150, seed=22), look=up(BRP, 6), seed=22)
    cam = Cam()
    cam.orbit(t0, t1, up(BRP, 5.5), 15.0, -22, 10, pitch=4, lens=24, fstop=8)
    cam.handheld(0.8)


@S(23, 101, 105, "He threw a bus: Brad hurls a school bus down the street")
def s23(t0, t1):
    street()
    B = brad(t0, t1, "furious", p=BRP, rot=0)
    B.face(t0, eyes="angry", mouth="flat")
    th = T(102) + 0.1
    b = bus("bus23", (0, 0, 0), s=0.55)
    p_top = Vector(BRP) + Vector((0, 0, 7.5 * BSC / 1.45 + 2.5))
    b.location = tuple(p_top)
    b.keyframe_insert("location", frame=F(t0))
    b.keyframe_insert("rotation_euler", frame=F(th))
    B.pose(t0, armL=(172, 8), armR=(172, 8))
    B.pose(th, armL=(60, 8), armR=(60, 8), torso=(0, 14, 0))
    b.keyframe_insert("location", frame=F(th))
    b.location = (-34, -26, 3)
    b.keyframe_insert("location", frame=F(t1 + 0.2))
    b.rotation_euler = (math.radians(200), math.radians(60), math.radians(90))
    b.keyframe_insert("rotation_euler", frame=F(t1 + 0.2))
    cam = Cam()
    ck(cam, t0, (10, -50, 4.0), up(BRP, 7), lens=20, fstop=11)
    ck(cam, t1, (8, -48, 4.4), (-14, -28, 5), lens=20, fstop=11)
    cam.handheld(1.4)
    sfx(th - 0.05, "whoosh")
    sfx(t1 - 0.05, "crash", 0.8)


@S(24, 105, 109, "He smashed the bakery: Brad leaps, fist through the bakery sign, bread flies")
def s24(t0, t1):
    street()
    th = T(107) + 0.1
    pb = (BAK[0], BAK[1] - 3.5, 0)
    p0 = (-4, -32, 0)
    B = brad(t0, t1, "furious", p=p0, look=pb)
    B.face(t0, eyes="angry", mouth="flat")
    B.pose(t0, loc=p0)
    B.pose((t0 + th) / 2, loc=((p0[0] + pb[0]) / 2, (p0[1] + pb[1]) / 2, 5))
    B.pose(th, loc=pb, armR=(175, 0), armL=(30, 20))
    B.pose(th + 0.15, armR=(120, 0))
    Mb = mat("bread", hexc("#d99a4e"), 0.7)
    rnd = random.Random(24)
    for k in range(10):
        a = Vector((BAK[0] + rnd.uniform(-4, 4), BAK[1] - 0.5, rnd.uniform(2, 8)))
        o = sphere(f"bread24_{k}", 0.55, tuple(a), Mb, (1.4, 0.8, 0.8), seg=12)
        o.keyframe_insert("location", frame=F(th))
        o.location = tuple(a + Vector((rnd.uniform(-8, 8), -rnd.uniform(6, 12), rnd.uniform(-1, 5))))
        o.keyframe_insert("location", frame=F(th + 0.9))
        spin(o, th, th + 0.9, 0, seed=k)
        o.scale = (0.01,) * 3
        o.keyframe_insert("scale", frame=F(th - 0.02))
        o.scale = (1, 1, 1)
        o.keyframe_insert("scale", frame=F(th + 0.02))
    sign = D.objects.get("bakery_sign")
    if sign:
        sign.keyframe_insert("rotation_euler", frame=F(th))
        sign.keyframe_insert("location", frame=F(th))
        sign.rotation_euler[1] = math.radians(35)
        sign.location[2] -= 4
        sign.keyframe_insert("rotation_euler", frame=F(th + 0.3))
        sign.keyframe_insert("location", frame=F(th + 0.3))
    dust("d24", (BAK[0], BAK[1] - 2, 1), th, 1.2, 10)
    cam = Cam()
    ck(cam, t0, (4, -46, 5.0), (BAK[0] + 3, BAK[1], 6.5), lens=20, fstop=11)
    ck(cam, t1, (3, -44, 4.6), (BAK[0] + 2, BAK[1], 5.5), lens=22, fstop=11)
    cam.crash(th, 18, 24, 0.1)
    cam.handheld(1.6)
    sfx(th, "crash")
    sfx(t0 + 0.1, "whoosh", 0.6)


@S(25, 109, 113, "The firefighters sprayed him: two water jets hit Brad, he doesn't even blink")
def s25(t0, t1):
    street()
    B = brad(t0, t1, "smug", p=BRP, rot=20)
    B.act(t0, "cross")
    for i, pf in enumerate(((8.0, -38.0, 0), (11.0, -33.0, 0))):
        Fi = fire_at(t0, t1, "determined", p=pf, look=up(BRP, 4))
        Fi.torso.scale = (1.15, 1.25, 1.05)
        Fi.ck = cheeks(Fi, s=1.1)
        Fi.face(t0, eyes="angry", mouth="o")
        Fi.pose(t0, head=(0, -6, 0))
        d = (Vector(BRP) - Vector(pf)).length
        water_jet(f"wj25_{i}", Fi, t0 + 0.1 + i * 0.1, t1, length=d - 1.2, snd=(i == 0))
    splash("spl25", up(BRP, 2.0), t0 + 0.35, n=16, s=0.35, h=6)
    cam = Cam()
    ck(cam, t0, (-6, -50, 3.5), (3, -33, 4.5), lens=22, fstop=11)
    ck(cam, t1, (-5, -48, 3.8), (3, -33, 4.8), lens=24, fstop=11)
    cam.handheld(1.0)


@S(26, 113, 116, "Grandma punched him: grandma's punch bonks off his belly, she bounces back")
def s26(t0, t1):
    street()
    B = brad(t0, t1, "smug", p=BRP, rot=-60)
    tp = T(114) + 0.05
    pg0, pg1 = (6, -36, 0), (1.6, -33.4, 0)
    G = gma(t0, t1, "furious", p=pg0, look=up(BRP, 3))
    G.pose(t0, loc=pg0)
    G.run(t0, tp - 0.05, pg0, pg1, rate=6)
    G.pose(tp - 0.05, armR=(40, 0))
    G.pose(tp, armR=(95, -4), torso=(0, 12, 0))
    G.pose(tp + 0.35, loc=(7, -37, 0), armR=(30, 20), torso=(0, -10, 0))
    G.face(tp + 0.1, "shock")
    B.torso.keyframe_insert("scale", frame=F(tp))
    B.torso.scale = (1.1, 0.85, 1.0)
    B.torso.keyframe_insert("scale", frame=F(tp + 0.08))
    B.torso.scale = (1, 1, 1)
    B.torso.keyframe_insert("scale", frame=F(tp + 0.25))
    cam = Cam()
    ck(cam, t0, (14, -46, 3.5), (2.5, -33, 4.0), lens=24, fstop=8)
    ck(cam, t1, (13, -44, 3.6), (2.5, -33, 4.4), lens=26, fstop=8)
    cam.crash(tp, 24, 30, 0.08)
    cam.handheld(1.4)
    sfx(tp, "boing")
    sfx(tp + 0.05, "bonk", 0.6)


@S(27, 116, 118, "Nothing worked: Eddie close-up, worried, Brad looming behind")
def s27(t0, t1):
    street()
    pe = (3.0, -40.0, 0)
    E = ed(t0, t1, "worried", p=pe, rot=0)
    E.act(t0, "shock")
    B = brad(t0, t1, "smug", p=BRP, rot=0)
    cam = Cam()
    cam.push(t0, t1, up(pe, 4.4), 6.0, 5.0, yaw=8, pitch=-4, lens=26, fstop=5, look=up(pe, 4.8))
    cam.handheld(0.9)


# ================================================================== MY MOVE
@S(28, 118, 128, "So I took the biggest breath of my life: Eddie inhales, cheeks balloon, crash zoom")
def s28(t0, t1):
    street()
    pe = (3.0, -40.0, 0)
    E = ed(t0, t1, "determined", p=pe, rot=0)
    ti = T(120)
    E.pose(t0, head=(0, -8, 0))
    E.face(t0 + 0.1, eyes="angry", mouth="o")
    E.ck = cheeks(E, T(123), s=1.3)
    E.face(T(123), eyes="angry", mouth="flat")
    E.torso.keyframe_insert("scale", frame=F(ti))
    E.torso.scale = (1.15, 1.3, 1.08)
    E.torso.keyframe_insert("scale", frame=F(T(123) + 0.2))
    E.act(T(125), "fists")
    cam = Cam()
    cam.push(t0, t1, up(pe, 4.4), 8.0, 4.2, yaw=-6, pitch=0, lens=26, fstop=4)
    cam.crash(T(123), 26, 34, 0.1)
    cam.handheld(1.0)
    sfx(ti, "inflate")
    sfx(T(123), "rise", 0.6)


@S(29, 128, 132, "and flew straight at him: Eddie rockets up off the street, streaks into the sky")
def s29(t0, t1):
    street()
    pe = (3.0, -40.0, 0)
    E = eddie_fly(t0, t1, "determined", p=pe, rot=0, tilt=0)
    E.pose(t0, loc=pe, armR=(175, 6), armL=(175, 6))
    E.pose(t1, loc=up(pe, 22))
    set_interp(E.root, "location", F(t0), "BEZIER", "EASE_IN")
    dust("d29", up(pe, 0.2), t0 + 0.05, 1.2, 10)
    cam = Cam()
    ck(cam, t0, (10, -52, 1.5), up(pe, 4), lens=20, fstop=11)
    ck(cam, t1, (9, -50, 2.0), up(pe, 16), lens=20, fstop=11)
    cam.handheld(1.6)
    sfx(t0, "jet", 0.8)
    sfx(t0 + 0.05, "whoosh")


@S(30, 132, 134, "One... two...: sky, close on Eddie's face straining, Brad floating ahead")
def s30(t0, t1):
    sky_greg(SKYC)
    near_clouds("nc30", SKYC, 6, seed=30)
    p = up(SKYC, -1)
    E = eddie_fly(t0, t1, "determined", p=p, rot=0, tilt=20)
    for i, wi in enumerate((132, 133)):
        E.face(T(wi), eyes=("angry", "squint")[i], mouth="flat")
        sfx(T(wi), "click", 0.9)
    noise(E.root, "location", 0, 0.04, 30)
    cam = Cam()
    cam.push(t0, t1, up(p, 4.4), 4.4, 3.6, yaw=-8, pitch=0, lens=30, fstop=3.5)
    cam.handheld(1.2)
    sfx(t0, "wind", 0.5, dur=1.0)


@S(31, 134, 138, "Then I noticed something: push into his eyes, they slide to the side, ding")
def s31(t0, t1):
    sky_greg(SKYC)
    p = up(SKYC, -1)
    E = eddie_fly(t0, t1, "determined", p=p, rot=0, tilt=20)
    E.face(T(136), eyes="side_r", mouth="flat")
    sparkle("sp31", up(p, 6.6), T(136), 0.6)
    cam = Cam()
    cam.push(t0, t1, up(p, 4.6), 4.0, 2.6, yaw=6, pitch=0, lens=30, fstop=3.5)
    cam.handheld(0.8)
    sfx(T(136), "ding")


@S(32, 138, 146, "A pigeon was flying right next to him: Brad hovering in the sky, a pigeon flapping by his face")
def s32(t0, t1):
    sky_greg(SKYC)
    near_clouds("nc32", SKYC, 6, seed=32)
    pb = up(SKYC, -4)
    B = brad(t0, t1, "smug", p=pb, rot=0)
    B.act(t0, "cross")
    B.pose(t0, legL=(-10, 6), legR=(12, -6))
    drift(B, 0.8)
    pg = W.pigeon("pg32", (pb[0] - 2.6, pb[1] - 1.0, pb[2] + 4.6 * BSC))
    pg.rotation_euler[2] = math.radians(-90)
    pg.scale = (1.3,) * 3
    noise(pg, "location", 2, 0.25, 4)
    cam = Cam()
    cam.push(t0, t1, up(pb, 4.4 * BSC), 9.0, 7.0, yaw=-14, pitch=4, lens=26, fstop=6, look=(pb[0] - 1.2, pb[1], pb[2] + 4.5 * BSC))
    cam.handheld(0.8)
    sfx(T(139), "pigeon")


@S(33, 146, 150, "I grabbed one feather: Eddie zooms past and plucks a feather, the pigeon squawks")
def s33(t0, t1):
    sky_greg(SKYC)
    pb = up(SKYC, -4)
    tg = T(148)
    pgp = (pb[0] - 2.6, pb[1] - 1.0, pb[2] + 4.6 * BSC)
    pg = W.pigeon("pg33", pgp)
    pg.rotation_euler[2] = math.radians(-90)
    pg.scale = (1.3,) * 3
    pg.keyframe_insert("location", frame=F(tg))
    pg.location = (pgp[0] - 5, pgp[1] + 2, pgp[2] + 2)
    pg.keyframe_insert("location", frame=F(t1 + 0.3))
    pe0 = (pgp[0] + 2.5, pgp[1] - 4.0, pgp[2] - 3.4)
    E = eddie_fly(t0, t1, "determined", p=pe0, rot=-35, tilt=12)
    E.pose(t0, loc=pe0, armR=(120, -20), armL=(20, 20))
    E.pose(tg, loc=(pgp[0] + 1.5, pgp[1] - 2.2, pgp[2] - 3.4), armR=(140, -10))
    E.pose(tg + 0.2, armR=(110, -30))
    fth = feather("ft33", parent=E.shR, coll=E.coll, loc=(0, -0.3, -2.3), s=1.0)
    pop_in(fth, tg, 1.0)
    E.face(tg + 0.1, eyes="happy", mouth="flat")
    cam = Cam()
    ck(cam, t0, (pgp[0] - 4, pgp[1] - 11, pgp[2] - 1), (pgp[0] + 0.5, pgp[1] - 1.5, pgp[2] - 0.6), lens=26, fstop=6)
    ck(cam, t1, (pgp[0] - 3, pgp[1] - 10, pgp[2] - 1), (pgp[0] + 1, pgp[1] - 1.5, pgp[2] - 0.8), lens=28, fstop=6)
    cam.handheld(1.0)
    sfx(tg, "pigeon")
    sfx(tg + 0.02, "fwip", 0.8)


@S(34, 150, 154, "and tickled his nose: close-up of Brad's face, the feather wiggles under his nose")
def s34(t0, t1):
    sky_greg(SKYC)
    pb = up(SKYC, -4)
    B = brad(t0, t1, "smug", p=pb, rot=0)
    B.face(T(152), eyes="squint", mouth="flat")
    hf = Vector((pb[0], pb[1], pb[2] + FH * BSC))
    fth = feather("ft34", loc=tuple(hf + Vector((0.5, -1.4, -0.2))), s=1.0, rot=(0, 70, 0))
    noise(fth, "rotation_euler", 0, 0.5, 9)
    noise(fth, "location", 2, 0.1, 8)
    cam = Cam()
    cam.push(t0, t1, tuple(hf), 5.0, 3.8, yaw=8, pitch=0, lens=30, fstop=3.5)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "paper", 0.5)


@S(35, 154, 156, "Ah... ah...: Brad's head tilts back, eyes flutter, the wind-up")
def s35(t0, t1):
    sky_greg(SKYC)
    pb = up(SKYC, -4)
    B = brad(t0, t1, "smug", p=pb, rot=0)
    B.pose(t0, head=(0, -10, 0))
    B.pose(t1, head=(0, -28, 4), torso=(0, -12, 0))
    B.face(t0, eyes="half", mouth="flat")
    B.face(T(155), eyes="closed", mouth="flat")
    cam = Cam()
    cam.push(t0, t1, up(pb, FH * BSC), 5.0, 4.2, yaw=-6, pitch=-4, lens=28, fstop=4)
    cam.handheld(1.0)


@S(36, 156, 157, "Choo!: the sneeze blasts out, cheeks pop, crash zoom")
def s36(t0, t1):
    sky_greg(SKYC)
    pb = up(SKYC, -4)
    B = brad(t0, t1, "smug", p=pb, rot=0)
    tc = t0 + 0.05
    B.pose(t0, head=(0, -30, 4), torso=(0, -14, 0))
    B.pose(tc + 0.06, head=(0, 30, 0), torso=(0, 22, 0), armL=(70, 20), armR=(70, 20))
    B.face(tc, eyes="closed", mouth="scream")
    cheeks_off(B.ck, tc)
    air_jet("aj36", B, tc, t1 + 0.2, 6.0)
    cam = Cam()
    cam.push(t0, t1, up(pb, FH * BSC), 6.0, 6.8, yaw=20, pitch=0, lens=26, fstop=5)
    cam.crash(tc, 32, 22, 0.08)
    cam.handheld(2.0)
    sfx(tc, "sneeze")


@S(37, 157, 162, "All his air came out: Brad shrinks, a jet of air from his mouth, eyes wide")
def s37(t0, t1):
    sky_greg(SKYC)
    pb = up(SKYC, -4)
    B = brad(t0, t1, "terror", p=pb, rot=0, puff=False)
    B.face(t0, eyes="wide", mouth="o")
    B.act(t0, "shock")
    B.root.scale = (BSC,) * 3
    B.root.keyframe_insert("scale", frame=F(t0))
    B.root.scale = (BSC * 0.8,) * 3
    B.root.keyframe_insert("scale", frame=F(t1))
    air_jet("aj37", B, t0, t1 + 0.2, 6.0)
    B.pose(t0, loc=pb)
    B.pose(t1, loc=(pb[0] - 2.5, pb[1] + 1, pb[2] + 1.5))
    noise(B.root, "rotation_euler", 2, 0.15, 12)
    cam = Cam()
    cam.push(t0, t1, up(pb, 3.5 * BSC), 9.0, 8.0, yaw=24, pitch=2, lens=24, fstop=6)
    cam.handheld(1.2)
    sfx(t0, "deflate", 0.8)


@S(38, 162, 163, "Pfffft!: Brad zips off like a let-go balloon")
def s38(t0, t1):
    sky_greg(SKYC)
    pb = up(SKYC, -3)
    B = brad(t0, t1, "terror", p=pb, rot=0, puff=False)
    B.root.scale = (BSC * 0.8,) * 3
    B.face(t0, eyes="terror", mouth="o")
    air_jet("aj38", B, t0, t1 + 0.3, 5.0)
    spiral(B, t0, t1 + 0.4, pb, (pb[0] + 14, pb[1] + 10, pb[2] + 3), turns=1.2, r0=4.0, steps=12)
    cam = Cam()
    ck(cam, t0, (pb[0] - 4, pb[1] - 18, pb[2] + 3), up(pb, 3), lens=22, fstop=8)
    ck(cam, t1, (pb[0] - 2, pb[1] - 17, pb[2] + 3), (pb[0] + 6, pb[1] + 4, pb[2] + 5), lens=22, fstop=8)
    cam.handheld(1.6)
    sfx(t0, "deflate")


@S(39, 163, 171, "He spun across the sky like a balloon: wide sky, Brad spirals down toward the town")
def s39(t0, t1):
    street()
    B = brad(t0, t1, "terror", p=(30, -10, 40), rot=0, puff=False)
    B.root.scale = (BSC * 0.8,) * 3
    B.face(t0, eyes="terror", mouth="o")
    B.panic(t0, t1, rate=9)
    air_jet("aj39", B, t0, t1, 4.0)
    spiral(B, t0, t1 + 0.3, (24, -12, 34), (FTN[0], FTN[1] + 2, 14), turns=2.5, r0=9.0)
    cam = Cam()
    ck(cam, t0, (-2, -58, 14), (16, -18, 26), lens=26, fstop=11)
    ck(cam, t1, (-2, -58, 12), (4, -36, 16), lens=24, fstop=11)
    cam.handheld(0.8)
    sfx(t0 + 0.2, "deflate", 0.6)
    sfx(t0 + 1.1, "deflate", 0.5)


@S(40, 171, 176, "and landed in the fountain: he drops headfirst into the fountain basin")
def s40(t0, t1):
    street()
    fountain()
    tl = T(175) + 0.1
    B = brad(t0, t1, "terror", p=(FTN[0] + 4, FTN[1] + 2, 16), rot=0, puff=False)
    B.root.scale = (BSC * 0.8,) * 3
    B.face(t0, eyes="terror", mouth="scream")
    B.panic(t0, tl)
    B.pose(t0, loc=(FTN[0] + 4, FTN[1] + 2, 16))
    B.pose(tl, loc=(FTN[0] + 1.5, FTN[1], -1.0))
    B.root.rotation_euler = (math.radians(180), 0, 0)
    B.root.keyframe_insert("rotation_euler", frame=F(t0))
    B.root.rotation_euler = (math.radians(175), 0, math.radians(30))
    B.root.keyframe_insert("rotation_euler", frame=F(tl))
    set_interp(B.root, "location", F(t0), "BEZIER", "EASE_IN")
    cam = Cam()
    ck(cam, t0, (8, -62, 4.0), (FTN[0], FTN[1], 8), lens=22, fstop=11)
    ck(cam, t1, (7, -60, 3.6), (FTN[0], FTN[1], 3.5), lens=24, fstop=11)
    cam.handheld(1.0)
    sfx(t0 + 0.1, "whoosh", 0.7)


@S(41, 176, 177, "Splash!: water explodes, Brad's legs stick out of the fountain, crowd cheers")
def s41(t0, t1):
    street()
    fountain()
    B = brad(t0, t1, "terror", p=(FTN[0] + 1.5, FTN[1], -0.5), rot=0, puff=False)
    B.root.scale = (BSC * 0.8,) * 3
    B.root.rotation_euler = (math.radians(175), 0, math.radians(30))
    B.pose(t0, legL=(-25, 10), legR=(25, -10))
    B.wiggle(t0, t1 + 0.4, "legL", (20, 10), 9, (-25, 10))
    splash("spl41", (FTN[0], FTN[1], 1.5), t0, n=60, s=1.0, h=12)
    obs = people(t0, t1, "cheer", ring_pts(FTN, 10, 14, 10, 20, 160, seed=41), look=FTN, seed=41)
    cam = Cam()
    ck(cam, t0, (6, -64, 3.5), (FTN[0], FTN[1], 4.0), lens=22, fstop=11)
    ck(cam, t1, (5, -62, 3.8), (FTN[0], FTN[1], 4.5), lens=20, fstop=11)
    cam.crash(t0, 20, 26, 0.1)
    cam.handheld(1.8)
    sfx(t0, "splash")
    sfx(t0 + 0.2, "cheer", 0.7)


# ================================================================== CALLBACK + BUTTON
@S(42, 177, 179, "And me?: Eddie hovering high above the cheering street, proud, cheeks still puffed")
def s42(t0, t1):
    street()
    fountain()
    p = (0, -36, AIR)
    E = eddie_fly(t0, t1, "smug", p=p, rot=0, tilt=10)
    E.face(t0, eyes="half", mouth="flat")
    E.act(t0, "fists")
    cam = Cam()
    cam.push(t0, t1, up(p, 4.4), 7.0, 6.0, yaw=-14, pitch=-8, lens=26, fstop=5)
    cam.handheld(0.8)


@S(43, 179, 185, "Forty feet up, out of air: same high wide as the hook, his cheeks pop and he drops")
def s43(t0, t1):
    street()
    fountain()
    p = (0, -36, AIR)
    E = eddie_fly(t0, t1, "worried", p=p, rot=0, tilt=10)
    E.pose(t0, armL=(60, 40), armR=(60, 40))
    tg = T(182)
    gasp(E, tg, E.ck)
    E.face(tg + 0.2, "terror")
    E.pose(tg, loc=p)
    E.pose(t1 + 0.3, loc=up(p, -9))
    set_interp(E.root, "location", F(tg), "BEZIER", "EASE_IN")
    E.panic(tg + 0.05, t1 + 0.3, rate=9)
    cam = Cam()
    ck(cam, t0, (10, -58, AIR + 6), (0, -36, AIR - 3), lens=20, fstop=11)
    ck(cam, t1, (8, -57, AIR + 4), (0, -36, AIR - 7), lens=22, fstop=11)
    cam.crash(tg, 20, 26, 0.1)
    cam.handheld(1.2)
    sfx(tg + 0.1, "whoosh", 0.8)


@S(44, 185, 188, "Grandma caught me: Eddie drops into Grandma's arms, she doesn't budge")
def s44(t0, t1):
    street()
    fountain()
    pg = (2.0, -50.0, 0)
    G = gma(t0, t1, "smug", p=pg, rot=0)
    G.pose(t0, armL=(50, -14), armR=(50, -14))
    tc = T(186) + 0.05
    E = ed(t0, t1, "terror", p=(pg[0] + 2.6, pg[1] - 1.2, 12), rot=0)
    E.panic(t0, tc)
    E.root.rotation_euler = (0, math.radians(-40), 0)
    E.root.keyframe_insert("rotation_euler", frame=F(t0))
    E.pose(tc, loc=(pg[0] + 2.6, pg[1] - 1.4, 1.5))
    E.root.rotation_euler = (0, math.radians(-85), 0)
    E.root.keyframe_insert("rotation_euler", frame=F(tc))
    set_interp(E.root, "location", F(t0), "BEZIER", "EASE_IN")
    E.face(tc + 0.15, "relief")
    G.pose(tc + 0.08, loc=up(pg, -0.25))
    G.pose(tc + 0.25, loc=pg)
    cam = Cam()
    ck(cam, t0, (3, -62, 4.0), (pg[0], pg[1], 5.0), lens=24, fstop=8)
    ck(cam, t1, (3, -60, 3.6), (pg[0], pg[1], 4.0), lens=26, fstop=8)
    cam.crash(tc, 24, 30, 0.08)
    cam.handheld(1.2)
    sfx(tc, "thud")


@S(45, 188, None, "She hadn't breathed since lunch: close on Grandma, cheeks huge, Eddie stares at her")
def s45(t0, t1):
    street()
    fountain()
    pg = (2.0, -50.0, 0)
    G = gma(t0, t1, "smug", p=pg, rot=0)
    G.pose(t0, armL=(50, -14), armR=(50, -14))
    for o in G.ck:
        o.keyframe_insert("scale", frame=F(t0 + 0.4))
        o.scale = (1.4, 1.15, 1.35)
        o.keyframe_insert("scale", frame=F(t0 + 0.9))
    G.face(t0 + 1.0, eyes="wink", mouth="flat")
    E = ed(t0, t1, "shock", p=(pg[0] + 2.6, pg[1] - 1.4, 1.5), rot=0)
    E.root.rotation_euler = (0, math.radians(-85), 0)
    E.face(t0 + 0.3, "side_l")
    stopwatch("sw45", (pg[0] - 3.4, pg[1] - 1.5, 6.2), "watch_10m", 0.7, t=t0 + 0.5)
    cam = Cam()
    cam.push(t0, t1, up(pg, 5.0), 7.0, 5.6, yaw=-10, pitch=18, lens=26, fstop=5)
    cam.handheld(0.7)
    sfx(t0 + 0.4, "inflate", 0.5)
