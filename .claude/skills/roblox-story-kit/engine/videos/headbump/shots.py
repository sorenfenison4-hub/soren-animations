"""headbump: "In this town, if you bump heads with somebody, you swap bodies." Shots keyed to script words."""
from shotkit import *
from rbx import story
from rbx.story import *
from rbx.kitbag import *
from rbx.kitbag import _live, _obj

V = Video(__file__); story.bind(V)
BL, RD, GR, GO, PU = "#39a8ff", "#ff4a3a", "#55dd66", "#ffd23a", "#c06aff"      # soul colours


# ------------------------------------------------------------------ the swap
def souls(name, a, b, t, ca=BL, cb=RD, dur=0.34, s=1.0):
    """Two glowing souls trade heads."""
    for k, (p, q, c, h) in enumerate(((a, b, ca, 1.9), (b, a, cb, 0.5))):
        M = mat("soul" + c, hexc(c), 0.3, emit=hexc(c), estr=1.6)
        for j in range(4):
            o = sphere(f"{name}{k}{j}", (0.5 - j * 0.09) * s, p, M, seg=14); d = j * 0.035
            o.scale = (0.01,) * 3; o.keyframe_insert("scale", frame=F(t - 0.04)); o.scale = (1,) * 3; o.keyframe_insert("scale", frame=F(t + 0.03))
            arc(o, t + 0.03 + d, t + dur + d, p, q, h * s, n=7)
            o.keyframe_insert("scale", frame=F(t + dur + d)); o.scale = (0.01,) * 3; o.keyframe_insert("scale", frame=F(t + dur + d + 0.06))


def bump(a, b, c, t0, t, run_=2.2, gap=3.5, ya=62, col=(BL, RD), z=(4.6, 4.6), snd="bonk", back=0.7, sw=True):
    """a (left) and b (right) lean in and knock heads at c at time t, then bounce back with swapped souls."""
    for ch, sd in ((a, -1), (b, 1)):
        x = c[0] + sd * gap / 2; r = -sd * ya
        ch.pose(t0, loc=(x + sd * run_, c[1] + run_ * 0.35, c[2]), rot=r, torso=(0, 6, 0), head=(0, 6, 0), armL=(-20, 12), armR=(-20, 12))
        ch.pose(t - 0.06, torso=(0, 20, 0)); ch.pose(t, loc=(x, c[1], c[2]), torso=(0, 27, 0), head=(0, 14, 0))
        ch.pose(t + 0.14, loc=(x + sd * back, c[1] + 0.1, c[2]), rot=r * 0.6, torso=(0, -13, 0), head=(0, -18, 0), armL=(70, 40), armR=(70, 40))
        ch.pose(t + 0.4, torso=(0, 0, 0), head=(0, 0, 0), armL=(20, 16), armR=(20, 16), rot=r * 0.35)
    m = (c[0], c[1] - 0.9, c[2] + z[0]); sparkle("bk%d" % int(t * 100), m, t, 1.0)
    if sw:
        souls("sl%d" % int(t * 100), (c[0] - gap / 2 - back, c[1] - 1.0, c[2] + z[0]), (c[0] + gap / 2 + back, c[1] - 1.0, c[2] + z[1]), t + 0.04, *col)
    sfx(t, snd)
    if sw:
        sfx(t + 0.08, "zip", 0.6)


# ------------------------------------------------------------------ cast
def may(t0, t1, expr="joy", p=ST, rot=0.0, look=None):
    M = mayor(t0, t1, expr); M.pose(t0, loc=p, rot=facing(p, look) if look else rot); return M


def evil(M, t):
    M.face(t, eyes="angry", mouth="smirk"); return M


def coo(ch, t0, t1, rate=3.2, seed=0):
    """A pigeon lives in here: wing arms, bobbing neck, snappy head turns."""
    ch.face(t0, eyes="wide", mouth="flat"); ch.pose(t0, armL=(-48, 30), armR=(-48, 30), torso=(0, 20, 0))
    t, k = t0, seed
    while t < t1:
        ch.neck.location[1] = -0.42 if k % 2 else 0.05; ch.neck.keyframe_insert("location", frame=F(t))
        if k % 3 == 0:
            y = (0, 34, -30, 14)[(k // 3) % 4]; ch.pose(t, head=(y, -10, 0)); ch.pose(t + 0.5 / rate, head=(y, -10, 0))
        t += 0.5 / rate; k += 1
    return ch


def rick(t0, t1, expr="smug", p=ST, rot=0.0, look=None):
    R = robber(t0, t1, expr, p, rot, carry=False)
    if look:
        R.pose(t0, rot=facing(p, look))
    return R


def buff(t0, t1, expr="smug", p=ST, rot=0.0, name="Buff", col="#e23b3b", arms=1.5, gl=False, s=1.25):
    B = chars.Char(name, skin="#d99a6a", shirt=col, pants="#26262e", hair="buzz", hair_color="#2a1a12", sleeves="none", scale=s, extras=("glasses",) if gl else ())
    _live(B, t0, t1, expr); B.pose(t0, loc=p, rot=rot); B.torso.scale = (1.25, 1.2, 1.0)
    for sh, sx in ((B.shL, 1), (B.shR, -1)):
        sh.scale = (arms, arms, 1.12); sh.location[0] = sx * (1.25 + arms * 0.5)
    return B


def flex(ch, t):
    ch.act(t, "cheer", armL=(20, 118), armR=(20, 118)); return ch


def babe(t0, t1, expr="happy", p=ST, rot=0.0, paci=True, s=0.55):
    B = chars.Char("Baby", skin="#f6d9c0", shirt="#fff3c4", pants="#ffffff", hair="bald", hair_color="#f6d9c0", scale=s); _live(B, t0, t1, expr); B.pose(t0, loc=p, rot=rot)
    B.neck.scale = (1.35,) * 3
    if paci:
        cyl("pac", 0.24, 0.1, (0, -0.68, -0.25), mat("pac_b", hexc("#4aa5e8"), 0.4), 18, rot=(90, 0, 0), parent=B.head, coll=B.coll); torus("pac_r", 0.15, 0.04, (0, -0.8, -0.3), mat("pac_y", hexc("#ffd23a"), 0.4), parent=B.head, coll=B.coll)
    cyl("curl", 0.06, 0.4, (0, -0.05, 0.75), mat("curl", hexc("#a05f37"), 0.6), 8, rot=(25, 0, 0), parent=B.head, coll=B.coll)
    return B


def helm(parent=None, coll=None, loc=(0, 0, 0)):
    """Eddie's bike helmet (head local)."""
    r = empty("helm", loc, parent=parent, coll=coll); Mr = mat("helm_r", hexc("#ffb400"), 0.25, coat=0.6); Mk = mat("helm_k", hexc("#1d1d24"), 0.5)
    cyl("hl1", 0.86, 0.42, (0, 0.02, 0.52), Mr, 28, r2=0.8, parent=r, coll=coll, bev=0.06); cyl("hl2", 0.8, 0.34, (0, 0.02, 0.88), Mr, 28, r2=0.42, parent=r, coll=coll, bev=0.08)
    box("hlv", (1.2, 0.42, 0.08), (0, -0.86, 0.36), Mk, 0.03, parent=r, coll=coll, rot=(12, 0, 0))
    for i, x in enumerate((-0.34, 0, 0.34)):
        box(f"hls{i}", (0.14, 1.5, 0.1), (x, 0.02, 0.98 - abs(x) * 0.2), Mk, 0.04, parent=r, coll=coll)
    for sx in (-1, 1):
        box(f"hlt{sx}", (0.05, 0.12, 0.95), (sx * 0.655, -0.05, -0.12), Mk, 0.01, parent=r, coll=coll)
    return r


def edh(t0, t1, expr="neutral", p=ST, rot=0.0, look=None):
    E = ed(t0, t1, expr, p, rot, look, hair="none"); E.helm = helm(E.head, E.coll); return E


def sandwich(name, parent=None, loc=(0, 0, 0), s=1.0, coll=None, rot=(0, 0, 0)):
    r = empty(name, loc, parent=parent, coll=coll, rot=rot); r.scale = (s,) * 3
    Mb = mat("bread", hexc("#d9a55c"), 0.8); Mw = mat("bread_in", hexc("#f6e2b8"), 0.9)
    for z, c in ((0, 1), (0.52, 0)):
        box(f"{name}b{z}", (1.3, 1.1, 0.2), (0, 0, z), Mb, 0.08, parent=r, coll=coll); box(f"{name}w{z}", (1.2, 1.0, 0.05), (0, 0, z + (0.1 if c else -0.1)), Mw, 0.02, parent=r, coll=coll)
    box(name + "l", (1.45, 1.25, 0.07), (0, 0, 0.19), mat("lettuce", hexc("#5fd23a"), 0.6), 0.02, parent=r, coll=coll, rot=(0, 3, 4)); box(name + "h", (1.36, 1.16, 0.09), (0, 0, 0.27), mat("ham", hexc("#ff8fa0"), 0.5), 0.02, parent=r, coll=coll)
    box(name + "c", (1.4, 1.2, 0.06), (0, 0, 0.35), mat("cheese", hexc("#ffc21a"), 0.4), 0.01, parent=r, coll=coll, rot=(0, -3, 12))
    return r


def wings(root, t0, t1, rate=9, amp=48, base=12):
    """Big flapping wings on a pigeon2."""
    M = mat("pg_dark", hexc("#5a5f6c"), 0.7); M2 = mat("pg_grey", hexc("#9aa0ac"), 0.7)
    for sx in (-1, 1):
        h = empty(f"{root.name}_wh{sx}", (sx * 0.34, 0.05, 1.05), parent=root); box(f"{root.name}_wa{sx}", (1.1, 0.75, 0.08), (sx * 0.55, 0, 0), M, 0.03, parent=h); box(f"{root.name}_wb{sx}", (0.7, 0.5, 0.07), (sx * 1.35, 0.12, 0), M2, 0.03, parent=h)
        t, k = t0, 0
        while t <= t1 + 0.1:
            krot(h, t, ry=-sx * (base + (amp if k % 2 else -amp * 0.6))); t += 0.5 / rate; k += 1


def brows(hp, name="bw"):
    """Angry eyebrows + red eyes: Rick is in there."""
    Mk = mat("pg_black", hexc("#111111"), 0.3)
    for sx in (-1, 1):
        box(f"{name}{sx}", (0.24, 0.07, 0.07), (sx * 0.16, -0.36, 0.3), Mk, 0.01, parent=hp, rot=(0, sx * -28, 0))


def jail():
    J = W2.pepper_jail()
    for o in list(D.objects):
        if o.name.startswith(("pepper", "jail_sign")):
            D.objects.remove(o, do_unlink=True)
    world((0.7, 0.8, 1.0), 0.35)
    return J


def office():
    world((0.95, 0.95, 1.0), 0.5)
    box("of_f", (40, 30, 0.4), (0, 0, -0.2), mat("of_carp", hexc("#5c7a9c"), 0.95), 0); box("of_w", (40, 0.5, 16), (0, 7, 8), mat("of_wall", hexc("#e9e2d2"), 0.85), 0)
    locs.window("of_win", -5.0, 6.7, 8.4, 5.4, 4.6, None, "-Y", sky=(0.7, 0.88, 1.0), estr=2.0)
    Mw = wood("wood_cab", "#6e4229", "#a06a45", 2.0)
    box("of_d", (8, 3, 0.3), (0, 0, 3.0), Mw, 0.05); box("of_dp", (7.6, 0.2, 2.8), (0, -0.9, 1.45), Mw, 0.03)
    for x in (-3.5, 3.5):
        box(f"of_l{x}", (0.4, 2.6, 2.9), (x, 0, 1.45), Mw, 0.03)
    box("of_cab", (2.4, 2, 6), (7.4, 5.4, 3), mat("of_cab", hexc("#8f98a3"), 0.4, metal=0.4), 0.06)
    for z in (1.1, 3.0, 4.9):
        box(f"of_ch{z}", (0.9, 0.14, 0.18), (7.4, 4.35, z), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 0.03)
    light("of_key", "AREA", (-4, -11, 13), 5200, (1.0, 0.97, 0.92), 10, target=(0, 1, 4)); light("of_fill", "AREA", (9, -7, 7), 1500, (0.9, 0.95, 1.0), 6, target=(0, 1, 4))


def dogtie(loc, s=1.0, rot=0):
    d = W.dog("dgx", loc); d.scale = (s,) * 3; d.rotation_euler[2] = math.radians(rot)
    box("dg_tie", (0.3, 0.08, 0.95), (0, -1.3, 1.25), mat("tie_red", hexc("#c8261e"), 0.4), 0.04, parent=d); box("dg_col", (1.0, 0.75, 0.2), (0, -0.95, 1.78), mat("trim_w", hexc("#ffffff"), 0.5), 0.05, parent=d)
    return d


def fours(ch, t0, t1, a, b, rate=4.2):
    """Gallop on all fours."""
    ch.pose(t0, loc=a, rot=facing(a, b), interp="LINEAR"); ch.pose(t1, loc=b, rot=facing(a, b), interp="LINEAR"); t, k = t0, 0
    while t <= t1 + 0.1:
        s = 1 if k % 2 else -1
        ch.pose(t, torso=(0, 74 + 5 * s, 0), head=(0, -66 - 4 * s, 0), armL=(80 + 34 * s, 4), armR=(80 + 24 * s, 4), legL=(76 - 34 * s, 4), legR=(76 - 24 * s, 4), hipz=0.0 if k % 2 else 0.5); t += 0.5 / rate; k += 1
    return ch


def supe(ch, t0, a, t1, b, rot=90, roll=0):
    """Flying tackle."""
    ch.pose(t0, loc=a, rot=rot, torso=(0, 62, 0), head=(0, -34, 0), armL=(165, 8), armR=(165, 8), legL=(-8, 8), legR=(6, 8)); ch.pose(t1, loc=b, torso=(0, 82, 0), head=(0, -46, 0)); return ch


def mine(p, size, t, rot=0, col="#ff3b2f"):
    l = label3d("mine%d" % int(p[0] * 7 + size * 10), "MINE", p, size, col, rot=(90, 0, rot)); pop(l, t, 1.0); sfx(t, "stomp", 0.9); return l


# ================================================================== HOOK
@S(1, 0, 6, "HOOK: two people charge head first and BONK, souls fly")
def s01(t0, t1):
    street(); tb = T(5); a = townie(3, t0, t1, "determined", shirt="#ff5a4a", hair="bob", hair_color="#c0502a"); b = townie(9, t0, t1, "determined", shirt="#3fc46a", hair="buzz", hair_color="#2a1a12", scale=1.0)
    bump(a, b, (0, -36, 0), t0, tb, run_=2.3); a.face(tb, "panic"); b.face(tb, "panic")
    people(t0, t1, "lookup", [(-6, -26, 0), (6, -26, 0), (0.5, -24, 0)], look=(0, -40, 0))
    cam = Cam(); ck(cam, t0, (1.2, -47.4, 3.0), (0, -36, 4.2), 18, 12); ck(cam, tb, (0.4, -46.0, 4.4), (0, -36, 4.5), 21, 10); ck(cam, t1, (0.2, -46.0, 4.4), (0, -36, 4.5), 21, 10); cam.crash(tb, 21, 25, 0.1); cam.handheld(1.6)
    sfx(0.0, "whoosh"); sfx(0.1, "footsteps")


@S(2, 6, 12, "you swap bodies: they look down at their new selves")
def s02(t0, t1):
    street(); a = townie(3, t0, t1, "gasp", shirt="#ff5a4a", hair="bob", hair_color="#c0502a"); b = townie(9, t0, t1, "gasp", shirt="#3fc46a", hair="buzz", hair_color="#2a1a12")
    a.pose(t0, loc=(-2.0, -34, 0), rot=14); b.pose(t0, loc=(2.0, -34, 0), rot=-14); souls("s2", (-2.0, -35, 4.6), (2.0, -35, 4.6), t0 + 0.02, dur=0.45)
    ts = T(10)
    for c, sg in ((a, 1), (b, -1)):
        c.look(t0 + 0.35, 0, 26); c.pose(t0 + 0.4, armL=(78, 14), armR=(78, 14)); c.face(ts, "scream"); c.look(ts, sg * 40, 0); c.act(ts, "point_l" if sg > 0 else "point")
    cam = Cam(); cam.push(t0, t1, (0, -34, 3.9), 12.8, 11.0, yaw=-8, pitch=2, lens=22, fstop=8, yaw1=6); cam.crash(ts, 22, 25, 0.1); cam.handheld(1.3)
    sfx(t0 + 0.1, "teleport", 0.7); sfx(ts, "gasp")


@S(3, 12, 16, "And that's why our mayor: the mayor on his podium, tall and proud")
def s03(t0, t1):
    street(); box("pod", (3.0, 1.8, 3.4), (0, -36, 1.7), wood("wood_cab", "#6e4229", "#a06a45", 2.0), 0.1); M = may(t0, t1, "smile", (0, -34, 0.9)); box("podb", (5, 4, 0.9), (0, -34, 0.45), mat("pod_r", hexc("#b0322a"), 0.6), 0.05)
    cyl("mic", 0.05, 1.3, (0.5, -36.2, 4.0), mat("mk", hexc("#1b1b1f"), 0.4), 8, rot=(-15, 0, 0)); sphere("mich", 0.16, (0.5, -36.0, 4.6), mat("mk", hexc("#1b1b1f"), 0.4), seg=12)
    people(t0, t1, "cheer", [(-6, -26, 0), (6, -26, 0)], look=(0, -50, 0))
    cam = Cam(); cam.push(t0, t1, (0, -34.6, 5.2), 13.5, 11, yaw=6, pitch=-3, lens=23, fstop=8); cam.handheld(1.0)
    sfx(t0, "crowd", 0.5)


@S(4, 16, 20, "is a pigeon!: he bobs, wings back, pigeons all over him")
def s04(t0, t1):
    street(); M = may(t0, t1, "joy", (0, -34, 3.4), 0); coo(M, t0, t1, 3.4); box("pod", (3.4, 2.4, 3.4), (0, -34, 1.7), wood("wood_cab", "#6e4229", "#a06a45", 2.0), 0.1)
    for i, (x, y, z, r, s) in enumerate(((-3.2, -35, 0, 40, 1.5), (3.3, -35.4, 0, -40, 1.6), (4.6, -33, 0, -20, 1.3), (-4.8, -33, 0, 20, 1.4))):
        p, hp = pigeon2(f"pg{i}", (x, y, z), s, r); bob_head(hp, t0, t1, 3.0 + i * 0.3)
    tp = T(19); M.face(tp, eyes="wide", mouth="o"); M.wiggle(tp, t1, "armL", (12, 30), 9, (-20, 70)); M.wiggle(tp, t1, "armR", (12, 30), 9, (-20, 70))
    cam = Cam(); cam.push(t0, t1, (0, -34.6, 6.3), 14, 11.6, yaw=-10, pitch=3, lens=23, fstop=8, yaw1=4); cam.crash(tp, 23, 27, 0.1); cam.handheld(1.4)
    sfx(t0 + 0.05, "pigeon"); sfx(tp, "rimshot", 0.6)


# ================================================================== RULE
@S(5, 20, 25, "You see, one little bonk: two kids bump heads over a coin")
def s05(t0, t1):
    street(); tb = T(24); a = townie(12, t0, t1, "happy", shirt="#ff9a2a", hair="pigtails" if False else "bun", hair_color="#f2c14e", face="girl", scale=0.8); b = buff(t0, t1, "happy", ST, name="Big", col="#2f6fd0", arms=1.25, s=1.2)
    bump(a, b, (0, -35, 0), t0, tb, run_=1.6, gap=3.9, sw=True, z=(4.4, 4.9), col=(GO, BL)); a.pose(t0, torso=(0, 18, 0), head=(0, 20, 0)); b.pose(t0, torso=(0, 26, 0), head=(0, 26, 0)); b.pose(tb, torso=(0, 38, 0))
    a.face(tb, "panic"); b.face(tb, "panic"); cyl("coin", 0.3, 0.07, (0, -36.4, 0.1), mat("coin_g", hexc("#ffd23a"), 0.2, metal=0.8), 20)
    cam = Cam(); cam.push(t0, t1, (0.5, -35, 3.8), 15.0, 13.2, yaw=8, pitch=3, lens=22, fstop=8); cam.handheld(1.2)


@S(6, 25, 33, "you wake up as the other guy: the tiny girl flexes, the big guy sucks his thumb")
def s06(t0, t1):
    street(); a = townie(12, t0, t1, "smug", shirt="#ff9a2a", hair="bun", hair_color="#f2c14e", face="girl", scale=0.8); b = buff(t0, t1, "sleepy", ST, name="Big", col="#2f6fd0", arms=1.25, s=1.2)
    a.pose(t0, loc=(-2.2, -34.5, 0), rot=12); b.pose(t0, loc=(1.9, -33.6, 0), rot=-10); tw = T(27); a.face(t0, "sleepy"); a.face(tw, "shock"); b.face(tw, "gasp")
    flex(a, T(30)); a.face(T(30), "smug"); b.pose(T(30) + 0.2, armL=(20, -8), armR=(128, -30), torso=(0, 6, 0)); b.face(T(30), "cry")
    cam = Cam(); cam.push(t0, t1, (0, -34, 3.7), 14, 11.8, yaw=-6, pitch=2, lens=22, fstop=9, yaw1=6); cam.handheld(1.1)
    sfx(tw, "gasp", 0.7); sfx(T(30), "kids_laugh", 0.6)


# ================================================================== EXAMPLES
@S(7, 33, 38, "My dad bumped the dog: bending for the ball, bonk")
def s07(t0, t1):
    street(); tb = T(35); house("hs", (2, -20, 0), 1.0); Q = dad3(t0, t1, "joy", (-2.2, -35, 0), 62); Q.pose(t0, torso=(0, 14, 0), armL=(30, 6), armR=(30, 6)); Q.pose(tb, torso=(0, 66, 0), head=(0, -10, 0), armL=(70, 4), armR=(70, 4)); Q.pose(tb + 0.14, torso=(0, -14, 0), head=(0, -10, 0), armL=(90, 40), armR=(90, 40), rot=30); Q.face(tb, "panic")
    d = W.dog("dg7", (5.4, -36.2, 0)); d.scale = (1.15,) * 3; d.rotation_euler[2] = math.radians(-74); d.keyframe_insert("location", frame=F(t0)); d.location = (3.3, -36.0, 0); d.keyframe_insert("location", frame=F(tb)); d.location = (4.2, -36, 0.7); d.keyframe_insert("location", frame=F(tb + 0.12)); d.location = (4.2, -36, 0); d.keyframe_insert("location", frame=F(tb + 0.26))
    sphere("ball", 0.4, (0.4, -36.8, 0.4), mat("ball_r", hexc("#ff3b5c"), 0.4), seg=18); sparkle("sp7", (0.8, -37, 2.8), tb, 0.9); souls("s7", (-1.7, -36.4, 4.7), (2.6, -37, 2.9), tb + 0.06, BL, GO); sfx(tb, "bonk"); sfx(tb + 0.1, "zip", 0.6)
    cam = Cam(); cam.push(t0, t1, (0.5, -35.5, 3.2), 14, 12, yaw=5, pitch=3, lens=22, fstop=9); cam.handheld(1.3)


@S(8, 38, 44, "Now the dog goes to work: tie, desk, typing")
def s08(t0, t1):
    office(); d = dogtie((0, 1.9, 2.1), 1.35, 0)
    box("lap", (2.0, 1.3, 0.1), (-0.1, -0.1, 3.2), mat("lapg", hexc("#b8bec8"), 0.3, metal=0.6), 0.03); box("mug", (0.6, 0.6, 0.75), (2.6, -0.3, 3.5), mat("mugr", hexc("#e23b3b"), 0.4), 0.12); box("pap", (1.3, 1.0, 0.4), (-2.8, -0.2, 3.35), mat("letter", hexc("#ffffff"), 0.6), 0.02)
    label3d("boss", "BOSS", (0, -1.08, 1.7), 0.95, "#ffd23a")
    for sx in (-1, 1):
        p = box(f"paw{sx}", (0.42, 0.6, 0.35), (sx * 0.6, 0.0, 3.5), mat("dog_#c98a4a", hexc("#c98a4a"), 0.6), 0.12); t, k = t0 + (0.06 if sx > 0 else 0), 0
        while t < t1:
            p.location[2] = 3.42 if k % 2 else 3.85; p.keyframe_insert("location", frame=F(t)); t += 0.1; k += 1
    K = townie(22, t0, t1, "shock", shirt="#f4f4f4"); K.pose(t0, loc=(4.6, 3.6, 0), rot=-40); K.look(t0 + 0.4, -20, 8)
    cam = Cam(); cam.push(t0, t1, (0.3, 0.6, 4.2), 13.5, 11, yaw=-8, pitch=4, lens=23, fstop=7, yaw1=5); cam.handheld(1.0)
    sfx(t0 + 0.1, "click"); sfx(t0 + 0.4, "click"); sfx(t0 + 0.7, "click"); sfx(T(43), "ding", 0.7)


@S(9, 44, 49, "Dad chases the mailman: galloping on all fours")
def s09(t0, t1):
    street(); Q = dad3(t0, t1, "joy", ST); fours(Q, t0, t1, (8.2, -31, 0), (1.9, -38, 0)); Q.face(t0, "grin"); M = mailman(t0, t1, "scream", ST); M.run(t0, t1, (3.6, -33.5, 0), (-3.6, -38, 0), rate=4.6); flail(M, t0, t1)
    for i in range(5):
        l = box(f"let{i}", (0.9, 0.05, 0.6), (0, 0, 0), mat("letter", hexc("#ffffff"), 0.6, emit=(1, 1, 1), estr=0.15), 0.01); ts = t0 + i * 0.2; arc(l, ts, ts + 0.8, (3 - i * 1.3, -34.5, 4), (5 - i * 1.3, -33, 0.2), 2.4, (200, 90, 0))
    cam = Cam(); ck(cam, t0, (1.0, -47.4, 3.0), (4.4, -33, 2.8), 21, 12); ck(cam, t1, (-1.2, -49.6, 3.0), (-0.6, -37, 2.8), 21, 12); cam.handheld(1.8)
    sfx(t0, "footsteps"); sfx(t0 + 0.15, "paper", 0.6); sfx(t0 + 0.5, "snort", 0.7)


@S(10, 49, 53, "My teacher bumped a baby")
def s10(t0, t1):
    street(); tb = T(51); Q = teach(t0, t1, "joy", (-1.9, -35, 0), 50); Q.pose(t0, torso=(0, 18, 0), armL=(50, 0), armR=(50, 0)); Q.pose(tb, torso=(0, 60, 0), head=(0, 4, 0), armL=(70, 4), armR=(70, 4)); Q.pose(tb + 0.15, torso=(0, 10, 0), head=(0, 0, 0), rot=22); Q.face(tb, "panic")
    B = babe(t0, t1, "happy", (1.8, -36.4, 0), -30); B.jump(tb - 0.3, 0.5, 0.45); B.face(tb, "shock"); sparkle("sp10", (1.0, -37.4, 3.0), tb, 0.9); souls("s10", (-1.2, -36.6, 4.6), (1.9, -37.4, 2.6), tb + 0.05, PU, GO); sfx(tb, "bonk"); sfx(tb + 0.1, "zip", 0.6)
    cam = Cam(); cam.push(t0, t1, (0.1, -35.5, 3.1), 12, 10.4, yaw=6, pitch=3, lens=23, fstop=8); cam.handheld(1.2)
    sfx(t0, "aww", 0.6)


@S(11, 53, 55, "the baby teaches, the teacher sucks on a pacifier")
def s11(t0, t1):
    R, ks = class_scene(t0, t1, kids=0, board="chalk_monday.png"); clear_desks(); box("stl", (1.6, 1.6, 3.4), (1.7, 11.5, 1.7), wood("wood_cab", "#6e4229", "#a06a45", 2.0), 0.05)
    for k in ks:
        k.face(t0, "shock")
    B = babe(t0, t1, "angry", (1.7, 11.3, 3.4), 8, paci=False); B.face(t0, "shout"); B.act(t0, "point_l", armL=(120, 40)); cyl("ptr", 0.05, 2.6, (0, -0.1, -2.6), mat("ptr", hexc("#c8843c"), 0.5), 8, parent=B.shL, coll=B.coll)
    Q = teach(t0, t1, "cry", (-1.7, 10.4, -1.4), 4); Q.pose(t0, legL=(82, 14), legR=(82, 14)); Q.pose(t0, armL=(40, 20), armR=(40, 20)); cyl("pac2", 0.24, 0.1, (0, -0.68, -0.25), mat("pac_b", hexc("#4aa5e8"), 0.4), 18, rot=(90, 0, 0), parent=Q.head, coll=Q.coll)
    cam = Cam(); ck(cam, t0, (0.4, 0.0, 4.4), (0.1, 11, 3.6), 22, 12); ck(cam, t1, (0.3, 1.0, 4.4), (0.1, 11, 3.6), 22, 12); cam.handheld(0.9)
    sfx(t0 + 0.05, "swat", 0.7)


@S(12, 55, 58, "Grandma bumps bodybuilders: she charges like a bull")
def s12(t0, t1):
    street(); tb = T(57) + 0.12; G = granny(t0, t1, "determined", ST); B = buff(t0, t1, "terror", ST); bump(G, B, (0, -35, 0), t0, tb, run_=4.2, gap=4.1, col=(PU, RD), z=(4.7, 5.2)); B.pose(t0, loc=(2.4, -34.8, 0), rot=-40, torso=(0, 0, 0)); B.pose(tb - 0.02, loc=(2.2, -35, 0), torso=(0, 8, 0)); G.pose(t0, torso=(0, 26, 0), head=(0, 20, 0)); B.face(tb, "panic"); G.face(tb, "gasp")
    dust("d12", (-4.5, -34, 0.2), t0 + 0.1, 0.5)
    cam = Cam(); cam.push(t0, t1, (0, -35, 3.9), 15.5, 13, yaw=-5, pitch=2, lens=22, fstop=10); cam.crash(tb, 22, 25, 0.08); cam.handheld(1.5)
    sfx(t0, "footsteps", 0.8)


@S(13, 58, 60, "On purpose!: the bodybuilder with granny's glasses flexes, granny's body faints")
def s13(t0, t1):
    street(); B = buff(t0, t1, "joy", (0.6, -34, 0), -4, gl=True); flex(B, t0); B.wiggle(t0 + 0.25, t1, "armL", (10, 8), 6, (20, 118)); B.wiggle(t0 + 0.25, t1, "armR", (10, 8), 6, (20, 118))
    box("purse", (0.9, 0.5, 0.75), (0, -0.1, -1.5), mat("purse", hexc("#d9306a"), 0.4), 0.12, parent=B.shR, coll=B.coll)
    G = granny(t0, t1, "terror", (-3.4, -33, 0), 30); G.act(t0, "hands_face")
    cam = Cam(); cam.push(t0, t1, (0.1, -34, 4.4), 12.5, 10.5, yaw=8, pitch=-5, lens=23, fstop=7); cam.handheld(1.2)
    sfx(t0, "rimshot", 0.6); sfx(t0 + 0.05, "sparkle", 0.6)


# ================================================================== ME
@S(14, 60, 61, "Me?")
def s14(t0, t1):
    street(); E = edh(t0, t1, "smile", ST, 8); E.look(t0, 10, -4)
    cam = Cam(); cam.push(t0, t1, up(ST, 4.6), 6.4, 5.6, yaw=8, pitch=-2, lens=27, fstop=4); cam.handheld(1.0)


@S(15, 61, 65, "I wear a helmet: knock knock on the helmet")
def s15(t0, t1):
    street(); E = edh(t0, t1, "smug", ST, -6); th = T(64)
    for k in range(3):
        E.pose(th - 0.1 + k * 0.16, armR=(158, -14)); E.pose(th - 0.02 + k * 0.16, armR=(170, -26)); sfx(th - 0.02 + k * 0.16, "clink", 0.8)
    E.pose(t0, armR=(20, 10)); sparkle("sp15", (0.3, -35, 5.9), th, 0.5)
    cam = Cam(); cam.push(t0, t1, up(ST, 4.7), 8.2, 6.6, yaw=-10, pitch=2, lens=26, fstop=5, yaw1=2); cam.handheld(1.0)


@S(16, 65, 69, "Everybody laughs at it")
def s16(t0, t1):
    street(); E = edh(t0, t1, "bored", (0, -36, 0), 0); E.act(t0, "cross"); a = leo2(t0, t1, "joy", (-3.0, -33.4, 0), 24); laugh(a, t0, t1); a.act(t0, "point_l")
    b = mom(t0, t1, "joy", (3.0, -33.4, 0), -24); laugh(b, t0, t1); b.act(t0, "point"); people(t0, t1, "laugh", [(-5.6, -28, 0), (-1.8, -28.5, 0), (1.9, -28, 0), (5.8, -28.5, 0)], look=(0, -40, 0))
    cam = Cam(); cam.push(t0, t1, (0, -35, 4.0), 13.6, 11.8, yaw=0, pitch=4, lens=22, fstop=9); cam.handheld(1.2)
    sfx(t0, "kids_laugh")


# ================================================================== RICK
@S(17, 69, 76, "Then Robber Rick broke out of jail: the wall explodes")
def s17(t0, t1):
    street(); tb = T(72); Mb = tiles("jail_wall2", "#a9553f", "#d8cdbb", 1.0, 1.6, 0.8, 0.9, c2="#9a4a36", axis="XZ"); box("jw", (34, 1, 16), (0, -29, 8), Mb, 0)
    label3d("jl", "JAIL", (0, -29.7, 11.4), 2.6, "#ffffff"); h = cyl("hole", 2.9, 0.1, (0, -29.55, 2.9), mat("hole_k", (0.01, 0.01, 0.012), 1.0), 14, rot=(90, 0, 0)); pop(h, tb, 1.0)
    Mr = mat("brk", hexc("#a9553f"), 0.85); rnd = random.Random(4)
    for i in range(26):
        b = box(f"brk{i}", (0.95, 0.5, 0.45), (0, -29, 3), Mr, 0.03); a = rnd.uniform(0, math.tau); r = rnd.uniform(0.4, 2.6); s0 = (math.cos(a) * r, -28.6, 3 + math.sin(a) * r)
        arc(b, tb, tb + rnd.uniform(0.6, 1.0), s0, (s0[0] * 3.4, -29 - rnd.uniform(3, 10), 0.25), rnd.uniform(1, 3.4), (rnd.uniform(-400, 400), rnd.uniform(-400, 400), 0))
    puff("pf17", (0, -31.5, 2.6), tb, 2.6); R = rick(t0, t1, "grin", (0, -26, 0)); R.pose(tb, loc=(0, -27.5, 0)); R.pose(T(74), loc=(0, -36, 0)); R.act(T(74), "cheer", armL=(20, 112), armR=(20, 112)); R.face(T(74), "grin")
    cam = Cam(); ck(cam, t0, (2.5, -51, 4.4), (0, -30, 6.2), 21, 14); ck(cam, tb, (2.2, -50, 4), (0, -30, 5.6), 21, 14); ck(cam, t1, (1.0, -48.5, 3.4), (0, -35, 4.0), 23, 12); cam.crash(tb, 21, 23, 0.1); cam.handheld(1.8)
    sfx(tb, "boom"); sfx(tb + 0.05, "crash"); sfx(tb + 0.3, "alarm", 0.6)


@S(18, 76, 82, "He ran straight at the mayor")
def s18(t0, t1):
    street(); M = may(t0, t1, "smile", (3.6, -34.5, 0), -30); M.act(t0, "wave"); M.face(T(79), "terror"); M.act(T(79), "recoil"); R = rick(t0, t1, "furious", ST); R.run(t0, t1, (-8.5, -31.5, 0), (-0.9, -35.2, 0), rate=4.8); R.pose(t1 - 0.25, torso=(0, 20, 0)); R.pose(t1, torso=(0, 38, 0), head=(0, 10, 0)); R.face(t0, eyes="angry", mouth="grin")
    cam = Cam(); ck(cam, t0, (0, -49.5, 3), (-2.2, -33, 4.0), 20, 14); ck(cam, t1, (1.2, -47.0, 3.4), (1.3, -34.8, 4.0), 21, 12); cam.handheld(1.8)
    sfx(t0, "footsteps"); sfx(T(80), "gasp", 0.7)


@S(19, 82, 83, "Bonk!: extreme close, souls trade")
def s19(t0, t1):
    street(); R = rick(t0, t1, "furious", ST); M = may(t0, t1, "terror", ST); tb = t0 + 0.06; bump(R, M, (0, -35, 0), t0, tb, run_=0.5, col=(RD, BL)); R.face(tb + 0.3, "panic"); evil(M, tb + 0.36)
    cam = Cam(); cam.push(t0, t1, (0, -35.5, 4.6), 11.0, 10.0, yaw=0, pitch=2, lens=23, fstop=8); cam.crash(tb, 23, 28, 0.08); cam.handheld(2.0)


@S(20, 83, 89, "Now the robber was the mayor!: slow evil grin under the top hat")
def s20(t0, t1):
    street((60, 0, -30)); M = may(t0, t1, "smug", ST, 0); M.pose(t0, head=(0, 26, 0)); M.face(t0, eyes="closed", mouth="flat"); tm = T(88); M.pose(T(86), head=(0, 24, 0)); M.pose(T(86) + 0.25, head=(0, -4, 0)); evil(M, T(86) + 0.1); M.face(tm, eyes="angry", mouth="grin"); M.act(tm, "cheer", armL=(60, 80), armR=(60, 80))
    cam = Cam(); cam.push(t0, t1, (0, -34, 5.0), 9.6, 7.2, yaw=10, pitch=-7, lens=26, fstop=5, yaw1=-4); cam.handheld(1.1)
    sfx(t0, "wind", 0.5); sfx(tm, "boom", 0.8)


@S(21, 89, 96, "He put the real mayor in jail: Rick's body cries behind bars, the mayor's body waves")
def s21(t0, t1):
    jail(); R = rick(t0, t1, "cry", (1.3, -1.6, 0), 0); R.pose(t0, armL=(88, 6), armR=(88, 6)); R.shake(T(93), 3); h = top_hat("thm", R.head, (0, 0, 0.95), 0.8, R.coll)
    M = may(t0, t1, "smug", (-2.1, -5.6, 0), 0); evil(M, t0); M.pose(t0, rot=60); M.pose(T(93), rot=24); M.act(T(93), "wave"); M.face(T(94), eyes="angry", mouth="grin")
    cam = Cam(); cam.push(t0, t1, (-0.3, -3, 4.2), 13.8, 11.6, yaw=5, pitch=1, lens=22, fstop=10, yaw1=-3); cam.handheld(1.1)
    sfx(t0 + 0.05, "clang"); sfx(T(94), "door", 0.6)


@S(22, 96, 100, "He took the bank: MINE")
def s22(t0, t1):
    town_scene(); W.sun(4.2, rot=(48, 0, 205)); bank(); M = may(t0, t1, "smug", (0.4, -47, 0), 180); evil(M, t0); M.act(t0, "cheer", armL=(40, 85), armR=(40, 85)); mine((0, -58.0, 9.6), 5.2, T(99), 180); money_rain("m22", (0, -53, 1), t0, t1 + 0.4, 14, 6, 9, 2)
    cam = Cam(); ck(cam, t0, (3.4, -33, 3.4), (0.4, -54, 6.0), 20, 14); ck(cam, t1, (2.6, -35, 3.4), (0.4, -54, 6.0), 20, 14)
    sfx(t0 + 0.05, "cashier")


@S(23, 100, 104, "He took the school: MINE")
def s23(t0, t1):
    street(); M = may(t0, t1, "smug", (0, -37, 0), 0); evil(M, t0); M.act(t0, "cheer", armL=(40, 85), armR=(40, 85)); mine((0, -12, 11.0), 6.6, T(103)); people(t0, t1, "scared", [(-7, -27, 0), (7, -27, 0)], look=(0, -50, 0))
    cam = Cam(); ck(cam, t0, (3, -53, 3.4), (0, -26, 7.4), 20, 16); ck(cam, t1, (2, -51, 3.4), (0, -26, 7.4), 20, 16); cam.crash(T(103), 20, 22, 0.08); cam.handheld(1.4)
    sfx(T(103) + 0.05, "gasp", 0.6)


@S(24, 104, 109, "He even took Grandma's muscles!: giant arms on the mayor, noodles on the bodybuilder")
def s24(t0, t1):
    street(); M = may(t0, t1, "grin", (-1.9, -34.5, 0), 8); M.face(t0, eyes="angry", mouth="grin"); tm = T(106) + 0.1
    for sh, sx in ((M.shL, 1), (M.shR, -1)):
        sh.keyframe_insert("scale", frame=F(tm - 0.25)); sh.scale = (2.0, 2.0, 1.35); sh.keyframe_insert("scale", frame=F(tm - 0.1)); sh.scale = (1.7, 1.7, 1.2); sh.keyframe_insert("scale", frame=F(tm))
        sh.location[0] = sx * 1.5; sh.keyframe_insert("location", frame=F(tm - 0.25)); sh.location[0] = sx * 1.85; sh.keyframe_insert("location", frame=F(tm - 0.1))
    flex(M, tm - 0.1); B = buff(t0, t1, "gasp", (2.7, -33.5, 0), -14, gl=True, s=1.1)
    for sh in (B.shL, B.shR):
        sh.keyframe_insert("scale", frame=F(tm - 0.3)); sh.scale = (0.42, 0.42, 1.0); sh.keyframe_insert("scale", frame=F(tm - 0.12))
    B.pose(t0, armL=(20, 40), armR=(20, 40)); B.pose(tm, armL=(60, 30), armR=(60, 30)); B.look(tm, 30, 20); B.face(tm, "cry"); sparkle("sp24", (0.6, -35.5, 4), tm - 0.1, 0.8)
    cam = Cam(); cam.push(t0, t1, (0.3, -34, 4.0), 16.2, 14.4, yaw=-4, pitch=0, lens=22, fstop=9); cam.handheld(1.3)
    sfx(tm - 0.12, "deflate", 0.7); sfx(tm, "inflate", 0.7)


@S(25, 109, 115, "\"He's not the mayor!\" I yelled")
def s25(t0, t1):
    street(); E = edh(t0, t1, "shout", ST, 14); lips(E, t0, T(113), "shout"); E.act(t0 + 0.05, "point_l"); E.pose(t0 + 0.3, torso=(0, 8, 0)); M = may(t0, t1, "smug", (4.4, -27, 0), -10); evil(M, t0); M.act(t0, "wave")
    cam = Cam(); cam.push(t0, t1, (0.9, -34, 4.4), 9.6, 8.0, yaw=-10, pitch=0, lens=24, fstop=7); cam.handheld(1.4)


@S(26, 115, 117, "Nobody listened: ice creams and phones, all shrug")
def s26(t0, t1):
    street()
    for i, x in enumerate((-2.7, 0, 2.7)):
        K = (leo2, mom, dad3)[i](t0, t1, "bored", (x, -33 - (i == 1), 0), -x * 5); K.act(t0 + 0.05 + i * 0.06, "shrug")
    cam = Cam(); cam.push(t0, t1, (0, -33.5, 4.0), 12.4, 11.2, yaw=4, pitch=2, lens=22, fstop=9); cam.handheld(1.0)
    sfx(t0 + 0.1, "crickets", 0.8)


@S(27, 117, 120, "But he did: the hat turns, two angry eyes")
def s27(t0, t1):
    street((60, 0, -30)); M = may(t0, t1, "smug", ST, 40); M.pose(t0, head=(55, 0, 0)); th = T(119) - 0.05; M.pose(th, head=(55, 0, 0)); M.pose(th + 0.1, head=(-46, 6, 0)); M.pose(th + 0.18, head=(-40, 6, 0)); evil(M, th)
    cam = Cam(); cam.push(t0, t1, up(ST, 5.0), 6.6, 5.0, yaw=0, pitch=0, lens=28, fstop=4); cam.crash(th, 28, 32, 0.08); cam.handheld(1.0)
    sfx(th, "creak", 0.7); sfx(th + 0.05, "boom", 0.8)


@S(28, 120, 123, "\"Nice body, kid!\": he looms over Eddie, finger on the helmet")
def s28(t0, t1):
    street(); M = may(t0, t1, "smug", (1.5, -32.8, 0), -16); M.root.scale = (1.15,) * 3; M.talk(t0, t1, V.span(t0, t1), open_m="talk_wide", wide_m="grin", rest="smirk"); M.face(t0, eyes="angry"); M.pose(t0, torso=(0, 14, 0), head=(-10, 14, 0), armR=(96, -10), armL=(-10, 12))
    E = edh(t0, t1, "terror", (-1.6, -36.2, 0), 25); E.pose(t0, armL=(40, 20), armR=(40, 20), torso=(0, -6, 0)); E.look(t0, 20, -14)
    cam = Cam(); cam.push(t0, t1, (0.1, -34.5, 4.6), 12.0, 10.4, yaw=-4, pitch=-2, lens=23, fstop=9); cam.handheld(1.3)


# ================================================================== CHASE
@S(29, 123, 126, "And he charged!: head down, straight at the lens")
def s29(t0, t1):
    street(); M = may(t0, t1, "furious", ST); M.run(t0, t1, (0.4, -27, 0), (0, -41, 0), rate=4.8); M.pose(t0, torso=(0, 24, 0), head=(0, -6, 0)); M.pose(t1, torso=(0, 40, 0), head=(0, -20, 0)); M.face(t0, eyes="angry", mouth="grin")
    for i in range(3):
        dust(f"d29{i}", (0.6 * (-1) ** i, -24 - i * 4, 0.2), t0 + 0.1 + i * 0.2, 0.5)
    cam = Cam(); ck(cam, t0, (0.8, -47, 2.4), (0.2, -24, 3.6), 24, 10); ck(cam, t1, (0.6, -48.5, 2.6), (0, -38, 3.6), 21, 10); cam.handheld(2.2)
    sfx(t0, "footsteps"); sfx(t0 + 0.05, "roar", 0.5)


@S(30, 126, 128, "I ran")
def s30(t0, t1):
    street(); E = edh(t0, t1, "panic", ST); E.run(t0, t1, (-3.6, -36, 0), (0.4, -38, 0), rate=5.2); flail(E, t0, t1); M = may(t0, t1, "furious", ST); M.run(t0, t1, (-10.5, -30, 0), (-4.4, -34, 0), rate=5.0); M.face(t0, eyes="angry", mouth="grin")
    cam = Cam(); ck(cam, t0, (4, -52, 3), (-4.6, -34, 3.8), 21, 14); ck(cam, t1, (3.2, -52, 3), (-1.6, -35.5, 3.8), 21, 14); cam.handheld(2.0)
    sfx(t0, "footsteps")


@S(31, 128, 130, "I tripped")
def s31(t0, t1):
    street(); sphere("rock", 0.7, (-0.8, -37.2, 0.2), mat("rock", hexc("#8d9096"), 0.9), (1.2, 1, 0.8), seg=12); tt = t0 + 0.12; E = edh(t0, t1, "panic", (-1.8, -37, 0), 62)
    E.pose(tt, loc=(-1.0, -37, 0), torso=(0, 14, 0), armL=(60, 30), armR=(60, 30)); E.pose(tt + 0.22, loc=(0.4, -37.2, 1.2), torso=(0, 66, 0), head=(0, -40, 0), armL=(150, 30), armR=(150, 30), legL=(-20, 10), legR=(-40, 10)); E.pose(t1 + 0.05, loc=(1.6, -37.4, -0.6), torso=(0, 84, 0), head=(0, -60, 0))
    cam = Cam(); cam.push(t0, t1, (1.1, -37, 2.7), 14.0, 13.0, yaw=5, pitch=3, lens=22, fstop=8); cam.handheld(1.8)
    sfx(tt, "bonk", 0.8); sfx(tt + 0.05, "whoosh", 0.7)


@S(32, 130, 134, "My helmet flew off!: spinning against the sky")
def s32(t0, t1):
    street(); h = helm(None, None, (0, 0, 0)); h.scale = (1.5,) * 3; arc(h, t0 - 0.1, t1 + 0.3, (-2.0, -37, 2.4), (2.6, -37, 5.0), 6.0, (420, 200, 120), 12)
    E = ed(t0, t1, "gasp", (-1.4, -36, -1.3), 14); E.pose(t0, legL=(82, 10), legR=(82, 10), armL=(120, 30), armR=(120, 30), head=(0, -30, 0))
    cam = Cam(); ck(cam, t0, (0.4, -49, 2.6), (-0.6, -36.5, 4.4), 22, 10); ck(cam, t1, (0.4, -48, 2.6), (0, -36.5, 5.4), 22, 10); cam.handheld(1.3)
    sfx(t0, "whoosh"); sfx(t0 + 0.2, "fwip", 0.8)


# ================================================================== THE PLAN
@S(33, 134, 138, "Then I noticed something: eyes slide sideways")
def s33(t0, t1):
    street(); E = ed(t0, t1, "worried", ST, 0); ts = T(137); E.face(ts, eyes="side_l", mouth="o"); E.look(ts, 16, 0)
    cam = Cam(); cam.push(t0, t1, up(ST, 4.6), 5.6, 4.3, yaw=-8, pitch=2, lens=29, fstop=4); cam.handheld(0.8)
    sfx(ts, "ding", 0.8)


@S(34, 138, 145, "A pigeon was staring at my sandwich")
def s34(t0, t1):
    street(); p, hp = pigeon2("pg34", (1.1, -34, 2.6), 1.9, 24); box("bnc", (4, 1.8, 0.35), (1.6, -34, 2.45), wood("wood_bench", "#6e4229", "#a06a45", 2.0), 0.05); box("bncl", (0.4, 1.4, 2.4), (2.8, -34, 1.2), mat("lamp_pole", hexc("#2b3038"), 0.4, metal=0.6), 0.03)
    ts = T(144) ; krot(hp, t0, rx=0, rz=30); krot(hp, T(141), rx=0, rz=30); krot(hp, T(141) + 0.12, rx=14, rz=-22); krot(hp, ts, rx=14, rz=-22); krot(hp, ts + 0.1, rx=24, rz=-22)
    E = ed(t0, t1, "worried", (-2.9, -34.0, 0), 20); E.pose(t0, armL=(74, -16)); sandwich("sw", E.shL, (0, -0.2, -1.85), 1.0, E.coll, (-74, 0, 0)); E.look(t0, 26, 6)
    cam = Cam(); ck(cam, t0, (0.2, -47.2, 4.6), (0.2, -34, 4.2), 23, 8); ck(cam, t1, (-0.8, -46.0, 4.4), (-0.9, -34, 4.2), 24, 8); cam.handheld(0.9)
    sfx(T(139), "pigeon"); sfx(ts, "gulp", 0.8)


@S(35, 145, 151, "So I held it up high: hero pose, sandwich in the sun")
def s35(t0, t1):
    street(); E = ed(t0, t1, "determined", ST, 6); E.pose(t0, armR=(60, 10)); tu = T(149); E.pose(tu - 0.08, armR=(60, 10)); E.pose(tu + 0.1, armR=(186, 4)); E.pose(tu + 0.2, armR=(178, 4)); sandwich("sw", E.shR, (0, 0, -2.1), 1.2, E.coll, (180, 0, 0)); sparkle("sp35", (-1.5, -34.6, 7.6), tu + 0.12, 0.8); E.face(tu, "grin")
    cam = Cam(); ck(cam, t0, (1.4, -43.5, 1.8), (0, -34, 4.4), 23, 8); ck(cam, t1, (0.8, -45.0, 1.4), (-0.5, -34, 5.4), 23, 8); cam.handheld(1.0)
    sfx(tu, "fwip"); sfx(tu + 0.12, "sparkle")


@S(36, 151, 154, "The pigeon dove: beak first at the lens")
def s36(t0, t1):
    sky_scene((0, 0, 60), 5, 16); p, hp = pigeon2("pg36", (0, 6, 70), 3.4, 0); wings(p, t0, t1, 10, 34, 8)
    for tt, l, r in ((t0, (-1.6, 5, 68), 20), (t1, (0.2, -6, 58), 52)):
        p.location = l; p.keyframe_insert("location", frame=F(tt)); krot(p, tt, rx=r)
    krot(hp, t0, rx=-20); krot(hp, t1, rx=-46)
    cam = Cam(); ck(cam, t0, (0.6, -16, 58), (-0.8, 3, 68.5), 24, 12); ck(cam, t1, (0.6, -16, 57), (0.2, -6, 60.0), 24, 12); cam.handheld(1.8)
    sfx(t0, "jet", 0.6); sfx(t0 + 0.1, "whoosh")


@S(37, 154, 156, "Rick jumped: the mayor flies in, arms out")
def s37(t0, t1):
    street(); M = may(t0, t1, "furious", ST); supe(M, t0, (-6.5, -32, 1.0), t1, (0.6, -35.5, 3.4), 62); M.face(t0, eyes="angry", mouth="grin")
    cam = Cam(); ck(cam, t0, (2.4, -48, 2.2), (-4.6, -33, 4.0), 22, 12); ck(cam, t1, (2.6, -48.5, 2.2), (1.2, -36, 5.2), 22, 12); cam.handheld(2.0)
    sfx(t0, "whoosh"); sfx(t0 + 0.05, "roar", 0.4)


@S(38, 156, 159, "And I ducked: he drops under them")
def s38(t0, t1):
    street(); td = T(158); E = ed(t0, t1, "terror", ST, 0); E.pose(t0, armR=(178, 4), armL=(10, 8)); sandwich("sw", E.shR, (0, 0, -2.1), 1.1, E.coll, (180, 0, 0)); E.pose(td, loc=ST); E.pose(td + 0.14, loc=(0, -34, -1.6), legL=(84, 14), legR=(84, 14), torso=(0, 24, 0), head=(0, 12, 0), armL=(150, -14), armR=(150, -14)); E.face(td, eyes="closed", mouth="grimace_wide")
    M = may(t0, t1, "furious", ST); supe(M, t0, (-10, -32.5, 2.6), t1, (-4.2, -33, 4.2), 80); M.face(t0, eyes="angry", mouth="grin"); p, hp = pigeon2("pg38", (9, -33, 11), 2.0, -70); wings(p, t0, t1, 9, 22, 18); p.keyframe_insert("location", frame=F(t0)); p.location = (4.0, -33, 6.0); p.keyframe_insert("location", frame=F(t1)); krot(p, t0, rx=30)
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.4), 15.5, 14, yaw=0, pitch=0, lens=22, fstop=12); cam.handheld(1.4)
    sfx(td, "swat")


@S(39, 159, 160, "Bonk!: mayor and pigeon, head on, above the sandwich")
def s39(t0, t1):
    street(); tb = t0 + 0.08; E = ed(t0, t1, "terror", (0, -34.5, -1.6), 0); E.pose(t0, legL=(84, 14), legR=(84, 14), torso=(0, 20, 0), armL=(150, -14), armR=(150, -14), head=(0, -10, 0)); E.face(t0, eyes="closed", mouth="grimace_wide")
    M = may(t0, t1, "furious", ST); supe(M, t0, (-5.0, -34, 4.0), tb, (-4.0, -34, 4.2), 78); M.pose(tb + 0.3, loc=(-4.8, -34, 4.4), torso=(0, 40, 0), head=(0, -30, 0)); M.face(tb, "shock")
    p, hp = pigeon2("pg39", (3.4, -34.4, 5.7), 2.1, -62); wings(p, t0, t1, 9, 22, 18); p.keyframe_insert("location", frame=F(t0)); p.location = (1.5, -34.4, 5.4); p.keyframe_insert("location", frame=F(tb)); p.location = (2.9, -34.4, 6.2); p.keyframe_insert("location", frame=F(tb + 0.3)); krot(p, t0, rx=20); krot(p, tb + 0.3, rx=-25)
    m = (0.2, -35.4, 7.2); sparkle("sp39", m, tb, 1.4, 14); souls("s39", (-1.4, -35.6, 7.2), (2.4, -35.6, 7.6), tb + 0.04, RD, GR, 0.36, 1.1)
    cam = Cam(); cam.push(t0, t1, (0, -34, 5.4), 15.5, 14.2, yaw=0, pitch=0, lens=22, fstop=12); cam.crash(tb, 22, 25, 0.08); cam.handheld(2.2)
    sfx(tb, "bonk"); sfx(tb + 0.02, "boom", 0.6); sfx(tb + 0.1, "zip", 0.7)


@S(40, 160, 164, "\"Coo?\" said the mayor")
def s40(t0, t1):
    street(); M = may(t0, t1, "shock", ST, 0); coo(M, t0, t1, 2.4); M.face(t0, eyes="wide", mouth="o"); M.face(t0 + 0.35, eyes="wide", mouth="flat")
    cam = Cam(); cam.push(t0, t1, (0, -34.8, 5.0), 9.0, 7.4, yaw=6, pitch=0, lens=26, fstop=5); cam.handheld(0.9)
    sfx(t0 + 0.02, "pigeon")


@S(41, 164, 170, "And the pigeon looked very angry")
def s41(t0, t1):
    street(); p, hp = pigeon2("pg41", (0, -34, 0), 2.4, 4); brows(hp); noise(p, "location", 0, 0.12, 1.5); th = T(168); krot(hp, t0, rx=18, rz=0); krot(hp, th, rx=18); krot(hp, th + 0.12, rx=-4)
    smoke("sm41", (0, -34, 4.4), th, t1 + 0.3, 0.7, 5, 2.4, "#e8e8ec"); wings(p, th, t1, 6, 14, -26)
    cam = Cam(); cam.push(t0, t1, (0, -34.6, 2.7), 9.6, 7.0, yaw=-8, pitch=4, lens=26, fstop=6, yaw1=2); cam.handheld(0.9)
    sfx(T(167), "snort", 0.8); sfx(th, "spray", 0.6)


# ================================================================== PAYOFF
@S(42, 170, 177, "So we put the pigeon in jail: one tiny furious pigeon behind huge bars")
def s42(t0, t1):
    jail(); p, hp = pigeon2("pg42", (0, -1.0, 0), 2.1, 0); brows(hp); wings(p, t0, t1, 7, 24, 10); C = cop(1, t0, t1, "smile", (-3.1, -4.6, 0), 14); E = ed(t0, t1, "smug", (3.1, -4.6, 0), -14)
    t, k = t0 + 0.2, 0
    while t < t1 - 0.2:
        p.location[1] = -0.8 if k % 2 == 0 else -1.7; p.location[2] = 0.0 if k % 2 == 0 else 0.6; p.keyframe_insert("location", frame=F(t)); sfx(t, "clink", 0.5) if k % 2 else None; t += 0.22; k += 1
    cam = Cam(); cam.push(t0, t1, (0, -3.5, 3.2), 14.5, 13.0, yaw=0, pitch=2, lens=21, fstop=12); cam.handheld(1.0)
    sfx(t0 + 0.05, "clang")


def statue(t0, t1, p=(0, -33, 0)):
    """The town founder in stone on a plinth (head top z = p.z + 3 + 5.4)."""
    Ms = mat("stone", hexc("#a9aca8"), 0.9); box("pl1", (4.6, 4.6, 0.8), (p[0], p[1], 0.4), Ms, 0.06); box("pl2", (3.4, 3.4, 2.4), (p[0], p[1], 1.9), Ms, 0.05)
    S_ = chars.Char("Stat", skin="#a9aca8", shirt="#9fa29e", pants="#93968f", hair="buzz", hair_color="#8b8e88", face=None, sleeves="long"); S_.pose(t0, loc=(p[0], p[1], 3.1), rot=0, armL=(0, 8), armR=(96, 10)); return S_


@S(43, 177, 180, "And the mayor?: heads turn upward")
def s43(t0, t1):
    street(); E = ed(t0, t1, "smile", (-1.6, -34, 0), 8); L = leo2(t0, t1, "smile", (1.8, -33.6, 0), -8)
    for c in (E, L):
        c.look(T(179), 0, -30); c.face(T(179), "lookup")
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.3), 9.8, 8.6, yaw=4, pitch=0, lens=23, fstop=6); cam.handheld(0.9)
    sfx(T(179), "ding", 0.6)


@S(44, 180, 185, "He sits on a statue: perched on the founder's head")
def s44(t0, t1):
    street(); statue(t0, t1); M = may(t0, t1, "joy", (0, -33.1, 6.95), 0); coo(M, t0, t1, 2.8); M.pose(t0, legL=(78, 12), legR=(78, 12), torso=(0, 8, 0))
    p, hp = pigeon2("pa44", (-1.5, -35.1, 6.75), 0.95, 10); bob_head(hp, t0, t1); q, hq = pigeon2("pb44", (3.4, -34.6, 0), 1.3, -20); bob_head(hq, t0, t1, 2.6)
    cam = Cam(); ck(cam, t0, (4, -52, 3), (0, -33, 5.6), 20, 14); ck(cam, t1, (2, -50.5, 4), (0, -33, 7.4), 21, 14); cam.handheld(1.0)
    sfx(t0 + 0.15, "pigeon", 0.8)


@S(45, 185, 190, "and eats bread all day: crumbs rain, he pecks")
def s45(t0, t1):
    street(); M = may(t0, t1, "joy", (0.8, -34, 0), 4); rate = 0.3; t = t0; M.pose(t0, armL=(-48, 30), armR=(-48, 30)); M.face(t0, eyes="happy", mouth="open_smile")
    Mb = mat("bread", hexc("#d9a55c"), 0.8); b = box("loaf", (1.9, 0.9, 0.8), (0.4, -36.8, 1.4), Mb, 0.3); box("lst", (1.6, 1.6, 1.0), (0.4, -36.8, 0.5), mat("stone", hexc("#a9aca8"), 0.9), 0.05)
    k = 0
    while t < t1:
        M.pose(t, torso=(0, 24, 0), head=(0, 0, 0)); M.pose(t + 0.13, torso=(0, 62, 0), head=(0, 10, 0)); M.face(t + 0.13, eyes="happy", mouth="grin"); M.face(t + 0.24, eyes="happy", mouth="open_smile"); sfx(t + 0.13, "chomp", 0.7)
        for j in range(4):
            c = box(f"cr{k}{j}", (0.16, 0.16, 0.16), (0, 0, 0), Mb, 0.03); a = j * 1.6 + k; arc(c, t + 0.13, t + 0.55, (0.5, -36.7, 2.0), (0.5 + math.cos(a) * 2, -36.7 + math.sin(a), 0.1), 1.6, (300, 200, 0), 6)
        t += rate; k += 1
    G = granny(t0, t1, "joy", (-3.2, -33.5, 0), 26); G.act(t0, "hands_face")
    cam = Cam(); cam.push(t0, t1, (-0.4, -35, 3.2), 12.8, 11.2, yaw=-6, pitch=3, lens=22, fstop=9); cam.handheld(1.0)


@S(46, 190, None, "Best mayor we ever had!: the whole town cheers, the mayor flaps, pigeons salute")
def s46(t0, t1):
    street(); M = may(t0, t1, "joy", (0, -34, 2.6), 0); coo(M, t0, t0 + 0.6); box("plq", (4, 3, 2.6), (0, -34, 1.3), mat("pod_r", hexc("#b0322a"), 0.6), 0.06); label3d("n1", "#1", (0, -35.6, 1.3), 1.9, "#ffd23a")
    E = ed(t0, t1, "joy", (-3.7, -35, 0), 12); E.act(t0, "cheer"); E.jump(t0 + 0.1, 1.6, 0.5); L = leo2(t0, t1, "joy", (3.7, -35, 0), -12); L.act(t0, "cheer"); L.jump(t0 + 0.3, 1.6, 0.5)
    people(t0, t1, "cheer", [(-6.5, -28, 0), (-2.4, -27, 0), (2.6, -27, 0), (6.6, -28, 0)], look=(0, -50, 0)); tf = T(193); M.face(tf, "joy"); M.wiggle(tf, t1, "armL", (10, 32), 9, (-10, 80)); M.wiggle(tf, t1, "armR", (10, 32), 9, (-10, 80)); confetti("cf", (0, -34, 9), (8, 4, 4), t0 + 0.1, 1.4, 50, 2)
    p, hp = pigeon2("pt", (0, 0.05, 1.7), 0.8, 0); p.parent = M.head; bob_head(hp, t0, t1)
    cam = Cam(); cam.push(t0, t1, (0, -34, 5.2), 16.5, 14, yaw=-6, pitch=3, lens=21, fstop=12, yaw1=4); cam.handheld(1.1)
    sfx(t0, "cheer"); sfx(t0 + 0.1, "confetti", 0.6); sfx(tf, "pigeon")
