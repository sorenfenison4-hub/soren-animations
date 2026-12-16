"""highfive: "In this town, when two people high-five, whoever raised their hand first steals the other one's superpower." Shots keyed to script words."""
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


# ================================================================== HOOK
@S(1, 0, 7, "HOOK: Eddie and Slappy Sam mid high-five, burst, orbs pour into Eddie")
def s01(t0, t1):
    street()
    pe, ps = (1.2, -34, 0), (-1.2, -34, 0)
    E = ed(t0, t1, "determined", p=pe, look=ps)
    Sm = sam_at(t0, t1, "smug", p=ps, look=pe)
    th = 0.12
    E.pose(t0, armR=(120, 0)); Sm.pose(t0, armL=(110, 0))
    high_five(E, Sm, th, "A", "R", "L", lagA=0.0, lagB=0.0, s=1.4, snd=False, orb=False)
    for i, k in enumerate(("fly", "ice", "str", "laser")):
        power_orb(f"o1{i}", Sm, E, th + 0.12 + i * 0.22, th + 0.5 + i * 0.22, POW[k], 0.9, arc=1.2 + i * 0.4)
    Sm.face(th + 0.1, "terror")
    E.face(th + 0.2, "joy")
    E.face(1.2, "smug")
    sfx(0.0, "smack")
    sfx(0.02, "boom", 0.5)
    sfx(0.4, "sparkle", 0.7)
    mid = Vector((0, -34, 5.2))
    cam = Cam()
    ck(cam, t0, (0.2, -40.5, 5.6), tuple(mid), lens=18, fstop=8)
    ck(cam, t1, (1.8, -41.5, 4.6), (0.6, -34, 4.4), lens=22, fstop=8)
    cam.crash(th, 14, 20, 0.14)
    cam.handheld(2.0)


@S(2, 7, 12, "whoever raised their hand first: two kids, one hand shoots up early")
def s02(t0, t1):
    street()
    pa, pb = (1.2, -34, 0), (-1.2, -34, 0)
    A = townie(3, t0, t1, "determined"); A.pose(t0, loc=pa, rot=facing(pa, pb))
    B = townie(6, t0, t1, "happy"); B.pose(t0, loc=pb, rot=facing(pb, pa))
    cape(B, "#2f6fd0")
    hit = t1 - 0.02
    A.pose(t0 + 0.05, armR=(0, 4))
    A.pose(t0 + 0.18, armR=(150, 0))
    B.pose(t0, armL=(0, 4))
    B.pose(hit - 0.15, armL=(40, 4))
    B.pose(hit, armL=(148, 0))
    streak("stk2", A, t0 + 0.18, "R")
    sfx(t0 + 0.1, "whoosh", 0.8)
    cam = Cam()
    cam.push(t0, t1, (0, -34, 4.4), 9.0, 7.0, yaw=-25, pitch=4, lens=26, fstop=6, yaw1=-15)
    cam.handheld(0.8)


@S(3, 12, 17, "steals the other one's superpower: smack, orb flies across, the caped kid drops")
def s03(t0, t1):
    street()
    pa, pb = (1.2, -34, 0), (-1.2, -34, 0)
    A = townie(3, t0, t1, "determined"); A.pose(t0, loc=pa, rot=facing(pa, pb))
    B = townie(6, t0, t1, "happy"); B.pose(t0, loc=pb, rot=facing(pb, pa))
    cape(B, "#2f6fd0")
    A.pose(t0, armR=(148, 0)); B.pose(t0, armL=(120, 0))
    th = t0 + 0.1
    high_five(A, B, th, "A", lagA=0.0, lagB=0.1, col=POW["fly"])
    B.face(th + 0.2, "shock")
    A.face(th + 0.45, "joy")
    A.pose(th + 0.45, loc=pa)
    A.pose(t1, loc=up(pa, 2.6))
    A.act(th + 0.5, "cheer", 0.9)
    cam = Cam()
    cam.push(t0, t1, (0, -34, 4.4), 8.5, 8.0, yaw=10, pitch=6, lens=24, fstop=6, pitch1=14)
    cam.handheld(1.0)
    sfx(th + 0.5, "rise", 0.5)


@S(4, 17, 25, "And I just stole every power in town: Eddie floats, orbs circle, lasers in his eyes")
def s04(t0, t1):
    street()
    p = (0, -34, 2.5)
    E = ed(t0, t1, "smug", p=p, rot=0)
    E.pose(t1, loc=(0, -34, 3.6))
    aura(E, t0, t1)
    E.pose(t0, armL=(20, 30), armR=(20, 30), legL=(10, 4), legR=(-6, 4))
    E.act(t0 + 0.3, "cross", 1.0)
    lasers("lz4", E, T(22), T(22) + 0.5, 6)
    bystanders(t0, t1, "lookup", n=12, center=(0, -34, 0), r0=8, r1=12, a0=200, a1=340, look=(0, -34, 0))
    cam = Cam()
    cam.push(t0, t1, up(p, 4.0), 9.0, 6.0, yaw=8, pitch=-14, lens=22, fstop=6, yaw1=-6)
    cam.handheld(0.9)
    sfx(t0, "sparkle", 0.8)
    sfx(T(22), "laser", 0.6)


@S(5, 25, 26, "SMACK: extreme close-up, two hands slam together")
def s05(t0, t1):
    street()
    pe, ps = (1.2, -34, 0), (-1.2, -34, 0)
    E = ed(t0, t1, "determined", p=pe, look=ps)
    Sm = sam_at(t0, t1, "shock", p=ps, look=pe)
    th = t0 + 0.06
    E.pose(t0, armR=(110, 0)); Sm.pose(t0, armL=(100, 0))
    p = high_five(E, Sm, th, "A", lagA=0.0, lagB=0.0, s=1.3)
    cam = Cam()
    ck(cam, t0, tuple(p + Vector((0.6, -3.2, -0.3))), tuple(p), lens=24, fstop=4)
    ck(cam, t1, tuple(p + Vector((0.4, -3.8, -0.1))), tuple(p), lens=24, fstop=4)
    cam.crash(th, 24, 34, 0.1)
    cam.handheld(3.0)


# ================================================================== SOCIETY
@S(6, 26, 30, "Hands are dangerous here: two kids reach out, both yank their hands behind their backs")
def s06(t0, t1):
    street()
    pa, pb = (1.6, -34, 0), (-1.6, -34, 0)
    A = townie(1, t0, t1, "happy"); A.pose(t0, loc=pa, rot=facing(pa, pb))
    B = townie(4, t0, t1, "happy"); B.pose(t0, loc=pb, rot=facing(pb, pa))
    A.pose(t0, armR=(0, 4)); B.pose(t0, armL=(0, 4))
    A.pose(t0 + 0.3, armR=(90, 0)); B.pose(t0 + 0.32, armL=(88, 0))
    tb = t0 + 0.6
    A.pose(tb, armR=(-40, 10), armL=(-40, 10)); B.pose(tb + 0.04, armL=(-40, 10), armR=(-40, 10))
    A.face(tb - 0.05, "shock"); B.face(tb, "scared")
    A.pose(tb + 0.1, loc=(2.2, -34, 0)); B.pose(tb + 0.1, loc=(-2.2, -34, 0))
    sfx(tb, "gasp", 0.7)
    cam = Cam()
    cam.push(t0, t1, (0, -34, 3.8), 10.0, 8.0, yaw=0, pitch=6, lens=24, fstop=8)
    cam.handheld(1.0)


@S(7, 30, 34, "Superheroes wear oven mitts: caped hero poses in huge red mitts")
def s07(t0, t1):
    street()
    p = (0, -36, 0)
    H = hero(1, t0, t1, "#2f6fd0", "#d9302a")
    H.pose(t0, loc=p, rot=0)
    mitts(H)
    H.act(t0, "fists", 1.0, expr="determined")
    H.act(T(32), "cheer", 1.0, expr="grin")
    cam = Cam()
    cam.push(t0, t1, up(p, 3.6), 10.0, 7.0, yaw=-12, pitch=-6, lens=24, fstop=6, yaw1=8)
    cam.handheld(0.8)
    sfx(T(32), "pop", 0.8)


@S(8, 34, 42, "My dad waved at the baby by accident: baby's hand is up first, smack")
def s08(t0, t1):
    street()
    shopfront("hs8", 0, -48, 18, 9, "#f2c14e")
    pd, pb = (1.8, -40, 0), (-0.8, -40, 0)
    Dd = dad_at(t0, t1, "happy", p=pd, look=pb)
    B = baby_at(t0, t1, "joy", p=pb, look=pd)
    cape(Dd, "#2f6fd0")
    B.pose(t0, armL=(150, 0))
    B.wiggle(t0, t1, "armL", (12, 8), 6, (150, 0))
    tw = T(36)
    Dd.pose(tw - 0.2, armR=(0, 4))
    Dd.pose(tw + 0.1, armR=(130, 10))
    th = T(40)
    hp = hand_pos(B, th, "L")
    Dd.pose(th - 0.12, armR=(110, 10))
    Dd.pose(th, armR=(60, 0))
    sparkle("sp8", tuple(hp + Vector((0.3, 0, 0))), th, 0.7, col="#ffffff")
    power_orb("orb8", Dd, B, th + 0.03, th + 0.4, POW["fly"], 0.7)
    sfx(th, "smack", 0.8)
    Dd.face(th + 0.15, "shock")
    cam = Cam()
    cam.push(t0, t1, (0.5, -40, 2.4), 11.0, 9.5, yaw=172, pitch=4, lens=22, fstop=8, yaw1=182)
    cam.handheld(0.8)


@S(9, 42, 47, "and now the baby flies: baby zooms around, dad chases with arms up")
def s09(t0, t1):
    street()
    shopfront("hs8", 0, -48, 18, 9, "#f2c14e")
    pd = (1.8, -40, 0)
    Dd = dad_at(t0, t1, "terror", p=pd, rot=180)
    Dd.panic(t0, t1)
    B = baby_at(t0, t1, "joy", p=(-4, -40, 3), rot=-90)
    superman(B, t0, 70)
    B.pose(t0, rot=-90)
    B.pose(t0 + (t1 - t0) * 0.5, loc=(2, -39, 6.5), rot=-90)
    B.pose(t1, loc=(7, -40, 5), rot=-90)
    cape(B, "#d9302a")
    cam = Cam()
    cam.push(t0, t1, (1, -40, 4.0), 13.0, 12.0, yaw=180, pitch=0, lens=22, fstop=11, yaw1=168)
    cam.handheld(1.0)
    sfx(t0 + 0.05, "whoosh")
    sfx(t0 + 0.2, "kids_laugh", 0.5, dur=0.8)


@S(10, 47, 54, "And my grandma lost her laser eyes: lasers firing, then the waiter's hand is up first")
def s10(t0, t1):
    street()
    shopfront("cafe", 0, -50, 20, 10, "#e2725b")
    pg, pw = (1.3, -40, 0), (-1.3, -40, 0)
    G = gma_at(t0, t1, "smug", p=pg, look=pw)
    Wt = waiter_at(t0, t1, "smile", p=pw, look=pg)
    tray(Wt)
    Wt.pose(t0, armL=(80, -10))
    G.pose(t0, head=(0, -10, 0))
    lasers("lz10", G, t0 + 0.05, T(50) + 0.2, 6)
    sfx(t0 + 0.05, "laser", 0.7)
    th = T(52)
    high_five(Wt, G, th, "A", "R", "L", col=POW["laser"])
    G.face(th + 0.2, "shock")
    cam = Cam()
    cam.push(t0, t1, (0, -40, 4.2), 8.5, 7.0, yaw=10, pitch=4, lens=24, fstop=6, yaw1=-4)
    cam.handheld(0.8)


@S(11, 54, 57, "to a waiter: waiter fires lasers, the drinks boil, grandma fumes")
def s11(t0, t1):
    street()
    shopfront("cafe", 0, -50, 20, 10, "#e2725b")
    pg, pw = (1.3, -40, 0), (-1.3, -40, 0)
    Wt = waiter_at(t0, t1, "smug", p=pw, rot=-20)
    tray(Wt)
    Wt.pose(t0, armL=(80, -10))
    G = gma_at(t0, t1, "furious", p=pg, look=pw)
    G.act(t0, "fists", 0.8)
    G.shake(t0 + 0.2, 3, 14)
    lasers("lz11", Wt, t0 + 0.1, t1, 8)
    cam = Cam()
    cam.push(t0, t1, up(pw, 4.5), 6.0, 4.6, yaw=-10, pitch=2, lens=28, fstop=4)
    cam.crash(t0 + 0.1, 28, 34, 0.1)
    cam.handheld(1.0)
    sfx(t0 + 0.1, "laser")


# ================================================================== MY POWER
@S(12, 57, 59, "My power?: Eddie at his desk, shrug")
def s12(t0, t1):
    R, ks = class_set(t0, t1)
    E = eddie_desk(t0, t1, "grin")
    E.pose(t0 + 0.2, head=(0, 0, 10))
    sx, sy, sz = W.seat_pos(E_DESK)
    cam = Cam()
    cam.push(t0, t1, (sx, sy, 3.4), 7.0, 5.8, yaw=180, pitch=6, lens=26, fstop=4)
    cam.handheld(0.8)


@S(13, 59, 64, "Raising my hand really fast: zip, his hand is up before the question ends")
def s13(t0, t1):
    R, ks = class_set(t0, t1)
    E = eddie_desk(t0, t1, "determined")
    Tc = teacher_at(t0, t1, "talk", p=(-2.0, 11.0, 0), rot=0)
    Tc.talk(t0, t0 + 0.8)
    Tc.act(t0, "point", 0.6)
    th = T(61)
    hand_shoot(E, th)
    E.face(th + 0.05, "grin")
    for i, k in enumerate(ks[:4]):
        k.pose(th + 0.6 + i * 0.1, armR=(76, 6))
        k.pose(th + 1.1 + i * 0.1, armR=(160, 0))
    sx, sy, sz = W.seat_pos(E_DESK)
    cam = Cam()
    ck(cam, t0, (sx + 5.0, sy + 6.0, 5.5), (sx, sy, 3.8), lens=24, fstop=6)
    ck(cam, t1, (sx + 4.0, sy + 5.0, 5.0), (sx, sy, 4.4), lens=24, fstop=6)
    cam.crash(th, 24, 30, 0.08)
    cam.handheld(1.0)


@S(14, 64, 67, "Teachers love me: teacher beams, gold star")
def s14(t0, t1):
    R, ks = class_set(t0, t1)
    p = (-2.0, 11.0, 0)
    Tc = teacher_at(t0, t1, "joy", p=p, rot=0)
    Tc.act(t0, "cheer", 0.7)
    sparkle("sp14", up(p, 7.0), t0 + 0.25, 0.9)
    sfx(t0 + 0.25, "ding", 0.7)
    cam = Cam()
    cam.push(t0, t1, up(p, 4.0), 8.0, 6.0, yaw=8, pitch=4, lens=26, fstop=6)
    cam.handheld(0.8)


@S(15, 67, 70, "Everyone else laughs: the class points and laughs")
def s15(t0, t1):
    R, ks = class_set(t0, t1)
    E = eddie_desk(t0, t1, "worried")
    E.pose(t0, armR=(170, -4))
    E.pose(t0 + 0.4, armR=(140, -4), head=(0, 18, 0))
    for i, k in enumerate(ks):
        laugh(k, t0, t1, rate=4.5 + i % 3)
    cam = Cam()
    cam.push(t0, t1, (1, 0, 3.0), 11, 10, yaw=180, pitch=16, lens=18, fstop=11, yaw1=170)
    cam.handheld(1.0)
    sfx(t0, "kids_laugh")


# ================================================================== SLAPPY SAM
@S(16, 70, 74, "But then Slappy Sam: low angle, his gloved hand flexes")
def s16(t0, t1):
    street()
    p = (0, -30, 0)
    Sm = sam_at(t0, t1, "smug", p=p, rot=0)
    Sm.act(t0, "fists", 0.8)
    Sm.pose(t0 + 0.4, armR=(95, -10))
    Sm.wiggle(t0 + 0.5, t1, "armR", (6, 6), 10, (95, -10))
    cam = Cam()
    cam.push(t0, t1, up(p, 4.2), 6.5, 4.6, yaw=12, pitch=-18, lens=22, fstop=5, yaw1=-4)
    cam.handheld(0.8)
    sfx(t0, "rise", 0.8)
    sfx(t0 + 0.2, "wind", 0.5, dur=1.0)


@S(17, 74, 77, "came to town: wide, Sam walks down the street, people scatter")
def s17(t0, t1):
    street()
    Sm = sam_at(t0, t1, "smug", p=(0, -20, 0), rot=0)
    Sm.pose(t1, loc=(0, -26, 0))
    Sm.pose(t0, legL=(25, 0), legR=(-25, 0))
    Sm.pose((t0 + t1) / 2, legL=(-25, 0), legR=(25, 0))
    Sm.pose(t1, legL=(25, 0), legR=(-25, 0))
    bystanders(t0, t1, "scared", n=10, center=(0, -30, 0), r0=7, r1=11, a0=200, a1=340, look=(0, -20, 0))
    cam = Cam()
    ck(cam, t0, (14, -52, 3.5), (0, -24, 4), lens=22, fstop=11)
    ck(cam, t1, (11, -50, 3.0), (0, -26, 4), lens=22, fstop=11)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "footsteps", 0.7, dur=1.0)


@S(18, 77, 86, "He had the fastest hand anyone had ever seen: close-up, the glove blurs")
def s18(t0, t1):
    street()
    p = (0, -30, 0)
    Sm = sam_at(t0, t1, "smug", p=p, rot=0)
    Sm.pose(t0, armR=(100, -10))
    t = t0 + 0.2
    k = 0
    while t < t1:
        Sm.pose(t, armR=(150 if k % 2 else 60, -10 if k % 2 else 10))
        t += 0.07; k += 1
    Sm.face(T(82), "grin")
    cam = Cam()
    cam.push(t0, t1, up(p, 4.4), 5.2, 4.0, yaw=-18, pitch=2, lens=28, fstop=4, yaw1=-8)
    cam.handheld(0.8)
    sfx(t0 + 0.2, "whoosh", 0.6)
    sfx(t0 + 0.5, "whoosh", 0.6)


def sam_vs(t0, t1, other, expr_o="happy", expr_s="smug"):
    pv, ps = (1.2, -34, 0), (-1.2, -34, 0)
    Sm = sam_at(t0, t1, expr_s, p=ps, look=pv)
    O = other(t0, t1, expr_o, p=pv, look=ps)
    return Sm, O, pv, ps


@S(19, 86, 87, "SMACK: Sam high-fives the mayor")
def s19(t0, t1):
    street()
    Sm, M, pv, ps = sam_vs(t0, t1, mayor_at, "joy")
    M.pose(t0, loc=up(pv, 1.0))
    th = t0 + 0.08
    Sm.pose(t0, armL=(140, 0)); M.pose(t0, armR=(100, 0))
    high_five(Sm, M, th, "A", "L", "R", lagA=0.0, lagB=0.05, col=POW["fly"])
    M.face(th + 0.15, "shock")
    cam = Cam()
    cam.push(t0, t1, (0, -34, 5.0), 7.0, 6.0, yaw=-4, pitch=6, lens=24, fstop=6)
    cam.crash(th, 24, 30, 0.08)
    cam.handheld(2.0)


@S(20, 87, 92, "He took the mayor's flying: Sam rises, the mayor drops on his butt")
def s20(t0, t1):
    street()
    Sm, M, pv, ps = sam_vs(t0, t1, mayor_at, "shock", "grin")
    M.pose(t0, loc=up(pv, 1.0))
    M.pose(t0 + 0.25, loc=(pv[0], pv[1], -0.9), legL=(80, 10), legR=(80, 10))
    M.face(t0 + 0.3, "cry")
    Sm.pose(t0, loc=ps)
    Sm.pose(t1, loc=up(ps, 4.5))
    Sm.act(t0 + 0.2, "cheer", 1.0)
    cam = Cam()
    cam.push(t0, t1, (0, -34, 3.6), 10, 9, yaw=12, pitch=-4, lens=22, fstop=8, pitch1=-12)
    cam.handheld(1.0)
    sfx(t0 + 0.25, "thud")
    sfx(t0 + 0.1, "rise", 0.5)


@S(21, 92, 93, "SMACK: the firefighter")
def s21(t0, t1):
    street()
    Sm, Fi, pv, ps = sam_vs(t0, t1, fire_at, "happy")
    th = t0 + 0.08
    Sm.pose(t0, armL=(140, 0)); Fi.pose(t0, armR=(100, 0))
    p = high_five(Sm, Fi, th, "A", "L", "R", lagA=0.0, lagB=0.05, col=POW["ice"])
    Fi.face(th + 0.15, "shock")
    cam = Cam()
    ck(cam, t0, tuple(p + Vector((1.0, -7.5, -0.4))), tuple(p + Vector((0, 0, -1.0))), lens=24, fstop=5)
    ck(cam, t1, tuple(p + Vector((0.6, -6.8, -0.3))), tuple(p + Vector((0, 0, -1.0))), lens=24, fstop=5)
    cam.crash(th, 26, 34, 0.08)
    cam.handheld(2.0)


@S(22, 93, 97, "The firefighter's ice breath: Sam blasts frost, a car freezes")
def s22(t0, t1):
    street()
    p = (-2, -34, 0)
    Sm = sam_at(t0, t1, "angry", p=p, rot=-90)
    Sm.pose(t0, head=(0, 6, 0))
    Sm.act(t0, "brace", 0.6)
    tb = t0 + 0.1
    ice_breath("ib22", Sm, tb, t1, 10)
    car = W.car("car22", (9, -34, 0), "#d9453a", rot=90)
    frost("fr22", (9, -34, 1.2), tb + 0.25, 1.6, 14)
    sfx(tb, "wind", 1.0, dur=1.2)
    sfx(tb + 0.3, "glitch", 0.3)
    cam = Cam()
    cam.push(t0, t1, (3, -34, 4.0), 13, 11, yaw=0, pitch=4, lens=22, fstop=11, yaw1=-8)
    cam.handheld(1.0)


@S(23, 97, 98, "SMACK: Leo")
def s23(t0, t1):
    street()
    Sm, L, pv, ps = sam_vs(t0, t1, leo2, "happy")
    th = t0 + 0.08
    Sm.pose(t0, armL=(140, 0)); L.pose(t0, armR=(100, 0))
    high_five(Sm, L, th, "A", "L", "R", lagA=0.0, lagB=0.05, col=POW["str"])
    L.face(th + 0.15, "shock")
    cam = Cam()
    cam.push(t0, t1, (0, -34, 4.6), 6.5, 5.6, yaw=20, pitch=4, lens=24, fstop=6)
    cam.crash(th, 24, 30, 0.08)
    cam.handheld(2.0)


@S(24, 98, 101, "Leo's super strength: Sam flexes, Leo can't lift his own backpack")
def s24(t0, t1):
    street()
    Sm, L, pv, ps = sam_vs(t0, t1, leo2, "worried", "grin")
    Sm.act(t0, "fists", 1.0)
    Sm.pose(t0 + 0.3, armL=(90, 80), armR=(90, 80))
    L.pose(t0, rot=0, armR=(30, 10), torso=(0, 25, 0))
    L.wiggle(t0, t1, "armR", (6, 3), 9, (35, 10))
    L.face(t0 + 0.2, "furious")
    backpack("bp24", (pv[0] + 0.8, pv[1] - 1.0, 0.6), "#3f7fd9")
    sparkle("sp24", up(ps, 6.0), t0 + 0.3, 0.7, col=POW["str"])
    cam = Cam()
    cam.push(t0, t1, (0, -34, 3.8), 9, 7.6, yaw=-6, pitch=4, lens=24, fstop=6)
    cam.handheld(0.8)
    sfx(t0 + 0.3, "sparkle", 0.6)


@S(25, 101, 109, "He lifted the whole school off the ground: low wide, the school rises")
def s25(t0, t1):
    street()
    p = (0, 6.5, 2.0)
    Sm = sam_at(t0, t1, "grin", p=p, rot=0)
    Sm.pose(t0, armL=(178, 8), armR=(178, 8), legL=(-6, 4), legR=(6, 4))
    tl = T(102)
    school_lift(tl, t1, 7.0)
    Sm.pose(tl, loc=p)
    Sm.pose(t1, loc=(0, 6.5, 9.0))
    dust("d25", (0, 14, 0), tl + 0.1, 1.6, 8)
    bystanders(t0, t1, "lookup", n=8, center=(0, -12, 0), r0=5, r1=8, a0=280, a1=350, look=(0, 10, 0))
    cam = Cam()
    ck(cam, t0, (-13, -22, 2.0), (0, 10, 10), lens=17, fstop=16)
    ck(cam, t1, (-11, -20, 1.6), (0, 10, 15), lens=17, fstop=16)
    cam.handheld(1.5)
    sfx(tl, "rise", 0.8)
    sfx(tl + 0.1, "boom", 0.7)
    sfx(tl + 0.2, "crowd", 0.5, dur=1.2)


@S(26, 109, 116, "Everyone hid their hands in their pockets: crowd, hands stuffed away, Eddie in the middle")
def s26(t0, t1):
    street()
    E = ed(t0, t1, "worried", p=(0, -34, 0), rot=0)
    E.pose(t0, armL=(0, 4), armR=(0, 4))
    E.pose(t0 + 0.25, armL=(-25, -12), armR=(-25, -12))
    E.look(t0 + 0.6, 30, 0)
    E.look(t0 + 1.2, -30, 0)
    for i, (x, y) in enumerate(((-3.2, -33), (3.0, -33.5), (-5.6, -31), (5.4, -31.5), (-1.6, -29.5), (2.0, -29.0))):
        k = townie(10 + i, t0, t1, "scared")
        k.pose(t0, loc=(x, y, 0), rot=facing((x, y, 0), (0, -44, 0)) + (i % 3 - 1) * 15)
        k.pose(t0 + 0.2 + i * 0.05, armL=(-25, -12), armR=(-25, -12))
    cam = Cam()
    cam.push(t0, t1, (0, -32, 3.6), 11, 9, yaw=0, pitch=6, lens=24, fstop=8)
    cam.handheld(0.8)
    sfx(t0 + 0.2, "paper", 0.5)


@S(27, 116, 124, "Then he landed right in front of me: Sam drops out of the sky, dust, boom")
def s27(t0, t1):
    street()
    pe, ps = (1.2, -34, 0), (-1.2, -34, 0)
    E = ed(t0, t1, "terror", p=pe, look=ps)
    E.act(t0 + 0.5, "recoil", 1.0)
    Sm = sam_at(t0, t1, "grin", p=up(ps, 14), look=pe)
    tl = T(119)
    Sm.pose(t0, loc=up(ps, 14))
    Sm.pose(tl, loc=ps, legL=(40, 10), legR=(40, 10), armL=(120, 40), armR=(120, 40))
    set_interp(Sm.root, "location", F(t0), "BEZIER", "EASE_IN")
    Sm.pose(tl + 0.2, legL=(0, 4), legR=(0, 4), armL=(10, 8), armR=(10, 8))
    dust("d27", ps, tl, 0.55, 8)
    sfx(tl, "boom")
    sfx(tl, "stomp")
    cam = Cam()
    ck(cam, t0, (2.5, -44, 3.4), (-0.8, -34, 6.0), lens=20, fstop=8)
    ck(cam, t1, (2.2, -43, 3.2), (-0.8, -34, 4.4), lens=20, fstop=8)
    cam.crash(tl, 20, 24, 0.1)
    cam.handheld(1.5)


@S(28, 124, 127, "Up top, kid!: Sam close-up, glove raised")
def s28(t0, t1):
    street()
    pe, ps = (1.2, -34, 0), (-1.2, -34, 0)
    Sm = sam_at(t0, t1, "grin", p=ps, look=pe)
    Sm.pose(t0, armL=(170, 8))
    Sm.talk(t0, t1)
    cam = Cam()
    cam.push(t0, t1, up(ps, 4.8), 5.0, 3.8, yaw=facing(ps, pe) + 25, pitch=-8, lens=26, fstop=4)
    cam.handheld(0.8)


@S(29, 127, 131, "Then I noticed something: Eddie squints")
def s29(t0, t1):
    street()
    pe, ps = (1.2, -34, 0), (-1.2, -34, 0)
    E = ed(t0, t1, "terror", p=pe, look=ps)
    E.face(t0 + 0.3, "sus")
    E.look(t0 + 0.3, 0, 18)
    cam = Cam()
    cam.push(t0, t1, up(pe, 4.4), 6.4, 5.0, yaw=facing(pe, ps) - 25, pitch=2, lens=26, fstop=4)
    cam.handheld(0.6)
    sfx(t0 + 0.35, "ding", 0.6)


@S(30, 131, 136, "My hand was already moving: insert, Eddie's hand creeps up by itself")
def s30(t0, t1):
    street()
    pe, ps = (1.2, -34, 0), (-1.2, -34, 0)
    E = ed(t0, t1, "sus", p=pe, look=ps)
    E.pose(t0, armR=(0, 4))
    E.pose(t1, armR=(55, 0))
    E.wiggle(t0, t1, "armL", (2, 2), 6, (0, 4))
    cam = Cam()
    r = facing(pe, ps)
    cam.push(t0, t1, up(pe, 3.0), 6.5, 5.4, yaw=r - 55, pitch=6, lens=26, fstop=4, yaw1=r - 45)
    cam.handheld(0.5)
    sfx(t0 + 0.1, "rise", 0.5)


@S(31, 136, 137, "WHOOSH: Eddie's hand shoots up, whip pan")
def s31(t0, t1):
    street()
    pe, ps = (1.2, -34, 0), (-1.2, -34, 0)
    E = ed(t0, t1, "determined", p=pe, look=ps)
    Sm = sam_at(t0, t1, "grin", p=ps, look=pe)
    E.pose(t0, armR=(55, 0))
    E.pose(t0 + 0.12, armR=(148, 0))
    streak("stk31", E, t0 + 0.12)
    Sm.pose(t0, armL=(60, 0))
    Sm.pose(t1, armL=(120, 0))
    cam = Cam()
    cam.whip(t0, t0 + 0.2, (6, -38, 4.5), up(pe, 3.5), (1, -41, 5.0), (0, -34, 5.2), lens=24, whoosh=False)
    ck(cam, t1, (1, -41.5, 5.0), (0, -34, 5.2), lens=24)
    cam.handheld(1.5)
    sfx(t0, "whoosh")


@S(32, 137, 138, "SMACK: Eddie's hand got there first, huge burst")
def s32(t0, t1):
    street()
    pe, ps = (1.2, -34, 0), (-1.2, -34, 0)
    E = ed(t0, t1, "determined", p=pe, look=ps)
    Sm = sam_at(t0, t1, "shock", p=ps, look=pe)
    E.pose(t0, armR=(148, 0)); Sm.pose(t0, armL=(120, 0))
    th = t0 + 0.06
    p = high_five(E, Sm, th, "A", lagA=0.0, lagB=0.05, s=1.8, orb=False)
    sfx(th, "boom", 0.6)
    cam = Cam()
    ck(cam, t0, tuple(p + Vector((0, -6.5, 0.2))), tuple(p), lens=22, fstop=5)
    ck(cam, t1, tuple(p + Vector((0, -7.5, 0.4))), tuple(p), lens=22, fstop=5)
    cam.crash(th, 22, 32, 0.08)
    cam.handheld(3.5)


@S(33, 138, 143, "My hand went up first: Sam's face drops, Eddie grins")
def s33(t0, t1):
    street()
    pe, ps = (1.2, -34, 0), (-1.2, -34, 0)
    E = ed(t0, t1, "grin", p=pe, look=ps)
    Sm = sam_at(t0, t1, "terror", p=ps, look=pe)
    E.pose(t0, armR=(160, 0)); Sm.pose(t0, armL=(160, 0))
    Sm.face(T(141), "gasp")
    cam = Cam()
    cam.orbit(t0, t1, (0, -34, 4.6), 6.5, -40, -10, pitch=4, lens=24, fstop=5)
    cam.handheld(0.8)


@S(34, 143, 150, "Every single power flew straight into me: orbs stream from Sam into Eddie, he rises")
def s34(t0, t1):
    street()
    pe, ps = (1.2, -34, 0), (-1.2, -34, 0)
    E = ed(t0, t1, "joy", p=pe, look=ps)
    Sm = sam_at(t0, t1, "terror", p=ps, look=pe)
    cols = [POW[k] for k in ("fly", "ice", "str", "laser", "hand")]
    for i, c in enumerate(cols):
        a = t0 + 0.1 + i * 0.28
        power_orb(f"o34{i}", Sm, E, a, a + 0.38, c, 1.0, arc=0.8 + i * 0.5)
        sfx(a + 0.38, "pop", 0.6)
    tr = t0 + 1.0
    E.pose(tr, loc=pe)
    E.pose(t1, loc=up(pe, 1.6))
    E.act(tr, "cheer", 1.0)
    aura(E, t0, t1, appear=t0 + 1.6)
    Sm.act(t0 + 0.5, "recoil", 1.0)
    cam = Cam()
    cam.push(t0, t1, (0, -34, 4.8), 10, 9, yaw=6, pitch=2, lens=22, fstop=8, pitch1=-6)
    cam.handheld(1.0)
    sfx(t0 + 0.1, "sparkle")


@S(35, 150, 159, "Flying, ice breath, super strength, even Sam's fast hand: Eddie shows off each one")
def s35(t0, t1):
    street()
    p = (0, -34, 3.5)
    E = ed(t0, t1, "joy", p=p, rot=0)
    aura(E, t0, t1)
    superman(E, t0, 20)
    E.pose(t0, loc=up(p, -1.0))
    E.pose(T(151) - 0.05, loc=up(p, 1.0))
    ti = T(151)
    E.root.rotation_euler[0] = 0
    E.root.keyframe_insert("rotation_euler", index=0, frame=F(ti))
    E.pose(ti, armR=(10, 8), armL=(10, 8), legL=(0, 2), legR=(0, 2), head=(0, 0, 0))
    ice_breath("ib35", E, ti + 0.05, T(153) - 0.1, 7)
    sfx(ti, "wind", 0.8, dur=0.6)
    ts = T(153)
    car = W.car("car35", (0, -34, 0), "#3f7fd9", rot=90)
    car.keyframe_insert("location", frame=F(ts))
    E.pose(ts, armL=(178, 6), armR=(178, 6))
    car.location = (0, -34, 11.0)
    car.keyframe_insert("location", frame=F(ts + 0.2))
    sparkle("sp35", up(p, 7), ts, 0.8, col=POW["str"])
    sfx(ts, "rise", 0.6)
    tf = T(155)
    E.pose(tf, armL=(10, 8))
    t = tf + 0.05
    k = 0
    while t < t1:
        E.pose(t, armR=(150 if k % 2 else 60, 0))
        t += 0.07; k += 1
    E.face(tf, "grin")
    sfx(tf + 0.05, "whoosh", 0.7)
    cam = Cam()
    cam.push(t0, t1, up(p, 4.5), 15, 14, yaw=-12, pitch=-6, lens=20, fstop=8, yaw1=12)
    cam.handheld(1.0)


@S(36, 159, 162, "Sam had nothing: Sam tries to fly, flops")
def s36(t0, t1):
    street()
    ps = (-1.2, -34, 0)
    Sm = sam_at(t0, t1, "worried", p=ps, rot=0)
    Sm.act(t0, "shrug", 1.0)
    Sm.face(t0 + 0.65, "cry")
    Sm.act(t0 + 0.65, "slump", 1.0)
    cam = Cam()
    cam.push(t0, t1, up(ps, 3.8), 7.5, 6.2, yaw=10, pitch=6, lens=26, fstop=5)
    cam.handheld(0.6)
    sfx(t0 + 0.6, "crickets", 0.8, dur=0.9)


@S(37, 162, 169, "So I gave everyone their powers back: the mayor's hand goes up first, flying goes home")
def s37(t0, t1):
    street()
    pe, pm = (-1.2, -34, 0), (1.2, -34, 0)
    E = ed(t0, t1, "smile", p=pe, look=pm)
    M = mayor_at(t0, t1, "happy", p=pm, look=pe)
    th = T(166)
    high_five(M, E, th, "A", "R", "L", col=POW["fly"])
    M.pose(th + 0.45, loc=pm)
    M.pose(t1, loc=up(pm, 2.5))
    M.act(th + 0.5, "cheer", 1.0, expr="joy")
    sfx(th + 0.5, "cheer", 0.4, dur=0.8)
    cam = Cam()
    cam.push(t0, t1, (0, -34, 4.4), 8.5, 7.5, yaw=-10, pitch=6, lens=24, fstop=6, yaw1=5)
    cam.handheld(0.8)


@S(38, 169, 174, "One high-five at a time: a line - fireman, grandma, Leo - smack, smack, confetti")
def s38(t0, t1):
    street()
    pe = (0, -40, 0)
    E = ed(t0, t1, "joy", p=pe, rot=-90)
    E.pose(t0, rot=-90)
    who = [fire_at, gma_at, leo2]
    cols = [POW["ice"], POW["laser"], POW["str"]]
    ts = [T(170), T(171) + 0.1, T(173)]
    for i, (fn, c, th) in enumerate(zip(who, cols, ts)):
        p = (2.6 + i * 3.6, -40, 0)
        O = fn(t0, t1, "happy", p=p, rot=90)
        if i == 0:
            high_five(O, E, th, "A", "R", "L", col=c, s=0.8)
        else:
            O.pose(th - 0.3, armR=(148, 0))
            sparkle(f"sp38{i}", up(p, 5.4), th, 0.6, col=c)
            sfx(th, "smack", 0.8)
    E.pose(ts[0] + 0.3, loc=pe)
    E.pose(t1, loc=(5.0, -40, 0))
    confetti("cf38", (5, -40, 9), (8, 4, 2), T(172), dur=1.4, n=50)
    sfx(T(172), "confetti", 0.8)
    cam = Cam()
    ck(cam, t0, (3, -54, 5.0), (3.5, -40, 3.6), lens=17, fstop=11)
    ck(cam, t1, (6, -54, 4.6), (6.0, -40, 3.6), lens=17, fstop=11)
    cam.handheld(0.8)


# ================================================================== BUTTON
@S(39, 174, 180, "The next day, my teacher asked: classroom, teacher at the board")
def s39(t0, t1):
    R, ks = class_set(t0, t1)
    E = eddie_desk(t0, t1, "smile")
    p = (-2.0, 11.0, 0)
    Tc = teacher_at(t0, t1, "happy", p=p, rot=0)
    Tc.talk(T(179), t1)
    sx, sy, sz = W.seat_pos(E_DESK)
    cam = Cam()
    ck(cam, t0, (sx + 1.5, sy - 7.0, 6.0), (-1, 10, 4.2), lens=22, fstop=11)
    ck(cam, t1, (sx + 1.0, sy - 5.0, 5.4), (-1.5, 10, 4.4), lens=22, fstop=11)
    cam.handheld(0.6)
    sfx(t0, "click", 0.4)


@S(40, 180, 184, "Who wants extra homework?: teacher lifts a huge stack of papers")
def s40(t0, t1):
    R, ks = class_set(t0, t1)
    p = (-2.0, 11.0, 0)
    Tc = teacher_at(t0, t1, "grin", p=p, rot=0)
    Tc.talk(t0, t1)
    Tc.pose(t0, armL=(80, -14), armR=(80, -14))
    stack = empty("stack40", (0, 0, -2.3), parent=Tc.shR, coll=Tc.coll)
    Mp = mat("paper_w", hexc("#f6f4ee"), 0.8)
    for k in range(14):
        box(f"pp40_{k}", (1.6, 1.2, 0.16), (0.9 + (k % 3 - 1) * 0.05, -0.6, 0.0 - k * 0.17), Mp, 0.01, parent=stack, coll=Tc.coll,
            rot=(0, 0, (k % 4 - 1.5) * 3))
    cam = Cam()
    cam.push(t0, t1, up(p, 4.2), 5.2, 4.4, yaw=-8, pitch=22, lens=24, fstop=5)
    cam.handheld(0.8)
    sfx(t0 + 0.2, "paper", 0.7)


@S(41, 184, None, "My hand went up first: Eddie's hand shoots up on its own, his face drops")
def s41(t0, t1):
    R, ks = class_set(t0, t1)
    E = eddie_desk(t0, t1, "smile")
    th = t0 + 0.12
    hand_shoot(E, th)
    E.face(th + 0.18, "terror")
    E.look(th + 0.25, 0, -20)
    sx, sy, sz = W.seat_pos(E_DESK)
    cam = Cam()
    cam.push(t0, t1, (sx, sy, 4.8), 8.5, 6.5, yaw=185, pitch=4, lens=24, fstop=4)
    cam.crash(th + 0.15, 28, 36, 0.1)
    cam.handheld(1.2)
    sfx(th + 0.2, "aww", 0.6)
