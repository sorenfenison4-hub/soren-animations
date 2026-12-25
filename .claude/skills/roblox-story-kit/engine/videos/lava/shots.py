"""lava: "In this town, if anybody says the floor is lava, it is." Shots keyed to script words."""
from shotkit import *
from rbx import story
from rbx.story import *
from rbx.kitbag import *
from rbx.kitbag import _live, _obj

V = Video(__file__); story.bind(V)
MB = (2.0, -34.0, 0.0)            # Eddie's mailbox
MT = 4.4                          # its top
LP = (-4.2, -32.5, 0.0)           # Larry at the mailbox
LS = 1.45


# ------------------------------------------------------------------ lava, trampoline, pudding
def lava_mat():
    if "lava" in core._MATS:
        return core._MATS["lava"]
    m = mat("lava", (0.3, 0.02, 0.0), 0.55); nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    g = nt.nodes.new("ShaderNodeNewGeometry"); nz = nt.nodes.new("ShaderNodeTexNoise"); nz.noise_dimensions = "4D"
    nz.inputs["Scale"].default_value = 0.28; nz.inputs["Detail"].default_value = 3; nz.inputs["Distortion"].default_value = 1.6
    nt.links.new(g.outputs["Position"], nz.inputs["Vector"])
    wv = nz.inputs["W"]
    wv.default_value = 0; wv.keyframe_insert("default_value", frame=1); wv.default_value = 22; wv.keyframe_insert("default_value", frame=1500)
    for fc in core.fcurves(nt.animation_data.action):
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"
    cr = nt.nodes.new("ShaderNodeValToRGB"); e = cr.color_ramp.elements
    e[0].position = 0.36; e[0].color = (0.16, 0.008, 0.0, 1); e[1].position = 0.7; e[1].color = (1.0, 0.5, 0.03, 1)
    k = e.new(0.46); k.color = (0.75, 0.045, 0.0, 1); k = e.new(0.57); k.color = (1.0, 0.14, 0.0, 1)
    nt.links.new(nz.outputs["Fac"], cr.inputs[0])
    nt.links.new(cr.outputs[0], b.inputs["Base Color"]); nt.links.new(cr.outputs[0], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 0.9
    return m


def lava(t0, t1, z=0.45, rise=None, center=(0, -34), bub=16, spread=14, half=170):
    """Flood of lava. rise = time it comes up."""
    ob = big_ground("lava", lava_mat(), z, half=half, n=8)
    if half < 100:                   # indoor pool: big_ground is centred on the street
        ob.location[0] = center[0]; ob.location[1] = center[1] + 34
    if rise is not None:
        ob.location[2] = -0.7; ob.keyframe_insert("location", frame=F(rise - 0.02)); ob.location[2] = z + 0.25; ob.keyframe_insert("location", frame=F(rise + 0.16))
        ob.location[2] = z; ob.keyframe_insert("location", frame=F(rise + 0.3))
    rnd = random.Random(int(t0 * 10)); Mb = mat("lava_bub", (1.0, 0.16, 0.0), 0.4, emit=(1.0, 0.2, 0.0), estr=1.1)
    a = rise if rise is not None else t0 - 0.4
    for i in range(bub):
        p = (center[0] + rnd.uniform(-spread, spread), center[1] + rnd.uniform(-spread, spread) * 0.7, z)
        s = sphere(f"bub{i}", rnd.uniform(0.25, 0.75), p, Mb, seg=12); ts = a + 0.15 + rnd.uniform(0, max(0.3, t1 - a - 0.2))
        for tt, k, dz in ((ts - 0.02, 0.01, 0), (ts + 0.28, 1.0, 0.15), (ts + 0.34, 1.3, 0.3), (ts + 0.38, 0.01, 0.3)):
            s.scale = (k,) * 3; s.location[2] = z + dz; s.keyframe_insert("scale", frame=F(tt)); s.keyframe_insert("location", frame=F(tt))
    light("lava_glow", "AREA", (center[0], center[1], z + 0.6), 1500, (1.0, 0.32, 0.06), 20, rot=(180, 0, 0), shadow=False)
    return ob


def splat_lava(name, loc, t, n=14, s=1.0, col="lava"):
    M = mat("lava_bub", (1.0, 0.16, 0.0), 0.4, emit=(1.0, 0.2, 0.0), estr=1.1) if col == "lava" else pud_mat()
    rnd = random.Random(sum(map(ord, name)))
    for i in range(n):
        o = sphere(f"{name}{i}", rnd.uniform(0.12, 0.34) * s, loc, M, seg=10); a = rnd.uniform(0, math.tau); r = rnd.uniform(1, 3) * s
        o.scale = (0.01,) * 3; o.keyframe_insert("scale", frame=F(t - 0.03)); o.scale = (1,) * 3; o.keyframe_insert("scale", frame=F(t + 0.03))
        for k in range(7):
            u = k / 6; o.location = (loc[0] + math.cos(a) * r * u, loc[1] + math.sin(a) * r * u, loc[2] + 4 * rnd.uniform(1.6, 1.7) * s * u * (1 - u))
            o.keyframe_insert("location", frame=F(t + 0.6 * u))
        o.scale = (0.01,) * 3; o.keyframe_insert("scale", frame=F(t + 0.62))


def tramp(dip=None, z=0.3):
    strip_ground()
    return big_ground("tramp", grid_mat("tramp", "#1c62d8", "#ffe14a", 3.0, 0.045), z, dip=dip)


def pud_mat():
    return mat("pudding", hexc("#f08a08"), 0.3, coat=0.4)


def flip_ground(ob, t):
    """The new floor snaps in with a wobble."""
    for dt, z in ((-0.03, -1.2), (0.08, 0.9), (0.18, 0.1), (0.28, 0.3)):
        ob.location[2] = z; ob.keyframe_insert("location", frame=F(t + dt))


# ------------------------------------------------------------------ props + cast
def larry(t0, t1, expr="smug", p=LP, rot=0.0, look=None, sack=False, s=LS):
    L = chars.Char("Larry", skin="#e6b48c", shirt="#c8281e", pants="#2b2b33", hair="buzz", hair_color="#ff7a1a", face="villain", sleeves="none",
                   shirt_kind="stripes", shirt_c2="#ff8a1e", scale=s)
    _live(L, t0, t1, expr); L.pose(t0, loc=p, rot=facing(p, look) if look else rot, armL=(6, 14), armR=(6, 14))
    Ms = mat("boot_steel", hexc("#c4cbd6"), 0.22, metal=0.85); Md = mat("boot_dark", hexc("#4a505c"), 0.35, metal=0.7)
    for i, h in enumerate((L.hpL, L.hpR)):
        sx = 1 if i == 0 else -1
        box(f"bt{i}", (1.22, 1.3, 1.5), (sx * 0.12, 0, -1.05), Ms, 0.12, parent=h, coll=L.coll)
        box(f"btf{i}", (1.34, 2.0, 0.75), (sx * 0.14, -0.35, -1.62), Ms, 0.2, parent=h, coll=L.coll)
        box(f"bts{i}", (1.4, 2.1, 0.22), (sx * 0.14, -0.35, -1.95), Md, 0.04, parent=h, coll=L.coll)
        for k in range(3):
            sphere(f"btr{i}{k}", 0.1, (sx * 0.12 - 0.35 + k * 0.35, -0.68, -0.6), Md, parent=h, coll=L.coll, seg=10)
        box(f"btb{i}", (1.28, 1.36, 0.16), (sx * 0.12, 0, -0.42), Md, 0.03, parent=h, coll=L.coll)
    if sack:
        b = bag("sack", L.hip, (0.5, 1.5, 1.0), 1.0); L.pose(t0, armL=(-30, 20))
    return L


def stomp_walk(L, t0, t1, a, b, rate=1.7, snd=True, splash_=True):
    L.walk(t0, t1, a, b, rate=rate, swing=34, arm=26, bob=0.25)
    st = 1 / (rate * 2); t = t0 + st * 0.5; k = 0
    while t < t1:
        u = (t - t0) / (t1 - t0); p = Vector(a).lerp(Vector(b), u)
        if splash_:
            splat_lava(f"sw{k}", (p.x, p.y, 0.5), t, 9, 1.0)
        if snd:
            sfx(t, "stomp", 0.6)
        t += st; k += 1


def mailbox(loc=MB, sz=1.0):
    r = empty("mbx", loc); Mb = mat("mb_blue", hexc("#2456c8"), 0.35, metal=0.2); Md = mat("mb_dark", hexc("#16306e"), 0.5)
    box("mb_b", (2.1, 1.9, 2.6), (0, 0, 2.2), Mb, 0.12, parent=r); cyl("mb_t", 1.0, 2.08, (0, 0, 3.4), Mb, 32, rot=(0, 90, 0), parent=r)
    box("mb_slot", (1.4, 0.1, 0.22), (0, -0.98, 3.3), Md, 0.02, parent=r); box("mb_hd", (1.6, 0.12, 0.12), (0, -1.02, 3.62), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 0.03, parent=r)
    label3d("mb_l", "MAIL", (0, -0.98, 2.3), 0.62, "#ffffff", parent=r)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(f"mb_g{sx}{sy}", (0.3, 0.3, 0.95), (sx * 0.8, sy * 0.7, 0.47), Md, 0.03, parent=r)
    r.scale = (1, 1, sz)
    return r


def on_mb(E, t, top=MT, p=MB):
    """Sitting on the mailbox."""
    E.pose(t, loc=(p[0], p[1] - 0.1, top - 1.5), legL=(78, 6), legR=(78, 6), armL=(20, 14), armR=(20, 14))
    return E


def up_people(t0, t1, mode="scared", cars=((-7, -30, 90), (8, -27, 80)), seed=1):
    """Townspeople standing on parked cars (car roof z 4.3)."""
    for i, (x, y, r) in enumerate(cars):
        W.car(f"cr{i}", (x, y, 0), ["#3f7fd9", "#f2c14e", "#63c06a"][i % 3], rot=r)
    people(t0, t1, mode, [(x + d, y + e, 4.3) for (x, y, r) in cars for d, e in ((-1.7, 0.2), (0.8, -0.2))], look=(0, -50, 0), seed=seed)


def lamp(loc):
    M = mat("lamp_pole", hexc("#2b3038"), 0.4, metal=0.6)
    cyl("lp", 0.2, 13, (loc[0], loc[1], 6.5), M, 14); cyl("lpb", 0.5, 0.8, (loc[0], loc[1], 0.4), M, 16)
    sphere("lpg", 0.8, (loc[0], loc[1], 13.4), mat("lp_g", (1, .95, .8), 0.3, emit=(1, .95, .8), estr=1.5), seg=18)


def fridge(name, loc, parent=None, s=1.0):
    r = empty(name, loc, parent=parent); r.scale = (s,) * 3
    box(name + "_b", (3.0, 2.6, 6.0), (0, 0, 3.0), mat("fr_mint", hexc("#8fe0cf"), 0.25, coat=0.4), 0.22, parent=r)
    box(name + "_l", (3.04, 0.1, 0.1), (0, -1.28, 4.0), mat("fr_ln", hexc("#3f8f80"), 0.5), 0, parent=r)
    for z, h in ((4.8, 0.9), (2.7, 1.8)):
        box(f"{name}_h{z}", (0.16, 0.25, h), (-1.1, -1.42, z), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 0.05, parent=r)
    for i, (x, z, c) in enumerate(((0.3, 5.0, "#e8574a"), (0.8, 4.7, "#f2c14e"), (0.2, 2.9, "#4aa5e8"))):
        box(f"{name}_m{i}", (0.35, 0.08, 0.35), (x, -1.33, z), mat("mg" + c, hexc(c), 0.5), 0.05, parent=r)
    return r


def sit_on(ch, t, p):
    ch.pose(t, loc=(p[0], p[1], p[2] - 1.5), legL=(82, 5), legR=(82, 5))
    return ch


def overhead(L, t):
    L.pose(t, armL=(174, 8), armR=(174, 8))


# ================================================================== HOOK
@S(1, 0, 6, "HOOK: Eddie on the mailbox in a lava sea, Larry looming, crash zoom")
def s01(t0, t1):
    street(); lava(t0, t1, bub=22, spread=10); mailbox()
    E = ed(t0, t1, "panic", MB); on_mb(E, t0); flail(E, t0, t1)
    L = larry(t0, t1, "grin", (-2.6, -27.5, 0), rot=12, s=1.75); stomp_walk(L, t0, t1, (-3.9, -28, 0), (-3.2, -31.5, 0)); L.pose(t0, rot=16); L.pose(t1, rot=16)
    cam = Cam(); ck(cam, t0, (0.4, -50.0, 2.4), (-0.6, -33, 5.2), 20, 12); ck(cam, t1, (0.0, -48.6, 2.6), (-0.6, -33, 5.6), 20, 12); cam.crash(t0, 14, 20, 0.18); cam.handheld(1.6)
    sfx(0.0, "whoosh"); sfx(0.05, "flame", 0.9); sfx(0.3, "stomp")


@S(2, 6, 12, "the floor is lava, it is: the street floods, people on cars")
def s02(t0, t1):
    street(); tr = T(9); lava(t0, t1, rise=tr, bub=26, spread=16)
    up_people(t0, t1, cars=((-4, -31, 84), (6.5, -25, 95)))
    K = townie(3, t0, t1, "shout"); K.pose(t0, loc=(1.6, -38, 0), rot=-10, armL=(130, 40), armR=(130, 40)); K.jump(tr - 0.2, 5.5, 0.9); K.face(tr, "scream")
    cam = Cam(); ck(cam, t0, (2, -55, 13), (0, -30, 3), 20, 16); ck(cam, t1, (0, -52, 10), (0, -30, 3), 20, 16); cam.handheld(1.4)
    sfx(tr, "flame"); sfx(tr, "fwoomp", 0.8); sfx(tr + 0.1, "gasp", 0.7)


@S(3, 12, 18, "I just beat a robber: Larry shot into the sky off the trampoline street")
def s03(t0, t1):
    street(); tramp()
    L = larry(t0, t1, "panic", (0, -26, 6)); L.pose(t0, loc=(0, -27, 5), rot=0, armL=(150, 40), armR=(150, 40), legL=(20, 20), legR=(-10, 20)); L.pose(t1, loc=(0, -27, 26), rot=60); flail(L, t0, t1)
    E = ed(t0, t1, "joy", (3.4, -40, 0.3), rot=200); E.act(t0, "point", armR=(140, 10))
    cam = Cam(); ck(cam, t0, (4.5, -50, 3), (1, -30, 8.5), 19, 16); ck(cam, t1, (4.5, -50, 3), (1, -30, 21), 19, 16); cam.handheld(1.4)
    sfx(t0, "boing"); sfx(t0 + 0.1, "whoosh")


@S(4, 18, 21, "with one word!: Eddie, smug, one finger up")
def s04(t0, t1):
    street(); mailbox((0, -34, 0))
    E = ed(t0, t1, "smug", ST); on_mb(E, t0, p=ST); E.pose(t0, armR=(20, 14)); E.act(t0 + 0.05, "wave", armR=(165, 8), armL=(20, 14))
    cam = Cam(); cam.push(t0, t1, (0, -34, 7.0), 8.6, 7.2, yaw=10, pitch=0, lens=26, fstop=5); cam.handheld(1.1)
    sfx(t0 + 0.1, "ding", 0.8)


# ================================================================== RULE
@S(5, 21, 26, "somebody yells it: a kid shouts into the street")
def s05(t0, t1):
    street()
    K = townie(9, t0, t1, "shout", hair="bob", hair_color="#c0502a", face="girl"); K.pose(t0, loc=ST, rot=8); K.pose(t0, armL=(125, -25), armR=(125, -25)); K.pose(t0, head=(0, -14, 0))
    K.talk(t0, t1, open_m="talk_wide", wide_m="scream", rest="grimace")
    people(t0, t1, "lookup", [(-5, -26, 0), (4.5, -25, 0), (0.5, -22, 0)], look=(0, -40, 0))
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.3), 9.0, 6.6, yaw=-14, pitch=2, lens=25, fstop=5, yaw1=-4); cam.crash(T(24), 23, 27, 0.1); cam.handheld(1.3)
    sfx(T(24), "gasp", 0.8)


@S(6, 26, 33, "three seconds to climb: a stampede toward the cars")
def s06(t0, t1):
    street(); W.car("c6", (0, -30, 0), "#3f7fd9", rot=88); W.car("c6b", (10, -24, 0), "#f2c14e", rot=70); lamp((-7, -30, 0))
    for i, (a, b) in enumerate((((-9, -44, 0), (-4.5, -34, 0)), ((7, -46, 0), (3, -34.5, 0)), ((-1, -48, 0), (-0.6, -35, 0)), ((11, -40, 0), (7, -32, 0)))):
        K = townie(20 + i, t0, t1, "scream"); K.run(t0, t1, a, b, rate=4.4); K.pose(t1, armL=(150, 20), armR=(150, 20))
    cam = Cam(); ck(cam, t0, (9, -52, 10), (0, -35, 2), 20, 16); ck(cam, t1, (6, -51, 6.5), (0, -32, 3), 20, 16); cam.handheld(1.6)
    sfx(t0, "footsteps"); sfx(t0 + 0.2, "crowd", 0.5)


@S(7, 33, 36, "One. Two. Three.: three people hop up one by one as the numbers slam in")
def s07(t0, t1):
    street(); W.car("c7", (0, -30, 0), "#e8574a", rot=90)
    for i, (wi, x) in enumerate(((33, -2.8), (34, 0), (35, 2.8))):
        t = T(wi); K = townie(30 + i, t0, t1, "terror"); K.pose(t0, loc=(x, -36.5, 0), rot=180)
        K.pose(max(t0, t - 0.05), loc=(x, -36.5, 0), rot=180); K.pose(t + 0.16, loc=(x, -33, 6.6)); K.pose(t + 0.3, loc=(x, -30.4, 4.3), rot=0, armL=(60, 50), armR=(60, 50)); K.face(t + 0.2, "relief")
        n = label3d(f"n{i}", str(i + 1), (x, -35.5, 9.6), 3.0); pop(n, t + 0.04, 1.0); sfx(t, "stomp", 0.8); sfx(t + 0.05, "fwip", 0.6)
    cam = Cam(); cam.push(t0, t1, (0, -31, 6.4), 18.5, 16.5, yaw=0, pitch=5, lens=24, fstop=14); cam.handheld(1.2)


@S(8, 36, 37, "Hiss!: the lava surges in over a dropped ice cream")
def s08(t0, t1):
    street(); lava(t0, t1, rise=t0 + 0.05, bub=20, spread=6)
    r = empty("ice", (0, -35, 1.1), rot=(0, 25, 0)); cyl("ic_c", 0.05, 1.5, (0, 0, 0), mat("cone", hexc("#d89a4a"), 0.7), 20, r2=0.55, parent=r)
    b = sphere("ic_s", 0.7, (0, 0, 1.05), mat("scoop", hexc("#ff9ac2"), 0.5), parent=r); b.keyframe_insert("scale", frame=F(t0)); b.scale = (1.4, 1.4, 0.3); b.keyframe_insert("scale", frame=F(t1))
    r.keyframe_insert("location", frame=F(t0)); r.location[2] = -0.2; r.keyframe_insert("location", frame=F(t1))
    smoke("sm8", (0, -35, 1), t0, t1, 1.0, 6, col="#d8d0cc")
    cam = Cam(); cam.push(t0, t1, (0, -35, 1.1), 8.5, 7, yaw=8, pitch=16, lens=26, fstop=6); cam.handheld(1.4)
    sfx(t0, "flame"); sfx(t0 + 0.05, "spray")


# ================================================================== EXAMPLES
@S(9, 37, 42, "Teachers teach from the bookshelf: teacher on top, kids standing on desks")
def s09(t0, t1):
    R, ks = class_scene(t0, t1, kids=5, board="chalk_due.png", skip=((-2.5, 1.5), (2.5, 1.5))); lava(t0, t1, z=0.7, center=(0, 5), bub=14, spread=9, half=11)
    for i, k in enumerate(ks):
        k.pose(t0, loc=(k.desk[0], k.desk[1], 3.4), rot=180, legL=(0, 0), legR=(0, 0), armL=(5, 6), armR=(5, 6))
    bx = 1.2; Mw = wood("wood_cab", "#6e4229", "#a06a45", 2.0)
    box("bs_b", (5.4, 0.3, 6.4), (bx, 13.6, 3.2), Mw, 0.03)
    for sx in (-1, 1):
        box(f"bs_s{sx}", (0.3, 1.8, 6.4), (bx + sx * 2.7, 12.8, 3.2), Mw, 0.03)
    for z in (0.2, 2.2, 4.2, 6.4):
        box(f"bs_h{z}", (5.6, 1.9, 0.25), (bx, 12.8, z), Mw, 0.03)
    rnd = random.Random(2)
    for z in (2.35, 4.35):
        for k in range(11):
            h = rnd.uniform(1.1, 1.6); c = rnd.choice(["#d9453a", "#3f7fd9", "#f2c14e", "#63c06a", "#9b6ad6"])
            box(f"bk{z}{k}", (0.38, 1.1, h), (bx - 2.3 + k * 0.45, 12.6, z + h / 2), mat("bk" + c, hexc(c), 0.6), 0.02)
    Q = teach(t0, t1, "joy", (bx, 12.8, 6.52), 0); lips(Q, t0, t1); Q.act(t0 + 0.2, "point_l", armL=(120, 40))
    cam = Cam(); ck(cam, t0, (0.4, -5.5, 5.4), (0.9, 12, 4.6), 20, 14); ck(cam, t1, (0.8, -3.5, 6.6), (1.0, 12, 7.0), 21, 14); cam.handheld(1.0)
    sfx(t0, "flame", 0.5); sfx(t0 + 0.3, "chat", 0.5)


@S(10, 42, 47, "The mailman delivers on stilts: long wobbly legs over the lava")
def s10(t0, t1):
    street(); lava(t0, t1, bub=18, spread=10)
    M = mailman(t0, t1, "joy", (3.5, -33, 7.0)); M.pose(t0, loc=(4.2, -33, 7.0), rot=-70); M.pose(t1, loc=(-1.6, -33, 7.0), rot=-70)
    Mw = mat("stilt", hexc("#c8843c"), 0.6)
    for i, h in enumerate((M.hpL, M.hpR)):
        cyl(f"stl{i}", 0.17, 9.0, (0, 0, -6.3), Mw, 12, parent=h, coll=M.coll); box(f"stf{i}", (0.8, 1.2, 0.2), (0, 0, -2.05), Mw, 0.03, parent=h, coll=M.coll)
    M.wiggle(t0, t1, "legL", (13, 0), 4, (0, 3)); M.wiggle(t0 + 0.125, t1, "legR", (13, 0), 4, (0, 3)); M.wiggle(t0, t1, "armR", (30, 10), 3, (90, 20))
    M.pose(t0, armL=(60, -10)); box("mlbag", (1.3, 0.7, 1.1), (1.2, 0, 0.3), mat("mbag", hexc("#8a5634"), 0.7), 0.1, parent=M.hip, coll=M.coll)
    for i in range(5):
        l = box(f"let{i}", (0.9, 0.05, 0.6), (3 - i, -34, 11), mat("letter", hexc("#ffffff"), 0.6, emit=(1, 1, 1), estr=0.15), 0.01)
        arc(l, t0 + 0.1 + i * 0.18, t0 + 0.7 + i * 0.18, (3 - i, -33.6, 10), (5 - i * 2.2, -37.5, 3), 1.2, (200, 90, 0))
    cam = Cam(); ck(cam, t0, (1, -51, 3), (3, -33, 6.2), 20, 14); ck(cam, t1, (0, -50, 3), (-0.6, -33, 6.6), 20, 14); cam.handheld(1.2)
    sfx(t0 + 0.05, "creak", 0.8); sfx(t0 + 0.3, "paper", 0.6)


@S(11, 47, 55, "Grandma lives on top of the fridge: tilt up from the lava floor")
def s11(t0, t1):
    kitchen(); lava(t0, t1, z=0.7, center=(2, 0), bub=16, spread=7, half=14)
    fridge("fr11", (3.2, 1.6, 0)); G = granny(t0, t1, "joy", (3.2, 1.3, 4.5)); sit_on(G, t0, (3.2, 0.7, 6.0)); G.pose(t0, armR=(80, -10), armL=(20, 20))
    cyl("tcup", 0.22, 0.32, (0, -0.15, -1.75), mat("cup_w", hexc("#ffffff"), 0.3), 16, parent=G.shR, coll=G.coll)
    lp = empty("lampf", (5.6, 1.6, 6.0)); cyl("fl_p", 0.06, 1.8, (5.0 - 5.6 - 0.3, 0, 0.9), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 8, parent=lp)
    cyl("fl_s", 0.6, 0.7, (-0.9, 0, 2.0), mat("shade", hexc("#f2a13e"), 0.6, emit=hexc("#f2a13e"), estr=0.8), 20, r2=0.3, parent=lp)
    G.look(T(51), 12, 0); G.pose(T(52), armL=(160, 25)); G.wiggle(T(52), t1, "armL", (8, 15), 7, (160, 25))
    cam = Cam(); ck(cam, t0, (0.8, -11, 3.5), (2.8, 1, 2.0), 23, 10); ck(cam, T(51), (1.2, -9.6, 6.6), (3.1, 1, 7.4), 24, 10); ck(cam, t1, (1.6, -8.4, 7.2), (3.1, 1, 8.1), 25, 8); cam.handheld(1.0)
    sfx(t0, "flame", 0.5); sfx(T(51), "aww", 0.6)


# ================================================================== ME
@S(12, 55, 57, "Me?: Eddie looks up")
def s12(t0, t1):
    street(); E = ed(t0, t1, "worried", ST, 10); E.look(t0 + 0.1, 0, -14)
    cam = Cam(); cam.push(t0, t1, up(ST, 4.5), 6.2, 5.2, yaw=6, pitch=-4, lens=27, fstop=4); cam.handheld(1.0)


@S(13, 57, 62, "the worst climber in town: he hugs a lamp post and squeaks down it")
def s13(t0, t1):
    street(); lamp((0, -33, 0)); E = ed(t0, t1, "determined", (0, -33.9, 5.2), 180)
    E.pose(t0, loc=(1.15, -33, 5.4), rot=-90, armL=(95, -14), armR=(95, -14), legL=(60, 4), legR=(60, 4), head=(55, 0, 0)); ts = T(59)
    E.pose(ts, loc=(1.15, -33, 5.8)); E.face(ts, "terror"); E.pose(t1 - 0.1, loc=(1.15, -33, -0.6)); set_interp(E.root, "location", F(ts), "BEZIER", "EASE_IN")
    people(t0, t1, "laugh", [(-5, -30, 0), (5, -29, 0)], look=(0, -34, 0))
    cam = Cam(); ck(cam, t0, (-1.5, -46, 6), (0.4, -33, 8.6), 24, 10); ck(cam, ts, (-1.2, -45.5, 6), (0.4, -33, 9), 24, 10); ck(cam, t1, (-1, -45, 3.6), (0.4, -33, 3.4), 24, 10); cam.handheld(1.0)
    sfx(ts, "squeak"); sfx(ts + 0.05, "zip", 0.6); sfx(t1 - 0.12, "bonk")


@S(14, 62, 70, "four hours on a mailbox: bored, a pigeon on his head, the clock spins")
def s14(t0, t1):
    street(); lava(t0, t1, bub=16, spread=9); mailbox((0, -34, 0))
    E = ed(t0, t1, "bored", ST); on_mb(E, t0, p=ST); E.pose(t0, armL=(125, -28), armR=(60, -10), head=(8, 10, 12), torso=(0, 12, 0)); E.face(T(66), "sleepy")
    p, hp = pigeon2("pg14", (0, 0.05, 0.98), 0.85, 20); p.parent = E.head; bob_head(hp, t0, t1, 2.5, 0.1)
    c = empty("clk", (-2.9, -33.5, 8.6)); cyl("ck_f", 1.35, 0.2, (0, 0, 0), mat("ck_w", hexc("#fffdf4"), 0.4), 40, rot=(90, 0, 0), parent=c); cyl("ck_r", 1.55, 0.18, (0, 0.05, 0), mat("ck_r", hexc("#d9302a"), 0.4), 40, rot=(90, 0, 0), parent=c)
    for i, (l, turns) in enumerate(((0.75, 0.34), (1.1, 4.0))):
        h = empty(f"ck_h{i}", (0, -0.15, 0), parent=c); box(f"ck_hb{i}", (0.14, 0.05, l), (0, 0, l / 2), mat("ck_k", hexc("#151515"), 0.5), 0, parent=h)
        h.keyframe_insert("rotation_euler", index=1, frame=F(t0)); h.rotation_euler[1] = turns * math.tau; h.keyframe_insert("rotation_euler", index=1, frame=F(t1)); set_interp(h, "rotation_euler", F(t0), "LINEAR")
    cam = Cam(); cam.push(t0, t1, (-0.6, -34, 6.0), 13.5, 11.8, yaw=-4, pitch=3, lens=23, fstop=9, yaw1=5); cam.handheld(1.0)
    sfx(t0 + 0.1, "pigeon", 0.7); sfx(T(65), "crickets", 0.7)


# ================================================================== LARRY
@S(15, 70, 76, "Then Lava Larry came to town: low angle, he stomps in")
def s15(t0, t1):
    street((55, 0, -20)); L = larry(t0, t1, "smug", ST); stomp_walk(L, t0, t1, (0, -24, 0), (0, -33, 0), 1.5, splash_=False)
    for i, tt in enumerate((0.33, 0.66)):
        dust(f"d15{i}", (0, -26 - i * 3.5, 0.2), t0 + tt, 0.8)
    cam = Cam(); ck(cam, t0, (2.6, -44, 0.8), (0, -26, 5.0), 26, 12); ck(cam, t1, (1.6, -43.5, 0.9), (0, -33, 4.8), 21, 12); cam.handheld(1.8)
    sfx(t0, "boom", 0.7)


@S(16, 76, 81, "giant metal boots: close on the boots, CLANG")
def s16(t0, t1):
    street(); L = larry(t0, t1, "smug", ST); tc = T(79)
    L.pose(t0, legL=(28, 4)); L.pose(tc - 0.15, legL=(55, 6)); L.pose(tc, legL=(0, 4)); dust("d16", (1.2, -32.6, 0.1), tc, 0.35)
    sparkle("sp16", (-0.9, -35.4, 1.3), tc + 0.1, 0.6, col="#ffffff")
    cam = Cam(); cam.push(t0, t1, (0, -34, 1.2), 10.5, 9.0, yaw=-22, pitch=6, lens=26, fstop=7, yaw1=-10); cam.crash(tc, 24, 28, 0.08); cam.handheld(1.4)
    sfx(tc, "clang"); sfx(tc, "stomp", 0.8)


@S(17, 81, 83, "Lava proof!: he stands in lava and grins")
def s17(t0, t1):
    street(); lava(t0, t1, bub=16, spread=7); L = larry(t0, t1, "grin", ST); L.act(t0, "cross"); splat_lava("sl17", (0, -35.5, 0.5), t0 + 0.05, 12)
    cam = Cam(); cam.push(t0, t1, (0, -34, 3.9), 14, 12.4, yaw=12, pitch=0, lens=22, fstop=8); cam.handheld(1.2)
    sfx(t0, "flame", 0.8)


def yell(t0, t1, p, yaw, sack=False, lens=27, d=(9.5, 7.6), i=0):
    street(); L = larry(t0, t1, "shout", p, yaw, sack=sack); lips(L, t0, t1, "shout"); L.pose(t0, armL=(120, -25), armR=(120, -25), head=(0, -12, 0)); L.pose(t1, head=(0, -20, 0), torso=(0, -5, 0))
    lava(t0, t1, rise=t1 - 0.14, bub=0)
    cam = Cam(); cam.push(t0, t1, up(p, 6.6), d[0], d[1], yaw=yaw * 0.7, pitch=-6, lens=lens, fstop=6); cam.crash(t0, lens - 5, lens, 0.12); cam.handheld(1.8)
    sfx(t0 + 0.02, "gasp", 0.4)
    return L


@S(18, 83, 87, "\"The floor is lava!\"")
def s18(t0, t1):
    yell(t0, t1, ST, 12)


@S(19, 87, 92, "Everybody jumped on a car: a wobbling pile of people on one tiny car")
def s19(t0, t1):
    street(); lava(t0, t1, bub=22, spread=10); c = W.car("c19", (0, -32, 0), "#f2c14e", rot=90)
    pts = [(-3.1, -32, 3.2), (-1.1, -32.4, 4.3), (1.1, -32.2, 4.3), (3.2, -32, 3.2), (-0.2, -31.2, 9.3), (1.9, -31.4, 8.9), (-2.0, -31.4, 8.7)]
    people(t0, t1, "scared", pts, look=(0, -50, 0), seed=3)
    d = W.dog("dg19", (0.4, -31.6, 14.4)); d.scale = (0.8,) * 3
    cam = Cam(); cam.push(t0, t1, (0, -32, 7.6), 23, 20, yaw=-10, pitch=3, lens=22, fstop=14, yaw1=6); cam.handheld(1.5)
    sfx(t0 + 0.05, "crowd", 0.8); sfx(t0 + 0.2, "creak", 0.8)


def bankstreet():
    town_scene(); W.sun(4.2, rot=(48, 0, 205)); return bank()


@S(20, 92, 99, "Larry walked right into the bank: through the lava, doors fly open")
def s20(t0, t1):
    drs = bankstreet(); lava(t0, t1, center=(0, -50), bub=18, spread=9); open_doors(drs, T(96))
    L = larry(t0, t1, "smug", (0, -44, 0)); stomp_walk(L, t0, t1, (1.0, -44, 0), (0, -57.5, 0), 1.9)
    money_rain("m20", (0, -57, 2), T(97), t1 + 0.5, 14, 4, 9, 2)
    cam = Cam(); ck(cam, t0, (5, -30, 5), (0.5, -48, 4.5), 20, 14); ck(cam, t1, (3, -36, 6), (0, -59, 5.5), 20, 14); cam.handheld(1.4)
    sfx(T(96), "door"); sfx(T(98), "cashier")


@S(21, 99, 103, "\"The floor is lava!\" with the sack")
def s21(t0, t1):
    yell(t0, t1, (1, -35, 0), -22, sack=True, lens=25)


@S(22, 103, 108, "He took the toy store: the whole shop over his head")
def s22(t0, t1):
    street(); lava(t0, t1, bub=16, spread=10); L = larry(t0, t1, "grin", (0, -30, 0)); stomp_walk(L, t0, t1, (2.4, -31, 0), (-1.2, -33, 0), 2.0); L.pose(t0, rot=0); L.pose(t1, rot=0)
    shop("tsh", 0, -5, 14, 9, "#ff8fb8", "toy_sign"); r = empty("tsr", (0, 0, 0))
    for o in pre_("tsh"):
        o.parent = r
    for tt, x, y in ((t0, 2.4, -31), (t1, -1.2, -33)):
        r.scale = (0.62,) * 3; r.location = (x, y, 9.6); r.keyframe_insert("location", frame=F(tt))
    set_interp(r, "location", F(t0), "LINEAR"); noise(r, "rotation_euler", 1, 0.12, 7)
    fix_arms(L, t0, t1)
    cam = Cam(); cam.push(t0, t1, (0.3, -32, 7.6), 24, 21.5, yaw=8, pitch=0, lens=21, fstop=14); cam.handheld(1.4)
    sfx(t0, "rise", 0.5); sfx(t0 + 0.1, "crash", 0.6)


def pre_(n):
    return [o for o in D.objects if o.name.startswith(n)]


def fix_arms(L, t0, t1):
    """Overhead carry: drop the walk's arm swing."""
    for sh in (L.shL, L.shR):
        sh.animation_data_clear()
    overhead(L, t0)


@S(23, 108, 112, "\"The floor is lava!\" extreme close")
def s23(t0, t1):
    yell(t0, t1, ST, 4, lens=30, d=(7.4, 5.8))


@S(24, 112, 116, "He took Grandma's fridge: carried overhead")
def s24(t0, t1):
    street(); lava(t0, t1, bub=16, spread=10); L = larry(t0, t1, "grin", (0, -32, 0)); stomp_walk(L, t0, t1, (-2.5, -31, 0), (1.5, -33, 0), 2.0); L.pose(t0, rot=8); L.pose(t1, rot=8); fix_arms(L, t0, t1)
    f = fridge("fr24", (0, 0, 9.1), None, 1.25); G = granny(t0, t1, "gasp", ST)
    for tt, p in ((t0, (-2.5, -31)), (t1, (1.5, -33))):
        f.location = (p[0], p[1], 9.2); f.keyframe_insert("location", frame=F(tt)); sit_on(G, tt, (p[0], p[1] - 0.7, 16.7))
    set_interp(f, "location", F(t0), "LINEAR"); set_interp(G.root, "location", F(t0), "LINEAR"); flail(G, t0, t1)
    cam = Cam(); cam.push(t0, t1, (-0.2, -32, 10.2), 27, 24.5, yaw=-6, pitch=0, lens=21, fstop=14); cam.handheld(1.4)
    sfx(t0 + 0.05, "creak"); sfx(t0 + 0.1, "swat", 0.6)


@S(25, 116, 120, "With Grandma on it!: furious Grandma swings her purse")
def s25(t0, t1):
    street(); f = fridge("fr25", (0, -34, 8.0)); G = granny(t0, t1, "furious", ST); sit_on(G, t0, (0, -34.7, 14.0)); G.pose(t0, armL=(40, 30)); G.wiggle(t0, t1, "armR", (45, 10), 5, (110, 10))
    box("purse", (0.9, 0.5, 0.75), (0, -0.1, -2.5), mat("purse", hexc("#d9306a"), 0.4), 0.12, parent=G.shR, coll=G.coll)
    f.keyframe_insert("rotation_euler", frame=F(t0)); noise(f, "rotation_euler", 1, 0.05, 5)
    cam = Cam(); cam.push(t0, t1, (0, -34.5, 15.7), 11.0, 9.4, yaw=-12, pitch=2, lens=24, fstop=6, yaw1=4); cam.handheld(1.5)
    for k in range(3):
        sfx(t0 + 0.1 + k * 0.4, "swat", 0.6)


# ================================================================== FACE OFF
@S(26, 120, 127, "he stomped up to my mailbox")
def s26(t0, t1):
    street(); lava(t0, t1, bub=18, spread=9); mailbox(); E = ed(t0, t1, "terror", MB); on_mb(E, t0); E.look(t0, -40, 0); E.pose(t0, armL=(60, 30), armR=(60, 30))
    L = larry(t0, t1, "smug", LP); stomp_walk(L, t0, t1 - 0.15, (-13, -28.5, 0), (-3.2, -32.5, 0), 1.9); L.pose(t1 - 0.1, rot=60)
    cam = Cam(); ck(cam, t0, (2, -52, 5.5), (-3.5, -33, 4.4), 20, 14); ck(cam, t1, (0.5, -49, 4.4), (-0.4, -33, 4.8), 20, 14); cam.handheld(1.8)


@S(27, 127, 131, "\"Nowhere to run, kid!\": Larry fills the frame, lit by lava")
def s27(t0, t1):
    street(); lava(t0, t1, bub=10, spread=8); L = larry(t0, t1, "smug", (-0.5, -31.5, 0), 5); L.talk(t0, t1, V.span(t0, t1), open_m="talk_wide", wide_m="grin", rest="smirk"); L.pose(t0, torso=(0, 8, 0), head=(0, 10, 0), armL=(30, 40), armR=(30, 40)); L.pose(t1, torso=(0, 24, 0), head=(0, 4, 6), armL=(80, 20), armR=(80, 20))
    mailbox((2.4, -37.8, 0)); E = ed(t0, t1, "terror", ST); on_mb(E, t0, p=(2.4, -37.8, 0)); E.pose(t0, rot=150)
    cam = Cam(); ck(cam, t0, (0.4, -44.5, 6.2), (-0.3, -32, 6.4), 23, 8); ck(cam, t1, (0.2, -43.3, 6.2), (-0.3, -32, 6.2), 24, 8); cam.handheld(1.4)
    sfx(t0, "zombie", 0.4)


@S(28, 131, 136, "my mailbox was melting: it sags, Eddie slides toward the lava")
def s28(t0, t1):
    street(); lava(t0, t1, bub=18, spread=7); m = mailbox((0, -34, 0)); E = ed(t0, t1, "panic", ST); flail(E, t0, t1)
    for u in (0, 0.35, 0.7, 1.0):
        z = 1.0 - 0.5 * u; t = t0 + (t1 - t0) * u; m.scale = (1 + 0.35 * u, 1 + 0.25 * u, z); m.keyframe_insert("scale", frame=F(t)); m.rotation_euler[1] = math.radians(9 * u); m.keyframe_insert("rotation_euler", frame=F(t))
        E.pose(t, loc=(0.35 * u, -34.1, MT * z - 1.5), legL=(78 + 25 * u, 10), legR=(78 + 25 * u, 10), torso=(0, -6 * u, -6 * u))
    for k in range(7):
        s = sphere(f"drp{k}", 0.22, (-1 + k * 0.34, -35.0, 3.4), mat("mb_blue", hexc("#2456c8"), 0.35, metal=0.2), (1, 1, 1.7), seg=12); s.keyframe_insert("location", frame=F(t0)); s.location[2] = 0.8 + (k % 3) * 0.4; s.keyframe_insert("location", frame=F(t1))
    smoke("sm28", (0, -33, 1), t0, t1, 1.0, 5, col="#d8d0cc")
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.4), 13, 10.8, yaw=8, pitch=5, lens=23, fstop=8); cam.handheld(1.7)
    sfx(t0, "spray"); sfx(t0 + 0.3, "creak", 0.9)


@S(29, 136, 140, "Then I noticed something: eyes")
def s29(t0, t1):
    street(); lava(t0, t1, bub=0); E = ed(t0, t1, "worried", ST); ts = T(139); E.look(t0 + 0.1, 0, 10); E.face(ts, "shock"); E.look(ts, 0, 20)
    cam = Cam(); cam.push(t0, t1, up(ST, 4.6), 5.6, 4.3, yaw=-8, pitch=2, lens=29, fstop=4); cam.handheld(0.8)
    sfx(ts, "ding", 0.8)


def floor_face(t0, t1, z=0.5, c=(0, -34)):
    """The floor itself has eyes and an ear."""
    Mw, Mk = mat("ff_w", hexc("#fff7e0"), 0.3), mat("ff_k", hexc("#1a0a05"), 0.3); eyes = []
    for sx in (-1, 1):
        e = empty(f"ff{sx}", (c[0] + sx * 1.9, c[1], z + 0.2)); sphere(f"ffw{sx}", 1.3, (0, 0, 0), Mw, (1, 1, 1), parent=e, seg=28)
        p = sphere(f"ffp{sx}", 0.6, (0.0, -0.85, 0.7), Mk, seg=20, parent=e); eyes.append((e, p))
        lid = sphere(f"ffl{sx}", 1.42, (0, 0.12, 0.05), lava_mat(), parent=e, seg=28); lid.scale = (1, 0.9, 0.9)
    return eyes


@S(30, 140, 146, "The floor isn't on his side: lava ripples around his boots, two eyes open in it")
def s30(t0, t1):
    street(); lava(t0, t1, bub=10, spread=8); ey = floor_face(t0, t1, c=(1.2, -38)); L = larry(t0, t1, "smug", (-0.5, -30.5, 0), 0); L.act(t0, "cross")
    for e, p in ey:
        pop(e, T(143), 1.0); e.rotation_euler[2] = 0; e.keyframe_insert("rotation_euler", frame=F(T(144))); e.rotation_euler[2] = 0.6; e.keyframe_insert("rotation_euler", frame=F(T(144) + 0.2))
    cam = Cam(); ck(cam, t0, (0.5, -51, 4.2), (0.2, -34, 4.4), 21, 14); ck(cam, t1, (0.8, -49, 4.0), (0.5, -35, 3.2), 21, 14); cam.handheld(1.1)
    sfx(T(143), "pop"); sfx(T(143) + 0.25, "squeak", 0.7)


@S(31, 146, 149, "It just listens: the floor grows an ear")
def s31(t0, t1):
    street(); lava(t0, t1, bub=8, spread=6); ey = floor_face(t0, t1, c=(-0.6, -34)); r = empty("ear", (3.0, -33.6, 0.4))
    M = lava_mat(); o = torus("ear_o", 1.1, 0.34, (0, 0, 1.4), M, parent=r, seg=30); o.scale = (0.8, 1, 1.15); i = torus("ear_i", 0.5, 0.22, (-0.1, -0.1, 1.5), mat("lava_bub", (1.0, 0.16, 0.0), 0.4, emit=(1.0, 0.2, 0.0), estr=1.1), parent=r, seg=24)
    sphere("ear_l", 0.45, (-0.2, 0, 0.2), M, parent=r, seg=16); pop(r, T(148) - 0.05, 1.15); noise(r, "rotation_euler", 1, 0.25, 6)
    cam = Cam(); cam.push(t0, t1, (0.55, -34, 1.6), 17, 15.6, yaw=-4, pitch=10, lens=23, fstop=8); cam.handheld(1.0)
    sfx(T(148) - 0.05, "boing", 0.7)


# ================================================================== THE WORD
@S(32, 149, 152, "So I yelled")
def s32(t0, t1):
    street(); lava(t0, t1, bub=8); mailbox((0, -34, 0), 0.55); E = ed(t0, t1, "determined", ST); on_mb(E, t0, MT * 0.55, ST); E.pose(t0, head=(0, 0, 0), torso=(0, 0, 0)); E.pose(t1 - 0.1, head=(0, -22, 0), torso=(0, -12, 0), armL=(125, -25), armR=(125, -25)); E.face(T(151), mouth="o")
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.9), 8.4, 6.6, yaw=8, pitch=0, lens=26, fstop=5); cam.handheld(1.1)
    sfx(t0, "rise", 0.6)


@S(33, 152, 157, "\"The floor is a trampoline!\": the lava snaps into a trampoline")
def s33(t0, t1):
    street(); strip_ground(); lv = lava(t0, t1, bub=10); tt = T(156)
    lv.keyframe_insert("location", frame=F(tt)); lv.location[2] = -6; lv.keyframe_insert("location", frame=F(tt + 0.1))
    g = big_ground("tramp", grid_mat("tramp", "#1c62d8", "#ffe14a", 3.0, 0.045), 0.3); g.location[2] = -8; g.keyframe_insert("location", frame=F(t0)); g.keyframe_insert("location", frame=F(tt - 0.08)); flip_ground(g, tt)
    mailbox(MB, 0.55); E = ed(t0, t1, "shout", MB); on_mb(E, t0, MT * 0.55); lips(E, t0, t1, "shout"); E.pose(t0, armL=(125, -25), armR=(125, -25), rot=-35, head=(0, -12, 0))
    L = larry(t0, t1, "smug", (-4.4, -31.5, 0), 25); L.face(tt, "shock"); L.act(tt, "shock"); L.jump(tt + 0.05, 2.0, 0.5)
    up_people(t0, t1, "lookup", cars=((8.5, -20, 80),))
    cam = Cam(); ck(cam, t0, (4, -49, 7), (-0.6, -32.5, 3.8), 20, 14); ck(cam, t1, (3, -51, 9), (-0.6, -32, 4.0), 20, 14); cam.handheld(1.6)
    sfx(tt, "fwoomp"); sfx(tt + 0.05, "sparkle", 0.7)


def bounce_scene(t0, t1, h0, h1, expr, dipv=1.0, cam_=True):
    street(); g = tramp((0, -32, 3.6, 5.0)); L = larry(t0, t1, expr, (0, -32, 0.3))
    td = t0 + 0.09
    dipkey(g, t0, 0.5 * dipv); dipkey(g, td, dipv); dipkey(g, td + 0.12, -0.18 * dipv); dipkey(g, td + 0.25, 0.08); dipkey(g, td + 0.38, 0)
    L.pose(t0, loc=(0, -32, 0.3 - 1.8 * dipv), legL=(20, 8), legR=(20, 8), armL=(40, 40), armR=(40, 40)); L.pose(td, loc=(0, -32, 0.3 - 3.6 * dipv), hipz=-0.4); L.pose(td + 0.14, hipz=0)
    L.pose(t1, loc=(0, -32, h1)); set_interp(L.root, "location", F(td), "BEZIER", "EASE_OUT")
    return g, L


@S(34, 157, 158, "Boing!")
def s34(t0, t1):
    g, L = bounce_scene(t0, t1, 0, 7.5, "shock", 0.6); flail(L, t0 + 0.2, t1); E = ed(t0, t1, "joy", (6, -31, 0.3), -30); E.act(t0, "cheer"); E.jump(t0 + 0.1, 3, 0.5, (6, -31, 0.3))
    cam = Cam(); ck(cam, t0, (2, -52, 5), (1, -32, 5.2), 20, 14); ck(cam, t1, (1.6, -51, 5), (1, -32, 8.6), 20, 14); cam.handheld(1.5)
    sfx(t0 + 0.04, "boing")


@S(35, 158, 161, "Larry looked down: his own boots, mid air")
def s35(t0, t1):
    street(); tramp(); L = larry(t0, t1, "confused", (0, -32, 9)); L.pose(t0, loc=(0, -32, 9), armL=(30, 50), armR=(30, 50), head=(0, 26, 0), legL=(14, 12), legR=(-8, 12)); L.pose(t1, loc=(0, -32, 7.6)); L.face(T(160), "shock")
    cam = Cam(); ck(cam, t0, (1.6, -44, 11.6), (0, -32, 14.4), 22, 8); ck(cam, t1, (1.0, -42.5, 11), (0, -32, 13.2), 23, 8); cam.handheld(1.2)
    sfx(t0 + 0.3, "crickets", 0.5)


@S(36, 161, 162, "Boing! higher, over the school")
def s36(t0, t1):
    g, L = bounce_scene(t0, t1, 0, 25, "panic", 0.85); flail(L, t0 + 0.2, t1)
    cam = Cam(); ck(cam, t0, (6, -56, 6), (0, -31, 7), 24, 16); ck(cam, t1, (5, -55, 9), (0, -31, 24), 24, 16); cam.handheld(1.5)
    sfx(t0 + 0.04, "boing"); sfx(t0 + 0.15, "whoosh")


@S(37, 162, 164, "\"Stop it!\": flailing at the top")
def s37(t0, t1):
    street(); tramp(); L = larry(t0, t1, "shout", (0, -32, 28)); lips(L, t0, t1, "shout"); L.pose(t0, loc=(0, -32, 27.5), rot=-20); L.pose(t1, loc=(0, -32, 28.6), rot=20, legL=(30, 20), legR=(-20, 20)); flail(L, t0, t1, 8)
    for i in range(4):
        W.cloud(f"cl{i}", (-16 + i * 11, 10, 30 + (i % 2) * 9), 1.3, None, i)
    cam = Cam(); cam.push(t0, t1, (0, -32, 33.4), 13, 11, yaw=-10, pitch=8, lens=23, fstop=8, yaw1=8); cam.handheld(1.8)


@S(38, 164, 165, "BOING!: the whole street dips, he fires upward")
def s38(t0, t1):
    street(); g = tramp((0, -32, 7.0, 7.0)); L = larry(t0, t1, "scream", (0, -32, 0)); td = t0 + 0.14
    dipkey(g, t0, 0.3); dipkey(g, td, 1.0); dipkey(g, td + 0.12, -0.35); dipkey(g, td + 0.25, 0.15); dipkey(g, td + 0.38, 0)
    L.pose(t0, loc=(0, -32, -1.8), armL=(150, 30), armR=(150, 30)); L.pose(td, loc=(0, -32, -6.7), hipz=-0.6); L.pose(t1, loc=(0, -32, 60), hipz=0); set_interp(L.root, "location", F(td), "LINEAR")
    people(t0, t1, "cheer", [(-7.5, -27, 0.3), (8, -28, 0.3), (-9, -34, 0.3)], look=(0, -32, 0))
    cam = Cam(); ck(cam, t0, (3, -51, 13), (0, -32, 1), 20, 16); ck(cam, td + 0.05, (3, -51, 13), (0, -32, 1), 20, 16); ck(cam, t1, (3, -51, 11), (0, -32, 16), 20, 16); cam.handheld(1.8)
    sfx(td - 0.05, "boing"); sfx(td, "boom"); sfx(td + 0.08, "rocket", 0.8)


@S(39, 165, 170, "He went past the school")
def s39(t0, t1):
    street(); tramp(); L = larry(t0, t1, "panic", (0, 0, 8)); L.pose(t0, loc=(0, -2, 6), rot=-30); L.pose(t1, loc=(0, -2, 40), rot=200); set_interp(L.root, "location", F(t0), "LINEAR"); flail(L, t0, t1)
    smoke("tr39", (0, -2, 8), t0, t1, 1.8, 8, 2, "#ffffff")
    cam = Cam(); ck(cam, t0, (8, -30, 9), (0, -2, 11), 23, 16); ck(cam, t1, (8, -30, 20), (0, -2, 43), 23, 16); cam.handheld(1.8)
    sfx(t0, "jet", 0.7)


@S(40, 170, 173, "past the clouds: he bursts through one, a pigeon stares")
def s40(t0, t1):
    sky_scene((0, 0, 100), 6, 18); W.cloud("cx", (0, 0, 98), 2.0, None, 3); L = larry(t0, t1, "cry", (0, 0, 92)); L.pose(t0, loc=(0, 0, 92), rot=-20); L.pose(t1, loc=(0, -1, 106), rot=60); flail(L, t0, t1); set_interp(L.root, "location", F(t0), "LINEAR")
    p, hp = pigeon2("pg40", (-4.6, -5, 100.5), 1.9, 60); krot(hp, t0, rx=0); krot(hp, t1, rx=-35)
    puff("pf40", (0, -3, 101), t0 + 0.15, 3.0)
    cam = Cam(); ck(cam, t0, (1, -24, 101), (-0.6, 0, 100), 20, 14); ck(cam, t1, (1, -23, 101), (-0.6, 0, 105), 20, 14); cam.handheld(1.4)
    sfx(t0 + 0.1, "poof"); sfx(t0 + 0.3, "pigeon", 0.8)


@S(41, 173, 179, "he still hasn't come down: tumbling in space past the moon")
def s41(t0, t1):
    W.space_world(1.0); W.sun(5.0, rot=(55, 0, 25)); W2.earth("ea", (0, 30, -48), 46); sphere("moonb", 6, (14, 60, 26), mat("moonm", hexc("#c8c8cc"), 0.95), seg=40)
    light("spf", "AREA", (0, -20, 8), 4000, (0.8, 0.88, 1.0), 12, target=(0, 0, 4))
    L = larry(t0, t1, "cry", (0, 0, 0)); L.root.rotation_mode = "XYZ"
    for tt, a, x in ((t0, -18, -3.4), (t1, 48, 2.4)):
        L.root.location = (x, 0, 1.2 + (tt - t0)); L.root.rotation_euler = (0, math.radians(a), math.radians(a * 0.4)); L.root.keyframe_insert("location", frame=F(tt)); L.root.keyframe_insert("rotation_euler", frame=F(tt))
    L.pose(t0, armL=(60, 60), armR=(60, 60), legL=(30, 14), legR=(-10, 14)); L.pose(t1, armL=(20, 80), armR=(90, 40), legL=(-10, 14), legR=(30, 14)); L.face(T(176), "bored")
    cam = Cam(); ck(cam, t0, (0, -22, 6), (0, 0, 4.5), 21, 14); ck(cam, t1, (0, -26, 7), (0, 0, 5), 21, 14); cam.handheld(0.8)
    sfx(t0, "wind", 0.7); sfx(T(176), "crickets", 0.6)


@S(42, 179, 183, "The whole town cheered: everybody bounces")
def s42(t0, t1):
    street(); tramp(); E = ed(t0, t1, "joy", (0, -35, 0.3)); E.act(t0, "cheer"); E.jump(t0, 3.6, 0.55, (0, -35, 0.3)); E.jump(t0 + 0.6, 3.6, 0.55, (0, -35, 0.3))
    L = leo2(t0, t1, "joy", (-3.6, -33, 0.3)); L.jump(t0 + 0.2, 4, 0.55, (-3.6, -33, 0.3)); M = mom(t0, t1, "joy", (3.6, -33, 0.3)); M.jump(t0 + 0.1, 4, 0.6, (3.6, -33, 0.3))
    people(t0, t1, "cheer", [(-7, -28, 0.8), (-2, -27, 2.4), (3, -26, 1.4), (7.5, -28, 3), (0.5, -22, 3)], look=(0, -50, 0))
    cam = Cam(); cam.push(t0, t1, (0, -33, 4.6), 19, 17, yaw=-8, pitch=6, lens=20, fstop=14, yaw1=6); cam.handheld(1.4)
    sfx(t0, "cheer"); sfx(t0 + 0.1, "boing", 0.6); sfx(t0 + 0.6, "boing", 0.5); sfx(t0 + 0.2, "confetti", 0.6)
    confetti("cf", (0, -34, 9), (8, 4, 4), t0 + 0.1, 1.4, 50, 2)


@S(43, 183, 186, "Then Grandma whispered: hand by the mouth, naughty side eye")
def s43(t0, t1):
    street(); tramp(); G = granny(t0, t1, "smug", (0, -34, 0.3), 6); G.pose(t0, armR=(138, -22), armL=(5, 6), head=(-14, 4, 6), torso=(0, 8, 0)); G.face(t0 + 0.25, eyes="side_r"); G.talk(T(185), t1, open_m="o", wide_m="smirk", rest="smirk")
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.9), 6.6, 5.2, yaw=14, pitch=0, lens=27, fstop=4); cam.handheld(0.8)


@S(44, 186, 190, "\"The floor is pudding.\": Eddie and Leo freeze mid bounce and look down")
def s44(t0, t1):
    street(); tt = T(189); strip_ground(); g = big_ground("tramp", grid_mat("tramp", "#1c62d8", "#ffe14a", 3.0, 0.045), 0.3)
    g.keyframe_insert("location", frame=F(tt)); g.location[2] = -9; g.keyframe_insert("location", frame=F(tt + 0.08)); q = big_ground("pud", pud_mat(), 0.3); q.location[2] = -10; q.keyframe_insert("location", frame=F(tt - 0.08)); flip_ground(q, tt)
    for ch, x, yv in ((ed(t0, t1, "joy", ST), 1.7, -34), (leo2(t0, t1, "joy", ST), -1.8, -33.4)):
        ch.pose(t0, loc=(x, yv, 2.0), rot=0, armL=(150, 30), armR=(150, 30)); ch.pose(t0 + 0.35, loc=(x, yv, 4.4)); ch.pose(t1, loc=(x, yv, 3.6), armL=(50, 50), armR=(50, 50)); ch.face(T(189), "shock"); ch.look(T(189), 0, 26)
    cam = Cam(); cam.push(t0, t1, (0, -34, 5.6), 16, 14.5, yaw=4, pitch=7, lens=22, fstop=12); cam.handheld(1.1)
    sfx(tt, "fwoomp", 0.8); sfx(tt + 0.05, "gasp", 0.7)


@S(45, 190, None, "Splat!: everybody neck deep, Grandma eats it with a spoon")
def s45(t0, t1):
    street(); strip_ground(); big_ground("pud", pud_mat(), 0.3)
    for i, (n, x, y) in enumerate((("e", 1.7, -34), ("l", -2.0, -33))):
        c = ed(t0, t1, "gasp", ST) if n == "e" else leo2(t0, t1, "gasp", ST); c.pose(t0, loc=(x, y, 1.0), armL=(75, 75), armR=(75, 75)); c.pose(t0 + 0.09, loc=(x, y, -2.5)); c.pose(t0 + 0.22, loc=(x, y, -2.1)); c.face(t0 + 0.3, "bored")
        splat_lava(f"pp{i}", (x + (1.9 if i == 0 else -1.9), y - 0.6, 0.2), t0 + 0.04, 10, 0.8, "p")
    G = granny(t0, t1, "joy", (4.7, -34.2, -1.6), -14); G.pose(t0, armL=(70, -10), armR=(10, 5)); G.pose(t0 + 0.35, armL=(120, -24)); sph = cyl("spn", 0.07, 1.5, (0, -0.2, -2.1), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 8, parent=G.shL, coll=G.coll)
    people(t0, t1, "lookup", [(-6, -27, -2), (0, -26, -2), (6, -27, -2)], look=(0, -50, 0))
    cam = Cam(); cam.push(t0, t1, (1.3, -34, 2.3), 15.5, 14.0, yaw=0, pitch=12, lens=21, fstop=10); cam.handheld(1.2)
    sfx(t0, "splat"); sfx(t0 + 0.12, "splash", 0.5)
