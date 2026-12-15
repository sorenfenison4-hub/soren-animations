"""superpower: "In this town, everyone gets a superpower on their twelfth birthday." Shots keyed to script words."""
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


# ================================================================== HOOK
@S(1, 0, 3, "HOOK: Eddie faces us, smug, thumb back at the giant toppling behind him")
def s01(t0, t1):
    climax_set()
    back = Vector(EP) - Vector(G0); back.z = 0; back.normalize()
    side = Vector((back.y, -back.x, 0))
    p0 = Vector(EP) + back * 6.5 + side * 1.5 + Vector((0, 0, 2.2))
    E = eddie_at(t0, t1, "smug", rot=facing(EP, tuple(p0)))
    E.pose(t0, armR=(150, 35), armL=(10, 8), head=(10, -6, 0))
    E.face(t0 + 0.35, "grin")
    Gi = giant(t0, t1, "terror", untied=True)
    Gi.root.rotation_euler[0] = math.radians(14)
    Gi.root.keyframe_insert("rotation_euler", index=0, frame=F(t0))
    Gi.root.rotation_euler[0] = math.radians(30)
    Gi.root.keyframe_insert("rotation_euler", index=0, frame=F(t1))
    Gi.wiggle(t0, t1, "armL", (30, 15), 6, (130, 60))
    Gi.wiggle(t0 + 0.08, t1, "armR", (30, 15), 6, (130, 60))
    head = Vector(up(EP, 4.6))
    aim0 = head + (Vector((2, -18, 20)) - head) * 0.35
    cam = Cam()
    ck(cam, t0, tuple(p0), tuple(aim0), lens=15, fstop=11)
    ck(cam, t1, tuple(p0 - back * 0.9), tuple(aim0 + Vector((0, 0, 1.0))), lens=17, fstop=11)
    cam.crash(t0, 13, 16, 0.15)
    cam.handheld(1.4)
    sfx(0.0, "whoosh")
    sfx(0.05, "fwip", 0.8)


@S(2, 3, 7, "everyone gets a superpower: heroes and mom zoom past over the town")
def s02(t0, t1):
    town_set()
    M = mom_at(t0, t1, "joy")
    superman(M, t0)
    fly(M, t0, t1, (-9, -14, 27), (7, -16, 29))
    H = hero(1, t0, t1, "#2f6fd0", "#d9302a")
    superman(H, t0)
    fly(H, t0, t1, (-14, -6, 33), (4, -8, 35))
    H2 = hero(2, t0, t1, "#63c06a", "#9b6ad6")
    superman(H2, t0)
    fly(H2, t0, t1, (-16, -20, 23), (-2, -22, 25))
    for ch in (M, H, H2):
        ch.pose(t0, rot=-90)
    cam = Cam()
    ck(cam, t0, (2, -40, 22), (-8, -14, 28), lens=22, fstop=16)
    ck(cam, t1, (4, -38, 24), (6, -14, 30), lens=22, fstop=16)
    cam.handheld(1.0)
    sfx(t0 + 0.1, "whoosh")
    sfx(t0 + 0.4, "jet", 0.5, dur=0.6)


def bday_set():
    town_set()
    bday_banner()


@S(3, 7, 11, "on their twelfth birthday: Eddie in a party hat, banner, confetti")
def s03(t0, t1):
    bday_set()
    E = eddie_at(t0, t1, "joy", p=BE, rot=180, hat=True)
    E.act(t0, "cheer", 1.0)
    E.jump(t0 + 0.1, 0.9, 0.5)
    L = leo_at(t0, t1, "happy", p=BL, rot=190)
    people(t0, t1, "cheer", BDAY_CROWD[:14], yaw=180, seed=2)
    confetti("cf", (0, -36, 9), (8, 4, 2), t0 + 0.05, dur=1.6, n=60)
    cam = Cam()
    cam.push(t0, t1, up(BE, 4.0), 9.0, 7.0, yaw=200, pitch=6, lens=24, yaw1=188)
    cam.handheld(0.8)
    sfx(t0, "confetti")
    sfx(t0 + 0.1, "cheer", 0.4, dur=0.8)


@S(4, 11, 14, "Mine was untying shoelaces: Eddie points down, proud")
def s04(t0, t1):
    bday_set()
    rot = 200
    E = eddie_at(t0, t1, "smug", p=BE, rot=rot, hat=True)
    E.act(t0 + 0.15, "point", 1.0, expr="grin")
    E.pose(t0 + 0.3, armR=(55, 45), head=(-25, 14, 0))
    L = leo_at(t0, t1, "neutral", p=BL, rot=190)
    cam = Cam()
    cam.push(t0, t1, up(BE, 4.0), 6.0, 4.8, yaw=rot - 10, pitch=-6, lens=24)
    cam.handheld(0.8)


@S(5, 14, 15, "shoelaces: insert, Leo's bow pops, laces flop")
def s05(t0, t1):
    bday_set()
    tu = t0 + 0.12
    L = leo_at(t0, t1, "gasp", p=BL, rot=180, untie={"L": tu, "R": tu + 0.08})
    shoe = (BL[0] + 0.5, BL[1] + 0.8, 0.5)
    sparkle("sp5", shoe, tu, 0.6)
    cam = Cam()
    ck(cam, t0, (shoe[0] + 3.0, shoe[1] + 2.4, 1.0), shoe, lens=26, fstop=4)
    ck(cam, t1, (shoe[0] + 2.5, shoe[1] + 2.0, 0.9), shoe, lens=28, fstop=4)
    cam.handheld(0.6)
    sfx(tu, "fwip")
    sfx(tu + 0.08, "fwip", 0.7)


@S(6, 15, 25, "And I just used it to knock down a giant: the giant tips over, low wide")
def s06(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "terror", untied=True)
    Gi.root.rotation_euler[0] = math.radians(6)
    Gi.root.keyframe_insert("rotation_euler", index=0, frame=F(t0))
    Gi.root.rotation_euler[0] = math.radians(48)
    Gi.root.keyframe_insert("rotation_euler", index=0, frame=F(t1))
    set_interp(Gi.root, "rotation_euler", F(t0), "BEZIER", "EASE_IN")
    Gi.wiggle(t0, t1, "armL", (35, 15), 6, (130, 60))
    Gi.wiggle(t0 + 0.08, t1, "armR", (35, 15), 6, (130, 60))
    E = eddie_at(t0, t1, "determined", look=up(G0, 4))
    E.act(t0, "point", 1.0)
    E.pose(t0, armR=(120, -6))
    people(t0, t1, "lookup", CLIMAX_CROWD, look=G0, seed=1)
    cam = Cam()
    ck(cam, t0, (26, -60, 2.5), (2, -18, 14), lens=18, fstop=16)
    ck(cam, t1, (24, -57, 2.0), (1, -24, 11), lens=18, fstop=16)
    cam.handheld(1.2)
    sfx(t0 + 0.3, "rise", 0.6)


@S(7, 25, 26, "CRASH: face first into the fountain, splash")
def s07(t0, t1):
    climax_set(fount=True)
    Gi = giant(t0, t1, "terror", untied=True)
    topple(Gi, t0 - 0.25, t0 + 0.08, 88)
    splash("spl7", FOUNT, t0 + 0.06, n=70, s=1.0, h=18)
    cam = Cam()
    ck(cam, t0, (30, -60, 11), (0, -36, 4), lens=18, fstop=16)
    ck(cam, t1, (32, -62, 12), (0, -36, 5), lens=18, fstop=16)
    cam.handheld(3.0)
    sfx(t0 + 0.06, "crash")
    sfx(t0 + 0.06, "splash")
    sfx(t0 + 0.06, "boom", 0.7)


# ================================================================== SOCIETY
@S(8, 26, 30, "Powers are normal here: heroes cross the sky over the school")
def s08(t0, t1):
    town_set()
    for i, (c, cc, p0, p1) in enumerate((("#2f6fd0", "#d9302a", (-30, 6, 30), (30, -2, 34)),
                                         ("#63c06a", "#9b6ad6", (30, -10, 26), (-30, -6, 28)),
                                         ("#f2c14e", "#2f6fd0", (-24, -22, 36), (36, -26, 40)))):
        H = hero(i, t0, t1, c, cc)
        superman(H, t0)
        H.pose(t0, rot=-90 if p1[0] > p0[0] else 90)
        fly(H, t0, t1, p0, p1)
    L = leo_at(t0, t1, "smug", p=(-6, -30, 0), rot=170, shoe_kind=None)
    car = W.car("car8", (-6, -30, 0), "#d9453a")
    car.location = (-6, -30, 5.8)
    L.pose(t0, armR=(180, 0), armL=(178, 10))
    k = townie(3, t0, t1, "joy")
    k.pose(t0, loc=(6, -33, 0), rot=170)
    k.jump(t0, 6.0, 1.2)
    cam = Cam()
    ck(cam, t0, (10, -58, 6), (0, -20, 18), lens=20, fstop=16)
    ck(cam, t1, (7, -56, 9), (0, -18, 24), lens=20, fstop=16)
    cam.handheld(0.8)
    sfx(t0 + 0.2, "whoosh", 0.7)


@S(9, 30, 37, "My mom flies to the grocery store: mom with bags past the GROCERY sign")
def s09(t0, t1):
    town_set()
    shopfront("groc", -12, -50, 22, 11, "#f7efe0", sign="grocery_sign")
    M = mom_at(t0, t1, "joy")
    grocery_bag("bagL", M.shL, M.coll)
    M.pose(t0, armL=(-15, 12))
    superman(M, t0, 70)
    M.pose(t0, rot=90)
    fly(M, t0, t1, (0, -41, 9.5), (-14, -42, 7.5))
    cam = Cam()
    ck(cam, t0, (2, -24, 6), (-5, -46, 8), lens=22, fstop=11)
    ck(cam, t1, (-4, -24, 6), (-11, -46, 7.5), lens=22, fstop=11)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "whoosh")


@S(10, 37, 42, "The mailman runs so fast: he grins, then streaks off in a dust cloud")
def s10(t0, t1):
    town_set()
    shopfront("hs10", 0, -54, 18, 9, "#6fb3e0")
    p0 = (0.0, -40.0, 0.0)
    M = mailman_at(t0, t1, "grin")
    M.pose(t0, loc=p0, rot=-90)
    M.act(t0, "fists", 0.8)
    tz = t0 + 0.45
    M.pose(tz, loc=p0)
    M.pose(tz + 0.14, loc=(-60, -40, 0))
    M.pose(tz, torso=(0, 25, 0), armL=(-60, 0), armR=(80, 0), legL=(50, 0), legR=(-40, 0))
    dust("d10", p0, tz + 0.02, 1.0, 10)
    box("streak1", (14, 0.1, 0.12), (-10, -40, 4.0), mat("streak", hexc("#ffffff"), 0.5, emit=hexc("#ffffff"), estr=2.0))
    s = D.objects["streak1"]
    set_obj_visible(s, t0, False); set_obj_visible(s, tz + 0.04, True); set_obj_visible(s, tz + 0.3, False)
    cam = Cam()
    ck(cam, t0, (4, -30, 4.0), up(p0, 4), lens=26, fstop=6)
    ck(cam, t1, (2.5, -31, 3.6), up(p0, 3), lens=26, fstop=6)
    cam.handheld(1.0)
    sfx(tz, "whoosh")


@S(11, 42, 49, "your package arrives before you order it: kid with phone, package pops at his feet")
def s11(t0, t1):
    town_set()
    shopfront("hs11", 14, -52, 16, 9, "#9b8fd6")
    kp = (14.0, -50.6, 0.0)
    K = townie(4, t0, t1, "neutral")
    K.pose(t0, loc=kp, rot=180)
    K.act(t0, "phone", 1.0)
    K.pose(t0, head=(0, 22, 0))
    ph = card("phone11", 0.9, 1.6, (0, -0.55, -2.2), img_mat("phone_order", os.path.join(TEX, "phone_order.png"), 0.3, emit=0.8), "-Y",
              parent=K.shR)
    ph.rotation_euler = (math.radians(-90), 0, 0)
    ta = T(44)
    pk = package("pk11", (kp[0] + 0.3, kp[1] + 1.6, 0), rot=(0, 0, 15))
    pk.scale = (0.01,) * 3
    pk.keyframe_insert("scale", frame=F(ta - 0.03))
    pk.scale = (1.15,) * 3
    pk.keyframe_insert("scale", frame=F(ta + 0.06))
    pk.scale = (1, 1, 1)
    pk.keyframe_insert("scale", frame=F(ta + 0.14))
    dust("d11", (kp[0] + 0.3, kp[1] + 1.6, 0), ta, 0.5, 8)
    K.face(ta + 0.15, "confused")
    K.look(ta + 0.2, 0, 30)
    K.face(T(47), "gasp")
    cam = Cam()
    cam.push(t0, t1, up(kp, 2.8), 11.0, 9.0, yaw=180 + 18, pitch=10, lens=26, fstop=6)
    cam.handheld(0.8)
    sfx(ta - 0.05, "whoosh", 0.8)
    sfx(ta + 0.02, "place")


@S(12, 49, 55, "And my grandma has laser eyes: close-up, beams fire")
def s12(t0, t1):
    town_set()
    p = (0.0, -38.0, 0.0)
    G = grandma_at(t0, t1, "smug", p=p, rot=0)
    tl = T(53)
    G.face(tl - 0.1, "angry")
    lasers("lz12", G, tl, t1, 16)
    G.act(tl, "fists", 0.6)
    cam = Cam()
    cam.push(t0, t1, up(p, 4.6), 5.0, 3.6, yaw=28, pitch=2, lens=30, yaw1=18, fstop=4)
    cam.crash(tl, 30, 38, 0.1)
    cam.handheld(1.0)
    sfx(tl, "laser")


@S(13, 55, 60, "so she's banned from bingo: grandma grumpy under the NO LASER EYES sign")
def s13(t0, t1):
    town_set()
    shopfront("bingo", 0, -52, 18, 11, "#e2725b", sign="bingo_sign")
    p = (2.2, -48.6, 0.0)
    G = grandma_at(t0, t1, "angry", p=p, rot=180)
    G.act(t0, "cross", 1.0)
    G.face(t0 + 0.4, "furious")
    G.shake(t0 + 0.5, 3, 14)
    smoke = sphere("sm13", 0.7, (2.2, -47.2, 0.4), mat("smoke_grey", hexc("#888888"), 0.9), (1, 1, 0.6))
    cam = Cam()
    cam.push(t0, t1, (1.2, -49.0, 6.0), 13.0, 10.5, yaw=192, pitch=6, lens=22, fstop=11)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "buzzer", 0.5)


# ================================================================== BIRTHDAY
@S(14, 60, 64, "But on my birthday: Eddie in his party hat, nervous grin")
def s14(t0, t1):
    bday_set()
    E = eddie_at(t0, t1, "grin", p=BE, rot=180, hat=True)
    E.face(t0 + 0.4, "worried")
    E.act(t0 + 0.3, "shrug", 0.5)
    people(t0, t1, "watch", BDAY_CROWD, look=BE, seed=4)
    cam = Cam()
    cam.push(t0, t1, up(BE, 4.6), 4.8, 3.6, yaw=168, pitch=4, lens=30, fstop=4)
    cam.handheld(0.8)


@S(15, 64, 72, "the whole street came to see my power: crane up over the crowd")
def s15(t0, t1):
    bday_set()
    E = eddie_at(t0, t1, "grin", p=BE, rot=180, hat=True)
    L = leo_at(t0, t1, "happy", p=BL, rot=185)
    people(t0, t1, "watch", BDAY_CROWD, look=BE, seed=4)
    cam = Cam()
    ck(cam, t0, (3, -22, 5), up(BE, 3.5), lens=22, fstop=11)
    ck(cam, t1, (5, -18, 17), (0, -36, 1), lens=20, fstop=16)
    cam.handheld(0.8)
    sfx(t0 + 0.2, "chat", 0.4, dur=1.4)


@S(16, 72, 77, "I pointed at Leo's shoes: Eddie points, Leo looks down")
def s16(t0, t1):
    bday_set()
    rot = facing(BE, BL)
    E = eddie_at(t0, t1, "determined", p=BE, rot=rot, hat=True)
    E.act(t0 + 0.1, "point", 1.0)
    E.pose(t0 + 0.3, armR=(55, -6), head=(0, 16, 0))
    L = leo_at(t0, t1, "confused", p=BL, rot=facing(BL, BE) - 30)
    L.look(T(75), 0, 28)
    people(t0, t1, "watch", BDAY_CROWD[:16], look=BE, seed=4)
    cam = Cam()
    cam.push(t0, t1, (1.4, -32.2, 3.6), 9.0, 7.5, yaw=172, pitch=8, lens=24, fstop=6)
    cam.handheld(0.8)


@S(17, 77, 82, "Fwip! His laces came undone: shoe insert, then Leo's face")
def s17(t0, t1):
    bday_set()
    tu = t0 + 0.05
    L = leo_at(t0, t1, "gasp", p=BL, rot=180, untie={"L": tu, "R": tu + 0.07})
    L.look(t0 + 0.4, 0, 30)
    shoe = (BL[0], BL[1] + 0.9, 0.5)
    sparkle("sp17", (shoe[0] + 0.5, shoe[1], 0.6), tu, 0.6)
    sparkle("sp17b", (shoe[0] - 0.5, shoe[1], 0.6), tu + 0.07, 0.6)
    cam = Cam()
    ck(cam, t0, (shoe[0] + 3.2, shoe[1] + 2.4, 1.0), shoe, lens=26, fstop=4)
    ck(cam, t0 + 0.55, (shoe[0] + 3.0, shoe[1] + 3.0, 1.4), shoe, lens=26, fstop=4)
    ck(cam, t1, (BL[0] + 0.6, BL[1] + 7.5, 3.8), up(BL, 2.6), lens=24, fstop=6, ease="EASE_IN_OUT")
    cam.handheld(0.6)
    sfx(tu, "fwip")
    sfx(tu + 0.07, "fwip", 0.7)


@S(18, 82, 89, "That was it. That was my power: awkward shrug, silent crowd")
def s18(t0, t1):
    bday_set()
    E = eddie_at(t0, t1, "grin", p=BE, rot=180, hat=True)
    E.act(t0, "shrug", 1.0)
    E.face(T(85), "worried")
    people(t0, t1, "silent", BDAY_CROWD, look=BE, seed=4)
    L = leo_at(t0, t1, "sus", p=BL, rot=200, untied=True)
    cam = Cam()
    cam.push(t0, t1, up(BE, 4.4), 6.5, 4.2, yaw=176, pitch=3, lens=28, fstop=5)
    cam.handheld(0.5)
    sfx(t0 + 0.15, "crickets", 0.8, dur=1.2)


@S(19, 89, 91, "Everyone laughed")
def s19(t0, t1):
    bday_set()
    E = eddie_at(t0, t1, "worried", p=BE, rot=180, hat=True)
    E.act(t0, "slump", 0.8)
    people(t0, t1, "laugh", BDAY_CROWD, look=BE, seed=5)
    cam = Cam()
    cam.orbit(t0, t1, up(BE, 2.5), 15, 150, 185, pitch=18, lens=20, fstop=11)
    cam.handheld(1.0)
    sfx(t0, "kids_laugh")


@S(20, 91, 97, "Leo got super strength last week: Leo flexes, smug")
def s20(t0, t1):
    bday_set()
    L = leo_at(t0, t1, "smug", p=BL, rot=180, untied=True)
    L.act(t0, "cheer", 1.0, expr="grin")
    L.pose(t0 + 0.4, armL=(90, 80), armR=(90, 80))
    L.pose(t0 + 0.7, armL=(100, 85), armR=(100, 85))
    sparkle("sp20", up(BL, 6.5), t0 + 0.35, 0.8, col="#ffffff")
    cam = Cam()
    cam.push(t0, t1, up(BL, 4.0), 7.0, 5.4, yaw=195, pitch=-6, lens=26, fstop=5)
    cam.handheld(0.8)
    sfx(t0 + 0.3, "sparkle", 0.7)


@S(21, 97, 105, "He can lift a bus with one hand: low angle, bus overhead")
def s21(t0, t1):
    bday_set()
    p = (6.0, -32.0, 0.0)
    L = leo_at(t0, t1, "grin", p=p, rot=180, untied=True)
    b = bus("bus21", (p[0] - 0.4, p[1], 0), rot=(0, 0, 0))
    tl = T(99)
    L.pose(t0, armR=(80, -6))
    L.pose(tl, armR=(80, -6))
    L.pose(tl + 0.35, armR=(178, -4))
    b.keyframe_insert("location", frame=F(tl))
    b.location = (p[0] - 0.4, p[1], 5.8)
    b.keyframe_insert("location", frame=F(tl + 0.35))
    set_interp(b, "location", F(tl), "BEZIER", "EASE_OUT")
    b.location = (p[0] - 0.4, p[1], 6.0)
    b.keyframe_insert("location", frame=F(t1))
    E = eddie_at(t0, t1, "gasp", p=(0.5, -30.0, 0), rot=150, hat=True)
    people(t0, t1, "watch", BDAY_CROWD[:10], look=p, seed=6)
    cam = Cam()
    ck(cam, t0, (p[0] + 3, p[1] + 17, 1.6), (p[0], p[1], 5.0), lens=18, fstop=11)
    ck(cam, t1, (p[0] + 2, p[1] + 15, 1.3), (p[0], p[1], 6.5), lens=18, fstop=11)
    cam.handheld(0.8)
    sfx(tl + 0.2, "rise", 0.6)


@S(22, 105, 109, "Then the ground shook: everyone wobbles, camera shakes")
def s22(t0, t1):
    bday_set()
    E = eddie_at(t0, t1, "scared", p=BE, rot=180, hat=True)
    E.act(t0, "brace", 1.0)
    L = leo_at(t0, t1, "scared", p=BL, rot=190, untied=True)
    L.act(t0, "brace", 1.0)
    people(t0, t1, "wobble", BDAY_CROWD, look=BE, seed=7)
    cam = Cam()
    cam.push(t0, t1, up(BE, 3.6), 10.0, 8.5, yaw=186, pitch=8, lens=22, fstop=8)
    cam.handheld(4.0)
    sfx(t0, "stomp", 0.8)


def giant_walk_set(t0, t1, expr="angry", untie=None, untied=False):
    climax_set()
    Gi = giant(t0, t1, expr, untie=untie, untied=untied)
    return Gi


@S(23, 109, 110, "BOOM: a giant boot slams down")
def s23(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "angry", p=(-2, -4, 0))
    stomp(Gi, t0 + 0.12, "L")
    dust("d23", (1, -8, 0), t0 + 0.12, 2.0, 10)
    people(t0, t1, "scared", CLIMAX_CROWD[:5], look=G0, seed=1)
    cam = Cam()
    ck(cam, t0, (10, -34, 1.6), (1, -10, 6), lens=20, fstop=16)
    ck(cam, t1, (10, -33, 1.4), (1, -10, 5), lens=20, fstop=16)
    cam.handheld(3.0)
    sfx(t0 + 0.12, "boom")
    sfx(t0 + 0.12, "stomp")


@S(24, 110, 111, "BOOM: the other boot, closer, Eddie tiny in front")
def s24(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "angry", p=(0, -8, 0))
    stomp(Gi, t0 + 0.12, "R")
    dust("d24", (-3, -12, 0), t0 + 0.12, 2.0, 10)
    E = eddie_at(t0, t1, "terror", p=(-6, -30, 0), look=(0, -8, 20))
    E.act(t0, "recoil", 1.0)
    cam = Cam()
    ck(cam, t0, (-10, -40, 2.0), (-3, -14, 10), lens=18, fstop=16)
    ck(cam, t1, (-10, -39, 1.8), (-3, -14, 12), lens=18, fstop=16)
    cam.handheld(3.0)
    sfx(t0 + 0.12, "boom")
    sfx(t0 + 0.12, "stomp")


@S(25, 111, 116, "A giant stomped into town: wide, he walks in past the school")
def s25(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "angry", p=(-30, -2, 0), rot=-55)
    Gi.walk(t0, t1, (-30, -2, 0), G0, rate=1.6, swing=26, arm=22, bob=0.4)
    people(t0, t1, "scared", CLIMAX_CROWD, look=G0, seed=1)
    cam = Cam()
    ck(cam, t0, (22, -60, 3), (-14, -8, 14), lens=18, fstop=16)
    ck(cam, t1, (20, -58, 4), (-4, -10, 20), lens=18, fstop=16)
    cam.handheld(1.5)
    sfx(t0 + 0.3, "stomp", 0.8)
    sfx(t0 + 0.9, "stomp", 0.8)


@S(26, 116, 122, "He was taller than the school: side view, tilt up")
def s26(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "angry", rot=0)
    Gi.face(t0 + 0.5, "furious")
    Gi.act(t0 + 0.3, "fists", 0.8)
    cam = Cam()
    ck(cam, t0, (52, -36, 4), (0, 6, 14), lens=18, fstop=16)
    ck(cam, t1, (50, -38, 6), (0, -4, 24), lens=18, fstop=16)
    cam.handheld(0.8)
    sfx(t0 + 0.4, "zombie", 0.5)


# ================================================================== FIGHT
@S(27, 122, 128, "The flying heroes zoomed at him: chase behind three caped heroes")
def s27(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "smug")
    hs = []
    for i, (c, cc, dx) in enumerate((("#2f6fd0", "#d9302a", -5), ("#63c06a", "#9b6ad6", 0), ("#f2c14e", "#2f6fd0", 5))):
        H = hero(i, t0, t1, c, cc)
        superman(H, t0, 75)
        H.pose(t0, rot=180)
        fly(H, t0, t1, (dx, -58, 14 + abs(dx) * 0.4), (dx * 0.6, -30, 19))
        hs.append(H)
    cam = Cam()
    ck(cam, t0, (2, -70, 16), (0, -30, 20), lens=22, fstop=16)
    ck(cam, t1, (2, -46, 19), (0, -12, 22), lens=22, fstop=16)
    cam.handheld(1.2)
    sfx(t0 + 0.1, "whoosh")
    sfx(t0 + 0.3, "jet", 0.5, dur=0.8)


@S(28, 128, 129, "SWAT: the giant's hand sweeps the heroes away")
def s28(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "angry")
    Gi.pose(t0 - 0.2, armR=(90, 70))
    Gi.pose(t0 + 0.1, armR=(95, -40))
    Gi.face(t0 + 0.1, "smug")
    for i, (c, cc, dx) in enumerate((("#2f6fd0", "#d9302a", -4), ("#63c06a", "#9b6ad6", 0), ("#f2c14e", "#2f6fd0", 4))):
        H = hero(i, t0, t1, c, cc)
        superman(H, t0, 75)
        H.pose(t0, rot=180, loc=(dx - 3, -26, 19))
        H.face(t0 + 0.1, "panic")
        H.pose(t0 + 0.12, loc=(dx - 4, -26, 19))
        H.pose(t1, loc=(dx + 9, -30, 23 + i * 1.5))
        spin(H.root, t0 + 0.12, t1, 0, (1.2, 0.8, 1.0), seed=i)
    cam = Cam()
    ck(cam, t0, (-14, -50, 16), (0, -24, 19), lens=22, fstop=16)
    ck(cam, t1, (-13, -49, 16.5), (4, -26, 20), lens=22, fstop=16)
    cam.handheld(2.5)
    sfx(t0 + 0.08, "swat")


@S(29, 129, 136, "He knocked them out of the sky: heroes tumble down, crash")
def s29(t0, t1):
    climax_set()
    for i, (c, cc) in enumerate((("#2f6fd0", "#d9302a"), ("#63c06a", "#9b6ad6"), ("#f2c14e", "#2f6fd0"))):
        H = hero(i, t0, t1, c, cc)
        H.face(t0, "panic")
        H.pose(t0, loc=(30 + i * 5, -30 - i * 6, 26 + i * 2), armL=(160, 60), armR=(160, 60))
        H.pose(t0 + 0.55 + i * 0.12, loc=(26 + i * 4, -36 - i * 5, 0.5))
        set_interp(H.root, "location", F(t0), "BEZIER", "EASE_IN")
        spin(H.root, t0, t0 + 0.55 + i * 0.12, 0, (1.0, 0.8, 1.2), seed=i + 3)
        tl = t0 + 0.55 + i * 0.12
        dust(f"d29{i}", (26 + i * 4, -36 - i * 5, 0), tl, 0.7, 6)
        sfx(tl, "thud", 0.8)
    cam = Cam()
    ck(cam, t0, (10, -58, 3), (30, -36, 14), lens=20, fstop=16)
    ck(cam, t1, (11, -57, 2.5), (30, -38, 4), lens=20, fstop=16)
    cam.handheld(1.2)
    sfx(t0, "whoosh", 0.7)


@S(30, 136, 140, "Grandma fired her lasers: low behind grandma, beams rise to the giant")
def s30(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "smug")
    G = grandma_at(t0, t1, "furious", look=(0, -15, 18))
    G.pose(t0, head=(0, -38, 0))
    G.act(t0, "fists", 0.8)
    tl = t0 + 0.2
    lasers("lz30", G, tl, t1 + 0.1, 4, grow=0.05, r=0.12)
    beam("b30", up(GMP, 4.9), (0, -15.6, 18), tl, t1 + 0.1, 0.22)
    cam = Cam()
    gp = Vector(GMP)
    ck(cam, t0, (gp.x - 6, gp.y - 7, 3.0), (-4, -20, 14), lens=20, fstop=16)
    ck(cam, t1, (gp.x - 5, gp.y - 6, 2.6), (-2, -18, 17), lens=20, fstop=16)
    cam.handheld(1.0)
    sfx(tl, "laser")


@S(31, 140, 144, "They bounced right off: beams hit his chest and ricochet into the sky")
def s31(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "smug")
    Gi.act(t0 + 0.4, "cross", 0.7)
    chest = (0.0, -15.6, 18.0)
    beam("b31a", (GMP[0], GMP[1], 4.7), chest, t0 - 0.1, t1, 0.18)
    tb = t0 + 0.15
    beam("b31b", chest, (34, -50, 52), tb, t1, 0.18)
    beam("b31c", chest, (-30, -48, 56), tb + 0.1, t1, 0.18)
    sparkle("sp31", chest, tb, 1.6, col="#ff8a3a")
    cam = Cam()
    ck(cam, t0, (18, -48, 10), (0, -15, 20), lens=24, fstop=16)
    ck(cam, t1, (16, -46, 11), (0, -15, 22), lens=24, fstop=16)
    cam.handheld(1.0)
    sfx(tb, "boing")
    sfx(tb + 0.1, "laser", 0.5)


@S(32, 144, 148, "Leo threw the bus: Leo hurls it up at the giant")
def s32(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "smug")
    L = leo_at(t0, t1, "furious", look=(0, -14, 18), untied=True)
    L.pose(t0, armR=(178, -4))
    tt = t0 + 0.25
    L.pose(tt - 0.1, armR=(200, -4), torso=(0, -12, 0))
    L.pose(tt + 0.1, armR=(70, -4), torso=(0, 16, 0))
    hand = (LP[0] - 0.4, LP[1], 6.0)
    b = bus("bus32", hand)
    b.keyframe_insert("location", frame=F(tt))
    b.keyframe_insert("rotation_euler", frame=F(tt))
    b.location = (6, -20, 20)
    b.rotation_euler = (math.radians(20), math.radians(-30), math.radians(60))
    b.keyframe_insert("location", frame=F(t1))
    b.keyframe_insert("rotation_euler", frame=F(t1))
    set_interp(b, "location", F(tt), "BEZIER", "EASE_OUT")
    cam = Cam()
    ck(cam, t0, (LP[0] + 6, LP[1] - 10, 2.0), (8, -26, 10), lens=20, fstop=16)
    ck(cam, t1, (LP[0] + 5, LP[1] - 9, 2.0), (4, -20, 16), lens=20, fstop=16)
    cam.handheld(1.2)
    sfx(tt, "whoosh")


@S(33, 148, 152, "The giant caught it: bus in his hand, smug")
def s33(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "smug")
    tc = t0 + 0.15
    Gi.pose(t0, armR=(40, 20))
    Gi.pose(tc, armR=(80, 10))
    bpy.context.scene.frame_set(F(tc + 0.05))
    hand = Gi.shR.matrix_world @ Vector((0, 0, -2.3))
    b = bus("bus33", (hand.x - 4, hand.y - 6, hand.z - 6), rot=(10, -20, 30))
    b.keyframe_insert("location", frame=F(t0))
    b.location = (hand.x + 1.0, hand.y - 1.5, hand.z - 2.0)
    b.keyframe_insert("location", frame=F(tc))
    Gi.face(tc + 0.1, "grin")
    cam = Cam()
    ck(cam, t0, (14, -44, 6), (-2, -16, 20), lens=24, fstop=16)
    ck(cam, t1, (13, -42, 7), (-3, -16, 21), lens=24, fstop=16)
    cam.handheld(1.0)
    sfx(tc, "thud")


@S(34, 152, 156, "and threw it back: the bus flies at us and crashes")
def s34(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "grin")
    Gi.pose(t0, armR=(150, 10))
    Gi.pose(t0 + 0.2, armR=(60, 10), torso=(0, 10, 0))
    b = bus("bus34", (-5, -20, 22))
    tl = t1 - 0.12
    b.keyframe_insert("location", frame=F(t0 + 0.15))
    b.keyframe_insert("rotation_euler", frame=F(t0 + 0.15))
    b.location = (10, -40, 0)
    b.rotation_euler = (math.radians(30), math.radians(50), math.radians(150))
    b.keyframe_insert("location", frame=F(tl))
    b.keyframe_insert("rotation_euler", frame=F(tl))
    set_interp(b, "location", F(t0 + 0.15), "BEZIER", "EASE_IN")
    dust("d34", (10, -40, 0), tl, 2.0, 10)
    people(t0, t1, "scared", CLIMAX_CROWD, look=G0, seed=1)
    cam = Cam()
    ck(cam, t0, (16, -56, 3), (2, -26, 14), lens=20, fstop=16)
    ck(cam, t1, (16, -57, 2.5), (8, -38, 4), lens=20, fstop=16)
    cam.handheld(1.5)
    sfx(t0 + 0.15, "whoosh")
    sfx(tl, "crash")


@S(35, 156, 158, "Everyone ran: the crowd stampedes past the camera")
def s35(t0, t1):
    climax_set()
    obs = people(t0, t1, "scared", [(0, 0, 0)] * 14, yaw=90, seed=3)
    rnd = random.Random(5)
    for k, ob in enumerate(obs):
        y = -30 - rnd.uniform(0, 12)
        x0 = 10 + rnd.uniform(0, 14)
        ob.rotation_euler[2] = math.radians(90)
        run_away(ob, t0, t1, (x0, y, 0), (x0 - 26, y, 0))
    Gi = giant(t0, t1, "angry")
    cam = Cam()
    ck(cam, t0, (6, -56, 3), (6, -30, 6), lens=22, fstop=16)
    ck(cam, t1, (5, -55, 3.5), (2, -30, 8), lens=22, fstop=16)
    cam.handheld(2.0)
    sfx(t0, "crowd", 0.8, dur=1.0)
    sfx(t0, "footsteps", 0.8, dur=0.8)


@S(36, 158, 165, "Then the giant looked right at me: his face tilts down at the lens")
def s36(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "angry")
    Gi.pose(t0, torso=(0, 0, 0), head=(-20, 0, 0))
    Gi.pose(T(161), torso=(20, 14, 0), head=(18, 14, 0))
    Gi.face(T(162), "furious")
    cam = Cam()
    ck(cam, t0, (EP[0] - 1, EP[1], 4.5), (2, -14, 26), lens=30, fstop=16)
    ck(cam, t1, (EP[0] - 1.5, EP[1] + 1.2, 4.5), (2, -14, 27), lens=36, fstop=16)
    cam.handheld(1.0)
    sfx(T(161), "zombie", 0.6)


@S(37, 165, 167, "Run, kid! Leo shouts and runs past, Eddie frozen")
def s37(t0, t1):
    climax_set(False)
    E = eddie_at(t0, t1, "terror", look=up(G0, 20))
    L = leo_at(t0, t1, "shout", p=(EP[0] + 2, EP[1] - 4, 0), untied=True)
    L.run(t0, t1, (EP[0] - 1, EP[1] - 3, 0), (EP[0] + 6, EP[1] - 6, 0))
    L.pose(t0, head=(-50, 0, 0))
    lips(L, t0, t1, "shout")
    cam = Cam()
    cam.push(t0, t1, up(EP, 4.0), 8.0, 6.5, yaw=facing(EP, G0) + 25, pitch=4, lens=24, fstop=6)
    cam.handheld(1.5)


@S(38, 167, 171, "Then I noticed something: Eddie squints")
def s38(t0, t1):
    climax_set()
    rot = facing(EP, G0)
    E = eddie_at(t0, t1, "scared", rot=rot)
    E.face(t0 + 0.4, "sus")
    E.act(t0 + 0.3, "think", 1.0)
    E.look(t0 + 0.5, 0, 18)
    cam = Cam()
    cam.push(t0, t1, up(EP, 4.4), 5.2, 4.2, yaw=rot + 10, pitch=0, lens=28, fstop=4)
    cam.handheld(0.6)
    sfx(t0 + 0.3, "ding", 0.6)


@S(39, 171, 175, "His boots were huge: low angle at the boots")
def s39(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "angry")
    cam = Cam()
    ck(cam, t0, (9, -34, 1.0), (1, -16, 7), lens=18, fstop=16)
    ck(cam, t1, (8, -32, 1.0), (1, -15, 9), lens=18, fstop=16)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "stomp", 0.5)


@S(40, 175, 179, "And they had laces: crash zoom on the giant bow")
def s40(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "angry")
    bowp = (3.0, -15.3, 3.8)
    cam = Cam()
    ck(cam, t0, (10, -32, 6.0), bowp, lens=22, fstop=8)
    ck(cam, t1, (9, -30, 5.6), bowp, lens=24, fstop=8)
    cam.crash(T(178), 30, 42, 0.12)
    cam.handheld(0.8)
    sfx(T(178), "whoosh", 0.6)


@S(41, 179, 182, "Really long laces: pan along the big loops and tails")
def s41(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "angry")
    cam = Cam()
    ck(cam, t0, (-9, -30, 3.5), (-3, -15, 3.5), lens=22, fstop=8)
    ck(cam, t1, (10, -30, 3.5), (3, -15, 3.5), lens=22, fstop=8)
    cam.handheld(0.6)


@S(42, 182, 184, "I pointed: hero low angle, the giant behind")
def s42(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "angry")
    rot = facing(EP, (3, -15, 0))
    E = eddie_at(t0, t1, "determined", rot=rot)
    E.act(t0 + 0.05, "point", 1.0)
    E.pose(t0 + 0.25, armR=(80, -4))
    cam = Cam()
    cam.push(t0, t1, up(EP, 5.5), 6.5, 5.5, yaw=rot + 150, pitch=-4, lens=18, fstop=11, look=(4, -18, 8))
    cam.crash(t0 + 0.1, 16, 20, 0.12)
    cam.handheld(1.0)


@S(43, 184, 185, "Fwip! the left bow pops")
def s43(t0, t1):
    climax_set()
    tu = t0 + 0.08
    Gi = giant(t0, t1, "angry", untie={"L": tu})
    bowp = (3.0, -15.3, 3.8)
    E = eddie_at(t0, t1, "determined", rot=facing(EP, (3, -15, 0)))
    E.pose(t0, armR=(80, -4))
    sparkle("sp43", bowp, tu, 1.4)
    cam = Cam()
    ck(cam, t0, (8, -30, 3.5), bowp, lens=24, fstop=11)
    ck(cam, t1, (7.5, -29, 3.4), bowp, lens=24, fstop=11)
    cam.handheld(1.2)
    sfx(tu, "fwip")


@S(44, 185, 186, "Fwip! the right bow pops")
def s44(t0, t1):
    climax_set()
    tu = t0 + 0.06
    Gi = giant(t0, t1, "angry", untie={"L": -100, "R": tu})
    bowp = (-3.0, -15.3, 3.8)
    sparkle("sp44", bowp, tu, 1.4)
    cam = Cam()
    ck(cam, t0, (-7, -29, 3.5), bowp, lens=24, fstop=11)
    ck(cam, t1, (-6.5, -28.5, 3.4), bowp, lens=24, fstop=11)
    cam.handheld(1.2)
    sfx(tu, "fwip")


@S(45, 186, 195, "He took one step and stepped right on them: side view of the feet")
def s45(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "angry", untied=True)
    ts, tp = T(188), T(191)
    Gi.pose(ts, legR=(0, 0), hipz=0)
    Gi.pose(ts + 0.3, legR=(38, 4), hipz=0.05)
    Gi.pose(tp, legR=(22, 6), hipz=-0.12)
    Gi.pose(T(193), legL=(-6, 0))
    Gi.pose(T(193) + 0.25, legL=(-16, 0), torso=(0, 12, 0))
    Gi.face(T(193), "shock")
    Gi.root.keyframe_insert("rotation_euler", index=0, frame=F(T(193)))
    Gi.root.rotation_euler[0] = math.radians(6)
    Gi.root.keyframe_insert("rotation_euler", index=0, frame=F(t1))
    dust("d45", (0, -23, 0), tp, 1.6, 8)
    cam = Cam()
    ck(cam, t0, (30, -24, 2.5), (0, -20, 4), lens=22, fstop=16)
    ck(cam, t1, (28, -26, 3.0), (0, -20, 6), lens=22, fstop=16)
    cam.handheld(0.8)
    sfx(tp, "stomp")
    sfx(T(193), "rope", 0.7)


@S(46, 195, 196, "TIMBER: the giant tips forward, arms windmilling")
def s46(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "terror", untied=True)
    Gi.root.rotation_euler[0] = math.radians(8)
    Gi.root.keyframe_insert("rotation_euler", index=0, frame=F(t0))
    Gi.root.rotation_euler[0] = math.radians(42)
    Gi.root.keyframe_insert("rotation_euler", index=0, frame=F(t1))
    set_interp(Gi.root, "rotation_euler", F(t0), "BEZIER", "EASE_IN")
    Gi.wiggle(t0, t1, "armL", (40, 15), 7, (130, 60))
    Gi.wiggle(t0 + 0.07, t1, "armR", (40, 15), 7, (130, 60))
    people(t0, t1, "lookup", CLIMAX_CROWD, look=G0, seed=1)
    E = eddie_at(t0, t1, "gasp", look=up(G0, 20))
    cam = Cam()
    ck(cam, t0, (-26, -62, 3), (0, -20, 15), lens=18, fstop=16)
    ck(cam, t1, (-25, -61, 2.5), (0, -24, 12), lens=18, fstop=16)
    cam.handheld(1.4)
    sfx(t0, "whoosh", 0.8)


@S(47, 196, 197, "CRASH: he lands face first in the fountain")
def s47(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "terror", untied=True)
    topple(Gi, t0 - 0.2, t0 + 0.12, 88)
    Gi.root.rotation_euler[0] = math.radians(40)
    splash("spl47", FOUNT, t0 + 0.1, n=80, s=1.1, h=20)
    cam = Cam()
    ck(cam, t0, (-30, -60, 11), (0, -36, 4), lens=18, fstop=16)
    ck(cam, t1, (-32, -62, 12), (0, -36, 5), lens=18, fstop=16)
    cam.handheld(3.5)
    sfx(t0 + 0.1, "crash")
    sfx(t0 + 0.1, "splash")
    sfx(t0 + 0.1, "boom", 0.8)


@S(48, 197, 206, "fell face first into the town fountain: aftermath, dizzy stars, crane over")
def s48(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "dizzy" if False else "sleepy", untied=True)
    lying(Gi, t0, 88)
    Gi.face(t0, eyes="closed", mouth="wavy")
    stars_ring(Gi, t0, t1, z=0.0)
    st = D.objects[Gi.name + "_stars"]
    st.parent = None
    st.location = (0, -42, 8)
    st.scale = (GS * 0.7,) * 3
    Mw = mat("fountain_water", hexc("#4fb3ea"), 0.08, emit=hexc("#3a9be0"), estr=0.25)
    for i in range(6):
        j = sphere(f"jet{i}", 0.5, (math.cos(i) * 5, -42 + math.sin(i) * 5, 2), Mw)
        noise(j, "location", 2, 0.6, 6)
    people(t0, t1, "lookup", CLIMAX_CROWD, look=FOUNT, seed=1)
    cam = Cam()
    ck(cam, t0, (24, -66, 8), (0, -30, 2), lens=20, fstop=16)
    ck(cam, t1, (18, -62, 22), (0, -32, 0), lens=20, fstop=16)
    cam.handheld(0.8)
    sfx(t0 + 0.3, "splat", 0.5)


@S(49, 206, 208, "Everybody cheered: confetti, Eddie in the middle")
def s49(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "sleepy", untied=True)
    lying(Gi, t0, 88)
    Gi.face(t0, eyes="closed", mouth="wavy")
    rot = facing(EP, (EP[0], EP[1] - 10, 0))
    E = eddie_at(t0, t1, "joy", rot=rot)
    E.act(t0, "cheer", 1.0)
    E.jump(t0 + 0.1, 1.2, 0.5)
    pts = ring_pts(EP, 3.5, 7.5, 12, -50, 210, seed=8)
    people(t0, t1, "cheer", pts, look=EP, seed=2)
    confetti("cf49", (EP[0], EP[1], 9), (7, 7, 2), t0, dur=1.6, n=60)
    cam = Cam()
    cam.push(t0, t1, up(EP, 3.5), 11.0, 9.0, yaw=rot, pitch=12, lens=22, fstop=11)
    cam.handheld(1.0)
    sfx(t0, "cheer")
    sfx(t0, "confetti", 0.8)


@S(50, 208, 218, "Even Leo said, Okay, that's actually a pretty good power")
def s50(t0, t1):
    climax_set()
    Gi = giant(t0, t1, "sleepy", untied=True)
    lying(Gi, t0, 88)
    Gi.face(t0, eyes="closed", mouth="wavy")
    mid = ((EP[0] + LP[0]) / 2, (EP[1] + LP[1]) / 2, 0)
    yaw = -40
    E = eddie_at(t0, t1, "smug", rot=yaw + 35)
    L = leo_at(t0, t1, "sus", rot=yaw - 35, untied=True)
    ts = T(211)
    L.act(ts, "shrug", 1.0)
    lips(L, ts, t1)
    L.face(T(215), "grin")
    E.face(T(214), "grin")
    E.act(T(215), "cross", 0.8)
    cam = Cam()
    cam.push(t0, t1, up(mid, 3.8), 12.0, 10.5, yaw=yaw, pitch=4, lens=22, fstop=6)
    cam.handheld(0.6)


@S(51, 218, 221, "The next day: morning, Eddie walks up to school")
def s51(t0, t1):
    town_set()
    p0, p1 = (0, -26, 0), (0, -20, 0)
    E = eddie_at(t0, t1, "happy", p=p0, rot=180, shoe_kind="velcro")
    E.walk(t0, t1, p0, p1, rate=2.0)
    ks = []
    for i, (dx, dy) in enumerate(((-5, -22), (5, -24), (-8, -28))):
        k = townie(30 + i, t0, t1, "smile")
        shoes(k, "velcro", color=["#e8574a", "#3f7fd9", "#63c06a"][i])
        k.walk(t0, t1, (dx, dy, 0), (dx, dy + 6, 0), rate=2.0)
    cam = Cam()
    ck(cam, t0, (6, -38, 3.5), (0, -20, 3.5), lens=24, fstop=11)
    ck(cam, t1, (4, -34, 3.2), (0, -16, 3.5), lens=24, fstop=11)
    cam.handheld(0.6)
    sfx(t0, "footsteps", 0.6, dur=0.6)


@S(52, 221, 224, "the whole town switched: dolly along a row of velcro shoes")
def s52(t0, t1):
    town_set()
    row = []
    for i in range(7):
        p = (-9 + i * 3.0, -30, 0)
        k = townie(40 + i, t0, t1, "neutral")
        k.pose(t0, loc=p, rot=0)
        shoes(k, "velcro", color=["#e8574a", "#3f7fd9", "#63c06a", "#f2c14e", "#9b6ad6", "#ff9a3c", "#222222"][i])
        row.append(k)
    cam = Cam()
    ck(cam, t0, (-8, -35.0, 2.6), (-6, -30.4, 0.2), lens=26, fstop=6)
    ck(cam, t1, (6, -35.0, 2.6), (8, -30.4, 0.2), lens=26, fstop=6)
    cam.handheld(0.5)
    sfx(t0 + 0.2, "rip" if False else "paper", 0.6)


@S(53, 224, None, "to velcro: Eddie's deadpan face, velcro everywhere")
def s53(t0, t1):
    town_set()
    p = (0, -30, 0)
    E = eddie_at(t0, t1, "bored", p=p, rot=0, shoe_kind="velcro")
    E.look(t0 + 0.1, 0, 14)
    E.face(t0 + 0.25, eyes="half", mouth="frown")
    L = leo_at(t0, t1, "grin", p=(3.0, -30.5, 0), rot=-15, shoe_kind="velcro")
    cam = Cam()
    cam.push(t0, t1, up(p, 4.5), 4.6, 3.6, yaw=-8, pitch=2, lens=30, fstop=4)
    cam.handheld(0.5)
    sfx(t0 + 0.05, "rimshot", 0.7)
