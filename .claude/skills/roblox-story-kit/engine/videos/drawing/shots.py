"""drawing: "In this town, whatever you draw comes to life."
Shots keyed to script words. Everything that was DRAWN gets a black crayon outline (sketch: an inverted hull) and a scribble
material (crayon), so it reads as a drawing next to the normal world."""
from shotkit import *
from rbx import story
from rbx.story import *
import math, os, random
from mathutils import Vector
from rbx.sets import set_obj_visible, checker_mat, planks
from rbx.core import noise, _obj
from rbx.story import _live

V = Video(__file__)
story.bind(V)
TEX = os.path.join(rbx.ASSETS, "tex")
T = w

# ------------------------------------------------------------------ layout (W.town: school y 12..26, open street x -40..40, y -55..10)
R0 = (0.0, -8.0, 0.0)            # the robot stands here, facing -Y (the street)
RS = 3.2                         # robot scale: head top at z 29, paper to 36 ("forty feet")
BIN = (17.0, -25.0, 0.0)         # giant trash can
EP = (4.0, -36.0, 0.0)           # Eddie in the street
ST = (0.0, -34.0, 0.0)
TABLE = (1.0, -1.0)
NUMFONT = next((p for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",) if os.path.exists(p)), None)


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


# ------------------------------------------------------------------ the drawn look
def crayon(name, col, scale=1.5, light_k=0.2):
    """Scribbled crayon fill: diagonal wobbly strokes over a lighter base."""
    if name in core._MATS:
        return core._MATS[name]
    c = hexc(col)
    m = mat(name, c, 0.85, spec=0.15)
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tc = nt.nodes.new("ShaderNodeTexCoord"); wv = nt.nodes.new("ShaderNodeTexWave")
    wv.bands_direction = "DIAGONAL"
    wv.inputs["Scale"].default_value = scale * 1.7; wv.inputs["Distortion"].default_value = 1.6
    wv.inputs["Detail"].default_value = 3; wv.inputs["Detail Scale"].default_value = 1.5
    nt.links.new(tc.outputs["Object"], wv.inputs[0])
    cr = nt.nodes.new("ShaderNodeValToRGB")
    cr.color_ramp.elements[0].position = 0.12
    cr.color_ramp.elements[0].color = (*[x + (1 - x) * light_k for x in c], 1)
    cr.color_ramp.elements[1].position = 0.32; cr.color_ramp.elements[1].color = (*c, 1)
    nt.links.new(wv.outputs["Fac"], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs["Base Color"])
    return m


def ink():
    m = mat("ink_line", (0.004, 0.004, 0.006), 1.0, spec=0.0)
    m.use_backface_culling = True
    try:
        m.use_backface_culling_shadow = True
    except AttributeError:
        pass
    return m


def sketch(obs, th=0.05):
    """Black drawn outline: a flipped hull that only shows behind the silhouette."""
    M = ink()
    for ob in obs:
        if ob.type != "MESH" or len(ob.data.polygons) < 3 or ob.modifiers.get("Ink"):
            continue
        if not ob.data.materials:
            continue
        ob.data.materials.append(M)
        md = ob.modifiers.new("Ink", "SOLIDIFY")
        md.thickness = th; md.offset = 1.0; md.use_flip_normals = True; md.use_rim = False
        md.material_offset = len(ob.data.materials) - 1


def pre(name):
    return [o for o in D.objects if o.name.startswith(name)]


def sheet(name, tex, w_=1.9, loc=(0, 0, 0), parent=None, coll=None, rot=(90, 0, 0)):
    return plane(name, w_, w_ * 11 / 9, loc, img_mat("pg_" + tex, os.path.join(TEX, tex + ".png"), 0.7, emit=0.12), rot, parent, coll)


def half_sheet(name, tex, side, w_=1.9, loc=(0, 0, 0), parent=None, rot=(90, 0, 0)):
    """Torn half (side -1 = left) with a jagged edge."""
    h = w_ * 11 / 9
    n = 11
    rnd = random.Random(7)
    jag = [((rnd.uniform(0.02, 0.07) * (1 if k % 2 else -1)) * w_, -h / 2 + h * k / (n - 1)) for k in range(n)]
    verts, faces = [], []
    for x, z in jag:
        verts += [(side * w_ / 2, z, 0), (x, z, 0)]
    for k in range(n - 1):
        faces.append((2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2))
    me = D.meshes.new(name)
    me.from_pydata(verts, [], faces)
    uv = me.uv_layers.new()
    for lp in me.loops:
        x, y, _ = verts[lp.vertex_index]
        uv.data[lp.index].uv = (x / w_ + 0.5, y / h + 0.5)
    me.materials.append(img_mat("pg_" + tex, os.path.join(TEX, tex + ".png"), 0.7, emit=0.12))
    return _obj(name, me, None, loc, rot, parent)


def held(ch, tex, w_=1.9, z=0.42, y=-1.75):
    """Both arms forward, the drawing in front of the chest (face stays free)."""
    w_ *= 0.92
    ch.pose(V.w(0), armL=(52, -10), armR=(52, -10))
    return sheet(ch.name + "_sheet", tex, w_, (0, y, z), ch.hip, ch.coll, rot=(80, 0, 0))


def gone(o, t):
    s = tuple(o.scale)
    o.keyframe_insert("scale", frame=F(t - 0.04))
    o.scale = (0.001,) * 3
    o.keyframe_insert("scale", frame=F(t))
    o.scale = s


def scraps(name, loc, t, n=16, s=1.0, fall=3.0, dur=0.9):
    rnd = random.Random(sum(map(ord, name)))
    M = mat("scrap", hexc("#fbf9f0"), 0.8, emit=(0.9, 0.9, 0.85), estr=0.25)
    for i in range(n):
        o = plane(f"{name}{i}", 0.34 * s, 0.26 * s, tuple(loc), M, rot=(rnd.uniform(0, 180), rnd.uniform(0, 180), 0))
        d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 0.2), rnd.uniform(-0.1, 1.0)))
        for tt, p, k in ((t - 0.03, Vector(loc), 0.01), (t + 0.1, Vector(loc) + d * 1.3 * s, 1.0),
                         (t + dur, Vector(loc) + d * 2.6 * s - Vector((0, 0, fall * s)), 0.8)):
            o.location = tuple(p); o.scale = (k,) * 3
            o.keyframe_insert("location", frame=F(tt)); o.keyframe_insert("scale", frame=F(tt))
        noise(o, "rotation_euler", 0, 3, 5); noise(o, "rotation_euler", 1, 3, 6)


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


# ------------------------------------------------------------------ Potato, the worst dog ever drawn (faces -Y, root at the feet)
class Potato:
    LEGS = [(-0.95, -0.1), (-0.48, 0.35), (0.0, -0.3), (0.5, 0.3), (0.98, -0.05)]

    def __init__(self, t0, loc=(0, 0, 0), rot=0.0, s=1.0, wag=True, name="Pot"):
        n = name
        self.name = n
        self.s = s
        self.root = empty(n + "_root", loc, rot=(0, 0, rot)); self.root.scale = (s,) * 3
        self.body = B = empty(n + "_body", (0, 0, 1.75), parent=self.root)
        M = crayon("potato_skin", "#b5803e", 1.9, 0.16)
        Mk = mat("pot_ink", hexc("#101014"), 0.6)
        Mw = mat("pot_white", hexc("#ffffff"), 0.35)
        lumps = [(0, 0, 0, 1.0, (1.32, 0.92, 0.95)), (-0.75, 0.05, 0.22, 0.62, (1, 1, 1)), (0.85, 0.1, -0.2, 0.6, (1, 1, 1)),
                 (0.4, 0.1, 0.5, 0.55, (1, 1, 0.9))]
        out = [sphere(f"{n}_l{i}", r, (x, y, z), M, sc, parent=B, seg=28) for i, (x, y, z, r, sc) in enumerate(lumps)]
        sketch(out, 0.055)
        for i, (x, z) in enumerate(((-1.05, -0.12), (0.72, -0.35), (0.95, 0.3), (-0.55, -0.6))):
            y = -0.93 * math.sqrt(max(0.05, 1 - (x / 1.34) ** 2 - (z / 0.97) ** 2))
            sphere(f"{n}_sp{i}", 0.07, (x, y, z), mat("pot_spot", hexc("#6e4318"), 0.8), (1, 0.4, 0.7), parent=B, seg=8)
        self.eyes, self.pup = [], []
        for i, (x, z, r) in enumerate(((-0.45, 0.36, 0.38), (0.36, 0.48, 0.23))):
            e = empty(f"{n}_ey{i}", (x, -0.78 if i == 0 else -0.8, z), parent=B)
            sketch([sphere(f"{n}_ew{i}", r, (0, 0, 0), Mw, (1, 0.55, 1), parent=e, seg=20)], 0.045)
            p = sphere(f"{n}_pu{i}", r * 0.42, (0.05 if i == 0 else -0.05, -r * 0.5, -0.05), Mk, (1, 0.5, 1), parent=e, seg=12)
            noise(p, "location", 0, 0.12 * r / 0.38, 7, phase=i * 31); noise(p, "location", 2, 0.12 * r / 0.38, 9, phase=i * 17)
            self.eyes.append(e); self.pup.append(p)
        self.m = empty(n + "_mouth", (0.02, -0.84, -0.22), parent=B)
        sphere(n + "_mo", 0.5, (0, 0, 0), mat("pot_mouth", hexc("#3a0a10"), 0.6), (1.05, 0.3, 0.75), parent=self.m, seg=20)
        sphere(n + "_to", 0.3, (0.08, -0.08, -0.2), mat("pot_tongue", hexc("#ff7a92"), 0.45), (0.9, 0.45, 0.7), parent=self.m, seg=14)
        box(n + "_tooth", (0.17, 0.1, 0.2), (-0.2, -0.13, 0.24), Mw, 0.03, parent=self.m)
        box(n + "_tooth2", (0.13, 0.1, 0.15), (0.24, -0.11, 0.24), Mw, 0.03, parent=self.m)
        self.mouth(t0, 0.55)
        for i, (x, z, r, h, a) in enumerate(((-0.95, 0.98, 0.24, 0.75, -28), (0.85, 1.02, 0.34, 0.5, 35))):
            sketch([cyl(f"{n}_ear{i}", r, h, (x, 0.05, z), M, 14, r2=0.03, rot=(0, a, 0), parent=B)], 0.05)
        self.tail = empty(n + "_tail", (1.25, 0.2, 0.1), parent=B)
        for i, (x, z, a) in enumerate(((0.2, 0.17, 48), (0.27, 0.47, -35), (0.32, 0.78, 48))):
            cyl(f"{n}_t{i}", 0.06, 0.46, (x, 0, z), Mk, 8, rot=(0, a, 0), parent=self.tail)
        if wag:
            noise(self.tail, "rotation_euler", 1, 1.2, 3)
        self.legs = []
        for i, (x, y) in enumerate(self.LEGS):
            p = empty(f"{n}_lg{i}", (x, y, 1.15), parent=self.root)
            cyl(f"{n}_lc{i}", 0.075, 1.15, (0, 0, -0.55), Mk, 8, parent=p)
            sphere(f"{n}_ft{i}", 0.17, (0, -0.1, -1.05), Mk, (1, 1.5, 0.55), parent=p, seg=10)
            self.legs.append(p)
        noise(self.body, "location", 2, 0.05, 14)

    def mouth(self, t, a):
        self.m.scale = (1, 1, max(a, 0.08)); self.m.keyframe_insert("scale", frame=F(t))

    def chomp(self, t, n=1, gap=0.2):
        for k in range(n):
            self.mouth(t + k * gap - 0.13, 1.7); self.mouth(t + k * gap, 0.1); self.mouth(t + k * gap + 0.08, 0.35)

    def big_eyes(self, t, k=1.4):
        for e in self.eyes:
            e.keyframe_insert("scale", frame=F(t)); e.scale = (k * 1.15,) * 3; e.keyframe_insert("scale", frame=F(t + 0.1))
            e.scale = (k,) * 3; e.keyframe_insert("scale", frame=F(t + 0.2))

    def scurry(self, t0, t1, rate=6.0, amp=45):
        t, k = t0, 0
        while t <= t1 + 0.1:
            for i, p in enumerate(self.legs):
                krot(p, t, rx=amp * (1 if (k + i) % 2 else -1))
            krot(self.body, t, ry=6 * (1 if k % 2 else -1))
            t += 0.5 / rate; k += 1

    def go(self, t, loc=None, rot=None):
        if loc is not None:
            self.root.location = loc; self.root.keyframe_insert("location", frame=F(t)); set_interp(self.root, "location", F(t), "LINEAR")
        if rot is not None:
            krot(self.root, t, rz=rot)
        return self

    def hop(self, t, h=0.8, dur=0.3):
        p = Vector(self.root.location)
        for u, z in ((0, 0), (0.5, h), (1, 0)):
            self.root.location = tuple(p + Vector((0, 0, z))); self.root.keyframe_insert("location", frame=F(t + dur * u))

    def drool(self, t0, t1):
        M = mat("drool", hexc("#8fdcff"), 0.1, emit=hexc("#8fdcff"), estr=0.3)
        for i, x in enumerate((-0.3, 0.35)):
            o = sphere(f"{self.name}_dr{i}", 0.13, (x, -0.98, -0.5), M, (0.8, 0.8, 1), parent=self.body, seg=10)
            o.scale = (0.4, 0.4, 0.4); o.keyframe_insert("scale", frame=F(t0)); o.keyframe_insert("location", frame=F(t0))
            o.scale = (0.8, 0.8, 4.0); o.location[2] = -0.95
            o.keyframe_insert("scale", frame=F(t1)); o.keyframe_insert("location", frame=F(t1))


# ------------------------------------------------------------------ Perfect Pete's cleaning robot (local height 9.1, faces -Y)
class Robot:
    def __init__(self, t0, loc=R0, rot=0.0, s=RS, paper=True):
        self.root = r = empty("Rob_root", loc, rot=(0, 0, rot)); r.scale = (s,) * 3
        self.s = s
        Mr = mat("rob_red", hexc("#e8432a"), 0.35, coat=0.3); Mw = mat("rob_white", hexc("#eef0f2"), 0.35, coat=0.3)
        Mg = mat("rob_grey", hexc("#5b626c"), 0.4, metal=0.4); Mk = mat("rob_black", hexc("#14161c"), 0.25)
        self.hip = H = empty("Rob_hip", (0, 0, 3.1), parent=r)
        self.eye_m = mat("rob_eye", hexc("#48e0ff"), 0.3, emit=hexc("#30d8ff"), estr=3.0)
        box("Rob_body", (4.2, 2.6, 3.4), (0, 0, 1.8), Mr, 0.3, parent=H)
        box("Rob_panel", (2.0, 0.2, 1.6), (0, -1.32, 1.9), Mw, 0.12, parent=H)
        for k in range(3):
            sphere(f"Rob_btn{k}", 0.17, (-0.55 + k * 0.55, -1.45, 2.3), mat(f"rob_b{k}", hexc(("#ffd23a", "#4fd06a", "#48a0ff")[k]), 0.3), parent=H, seg=12)
        box("Rob_slot", (1.3, 0.06, 0.16), (0, -1.45, 1.6), Mk, 0.02, parent=H)
        cyl("Rob_neck", 0.5, 0.7, (0, 0, 3.7), Mg, 20, parent=H)
        self.neck = N = empty("Rob_npiv", (0, 0, 3.95), parent=H)
        box("Rob_head", (3.2, 2.3, 2.0), (0, 0, 1.05), Mw, 0.35, parent=N)
        box("Rob_screen", (2.5, 0.2, 1.15), (0, -1.14, 1.1), Mk, 0.2, parent=N)
        for sx in (-1, 1):
            cyl(f"Rob_nut{sx}", 0.4, 0.3, (sx * 1.7, 0, 1.05), Mr, 20, rot=(0, 90, 0), parent=N)
        self.eyes = [box(f"RobEye{sx}", (0.5, 0.1, 0.6), (sx * 0.58, -1.27, 1.12), self.eye_m, 0.12, parent=N) for sx in (-1, 1)]
        self.sh, self.hp = {}, {}
        for side, sx in (("L", 1), ("R", -1)):
            p = self.sh[side] = empty(f"Rob_sh{side}", (sx * 2.65, 0, 2.95), parent=H)
            sphere(f"Rob_ball{side}", 0.62, (0, 0, 0), Mr, parent=p, seg=20)
            cyl(f"Rob_arm{side}", 0.4, 2.6, (0, 0, -1.6), Mw, 20, bev=0.08, parent=p)
            sphere(f"Rob_wr{side}", 0.5, (0, 0, -3.0), Mr, parent=p, seg=18)
            for k in (-1, 1):
                box(f"Rob_cl{side}{k}a", (0.3, 0.6, 0.95), (k * 0.62, 0, -3.5), Mg, 0.08, rot=(0, -k * 28, 0), parent=p)
                box(f"Rob_cl{side}{k}b", (0.3, 0.6, 0.95), (k * 0.62, 0, -4.2), Mg, 0.08, rot=(0, k * 28, 0), parent=p)
            q = self.hp[side] = empty(f"Rob_hp{side}", (sx * 1.1, 0, 0), parent=H)
            box(f"Rob_leg{side}", (1.2, 1.3, 2.4), (0, 0, -1.2), Mw, 0.15, parent=q)
            box(f"Rob_foot{side}", (1.7, 2.3, 0.8), (0, -0.3, -2.7), Mr, 0.2, parent=q)
        sketch(pre("Rob_"), 0.05)
        self.paper = None
        if paper:
            self.put_paper()
        self.eye(t0, 1.0)
        for ax in (0, 1):
            noise(N, "rotation_euler", ax, 0.03, 20)

    def put_paper(self):
        self.pp = empty("RobP_piv", (0, -0.2, 2.05), parent=self.neck)
        box("RobP_tape", (0.9, 0.5, 0.2), (0, 0, 0.05), mat("tape", hexc("#ffe06a"), 0.4), 0.03, parent=self.pp)
        self.paper = sheet("RobP_sheet", "draw_robot", 2.1, (0, -0.05, 1.35), self.pp)
        noise(self.pp, "rotation_euler", 0, 0.12, 9)
        return self.pp

    def arm(self, t, side, fwd, out=6.0):
        sx = 1 if side == "L" else -1
        krot(self.sh[side], t, rx=-fwd, ry=-out * sx)

    def leg(self, t, side, a):
        krot(self.hp[side], t, rx=-a)

    def head(self, t, yaw=0.0, pitch=0.0):
        krot(self.neck, t, rx=pitch, rz=yaw)

    def lean(self, t, a):
        krot(self.hip, t, rx=a)

    def eye(self, t, z, x=1.0):
        for e in self.eyes:
            e.scale = (x, 1, z); e.keyframe_insert("scale", frame=F(t))

    def blink(self, t):
        self.eye(t, 1.0); self.eye(t + 0.07, 0.08); self.eye(t + 0.16, 1.0)

    def hand(self, t, side):
        bpy.context.scene.frame_set(F(t))
        return self.sh[side].matrix_world @ Vector((0, 0, -4.0))

    def stomp(self, t, side="L"):
        self.leg(t - 0.35, side, 0); self.leg(t - 0.15, side, 30); self.leg(t, side, 0)
        sfx(t, "stomp", 0.9)


def drag(o, R, side, t0, t1, off=(0, 0, 0), step=0.07):
    """Keep o in the robot's claw from t0 to t1 (world-space samples)."""
    t = t0
    while t <= t1 + 1e-6:
        o.location = tuple(R.hand(t, side) + Vector(off)); o.keyframe_insert("location", frame=F(t)); set_interp(o, "location", F(t), "LINEAR")
        t += step


# ------------------------------------------------------------------ props
def trash(loc=BIN, s=1.0):
    r = empty("bin_root", loc); r.scale = (s,) * 3
    Mb = mat("bin_grey", hexc("#3f8f5a"), 0.4)
    cyl("bin_b", 5.4, 9.0, (0, 0, 4.5), Mb, 40, r2=6.4, parent=r)
    cyl("bin_in", 5.9, 0.1, (0, 0, 9.02), mat("bin_dark", hexc("#101412"), 0.9), 40, parent=r)
    o = torus("bin_rim", 6.4, 0.35, (0, 0, 9.0), mat("bin_rimm", hexc("#2f6f44"), 0.4), parent=r, rot=(90, 0, 0), seg=40)
    card("bin_sign", 6.5, 2.7, (0, -6.35, 5.2), img_mat("trash_sign", os.path.join(TEX, "trash_sign.png"), 0.5), "-Y", parent=r)
    return r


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


def bed(name, loc=(0, 0, 0), s=1.0):
    r = empty(name, loc); r.scale = (s,) * 3
    box(name + "_f", (3.4, 5.6, 0.8), (0, 0, 0.7), mat("bed_wood", hexc("#8a5634"), 0.6), 0.08, parent=r)
    box(name + "_m", (3.2, 5.2, 0.8), (0, 0, 1.4), mat("bed_white", hexc("#f4f4f0"), 0.7), 0.25, parent=r)
    box(name + "_q", (3.35, 3.4, 0.9), (0, -1.0, 1.45), mat("bed_blue", hexc("#3f6fd0"), 0.7), 0.25, parent=r)
    box(name + "_p", (2.4, 1.1, 0.6), (0, 2.0, 2.0), mat("bed_white", hexc("#f4f4f0"), 0.7), 0.25, parent=r)
    box(name + "_h", (3.6, 0.3, 2.8), (0, 2.85, 1.6), mat("bed_wood", hexc("#8a5634"), 0.6), 0.1, parent=r)
    return r


def bike(name, loc=(0, 0, 0), rot=0.0):
    """Drawn bike in the XZ plane, front = -X."""
    r = empty(name, loc, rot=(0, 0, rot))
    Mr = crayon("bike_red", "#e0303a", 2.5); Mk = mat("pot_ink", hexc("#101014"), 0.6)
    for x in (-1.7, 1.7):
        torus(f"{name}_wh{x}", 1.05, 0.11, (x, 0, 1.15), Mk, parent=r, seg=28)
        for a in range(4):
            cyl(f"{name}_sk{x}{a}", 0.025, 2.0, (x, 0, 1.15), mat("spoke", hexc("#9aa0aa"), 0.4), 6, rot=(0, a * 45, 0), parent=r)
    def tube(i, a, b, rr=0.1, m=None):
        a, b = Vector((a[0], 0, a[1])), Vector((b[0], 0, b[1])); d = b - a
        cyl(f"{name}_tb{i}", rr, d.length, tuple((a + b) / 2), m or Mr, 10, rot=(0, math.degrees(math.atan2(d.x, d.z)), 0), parent=r)
    for i, (a, b) in enumerate((((1.7, 1.15), (0.7, 2.4)), ((0.7, 2.4), (-1.2, 2.4)), ((-1.2, 2.4), (0.3, 1.1)), ((0.3, 1.1), (1.7, 1.15)),
                                ((0.3, 1.1), (0.8, 2.75)), ((-1.7, 1.15), (-1.1, 3.1)))):
        tube(i, a, b)
    box(name + "_seat", (0.8, 0.4, 0.16), (0.85, 0, 2.8), Mk, 0.06, parent=r)
    cyl(name + "_bar", 0.07, 1.6, (-1.1, 0, 3.1), Mk, 8, rot=(90, 0, 0), parent=r)
    return r


def cannon(name, loc, rot=0.0, pitch=35.0, s=1.0):
    """Drawn cannon, barrel toward local +Y."""
    r = empty(name, loc, rot=(0, 0, rot)); r.scale = (s,) * 3
    M = crayon("cannon_blue", "#3a5fc0", 1.6); Mk = mat("pot_ink", hexc("#101014"), 0.6)
    p = empty(name + "_piv", (0, 0, 1.7), parent=r, rot=(pitch, 0, 0))
    a = cyl(name + "_brl", 0.95, 4.2, (0, 1.0, 0), M, 28, r2=0.75, rot=(-90, 0, 0), parent=p)
    b = torus(name + "_lip", 0.8, 0.17, (0, 3.1, 0), M, parent=p, seg=28)
    c = sphere(name + "_butt", 0.95, (0, -1.1, 0), M, parent=p, seg=20)
    cyl(name + "_hole", 0.62, 0.1, (0, 3.1, 0), Mk, 24, rot=(90, 0, 0), parent=p)
    ws = [cyl(f"{name}_w{sx}", 1.2, 0.35, (sx * 1.25, 0, 1.2), crayon("cannon_wood", "#a8682c", 1.8), 24, rot=(0, 90, 0), parent=r) for sx in (-1, 1)]
    sketch([a, b, c] + ws, 0.06)
    return r, p


def pizza(name, loc=(0, 0, 0), s=1.0, rot=(0, 0, 0), parent=None):
    """Lies in XY, top = +Z."""
    r = empty(name, loc, rot=rot, parent=parent); r.scale = (s,) * 3
    a = cyl(name + "_cr", 1.5, 0.22, (0, 0, 0), crayon("piz_crust", "#d89a48", 2.0), 36, bev=0.08, parent=r)
    b = cyl(name + "_ch", 1.28, 0.1, (0, 0, 0.12), crayon("piz_cheese", "#ffc93a", 2.0), 36, parent=r)
    sketch([a], 0.045)
    for i, (x, y) in enumerate(((0.1, 0.1), (0.75, 0.3), (-0.6, 0.55), (-0.65, -0.4), (0.25, -0.75), (0.15, 0.9), (0.85, -0.4))):
        cyl(f"{name}_pp{i}", 0.2, 0.06, (x, y, 0.19), mat("pepperoni", hexc("#c8301e"), 0.6), 16, parent=r)
    return r


def chicken(name, loc):
    r = empty(name, loc)
    M = crayon("roast", "#c06a22", 2.2)
    out = [cyl(name + "_pl", 1.7, 0.14, (0, 0, 0.07), crayon("plate_blue", "#5aa0e0", 2.0), 36, parent=r),
           sphere(name + "_b", 1.0, (0, 0, 0.8), M, (1.2, 0.95, 0.75), parent=r)]
    for sx in (-1, 1):
        out.append(sphere(f"{name}_d{sx}", 0.42, (sx * 1.0, -0.45, 0.85), M, (1.4, 0.9, 0.9), parent=r, rot=(0, -sx * 30, 0)))
        out.append(cyl(f"{name}_bn{sx}", 0.1, 0.6, (sx * 1.6, -0.5, 1.2), mat("bone", hexc("#fbf6ea"), 0.5), 10, rot=(0, sx * 55, 0), parent=r))
        out.append(sphere(f"{name}_bk{sx}", 0.17, (sx * 1.85, -0.5, 1.38), mat("bone", hexc("#fbf6ea"), 0.5), parent=r, seg=12))
    sketch(out, 0.045)
    return r


def bad_car(name, loc, rot=0.0):
    """Eddie's drawing of a car: crooked box, square wheels."""
    r = empty(name, loc, rot=(0, 0, rot))
    M = crayon("badcar", "#46b04a", 1.2)
    b = empty(name + "_piv", (0, 0, 1.6), parent=r)
    out = [box(name + "_b", (5.4, 2.6, 1.7), (0, 0, 0.4), M, 0.12, rot=(0, 6, 0), parent=b),
           box(name + "_t", (2.4, 2.3, 1.4), (0.5, 0, 1.8), M, 0.12, rot=(0, -9, 0), parent=b)]
    ws = []
    for i, (x, sz, a) in enumerate(((-1.8, 1.5, 12), (0.4, 0.9, 40), (1.9, 1.25, -20))):
        ws.append(box(f"{name}_w{i}", (sz, 3.0, sz), (x, 0, 0.75), mat("pot_ink2", hexc("#23242c"), 0.6), 0.05, rot=(0, a, 0), parent=r))
    sketch(out, 0.06)
    return r, b, ws


# ------------------------------------------------------------------ sets + cast
def street(sunrot=(50, 0, 25)):
    town_scene()
    W.sun(4.2, rot=sunrot)


def klass(t0, t1, kids=8, board="chalk_draw.png", skip=()):
    return class_scene(t0, t1, kids=kids, board=board, skip=skip)


def ed(t0, t1, expr="neutral", p=EP, rot=0.0, look=None):
    E = eddie(t0, t1, expr)
    E.pose(t0, loc=p, rot=facing(p, look) if look else rot)
    return E


def leo2(t0, t1, expr="neutral", p=(-3, -36, 0), rot=0.0, look=None):
    L = leo(t0, t1, expr)
    L.pose(t0, loc=p, rot=facing(p, look) if look else rot)
    return L


def mom(t0, t1, expr="joy", p=(5.5, 5.0, 0), rot=0.0):
    M = chars.Char("Mom", skin="#f1dfc6", shirt="#e8579a", pants="#3a3a6a", hair="bob", hair_color="#7c4426", face="girl")
    _live(M, t0, t1, expr)
    M.pose(t0, loc=p, rot=rot)
    return M


def granny(t0, t1, expr="joy", p=ST, rot=0.0):
    G = grandma(t0, t1, expr)
    G.pose(t0, loc=p, rot=rot)
    return G


def pete(t0, t1, expr="smug", p=ST, rot=0.0):
    P = chars.Char("Pete", skin="#f5d6b8", shirt="#f6f6f6", pants="#23315a", hair="slick", hair_color="#e8c25a", face="kid", sleeves="long",
                   extras=("collar:#2f6fd0",))
    _live(P, t0, t1, expr)
    P.pose(t0, loc=p, rot=rot)
    Mb = mat("beret", hexc("#c02a3a"), 0.7)
    sphere("Pete_ber", 0.82, (0.12, 0.05, 0.78), Mb, (1.1, 1.05, 0.3), parent=P.head, coll=P.coll, seg=24)
    cyl("Pete_bst", 0.05, 0.2, (0.12, 0.05, 1.08), Mb, 8, parent=P.head, coll=P.coll)
    return P


def beau(t0, t1, expr="smug", p=(2.5, -33.5, 0), rot=0.0, s=1.12):
    """Grandma's drawn boyfriend: big arms, big hair, sunglasses, all outlined."""
    B = chars.Char("Beau", skin="#f3c79c", shirt="#f0508c", pants="#2f59b8", hair="slick", hair_color="#33211a", face="hero", sleeves="none", scale=s)
    _live(B, t0, t1, expr)
    B.pose(t0, loc=p, rot=rot)
    Mh = mat("Beau_hair", hexc("#33211a"), 0.4)
    for i, (x, z, r) in enumerate(((-0.25, 0.95, 0.4), (0.15, 1.08, 0.46), (0.45, 0.92, 0.32))):
        sphere(f"Beau_pomp{i}", r, (x, -0.35, z), Mh, (1, 0.9, 0.8), parent=B.head, coll=B.coll, seg=18)
    for sh in (B.shL, B.shR):
        sphere(sh.name + "_bi", 0.66, (0, -0.1, -0.35), mat("Beau_skin", B.skin_c, 0.42), (1.05, 1.05, 1.0), parent=sh, coll=B.coll, seg=18)
    sketch([o for o in B.coll.all_objects if o.type == "MESH"], 0.05)
    Mg = mat("shades", hexc("#0c0c10"), 0.1)
    for sx in (-1, 1):
        box(f"Beau_sg{sx}", (0.48, 0.08, 0.3), (sx * 0.27, -0.66, 0.14), Mg, 0.05, parent=B.head, coll=B.coll)
    box("Beau_sgb", (0.2, 0.06, 0.06), (0, -0.67, 0.22), Mg, 0, parent=B.head, coll=B.coll)
    return B


def bald_mayor(t0, t1, expr="joy", p=ST):
    M = chars.Char("Mayor", skin="#efd9c0", shirt="#22232a", pants="#22232a", hair="bald", face="mustache", sleeves="long", extras=("collar:#f4f4f4",))
    box("Mayor_sash", (0.3, 0.05, 2.3), (0.35, -0.55, 1.05), mat("sash_gold", hexc("#e2b23a"), 0.35, 0.4), 0.02, parent=M.hip, coll=M.coll, rot=(0, 30, 0))
    _live(M, t0, t1, expr)
    M.pose(t0, loc=p, rot=0)
    return M


def teacher2(t0, t1, expr="neutral", p=(0.5, 10.6, 0), rot=0.0):
    Q = chars.Char("Teach", skin="#e6bd96", shirt="#2f8f8a", pants="#4a3a5a", hair="bun", hair_color="#5a2f1e", face="girl", sleeves="long",
                   extras=("glasses", "collar:#f4f4f4"))
    _live(Q, t0, t1, expr)
    Q.pose(t0, loc=p, rot=rot)
    return Q


def hold_up(R, t):
    R.arm(t, "L", 176, 0); R.arm(t, "R", 176, 0)


def climb(P, t0, t1, z0, z1, x=1.5, y=-12.4):
    """Potato runs straight up the robot's front (belly to the robot, nose up)."""
    P.root.rotation_euler = (math.radians(90), math.radians(180), 0)
    P.root.keyframe_insert("rotation_euler", frame=F(t0))
    P.go(t0, (x, y, z0)); P.go(t1, (x, y, z1))
    P.scurry(t0, t1, 8.0, 50)


# ================================================================== HOOK
@S(1, 0, 4, "HOOK: Potato mid-leap at the giant robot's head and the paper, crash zoom")
def s01(t0, t1):
    street()
    R = Robot(t0); R.eye(t0, 1.35, 1.2); R.head(t0, 25, 6)
    R.arm(t0, "L", 150, 25); R.arm(t0, "R", 120, 30); R.arm(t1, "L", 165, 15); R.arm(t1, "R", 140, 20)
    P = Potato(t0, (5.0, -24.5, 28.5), s=1.7); P.mouth(t0, 1.7); P.big_eyes(t0 - 0.3, 1.2)
    P.go(t0, (5.2, -24.5, 28.0), rot=150); P.go(t1, (2.2, -15.5, 31.5), rot=100)
    P.go(t0, rot=40); P.go(t1, rot=-20)
    P.scurry(t0, t1, 5, 40)
    cam = Cam()
    ck(cam, t0, (6.5, -34, 28.5), (2.2, -14, 29.2), lens=17, fstop=16)
    ck(cam, t1, (5.0, -33, 29.5), (1.4, -13, 29.8), lens=20, fstop=16)
    cam.crash(t0, 13, 18, 0.16); cam.handheld(1.6)
    sfx(0.0, "whoosh"); sfx(0.05, "boing", 0.8)


@S(2, 4, 9, "you draw comes to life: the crayon dog on the desk, POP, the real one stands on the page")
def s02(t0, t1):
    klass(t0, t1, 0)
    sheet("pg02", "draw_dog", 2.6, (2.5, 7.0, 3.43), rot=(0, 0, 180))
    E = ed(t0, t1, "gasp"); W.sit(E, t0, E_DESK); E.pose(t0, head=(0, 14, 0), armL=(60, 25), armR=(60, 25))
    tp = T(6)
    P = Potato(t0, (2.5, 6.9, 3.45), 180, 0.62); pop(P.root, tp, 0.62); P.mouth(t0, 0.9)
    sparkle("sp02", (2.5, 7.4, 4.3), tp, 0.9)
    E.act(tp, "shock"); E.face(tp, "shock")
    cam = Cam()
    ck(cam, t0, (3.6, 11.8, 7.6), (2.5, 6.8, 3.7), lens=25); ck(cam, tp, (3.3, 11.8, 6.6), (2.5, 6.6, 3.9), lens=25)
    ck(cam, t1, (2.9, 12.2, 5.6), (2.5, 6.0, 4.4), lens=27); cam.handheld(1.0)
    sfx(tp, "pop"); sfx(tp + 0.02, "sparkle", 0.7)


@S(3, 9, 13, "And my terrible drawing: Potato close up, googly eyes, tongue, wag")
def s03(t0, t1):
    street()
    P = Potato(t0, ST, 0, 1.0); P.hop(t0 + 0.05, 0.5, 0.25); P.hop(t0 + 0.4, 0.5, 0.25); P.mouth(t0, 0.7); P.mouth(t0 + 0.4, 1.0); P.mouth(t1, 0.6)
    cam = Cam(); cam.push(t0, t1, up(ST, 1.75), 6.4, 4.6, yaw=-14, pitch=6, lens=26, fstop=5, yaw1=6); cam.handheld(1.2)
    sfx(t0 + 0.05, "squeak", 0.8)


@S(4, 13, 18, "just beat a giant robot!: on the head, chomp, the robot poofs out of existence")
def s04(t0, t1):
    street()
    R = Robot(t0); R.arm(t0, "L", 160, 35); R.arm(t0, "R", 160, 35); R.eye(t0, 1.4, 1.2)
    tp = T(16) + 0.05
    P = Potato(t0, (-2.0, -9.5, 29.2), 40, 1.6); P.chomp(t0 + 0.2, 2, 0.2)
    scraps("sc04", (0, -10, 33), t0 + 0.2, 14, 1.6)
    gone(R.root, tp); W2.poof("pf04", (0, -10, 16), tp, 6.5, n=16); W2.poof("pf04b", (0, -10, 27), tp, 4.0, n=8, seed=3)
    P.go(tp, (-2.0, -9.5, 29.2)); P.go(t1 + 0.2, (-1.0, -14, 20))
    E = ed(t0, t1, "joy", look=R0); E.act(t0, "cheer")
    people(t0, t1, "cheer", [(-6, -35, 0), (-2.5, -38, 0), (9, -36, 0)], look=R0)
    cam = Cam(); ck(cam, t0, (7, -57, 5), (0, -10, 17), lens=17, fstop=16); ck(cam, t1, (4, -54, 5), (0, -10, 18), lens=18, fstop=16); cam.handheld(1.4)
    sfx(t0 + 0.2, "chomp"); sfx(tp, "poof"); sfx(tp, "boom", 0.6); sfx(tp + 0.2, "cheer", 0.5)


# ================================================================== THE RULE
def catgirl(t0, t1, expr="joy", p=(-1.5, -34, 0)):
    G = townie(9, t0, t1, expr, hair="bob", hair_color="#c0502a", face="girl"); G.pose(t0, loc=p, rot=0)
    return G


@S(5, 18, 26, "You see, if you draw it, it's real: girl holds up a cat drawing, a real one pops next to her")
def s05(t0, t1):
    street()
    G = catgirl(t0, t1); held(G, "draw_cat", 2.1)
    tp = T(24) + 0.05
    c = W2.cat("Cat05", (1.6, -34.5, 0), scale=1.35); sketch(pre("Cat05_"), 0.04); pop(c, tp, 1.35)
    sparkle("sp05", (1.6, -35, 1.6), tp, 1.1); G.look(tp, 35, 15); G.face(tp, "joy")
    cam = Cam(); ck(cam, t0, (-1.3, -42.5, 4.4), (-1.3, -34, 3.7), lens=25); ck(cam, tp - 0.15, (-0.8, -42.4, 4.0), (-0.9, -34, 3.4), lens=25)
    ck(cam, tp + 0.15, (0.4, -43.4, 3.8), (0.1, -34, 2.9), lens=24); ck(cam, t1, (0.4, -42.6, 3.8), (0.1, -34, 2.9), lens=25); cam.handheld(1.0)
    sfx(t0 + 0.05, "paper", 0.7); sfx(tp, "pop"); sfx(tp + 0.1, "meow", 0.8)


@S(6, 26, 33, "If you rip the paper, it's gone: RIP, the cat poofs")
def s06(t0, t1):
    street()
    G = catgirl(t0, t1, "neutral")
    G.pose(t0, armL=(62, -12), armR=(62, -12))
    tr, tp = T(28), T(32)
    for sx in (-1, 1):
        h = half_sheet(f"hs06{sx}", "draw_cat", sx, 1.95, (0, -1.75, 0.45), G.hip, rot=(80, 0, 0))
        h.keyframe_insert("location", frame=F(tr)); krot(h, tr, ry=0)
        h.location = (sx * 1.0, -1.7, 0.6); h.keyframe_insert("location", frame=F(tr + 0.14)); krot(h, tr + 0.14, ry=sx * 28)
    G.pose(tr, armL=(62, -12), armR=(62, -12)); G.pose(tr + 0.14, armL=(65, 28), armR=(65, 28)); G.face(tr, "smug"); G.face(tp, "gasp")
    c = W2.cat("Cat06", (1.9, -34.5, 0), scale=1.35); sketch(pre("Cat06_"), 0.04); gone(c, tp)
    W2.poof("pf06", (1.9, -34.8, 1.2), tp, 0.9); G.look(tp, 35, 15)
    scraps("sc06", (-1.5, -35.9, 3.2), tr + 0.02, 8, 0.7)
    cam = Cam(); cam.push(t0, t1, (0.1, -34, 3.0), 9.6, 8.3, yaw=4, pitch=5, lens=24, fstop=8, yaw1=-4); cam.crash(tr, 22, 25, 0.1); cam.handheld(1.0)
    sfx(tr, "paper"); sfx(tr + 0.02, "fwip", 0.7); sfx(tp, "poof")


@S(7, 33, 36, "My mom draws: Mom in the kitchen holds up DINNER")
def s07(t0, t1):
    kitchen()
    M = mom(t0, t1, "joy", (-4.4, 0.0, 0)); held(M, "draw_dinner", 2.0); M.nod(t0 + 0.2, 2, 8)
    cam = Cam(); cam.push(t0, t1, (-4.4, 0.0, 3.8), 8.6, 7.4, yaw=-10, pitch=8, lens=26, fstop=6); cam.handheld(0.9)
    sfx(t0 + 0.05, "paper", 0.8)


@S(8, 36, 39, "dinner every night: a roast chicken pops onto the table, Eddie cheers with a fork")
def s08(t0, t1):
    kitchen()
    tp = t0 + 0.08
    c = chicken("chk08", (TABLE[0], TABLE[1] - 0.1, 3.06)); pop(c, tp, 1.0); sparkle("sp08", (1, -1.8, 4.2), tp, 1.0)
    E = ed(t0, t1, "joy", (1.0, 1.7, 0.6)); E.act(tp, "cheer")
    cyl("fork", 0.05, 1.3, (0, -0.15, -2.2), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 8, parent=E.shR, coll=E.coll)
    cam = Cam(); cam.push(t0, t1, (1.0, 0.2, 4.5), 8.2, 7.0, yaw=14, pitch=14, lens=24, fstop=8, yaw1=6); cam.handheld(1.0)
    sfx(tp, "pop"); sfx(tp + 0.05, "ding", 0.7)


def scribble_hair(M, t, s=1.0):
    r = empty("hair_piv", (0, 0.05, 0.5), parent=M.head, coll=M.coll)
    Mh = crayon("purple_hair", "#8a3ae0", 2.5)
    rnd = random.Random(3)
    out = []
    for i in range(13):
        a = i / 13 * math.tau; rr = 0.5 if i % 2 else 0.3
        out.append(torus(f"Mh_c{i}", 0.36, 0.13, (math.cos(a) * rr * 1.2, math.sin(a) * rr, 0.35 + rnd.uniform(-0.15, 0.55)), Mh, parent=r, coll=M.coll,
                         rot=(rnd.uniform(-50, 50), rnd.uniform(-50, 50), rnd.uniform(0, 180)), seg=16))
    out.append(sphere("Mh_base", 0.72, (0, 0, 0.15), Mh, (1.05, 1.0, 0.7), parent=r, coll=M.coll, seg=20))
    sketch(out, 0.04)
    if t is None:
        r.scale = (s,) * 3
    else:
        pop(r, t, s)
    return r


@S(9, 39, 43, "The mayor drew himself: the bald mayor holds up a drawing of HAIR")
def s09(t0, t1):
    street()
    M = bald_mayor(t0, t1, "joy"); held(M, "draw_hair", 2.0); M.look(t0 + 0.4, 0, 10)
    cam = Cam(); cam.push(t0, t1, up(ST, 3.8), 8.0, 7.0, yaw=12, pitch=5, lens=26, fstop=6); cam.handheld(1.0)
    sfx(t0 + 0.05, "paper", 0.7)


@S(10, 43, 45, "some hair: BOING, a purple scribble afro springs out of his head")
def s10(t0, t1):
    street()
    M = bald_mayor(t0, t1, "shock"); tp = t0 + 0.1
    scribble_hair(M, tp, 1.35); M.face(tp + 0.12, "joy"); M.act(tp, "cheer", armL=(30, 100), armR=(30, 100)); sparkle("sp10", up(ST, 6.0), tp, 0.5)
    cam = Cam(); cam.push(t0, t1, up(ST, 5.1), 7.4, 6.8, yaw=-10, pitch=2, lens=26, fstop=5); cam.crash(tp, 24, 27, 0.1); cam.handheld(1.3)
    sfx(tp, "boing"); sfx(tp + 0.1, "sparkle", 0.6)


@S(11, 45, 49, "And Grandma drew herself: Grandma peeks over MR. RIGHT, wink")
def s11(t0, t1):
    street()
    G = granny(t0, t1, "smug"); held(G, "draw_beau", 2.0); G.face(t0 + 0.45, "wink")
    cam = Cam(); cam.push(t0, t1, up(ST, 3.8), 7.6, 6.6, yaw=-8, pitch=4, lens=26, fstop=6); cam.handheld(1.0)
    sfx(t0 + 0.05, "paper", 0.7)


@S(12, 49, 51, "a boyfriend: the drawn hunk flexes, hearts, Grandma swoons")
def s12(t0, t1):
    street()
    B = beau(t0, t1, "smug", (1.5, -34, 0), rot=-8); pop(B.root, t0 + 0.06, 1.12)
    B.pose(t0, armL=(20, 95), armR=(20, 95)); B.pose(t0 + 0.35, armL=(5, 130), armR=(5, 130), torso=(12, 0, 0)); B.pose(t1, armL=(5, 120), armR=(5, 120), torso=(-12, 0, 0))
    G = granny(t0, t1, "joy", (-2.6, -34.6, 0), rot=35); G.act(t0, "hands_face", armL=(120, -20), armR=(120, -20))
    hearts("h12", (0, -35, 5.0), t0, t1 + 0.4, 7)
    sparkle("sp12", (1.3, -35, 5.0), t0 + 0.08, 1.2)
    cam = Cam(); cam.push(t0, t1, (0.0, -34, 3.9), 13.0, 11.8, yaw=0, pitch=0, lens=24, fstop=8); cam.handheld(1.1)
    sfx(t0 + 0.05, "pop"); sfx(t0 + 0.2, "aww", 0.8)


# ================================================================== ME
@S(13, 51, 52, "Me?")
def s13(t0, t1):
    street()
    E = ed(t0, t1, "worried", ST); E.act(t0, "shrug"); E.look(t0 + 0.1, 18, 4)
    cam = Cam(); cam.push(t0, t1, up(ST, 4.5), 5.2, 4.2, yaw=10, pitch=0, lens=29, fstop=4); cam.handheld(1.0)


@S(14, 52, 58, "I'm the worst artist in town: Eddie's drawn car, square wheels, collapses")
def s14(t0, t1):
    street()
    r, b, ws = bad_car("bcar", (1.7, -31.8, 0), rot=-8)
    tc = T(55)
    b.keyframe_insert("location", frame=F(tc)); krot(b, tc, ry=0)
    b.location = (0, 0, 0.75); b.keyframe_insert("location", frame=F(tc + 0.14)); krot(b, tc + 0.14, ry=9)
    for i, q in enumerate(ws):
        q.keyframe_insert("location", frame=F(tc)); q.keyframe_insert("rotation_euler", frame=F(tc))
        q.location[0] += (-2.4, 0.4, 2.4)[i]; q.location[1] = -1.5 - i * 0.5; q.location[2] = 0.4; q.rotation_euler = (math.radians(80), 0, 1.0 + i)
        q.keyframe_insert("location", frame=F(tc + 0.35)); q.keyframe_insert("rotation_euler", frame=F(tc + 0.35))
    p = (-2.6, -34, 0)
    E = ed(t0, t1, "happy", p, rot=10); E.act(t0, "point_l", armL=(70, 60)); E.act(tc + 0.1, "facepalm"); E.face(tc, "shock"); E.face(tc + 0.35, "worried")
    dust("d14", (1.8, -33, 0.3), tc + 0.1, 0.8)
    cam = Cam(); cam.push(t0, t1, (0.3, -33.5, 3.0), 16.5, 15, yaw=-4, pitch=7, lens=22, fstop=10); cam.handheld(1.0)
    sfx(tc, "crash"); sfx(tc + 0.3, "rimshot", 0.5)


def desk_ed(t0, t1, expr):
    E = eddie(t0, t1, expr); W.sit(E, t0, E_DESK)
    return E


@S(15, 58, 62, "For homework, I drew: Eddie scribbling hard, tongue out, crayon")
def s15(t0, t1):
    klass(t0, t1, 5)
    E = desk_ed(t0, t1, "determined"); E.pose(t0, head=(0, 22, 6))
    sheet("pg15", "draw_dog", 1.9, (2.4, 7.1, 3.43), rot=(0, 0, 180))
    E.wiggle(t0, t1, "armR", (7, 10), 9, (74, -8))
    pencil("pen15", (0, -0.4, -1.75), rot=(60, 0, 0)).parent = E.shR
    cam = Cam(); ck(cam, t0, (4.4, 12.6, 6.6), (2.5, 6.2, 4.2), lens=26); ck(cam, t1, (3.4, 11.8, 6.2), (2.5, 6.2, 4.3), lens=28); cam.handheld(1.0)
    sfx(t0, "paper", 0.8); sfx(t0 + 0.35, "paper", 0.6)


@S(16, 62, 64, "a dog: insert, the crayon drawing fills the frame")
def s16(t0, t1):
    klass(t0, t1, 0)
    sheet("pg16", "draw_dog", 2.6, (2.5, 7.0, 3.43), rot=(0, 0, 0))
    cam = Cam(); ck(cam, t0, (2.5, 5.6, 8.6), (2.5, 7.0, 3.4), lens=26, fstop=8); ck(cam, t1, (2.6, 5.9, 8.0), (2.5, 7.0, 3.4), lens=27, fstop=8); cam.handheld(1.0)
    sfx(t0 + 0.05, "ding", 0.6)


@S(17, 64, 70, "He came out as a potato: Potato rises out of the page, wobbles, blinks at Eddie")
def s17(t0, t1):
    klass(t0, t1, 0)
    sheet("pg17", "draw_dog", 2.6, (2.5, 7.0, 3.43), rot=(0, 0, 180))
    E = desk_ed(t0, t1, "gasp"); E.pose(t0, head=(-10, 12, 0), armL=(60, 30), armR=(60, 30))
    tp = T(65)
    P = Potato(t0, (3.7, 7.1, 3.45), 180, 0.62); pop(P.root, tp, 0.62); P.hop(tp + 0.35, 0.4, 0.25)
    P.go(T(68), rot=180); P.go(T(68) + 0.25, rot=150)
    sparkle("sp17", (3.7, 7.6, 4.6), tp, 0.9); E.face(T(68), "worried"); E.pose(T(68), head=(-14, 12, 14))
    cam = Cam(); ck(cam, t0, (2.2, 13.0, 5.8), (3.1, 6.3, 4.4), lens=22); ck(cam, t1, (3.0, 12.8, 5.4), (3.1, 6.3, 4.5), lens=23); cam.handheld(1.0)
    sfx(tp, "pop"); sfx(tp + 0.4, "squeak", 0.8)


@S(18, 70, 73, "with five legs: low close on the legs, 1 2 3 4 5 count up")
def s18(t0, t1):
    street()
    P = Potato(t0, ST, 0, 1.0); P.mouth(t0, 0.7)
    Mn = mat("num_y", hexc("#ffe14a"), 0.4, emit=hexc("#ffd21a"), estr=0.7)
    for i, (x, y) in enumerate(P.LEGS):
        n = text(f"num{i}", str(i + 1), (x * 1.12, -35.4, 0.62), 0.62, Mn, extrude=0.06, font=NUMFONT)
        sketch_text = text(f"numk{i}", str(i + 1), (x * 1.12, -35.33, 0.62), 0.62, mat("ink_flat", (0.004, 0.004, 0.006), 1.0, spec=0.0), extrude=0.03, font=NUMFONT)
        sketch_text.data.offset = 0.035
        tt = t0 + 0.05 + i * (t1 - t0 - 0.25) / 5
        pop(n, tt, 1.0); pop(sketch_text, tt, 1.0); sfx(tt, "pop", 0.6)
        krot(P.legs[i], tt, rx=0); krot(P.legs[i], tt + 0.08, rx=-25); krot(P.legs[i], tt + 0.18, rx=0)
    cam = Cam(); cam.push(t0, t1, up(ST, 1.35), 7.8, 6.9, yaw=-5, pitch=4, lens=26, fstop=8, yaw1=5); cam.handheld(0.9)


@S(19, 73, 77, "The whole class laughed")
def s19(t0, t1):
    R, ks = klass(t0, t1, 8)
    for i, k in enumerate(ks):
        laugh(k, t0, t1, rate=4.5 + i % 3); k.act(t0, "point" if i % 2 else "hands_head", 0.9)
    L = leo(t0, t1, "joy"); W.sit(L, t0, L_DESK); laugh(L, t0, t1, rate=5.5); L.act(t0, "point", armR=(85, -35))
    E = desk_ed(t0, t1, "worried"); E.act(t0, "slump", head=(0, 14, 0), armL=(60, 5), armR=(60, 5))
    P = Potato(t0, (3.7, 7.3, 3.45), 180, 0.5); P.hop(t0 + 0.2, 0.3, 0.25)
    cam = Cam(); ck(cam, t0, (3.6, 13.3, 7.4), (4.6, 4.0, 4.0), lens=14.5, fstop=16); ck(cam, t1, (4.4, 13.2, 6.8), (4.7, 4.0, 4.0), lens=15.5, fstop=16); cam.handheld(1.2)
    sfx(t0, "kids_laugh")


# ================================================================== HE EATS HOMEWORK
@S(20, 77, 81, "And he eats homework: Potato munches a kid's paper in the hallway")
def s20(t0, t1):
    W.hallway_day()
    world((0.9, 0.92, 1.0), 0.45)
    K = townie(4, t0, t1, "shock"); K.pose(t0, loc=(2.0, 12.0, 0), rot=-20); K.act(t0, "hands_head")
    P = Potato(t0, (-0.6, 9.2, 0), 12, 1.15); P.chomp(t0 + 0.2, 5, 0.24)
    h = half_sheet("hs20", "draw_cat", 1, 1.3, (-0.25, -1.15, -0.75), P.body, rot=(80, 20, 0))
    h.keyframe_insert("scale", frame=F(t0)); h.scale = (0.45, 0.45, 0.45); h.keyframe_insert("scale", frame=F(t1))
    for k in range(3):
        scraps(f"sc20{k}", (-0.6, 7.9, 1.0), t0 + 0.2 + k * 0.28, 5, 0.8)
        sfx(t0 + 0.2 + k * 0.26, "chomp", 0.8)
    cam = Cam(); cam.push(t0, t1, (0.35, 9.8, 2.7), 10.6, 9.4, yaw=-8, pitch=6, lens=24, fstop=7); cam.handheld(1.1)


def on_bike(L, t0, p):
    """Leo sits on the bike (bike front = -X, so he faces -X)."""
    L.pose(t0, loc=(p[0] + 0.7, p[1], p[2] + 0.85), rot=-90, armL=(62, -4), armR=(62, -4), torso=(0, 16, 0), head=(0, -10, 0), legL=(50, 8), legR=(10, 8))


@S(21, 81, 85, "Leo drew a bike: Leo rides by, happy, his drawing on the handlebar")
def s21(t0, t1):
    street()
    a, b = (8, -34, 0), (-4, -34, 0)
    B = bike("bk21", a); B.keyframe_insert("location", frame=F(t0)); B.location = b; B.keyframe_insert("location", frame=F(t1)); set_interp(B, "location", F(t0), "LINEAR")
    L = leo(t0, t1, "joy"); on_bike(L, t0, a); L.pose(t1, loc=(b[0] + 0.7, b[1], 0.85)); set_interp(L.root, "location", F(t0), "LINEAR")
    L.wiggle(t0, t1, "legL", (28, 0), 5, (50, 8)); L.wiggle(t0 + 0.1, t1, "legR", (28, 0), 5, (40, 8)); L.look(t0 + 0.1, 45, 0)
    sheet("pg21", "draw_bike", 1.3, (-1.6, -0.5, 3.4), B, rot=(80, 0, 0))
    cam = Cam(); ck(cam, t0, (3, -44, 3.2), (6.6, -34, 3.0), lens=24, fstop=8); ck(cam, t1, (-4.5, -43, 3.2), (-3.6, -34, 3.0), lens=25, fstop=8); cam.handheld(1.0)
    sfx(t0 + 0.1, "ding", 0.8); sfx(t0 + 0.3, "whoosh", 0.5)


@S(22, 85, 86, "Chomp!: Potato bites the drawing in half")
def s22(t0, t1):
    street()
    p = (0, -34, 0)
    P = Potato(t0, p, 25, 1.2); tc = t0 + 0.12; P.chomp(tc, 1); P.chomp(tc + 0.28, 1)
    sheet_ = sheet("pg22", "draw_bike", 2.2, (1.7, -35.6, 2.1), rot=(85, 0, -8)); gone(sheet_, tc)
    h = half_sheet("hs22", "draw_bike", 1, 2.2, (1.7, -35.6, 2.1), rot=(85, 0, -8)); pop(h, tc - 0.02, 1.0)
    scraps("sc22", (1.2, -35.8, 2.2), tc, 16, 1.0)
    cam = Cam(); cam.push(t0, t1, (0.75, -34.6, 1.95), 9.2, 8.2, yaw=0, pitch=5, lens=25, fstop=7); cam.crash(tc, 23, 27, 0.08); cam.handheld(1.6)
    sfx(tc, "chomp", 1.0); sfx(tc + 0.02, "paper", 0.8)


@S(23, 86, 89, "No more bike: poof, Leo pedals thin air, drops on his butt")
def s23(t0, t1):
    street()
    p = (0, -34, 0)
    tp = t0 + 0.12
    B = bike("bk23", p); gone(B, tp); W2.poof("pf23", (0, -34.6, 1.6), tp, 1.0)
    L = leo(t0, t1, "joy"); on_bike(L, t0, p); L.look(t0, 55, 0)
    L.wiggle(t0, tp + 0.3, "legL", (28, 0), 6, (50, 8)); L.wiggle(t0, tp + 0.3, "legR", (28, 0), 6, (30, 8))
    L.face(tp + 0.05, "shock"); td = tp + 0.42
    L.pose(td - 0.12, loc=(0.7, -34, 0.85)); L.pose(td, loc=(0.7, -34, -1.35), legL=(88, 12), legR=(88, 12), armL=(30, 50), armR=(30, 50)); L.face(td, "worried")
    dust("d23", (0.7, -34, 0.2), td, 0.6)
    cam = Cam(); cam.push(t0, t1, (0.2, -34, 3.0), 10, 8.6, yaw=-14, pitch=5, lens=24, fstop=8); cam.handheld(1.1)
    sfx(tp, "poof"); sfx(td, "bonk")


# ================================================================== PERFECT PETE
@S(24, 89, 92, "Then Perfect Pete: beret, smug, pencil twirl")
def s24(t0, t1):
    street()
    P = pete(t0, t1, "smug"); P.act(t0 + 0.1, "cross"); P.look(t0 + 0.2, -14, -8)
    sparkle("sp24", (0.9, -34.9, 5.2), t0 + 0.35, 0.5, col="#ffffff")
    cam = Cam(); cam.push(t0, t1, up(ST, 4.3), 6.6, 5.2, yaw=14, pitch=-3, lens=27, fstop=4.5, yaw1=4); cam.handheld(1.0)
    sfx(t0 + 0.35, "sparkle", 0.7)


@S(25, 92, 96, "drew a giant robot: Pete flips the drawing around, the giant foot slams down behind him")
def s25(t0, t1):
    street()
    p = (-1.5, -38, 0)
    P = pete(t0, t1, "smug", p); held(P, "draw_robot", 2.3)
    R = Robot(t0, paper=False); ts = T(94)
    gone_s = RS
    pop(R.root, ts, gone_s); R.eye(ts + 0.2, 1.0); R.blink(ts + 0.5)
    W2.poof("pf25", (0, -14, 4), ts, 3.5, n=10); dust("d25", (0, -12, 0.5), ts + 0.1, 3.0)
    cam = Cam(); ck(cam, t0, (-1.5, -45.5, 3.4), (-1.5, -38, 3.6), lens=25, fstop=16); ck(cam, ts - 0.1, (-1.4, -45.8, 2.8), (-1.5, -38, 4.0), lens=24, fstop=16)
    ck(cam, ts + 0.25, (-1.2, -50, 1.4), (-0.5, -20, 14.5), lens=17, fstop=16); ck(cam, t1, (-1.2, -49.4, 1.4), (-0.5, -20, 15.0), lens=17, fstop=16); cam.handheld(1.4)
    sfx(t0 + 0.05, "paper", 0.7); sfx(ts, "boom"); sfx(ts + 0.05, "stomp")


@S(26, 96, 100, "to clean his room: the robot leans down over Pete, who points at his house")
def s26(t0, t1):
    street()
    house("hs26", (13, -20, 0), 1.0)
    R = Robot(t0, paper=False); R.lean(t0, 0); R.lean(t0 + 0.4, 22); R.head(t0, 0, 0); R.head(t0 + 0.4, 18, 12); R.blink(t0 + 0.6)
    p = (0.5, -34, 0)
    P = pete(t0, t1, "smug", p, rot=20); P.act(t0 + 0.15, "point_l", armL=(85, 55)); lips(P, t0, t1)
    cam = Cam(); ck(cam, t0, (-9, -50, 5), (2, -18, 13), lens=17, fstop=16); ck(cam, t1, (-7, -49, 4), (3, -18, 13), lens=17.5, fstop=16); cam.handheld(1.0)
    sfx(t0 + 0.2, "glitch", 0.5)


@S(27, 100, 105, "It threw away his bed: the claw lobs the bed into the giant trash can")
def s27(t0, t1):
    street(); trash()
    R = Robot(t0, paper=False); tr = T(102)
    R.arm(t0, "R", 20, 15); R.arm(t0, "L", 60, -10); R.arm(tr - 0.25, "L", 165, 0); R.arm(tr, "L", 100, 20); R.arm(tr + 0.25, "L", 70, 30); R.head(t0, 20, 10); R.head(tr, 40, 22)
    b = bed("bed27", s=1.6)
    drag(b, R, "L", t0, tr, (0, 0, -1.5)); a = R.hand(tr, "L") + Vector((0, 0, -1.5))
    b.rotation_euler = (0, 0, 0); arc(b, tr, tr + 0.55, a, (BIN[0], BIN[1], 5.0), 5.0, (200, 160, 0))
    dust("d27", (BIN[0], BIN[1], 9.5), tr + 0.55, 1.8)
    P = pete(t0, t1, "happy", (2, -38, 0), rot=facing((2, -38), (10, -20))); P.face(tr, "shock"); P.act(tr, "shock")
    cam = Cam(); ck(cam, t0, (4, -62, 10), (7, -20, 14), lens=17, fstop=16); ck(cam, t1, (6, -58, 9), (9, -21, 13), lens=17.5, fstop=16); cam.handheld(1.1)
    sfx(tr, "whoosh"); sfx(tr + 0.55, "crash")


@S(28, 105, 108, "Then his house!: the whole house over its head, Pete screams")
def s28(t0, t1):
    street(); trash()
    R = Robot(t0, paper=False); hold_up(R, t0); R.eye(t0, 0.7, 1.1)
    h = house("hs28", (0, -9, 33.0), 1.45); noise(h, "rotation_euler", 1, 0.12, 5)
    tr = T(107)
    h.keyframe_insert("location", frame=F(tr)); arc(h, tr, tr + 0.6, (0, -9, 33.0), (BIN[0], BIN[1], 9.0), 4.0, (0, 60, 40))
    R.arm(tr, "L", 176, 0); R.arm(tr, "R", 176, 0); R.arm(tr + 0.25, "L", 95, 25); R.arm(tr + 0.25, "R", 95, -20)
    P = pete(t0, t1, "scream", (3.5, -43, 0), rot=15); P.act(t0, "hands_head"); lips(P, t0, t1, "shout")
    cam = Cam(); ck(cam, t0, (3.0, -52, 2.6), (3.0, -20, 18.5), lens=14.5, fstop=16); ck(cam, t1, (4.0, -51.5, 2.6), (4.5, -20, 18.0), lens=15, fstop=16); cam.handheld(1.4)
    sfx(t0 + 0.05, "creak", 0.8); sfx(tr, "whoosh")


@S(29, 108, 112, "Then the school bus!: from above the can, the bus nosedives in on the house")
def s29(t0, t1):
    street(); trash()
    house("hs29", (BIN[0] - 0.5, BIN[1], 5.2), 0.95).rotation_euler = (0, 0.35, 0.4)
    R = Robot(t0, paper=False); R.head(t0, 40, 20); tr = T(110)
    hold_up(R, t0); hold_up(R, tr); R.arm(tr + 0.2, "L", 95, 30); R.arm(tr + 0.2, "R", 95, -20)
    b = bus("bus29", (0, -10, 34), s=1.3)
    noise(b, "rotation_euler", 0, 0.1, 4)
    arc(b, tr, tr + 0.45, (0, -10, 34), (BIN[0] - 1.5, BIN[1], 14.5), 3.0, (0, 62, -25))
    dust("d29", (BIN[0], BIN[1], 10), tr + 0.45, 2.4)
    cam = Cam(); ck(cam, t0, (24, -58, 16), (7, -16, 20), lens=16, fstop=16); ck(cam, tr, (24, -57, 16), (7, -17, 20), lens=16, fstop=16); ck(cam, t1, (23, -56, 15), (11, -20, 16), lens=17, fstop=16); cam.handheld(1.5)
    sfx(tr, "whoosh"); sfx(tr + 0.45, "crash"); sfx(tr + 0.47, "boom", 0.7)


@S(30, 112, 115, "Rip the paper!: Leo, Mom and Eddie yell, Pete holds the drawing")
def s30(t0, t1):
    street()
    P = pete(t0, t1, "panic", (0, -34.5, 0)); held(P, "draw_robot", 2.1)
    L = leo2(t0, t1, "shout", (-2.8, -33.6, 0), 30); E = ed(t0, t1, "shout", (2.8, -33.6, 0), -30)
    for c in (L, E):
        lips(c, t0, t1, "shout")
    L.act(t0, "point_l", armL=(80, -30)); E.act(t0, "point", armR=(80, -30))
    P.look(t0 + 0.1, 25, 0); P.look(t0 + 0.4, -25, 0)
    people(t0, t1, "scared", [(-5.5, -29, 0), (0, -29, 0), (5.5, -29, 0)], look=(0, -45, 0))
    cam = Cam(); cam.push(t0, t1, (0, -34, 3.9), 14.5, 12.8, yaw=0, pitch=6, lens=23, fstop=10); cam.crash(t0, 19, 23, 0.12); cam.handheld(1.7)
    sfx(t0, "gasp", 0.8); sfx(t0 + 0.05, "crowd", 0.5)


# ================================================================== FORTY FEET UP
@S(31, 115, 121, "But the robot stuck the paper: the claw slaps the drawing on top of its head")
def s31(t0, t1):
    street()
    R = Robot(t0); ts = T(118); q = R.pp
    q.keyframe_insert("location", frame=F(ts))
    q.location = (-1.2, -0.6, 5.2); q.keyframe_insert("location", frame=F(t0)); q.location = (0, -0.2, 2.05); q.keyframe_insert("location", frame=F(ts))
    R.arm(t0, "R", 176, 20); R.arm(ts, "R", 176, -20); R.arm(ts + 0.3, "R", 150, 15); R.arm(t0, "L", 10, 10)
    R.head(ts, 0, 0); R.head(ts + 0.06, 0, 9); R.head(ts + 0.25, 0, 0); R.eye(ts, 1.0); R.eye(ts + 0.06, 0.15); R.eye(ts + 0.3, 1.0); R.eye(ts + 0.6, 0.55, 1.15)
    dust("d31", (0, -9, 29.6), ts, 0.8)
    cam = Cam(); ck(cam, t0, (5, -33, 27), (-0.5, -9, 30), lens=20, fstop=16); ck(cam, t1, (2.5, -30, 28), (0, -9, 30.5), lens=21, fstop=16); cam.handheld(1.1)
    sfx(t0 + 0.1, "whoosh", 0.7); sfx(ts, "smack"); sfx(ts + 0.02, "clang", 0.5)


@S(32, 121, 126, "on top of its head: orbit around the paper, the town tiny below")
def s32(t0, t1):
    street()
    R = Robot(t0); R.eye(t0, 0.55, 1.15); R.arm(t0, "L", 10, 25); R.arm(t0, "R", 10, 25)
    people(t0, t1, "lookup", ring_pts((0, -32, 0), 3, 9, 9), look=R0)
    cam = Cam(); ck(cam, t0, (-9, -22, 41), (0, -9, 29.5), lens=19, fstop=16); ck(cam, t1, (5, -23, 41), (0, -9, 29.5), lens=19, fstop=16); cam.handheld(0.8)
    sfx(t0 + 0.1, "wind", 0.7)


@S(33, 126, 129, "Forty feet up: worm's eye behind Eddie, the paper is a speck")
def s33(t0, t1):
    street()
    R = Robot(t0); R.head(t0, 0, 14); R.blink(t0 + 0.3)
    p = (2.6, -29, 0)
    E = ed(t0, t1, "lookup", p, look=R0); E.pose(t0, head=(0, -34, 0)); E.act(t0 + 0.1, "slump", head=(0, -34, 0), torso=(0, -6, 0))
    cam = Cam(); ck(cam, t0, (5.0, -38, 0.9), (0.8, -14, 13.5), lens=15, fstop=16); ck(cam, t1, (4.4, -37.2, 0.8), (0.6, -14, 17.0), lens=15, fstop=16); cam.handheld(1.0)
    sfx(t0 + 0.05, "rise", 0.5)


@S(34, 129, 133, "Leo drew a cannon: Leo lights it, BOOM")
def s34(t0, t1):
    street()
    c, p = cannon("can34", (0.8, -35, 0), rot=150, pitch=25, s=1.05)
    # barrel points down-street past the lens so Leo and the muzzle both face us
    L = leo2(t0, t1, "grin", (-2.3, -34.2, 0), 8); L.act(t0, "hold", armL=(60, 10), armR=(60, -10))
    sh = sheet("pg34", "draw_bike", 0.01, (0, 0, -5))
    tb = T(132) + 0.12
    L.act(tb - 0.1, "brace"); L.face(tb, "joy")
    bpy.context.scene.frame_set(F(tb)); m = p.matrix_world @ Vector((0, 3.4, 0)); d = (p.matrix_world.to_3x3() @ Vector((0, 1, 0))).normalized()
    smoke("sm34", tuple(m), tb, tb + 0.4, 1.6, 8, 1.6, "#e8e8ec"); sparkle("sp34", tuple(m), tb, 1.6, col="#ffb03a")
    o = sphere("ball34", 0.6, tuple(m), mat("ball", hexc("#23242c"), 0.4), seg=16)
    for tt, k in ((tb, 0), (tb + 0.3, 14)):
        o.location = tuple(m + d * k); o.keyframe_insert("location", frame=F(tt))
    noise(c, "location", 0, 0.03, 3)
    cam = Cam(); cam.push(t0, t1, (-0.4, -34.6, 2.9), 10.5, 9.0, yaw=-6, pitch=6, lens=23, fstop=9); cam.handheld(1.2)
    sfx(t0 + 0.05, "pop", 0.8); sfx(tb, "boom")


@S(35, 133, 134, "Boing!: the ball bounces off the robot's belly")
def s35(t0, t1):
    street()
    R = Robot(t0); th = t0 + 0.1
    o = sphere("ball35", 1.3, (3, -30, 8), mat("ball", hexc("#23242c"), 0.4), seg=20); sketch([o], 0.07)
    for tt, p in ((t0 - 0.12, (4, -32, 6)), (th, (0.6, -13.8, 15.5)), (t1 + 0.1, (-9, -38, 24))):
        o.location = p; o.keyframe_insert("location", frame=F(tt)); set_interp(o, "location", F(tt), "LINEAR")
    R.lean(th, 0); R.lean(th + 0.08, -7); R.lean(th + 0.25, 3); R.lean(th + 0.4, 0); R.head(t0, 0, 18)
    sparkle("sp35", (0.6, -13.6, 15.5), th, 2.4)
    cam = Cam(); ck(cam, t0, (6, -40, 9), (0, -10, 18.5), lens=18, fstop=16); ck(cam, t1, (5, -38, 9.5), (0, -10, 19), lens=18.5, fstop=16); cam.handheld(1.8)
    sfx(th, "boing"); sfx(th, "clang", 0.7)


@S(36, 134, 139, "Mom drew a giant pizza: Mom staggers with a pizza bigger than her, throws")
def s36(t0, t1):
    street()
    M = mom(t0, t1, "determined", ST); M.pose(t0, armL=(172, 14), armR=(172, 14))
    z = pizza("pz36", (0, -34.6, 8.1), 1.9, rot=(48, 0, 0))
    noise(z, "rotation_euler", 1, 0.12, 6); noise(M.root, "location", 0, 0.25, 9)
    tr = T(138) + 0.12
    M.pose(tr - 0.12, armL=(190, 14), armR=(190, 14), torso=(0, -14, 0)); M.pose(tr + 0.05, armL=(80, 5), armR=(80, 5), torso=(0, 16, 0)); M.face(tr, "furious")
    arc(z, tr, tr + 0.35, (0, -34.6, 8.1), (-7, -46, 12), 1.0, (0, 0, 300))
    cam = Cam(); cam.push(t0, t1, (0, -34, 5.4), 13.2, 11.8, yaw=10, pitch=0, lens=23, fstop=10); cam.handheld(1.2)
    sfx(t0 + 0.1, "pop", 0.8); sfx(tr, "whoosh")


def face_pizza(R, t, slide=0.0, t2=None):
    z = pizza("pzf", (0.25, -1.6, 1.15), 0.95, rot=(90, 20, 0), parent=R.neck)
    for k in range(6):
        c = sphere(f"pzf_dr{k}", 0.13, (-0.9 + k * 0.36, -1.45, 0.1 - (k % 3) * 0.22), mat("cheese_dr", hexc("#ffc93a"), 0.4), (0.8, 0.6, 3.0), parent=R.neck, seg=10)
        if t is not None:
            pop(c, t + 0.05, 1.0); c.scale = (0.8, 0.6, 3.0); c.keyframe_insert("scale", frame=F(t + 0.3))
    return z


@S(37, 139, 140, "Splat!: right in the robot's face")
def s37(t0, t1):
    street()
    R = Robot(t0); th = t0 + 0.1
    z = face_pizza(R, th)
    z.keyframe_insert("location", frame=F(th)); q = tuple(z.location); z.location = (1.5, -7.0, 0.2); z.keyframe_insert("location", frame=F(t0 - 0.1)); z.location = q; z.keyframe_insert("location", frame=F(th))
    R.head(th, 0, 0); R.head(th + 0.07, 0, -16); R.head(th + 0.3, 0, 0)
    scraps("sc37", (0.5, -13.5, 26), th, 10, 1.6)
    cam = Cam(); ck(cam, t0, (5, -31, 24), (0, -10, 26.5), lens=22, fstop=16); ck(cam, t1, (4, -29.5, 24.5), (0, -10, 27), lens=23, fstop=16); cam.handheld(1.8)
    sfx(th, "splat")


@S(38, 140, 141, "Nothing.: pizza on its face, one blank blink")
def s38(t0, t1):
    street()
    R = Robot(t0); z = face_pizza(R, None)
    z.keyframe_insert("location", frame=F(t0)); z.location[2] = -2.1; z.location[1] = -2.1; z.keyframe_insert("location", frame=F(t0 + 0.2))
    R.eye(t0, 1.0); R.blink(t0 + 0.4)
    cam = Cam(); ck(cam, t0, (0.5, -29, 25.5), (0, -10, 24.8), lens=23, fstop=16); ck(cam, t1, (0.2, -28, 25.8), (0, -10, 25.0), lens=24, fstop=16); cam.handheld(0.7)
    sfx(t0 + 0.05, "crickets", 0.9)


# ================================================================== GRANDMA'S BOYFRIEND
def grabbed(R, t0, t1, side="L", expr="scream"):
    B = beau(t0, t1, expr, (0, 0, 0), 0, 1.5)
    drag(B.root, R, side, t0, t1, (0, 0, -4.3)); B.panic(t0, t1)
    B.wiggle(t0, t1, "legL", (25, 8), 6, (5, 6)); B.wiggle(t0 + 0.08, t1, "legR", (25, 8), 6, (5, 6))
    return B


@S(39, 141, 147, "Then it picked up Grandma's boyfriend: the claw lifts him, legs kicking")
def s39(t0, t1):
    street()
    R = Robot(t0); R.arm(t0, "L", 42, -4); R.arm(t0 + 0.75, "L", 84, -8); R.arm(t1, "L", 90, -8); R.arm(t0, "R", 5, 15)
    R.head(t0, 5, 28); R.head(t0 + 0.75, 8, 14); R.blink(t0 + 0.9)
    B = grabbed(R, t0, t1); B.root.rotation_euler[2] = 0
    G = granny(t0, t1, "shock", (5.6, -31, 0), rot=facing((5.6, -31), R0)); G.act(t0, "shock")
    cam = Cam(); ck(cam, t0, (11, -46, 5), (3.5, -18, 12.5), lens=18, fstop=16); ck(cam, t1, (9, -44, 6), (3.5, -18, 17.5), lens=18, fstop=16); cam.handheld(1.2)
    sfx(t0 + 0.05, "clang", 0.6); sfx(t0 + 0.3, "rise", 0.5)


@S(40, 147, 151, "Hey! Put him down!: Grandma shakes her fist at the lens, furious")
def s40(t0, t1):
    street()
    G = granny(t0, t1, "furious", ST); lips(G, t0, t1, "shout"); G.wiggle(t0, t1, "armR", (18, 10), 8, (110, 62)); G.pose(t0, armL=(20, 40), torso=(0, 10, 0))
    cam = Cam(); cam.push(t0, t1, up(ST, 4.2), 7.8, 6.6, yaw=-10, pitch=14, lens=26, fstop=5); cam.crash(t0, 22, 26, 0.1); cam.handheld(1.8)
    sfx(t0, "bonk", 0.5)


# ================================================================== THE TRICK
@S(41, 151, 155, "Then I noticed something: Eddie, eyes narrow, crash zoom")
def s41(t0, t1):
    street()
    E = ed(t0, t1, "sus", ST); E.pose(t0, head=(6, -12, 0)); E.act(t0 + 0.1, "think", head=(6, -10, 6)); tn = T(153)
    E.face(tn, "gasp"); E.act(tn, "shock", 0.7)
    cam = Cam(); cam.push(t0, t1, up(ST, 4.7), 6.4, 4.4, yaw=-12, pitch=-2, lens=27, fstop=4, yaw1=0); cam.crash(tn, 27, 33, 0.12); cam.handheld(1.0)
    sfx(tn, "ding"); sfx(t0, "rise", 0.5)


@S(42, 155, 160, "That paper was Pete's homework: fast zoom into the word HOMEWORK")
def s42(t0, t1):
    street()
    R = Robot(t0); th = T(159)
    cam = Cam(); ck(cam, t0, (3, -34, 29), (0, -9, 30.5), lens=22, fstop=16); ck(cam, th - 0.12, (1.5, -28, 31.5), (0, -9, 32.6), lens=26, fstop=16)
    ck(cam, th + 0.06, (0.3, -22, 34.4), (0.05, -9, 34.75), lens=34, fstop=16); ck(cam, t1, (0.2, -21, 34.5), (0.05, -9, 34.75), lens=35, fstop=16); cam.handheld(0.7)
    sfx(th - 0.05, "whoosh"); sfx(th + 0.05, "ding")


@S(43, 160, 161, "Potato!: Eddie points up, shouting")
def s43(t0, t1):
    street()
    p = (1.0, -34, 0)
    E = ed(t0, t1, "shout", p, rot=-12); lips(E, t0, t1, "shout"); E.act(t0, "point", armR=(150, 30)); 
    P = Potato(t0, (-1.7, -35, 0), 25, 0.95); P.hop(t0 + 0.1, 0.5, 0.25)
    cam = Cam(); cam.push(t0, t1, (-0.3, -34.4, 3.2), 11.8, 10.6, yaw=0, pitch=2, lens=24, fstop=8); cam.crash(t0, 21, 24, 0.1); cam.handheld(1.5)
    sfx(t0 + 0.1, "squeak", 0.8)


@S(44, 161, 162, "Homework!: Potato's eyes go huge, drool")
def s44(t0, t1):
    street()
    P = Potato(t0, ST, 0, 1.0, wag=True); P.big_eyes(t0 + 0.05, 1.45); P.mouth(t0, 0.3); P.mouth(t0 + 0.15, 1.35); P.drool(t0 + 0.12, t1)
    noise(P.root, "location", 0, 0.08, 2)
    cam = Cam(); cam.push(t0, t1, up(ST, 1.8), 5.4, 4.3, yaw=6, pitch=2, lens=26, fstop=5); cam.crash(t0 + 0.05, 23, 27, 0.1); cam.handheld(1.0)
    sfx(t0 + 0.05, "boing", 0.7); sfx(t0 + 0.1, "gulp", 0.8)


@S(45, 162, 168, "He ran straight up the robot: Potato scurries up the body")
def s45(t0, t1):
    street()
    R = Robot(t0); R.head(t0, -10, 30); R.eye(t0, 1.3, 1.2); R.arm(t0, "R", 30, 35); R.arm(t1, "R", 60, 10); R.arm(t0, "L", 88, 12)
    grabbed(R, t0, t1)
    P = Potato(t0, s=1.75); climb(P, t0, t1, 7.0, 21.5, x=-1.5); P.mouth(t0, 1.2)
    cam = Cam(); ck(cam, t0, (-11, -33, 5), (-0.6, -13, 10.5), lens=21, fstop=16); ck(cam, t1, (-9, -33, 12), (-0.6, -13, 23.5), lens=21, fstop=16); cam.handheld(1.4)
    sfx(t0, "footsteps"); sfx(t0 + 0.1, "whoosh", 0.8)


@S(46, 168, 172, "on all five legs: straight down the robot, Potato charges at the lens, street far below")
def s46(t0, t1):
    street()
    R = Robot(t0); R.arm(t0, "L", 88, 12)
    people(t0, t1, "lookup", ring_pts((-2, -30, 0), 2, 8, 9), look=R0)
    P = Potato(t0, s=1.5); climb(P, t0, t1, 10.0, 20.5, x=-1.2); P.mouth(t0, 1.5); P.big_eyes(t0 - 0.3, 1.2)
    cam = Cam(); cam.key(t0, (-1.6, -18.5, 30.0), (-1.2, -14.8, 12), lens=22, focus=14, fstop=16, roll=180)
    cam.key(t1, (-1.0, -18.0, 30.0), (-1.2, -14.8, 19), lens=22, focus=9, fstop=16, roll=180); cam.handheld(1.6)
    sfx(t0, "footsteps"); sfx(t0 + 0.3, "squeak", 0.7)


@S(47, 172, 173, "Chomp!: Potato bites the paper on top of the head")
def s47(t0, t1):
    street()
    R = Robot(t0); tc = t0 + 0.12; R.eye(t0, 1.4, 1.2); R.head(t0, 0, 0)
    R.arm(t0, "L", 40, 60); R.arm(t0, "R", 40, 60)
    P = Potato(t0, (-3.0, -10.6, 29.1), 50, 1.45); P.chomp(tc, 1); P.chomp(tc + 0.26, 1)
    P.go(t0 - 0.05, (-4.2, -11, 31.0)); P.go(tc, (-2.7, -10.6, 29.2))
    gone(R.paper, tc); h = half_sheet("hs47", "draw_robot", 1, 2.1, (0, -0.05, 1.35), R.pp); pop(h, tc - 0.02, 1.0)
    scraps("sc47", (-0.8, -10.8, 32.5), tc, 24, 1.7)
    cam = Cam(); ck(cam, t0, (1.5, -28, 31), (-1.0, -9, 31.4), lens=25, fstop=16); ck(cam, t1, (0.6, -26, 31.2), (-1.0, -9, 31.6), lens=26, fstop=16); cam.crash(tc, 22, 26, 0.08); cam.handheld(1.8)
    sfx(tc, "chomp"); sfx(tc + 0.02, "paper")


@S(48, 173, 174, "Poof!: the robot bursts into white puffs, Beau and Potato drop")
def s48(t0, t1):
    street()
    R = Robot(t0); tp = t0 + 0.08; R.arm(t0, "L", 88, 0)
    gone(R.root, tp)
    for k, (z, s) in enumerate(((6, 5.5), (16, 6.5), (27, 5.0))):
        W2.poof(f"pf48{k}", (0, -10, z), tp + k * 0.03, s, n=11, seed=k)
    P = Potato(t0, (-2.0, -11, 29.2), 30, 1.6); P.go(tp + 0.1, (-2.0, -13, 29.2)); P.go(t1 + 0.1, (-1.5, -20, 18)); P.scurry(t0, t1, 6)
    B = beau(t0, t1, "scream", (8.5, -21, 16), 0, 1.4); B.pose(tp + 0.1, loc=(8.5, -21, 16)); B.pose(t1 + 0.1, loc=(7, -26, 7)); B.panic(t0, t1)
    people(t0, t1, "cheer", ring_pts((0, -38, 0), 2, 7, 7), look=R0)
    cam = Cam(); ck(cam, t0, (4, -62, 6), (0.5, -12, 17), lens=17, fstop=16); ck(cam, t1, (3, -59, 6), (0.5, -12, 16), lens=17, fstop=16); cam.handheld(1.8)
    sfx(tp, "poof"); sfx(tp, "boom")


@S(49, 174, 177, "No more robot: Eddie hugs Potato, Grandma carries her boyfriend, confetti")
def s49(t0, t1):
    street()
    p = (-1.6, -35, 0)
    E = ed(t0, t1, "joy", p, rot=8); E.pose(t0, armL=(172, 16), armR=(172, 16)); E.nod(t0 + 0.2, 2, 8)
    P = Potato(t0, (-1.6, -35.1, 5.75), 8, 0.85); P.mouth(t0, 0.7); P.chomp(t0 + 0.35, 3, 0.2)
    G = granny(t0, t1, "smug", (2.4, -33.5, 0), rot=-12); G.pose(t0, armL=(78, 4), armR=(78, 4))
    B = beau(t0, t1, "joy", (2.4, -35.3, 2.9), 0, 0.95); B.root.rotation_euler = (math.radians(-90), 0, math.radians(90)); B.root.keyframe_insert("rotation_euler", frame=F(t0))
    B.root.location = (4.5, -34.9, 2.9); B.root.keyframe_insert("location", frame=F(t0)); B.pose(t0, legL=(35, 0), legR=(55, 0), armL=(40, 10), armR=(40, 10))
    people(t0, t1, "cheer", [(-6, -28, 0), (-3, -27, 0), (0.2, -27, 0), (6.8, -28, 0)], look=(0, -50, 0))
    confetti("cf49", (0, -36, 6), (6, 2, 5), t0, 1.6, 60, fall=7)
    cam = Cam(); cam.push(t0, t1, (0.5, -34.5, 4.3), 16.5, 15, yaw=0, pitch=3, lens=23, fstop=12); cam.handheld(1.2)
    sfx(t0, "cheer"); sfx(t0 + 0.05, "confetti", 0.7)


# ================================================================== THE NEXT DAY
@S(50, 177, 180, "The next day: classroom, HOMEWORK DUE TODAY, the teacher walks the row")
def s50(t0, t1):
    klass(t0, t1, 8, "chalk_due.png")
    desk_ed(t0, t1, "worried")
    Q = teacher2(t0, t1, "neutral", (-1.6, 11.2, 0)); Q.act(t0, "cross"); Q.pose(t0, rot=20)
    cam = Cam(); ck(cam, t0, (0.2, -4.0, 8.6), (-0.4, 12, 5.6), lens=20, fstop=16); ck(cam, t1, (0.0, -1.5, 8.0), (-0.6, 12, 5.6), lens=21, fstop=16); cam.handheld(0.8)
    sfx(t0, "alarm", 0.35)


@S(51, 180, 186, "my teacher asked for my homework: hand out, eyebrow up")
def s51(t0, t1):
    klass(t0, t1, 0, "chalk_due.png")
    Q = teacher2(t0, t1, "bored", (1.6, 10.4, 0)); lips(Q, t0, t1); Q.act(t0 + 0.15, "reach", armR=(85, 4), armL=(20, 40), torso=(0, 6, 0)); Q.look(t0 + 0.4, 0, 14)
    cam = Cam(); ck(cam, t0, (3.4, 2.8, 5.2), (1.6, 10.4, 4.6), lens=26, fstop=7); ck(cam, t1, (2.4, 4.0, 5.0), (1.6, 10.4, 4.8), lens=28, fstop=7); cam.handheld(0.9)


@S(52, 186, 190, "My dog ate it: Eddie shrugs, Potato on the desk with a scrap in his teeth")
def s52(t0, t1):
    klass(t0, t1, 5, "chalk_due.png")
    E = desk_ed(t0, t1, "worried"); lips(E, t0, t1); E.act(t0 + 0.1, "shrug", armL=(55, 45), armR=(55, 45)); E.pose(t0, legL=(85, 3), legR=(85, -3))
    P = Potato(t0, (3.4, 7.3, 3.45), 170, 0.6); P.chomp(t0 + 0.3, 4, 0.2)
    h = half_sheet("hs52", "draw_robot", 1, 1.1, (0.1, -1.15, -0.4), P.body, rot=(80, 15, 0))
    cam = Cam(); ck(cam, t0, (2.6, 12.9, 5.4), (2.7, 6.0, 4.5), lens=25, fstop=8); ck(cam, t1, (2.8, 12.0, 5.2), (2.8, 6.0, 4.6), lens=26, fstop=8); cam.handheld(0.9)
    sfx(t0 + 0.3, "chomp", 0.6); sfx(t0 + 0.7, "chomp", 0.5)


@S(53, 190, None, "She believed me: Potato is eating her whole stack of papers, she nods slowly")
def s53(t0, t1):
    klass(t0, t1, 0, "chalk_due.png")
    Q = teacher2(t0, t1, "shock", (-0.6, 10.8, 0)); Q.look(t0, 22, 20); Q.face(t0 + 0.45, "bored"); Q.nod(t0 + 0.5, 2, 10, 3.5)
    box("td", (3.6, 2.2, 3.2), (2.7, 9.6, 1.6), mat("td_wood", hexc("#8a5634"), 0.6), 0.08)
    for k in range(5):
        sheet(f"st{k}", ("draw_cat", "draw_bike", "draw_robot")[k % 3], 1.2, (3.7, 9.2, 3.24 + k * 0.05), rot=(0, 0, k * 14 - 20))
    P = Potato(t0, (2.4, 9.3, 3.22), 5, 0.72); P.chomp(t0 + 0.15, 5, 0.2); P.big_eyes(t0, 1.1)
    h = half_sheet("hs53", "draw_bike", -1, 1.1, (0.0, -1.15, -0.85), P.body, rot=(80, -10, 0))
    for k in range(3):
        scraps(f"sc53{k}", (2.4, 8.4, 3.6), t0 + 0.15 + k * 0.25, 5, 0.6); sfx(t0 + 0.15 + k * 0.22, "chomp", 0.8)
    cam = Cam(); ck(cam, t0, (1.8, 0.6, 5.0), (1.2, 10.2, 4.3), lens=21, fstop=9); ck(cam, t1, (1.6, 1.8, 4.9), (1.2, 10.2, 4.4), lens=22, fstop=9); cam.handheld(0.9)
    sfx(t0 + 0.5, "rimshot", 0.6)
