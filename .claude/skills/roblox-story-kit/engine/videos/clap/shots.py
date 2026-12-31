"""clap: "In this town, when somebody claps, gravity turns off." Shots keyed to script words."""
from shotkit import *
from rbx import story
from rbx.story import *
from rbx.kitbag import *
from rbx.kitbag import _live, _obj

V = Video(__file__); story.bind(V)
CS = 1.25                          # Clyde's scale
SK = (0.0, 0.0, 60.0)              # centre of the sky shots


# ------------------------------------------------------------------ zero gravity
def tilt(o, t, rx=None, ry=None):
    for i, v in ((0, rx), (1, ry)):
        if v is not None:
            o.rotation_euler[i] = math.radians(v); o.keyframe_insert("rotation_euler", index=i, frame=F(t))


def lift(o, t0, t1, a, b, r0=(0, 0, 0), r1=(0, 0, 0), interp="LINEAR"):
    for t, p, r in ((t0, a, r0), (t1, b, r1)):
        o.location = p; o.rotation_euler = [math.radians(x) for x in r]; o.keyframe_insert("location", frame=F(t)); o.keyframe_insert("rotation_euler", frame=F(t)); set_interp(o, "location", F(t), interp); set_interp(o, "rotation_euler", F(t), interp)
    return o


def flo(ch, t0, t1, a, b, r0=0.0, r1=0.0, ry=(-10, 10), rx=(0, 0), arms=True, ease="LINEAR"):
    """A character drifts weightless from a to b, legs dangling, arms paddling out to the sides."""
    ch.pose(t0, loc=a, rot=r0, interp=ease); ch.pose(t1, loc=b, rot=r1, interp=ease); tilt(ch.root, t0, rx[0], ry[0]); tilt(ch.root, t1, rx[1], ry[1])
    ch.pose(t0, legL=(-16, 12), legR=(30, 10)); ch.pose((t0 + t1) / 2, legL=(30, 12), legR=(-14, 10)); ch.pose(t1, legL=(-6, 14), legR=(24, 12))
    if arms:
        flail(ch, t0, t1, 4.0)
    return ch


def at(ch, t, local):
    """World point of a character-local point at time t."""
    bpy.context.scene.frame_set(F(t)); bpy.context.view_layer.update(); return ch.root.matrix_world @ Vector(local)


def ring(name, p, t, s=1.0, face_cam=None, col="#ffffff"):
    """Shockwave: two expanding rings and short lines around p."""
    M = mat("shk" + col, hexc(col), 0.4, emit=hexc(col), estr=2.2)
    piv = empty(name, tuple(p)); piv.rotation_euler[2] = math.radians(face_cam or 0)
    for i, (r, d) in enumerate(((3.4, 0.0), (2.2, 0.05))):
        o = torus(f"{name}r{i}", 1.0, 0.045, (0, 0, 0), M, parent=piv, seg=36, ring=6); o.visible_shadow = False
        for dt, k in ((-0.03, 0.01), (0.03, 0.5 * s), (0.22, r * s), (0.27, 0.001)):
            o.scale = (k, k, k); o.keyframe_insert("scale", frame=F(t + d + dt))
    for i in range(10):
        a = i / 10 * math.tau + 0.2; o = box(f"{name}l{i}", (0.62 * s, 0.06, 0.12 * s), (0, 0, 0), M, 0, parent=piv, rot=(0, -math.degrees(a), 0)); o.visible_shadow = False
        for dt, u, k in ((-0.03, 0.4, 0.01), (0.04, 1.0, 1.0), (0.2, 2.1, 0.9), (0.26, 2.3, 0.001)):
            o.location = (math.cos(a) * u * s, 0, math.sin(a) * u * s); o.scale = (k,) * 3; o.keyframe_insert("location", frame=F(t + dt)); o.keyframe_insert("scale", frame=F(t + dt))


def hands(ch, col="#f1dfc6", s=0.72):
    """Real hands with fingers (palms face each other), so a clap reads."""
    M = mat("hand" + col, hexc(col), 0.5)
    for q, sh in ((1, ch.shL), (-1, ch.shR)):
        r = empty(f"{ch.name}hd{q}", (0, 0, -1.55), parent=sh, coll=ch.coll); r.scale = (s,) * 3
        box(f"{ch.name}pm{q}", (0.42, 1.15, 0.95), (0, 0, -0.45), M, 0.16, parent=r, coll=ch.coll)
        for k in range(4):
            box(f"{ch.name}fg{q}{k}", (0.32, 0.25, 0.85 - 0.12 * abs(k - 1.4)), (0, 0.43 - k * 0.285, -1.2), M, 0.12, parent=r, coll=ch.coll)
        box(f"{ch.name}th{q}", (0.32, 0.72, 0.3), (0, -0.72, -0.4), M, 0.13, parent=r, coll=ch.coll, rot=(-32, 0, 0))
    return ch


def clap(ch, t, s=1.0, up_=88, inn=-33, snd=True, wide=40, fx_=True, yaw=0, after=True):
    inn = -33          # the arm is (fwd, out, twist): with the arms forward only twist moves the hands sideways
    ch.pose(t - 0.2, armL=(up_, 0, wide), armR=(up_, 0, wide)); ch.pose(t - 0.02, armL=(up_, 0, inn), armR=(up_, 0, inn)); ch.pose(t + 0.12, armL=(up_, 0, inn), armR=(up_, 0, inn))
    if after:
        ch.pose(t + 0.34, armL=(up_ - 6, 0, inn + 30), armR=(up_ - 6, 0, inn + 30))
    if fx_:
        a = math.radians(up_); ring(f"{ch.name}rg{int(t * 100)}", at(ch, t, (0, -2.3 * math.sin(a) - 0.4, 3.55 - 2.3 * math.cos(a))), t, s, yaw)
    if snd:
        sfx(t, "clap")
    return ch


MC = ("#ff5fa2", "#39b8ff", "#ffb62e", "#6bd05a", "#a56bff")


def mittens(ch, col="#ff5fa2", s=1.0):
    """Big fluffy mittens."""
    M = mat("mtn" + col, hexc(col), 0.95); Mc = mat("mtn_c", hexc("#ffffff"), 0.95); rnd = random.Random(3)
    for q, sh in ((1, ch.shL), (-1, ch.shR)):
        r = empty(f"{ch.name}mt{q}", (0, 0, -1.7), parent=sh, coll=ch.coll); r.scale = (s,) * 3
        sphere(f"{ch.name}ma{q}", 0.82, (0, 0, -0.45), M, (0.92, 1.0, 1.08), parent=r, coll=ch.coll, seg=20); sphere(f"{ch.name}mb{q}", 0.36, (0, -0.8, -0.2), M, (1, 1, 1.2), parent=r, coll=ch.coll, seg=14)
        for i in range(16):
            v = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized(); sphere(f"{ch.name}mf{q}{i}", 0.25, (v.x * 0.64, v.y * 0.7, -0.45 + v.z * 0.76), M, parent=r, coll=ch.coll, seg=10)
        for i in range(8):
            a = i / 8 * math.tau; sphere(f"{ch.name}mw{q}{i}", 0.26, (math.cos(a) * 0.52, math.sin(a) * 0.52, 0.3), Mc, parent=r, coll=ch.coll, seg=10)
    return ch


def puffclap(ch, t, s=1.0, n=8, up_=88, snd=True, col="#ff5fa2"):
    ch.pose(t - 0.18, armL=(up_, 0, 34), armR=(up_, 0, 34)); ch.pose(t, armL=(up_, 0, -24), armR=(up_, 0, -24)); ch.pose(t + 0.08, armL=(up_, 0, -20), armR=(up_, 0, -20)); ch.pose(t + 0.26, armL=(up_, 0, 14), armR=(up_, 0, 14)); a = math.radians(up_)
    p = at(ch, t, (0, -2.4 * math.sin(a) - 0.7, 3.6 - 2.4 * math.cos(a))); M = mat("mtn" + col, hexc(col), 0.95); rnd = random.Random(int(t * 50))
    for i in range(n):
        b = i / n * math.tau; o = sphere(f"{ch.name}fl{int(t * 100)}{i}", rnd.uniform(0.09, 0.2) * s, tuple(p), M, seg=8)
        for dt, u, k in ((-0.02, 0, 0.01), (0.06, 0.8, 1), (0.42, 1.7, 0.8), (0.5, 1.75, 0.01)):
            o.location = tuple(p + Vector((math.cos(b) * u, -0.3 * u, math.sin(b) * u)) * s); o.scale = (k,) * 3; o.keyframe_insert("location", frame=F(t + dt)); o.keyframe_insert("scale", frame=F(t + dt))
    if snd:
        sfx(t, "puff")


def psrc(name, i, t0, t1, mode="scared", mit=True):
    c = D.collections.new(name); k = chars.kid(i, coll=c); k.pose(t0, loc=(0, 0, 0), rot=0); k.blink(t0, t1)
    if mit:
        mittens(k, MC[i % 5])
    k.face(t0, {"scared": "scream", "joy": "joy", "cheer": "joy"}[mode])
    if mode == "cheer":
        k.act(t0, "cheer"); k.jump(t0, 1.2, 0.45); k.jump(t0 + 0.55, 1.2, 0.45)
    else:
        k.pose(t0, legL=(-16, 12), legR=(30, 10)); k.pose(t1, legL=(26, 12), legR=(-10, 10)); flail(k, t0, t1, 4.0)
    return c


def swarm(t0, t1, pts, dz=1.0, mode="scared", mit=False, seed=1, spin_=30, u=(1.0, 1.0)):
    """Weightless townies at pts (instances), drifting dz higher over the shot. u scales their height."""
    S_ = [psrc(f"SW{mode}{j}{seed}", 900 + seed * 10 + j * 3, t0, t1, mode, mit) for j in range(3)]; rnd = random.Random(seed)
    for i, p in enumerate(pts):
        o = instance(f"sw{seed}_{i}", S_[i % 3], p); a = (rnd.uniform(-25, 25), rnd.uniform(-60, 60), rnd.uniform(-40, 40)); b = tuple(x + rnd.uniform(-spin_, spin_) for x in a)
        lift(o, t0, t1, (p[0], p[1], p[2] * u[0]), (p[0], p[1], p[2] * u[1] + dz), tuple(x * u[0] for x in a), tuple(x * u[1] for x in b))


# ------------------------------------------------------------------ props
def steve(name, loc=(0, 0, 0), s=1.0, rot=0.0, parent=None, tie=True, face_="happy"):
    """Steve the mosquito, facing -Y, about 1.6 units tall."""
    r = empty(name, loc, rot=(0, 0, rot), parent=parent); r.scale = (s,) * 3; Mb = mat("sv_b", hexc("#4b4560"), 0.5); Ml = mat("sv_l", hexc("#8f86ad"), 0.5); Mw = mat("sv_w", hexc("#ffffff"), 0.2); Mk = mat("sv_k", hexc("#101014"), 0.3); Mg = mat("sv_g", (0.85, 0.95, 1.0), 0.1, emit=(0.8, 0.92, 1.0), estr=0.35, alpha=0.5)
    sphere(name + "th", 0.34, (0, 0.05, 0), Mb, (1, 1, 1.05), parent=r, seg=18)
    for i in range(5):
        sphere(f"{name}ab{i}", 0.27 - i * 0.035, (0, 0.28 + i * 0.12, -0.24 - i * 0.2), Ml if i % 2 else Mb, parent=r, seg=14)
    sphere(name + "hd", 0.34, (0, -0.2, 0.46), Mb, parent=r, seg=18)
    for sx in (-1, 1):
        sphere(f"{name}e{sx}", 0.235, (sx * 0.2, -0.4, 0.58), Mw, parent=r, seg=18); sphere(f"{name}p{sx}", 0.11, (sx * 0.17, -0.59, 0.59), Mk, parent=r, seg=12); sphere(f"{name}pl{sx}", 0.035, (sx * 0.17 + 0.04, -0.685, 0.64), Mw, parent=r, seg=8)
        cyl(f"{name}an{sx}", 0.02, 0.45, (sx * 0.16, -0.25, 0.95), Mb, 6, rot=(10, sx * 24, 0), parent=r); sphere(f"{name}ab_{sx}", 0.05, (sx * 0.25, -0.29, 1.16), Mb, parent=r, seg=8)
        w_ = empty(f"{name}wh{sx}", (sx * 0.18, 0.18, 0.2), parent=r); sphere(f"{name}wg{sx}", 0.5, (sx * 0.62, 0.08, 0.12), Mg, (1.25, 0.08, 0.5), parent=w_, seg=18, rot=(0, -sx * 14, 0)); noise(w_, "rotation_euler", 1, 1.3, 1.1, 3 + sx)
        for k in range(3):
            cyl(f"{name}lg{sx}{k}", 0.026, 0.55, (sx * 0.44, -0.1 + k * 0.16, -0.12), Mk, 6, rot=(0, sx * 65, 0), parent=r); cyl(f"{name}lh{sx}{k}", 0.022, 0.55, (sx * 0.74, -0.1 + k * 0.16, -0.27), Mk, 6, rot=(0, -sx * 14, 0), parent=r)
    cyl(name + "ns", 0.045, 0.7, (0, -0.82, 0.3), Mk, 10, rot=(68, 0, 0), parent=r, r2=0.012)
    if tie:
        Mt = mat("sv_t", hexc("#ff2f45"), 0.4)
        for sx in (-1, 1):
            cyl(f"{name}bt{sx}", 0.13, 0.2, (sx * 0.12, -0.36, 0.13), Mt, 4, rot=(0, -sx * 90, 0), parent=r, r2=0.03)
        sphere(name + "bk", 0.05, (0, -0.38, 0.13), Mt, parent=r, seg=8)
    return r


def hover(o, t0, t1, p, amp=0.12, rate=5):
    t, k = t0, 0
    while t <= t1 + 0.1:
        o.location = (p[0] + amp * math.sin(k * 1.9), p[1], p[2] + amp * math.cos(k * 2.7)); o.keyframe_insert("location", frame=F(t)); t += 1 / rate; k += 1


def path(o, keys, interp="BEZIER"):
    for t, p in keys:
        o.location = p; o.keyframe_insert("location", frame=F(t)); set_interp(o, "location", F(t), interp)


def jar(name, loc=(0, 0, 0), s=1.0, lid=True):
    r = empty(name, loc); r.scale = (s,) * 3; Mg = mat("jar_g", (0.8, 0.95, 1.0), 0.05, alpha=0.07); Mm = mat("jar_l", hexc("#ffb21e"), 0.3, metal=0.4)
    g = cyl(name + "g", 0.92, 2.1, (0, 0, 0), Mg, 32, parent=r); g.visible_shadow = False
    for z in (-1.03, 1.03):
        torus(f"{name}t{z}", 0.92, 0.05, (0, 0, z), mat("jar_e", (0.85, 0.97, 1.0), 0.1, emit=(0.8, 0.95, 1), estr=0.3), parent=r, rot=(90, 0, 0), seg=30).visible_shadow = False
    for sx in (-1, 1):
        box(f"{name}gl{sx}", (0.07 if sx > 0 else 0.04, 0.03, 1.5), (sx * 0.72, -0.6, 0), mat("jar_e", (0.85, 0.97, 1.0), 0.1, emit=(0.8, 0.95, 1), estr=0.3), 0.01, parent=r).visible_shadow = False
    l = None
    if lid:
        l = empty(name + "lid", (0, 0, 1.2), parent=r); cyl(name + "l", 0.98, 0.32, (0, 0, 0), Mm, 28, parent=l)
        for i in range(5):
            sphere(f"{name}h{i}", 0.08, (math.cos(i * 1.26) * 0.45, math.sin(i * 1.26) * 0.45, 0.16), mat("sv_k", hexc("#101014"), 0.3), parent=l, seg=8)
    return r, l


def truck(name, loc=(0, 0, 0), rot=(0, 0, 0), s=1.0, parent=None):
    """Ice cream truck, long side facing -Y."""
    r = empty(name, loc, rot=rot, parent=parent); r.scale = (s,) * 3; Mw = mat("tk_w", hexc("#fff6fa"), 0.35); Mp = mat("tk_p", hexc("#ff7fb8"), 0.35); Mk = mat("tire", hexc("#111111"), 0.7); Mb = mat("tk_g", hexc("#8fd6f5"), 0.1, emit=hexc("#8fd6f5"), estr=0.3)
    box(name + "b", (6.4, 3.4, 4.2), (-0.6, 0, 3.0), Mw, 0.25, parent=r); box(name + "s", (6.5, 3.5, 1.1), (-0.6, 0, 1.4), Mp, 0.15, parent=r); box(name + "c", (2.2, 3.3, 2.6), (3.6, 0, 2.1), Mp, 0.3, parent=r); box(name + "ws", (0.1, 2.7, 1.1), (4.68, 0, 2.7), Mb, 0.05, parent=r)
    box(name + "wn", (2.8, 0.1, 1.5), (-0.9, -1.72, 3.7), Mb, 0.06, parent=r); card(name + "sg", 3.8, 1.09, (-0.8, -1.79, 2.2), img_mat("ice_sign", os.path.join(TEX, "ice_sign.png"), 0.5), "-Y", parent=r)
    for i in range(6):
        box(f"{name}aw{i}", (0.55, 1.1, 0.1), (-2.3 + i * 0.56, -2.15, 4.55), Mp if i % 2 else Mw, 0.03, parent=r, rot=(22, 0, 0))
    for sy in (-1, 1):
        for x in (-2.4, 3.2):
            cyl(f"{name}w{sy}{x}", 0.8, 0.5, (x, sy * 1.6, 0.8), Mk, 20, rot=(90, 0, 0), parent=r); cyl(f"{name}wc{sy}{x}", 0.35, 0.54, (x, sy * 1.6, 0.8), Mw, 14, rot=(90, 0, 0), parent=r)
    cyl(name + "cn", 0.12, 1.9, (-0.6, 0, 6.0), mat("waffle", hexc("#d99a4a"), 0.7), 18, parent=r, r2=0.85); sphere(name + "sc", 1.05, (-0.6, 0, 7.3), mat("scp1", hexc("#ff9ac8"), 0.5), parent=r, seg=20); sphere(name + "s2", 0.8, (-0.6, 0, 8.4), mat("scp2", hexc("#fff0b8"), 0.5), parent=r, seg=18); sphere(name + "ch", 0.28, (-0.6, 0, 9.3), mat("cherry", hexc("#d9202a"), 0.25), parent=r, seg=12)
    return r


def tub(name, t0, t1, loc=(0, 0, 0), s=1.0, rot=(0, 0, 0), parent=None, expr="joy", gran=True, bub=26):
    """Clawfoot bathtub full of bubbles with Grandma in it (shower cap, brush). Returns (root, Grandma)."""
    r = empty(name, loc, rot=rot, parent=parent); r.scale = (s,) * 3; Mw = mat("tub_w", hexc("#ffffff"), 0.15, coat=0.6); Mg = mat("tub_g", hexc("#ffc62a"), 0.25, metal=0.7); Mb = mat("tub_b", hexc("#f3fbff"), 0.12, emit=hexc("#dff4ff"), estr=0.25); Mt = mat("tub_t", hexc("#39c5d8"), 0.35)
    box(name + "b", (5.4, 2.9, 1.9), (0, 0, 1.35), Mt, 0.6, parent=r, seg=6); box(name + "r", (5.8, 3.3, 0.36), (0, 0, 2.3), Mw, 0.17, parent=r, seg=5); box(name + "wt", (5.0, 2.5, 0.2), (0, 0, 2.42), mat("tub_wt", hexc("#8fdcff"), 0.05), 0.05, parent=r)
    for sx in (-1, 1):
        for sy in (-1, 1):
            sphere(f"{name}f{sx}{sy}", 0.3, (sx * 1.9, sy * 0.95, 0.3), Mg, (1, 1, 1.1), parent=r, seg=12)
    cyl(name + "tp", 0.13, 1.2, (2.7, 0, 2.9), Mg, 12, parent=r); cyl(name + "tq", 0.13, 0.9, (2.35, 0, 3.4), Mg, 12, rot=(0, 90, 0), parent=r)
    rnd = random.Random(8)
    for i in range(bub):
        sphere(f"{name}u{i}", rnd.uniform(0.24, 0.52), (rnd.uniform(-2.3, 2.3), rnd.uniform(-1.15, 1.0), 2.5 + rnd.uniform(0, 0.25)), Mb, parent=r, seg=12)
    G = None
    if gran:
        G = _live(chars.Char("GranT", skin="#f2dcc8", shirt="#ff5a8a", pants="#ff5a8a", hair="none", face="girl", sleeves="none", extras=("glasses",)), t0, t1, expr); G.root.parent = r; G.root.location = (-0.3, 0.1, 0.1); G.pose(t0, loc=(-0.3, 0.1, 0.1), rot=0, armR=(150, 24), armL=(40, 50))
        for h in (G.hpL, G.hpR):
            for o in list(h.children):
                D.objects.remove(o, do_unlink=True)
        Mc = mat("cap_p", hexc("#7fe0ff"), 0.4); sphere("shcap", 0.8, (0, 0.08, 0.5), Mc, (1.05, 1.05, 0.72), parent=G.head, coll=G.coll, seg=24)
        for i in range(14):
            a = i / 14 * math.tau; sphere(f"shc{i}", 0.13, (math.cos(a) * 0.72, 0.05 + math.sin(a) * 0.72, 0.42), mat("cap_w", hexc("#ffffff"), 0.6), parent=G.head, coll=G.coll, seg=8)
        cyl("brs", 0.09, 1.7, (0, -0.2, -1.9), mat("wood_br", hexc("#c98a4a"), 0.6), 10, rot=(70, 0, 0), parent=G.shR, coll=G.coll); box("brh", (0.6, 0.35, 0.8), (0, -0.95, -1.66), mat("cap_w", hexc("#ffffff"), 0.6), 0.1, parent=G.shR, coll=G.coll, rot=(70, 0, 0))
    return r, G


def netbag(name, t0, t1, loc=(0, 0, 0), s=1.0, loot=True, rot=(0, 0, 0), gran=False, r_=3.0):
    """The giant net: rope mesh ball, drawn shut at the top (root = the knot). Optional loot inside."""
    r = empty(name, loc, rot=rot); r.scale = (s,) * 3; M = mat("net_r", hexc("#e8c98a"), 0.85)
    o = sphere(name + "m", r_, (0, 0, -r_ - 0.4), M, (1, 1, 1.08), parent=r, seg=18); md = o.modifiers.new("w", "WIREFRAME"); md.thickness = 0.13
    cyl(name + "k", 0.5, 0.9, (0, 0, -0.2), M, 14, parent=r, r2=0.25); torus(name + "kt", 0.42, 0.12, (0, 0, -0.3), mat("net_k", hexc("#c8261e"), 0.6), parent=r, rot=(90, 0, 0)); z = -r_ - 0.4
    if loot:
        lo = -0.55 if gran else 0
        for i, (p, k) in enumerate((((-1.5, -1.2, z - 0.9), 0.8), ((0.2, -1.7, z - 1.5), 0.85), ((1.7, -0.9, z - 1.0), 0.75), ((-0.6, 0.8, z - 1.2), 0.9))):
            bag(f"{name}b{i}", r, (p[0], p[1] + (0.5 if gran else 0), p[2] + lo), k * (0.85 if gran else 1))
        truck(name + "tk", (0.5, 0.9, z - 0.7), (0, -24, 14), 0.36, r)
        b_ = bus(name + "bs", (0, 0, 0), (0, 0, 0), 0.24); b_.parent = r; b_.location = (-0.9, 0.7, z + 1.1); b_.rotation_euler = (0.3, 0.5, 0.4)
        if gran:
            tub(name + "tb", t0, t1, (0.1, -1.55, z - 0.35), 0.56, (0, 10, 0), r, "angry", bub=16)
    return r


def rope(name, a, b, r=0.07):
    """Straight rope between two world points."""
    a, b = Vector(a), Vector(b); d = b - a; o = cyl(name, r, d.length, tuple((a + b) / 2), mat("net_r", hexc("#e8c98a"), 0.85), 8); o.rotation_mode = "QUATERNION"; o.rotation_quaternion = d.to_track_quat("Z", "Y"); return o


def clyde(t0, t1, expr="smug", p=ST, rot=0.0, jets=True, name="Clyde"):
    """Clapping Clyde: purple flight suit, goggles, jetpack, enormous white hands."""
    C = _live(chars.Char(name, skin="#e6bd98", shirt="#7a35d8", pants="#33205e", hair="slick", hair_color="#1b1420", face="villain", sleeves="long", vneck="#ffd23a", scale=CS), t0, t1, expr); C.pose(t0, loc=p, rot=rot); hands(C, "#ffffff", 1.05); H = C.head; cl = C.coll
    Mr, Ms, My = mat("jp_r", hexc("#e8262e"), 0.3, coat=0.4), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), mat("jp_y", hexc("#ffd23a"), 0.4)
    cyl("gg_b", 0.72, 0.16, (0, 0.04, 0.6), mat("gg_k", hexc("#1b1b22"), 0.5), 28, parent=H, coll=cl)
    for sx in (-1, 1):
        cyl(f"gg{sx}", 0.27, 0.2, (sx * 0.29, -0.76, 0.62), My, 20, rot=(80, 0, 0), parent=H, coll=cl); cyl(f"ggl{sx}", 0.2, 0.22, (sx * 0.29, -0.78, 0.62), mat("gg_l", hexc("#39e0ff"), 0.05, emit=hexc("#39e0ff"), estr=0.5), 20, rot=(80, 0, 0), parent=H, coll=cl)
        cyl(f"jpt{sx}", 0.52, 2.1, (sx * 0.62, 1.0, 1.1), Mr, 22, parent=C.hip, coll=cl); sphere(f"jpn{sx}", 0.52, (sx * 0.62, 1.0, 2.15), My, (1, 1, 1.1), parent=C.hip, coll=cl, seg=18); cyl(f"jpz{sx}", 0.5, 0.5, (sx * 0.62, 1.0, -0.1), Ms, 18, parent=C.hip, coll=cl, r2=0.32)
        box(f"jps{sx}", (0.26, 0.1, 2.0), (sx * 0.62, -0.53, 1.0), mat("gg_k", hexc("#1b1b22"), 0.5), 0.02, parent=C.hip, coll=cl)
        if jets:
            for nm, rr, L_, c in (("a", 0.42, 2.4, "#ff6a12"), ("b", 0.24, 1.6, "#ffe27a")):
                f = cyl(f"jf{nm}{sx}", 0.03, L_, (sx * 0.62, 1.0, -0.35 - L_ / 2), mat("jf" + c, hexc(c), 0.5, emit=hexc(c), estr=2.6), 14, parent=C.hip, coll=cl, r2=rr); f.visible_shadow = False; f.keyframe_insert("scale", frame=F(t0)); noise(f, "scale", 2, 0.5, 1.6, sx + 5)
    box("jpm", (0.5, 0.5, 1.4), (0, 0.85, 1.1), Ms, 0.08, parent=C.hip, coll=cl)
    return C


def emit_off(*obs):
    for o in obs:
        for c in o.children_recursive:
            c.visible_shadow = False


def clouds_past(t0, t1, dz, seed=3, n=9, c=SK, xr=(6, 15), y=(4, 26), s=(0.7, 1.5)):
    """Clouds streaming by (dz > 0 = up, so the subject seems to fall)."""
    rnd = random.Random(seed)
    for i in range(n):
        x = rnd.uniform(*xr) * (-1) ** i; o = W.cloud(f"cp{i}", (0, 0, 0), rnd.uniform(*s), None, seed * 7 + i); y_ = rnd.uniform(*y); z0 = c[2] - (dz * 0.62 if dz > 0 else dz * 0.38) + rnd.uniform(-14, 14)
        path(o, ((t0, (c[0] + x, c[1] + y_, z0)), (t1, (c[0] + x, c[1] + y_, z0 + dz))), "LINEAR")


def skyset(power=4.0, n=16, seed=4):
    W.sky(1.0); W.sun(power, rot=(50, 0, 24)); cloud_ring(SK, n=n, seed=seed, r0=26)


def slines(t0, t1, c, n=14, dz=26, seed=2):
    """Speed lines streaming upward."""
    rnd = random.Random(seed); M = mat("spdl", (1, 1, 1), 0.5, emit=(1, 1, 1), estr=0.9)
    for i in range(n):
        x, y, z = c[0] + rnd.uniform(2.6, 7) * (-1) ** i, c[1] + rnd.uniform(-3, 8), c[2] + rnd.uniform(-26, 4); o = box(f"sl{i}", (0.06, 0.06, 3.4), (0, 0, 0), M, 0); o.visible_shadow = False; path(o, ((t0, (x, y, z)), (t1, (x, y, z + dz))), "LINEAR")


def chaos(t0, t1, u0, u1, ed_=True, extra=True, spin_=1.0):
    """The whole street weightless. u = how far up everything has floated (0 = on the ground, 1 = frame 0 of the video)."""
    street()
    B = bus("cbus", (0, 0, 0), s=0.9); lift(B, t0, t1, (-4.6, -21, 10.5 * u0), (-4.2, -21, 10.5 * u1), (8 * u0, -24 * u0, 12), (10 * u1, -28 * u1, 14))
    r, G = tub("ctub", t0, t1, (0, 0, 0), 0.85); lift(r, t0, t1, (4.4, -28, 9.0 * u0), (4.2, -28, 9.0 * u1 + 0.2), (0, 16 * u0, -8), (0, 20 * u1, -10)); G.wiggle(t0, t1, "armR", (16, 14), 4, (150, 24))
    d = W.dog("cdog", (0, 0, 0)); lift(d, t0, t1, (-3.7, -34.5, 5.6 * u0), (-3.9, -34.5, 5.6 * u1 + 0.3), (0, 40 * u0, 30), (20 * u1, 62 * u1, 44))
    c = W.car("ccar", (0, 0, 0), "#39a8ff"); lift(c, t0, t1, (8, -17, 5.0 * u0), (8, -17, 5.0 * u1), (12 * u0, 14 * u0, 60), (16 * u1, 18 * u1, 64))
    swarm(t0, t1, [(-1.2, -26, 13.5), (2.4, -23, 15.5), (-5.0, -28, 3.6), (5.0, -31, 2.8), (0.8, -24, 6.8)], 0.4, "scared", False, 1, 24, (u0, u1))
    if ed_:
        E = ed(t0, t1, "panic", ST, 0); flo(E, t0, t1, (0.4, -38.6, 1.2 + 1.6 * (u0 - 0.85)), (-0.1, -40.0, 1.9), 8, -6, (-18 * u0, 16 * u1), (4, -6)); E.face(t0, "scream"); return E


# ================================================================== HOOK
@S(1, 0, 5, "HOOK: the whole street is weightless, Eddie tumbles at the lens")
def s01(t0, t1):
    chaos(t0, t1, 0.85, 1.0)
    cam = Cam(); ck(cam, t0, (1.0, -51.0, 3.2), (0.2, -34, 6.3), 20, 16); ck(cam, t1, (0.2, -50.2, 3.6), (0, -34, 6.2), 21, 16); cam.crash(t0, 16.5, 20, 0.2); cam.handheld(1.6)
    sfx(0.0, "whoosh"); sfx(0.05, "gasp", 0.8); sfx(0.4, "bus" if False else "creak", 0.6)


@S(2, 5, 6, "claps: two hands, one shockwave")
def s02(t0, t1):
    street(); L = leo2(t0, t1, "grin", ST, 0); hands(L, "#d9b48f", 0.95); clap(L, t0 + 0.2, 1.1, 92, -38)
    cam = Cam(); cam.push(t0, t1, (0, -36.0, 3.9), 9.4, 7.6, yaw=10, pitch=6, lens=26, fstop=8); cam.crash(t0 + 0.2, 26, 30, 0.07); cam.handheld(1.4)


@S(3, 6, 9, "gravity turns off: everything lets go of the ground")
def s03(t0, t1):
    chaos(t0, t1, 0.0, 0.62, False); M = mom(t0, t1, "gasp", (-1.4, -37, 0), 10); flo(M, t0, t1, (-1.4, -37, 0), (-1.7, -37, 3.6), 10, 18, (0, -20)); K = dad3(t0, t1, "shock", (2.2, -36, 0), -10); flo(K, t0, t1, (2.0, -36, 0), (2.2, -36, 2.6), -10, -24, (0, 26))
    cam = Cam(); ck(cam, t0, (0.8, -51.5, 1.2), (0, -32, 3.8), 20, 16); ck(cam, t1, (0.2, -51.0, 1.4), (0, -32, 6.6), 20, 16); cam.handheld(1.4)
    sfx(t0 + 0.05, "rise", 0.8); sfx(t0 + 0.2, "teleport", 0.4)


@S(4, 9, 16, "And I just beat a bank robber: Clyde and a net full of the town, falling")
def s04(t0, t1):
    skyset(); clouds_past(t0, t1, 60, 5); slines(t0, t1, SK, dz=40); C = clyde(t0, t1, "panic", SK, 0, jets=False); flo(C, t0, t1, (0, 0, 59.6), (0.3, 0, 60.4), -10, 10, (-10, 12), (8, 2)); C.face(t0, "scream"); flail(C, t0, t1, 7)
    N = netbag("nb", t0, t1, (0, 0, 0), 1.0); lift(N, t0, t1, (0.6, 1.0, 59.4), (-0.3, 1.0, 60.0), (0, -8, 0), (0, 10, 20))
    cam = Cam(); ck(cam, t0, (1.4, -17.5, 64.5), (0, 0, 60.6), 20, 14); ck(cam, t1, (-0.8, -15.6, 65.5), (0, 0, 61.0), 21, 14); cam.crash(t0, 16, 20, 0.14); cam.handheld(2.6)
    sfx(t0, "jet", 0.7); sfx(t0 + 0.1, "wind", 0.9); sfx(T(14), "alarm" if False else "gasp", 0.6)


@S(5, 16, 19, "with one mosquito!: Steve, hero shot, bow tie and all")
def s05(t0, t1):
    street(); E = ed(t0, t1, "grin", (-0.4, -31.5, 0), 4); E.pose(t0, armL=(170, 30), armR=(170, 30)); p = (0.1, -38.4, 4.0); v = steve("sv", p, 1.35); hover(v, t0, t1, p, 0.09); sparkle("sp5", (0.1, -37.4, 4.2), T(18), 1.0, 12)
    cam = Cam(); cam.push(t0, t1, (0.1, -38.4, 4.1), 6.4, 4.7, yaw=12, pitch=-4, lens=25, fstop=5, yaw1=-8); cam.crash(T(18), 23, 26, 0.1); cam.handheld(1.0)
    sfx(t0, "buzz"); sfx(T(18), "ding", 0.7)


# ================================================================== RULE
@S(6, 19, 23, "You see, clap once: Eddie claps")
def s06(t0, t1):
    street(); E = ed(t0, t1, "smile", ST, 0); hands(E); E.pose(t0, armL=(40, 40), armR=(40, 40)); tc = T(22) + 0.02; clap(E, tc, 1.3, 86, -40); E.face(tc, "joy")
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.1), 11.4, 9.4, yaw=-8, pitch=2, lens=24, fstop=7, yaw1=4); cam.crash(tc, 24, 27, 0.08); cam.handheld(1.0)


@S(7, 23, 25, "everything floats: Eddie, Leo, the bins, the pizza")
def s07(t0, t1):
    street(); E = ed(t0, t1, "joy", ST, 0); flo(E, t0, t1, (-1.3, -35, 0.6), (-1.6, -35, 4.0), 10, 22, (0, -26)); L = leo2(t0, t1, "gasp", (2, -33, 0)); flo(L, t0, t1, (2.0, -33, 0.3), (2.4, -33, 5.6), -10, -30, (0, 48)); L.face(t0, "joy")
    c = empty("can", (0, 0, 0)); cyl("can1", 0.95, 2.4, (0, 0, 1.2), mat("can", hexc("#8b95a1"), 0.35, metal=0.6), 20, parent=c, r2=1.05); lift(c, t0, t1, (-4.2, -31, 0), (-4.4, -31, 6.4), (0, 0, 0), (40, 50, 30))
    b = bus("bs7", (0, 0, 0), s=0.8); lift(b, t0, t1, (0, -22, 1.0), (0.6, -22, 10), (0, 0, 0), (4, 14, 8))
    cam = Cam(); ck(cam, t0, (0.6, -49.5, 1.8), (0.2, -33, 4.4), 20, 14); ck(cam, t1, (0, -49.5, 2.0), (0.1, -33, 7.2), 20, 14); cam.handheld(1.3)
    sfx(t0, "rise", 0.7); sfx(t0 + 0.1, "whoosh", 0.6)


@S(8, 25, 27, "Clap again: Leo, upside down in the air")
def s08(t0, t1):
    street(); L = leo2(t0, t1, "grin", ST); hands(L, "#d9b48f", 0.8); flo(L, t0, t1, (0, -34, 10.6), (0, -34, 10.9), 0, 8, (176, 186), arms=False); tc = T(25) + 0.04; clap(L, tc, 1.2, 88, -40); b = bus("bs8", (4, -18, 12), (10, 20, 10), 0.8)
    cam = Cam(); cam.push(t0, t1, (0, -34.6, 6.9), 10.4, 9.2, yaw=6, pitch=-6, lens=23, fstop=8); cam.crash(tc, 23, 26, 0.07); cam.handheld(1.0)


@S(9, 27, 31, "it all comes down: crash, bus, bins, two boys in a heap")
def s09(t0, t1):
    street(); th = T(30) - 0.02; E = ed(t0, t1, "panic", ST); flo(E, t0, th, (-1.6, -35.5, 8.5), (-1.6, -35.5, 0.2), 0, 0, (-10, -20)); E.pose(th, loc=(-1.6, -35.5, -0.6), torso=(0, 30, 0), legL=(80, 40), legR=(80, 40), armL=(30, 80), armR=(30, 80)); tilt(E.root, th, 0, 0); E.face(th, eyes="closed", mouth="grimace_wide"); stars_ring(E, th, t1 + 0.3)
    L = leo2(t0, t1, "panic", ST); flo(L, t0, th + 0.08, (2.2, -34.5, 11), (2.2, -34.5, 0.2), 0, 0, (30, 10)); L.pose(th + 0.08, loc=(2.2, -34.5, -0.7), legL=(80, 40), legR=(80, 40), torso=(0, 20, 8), armL=(30, 80), armR=(30, 80)); tilt(L.root, th + 0.08, 0, 0); L.face(th + 0.08, "cry")
    b = bus("bs9", (0, 0, 0), s=0.9); lift(b, t0, th - 0.05, (0, -23, 14), (0, -23, 0), (0, -20, 0), (0, 0, 0)); dust("d9", (0, -26, 0.4), th - 0.03, 1.5, 10); dust("d9b", (0, -36, 0.2), th, 0.5, 9)
    cam = Cam(); ck(cam, t0, (0.4, -50, 2.4), (0.2, -33, 7.4), 20, 14); ck(cam, th, (0.3, -49.6, 2.8), (0.2, -34, 3.6), 21, 14); ck(cam, t1, (0.2, -48.4, 2.8), (0.2, -34, 3.2), 21, 14); cam.handheld(2.2)
    sfx(t0, "deflate", 0.5); sfx(th - 0.04, "crash"); sfx(th + 0.02, "boom", 0.8); sfx(th + 0.1, "bonk", 0.7)


# ================================================================== EXAMPLES
def club():
    W.comedy_club()
    for o in list(D.objects):
        if o.name.startswith(("cl_net", "cl_mic", "cl_sign")) and o.type != "LIGHT":
            D.objects.remove(o, do_unlink=True)
    light("clk", "AREA", (0, -8, 10), 2600, (1.0, 0.94, 0.85), 8, target=(0, 4, 3))


@S(10, 31, 36, "So at the school play: Eddie is the tree")
def s10(t0, t1):
    club(); E = ed(t0, t1, "joy", (0, 4.2, 1.2), 0, shirt="#7a4a2a", pants="#7a4a2a", bolt=None, vneck=None); Mg = mat("leaf", hexc("#3fa53a"), 0.8)
    for i in range(13):
        a = math.radians(-50 + i * 280 / 12); sphere(f"lf{i}", 0.62, (math.cos(a) * 1.15, 0.25, 0.15 + math.sin(a) * 1.1), Mg, parent=E.head, coll=E.coll, seg=14)
    for i, (x, z) in enumerate(((-1.1, 0.9), (1.15, 0.6), (0.3, 1.45))):
        sphere(f"ap{i}", 0.22, (x, -0.4, z), mat("apple", hexc("#e02a2a"), 0.3), parent=E.head, coll=E.coll, seg=12)
    E.pose(t0, armL=(20, 100), armR=(20, 100)); E.pose((t0 + t1) / 2, armL=(20, 82), armR=(20, 118), torso=(0, 0, 8)); E.pose(t1, armL=(20, 116), armR=(20, 84), torso=(0, 0, -8))
    K = townie(12, t0, t1, "joy", scale=0.9); K.pose(t0, loc=(-3.5, 5.2, 1.2), rot=24, armR=(150, 30)); top_hat("crw", K.head, (0, 0, 0.62), 0.6, K.coll); Q = townie(4, t0, t1, "smile", scale=0.9); Q.pose(t0, loc=(3.6, 5.2, 1.2), rot=-24, armL=(90, 40))
    cam = Cam(); cam.push(t0, t1, (0, 4, 5.2), 13.5, 11.4, yaw=-6, pitch=0, lens=21, fstop=9, yaw1=4); cam.handheld(0.9)
    sfx(t0, "sparkle", 0.6)


@S(11, 36, 38, "we snap: a dead serious audience, snapping")
def s11(t0, t1):
    club(); box("cl_bw", (24, 0.5, 14), (0, -13, 7), mat("cl_bwm", hexc("#5b2233"), 0.9), 0); light("clz", "AREA", (0, 3, 9), 420, (1.0, 0.94, 0.86), 7, target=(0, -6, 3)); W2.seated_audience(t0, t1, 1, 5, (0, -9.6), mode="stare")
    for i, (mk, x, y) in enumerate(((mom, 2.9, -6.6), (dad3, 0, -5.4), (leo2, -2.9, -6.6))):
        K = mk(t0, t1, "bored", (x, y, 0), 180); K.face(t0, eyes="half", mouth="flat"); hands(K, ("#f1dfc6", "#efd9c0", "#d9b48f")[i], 0.75); t, k = t0, 0
        while t < t1 + 0.1:
            K.pose(t, armR=(140 - 16 * (k % 2), 30), armL=(6, 4), head=(0, 6 * (k % 2), 0)); t += 0.13; k += 1
    cam = Cam(); cam.push(t0, t1, (0, -5.2, 4.2), 11.7, 10.8, yaw=180, pitch=2, lens=22, fstop=8, yaw1=176); cam.handheld(0.7)
    sfx(T(37), "snap"); sfx(T(37) + 0.22, "snap", 0.9); sfx(T(37) + 0.42, "snap", 0.8)


def pitch():
    street(); box("pt", (70, 30, 0.12), (0, -36, 0.1), mat("grass2", hexc("#4fa83f"), 0.95), 0); Mw = mat("goal_w", hexc("#ffffff"), 0.4); My = mat("post_y", hexc("#ffd21a"), 0.35)
    for i in range(-4, 5):
        box(f"yl{i}", (0.25, 26, 0.14), (i * 5, -36, 0.12), Mw, 0)
    cyl("gp0", 0.25, 4, (0, -22, 2), My, 14); cyl("gp1", 0.22, 8, (0, -22, 4), My, 14, rot=(0, 90, 0))
    for sx in (-1, 1):
        cyl(f"gp2{sx}", 0.2, 9, (sx * 4, -22, 8.4), My, 14)


def fball(name, loc=(0, 0, 0), s=1.0):
    r = empty(name, loc); r.scale = (s,) * 3; sphere(name + "b", 0.6, (0, 0, 0), mat("fbl", hexc("#8a4420"), 0.6), (1.6, 1, 1), parent=r, seg=22); Mw = mat("goal_w", hexc("#ffffff"), 0.4)
    box(name + "s", (0.8, 0.06, 0.1), (0, -0.59, 0.12), Mw, 0.02, parent=r)
    for k in range(4):
        box(f"{name}l{k}", (0.06, 0.08, 0.32), (-0.3 + k * 0.2, -0.59, 0.12), Mw, 0.01, parent=r)
    for sx in (-1, 1):
        cyl(f"{name}c{sx}", 0.44, 0.1, (sx * 0.62, 0, 0), Mw, 20, rot=(0, 90, 0), parent=r)
    return r


@S(12, 38, 42, "My dad clapped at: Dad in the bleachers, face paint, big clap")
def s12(t0, t1):
    pitch(); Mb = mat("blch", hexc("#3f7fd9"), 0.5)
    for i in range(4):
        box(f"bl{i}", (26, 2.4, 1.2 + i * 1.5), (0, -33 + i * 2.4, (1.2 + i * 1.5) / 2), Mb, 0.05)
    c = [psrc(f"AU{j}", 700 + j, t0, t1, "cheer", False) for j in range(3)]
    for k in range(8):
        instance(f"au{k}", c[k % 3], (-8.6 + (k % 4) * 5.6 + (k // 4) * 1.4, -30.4 + (k // 4) * 2.4, 2.7 + (k // 4) * 1.5), (0.9,) * 3)
    Q = dad3(t0, t1, "joy", (0, -33.6, 1.2), 0); hands(Q, "#efd9c0", 1.0); tc = T(40) + 0.08; clap(Q, tc, 1.4, 92, -38); Q.face(tc, "joy")
    cam = Cam(); cam.push(t0, t1, (0, -34, 5.2), 11.6, 9.6, yaw=8, pitch=0, lens=23, fstop=7, yaw1=-3); cam.crash(tc, 23, 26, 0.07); cam.handheld(1.2)
    sfx(t0, "cheer", 0.6)


@S(13, 42, 45, "a football game: the players float off, the ball keeps going up")
def s13(t0, t1):
    pitch(); cols = (("#e8262e", "#ffffff"), ("#ffd23a", "#2456c8"), ("#e8262e", "#ffffff"))
    for i, (x, y, z) in enumerate(((-2.8, -35, 2.4), (2.6, -34, 3.6), (0.2, -30, 1.4))):
        K = townie(20 + i, t0, t1, "scream", shirt=cols[i][0], pants=cols[i][1], hair="helmet", hair_color=cols[i][0]); flo(K, t0, t1, (x, y, z), (x * 1.25, y, z + 3.4), (-20, 20, 0)[i], (30, -40, 60)[i], ((-20, -70), (20, 80), (0, 30))[i])
    b = fball("fb", s=1.35); lift(b, t0, t1, (0.6, -36, 3.0), (0.2, -38, 13.5), (0, -30, 0), (0, -400, 60))
    cam = Cam(); ck(cam, t0, (0.4, -49, 1.6), (0, -34, 5.0), 20, 14); ck(cam, t1, (0.2, -49, 1.6), (0, -34, 9.6), 20, 14); cam.handheld(1.4)
    sfx(t0 + 0.05, "whoosh"); sfx(t0 + 0.2, "rise", 0.7)


@S(14, 45, 52, "Now the ball is on the moon: it lands on a pile of other balls")
def s14(t0, t1):
    W2.moon(); light("mn", "SUN", (0, 0, 40), 3.6, (1, 0.98, 0.94), 1, rot=(52, 0, 28)); th = T(51) - 0.1; b = fball("fb", s=1.25); path(b, ((t0, (1.6, -2, 15)), (th, (0, -1.2, 3.1)), (th + 0.14, (-0.1, -1.4, 3.6)), (th + 0.28, (-0.2, -1.6, 3.1)))); krot(b, t0, ry=-160); krot(b, th + 0.28, ry=12)
    cols = ("#ffffff", "#ff8a1e", "#d8f02a", "#39a8ff", "#e8262e", "#ffffff", "#ff8a1e", "#ff5fa2")
    for i, (x, y, z, r) in enumerate(((-1.6, 0, 1.0, 1.0), (0.4, 0, 1.0, 1.0), (2.3, 0.2, 0.9, 0.95), (-0.6, -0.2, 2.5, 0.8), (1.3, 0.1, 2.35, 0.75), (-3.4, -1.0, 0.6, 0.6), (3.6, -1.6, 0.6, 0.6), (0.3, -2.2, 0.5, 0.5))):
        sphere(f"bl{i}", r, (x, y, z), mat("bal" + cols[i], hexc(cols[i]), 0.45), seg=22); torus(f"bt{i}", r * 1.0, 0.045, (x, y, z), mat("fbk", hexc("#1d1d24"), 0.5), rot=(0, 0, 40 * i), seg=28)
    cam = Cam(); ck(cam, t0, (0.8, -15.5, 2.2), (0.4, 0, 6.4), 20, 14); ck(cam, th, (0.4, -14.6, 2.2), (0.2, 0, 4.2), 21, 14); ck(cam, t1, (0, -13.6, 2.2), (0.1, 0, 3.8), 21, 14); cam.handheld(0.6)
    sfx(t0, "wind", 0.4); sfx(th, "bonk"); sfx(th + 0.14, "bonk", 0.4)


def ban(loc, s=1.0):
    r = empty("ban", loc); r.scale = (s,) * 3; cyl("bn_p", 0.16, 9, (0, 0.1, 4.5), mat("lamp_pole", hexc("#2b3038"), 0.4, metal=0.6), 12, parent=r); box("bn_b", (4.3, 0.14, 5.2), (0, 0.02, 7.4), mat("bn_e", hexc("#ffffff"), 0.4), 0.05, parent=r); card("bn_c", 4.2, 5.13, (0, -0.07, 7.4), img_mat("no_mosq", os.path.join(TEX, "no_mosquito.png"), 0.5, emit=0.15), "-Y", parent=r); return r


@S(15, 52, 58, "And mosquitoes are against the law: the sign slams down, a cop arrests one")
def s15(t0, t1):
    street(); r = ban((1.7, -31, 0), 0.92); ts = T(53) + 0.05; path(r, ((t0, (1.7, -31, 9)), (ts, (1.7, -31, 0)), (ts + 0.08, (1.7, -31, 0.4)), (ts + 0.16, (1.7, -31, 0)))); dust("dbn", (1.7, -31.5, 0.2), ts, 0.4)
    C = cop(1, t0, t1, "angry", (-2.0, -34, 0), 14); hands(C, "#d9b48f", 0.7); C.pose(t0, armR=(20, 20)); C.act(T(55), "point", armR=(130, 20), armL=(40, 40)); C.face(T(55), "shout"); lips(C, T(55), t1, "shout"); v = steve("svb", (-0.2, -36.4, 2.0), 0.62, -14, tie=False); hover(v, t0, t1, (-0.2, -36.4, 2.0), 0.06)
    cam = Cam(); cam.push(t0, t1, (0.1, -33, 4.9), 15.0, 13.0, yaw=-5, pitch=0, lens=22, fstop=12, yaw1=3); cam.handheld(1.0)
    sfx(ts, "stomp"); sfx(t0, "buzz", 0.6); sfx(T(57), "hammer", 0.8)


@S(16, 58, 62, "Somebody always swats one: SMACK, and the mailman leaves the planet")
def s16(t0, t1):
    street(); tc = T(60) + 0.05; M = mailman(t0, t1, "angry", ST, 0); hands(M, "#d9a982", 0.85); M.face(t0, eyes="side_l", mouth="grimace"); v = steve("svm", (0, 0, 0), 0.42, 0, tie=False); path(v, ((t0, (2.4, -36.6, 6.0)), (t0 + 0.2, (1.7, -37, 5.0)), (tc - 0.12, (0.4, -36.9, 3.2)), (tc, (0.5, -37, 5.6)), (t1, (2.8, -37, 7.2)))); clap(M, tc, 1.2, 90, -40)
    flo(M, tc + 0.05, t1, (0, -34, 0), (-0.8, -34, 5.4), 0, 20, (0, -34), arms=False); M.face(tc + 0.08, "scream"); M.pose(t1, armL=(120, -40), armR=(120, -40))
    for i in range(9):
        o = box(f"lt{i}", (0.8, 0.05, 0.55), (0, 0, 0), mat("letter", hexc("#ffffff"), 0.6, emit=(1, 1, 1), estr=0.15), 0.01); a = i * 0.7; lift(o, tc, t1, (math.cos(a) * 1.2, -34.6, 1.0), (math.cos(a) * 3.4, -35 + math.sin(a), 2 + (i % 4) * 1.7), (0, 0, 0), (80 * i, 50, 30 * i)); pop(o, tc, 1.0)
    cam = Cam(); ck(cam, t0, (0.8, -46.4, 3.6), (0, -34, 4.2), 23, 8); ck(cam, tc, (0.5, -45.6, 3.6), (0, -34, 4.2), 24, 8); ck(cam, t1, (0.2, -46.6, 3.0), (-0.3, -34, 6.6), 22, 8); cam.handheld(1.2)
    sfx(t0, "buzz", 0.9); sfx(tc + 0.12, "rise", 0.7)


# ================================================================== STEVE
def hold_jar(E, t):
    E.pose(t, armL=(66, 0, -14), armR=(66, 0, -14))


@S(17, 62, 68, "Me? I have a pet mosquito: the jar comes out")
def s17(t0, t1):
    street(); E = ed(t0, t1, "smug", ST, 0); E.pose(t0, armL=(-30, 10), armR=(-30, 10)); tj = T(66) - 0.05; E.pose(tj - 0.12, armL=(-34, 10), armR=(-34, 10)); hold_jar(E, tj + 0.06); E.face(tj, "grin"); E.face(t0, eyes="side_l", mouth="smirk")
    j, l = jar("jr", (0, -36.4, 2.75), 0.85); v = steve("sv", (0, -36.4, 2.7), 0.6); hover(v, t0, t1, (0, -36.4, 2.7), 0.05); pop(j, tj, 0.85)
    v.scale = (0.01,) * 3; v.keyframe_insert("scale", frame=F(tj) - 1); v.scale = (0.6,) * 3; v.keyframe_insert("scale", frame=F(tj) + 2); sparkle("sp17", (0, -36.2, 3.6), tj + 0.05, 0.9)
    cam = Cam(); cam.push(t0, t1, (0, -34.5, 4.2), 10.0, 7.8, yaw=-10, pitch=2, lens=25, fstop=8, yaw1=4); cam.handheld(0.9)
    sfx(tj, "fwip"); sfx(tj + 0.05, "buzz", 0.7); sfx(T(67), "gasp", 0.4)


@S(18, 68, 72, "His name is Steve: jar close-up, Steve waves")
def s18(t0, t1):
    street(); E = ed(t0, t1, "aww" if False else "joy", (0, -33.6, 0), 0); hold_jar(E, t0); j, l = jar("jr", (0, -37.4, 3.3), 1.0); v = steve("sv", (0, -37.4, 3.15), 0.8); hover(v, t0, t1, (0, -37.4, 3.2), 0.05); t, k = t0, 0
    while t < t1:
        krot(v, t, ry=14 * (-1) ** k, rx=-6); t += 0.17; k += 1
    label3d("nm", "STEVE", (0, -38.42, 2.4), 0.5, "#ffe14a")
    cam = Cam(); cam.push(t0, t1, (0, -37.2, 3.75), 6.2, 5.2, yaw=-8, pitch=15, lens=24, fstop=8, yaw1=8); cam.handheld(0.7)
    sfx(t0, "buzz", 0.8); sfx(T(71), "sparkle"); sfx(T(71), "aww", 0.6)


# ================================================================== CLYDE
@S(19, 72, 78, "Then Clapping Clyde came to town: he drops out of the sky and lands")
def s19(t0, t1):
    street((55, 0, -20)); C = clyde(t0, t1, "smug", ST, 0); th = T(76); C.pose(t0, loc=(0, -32, 17), armL=(20, 50), armR=(20, 50), legL=(16, 10), legR=(-10, 10)); C.pose(th, loc=(0, -34, 0), interp="LINEAR"); C.pose(th + 0.04, hipz=-0.5, legL=(30, 14), legR=(-26, 14), torso=(0, 22, 0), armL=(30, 40), armR=(30, 40)); C.pose(th + 0.26, hipz=0, legL=(0, 12), legR=(0, 12), torso=(0, 0, 0), armL=(84, 24), armR=(84, 24)); C.face(th + 0.2, "grin"); dust("dc", (0, -34.5, 0.2), th, 0.8, 12)
    for x in (-4.6, 4.8):
        K = townie(int(30 + x), t0, t1, "shock"); K.pose(t0, loc=(x, -29, 0), rot=-x * 5); K.act(th, "shock")
    cam = Cam(); ck(cam, t0, (1.6, -49.5, 1.4), (0, -33, 9.4), 20, 14); ck(cam, th, (1.2, -48.6, 1.5), (0, -34, 5.4), 21, 12); ck(cam, t1, (0.5, -46.6, 1.8), (0, -34, 5.0), 22, 12); cam.handheld(1.6)
    sfx(t0, "jet"); sfx(th, "boom"); sfx(th + 0.02, "stomp")


@S(20, 78, 82, "He had a jetpack: from behind, flames")
def s20(t0, t1):
    street(); C = clyde(t0, t1, "smug", ST, 150); C.pose(t0, loc=(0, -34, 1.2)); C.pose(t1, loc=(0, -34, 2.2), armL=(10, 40), armR=(10, 40)); C.pose(t0, armL=(10, 30), armR=(10, 30), head=(34, 0, 0)); smoke("jsm", (0, -35.2, 0.4), t0, t1, 1.0, 8, 0.6, "#f0f0f0")
    cam = Cam(); cam.push(t0, t1, (0, -34.8, 4.6), 11.0, 8.8, yaw=-16, pitch=4, lens=23, fstop=8, yaw1=8); cam.crash(T(81), 23, 26, 0.09); cam.handheld(1.6)
    sfx(t0, "flame"); sfx(T(81), "rocket", 0.7)


@S(21, 82, 85, "a giant net: whirled over his head")
def s21(t0, t1):
    street(); C = clyde(t0, t1, "grin", ST, 0); C.pose(t0, armR=(172, 8), armL=(40, 50)); N = netbag("nb", t0, t1, (0, 0, 0), 0.8, loot=False); h = (-1.7, -34, 9.0); n = 16
    for k in range(n + 1):
        u = k / n; a = 2.2 + u * 5.2; N.location = (h[0] + math.cos(a) * 1.2, h[1] + math.sin(a) * 1.2, h[2] + 0.4); N.rotation_euler = (math.sin(a) * 1.25, -math.cos(a) * 1.25, 0); f = F(t0 + (t1 - t0) * u); N.keyframe_insert("location", frame=f); N.keyframe_insert("rotation_euler", frame=f)
    cam = Cam(); ck(cam, t0, (1.6, -52, 2.0), (0, -34, 7.4), 20, 14); ck(cam, t1, (0.6, -50.4, 2.0), (0, -34, 7.6), 20, 14); cam.handheld(1.4)
    sfx(t0, "rope" if True else "", 0.8); sfx(t0 + 0.2, "whoosh", 0.8); sfx(t0 + 0.5, "whoosh", 0.7)


@S(22, 85, 88, "and free mittens: a friendly stand")
def s22(t0, t1):
    street(); Mp = mat("std", hexc("#c8287a"), 0.5); box("st_b", (7.4, 1.8, 2.9), (0, -34.6, 1.45), Mp, 0.08); box("st_t", (7.8, 2.2, 0.25), (0, -34.6, 3.0), mat("cart_white", hexc("#fffafc"), 0.4), 0.04)
    for sx in (-1, 1):
        cyl(f"st_p{sx}", 0.13, 9.4, (sx * 3.5, -34.2, 4.7), mat("cart_white", hexc("#fffafc"), 0.4), 12)
    card("st_s", 7.6, 2.17, (0, -34.8, 9.4), img_mat("mitsign", os.path.join(TEX, "free_mittens.png"), 0.5, emit=0.15), "-Y"); rnd = random.Random(2)
    for i in range(16):
        c = MC[i % 5]; sphere(f"pm{i}", 0.5, (-3 + (i % 8) * 0.86, -35.0 + (i // 8) * 0.7, 3.45 + (i // 8) * 0.2), mat("mtn" + c, hexc(c), 0.95), (1, 0.9, 1.1), seg=14); sphere(f"pq{i}", 0.22, (-3 + (i % 8) * 0.86 + 0.42, -35.2 + (i // 8) * 0.7, 3.4), mat("mtn" + c, hexc(c), 0.95), seg=10)
    C = clyde(t0, t1, "grin", (0, -31.8, 0.6), 0, jets=False); C.pose(t0, armL=(60, 70), armR=(60, 70)); C.pose(t0 + 0.2, armL=(74, 50), armR=(74, 50), head=(0, 4, 10)); C.face(t0, "grin")
    cam = Cam(); cam.push(t0, t1, (0, -34, 5.6), 16.4, 14.4, yaw=-6, pitch=0, lens=22, fstop=12); cam.handheld(1.0)
    sfx(t0 + 0.05, "sparkle"); sfx(T(87), "cashier", 0.6)


@S(23, 88, 90, "for everybody!: the whole town waves its new mittens")
def s23(t0, t1):
    street()
    for i, (mk, x, y) in enumerate(((ed, 0, -36.6), (leo2, -3.0, -34.6), (mom, 3.0, -34.6), (dad3, -1.6, -31.6), (mailman, 1.8, -31.6))):
        K = mk(t0, t1, "joy", (x, y, 0), 0); mittens(K, MC[i]); q = t0 + 0.06 * i; K.pose(t0, armL=(130, -28), armR=(130, -28)); K.wiggle(t0, t1, "armL", (10, 9), 5, (145, -30)); K.wiggle(t0 + 0.1, t1, "armR", (10, 9), 5, (145, -30)); K.jump(q, 0.8, 0.4, (x, y, 0)); K.wiggle(q + 0.5, t1, "armL", (10, 9), 5, (145, -30)); K.wiggle(q + 0.5, t1, "armR", (10, 9), 5, (145, -30))
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.4), 15.5, 13.6, yaw=6, pitch=4, lens=21, fstop=12); cam.handheld(1.4)
    sfx(t0, "cheer")


@S(24, 90, 91, "Clap!: Clyde, huge white hands")
def s24(t0, t1):
    street((55, 0, -20)); C = clyde(t0, t1, "grin", ST, 0); C.face(t0, eyes="angry", mouth="grin"); clap(C, t0 + 0.1, 2.0, 76, -34)
    cam = Cam(); cam.push(t0, t1, (0, -35, 5.0), 12.4, 11.0, yaw=0, pitch=-4, lens=24, fstop=9); cam.crash(t0 + 0.1, 24, 28, 0.07); cam.handheld(2.4)
    sfx(t0 + 0.11, "boom", 0.8)


@S(25, 91, 95, "The cops floated away: kicking, hats drifting off")
def s25(t0, t1):
    street(); a = cop(1, t0, t1, "panic"); b = cop(2, t0, t1, "scream"); mittens(a, MC[1]); mittens(b, MC[2]); flo(a, t0, t1, (-1.7, -35, 1.0), (-2.2, -35, 6.6), 16, 34, (-6, -40)); flo(b, t0, t1, (2.0, -34, 2.6), (2.3, -34, 8.6), -14, -40, (10, 62))
    c = W.car("pcar", (0, 0, 0), "#2a4fa0"); box("pcl", (1.6, 0.6, 0.4), (0, 0.6, 4.5), mat("lbr", (1, 0.1, 0.1), emit=(1, 0.1, 0.08), estr=5), 0.08, parent=c); lift(c, t0, t1, (0, -24, 1.0), (0.6, -24, 7.5), (0, 0, 70), (10, -18, 84))
    cam = Cam(); ck(cam, t0, (0.8, -50, 2.2), (0, -34, 5.2), 21, 14); ck(cam, t1, (0.2, -50, 2.4), (0, -34, 8.6), 21, 14); cam.handheld(1.4)
    sfx(t0 + 0.1, "rise", 0.8); sfx(t0 + 0.3, "gasp", 0.7)


@S(26, 95, 102, "The money floated out of the bank")
def s26(t0, t1):
    town_scene(); W.sun(4.2, rot=(48, 0, 205)); dr = bank(); open_doors(dr, t0 - 0.06); rnd = random.Random(6); M = img_mat("dollar", os.path.join(TEX, "dollar.png"), 0.5, alpha=True)
    for i in range(7):
        b = bag(f"mb{i}", None, (0, 0, 0), 0.95); ts = t0 + i * 0.09; x = rnd.uniform(-4.4, 4.4); path(b, ((t0, (0, -62.5, 2.6)), (ts, (0, -62.5, 2.6)), (ts + 0.28, (x * 0.35, -57.5, 3.4)), (t1 + 0.1, (x, -51 + (i % 3), 5 + (i % 4) * 2.3)))); krot(b, ts, ry=0, rz=0); krot(b, t1 + 0.1, ry=rnd.uniform(-80, 80), rz=rnd.uniform(-60, 60))
    for i in range(26):
        o = card(f"dl{i}", 0.95, 0.95, (0, 0, 0), M, "+Y"); ts = t0 + rnd.uniform(0, 0.5); x = rnd.uniform(-5, 5); path(o, ((t0, (0, -62.5, 3)), (ts, (0, -62.5, 3)), (ts + 0.25, (x * 0.4, -58, rnd.uniform(2.5, 5.5))), (t1 + 0.1, (x, rnd.uniform(-54, -47), rnd.uniform(3, 14))))); noise(o, "rotation_euler", 1, 1.0, 9); noise(o, "rotation_euler", 2, 0.7, 11)
    cam = Cam(); ck(cam, t0, (-1.4, -37.5, 3.0), (0, -58, 5.6), 20, 16); ck(cam, t1, (0.4, -36.5, 3.4), (0, -57, 7.4), 20, 16); cam.handheld(1.0)
    sfx(t0 + 0.12, "door"); sfx(t0 + 0.4, "cashier"); sfx(T(97), "coin", 0.8); sfx(T(101), "coin", 0.6)


@S(27, 102, 107, "Then the ice cream truck: up it goes, the driver hangs on")
def s27(t0, t1):
    street(); k = truck("tk", (0, 0, 0), s=1.0); lift(k, t0, t1, (0.2, -30, 3.6), (0.2, -30, 9.4), (0, 0, 0), (0, -16, 6)); K = _live(chars.Char("Ice", skin="#d9b48f", shirt="#ffffff", pants="#ff7fb8", hair="pilot", face="mustache", extras=("collar:#ff7fb8",)), t0, t1, "scream"); K.pose(t0, armL=(172, 6), armR=(172, 6), legL=(20, 10), legR=(-20, 10)); K.pose(t1, legL=(-20, 10), legR=(20, 10)); flo(K, t0, t1, (0.6, -32.2, -1.6), (0.6, -32.2, 4.2), 0, 10, (-10, 14), arms=False); mittens(K, MC[0], 0.8); K.pose(t0, armL=(168, 14), armR=(168, 14))
    for i, c in enumerate(("#ff9ac8", "#fff0b8", "#9adfb8", "#c58a5a", "#ff9ac8")):
        r = empty(f"cne{i}", (0, 0, 0)); cyl(f"cnc{i}", 0.05, 1.0, (0, 0, 0), mat("waffle", hexc("#d99a4a"), 0.7), 14, parent=r, r2=0.4); sphere(f"cns{i}", 0.46, (0, 0, 0.7), mat("scoop" + c, hexc(c), 0.5), parent=r, seg=16); x = -3.6 + i * 1.8; lift(r, t0, t1, (x * 0.6, -33.6, 2.6 + (i % 2) * 1.4), (x * 1.1, -34.6, 5 + (i % 3) * 2.2), (0, 0, 0), (40, 70 * (-1) ** i, 0))
    cam = Cam(); ck(cam, t0, (1.0, -50, 2.2), (0, -31, 6.0), 20, 14); ck(cam, t1, (0.2, -49.4, 2.4), (0, -31, 10.4), 20, 14); cam.handheld(1.2)
    sfx(t0, "creak", 0.8); sfx(t0 + 0.1, "rise", 0.8)


@S(28, 107, 112, "Then Grandma, in her bathtub!: through her own roof")
def s28(t0, t1):
    street(); h = house("gh", (0, -26, 0), 1.15, "#f59bb5"); tr = T(108); r, G = tub("tb", t0, t1, (0, 0, 0), 1.15); path(r, ((t0, (0, -29.5, 5.0)), (tr, (0, -29.8, 7.6)), (t1, (0.1, -31.5, 12.2))), "LINEAR"); krot(r, t0, ry=0); krot(r, t1, ry=-9); G.face(t0, "gasp"); G.face(tr + 0.25, "joy"); G.wiggle(t0, t1, "armR", (18, 16), 4.5, (150, 24))
    for i in range(14):
        o = box(f"tl{i}", (1.1, 0.3, 0.7), (0, 0, 0), mat("hs_roof", hexc("#a33b2f"), 0.7), 0.04); a = i * 0.9; path(o, ((t0, (math.cos(a) * 1.2, -29.4, 8)), (tr, (math.cos(a) * 1.4, -29.6, 9)), (t1, (math.cos(a) * 5.2, -31 + math.sin(a) * 2, 11 + math.sin(a * 2) * 4)))); krot(o, t0, ry=0); krot(o, t1, rx=200, ry=90 * (-1) ** i)
    rnd = random.Random(4)
    for i in range(16):
        o = sphere(f"bb{i}", rnd.uniform(0.15, 0.4), (0, 0, 0), mat("bubl", (0.85, 0.95, 1.0), 0.05, emit=(0.8, 0.95, 1), estr=0.3, alpha=0.6), seg=12); path(o, ((t0, (rnd.uniform(-2, 2), -31, 7)), (t1, (rnd.uniform(-4.4, 4.4), -33, rnd.uniform(9, 18)))))
    cam = Cam(); ck(cam, t0, (1.2, -46, 6.0), (0, -30, 9.0), 21, 12); ck(cam, t1, (0.4, -45, 10.0), (0, -31, 15.0), 22, 12); cam.handheld(1.2)
    sfx(tr - 0.05, "crash", 0.8); sfx(t0 + 0.1, "pop", 0.6); sfx(T(111), "aww" if False else "splash", 0.4)


@S(29, 112, 117, "And Clyde scooped it all: he swoops through the floating loot, net open")
def s29(t0, t1):
    skyset(); C = clyde(t0, t1, "grin", SK, 80); C.pose(t0, loc=(-8.5, 0, 58.6), rot=80, torso=(0, 48, 0), head=(-30, -34, 0), armL=(130, 20), armR=(60, 20), legL=(-8, 8), legR=(6, 8), interp="LINEAR"); C.pose(t1, loc=(5.6, -1.5, 61.0), interp="LINEAR"); C.face(t0, "grin")
    N = netbag("nb", t0, t1, (0, 0, 0), 0.92, loot=True); lift(N, t0, t1, (-9.6, -0.6, 61.6), (4.4, -2.0, 63.8), (0, 20, 0), (0, 8, 0))
    its = [bag(f"mb{i}", None, (0, 0, 0), 0.8) for i in range(6)]; rnd = random.Random(3)
    for i, o in enumerate(its):
        u = 0.15 + i * 0.13; p = (-10.6 + 14 * u - 0.6, -0.2 + rnd.uniform(-1, 1), 57.0 + 2 * u + rnd.uniform(-1.2, 1.2)); tt = t0 + (t1 - t0) * u; path(o, ((t0, (p[0] + 0.4, p[1], p[2])), (tt, p))); gone(o, tt + 0.05); sfx(tt, "pop", 0.6)
    cam = Cam(); ck(cam, t0, (-2.4, -23, 59.5), (-6.6, 0, 60.6), 20, 16); ck(cam, t1, (3.0, -21, 60.6), (5.0, 0, 61.2), 21, 16); cam.handheld(1.8)
    sfx(t0, "jet"); sfx(t0 + 0.2, "whoosh")


@S(30, 117, 120, "into his net: Grandma, furious, behind the mesh")
def s30(t0, t1):
    skyset(); N = netbag("nb", t0, t1, (0, 0, 0), 1.3, loot=True, gran=True); lift(N, t0, t1, (0, 0, 64.6), (0, 0, 64.9), (0, -7, 0), (0, 7, 0)); G = chars.CHARS["GranT"]; G.shake(t0 + 0.1, 5, 16, 7); C = clyde(t0, t1, "joy", SK, 0); C.pose(t0, loc=(0.4, 1.6, 64.9), armR=(20, 10), armL=(130, -35)); laugh(C, t0, t1, belly=False)
    cam = Cam(); cam.push(t0, t1, (0, 0, 63.2), 17.5, 13.6, yaw=-8, pitch=-2, lens=21, fstop=12, yaw1=6); cam.handheld(1.2)
    sfx(t0, "rope"); sfx(T(119), "thud", 0.7)


# ================================================================== PUFF
AIR = (0.0, -34.0, 8.5)


def airset():
    """Street seen from up in the air, a few things floating behind."""
    street(); b = bus("bga", (-6, -16, 11), (8, -22, 14), 0.75)


@S(31, 120, 124, "I tried to clap: Eddie, floating, winds up")
def s31(t0, t1):
    airset(); swarm(t0, t1, [(5.0, -24, 7.0), (-4.6, -26, 14.5), (3.4, -22, 16)], 0.8, "scared", True, 2); E = ed(t0, t1, "determined", AIR); mittens(E, MC[0]); flo(E, t0, t1, (0, -34, 8.3), (0, -34, 8.8), 6, -4, (-8, 6), arms=False); E.pose(t0, armL=(60, 0, 10), armR=(60, 0, 10)); E.pose(t1, armL=(88, 0, 50), armR=(88, 0, 50), torso=(0, -8, 0))
    cam = Cam(); cam.push(t0, t1, (0, -34.4, 12.2), 12.4, 10.6, yaw=8, pitch=-2, lens=23, fstop=8); cam.handheld(1.2)
    sfx(t0 + 0.1, "rise", 0.6)


@S(32, 124, 125, "Puff.")
def s32(t0, t1):
    airset(); E = ed(t0, t1, "determined", AIR); mittens(E, MC[0]); flo(E, t0, t1, (0, -34, 8.8), (0, -34, 8.9), -4, -2, (6, 4), arms=False); puffclap(E, t0 + 0.06, 1.3); E.face(t0 + 0.2, eyes="down", mouth="o")
    cam = Cam(); cam.push(t0, t1, (0, -35.4, 12.5), 8.8, 7.8, yaw=0, pitch=4, lens=24, fstop=7); cam.handheld(1.0)


@S(33, 125, 126, "Puff.: harder, sadder")
def s33(t0, t1):
    airset(); E = ed(t0, t1, "furious", AIR); mittens(E, MC[0]); flo(E, t0, t1, (0, -34, 8.8), (0, -34, 9.0), -20, -18, (-6, -8), arms=False); puffclap(E, t0 + 0.06, 1.6, 14); E.face(t0 + 0.2, eyes="wide", mouth="wavy")
    cam = Cam(); cam.push(t0, t1, (0, -35.2, 12.7), 7.6, 6.6, yaw=-24, pitch=2, lens=24, fstop=7); cam.handheld(1.2)


@S(34, 126, 131, "You can't clap in mittens!: everybody in the air, puffing")
def s34(t0, t1):
    airset()
    for i, (mk, x, y, z, e) in enumerate(((leo2, -2.4, -34, 8.0, "furious"), (mom, 2.3, -33.4, 10.0, "panic"), (dad3, 0.2, -30, 13.6, "scream"), (mailman, -0.2, -36.4, 4.6, "terror"))):
        K = mk(t0, t1, e, (x, y, z), 0); mittens(K, MC[i + 1]); flo(K, t0, t1, (x, y, z), (x * 1.08, y, z + 0.9), -x * 6, -x * 9, ((-16, -26), (16, 30), (-8, 12), (10, -14))[i], arms=False); t = t0 + 0.12 + i * 0.09
        while t < t1 - 0.1:
            puffclap(K, t, 0.8, 5, col=MC[i + 1], snd=(i < 2)); t += 0.42
    cam = Cam(); cam.push(t0, t1, (0, -34, 12.0), 17.5, 15.5, yaw=-5, pitch=-2, lens=21, fstop=14, yaw1=4); cam.handheld(1.3)


@S(35, 131, 137, "I went up past the school")
def s35(t0, t1):
    street(); E = ed(t0, t1, "panic", (0, 1, 8)); mittens(E, MC[0]); flo(E, t0, t1, (-0.3, 0, 7.5), (0.3, 0, 24.5), 12, -14, (-16, 18)); E.face(t0, "scream")
    cam = Cam(); ck(cam, t0, (1.4, -15.6, 8.6), (0, 2, 11.8), 20, 14); ck(cam, t1, (0.4, -15.6, 25.0), (0, 2, 27.8), 20, 14); cam.handheld(1.4)
    sfx(t0, "rise"); sfx(t0 + 0.4, "whoosh", 0.7)


@S(36, 137, 140, "Past the clouds")
def s36(t0, t1):
    skyset(); clouds_past(t0, t1, -26, 9, 8, xr=(3.6, 11), y=(-1, 14), s=(0.6, 1.1)); E = ed(t0, t1, "terror", SK); mittens(E, MC[0]); flo(E, t0, t1, (0.2, 0, 58), (-0.2, 0, 59.2), -10, 14, (18, -20))
    p, hp = pigeon2("pg", (0, 0, 0), 1.5, 40); path(p, ((t0, (2.8, -1, 63)), (t1, (2.9, -1, 57)))); bob_head(hp, t0, t1)
    cam = Cam(); cam.push(t0, t1, (0, 0, 61.6), 13.6, 12.4, yaw=8, pitch=-4, lens=21, fstop=10, yaw1=-6); cam.handheld(1.2)
    sfx(t0, "wind"); sfx(t0 + 0.2, "pigeon", 0.7)


@S(37, 140, 143, "\"Bye bye, kid!\": Clyde waves, the whole town in his net")
def s37(t0, t1):
    skyset(); C = clyde(t0, t1, "smug", SK, 0); C.pose(t0, loc=(1.6, 0, 60), rot=-10, armL=(150, -24), armR=(20, 60), legL=(10, 10), legR=(-10, 10)); C.wiggle(t0, t1, "armL", (4, 14), 5, (152, -24)); lips(C, t0, t1); drift(C, 0.5); N = netbag("nb", t0, t1, (-3.0, 1.6, 65.4), 0.95, gran=False); noise(N, "rotation_euler", 1, 0.08, 16); rope("rp", (-3.0, 1.6, 65.2), (-1.0, 0, 62.6))
    cam = Cam(); cam.push(t0, t1, (-0.2, 0, 63.6), 15.0, 13.4, yaw=6, pitch=-5, lens=21, fstop=12); cam.handheld(1.2)
    sfx(t0, "jet", 0.6)


# ================================================================== THE IDEA
@S(38, 143, 147, "Then I noticed something: Eddie, eyes narrow")
def s38(t0, t1):
    skyset(); E = ed(t0, t1, "worried", SK); mittens(E, MC[0]); flo(E, t0, t1, (0, 0, 60), (0, 0, 60.2), 0, 0, (-8, 6), arms=False); E.pose(t0, armL=(20, 60), armR=(20, 60)); ts = T(145); E.face(ts, eyes="squint", mouth="o"); E.face(T(146), eyes="wide", mouth="o")
    cam = Cam(); cam.push(t0, t1, (0, -0.4, 64.4), 8.0, 5.8, yaw=-8, pitch=0, lens=26, fstop=5, yaw1=2); cam.handheld(0.8)
    sfx(ts, "ding", 0.7)


@S(39, 147, 151, "Only one guy in town: mittens, mittens, mittens...")
def s39(t0, t1):
    skyset(); 
    for i, (mk, x, z) in enumerate(((leo2, -7, 59), (mom, -1.2, 60.2), (dad3, 4.6, 59.2))):
        K = mk(t0, t1, "cry", (x, 0, z), 0); mittens(K, MC[i + 1]); flo(K, t0, t1, (x, 0, z), (x, 0, z + 0.5), 0, 0, (-6, 6), arms=False); K.pose(t0, armL=(72, 30), armR=(72, 30)); K.face(t0, ("cry", "worried", "scared")[i])
    cam = Cam(); ck(cam, t0, (-7.4, -11.5, 63), (-6.6, 0, 63), 23, 9); ck(cam, t1, (4.6, -11.5, 63.4), (4.6, 0, 63.2), 23, 9); cam.handheld(0.8)
    for i in (148, 149, 150):
        sfx(T(i), "pop", 0.6)


@S(40, 151, 155, "could still clap: Clyde's bare hands, fingers wiggling")
def s40(t0, t1):
    skyset(); C = clyde(t0, t1, "smug", SK, 0); C.pose(t0, loc=(0, 0, 58), armL=(104, 16), armR=(104, 16)); C.wiggle(t0, t1, "armL", (9, 7), 5, (106, 12)); C.wiggle(t0 + 0.1, t1, "armR", (9, 7), 5, (106, 12)); C.face(t0, "smug")
    tg = T(153); sparkle("sp40a", (2.0, -3.6, 63.6), tg, 0.6, 8); sparkle("sp40b", (-2.0, -3.6, 63.6), tg + 0.1, 0.6, 8)
    cam = Cam(); cam.push(t0, t1, (0, -1, 63.0), 12.0, 9.2, yaw=0, pitch=0, lens=23, fstop=9); cam.crash(tg, 23, 25, 0.1); cam.handheld(0.9)
    sfx(tg, "ding"); sfx(tg + 0.1, "sparkle", 0.7)


@S(41, 155, 160, "So I opened my jar: pop")
def s41(t0, t1):
    skyset(); E = ed(t0, t1, "smug", SK); mittens(E, MC[0], 0.85); E.pose(t0, loc=(0, 0, 60), armL=(62, 0, 6), armR=(62, 0, 6), legL=(16, 8), legR=(-10, 8)); drift(E, 0.4); to = T(157); j, l = jar("jr", (0, -2.7, 62.4), 1.0); v = steve("sv", (0, -2.7, 62.3), 0.72); path(v, ((t0, (0, -2.7, 62.2)), (to + 0.1, (0, -2.7, 62.3)), (to + 0.4, (0.1, -2.8, 63.9)), (t1, (1.5, -2.9, 65.2))))
    l.keyframe_insert("location", frame=F(to)); l.keyframe_insert("rotation_euler", frame=F(to)); l.location = (2.6, 0.6, 2.6); l.rotation_euler = (1.4, 2.6, 0); l.keyframe_insert("location", frame=F(to + 0.2)); l.keyframe_insert("rotation_euler", frame=F(to + 0.2)); l.location = (4.6, 0.8, 4.4); l.keyframe_insert("location", frame=F(t1)); E.face(to, "grin")
    cam = Cam(); cam.push(t0, t1, (0, -1.4, 64.2), 9.4, 7.8, yaw=-8, pitch=2, lens=24, fstop=9, yaw1=4); cam.handheld(0.9)
    sfx(to, "pop"); sfx(to + 0.05, "buzz", 0.8)


@S(42, 160, 164, "\"Go get him, Steve.\": Steve turns to the lens and goes")
def s42(t0, t1):
    skyset(); E = ed(t0, t1, "determined", SK); mittens(E, MC[0], 0.85); E.pose(t0, loc=(-0.6, 1.0, 60), armL=(20, 30), armR=(20, 30)); E.act(t0 + 0.05, "point", armR=(100, 4), armL=(16, 40)); lips(E, t0, T(163)); tg = T(163) + 0.1; v = steve("sv", (0.9, -3.2, 64.4), 0.85, -4); hover(v, t0, tg - 0.05, (0.9, -3.2, 64.4), 0.05, 6); path(v, ((tg, (0.9, -3.0, 64.4)), (t1 + 0.12, (0.15, -9.6, 64.6))))
    cam = Cam(); ck(cam, t0, (0.6, -10.6, 64.2), (0.2, 0, 64.3), 24, 10); ck(cam, t1, (0.3, -10.0, 64.4), (0.2, 0, 64.4), 24, 10); cam.handheld(1.0)
    sfx(t0, "buzz", 0.7); sfx(tg, "zip")


@S(43, 164, 165, "Bzzz: chasing Steve, Clyde gets bigger and bigger")
def s43(t0, t1):
    skyset(); clouds_past(t0, t1, 3, 6, 6, xr=(5, 11), y=(-4, 12), s=(0.5, 0.9)); C = clyde(t0, t1, "smug", SK, -18); C.pose(t0, loc=(0.6, 4, 58), armL=(20, 50), armR=(20, 50)); C.face(t0, "joy"); N = netbag("nb", t0, t1, (-3.6, 6, 64.5), 0.95); v = steve("sv", (0, 0, 0), 0.6, 180); n = 10
    for k in range(n + 1):
        u = k / n; v.location = (0.5 * math.sin(u * 9), -19 + 15 * u, 62.6 + 0.4 * math.cos(u * 11)); v.rotation_euler = (0.25, 0.5 * math.cos(u * 9), math.pi); f = F(t0 + (t1 - t0) * u); v.keyframe_insert("location", frame=f); v.keyframe_insert("rotation_euler", frame=f)
    cam = Cam(); ck(cam, t0, (0.4, -24.5, 63.2), (0.2, 4, 62.8), 21, 12); ck(cam, t1, (0.3, -9.4, 63.4), (0.4, 4, 63.0), 21, 12); cam.handheld(3.0)
    sfx(t0, "buzz", 1.6); sfx(t0 + 0.05, "whoosh", 0.6)


def nose(t0, t1, steve_=True, s=0.5, expr=("wide", "flat")):
    """Clyde's face big, Steve parked on his nose. Clyde's root at z 58, head centre about 63.8."""
    skyset(); C = clyde(t0, t1, "shock", SK, 0); C.pose(t0, loc=(0, 0, 58), armL=(20, 50), armR=(20, 50)); C.face(t0, eyes=expr[0], mouth=expr[1]); return C


NP = (0.0, -1.5, 63.55)


@S(44, 165, 171, "Steve landed right on his nose")
def s44(t0, t1):
    C = nose(t0, t1); tl = T(168); v = steve("sv", (0, 0, 0), 0.44, 180); path(v, ((t0, (2.6, -5, 65.2)), (t0 + 0.3, (-1.8, -3.6, 64.9)), (tl, NP), (t1, NP))); krot(v, t0, rx=0, rz=20); krot(v, tl, rx=30, rz=24); C.face(t0, eyes="side_l", mouth="frown"); C.face(tl, eyes="wide", mouth="o"); C.look(tl, 0, 6); C.face(T(170), eyes="wide", mouth="wavy")
    cam = Cam(); cam.push(t0, t1, (0, -0.8, 63.9), 8.4, 6.0, yaw=-4, pitch=0, lens=26, fstop=9, yaw1=3); cam.handheld(0.9)
    sfx(t0, "buzz", 1.2); sfx(tl, "boing", 0.6); sfx(T(169), "crickets", 0.5)


@S(45, 171, 174, "\"Don't do it,\": Eddie, mittens up")
def s45(t0, t1):
    skyset(); E = ed(t0, t1, "smug", SK); mittens(E, MC[0], 0.9); E.pose(t0, loc=(0, 0, 60), armL=(96, 72), armR=(96, 72)); drift(E, 0.4); lips(E, t0, t1); E.shake(t0 + 0.05, 5, 14, 6); E.face(t0, eyes="half")
    cam = Cam(); cam.push(t0, t1, (0, -0.4, 64.0), 10.6, 8.8, yaw=-6, pitch=0, lens=25, fstop=7); cam.handheld(0.8)


@S(46, 174, 176, "I said: Clyde's hands come up, shaking, sweat")
def s46(t0, t1):
    C = nose(t0, t1, expr=("scared", "grimace_wide")); v = steve("sv", NP, 0.44, 204); krot(v, t0, rx=30); t, k = t0, 0
    while t <= t1 + 0.05:
        q = (t - t0) / (t1 - t0); C.pose(t, armL=(78 + 2 * (-1) ** k, 0, 14 - 30 * q), armR=(78 - 2 * (-1) ** k, 0, 14 - 30 * q), head=(3 * (-1) ** k, 4, 0)); t += 0.06; k += 1
    for i, x in enumerate((-0.62, 0.66, 0.4)):
        d = sphere(f"sw{i}", 0.1, (x, -0.95, 64.4), mat("swt", hexc("#8fd6ff"), 0.1), (1, 1, 1.5), seg=10); path(d, ((t0, (x, -0.95, 64.4)), (t1, (x, -0.95, 63.2))))
    cam = Cam(); cam.push(t0, t1, (0, -1, 63.0), 11.4, 9.6, yaw=8, pitch=0, lens=25, fstop=9, yaw1=2); cam.handheld(1.6)
    sfx(t0, "buzz", 0.9); sfx(t0, "rise", 0.9)


@S(47, 176, 177, "Clap!: right in front of his own nose; Steve is already gone")
def s47(t0, t1):
    C = nose(t0, t1, expr=("closed", "grimace_wide")); C.pose(t0 - 0.12, armL=(90, 0, 20), armR=(90, 0, 20)); tc = t0 + 0.09; clap(C, tc, 2.4, 80, -34); v = steve("sv", NP, 0.44, 204); path(v, ((t0, NP), (tc - 0.03, (0.3, -1.6, 64.8)), (tc + 0.25, (2.2, -2.2, 66.2)), (t1, (2.4, -2.4, 66.4)))); C.face(tc + 0.22, eyes="wide", mouth="o")
    cam = Cam(); cam.push(t0, t1, (0, -1.4, 63.9), 11.6, 10.4, yaw=4, pitch=0, lens=23, fstop=10); cam.crash(tc, 22, 27, 0.07); cam.handheld(3.0)
    sfx(tc, "boom")


# ================================================================== EVERYTHING FALLS
@S(48, 177, 180, "The net fell: the rope snaps tight")
def s48(t0, t1):
    skyset(); tn = T(179); C = clyde(t0, t1, "shock", SK, 0, jets=True); C.pose(t0, loc=(0, 0, 61), armR=(16, 14), armL=(50, 60)); C.face(t0, eyes="down", mouth="o"); C.pose(tn, loc=(0, 0, 61)); C.pose(tn + 0.12, loc=(-0.6, 0, 58.6), torso=(0, 24, -16), armR=(4, 6), armL=(140, -40)); C.face(tn, "scream"); N = netbag("nb", t0, t1, (0, 0, 0), 0.95); path(N, ((t0, (-3.4, 0.4, 66)), (tn - 0.05, (-2.4, 0.3, 60.6)), (tn + 0.12, (-2.4, 0.3, 58.0)), (t1, (-2.3, 0.3, 57.6))))
    cam = Cam(); ck(cam, t0, (1.0, -19, 60.4), (-1.2, 0, 61.8), 20, 14); ck(cam, tn, (0.8, -18.6, 60.4), (-1.0, 0, 60.6), 20, 14); ck(cam, t1, (0.6, -18, 60.4), (-0.8, 0, 59.4), 20, 14); cam.handheld(2.0)
    sfx(t0 + 0.05, "deflate", 0.7); sfx(tn + 0.02, "snap"); sfx(tn + 0.05, "rope")


@S(49, 180, 182, "Clyde fell: straight down, away from the lens")
def s49(t0, t1):
    street(); N = netbag("nb", t0, t1, (0, 0, 0), 1.0); lift(N, t0, t1, (0.6, -36, 78), (0.2, -35, 34), (0, 0, 0), (0, 20, 60)); C = clyde(t0, t1, "scream", (0, -34, 80), 0, jets=False); C.face(t0, "scream"); C.pose(t0, loc=(0, -34, 84), rot=0, interp="LINEAR"); C.pose(t1, loc=(0.2, -34, 42), rot=60, interp="LINEAR"); tilt(C.root, t0, -72, 0); flail(C, t0, t1, 8); slines(t0, t1, (0, -34, 82), 12, 30)
    cam = Cam(); cam.key(t0, (0, -36, 97), (0, -34, 60), lens=20, focus=(0, -34, 82), fstop=16); cam.key(t1, (0, -36, 94), (0, -34, 40), lens=20, focus=(0, -34, 50), fstop=16); cam.handheld(2.0)
    sfx(t0, "jet", 0.8); sfx(t0 + 0.05, "wind")


@S(50, 182, 189, "Right through the roof of the jail!")
def s50(t0, t1):
    J = W2.pepper_jail()
    for o in list(D.objects):
        if o.name.startswith(("pepper", "jail_sign")):
            D.objects.remove(o, do_unlink=True)
    world((0.7, 0.8, 1.0), 0.45); th = T(185); card("jsg", 4.4, 1.65, (0, 6.7, 9.0), img_mat("jsg", os.path.join(TEX, "jail_sign.png"), 0.5, emit=0.2), "-Y"); Mc = mat("rf", hexc("#8a8a88"), 0.9); rnd = random.Random(5)
    for i in range(5):
        for k in range(4):
            x, y = -4.8 + i * 2.4, -2 + k * 2.6; o = box(f"rf{i}{k}", (2.36, 2.56, 0.5), (x, y, 11.6), Mc, 0.04)
            if 1 <= i <= 3 and k <= 2:
                arc(o, th - 0.1, th + 0.45, (x, y, 11.6), (x * 1.6 + rnd.uniform(-1, 1), y - 1.2, 0.3), 0.6, (rnd.uniform(-300, 300), 200, 90), 6)
    lt = light("hole", "SPOT", (0, 0, 22), 0, (1, 0.97, 0.85), 0.5, spot=40, target=(0, 1, 0)); lt.data.keyframe_insert("energy", frame=F(th - 0.1)); lt.data.energy = 26000; lt.data.keyframe_insert("energy", frame=F(th))
    C = clyde(t0, t1, "scream", (0, 1.2, 17), 0, jets=False); C.pose(t0, loc=(0, 1.2, 26)); tl = th + 0.16; C.pose(th - 0.1, loc=(0, 1.2, 12), interp="LINEAR"); C.pose(tl, loc=(0, 1.2, -2.0), legL=(84, 30), legR=(84, 30), armL=(30, 70), armR=(30, 70), torso=(0, 10, 0)); C.face(tl, eyes="closed", mouth="grimace_wide"); C.face(T(188), eyes="half", mouth="wavy"); stars_ring(C, tl, t1 + 0.4); dust("dj", (0, 0.4, 0.4), tl, 0.7, 12)
    for i in range(3):
        b = bag(f"jb{i}", None, (0, 0, 0), 0.7); arc(b, tl + 0.05 * i, tl + 0.4, (-3 + 3 * i, 1.6, 22), (-3.6 + 3.6 * i, 0.2 + (i % 2) * 2, 0.8), 0.3)
    cam = Cam(); ck(cam, t0, (0.8, -15.5, 4.0), (0, 1, 8.6), 21, 14); ck(cam, th, (0.7, -15.0, 4.0), (0, 1, 7.4), 21, 14); ck(cam, tl + 0.1, (0.6, -14.4, 3.8), (0, 1, 4.0), 22, 14); ck(cam, t1, (0.2, -12.6, 3.8), (0, 1, 3.6), 23, 14); cam.handheld(2.2)
    sfx(t0, "wind", 0.7); sfx(th - 0.05, "crash"); sfx(tl, "boom"); sfx(tl + 0.05, "clang"); sfx(T(188), "clink", 0.7)


@S(51, 189, 193, "And I landed in...: Eddie drops at Grandma's tub, seen from above")
def s51(t0, t1):
    street(); r, G = tub("tb", t0, t1, (0, -34, 0), 1.5); G.face(t0, "gasp"); G.pose(t0, head=(0, -34, 0)); E = ed(t0, t1, "scream", ST); mittens(E, MC[0]); E.pose(t0, loc=(1.6, -34.5, 26), rot=0, interp="LINEAR"); E.pose(t1, loc=(1.3, -35.0, 9), rot=30, interp="LINEAR"); tilt(E.root, t0, -66, 0); tilt(E.root, t1, -50, 10); flail(E, t0, t1, 7); E.face(t0, "scream")
    cam = Cam(); cam.key(t0, (0.4, -45, 38), (0.8, -34, 18), lens=20, focus=(1, -34, 24), fstop=16); cam.key(t1, (0.2, -48, 26), (0.8, -34, 6.5), lens=20, focus=(1, -34, 9), fstop=16); cam.handheld(1.8)
    sfx(t0, "wind"); sfx(t0 + 0.1, "gasp", 0.8)


@S(52, 193, 195, "Grandma's bathtub: she looks up")
def s52(t0, t1):
    street(); r, G = tub("tb", t0, t1, (0, -34, 0), 1.3, expr="shock"); G.pose(t0, armR=(60, 60), armL=(60, 60), head=(0, -10, 0)); G.look(t0 + 0.1, 0, -28); G.face(t0 + 0.15, "scream")
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.8), 11.8, 9.8, yaw=-6, pitch=6, lens=23, fstop=10); cam.crash(t0 + 0.15, 23, 26, 0.1); cam.handheld(1.0)
    sfx(t0, "rise")


@S(53, 195, 196, "Splash!")
def s53(t0, t1):
    street(); ts = t0 + 0.06; r, G = tub("tb", t0, t1, (0, -34, 0), 1.3, expr="gasp"); G.pose(t0, armR=(60, 80), armL=(20, 10)); G.face(t0, eyes="closed", mouth="scream"); splash("spl", (1.0, -32.4, 2.6), ts, 60, 0.62, 13)
    E = ed(t0, t1, "gasp", ST); E.pose(t0, loc=(1.7, -34.6, 4)); E.pose(ts, loc=(1.7, -34.6, -1.5)); E.pose(ts + 0.1, loc=(1.7, -34.6, -1.6)); E.pose(ts + 0.26, loc=(1.7, -34.6, 0.6)); E.pose(ts + 0.4, loc=(1.7, -34.6, 0.3)); E.pose(t0, armL=(160, 30), armR=(160, 30)); E.face(ts + 0.2, "joy"); E.pose(ts + 0.26, armL=(150, -30), armR=(20, 20)); sphere("bbh", 0.55, (0, 0, 0.78), mat("tub_b", hexc("#f3fbff"), 0.12, emit=hexc("#dff4ff"), estr=0.25), (1.2, 1.1, 0.7), parent=E.head, coll=E.coll, seg=16)
    for h in (E.hpL, E.hpR):
        for o in list(h.children):
            D.objects.remove(o, do_unlink=True)
    cam = Cam(); cam.push(t0, t1, (0, -34, 5.4), 15.4, 13.4, yaw=5, pitch=3, lens=22, fstop=12); cam.crash(ts, 20, 23, 0.1); cam.handheld(1.8)
    sfx(ts, "splash"); sfx(ts + 0.24, "pop", 0.7)


# ================================================================== PAYOFF
CAST = ((leo2, -3.1, -35.0), (mom, 3.1, -35.0), (dad3, -1.7, -31.4), (mailman, 1.9, -31.4))


@S(54, 196, 202, "The whole town was so happy: Eddie and Steve on their shoulders")
def s54(t0, t1):
    street(); E = ed(t0, t1, "joy", (0, -34.6, 0), 0); mittens(E, MC[0]); E.pose(t0, loc=(0, -33.4, 2.6), armL=(145, -34), armR=(145, -34)); box("pod", (3.2, 2.6, 2.6), (0, -33.4, 1.3), mat("pod", hexc("#ffc62a"), 0.35), 0.08); label3d("p1", "1", (0, -34.76, 1.4), 1.7, "#ffffff"); v = steve("sv", (0, 0, 0), 1.0); hover(v, t0, t1, (0, -35.0, 9.4), 0.12); medal = cyl("mdl", 0.3, 0.06, (0, -0.42, -0.22), mat("gold_k", hexc("#ffc62a"), 0.25, metal=0.8), 20, rot=(90, 0, 0), parent=v)
    for i, (mk, x, y) in enumerate(CAST):
        K = mk(t0, t1, "joy", (x * 1.15, y, 0), -x * 5); mittens(K, MC[i + 1]); t = t0 + i * 0.07; K.pose(t0, armL=(145, -30), armR=(145, -30))
        while t < t1:
            K.jump(t, 1.1, 0.42, (x * 1.15, y, 0)); t += 0.56
        K.wiggle(t0, t1, "armL", (10, 7), 5, (145, -30)); K.wiggle(t0 + 0.1, t1, "armR", (10, 7), 5, (145, -30))
    confetti("cf", (0, -34, 9), (6, 4, 5), t0, 1.8, 60, 2)
    cam = Cam(); ck(cam, t0, (-2.0, -53, 2.6), (0, -33, 6.0), 21, 14); ck(cam, t1, (0.8, -51.5, 3.0), (0, -33, 6.2), 21, 14); cam.handheld(1.2)
    sfx(t0, "cheer"); sfx(t0 + 0.1, "confetti", 0.7)


@S(55, 202, 207, "they took off their mittens: mittens fly up like hats")
def s55(t0, t1):
    street(); tm = T(203) + 0.05
    for i, (mk, x, y) in enumerate(CAST):
        K = mk(t0, t1, "joy", (x, y, 0), 0); K.pose(t0, armL=(76, 10), armR=(76, 10)); K.pose(tm - 0.12, armL=(64, 0), armR=(64, 0)); K.pose(tm + 0.08, armL=(152, -26), armR=(152, -26)); hands(K, ("#d9b48f", "#f1dfc6", "#efd9c0", "#d9a982")[i], 0.75)
        for q in (-1, 1):
            c = MC[i + 1]; r = empty(f"fm{i}{q}", (0, 0, 0)); sphere(f"fma{i}{q}", 0.75, (0, 0, 0), mat("mtn" + c, hexc(c), 0.95), (0.95, 1, 1.15), parent=r, seg=16); sphere(f"fmb{i}{q}", 0.34, (0.72, 0, 0.1), mat("mtn" + c, hexc(c), 0.95), parent=r, seg=12); cyl(f"fmc{i}{q}", 0.62, 0.4, (0, 0, -0.75), mat("mtn_c", hexc("#ffffff"), 0.95), 16, parent=r)
            path(r, ((t0, (x + q * 1.4, y - 2.1, 3.7)), (tm, (x + q * 1.4, y - 2.0, 3.9)), (tm + 0.42, (x * 1.1 + q * 1.6, y - 1.5, 9.2 + i * 0.6)), (t1 + 0.2, (x * 1.15 + q * 1.7, y - 1.5, 8.0 + i * 0.6)))); krot(r, tm, ry=0); krot(r, t1 + 0.2, rx=160 * q, ry=240)
    cam = Cam(); ck(cam, t0, (0.8, -51, 3.4), (0, -34, 4.8), 21, 14); ck(cam, t1, (0, -51, 2.6), (0, -34, 7.0), 21, 14); cam.handheld(1.1)
    sfx(tm, "fwip"); sfx(tm + 0.1, "cheer", 0.7)


@S(56, 207, 211, "And started to clap: happy faces, bare hands")
def s56(t0, t1):
    street(); box("st56", (9, 3, 3.4), (0, -31.2, 1.7), mat("pod", hexc("#ffc62a"), 0.35), 0.08); tc = T(210) + 0.02
    for i, (mk, x, y) in enumerate(CAST):
        K = mk(t0, t1, "joy", (x * (0.78 if y < -33 else 1.25), y, (0 if y < -33 else 3.4)), -x * 3); hands(K, ("#d9b48f", "#f1dfc6", "#efd9c0", "#d9a982")[i], 0.85); K.pose(t0, armL=(84, 0, 24), armR=(84, 0, 24)); clap(K, tc + i * 0.03, 0.9, 88, -40, snd=(i == 0))
    cam = Cam(); cam.push(t0, t1, (0, -34, 5.6), 16.6, 14.2, yaw=-4, pitch=2, lens=22, fstop=12); cam.crash(tc, 22, 25, 0.08); cam.handheld(1.1)
    sfx(tc + 0.05, "clap", 0.8); sfx(t0, "chat", 0.4)


@S(57, 211, None, "Uh oh: Eddie leaves the ground again, straight back into the first shot")
def s57(t0, t1):
    E = chaos(t0, t1, 0.05, 0.85); E.face(t0, eyes="wide", mouth="flat"); E.face(T(212), "scream")
    cam = Cam(); ck(cam, t0, (0.6, -50.4, 3.6), (0.2, -36, 4.8), 23, 14); ck(cam, t1, (1.0, -51.0, 3.2), (0.2, -34, 6.3), 17, 16); cam.handheld(1.4)
    sfx(t0 + 0.05, "gasp", 0.7); sfx(T(212), "rise", 0.9)
