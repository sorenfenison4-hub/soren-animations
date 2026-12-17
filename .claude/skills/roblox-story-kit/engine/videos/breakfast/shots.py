"""breakfast: "In this town, your superpower is the last thing you ate." Shots keyed to script words."""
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


# ================================================================== HOOK
@S(1, 0, 3, "HOOK: Greg as a pink balloon shoots up over the street, Eddie cheers below")
def s01(t0, t1):
    street()
    G = greg(t0, t1, "terror", p=up(GRP, 3.0), puffed=True)
    rising(G, t0, t1 + 0.4, up(GRP, 3.0), up(GRP, 9.0))
    G.panic(t0, t1, rate=8)
    balloon_pose(G, t0)
    E = eddie_st(t0, t1, "joy", p=(3.2, -38.0, 0), rot=-15)
    E.act(t0, "cheer")
    E.jump(t0 + 0.1, 1.0, 0.45)
    cam = Cam()
    ck(cam, t0, (6.0, -50.0, 2.2), up(GRP, 6.5), lens=18, fstop=8)
    ck(cam, t1, (5.4, -48.0, 2.0), up(GRP, 10.0), lens=20, fstop=8)
    cam.crash(t0, 14, 20, 0.14)
    cam.handheld(1.2)
    sfx(0.0, "pop")
    sfx(0.02, "whoosh", 0.7)


@S(2, 3, 8, "your superpower is the last: Eddie close-up, holds up the gum pack, smug")
def s02(t0, t1):
    street()
    E = eddie_st(t0, t1, "smug", p=EDP, rot=0)
    E.pose(t0, armR=(100, -18))
    g = item("gum", "gum2", parent=E.shR, coll=E.coll, loc=(0, -0.35, -2.4), s=1.2)
    E.pose(t0 + 0.5, armR=(108, -20))
    cam = Cam()
    cam.push(t0, t1, up(EDP, 4.2), 7.0, 5.2, yaw=-14, pitch=4, lens=26, fstop=4, yaw1=-4)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "sparkle", 0.6)


@S(3, 8, 11, "thing you ate: Greg's mouth gulps the pink gum")
def s03(t0, t1):
    street()
    G = greg(t0, t1, "joy", p=GRP, rot=0)
    laugh(G, t0, t0 + 0.2, rate=6)
    G.face(t0 + 0.15, eyes="happy", mouth="scream")
    ma = mouth_pos(G, t0 + 0.4)
    throw_obj("gum3", "gum", tuple(ma + Vector((2.5, -2.5, 0.6))), tuple(ma), t0, t0 + 0.4, arc=0.6, s=1.2)
    G.face(t0 + 0.45, "shock")
    sfx(t0 + 0.42, "gulp")
    cam = Cam()
    cam.push(t0, t1, GFACE(), 6.0, 4.8, yaw=18, pitch=-6, lens=28, fstop=4, yaw1=10)
    cam.handheld(1.0)


@S(4, 11, 17, "And I just made a monster: Greg's face swells, body puffs into a balloon")
def s04(t0, t1):
    street()
    G = greg(t0, t1, "terror", p=GRP, rot=0)
    balloon(G, t0 + 0.15)
    G.pose(t0, armL=(20, 10), armR=(20, 10))
    balloon_pose(G, t0 + 0.2)
    G.pose(t0 + 0.2, loc=GRP)
    G.pose(t1, loc=up(GRP, 1.4))
    G.wiggle(t0 + 0.3, t1, "armL", (15, 10), 8, (30, 85))
    G.wiggle(t0 + 0.3, t1, "armR", (15, 10), 8.5, (30, 85))
    cam = Cam()
    cam.push(t0, t1, up(GRP, 4.4), 15, 12.5, yaw=-10, pitch=0, lens=24, fstop=6, yaw1=8)
    cam.crash(t0 + 0.15, 20, 26, 0.12)
    cam.handheld(1.2)


@S(5, 17, 20, "float into space: tiny pink balloon rising past clouds, town far below")
def s05(t0, t1):
    c = (0, 0, 60)
    sky_greg(c)
    near_clouds("nc5", c, 8, seed=5)
    G = greg(t0, t1, "terror", p=up(c, -6), puffed=True)
    rising(G, t0, t1, up(c, -6), up(c, 2))
    G.panic(t0, t1, rate=8)
    balloon_pose(G, t0)
    cam = Cam()
    ck(cam, t0, (10, -26, 48), up(c, -2), lens=24, fstop=11)
    ck(cam, t1, (10, -24, 56), up(c, 4), lens=26, fstop=11)
    cam.handheld(0.6)
    sfx(t0, "wind", 0.6, dur=1.0)


@S(6, 20, 25, "with one piece of gum: insert, Eddie's hand turns, pink gum in the palm")
def s06(t0, t1):
    street()
    E = eddie_st(t0, t1, "smug", p=EDP, rot=0)
    E.pose(t0, armR=(80, -10))
    E.pose(t1, armR=(92, -16))
    g = item("gum", "gum6", parent=E.shR, coll=E.coll, loc=(0, -0.45, -2.3), s=1.3)
    bpy.context.scene.frame_set(F(t0))
    hp = hand_pos(E, (t0 + t1) / 2)
    sparkle("sp6", tuple(hp + Vector((0, -0.6, 0.2))), t0 + 0.3, 0.6, col=PINK)
    cam = Cam()
    ck(cam, t0, tuple(hp + Vector((1.2, -4.2, 1.2))), tuple(hp), lens=30, fstop=3)
    ck(cam, t1, tuple(hp + Vector((0.6, -3.0, 0.9))), tuple(hp), lens=32, fstop=3)
    cam.handheld(0.7)
    sfx(t0 + 0.3, "sparkle", 0.7)


@S(7, 25, 26, "POP: Greg balloon snaps bigger, crash zoom")
def s07(t0, t1):
    street()
    G = greg(t0, t1, "terror", p=up(GRP, 1.5), rot=0)
    balloon(G, t0 + 0.03)
    balloon_pose(G, t0 + 0.06)
    G.wiggle(t0 + 0.1, t1 + 0.3, "armL", (15, 10), 9, (30, 85))
    cam = Cam()
    cam.push(t0, t1, up(GRP, 5.5), 11.5, 10.5, yaw=6, pitch=-10, lens=22, fstop=6)
    cam.crash(t0 + 0.04, 16, 24, 0.1)
    cam.handheld(1.8)


# ================================================================== SOCIETY
@S(8, 26, 30, "Breakfast is serious here: the kitchen table, breakfasts lined up")
def s08(t0, t1):
    kitchen()
    tx, ty = TABLE
    for k, (kind, s) in enumerate((("toast", 0.9), ("chili", 0.9), ("popsicle", 0.8), ("ice", 0.8), ("brick", 0.9))):
        r = item(kind, f"brk8_{k}", loc=(tx - 2.0 + k * 1.0, ty - 0.6, 3.45 if kind != "ice" else 3.25), s=s,
                 rot=(0, 0, 0) if kind not in ("chili",) else (0, 70, 0))
        pop_in(r, t0 + 0.08 + k * 0.1, 1.0)
        sfx(t0 + 0.08 + k * 0.1, "place", 0.5)
    cam = Cam()
    cam.push(t0, t1, (tx, ty - 0.5, 3.4), 7.5, 5.6, yaw=-10, pitch=24, lens=24, fstop=5, yaw1=8)
    cam.handheld(0.6)


@S(9, 30, 36, "Firefighters eat ice cubes before work: fireman gulps a bowl of ice, frost breath")
def s09(t0, t1):
    town_set()
    shop("firest", 0, -20, 16, 10, "#c8261e", "fire_sign")
    p = (0, -28, 0)
    Fi = fire_at(t0, t1, "happy", p=p, rot=0)
    bowl = item("ice", "ice9", parent=Fi.shL, coll=Fi.coll, loc=(0, -0.5, -2.35), s=0.7)
    Fi.pose(t0, armL=(55, -12))
    Fi.pose(t0 + 0.3, armL=(62, -16), head=(0, 12, 0))
    tb = T(33)
    Fi.face(t0 + 0.2, eyes="happy", mouth="scream")
    Fi.face(tb, "smile")
    sfx(tb, "chomp", 0.8)
    ice_breath("ib9", Fi, tb + 0.25, t1)
    frost("fr9", (0, -34.5, 0.3), tb + 0.4, 0.7, 8)
    Fi.pose(tb + 0.2, armL=(50, -10), head=(0, 0, 0))
    cam = Cam()
    cam.push(t0, t1, up(p, 4.0), 9.5, 7.8, yaw=62, pitch=6, lens=24, fstop=6, yaw1=50)
    cam.handheld(0.8)
    sfx(tb + 0.25, "wind", 0.6, dur=0.8)


@S(10, 36, 42, "My dad ate a chili pepper: dad bites the chili, face goes red")
def s10(t0, t1):
    kitchen()
    p = (-2.5, 0.5, 0)
    Dd = dad_at(t0, t1, "happy", p=p, rot=0)
    ch = item("chili", "ch10", parent=Dd.shR, coll=Dd.coll, loc=(0, -0.45, -2.4), rot=(90, 0, 0))
    tb = T(40) + 0.05
    bite(Dd, ch, tb)
    Dd.face(tb + 0.3, "shock")
    Dd.act(tb + 0.35, "hands_face", 0.9)
    cam = Cam()
    cam.push(t0, t1, up(p, 4.4), 6.5, 5.0, yaw=16, pitch=4, lens=26, fstop=4, yaw1=6)
    cam.handheld(0.8)


@S(11, 42, 48, "and set the kitchen on fire: fire breath onto the stove, the kitchen goes up")
def s11(t0, t1):
    tf = T(45)
    kitchen(fire=tf + 0.1)
    p = (-1.5, -1.0, 0)
    Dd = dad_at(t0, t1, "shock", p=p, rot=60)
    Dd.pose(t0, armL=(40, 20), armR=(40, 20))
    breath_fire("fb11", Dd, tf - 0.25, t1 - 0.1, length=8.0, r=0.16)
    Dd.face(tf + 0.4, "panic")
    E = eddie(t0, t1, "terror")
    E.pose(t0, loc=(3.2, 1.6, 0), rot=-20)
    E.act(t0 + 0.2, "hands_head")
    cam = Cam()
    ck(cam, t0, (6.0, -14, 6.5), (-2.5, 3.0, 4.2), lens=20, fstop=8)
    ck(cam, t1, (4.5, -12.5, 6.0), (-3.0, 3.0, 4.6), lens=22, fstop=8)
    cam.handheld(1.3)
    sfx(tf + 0.1, "boom", 0.6)


@S(12, 48, 55, "And my grandma ate a rocket popsicle: she licks it, flames light under her feet")
def s12(t0, t1):
    street(bake=False)
    p = (14.0, -27.0, 0)
    tl = T(54)
    G = gm(t0, t1, "happy", p=p, rot=0)
    G.pose(t0, armR=(105, -24))
    G.face(t0 + 0.1, eyes="happy", mouth="open_smile")
    rocket_feet(G, t_on=tl, s=0.8)
    G.pose(tl, loc=p)
    G.pose(t1 + 0.2, loc=up(p, 2.2))
    G.face(tl + 0.05, "gasp")
    cam = Cam()
    cam.push(t0, t1, up(p, 3.6), 7.5, 6.2, yaw=-12, pitch=2, lens=24, fstop=5, pitch1=-4)
    cam.handheld(0.9)
    sfx(tl, "rocket", 0.8)


@S(13, 55, 61, "so now she's on the roof: wide, grandma rockets up and lands on her pink roof")
def s13(t0, t1):
    street(bake=False)
    tl = T(59)
    G = gm(t0, t1, "joy", p=(14, -27, 2), rot=0, jets=False)
    rocket_feet(G, t_off=tl, s=0.8)
    G.pose(t0, loc=(14, -27, 2.0), armL=(160, 20))
    G.pose(t0 + 0.4, loc=(14, -22, 14.0))
    G.pose(tl, loc=ROOF, armL=(160, 20))
    G.pose(tl + 0.15, armL=(150, 40))
    G.wiggle(tl + 0.15, t1, "armL", (15, 10), 6, (150, 40))
    cam = Cam()
    ck(cam, t0, (4.0, -52, 5.0), (14, -20, 6.0), lens=22, fstop=11)
    ck(cam, t1, (5.0, -49, 5.5), (14, -18, 8.0), lens=24, fstop=11)
    cam.handheld(0.7)
    sfx(t0, "rocket", 0.6)
    sfx(tl, "thud", 0.8)


# ================================================================== MY POWER
def eddie_kitchen(t0, t1, expr="neutral"):
    p = (TABLE[0] + 0.6, TABLE[1] + 2.0, 0)
    E = eddie(t0, t1, expr)
    E.pose(t0, loc=p, rot=0)
    return E, p


@S(14, 61, 63, "My breakfast?: Eddie at the kitchen table, shrug")
def s14(t0, t1):
    kitchen()
    E, p = eddie_kitchen(t0, t1, "bored")
    E.act(t0 + 0.05, "shrug", 0.9)
    item("toast", "t14", loc=(TABLE[0] + 0.6, TABLE[1] - 0.6, 3.25), rot=(90, 0, 0))
    cam = Cam()
    cam.push(t0, t1, up(p, 4.0), 7.5, 6.2, yaw=-8, pitch=10, lens=24, fstop=5)
    cam.handheld(0.7)


@S(15, 63, 64, "Toast.: insert on the plate, crash in")
def s15(t0, t1):
    kitchen()
    tp = (TABLE[0] + 0.6, TABLE[1] - 0.6, 3.25)
    item("toast", "t15", loc=tp, rot=(90, 0, 15), s=1.1)
    cam = Cam()
    ck(cam, t0, (tp[0] + 1.0, tp[1] - 4.0, tp[2] + 2.6), tp, lens=26, fstop=3)
    ck(cam, t1, (tp[0] + 0.6, tp[1] - 2.6, tp[2] + 1.6), tp, lens=30, fstop=3)
    cam.crash(t0 + 0.05, 22, 30, 0.1)
    sfx(t0 + 0.05, "ding", 0.8)


@S(16, 64, 66, "My power?: Eddie bites the toast, sus look")
def s16(t0, t1):
    kitchen()
    E, p = eddie_kitchen(t0, t1, "sus")
    ts = item("toast", "t16", parent=E.shR, coll=E.coll, loc=(0, -0.4, -2.4), s=0.9)
    bite(E, ts, t0 + 0.35)
    E.face(t0 + 0.6, "sus")
    cam = Cam()
    cam.push(t0, t1, up(p, 4.4), 5.5, 4.6, yaw=14, pitch=4, lens=26, fstop=4)
    cam.handheld(0.8)


@S(17, 66, 73, "Every five seconds, I pop straight up: Eddie shoots up out of frame like toast from a toaster")
def s17(t0, t1):
    kitchen()
    E, p = eddie_kitchen(t0, t1, "neutral")
    tp = T(70)
    E.jump(tp, 4.2, 0.75)
    E.face(tp, "shock")
    E.face(tp + 0.8, "worried")
    cam = Cam()
    cam.push(t0, t1, up(p, 4.5), 11.0, 10.0, yaw=-6, pitch=6, lens=22, fstop=8, pitch1=12)
    cam.handheld(0.8)
    sfx(tp + 0.05, "boing")
    sfx(T(68) - 0.1, "click", 0.4)


@S(18, 73, 74, "BOING: low angle, Eddie mid-air in the street")
def s18(t0, t1):
    street()
    E = eddie_st(t0, t1, "terror", p=EDP, rot=0)
    E.jump(t0 - 0.2, 4.5, 0.9)
    cam = Cam()
    cam.push(t0, t1, up(EDP, 5.5), 9.5, 8.5, yaw=10, pitch=-22, lens=20, fstop=8)
    cam.crash(t0 + 0.02, 16, 22, 0.1)
    cam.handheld(1.2)
    sfx(t0, "boing")


@S(19, 74, 76, "Everyone laughed: the street points and laughs at Eddie")
def s19(t0, t1):
    street()
    E = eddie_st(t0, t1, "worried", p=EDP, rot=0)
    E.jump(t0 + 0.6, 2.0, 0.55)
    obs = crowd_back(t0, t1, "laugh", 14, center=EDP, r0=6, r1=11, seed=4, look=EDP)
    cam = Cam()
    cam.push(t0, t1, up(EDP, 3.5), 15.0, 13.5, yaw=-8, pitch=12, lens=20, fstop=11, yaw1=4)
    cam.handheld(0.9)
    sfx(t0, "kids_laugh")
    sfx(t0 + 0.6, "boing", 0.5)


# ================================================================== GULPING GREG
@S(20, 76, 80, "But then Gulping Greg: low angle, the bib, licks his lips")
def s20(t0, t1):
    street()
    G = greg(t0, t1, "smug", p=GRP, rot=0)
    G.act(t0, "fists", 0.8)
    G.talk(t0 + 0.3, t1, open_m="o", wide_m="grin", rest="smirk", syll=0.16)
    cam = Cam()
    cam.push(t0, t1, up(GRP, 5.6), 8.5, 6.8, yaw=14, pitch=-20, lens=22, fstop=5, yaw1=-4)
    cam.handheld(0.8)
    sfx(t0, "rise", 0.8)


@S(21, 80, 83, "came to town: wide, Greg stomps up the street, people scatter")
def s21(t0, t1):
    street()
    p0, p1 = (-6, -14, 0), (-3, -26, 0)
    G = greg(t0, t1, "angry", p=p0, rot=facing(p0, p1))
    G.walk(t0, t1, p0, p1, rate=2.6, swing=30, arm=30, bob=0.25)
    obs = people(t0, t1, "scared", ring_pts((0, -30, 0), 5, 10, 10, 200, 340, seed=6), look=(-3, -22, 0), seed=6)
    flee(obs, t0, t1, 12)
    cam = Cam()
    ck(cam, t0, (10, -50, 4.0), (-4, -20, 5.0), lens=22, fstop=11)
    ck(cam, t1, (8, -48, 3.6), (-3, -24, 6.0), lens=24, fstop=11)
    cam.handheld(1.0)
    for k in range(3):
        sfx(t0 + 0.2 + k * 0.45, "stomp", 0.6)


def greg_eats(t0, t1, kind, tb, rotitem=(90, 0, 0), shake=True):
    street()
    G = greg(t0, t1, "grin", p=GRP, rot=0)
    it = item(kind, f"eat{kind}", parent=G.shR, coll=G.coll, loc=(0, -0.45, -2.45), rot=rotitem)
    bite(G, it, tb)
    cam = Cam()
    cam.push(t0, t1, up(GRP, 6.0), 9.0, 7.6, yaw=20, pitch=-2, lens=26, fstop=4, yaw1=12)
    cam.crash(tb, 24, 30, 0.1)
    cam.handheld(1.1)
    return G


@S(22, 83, 89, "He ate anything he could find: Greg chomps a whole mailbox-sized loaf")
def s22(t0, t1):
    street()
    G = greg(t0, t1, "grin", p=GRP, rot=0)
    it = item("toast", "eat22", parent=G.shR, coll=G.coll, loc=(0, -0.5, -2.6), s=1.8)
    it2 = item("brick", "eat22b", parent=G.shL, coll=G.coll, loc=(0, -0.5, -2.5), s=1.0)
    bite(G, it, T(84) + 0.1)
    bite(G, it2, T(87), side="L")
    cam = Cam()
    cam.push(t0, t1, up(GRP, 5.0), 9.5, 8.0, yaw=-16, pitch=2, lens=24, fstop=5, yaw1=-6)
    cam.handheld(0.9)


@S(23, 89, 93, "Chomp! A chili pepper.: Greg bites a chili")
def s23(t0, t1):
    G = greg_eats(t0, t1, "chili", t0 + 0.08)
    G.face(T(91), "shock")


@S(24, 93, 95, "Fire breath!: Greg breathes a column of fire at the camera side")
def s24(t0, t1):
    street()
    G = greg(t0, t1, "furious", p=GRP, rot=20)
    G.pose(t0, armL=(30, 30), armR=(30, 30), head=(0, -8, 0))
    breath_fire("fb24", G, t0 + 0.05, t1 + 0.2, length=12.0)
    cam = Cam()
    cam.push(t0, t1, up(GRP, 6.2), 12.0, 10.5, yaw=-40, pitch=-8, lens=22, fstop=6, yaw1=-30)
    cam.handheld(1.6)


@S(25, 95, 98, "Chomp! A brick.: Greg bites a brick")
def s25(t0, t1):
    greg_eats(t0, t1, "brick", t0 + 0.08, rotitem=(0, 0, 0))


@S(26, 98, 100, "Stone fists!: fists turn to stone, he slams the ground, dust")
def s26(t0, t1):
    street()
    G = greg(t0, t1, "angry", p=GRP, rot=0)
    stone_fists(G, t0 + 0.05)
    G.pose(t0, armL=(60, 10), armR=(60, 10))
    G.pose(t0 + 0.35, armL=(170, 10), armR=(170, 10))
    ts = t0 + 0.6
    G.pose(ts, armL=(40, 20), armR=(40, 20), torso=(0, 25, 0))
    dust("d26", up(GRP, 0.0), ts, 0.8, 8)
    sfx(t0 + 0.05, "hammer", 0.7)
    sfx(ts, "boom")
    cam = Cam()
    cam.push(t0, t1, up(GRP, 4.5), 12.0, 11.0, yaw=8, pitch=-6, lens=22, fstop=6)
    cam.crash(ts, 18, 24, 0.1)
    cam.handheld(1.4)


@S(27, 100, 104, "Chomp! A rocket popsicle.: Greg bites the popsicle")
def s27(t0, t1):
    greg_eats(t0, t1, "popsicle", t0 + 0.08, rotitem=(0, 0, 0))


@S(28, 104, 108, "Now he could fly!: rocket jets light, Greg blasts into the sky")
def s28(t0, t1):
    street()
    G = greg(t0, t1, "grin", p=GRP, rot=0, fists=True)
    tl = T(105)
    rocket_feet(G, t_on=tl, s=1.0)
    G.pose(tl, loc=GRP, armL=(10, 10), armR=(10, 10))
    G.pose(t1 + 0.3, loc=up(GRP, 16), armL=(178, 6), armR=(178, 6))
    set_interp(G.root, "location", F(tl), "BEZIER", "EASE_IN")
    dust("d28", GRP, tl, 0.7, 8)
    cam = Cam()
    ck(cam, t0, (6, -46, 2.5), up(GRP, 6), lens=20, fstop=8)
    ck(cam, t1, (5, -45, 2.2), up(GRP, 15), lens=20, fstop=8)
    cam.handheld(1.3)
    sfx(tl, "rocket")


@S(29, 108, 112, "He smashed the bakery: Greg swoops down, stone fist through the bakery sign, bread flies")
def s29(t0, t1):
    street(house=True)
    th = T(110)
    p0 = (-8, -34, 14)
    pb = (BAK[0], BAK[1] - 3.5, 0)
    G = greg(t0, t1, "furious", p=p0, look=pb, fists=True, jets=True)
    G.pose(t0, loc=p0)
    G.pose(th, loc=pb, armR=(175, 0), armL=(30, 20))
    G.pose(th + 0.15, armR=(120, 0))
    Mb = mat("bread", hexc("#d99a4e"), 0.7)
    rnd = random.Random(29)
    for k in range(10):
        a = Vector((BAK[0] + rnd.uniform(-4, 4), BAK[1] - 0.5, rnd.uniform(2, 8)))
        o = sphere(f"bread29_{k}", 0.55, tuple(a), Mb, (1.4, 0.8, 0.8), seg=12)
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
    dust("d29", (BAK[0], BAK[1] - 2, 1), th, 1.2, 10)
    cam = Cam()
    ck(cam, t0, (4, -46, 5.0), (BAK[0] + 3, BAK[1], 6.5), lens=20, fstop=11)
    ck(cam, t1, (3, -44, 4.6), (BAK[0] + 2, BAK[1], 5.5), lens=22, fstop=11)
    cam.crash(th, 18, 24, 0.1)
    cam.handheld(1.6)
    sfx(th, "crash")
    sfx(t0, "rocket", 0.5)


@S(30, 112, 114, "Everyone ran: townspeople run past the camera screaming")
def s30(t0, t1):
    street()
    obs = people(t0, t1, "scared", ring_pts((0, -32, 0), 3, 9, 12, 20, 340, seed=9), look=(0, -50, 0), seed=9)
    flee(obs, t0, t1, 10, seed=9)
    E = eddie_st(t0, t1, "terror", p=EDP, rot=0)
    E.panic(t0, t1)
    cam = Cam()
    ck(cam, t0, (0, -48, 4.0), (0, -32, 3.5), lens=22, fstop=11)
    ck(cam, t1, (1, -46, 3.8), (1, -33, 3.6), lens=24, fstop=11)
    cam.handheld(1.6)
    sfx(t0, "crowd", 0.8)


@S(31, 114, 122, "Then he landed right in front of me: Greg drops from the sky, dust, boom; Eddie recoils")
def s31(t0, t1):
    street()
    E = eddie_st(t0, t1, "terror", p=EDP, look=GRP)
    E.act(T(116) + 0.1, "recoil", 1.0)
    G = greg(t0, t1, "grin", p=up(GRP, 16), look=EDP, fists=True)
    tl = T(116)
    G.pose(t0, loc=up(GRP, 16))
    G.pose(tl, loc=GRP, legL=(40, 10), legR=(40, 10), armL=(120, 40), armR=(120, 40))
    set_interp(G.root, "location", F(t0), "BEZIER", "EASE_IN")
    G.pose(tl + 0.2, legL=(0, 4), legR=(0, 4), armL=(10, 8), armR=(10, 8))
    dust("d31", GRP, tl, 0.8, 8)
    sfx(tl, "boom")
    sfx(tl, "stomp")
    cam = Cam()
    ck(cam, t0, (3.5, -47, 3.4), (0, -32, 8.0), lens=20, fstop=8)
    ck(cam, t1, (3.0, -45.5, 3.2), (0, -32, 5.4), lens=20, fstop=8)
    cam.crash(tl, 20, 24, 0.1)
    cam.handheld(1.5)


@S(32, 122, 127, "What did you eat, kid?: Greg leans down, talks")
def s32(t0, t1):
    street()
    G = greg(t0, t1, "grin", p=GRP, look=EDP, fists=True)
    G.pose(t0, torso=(0, 18, 0), head=(0, 10, 0))
    lips(G, t0, t1, "shout")
    cam = Cam()
    cam.push(t0, t1, up(GRP, 6.2), 8.5, 7.0, yaw=facing(GRP, EDP) + 20, pitch=-10, lens=26, fstop=4)
    cam.handheld(0.9)


@S(33, 127, 128, "BOING: Eddie pops straight up, Greg's eyes follow")
def s33(t0, t1):
    street()
    E = eddie_st(t0, t1, "shock", p=EDP, look=GRP)
    E.jump(t0 + 0.02, 4.0, 0.8)
    cam = Cam()
    cam.push(t0, t1, up(EDP, 5.0), 9.0, 8.4, yaw=-30, pitch=-10, lens=22, fstop=8)
    cam.crash(t0 + 0.05, 18, 24, 0.1)
    cam.handheld(1.2)
    sfx(t0 + 0.02, "boing")


@S(34, 128, 131, "I popped up: Greg's POV over his shoulder, Eddie lands, awkward smile")
def s34(t0, t1):
    street()
    E = eddie_st(t0, t1, "worried", p=EDP, look=GRP)
    E.pose(t0, loc=up(EDP, 2.5))
    E.pose(t0 + 0.3, loc=EDP, hipz=-0.3)
    E.pose(t0 + 0.45, hipz=0.0)
    E.face(t0 + 0.5, eyes="worried", mouth="smile")
    G = greg(t0, t1, "grin", p=GRP, look=EDP, fists=True)
    cam = Cam()
    gp = Vector(GRP)
    ck(cam, t0, tuple(gp + Vector((-2.8, 3.4, 9.6))), up(EDP, 3.4), lens=26, fstop=4)
    ck(cam, t1, tuple(gp + Vector((-2.5, 3.0, 9.4))), up(EDP, 3.6), lens=28, fstop=4)
    cam.handheld(0.9)
    sfx(t0 + 0.3, "thud", 0.6)


@S(35, 131, 139, "He laughed so hard he opened his mouth: Greg roars with laughter, mouth wide")
def s35(t0, t1):
    street()
    G = greg(t0, t1, "joy", p=GRP, look=EDP, fists=True)
    to = T(136)
    laugh(G, t0, to, rate=5.5, amp=1.4)
    G.pose(to, head=(0, -30, 0), torso=(0, -12, 0))
    G.face(to, eyes="happy", mouth="scream")
    cam = Cam()
    cam.push(t0, t1, up(GRP, 6.6), 8.0, 5.5, yaw=facing(GRP, EDP) - 10, pitch=-4, lens=24, fstop=4)
    cam.handheld(1.1)
    sfx(t0 + 0.2, "kids_laugh", 0.5)


# ================================================================== THE TURN
@S(36, 139, 143, "Then I noticed something: Eddie squints, push in")
def s36(t0, t1):
    street()
    E = eddie_st(t0, t1, "sus", p=EDP, rot=-10)
    E.look(t0 + 0.3, -20, -6)
    cam = Cam()
    cam.push(t0, t1, EFACE(), 5.6, 4.2, yaw=-12, pitch=-4, lens=28, fstop=3)
    cam.handheld(0.6)
    sfx(t0, "rise", 0.6)


@S(37, 143, 150, "There was bubble gum in my pocket: hand pulls the pink gum out of his pocket")
def s37(t0, t1):
    street()
    E = eddie_st(t0, t1, "smug", p=EDP, rot=0)
    tp = T(146)
    E.pose(t0, armR=(-8, 4))
    E.pose(tp, armR=(-8, 4))
    E.pose(tp + 0.35, armR=(70, -10))
    g = item("gum", "gum37", parent=E.shR, coll=E.coll, loc=(0, -0.45, -2.3), s=1.3)
    sparkle("sp37", tuple(hand_pos(E, tp + 0.4) + Vector((0, -0.6, 0))), tp + 0.4, 0.6, col=PINK)
    cam = Cam()
    hp = hand_pos(E, tp + 0.35)
    ck(cam, t0, (EDP[0] - 1.0, EDP[1] - 7.0, 3.6), up(EDP, 2.6), lens=26, fstop=4)
    ck(cam, t1, (EDP[0] - 0.6, EDP[1] - 6.0, 4.2), up(EDP, 3.6), lens=26, fstop=4)
    cam.handheld(0.7)
    sfx(tp + 0.4, "sparkle", 0.8)


@S(38, 150, 153, "I threw it: Eddie throws, the gum arcs toward Greg's open mouth")
def s38(t0, t1):
    street()
    E = eddie_st(t0, t1, "determined", p=EDP, look=GRP)
    G = greg(t0, t1, "joy", p=GRP, look=EDP, fists=True)
    laugh(G, t0, t1, rate=6)
    G.pose(t0, head=(0, -30, 0), armL=(10, 8), armR=(10, 8))
    G.face(t0, eyes="happy", mouth="scream")
    tt = T(151)
    E.pose(tt - 0.3, armR=(160, -10))
    E.pose(tt, armR=(60, -10))
    a = hand_pos(E, tt)
    b = mouth_pos(G, tt + 0.7)
    throw_obj("gum38", "gum", tuple(a), tuple(b), tt, tt + 0.7, arc=2.5, s=1.3)
    cam = Cam()
    ck(cam, t0, (6.0, -45.0, 4.2), (0, -32, 5.4), lens=24, fstop=8)
    ck(cam, t1, (5.6, -44.0, 4.6), (-0.5, -32, 6.2), lens=24, fstop=8)
    cam.handheld(1.0)
    sfx(tt, "whoosh")


@S(39, 153, 158, "Gulp! He swallowed it whole: close-up, gum vanishes into the mouth, his eyes pop")
def s39(t0, t1):
    street()
    G = greg(t0, t1, "joy", p=GRP, look=EDP, fists=True)
    G.pose(t0, head=(0, -25, 0))
    G.face(t0, eyes="happy", mouth="scream")
    tg = T(153) + 0.05
    b = mouth_pos(G, tg)
    throw_obj("gum39", "gum", tuple(b + Vector((1.5, -1.6, 0.5))), tuple(b), t0 - 0.2, tg, arc=0.3, s=1.3)
    G.face(tg + 0.02, eyes="wide", mouth="o")
    G.pose(tg + 0.1, head=(0, 0, 0))
    G.face(tg + 0.45, "shock")
    G.act(tg + 0.5, "hands_face", 0.8)
    cam = Cam()
    cam.push(t0, t1, GFACE(), 6.0, 4.6, yaw=facing(GRP, EDP) + 15, pitch=-6, lens=28, fstop=4)
    cam.crash(tg, 24, 32, 0.1)
    cam.handheld(1.0)
    sfx(tg, "gulp")


@S(40, 158, 159, "POP: he balloons in one frame, crash zoom")
def s40(t0, t1):
    street()
    G = greg(t0, t1, "terror", p=GRP, look=EDP, fists=True)
    balloon(G, t0 + 0.03)
    balloon_pose(G, t0 + 0.06)
    cam = Cam()
    cam.push(t0, t1, up(GRP, 4.6), 13.0, 12.0, yaw=facing(GRP, EDP) - 5, pitch=0, lens=22, fstop=6)
    cam.crash(t0 + 0.04, 16, 24, 0.1)
    cam.handheld(2.0)


@S(41, 159, 167, "He blew up like a giant pink balloon: wide, Greg lifts off his feet, Eddie stares")
def s41(t0, t1):
    street()
    G = greg(t0, t1, "terror", p=GRP, look=EDP, fists=True, puffed=True)
    G.pose(t0, loc=GRP)
    G.pose(t1, loc=up(GRP, 3.0))
    drift(G, 1.0)
    G.panic(t0, t1, rate=6)
    balloon_pose(G, t0)
    E = eddie_st(t0, t1, "gasp", p=EDP, look=GRP)
    E.look(t0, 0, -20)
    obs = crowd_back(t0, t1, "lookup", 10, center=(0, -32, 0), r0=9, r1=13, seed=11, look=(0, -32, 0))
    cam = Cam()
    ck(cam, t0, (7, -48, 3.0), (0, -32, 5.0), lens=20, fstop=11)
    ck(cam, t1, (6, -46, 2.8), (0, -32, 6.8), lens=21, fstop=11)
    cam.handheld(0.9)
    sfx(t0 + 0.3, "gasp", 0.7)


@S(42, 167, 173, "And he floated up, and up: low angle past Eddie, Greg drifts above the rooftops")
def s42(t0, t1):
    street()
    G = greg(t0, t1, "terror", p=up(GRP, 6), look=EDP, fists=True, puffed=True)
    rising(G, t0, t1, up(GRP, 6), up(GRP, 20))
    G.panic(t0, t1, rate=6)
    balloon_pose(G, t0)
    E = eddie_st(t0, t1, "joy", p=EDP, rot=180)
    E.pose(t0, armR=(160, 10))
    E.wiggle(t0, t1, "armR", (15, 10), 6, (160, 10))
    E.look(t0, 0, -35)
    cam = Cam()
    ck(cam, t0, (EDP[0] + 1.5, EDP[1] - 4.0, 2.2), up(GRP, 10), lens=18, fstop=8)
    ck(cam, t1, (EDP[0] + 1.0, EDP[1] - 3.6, 2.0), up(GRP, 20), lens=18, fstop=8)
    cam.handheld(0.8)
    sfx(t0, "wind", 0.5, dur=1.5)


@S(43, 173, 176, "past the clouds: Greg balloon pushes through a cloud bank")
def s43(t0, t1):
    c = (0, 0, 60)
    sky_greg(c, seed=7)
    for i, (x, y, z) in enumerate(((-10, 3, 57), (10, 5, 63), (0, 14, 68))):
        W.cloud(f"pc43_{i}", (x, y, z), 2.2, None, 300 + i)
    G = greg(t0, t1, "terror", p=up(c, -7), rot=0, puffed=True)
    rising(G, t0, t1, up(c, -7), up(c, 4))
    G.panic(t0, t1, rate=6)
    balloon_pose(G, t0)
    cam = Cam()
    ck(cam, t0, (6, -18, 57), up(c, -1), lens=24, fstop=11)
    ck(cam, t1, (6, -18, 61), up(c, 5), lens=24, fstop=11)
    cam.handheld(0.6)
    sfx(t0, "whoosh", 0.6)


@S(44, 176, 178, "Everyone cheered: the street cheers, confetti, Eddie in the middle")
def s44(t0, t1):
    street()
    E = eddie_st(t0, t1, "joy", p=EDP, rot=0)
    E.act(t0, "cheer")
    E.jump(t0 + 0.1, 1.2, 0.45)
    crowd_back(t0, t1, "cheer", 14, center=EDP, r0=5, r1=10, seed=12, look=EDP)
    confetti("cf44", (EDP[0], EDP[1] + 2, 9), (8, 5, 3), t0, dur=1.6, n=60)
    cam = Cam()
    cam.push(t0, t1, up(EDP, 3.6), 13.0, 11.0, yaw=8, pitch=8, lens=22, fstop=11, yaw1=-4)
    cam.handheld(1.0)
    sfx(t0, "cheer")
    sfx(t0, "confetti", 0.7)


@S(45, 178, 185, "Even my grandma waved from the roof: grandma on her roof waves the popsicle")
def s45(t0, t1):
    street(bake=False)
    G = gm(t0, t1, "joy", p=ROOF, rot=-10)
    G.pose(t0, armR=(160, 20))
    G.wiggle(t0, t1, "armR", (18, 12), 6, (160, 20))
    G.pose(t0, armL=(150, 30))
    G.wiggle(t0, t1, "armL", (18, 12), 6.5, (150, 30))
    cam = Cam()
    cam.push(t0, t1, up(ROOF, 4.0), 11.0, 8.5, yaw=-14, pitch=-6, lens=24, fstop=6, yaw1=-4)
    cam.handheld(0.8)


@S(46, 185, 188, "Somewhere up there: space, the earth below, a tiny pink balloon drifting")
def s46(t0, t1):
    W.space_world()
    W2.earth(loc=(0, 0, -62), r=52)
    W.sun(3.0, rot=(40, 0, 30))
    G = greg(t0, t1, "sleepy", p=(0, 0, 4), rot=0, puffed=True)
    drift(G, 1.4)
    G.pose(t0, loc=(0, 0, 4))
    G.pose(t1, loc=(0.6, 0.4, 4.6))
    cam = Cam()
    ck(cam, t0, (4, -24, 10), (0, 0, 2), lens=24, fstop=11)
    ck(cam, t1, (3, -20, 9), (0, 0, 3), lens=26, fstop=11)
    cam.handheld(0.5)
    sfx(t0, "wind", 0.3, dur=1.0)


@S(47, 188, None, "Greg is still chewing: close-up in space, balloon Greg chewing, smug")
def s47(t0, t1):
    W.space_world()
    W2.earth(loc=(0, 0, -62), r=52)
    W.sun(3.0, rot=(40, 0, 30))
    p = (0, 0, 4)
    G = greg(t0, t1, "smug", p=p, rot=0, puffed=True)
    drift(G, 1.0)
    G.talk(t0, t1, open_m="o", wide_m="grin", rest="smirk", syll=0.14)
    cam = Cam()
    cam.push(t0, t1, up(p, FH * GSC), 7.5, 6.0, yaw=12, pitch=2, lens=26, fstop=4)
    cam.handheld(0.6)
    sfx(t0 + 0.1, "chomp", 0.4)
