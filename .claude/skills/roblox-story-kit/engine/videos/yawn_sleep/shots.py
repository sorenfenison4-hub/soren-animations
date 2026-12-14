"""yawn_sleep: "In this town, if you see someone yawn, you fall asleep on the spot." Shots keyed to script words."""
from shotkit import *
from rbx import story
from rbx.story import *
import math, os, random
from rbx.sets import wood, planks
from rbx.story import _live

V = Video(__file__)
story.bind(V)
TEX = os.path.join(rbx.ASSETS, "tex")

# ------------------------------------------------------------------ layout (W.town: open street x -40..40, y -55..10)
ROWS = [-28.0, -31.0, -34.0, -37.0, -40.0, -43.0]
EP = (1.3, -34.0, 0.0)          # Eddie in the crowd (faces the stage, +Y)
LP = (3.9, -34.0, 0.0)          # Leo next to him
MP = (0.0, -20.0, 1.2)          # mayor on the stage (faces the crowd, -Y)
MIC = (0.0, -21.0, 5.25)
RB0, RB1 = (0.0, -58.5, 0.0), (1.3, -49.0, 0.0)   # robber: bank door -> in front of the sleepers
DOGP = (9.0, -47.0, 0.0)
COP = (-5.5, -52.0, 0.0)


def spots():
    out = []
    for r, y in enumerate(ROWS):
        for q in range(10):
            x = -11.7 + q * 2.6 + (1.3 if r % 2 else 0.0)
            if r == 2 and (abs(x - EP[0]) < 0.5 or abs(x - LP[0]) < 0.5):
                continue
            out.append((r, (x, y, 0.0)))
    return out


# ------------------------------------------------------------------ props + sets
def zzz(name, base, t0, t1, yaw=0.0, s=1.0, n=3):
    M = mat("zzz_white", (1, 1, 1), 0.4, emit=(0.75, 0.85, 1.0), estr=1.6)
    for k in range(n):
        ob = text(f"{name}{k}", "Z", base, 0.9 * s, M, rot=(90, 0, yaw), extrude=0.06)
        ts = t0 + k * 0.32
        p = Vector(base)
        side = Vector((math.cos(math.radians(yaw)), math.sin(math.radians(yaw)), 0))
        ob.scale = (0.01,) * 3
        ob.location = p
        ob.keyframe_insert("scale", frame=F(ts))
        ob.keyframe_insert("location", frame=F(ts))
        ob.scale = (1 + 0.35 * k,) * 3
        ob.location = p + side * (0.6 + 0.5 * k) * s + Vector((0, 0, (1.0 + 0.9 * k) * s))
        ob.keyframe_insert("scale", frame=F(ts + 0.5))
        ob.keyframe_insert("location", frame=F(ts + 0.5))
        ob.location = p + side * (1.0 + 0.6 * k) * s + Vector((0, 0, (2.2 + 1.0 * k) * s))
        ob.keyframe_insert("location", frame=F(max(t1, ts + 1.0)))


def yawn(ch, t, dur=0.7, big=1.0):
    """Wind-up then a huge yawn with a full stretch."""
    ch.face(t, "sleepy")
    ch.pose(t, armL=(10, 8), armR=(10, 8), head=(0, 0, 0), torso=(0, 0, 0))
    ch.face(t + 0.12, "yawn")
    ch.pose(t + dur * 0.6, armL=(160 * big, 35), armR=(160 * big, 35), head=(0, -24 * big, 0), torso=(0, -8 * big, 0))
    ch.pose(t + dur, armL=(168 * big, 30), armR=(168 * big, 30), head=(0, -28 * big, 0), torso=(0, -10 * big, 0))
    return ch


def asleep(ch, t):
    ch.face(t, eyes="closed", mouth="o")
    return ch


def fall(ob, t, dur=0.24, z=0.5):
    """Topple backward flat (object or char root). Root faces -Y at yaw 0; backward = rotation x negative."""
    ob.keyframe_insert("rotation_euler", index=0, frame=F(t))
    ob.keyframe_insert("location", index=2, frame=F(t))
    ob.rotation_euler[0] = math.radians(-95)
    ob.location[2] += z
    ob.keyframe_insert("rotation_euler", index=0, frame=F(t + dur))
    ob.keyframe_insert("location", index=2, frame=F(t + dur))
    ob.rotation_euler[0] = math.radians(-89)
    ob.keyframe_insert("rotation_euler", index=0, frame=F(t + dur + 0.1))
    set_interp(ob, "rotation_euler", F(t), "QUAD", "EASE_IN")


def lie(ob, z=0.5):
    ob.rotation_euler[0] = math.radians(-89)
    ob.location[2] += z


def fall_char(ch, t, dur=0.24):
    ch.pose(t, armL=(20, 20), armR=(20, 20))
    ch.pose(t + dur, armL=(150, 50), armR=(150, 50), legL=(10, 8), legR=(-6, 8))
    fall(ch.root, t, dur)
    asleep(ch, t + dur)


def lie_char(ch, t):
    ch.pose(t, armL=(150, 50), armR=(150, 50), legL=(10, 8), legR=(-6, 8))
    lie(ch.root)
    asleep(ch, t)


def stage():
    Mw = wood("wood_stage", "#8a5a36", "#b07a52", 2.0)
    box("stage", (12, 6, 1.2), (0, -19, 0.6), Mw, 0.05)
    box("stage_skirt", (12.2, 0.2, 1.2), (0, -22.05, 0.6), mat("skirt_red", hexc("#c8261e"), 0.7), 0.02)
    box("podium", (2.6, 1.4, 3.4), (0, -21.6, 2.9), wood("wood_dark", "#6e4229", "#a06a45", 2.5), 0.08)
    card("podium_star", 1.4, 1.4, (0, -22.32, 3.1), mat("gold", hexc("#e2b23a"), 0.3, metal=0.6), "-Y")
    Mc = mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0)
    cyl("mic_stem", 0.05, 1.0, (0, -21.2, 5.0), Mc, 8, rot=(25, 0, 0))
    sphere("mic_head", 0.2, MIC, mat("mic_black", hexc("#1a1a1e"), 0.4), seg=12)
    Mp = mat("pole_white", hexc("#f2f2f2"), 0.5)
    for sx in (-1, 1):
        cyl(f"pole{sx}", 0.12, 9.5, (sx * 6.2, -16.5, 4.75 + 1.2), Mp, 10)
    card("stage_banner", 12.4, 3.1, (0, -16.6, 9.0), img_mat("banner_speech", os.path.join(TEX, "banner_speech.png"), 0.5), "-Y")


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
        sphere(f"door_knob{sx}", 0.14, (-sx * 1.9, 0.2, 3.0), mat("gold", hexc("#e2b23a"), 0.3, metal=0.6), parent=h)
        doors.append(h)
    return doors


def open_doors(doors, t):
    for sx, h in zip((-1, 1), doors):
        h.keyframe_insert("rotation_euler", index=2, frame=F(t))
        h.rotation_euler[2] = math.radians(-sx * 115)
        h.keyframe_insert("rotation_euler", index=2, frame=F(t + 0.25))
        h.rotation_euler[2] = math.radians(-sx * 100)
        h.keyframe_insert("rotation_euler", index=2, frame=F(t + 0.4))


def house(name="pg_house", loc=(-22, -50, 0)):
    x, y, _ = loc
    box(name, (8, 8, 7), (x, y, 3.5), mat("house_blue", hexc("#6fb3e0"), 0.7), 0.15)
    box(name + "_r", (8.8, 8.8, 1.2), (x, y, 7.6), mat("roof0", hexc("#a33b2f"), 0.7), 0.2)


def town_set(doors_open=False):
    town_scene(banner="banner_speech.png")
    W.sun(3.5, rot=(50, 0, 25))
    stage()
    d = bank()
    house()
    if doors_open:
        for sx, h in zip((-1, 1), d):
            h.rotation_euler[2] = math.radians(-sx * 100)
    return d


def bag(name, parent=None, loc=(0, 0, 0), s=1.0):
    root = empty(name, loc, parent=parent)
    Mb = mat("bag_tan", hexc("#d8c08a"), 0.85)
    sphere(name + "_b", 1.15 * s, (0, 0, 0), Mb, (1, 0.9, 1.05), parent=root, seg=20)
    cyl(name + "_n", 0.35 * s, 0.7 * s, (0, 0, 1.2 * s), Mb, 12, parent=root)
    cyl(name + "_tie", 0.4 * s, 0.14 * s, (0, 0, 1.0 * s), mat("bag_rope", hexc("#7a4a22"), 0.8), 12, parent=root)
    card(name + "_d", 1.1 * s, 1.1 * s, (0, -1.06 * s, 0.05), img_mat("dollar", os.path.join(TEX, "dollar.png"), 0.5, alpha=True), "-Y",
         parent=root)
    card(name + "_d2", 1.1 * s, 1.1 * s, (0, 1.06 * s, 0.05), img_mat("dollar", os.path.join(TEX, "dollar.png"), 0.5, alpha=True), "+Y",
         parent=root)
    return root


def robber(t0, t1, expr="smug", loc=RB1, rot=180, carry=True):
    R = chars.Char("Robber", skin="#e9c9a8", shirt="#f2f2f2", shirt_kind="stripes", shirt_c2="#1b1b1b", pants="#1b1b1b",
                   hair="cap", hair_color="#1b1b1b", face="villain", sleeves="long")
    R.pose(t0, loc=loc, rot=rot)
    _live(R, t0, t1, expr)
    if carry:
        b = bag("bag", parent=R.shR, loc=(0.0, 0.0, -2.9), s=0.85)
        R.pose(t0, armR=(8, 18))
        R.bag = b
    return R


def cop(t0, t1):
    C = chars.kid(77, shirt="#2a4fa0", pants="#1e2a4a", hair="cap", hair_color="#1e2a4a")
    C.pose(t0, loc=COP, rot=150)
    lie_char(C, t0)
    return C


def medal(name, ch):
    root = empty(name, (0, -0.56, 1.35), parent=ch.hip)
    Mr = mat("ribbon_blue", hexc("#2f6fd0"), 0.6)
    box(name + "_r1", (0.18, 0.04, 1.2), (-0.35, 0, 0.55), Mr, 0.01, parent=root, rot=(0, -25, 0))
    box(name + "_r2", (0.18, 0.04, 1.2), (0.35, 0, 0.55), Mr, 0.01, parent=root, rot=(0, 25, 0))
    cyl(name + "_m", 0.42, 0.1, (0, -0.06, 0), mat("gold_medal", hexc("#f2c14e"), 0.25, metal=0.8, emit=hexc("#f2c14e"), estr=0.4),
        24, parent=root, rot=(90, 0, 0))
    return root


# ------------------------------------------------------------------ crowd (instanced single people)
def person_src(name, i, t0, t1, mode, tm=None):
    src = D.collections.new(name)
    k = chars.kid(i, coll=src)
    k.pose(t0, loc=(0, 0, 0), rot=0)
    k.blink(t0, t1)
    if mode == "watch":
        k.face(t0, "happy" if i % 2 else "smile")
        k.pose(t0, head=(0, -6, 0))
    elif mode == "gasp":
        k.face(t0, "gasp")
        k.act(t0, "shock", 0.8)
    elif mode == "yawn":
        k.face(t0, "sleepy")
        yawn(k, tm if tm is not None else t0, 0.6)
    elif mode == "sleep":
        k.pose(t0, armL=(150, 50), armR=(150, 50), legL=(10, 8), legR=(-6, 8))
        asleep(k, t0)
    elif mode == "cheer":
        k.face(t0, "joy")
        k.act(t0, "cheer")
        k.jump(t0 + (i % 3) * 0.1, 1.2, 0.45)
        k.talk(t0, t1, open_m="open_smile", wide_m="laugh", rest="open_smile", syll=0.12)
    return src


def crowd(t0, t1, mode="watch", rows=range(6), tm=None, falls=None, lying=(), seed=0, sleep_rows=(), facing=180):
    """Instanced crowd facing the stage. falls = {row: time}; lying = rows already flat; sleep_rows use sleeping sources."""
    srcs = {m: [person_src(f"P_{m}{j}", 400 + j * 3, t0, t1, m, tm) for j in range(4)] for m in {mode, "sleep"}}
    rnd = random.Random(seed)
    obs = []
    for r, p in spots():
        if r not in rows:
            continue
        m = "sleep" if (r in lying or r in sleep_rows) else mode
        ob = instance(f"cr{r}_{len(obs)}", srcs[m][rnd.randrange(4)], p, rot=(0, 0, facing + rnd.uniform(-14, 14)))
        if r in lying:
            lie(ob)
        elif falls and r in falls:
            fall(ob, falls[r] + rnd.uniform(0, 0.08))
        obs.append(ob)
    return obs


# ------------------------------------------------------------------ cast in the crowd
def eddie_at(t0, t1, expr="neutral", p=EP, rot=180):
    E = eddie(t0, t1, expr)
    E.pose(t0, loc=p, rot=rot)
    return E


def leo_at(t0, t1, expr="neutral", p=LP, rot=180):
    L = leo(t0, t1, expr)
    L.pose(t0, loc=p, rot=rot)
    return L


def mayor_at(t0, t1, expr="joy", p=MP):
    M = mayor(t0, t1, expr)
    M.pose(t0, loc=p, rot=0)
    return M


def mayor_slump(M, t, dur=0.2):
    M.pose(t, torso=(0, 0, 0), head=(0, 0, 0))
    M.pose(t + dur, torso=(0, 30, 0), head=(0, -8, 12), armL=(70, -6), armR=(70, -6))
    asleep(M, t + dur * 0.5)


def eye(ch):
    return up(tuple(ch.root.location), FH)


# ================================================================== HOOK
@S(1, 0, 3, "HOOK: Eddie mid-yawn, the crowd behind him dropping")
def s01(t0, t1):
    town_set()
    E = eddie_at(t0, t1, "yawn")
    E.face(t0, "yawn")
    E.pose(t0, armL=(150, 35), armR=(150, 35), head=(0, -22, 0), torso=(0, -8, 0))
    E.pose(t1, armL=(170, 30), armR=(170, 30), head=(0, -28, 0), torso=(0, -10, 0))
    crowd(t0, t1, "yawn", rows=(3, 4, 5), tm=t0, falls={3: t0 + 0.15, 4: t0 + 0.3, 5: t0 + 0.42})
    tgt = up(EP, 4.9)
    cam = Cam()
    cam.push(t0, t1, tgt, 7.5, 5.2, yaw=200, pitch=6, lens=24, yaw1=185)
    cam.crash(t0, 18, 26, 0.12)
    cam.handheld(1.3)
    sfx(0.0, "whoosh")
    sfx(0.18, "thud", 0.7)


@S(2, 3, 8, "If you see someone yawn: a townie watching Eddie, her eyes drooping")
def s02(t0, t1):
    town_set()
    E = eddie_at(t0, t1, "yawn")
    E.pose(t0, armL=(165, 30), armR=(165, 30), head=(0, -26, 0))
    k = townie(5, t0, t1, "gasp")
    kp = (-1.3, -37.5, 0.0)
    k.pose(t0, loc=kp, rot=facing(kp, EP) )
    look_at(k, t0, eye(E))
    k.face(t0 + 0.35, "sleepy")
    k.face(t1 - 0.2, eyes="closed", mouth="wavy")
    cam = Cam()
    cam.push(t0, t1, up(kp, 4.7), 5.2, 3.8, yaw=facing(kp, EP) - 55, pitch=4, lens=26)
    cam.handheld(0.9)


@S(3, 8, 14, "You fall asleep on the spot: she topples flat, Zzz")
def s03(t0, t1):
    town_set()
    k = townie(5, t0, t1, "sleepy")
    kp = (-1.3, -37.5, 0.0)
    rot = facing(kp, EP)
    k.pose(t0, loc=kp, rot=rot)
    tf = w(11)
    k.face(t0, eyes="closed", mouth="wavy")
    fall_char(k, tf)
    zzz("zk", (kp[0], kp[1] - 2, 1.6), tf + 0.3, t1, yaw=rot + 180)
    cam = Cam()
    cam.key(t0, (kp[0] + 6, kp[1] + 5, 4.5), up(kp, 3.5), lens=24, focus=up(kp, 3), fstop=5)
    cam.key(t1, (kp[0] + 5, kp[1] + 3, 3.2), up(kp, 1.2), lens=24, focus=up(kp, 1), fstop=5)
    cam.handheld(1.1)
    sfx(tf + 0.2, "thud")
    sfx(tf + 0.45, "snore", 0.6)


@S(4, 14, 24, "And I just yawned in front of the entire town: crane up off Eddie to the whole crowd")
def s04(t0, t1):
    town_set()
    E = eddie_at(t0, t1, "sleepy")
    yawn(E, w(17), 0.7)
    M = mayor_at(t0, t1, "talk")
    lips(M, t0, w(17))
    M.face(w(19), "gasp")
    crowd(t0, t1, "watch")
    cam = Cam()
    cam.key(t0, (EP[0] + 3, EP[1] + 6, 5.5), up(EP, 4.8), lens=24, focus=up(EP, 4.8), fstop=6)
    cam.key(t1, (EP[0] + 10, EP[1] + 14, 22), (0, -33, 2), lens=22, focus=(0, -33, 2), fstop=11)
    cam.handheld(0.8)
    sfx(w(17), "rise", 0.7)


@S(5, 24, 25, "THUD: the front rows drop (low angle)")
def s05(t0, t1):
    town_set()
    crowd(t0, t1, "yawn", rows=(0, 1, 2, 3, 4, 5), tm=t0 - 0.5, falls={0: t0, 1: t0 + 0.06})
    E = eddie_at(t0, t1, "gasp")
    cam = Cam()
    cam.push(t0, t1, (-4, -29.5, 2.5), 14.0, 12.0, yaw=245, pitch=24, lens=22)
    cam.handheld(1.5)
    sfx(t0, "thud")


@S(6, 25, 26, "THUD: the middle rows")
def s06(t0, t1):
    town_set()
    crowd(t0, t1, "yawn", rows=(2, 3, 4, 5), tm=t0 - 0.4, falls={2: t0, 3: t0 + 0.06}, lying=(0, 1))
    E = eddie_at(t0, t1, "gasp")
    cam = Cam()
    cam.push(t0, t1, (5, -35.5, 2.5), 15.0, 13.0, yaw=115, pitch=26, lens=22)
    cam.handheld(1.5)
    sfx(t0, "thud")


@S(7, 26, 27, "THUD: the back rows, aerial")
def s07(t0, t1):
    town_set()
    crowd(t0, t1, "yawn", rows=(4, 5), tm=t0 - 0.4, falls={4: t0, 5: t0 + 0.06}, lying=(0, 1, 2, 3))
    E = eddie_at(t0, t1, "gasp")
    cam = Cam()
    cam.key(t0, (0, -24, 26), (0, -36, 0), lens=22, focus=(0, -36, 0), fstop=11)
    cam.key(t1, (0, -26, 30), (0, -37, 0), lens=22, focus=(0, -37, 0), fstop=11)
    cam.handheld(1.2)
    sfx(t0, "thud")
    sfx(t0 + 0.2, "crowd", 0.4, dur=0.5)


@S(8, 27, 32, "Even the mayor started snoring: slumped on the podium, Zzz")
def s08(t0, t1):
    town_set()
    M = mayor_at(t0, t1, "sleepy")
    mayor_slump(M, t0 - 0.3)
    zzz("zm", (1.2, -21.0, 6.4), t0 + 0.1, t1, yaw=0)
    cam = Cam()
    cam.push(t0, t1, (0, -21.2, 5.0), 7.5, 5.5, yaw=-35, pitch=-8, lens=26, yaw1=-20)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "snore")


@S(9, 32, 36, "Yawns are dangerous here: Eddie, sheepish, alone among the sleepers")
def s09(t0, t1):
    town_set()
    E = eddie_at(t0, t1, "worried")
    E.act(t0 + 0.1, "shrug", 1.0, expr="worried")
    E.face(t0 + 0.6, "sus")
    crowd(t0, t1, "sleep", lying=(0, 1, 2, 3, 4, 5))
    cam = Cam()
    cam.orbit(t0, t1, up(EP, 4.2), 8.0, 160, 205, pitch=14, lens=24)
    cam.handheld(0.8)


# ================================================================== SOCIETY EXAMPLES
def boring_class(t0, t1):
    R, ks = class_scene(t0, t1, kids=8, board="chalk_boring.png")
    P = pickle(t0, t1, "bored")
    P.pose(t0, loc=(-1.5, 11.6, 0), rot=0)
    return R, ks, P


@S(10, 36, 42, "Teachers aren't allowed to: Mr. Pickle drones, the class yawns")
def s10(t0, t1):
    R, ks, P = boring_class(t0, t1)
    lips(P, t0, t1)
    P.act(t0, "point_l", 0.8)
    for j, k in enumerate(ks):
        yawn(k, t0 + 0.2 + 0.12 * j, 0.6, 0.8)
    cam = Cam()
    cam.key(t0, (6, -4, 7.5), (-1, 10, 4.5), lens=20, focus=(-1, 8, 4), fstop=8)
    cam.key(t1, (4, -2, 7.0), (-1, 10, 4.5), lens=20, focus=(-1, 8, 4), fstop=8)
    cam.handheld(0.8)
    sfx(t0 + 0.2, "crickets", 0.5, dur=1.2)


@S(11, 42, 45, "Give boring lessons: the whole class asleep on their desks")
def s11(t0, t1):
    R, ks, P = boring_class(t0, t1)
    P.face(t0, "shock")
    P.act(t0, "hands_head", 0.9)
    for k in ks:
        k.pose(t0, torso=(0, 45, 0), head=(0, 22, 0), armL=(82, -24), armR=(82, -24))
        asleep(k, t0)
    for j, k in enumerate(ks[:4]):
        sx, sy, sz = W.seat_pos(k.desk)
        zzz(f"zc{j}", (sx, sy + 1.5, sz + 5.0), t0 + 0.1 * j, t1, yaw=180, s=0.6, n=2)
    cam = Cam()
    cam.push(t0, t1, (0, 2, 3.5), 9.0, 7.5, yaw=200, pitch=24, lens=20)
    cam.handheld(0.8)
    sfx(t0 + 0.05, "snore", 0.7)


def cockpit_pilot(t0, t1, expr):
    world((0.8, 0.9, 1.0), 0.5)
    W.cockpit()
    Pl = pilot(t0, t1, expr)
    Pl.pose(t0, loc=(-2.2, -0.5, 0.3), rot=180, legL=(85, 3), legR=(85, -3), armL=(70, -10), armR=(70, -10))
    return Pl


def cup(name, loc, parent=None):
    root = empty(name, loc, parent=parent)
    cyl(name + "_c", 0.32, 0.8, (0, 0, 0), mat("cup_white", hexc("#f4f1ea"), 0.4), 16, parent=root, r2=0.26)
    cyl(name + "_s", 0.33, 0.25, (0, 0, -0.05), mat("cup_sleeve", hexc("#a0703f"), 0.7), 16, parent=root, r2=0.3)
    cyl(name + "_l", 0.34, 0.08, (0, 0, 0.42), mat("cup_lid", hexc("#2a2a2a"), 0.5), 16, parent=root)
    return root


@S(12, 45, 48, "Pilots drink ten: the pilot chugs coffee")
def s12(t0, t1):
    Pl = cockpit_pilot(t0, t1, "wide" if False else "shock")
    Pl.face(t0, eyes="wide", mouth="o")
    c = cup("cup_hand", (0, -0.2, -2.0), parent=Pl.shR)
    Pl.pose(t0, armR=(70, -10))
    Pl.pose(t0 + 0.25, armR=(150, -40), head=(0, -18, 0))
    shake_t = t0 + 0.3
    while shake_t < t1:
        Pl.pose(shake_t, head=(4, -18, 0)); Pl.pose(shake_t + 0.05, head=(-4, -18, 0)); shake_t += 0.1
    tgt = (-2.2, -0.5, 4.9)
    cam = Cam()
    cam.push(t0, t1, tgt, 6.0, 4.4, yaw=170, pitch=4, lens=26)
    cam.handheld(1.0)
    sfx(t0 + 0.25, "clink", 0.7)


@S(13, 48, 52, "Coffees before every flight: ten empty cups, the pilot wired")
def s13(t0, t1):
    Pl = cockpit_pilot(t0, t1, "shock")
    Pl.face(t0, eyes="terror", mouth="grin")
    for k in range(10):
        cup(f"cup{k}", (-4.2 + (k % 5) * 0.75, 3.0 - (k // 5) * 0.8, 4.9 + 0.0))
    t = t0
    while t < t1:
        Pl.pose(t, head=(5, 0, 3)); Pl.pose(t + 0.05, head=(-5, 0, -3)); t += 0.1
    cam = Cam()
    cam.key(t0, (-1.0, 5.0, 6.8), (-2.8, 2.6, 4.9), lens=24, focus=(-2.8, 2.6, 5), fstop=4)
    cam.key(t1, (-0.2, 5.4, 7.6), (-2.2, -0.5, 4.9), lens=24, focus=(-2.2, -0.5, 4.9), fstop=4)
    cam.handheld(1.0)
    for k in range(4):
        sfx(t0 + 0.15 + k * 0.18, "clink", 0.4)


def golf_room(t0, t1, expr):
    W.tv_room()
    scr = D.objects.get("tv_screen")
    if scr:
        scr.data.materials.clear()
        scr.data.materials.append(img_mat("tv_golf", os.path.join(TEX, "tv_golf.png"), 0.3, emit=2.5))
    card("no_golf_sign", 3.0, 2.0, (5.2, -6.35, 6.4), img_mat("no_golf", os.path.join(TEX, "no_golf.png"), 0.5), "+Y")
    G = grandma(t0, t1, expr)
    G.pose(t0, loc=(1.8, 6.0, 0.25), rot=0, legL=(85, 3), legR=(85, -3), armL=(30, -10), armR=(30, -10))
    return G


@S(14, 52, 56, "And my grandma is: grandma on the couch, remote in hand")
def s14(t0, t1):
    G = golf_room(t0, t1, "happy")
    G.act(t0 + 0.1, "point", 0.8)
    cam = Cam()
    cam.push(t0, t1, (1.8, 6.0, 4.6), 7.0, 5.2, yaw=-15, pitch=4, lens=26)
    cam.handheld(0.8)


@S(15, 56, 60, "Banned from watching golf: the NO GOLF sign over the TV, grandma sulks")
def s15(t0, t1):
    G = golf_room(t0, t1, "angry")
    G.act(t0, "cross", 1.0, expr="angry")
    cam = Cam()
    cam.key(t0, (-1.0, 3.0, 5.2), (3.0, -6.2, 5.2), lens=22, focus=(3.0, -6.2, 5.2), fstop=5)
    cam.key(t1, (0.0, 1.0, 5.4), (4.2, -6.2, 5.8), lens=22, focus=(4.2, -6.2, 5.8), fstop=5)
    cam.handheld(0.8)
    sfx(t0, "buzzer", 0.6)


# ================================================================== BUT
def game_room(t0, t1, expr):
    world((0.08, 0.1, 0.22), 0.25)
    c = collection("GAMEROOM")
    box("gr_floor", (24, 24, 0.4), (0, 0, -0.2), planks("floor_wood"), 0, coll=c)
    box("gr_back", (24, 0.5, 13), (0, 9, 6.5), mat("gr_wall", hexc("#4a5a8a"), 0.85), 0, coll=c)
    box("gr_left", (0.5, 24, 13), (-10, 0, 6.5), mat("gr_wall", hexc("#4a5a8a"), 0.85), 0, coll=c)
    box("gr_bed", (8, 5, 1.6), (-4, 0, 0.8), mat("gr_bed", hexc("#3a6ad0"), 0.7), 0.3, coll=c)
    box("gr_pillow", (3, 1.6, 0.8), (-4, 2.0, 1.9), mat("gr_pillow", hexc("#f2f2f2"), 0.8), 0.3, coll=c)
    box("gr_tv", (7.0, 0.4, 4.0), (1.5, -7.5, 4.5), mat("tv_black", hexc("#111114"), 0.3), 0.08, coll=c)
    card("gr_screen", 6.6, 3.7, (1.5, -7.28, 4.5), img_mat("game_screen", os.path.join(TEX, "game_screen.png"), 0.3, emit=3.0), "+Y", coll=c)
    box("gr_clockb", (2.6, 0.6, 1.2), (5.6, -7.0, 0.6), mat("tv_black", hexc("#111114"), 0.3), 0.05, coll=c)
    card("gr_clock", 2.4, 1.07, (5.6, -6.68, 0.62), img_mat("clock_400", os.path.join(TEX, "clock_400.png"), 0.3, emit=3.0), "+Y", coll=c)
    light("gr_tvglow", "AREA", (1.5, -6.5, 4.5), 700, (0.6, 0.7, 1.0), 5, coll=c, target=(1.5, 4, 3.5))
    light("gr_moon", "AREA", (-6, 6, 10), 250, (0.6, 0.65, 1.0), 6, coll=c, target=(0, 0, 0))
    E = eddie(t0, t1, expr)
    p = (1.0, 0.5, 0.25)
    E.pose(t0, loc=p, rot=0, legL=(85, 3), legR=(85, -3), armL=(70, -18), armR=(70, -18))
    ctl = box("controller", (1.0, 0.45, 0.35), (1.0, -1.9, 3.3), mat("ctl_black", hexc("#1d1d22"), 0.4), 0.12)
    ctl.parent = E.root
    ctl.location = (0, -2.0, 3.0)
    t = t0
    while t < t1:
        E.pose(t, armL=(72, -18), armR=(66, -18)); E.pose(t + 0.07, armL=(66, -18), armR=(72, -18)); t += 0.14
    return E, p


@S(16, 60, 63, "But last night: Eddie gaming in the dark")
def s16(t0, t1):
    E, p = game_room(t0, t1, "grin")
    cam = Cam()
    cam.key(t0, (-7, 7, 8), up(p, 3.5), lens=22, focus=up(p, 3.5), fstop=6)
    cam.key(t1, (-6, 5, 7), up(p, 3.8), lens=22, focus=up(p, 3.8), fstop=6)
    cam.handheld(0.8)
    sfx(t0, "click", 0.5)


@S(17, 63, 67, "I stayed up until four: Eddie's face in the TV glow, eyes red-tired")
def s17(t0, t1):
    E, p = game_room(t0, t1, "sleepy")
    E.face(t0, eyes="half", mouth="grin")
    E.face(t0 + 0.7, eyes="half", mouth="flat")
    cam = Cam()
    cam.push(t0, t1, up(p, 4.6), 5.0, 3.6, yaw=-10, pitch=2, lens=28)
    cam.handheld(0.8)


@S(18, 67, 74, "In the morning playing video games: the 4:00 AM clock, then back to Eddie nodding off")
def s18(t0, t1):
    E, p = game_room(t0, t1, "sleepy")
    E.pose(t0 + 0.9, head=(0, 20, 0))
    E.pose(t0 + 1.1, head=(0, -4, 0))
    cam = Cam()
    cam.key(t0, (5.6, -3.2, 1.2), (5.6, -6.7, 0.62), lens=30, focus=(5.6, -6.7, 0.62), fstop=3)
    cam.key(t0 + 0.8, (5.0, -2.8, 1.6), (5.4, -6.7, 0.7), lens=30, focus=(5.4, -6.7, 0.7), fstop=3)
    cam.key(t0 + 1.0, (3.5, -4.0, 4.5), up(p, 4.5), lens=26, focus=up(p, 4.5), fstop=4)
    cam.key(t1, (3.0, -3.6, 4.6), up(p, 4.4), lens=26, focus=up(p, 4.4), fstop=4)
    cam.handheld(0.8)
    sfx(t0, "alarm", 0.4, dur=0.6)
    sfx(t0 + 0.8, "whoosh", 0.6)


@S(19, 74, 81, "And today was the mayor's big speech: the stage and banner, the crowd awake")
def s19(t0, t1):
    town_set()
    M = mayor_at(t0, t1, "joy")
    M.act(t0 + 0.2, "wave", 0.9)
    crowd(t0, t1, "watch")
    E = eddie_at(t0, t1, "sleepy")
    cam = Cam()
    cam.key(t0, (0, -30, 4), (0, -18, 7), lens=20, focus=(0, -18, 6), fstop=8)
    cam.key(t1, (0, -32, 9), (0, -17, 8), lens=20, focus=(0, -17, 7), fstop=8)
    cam.handheld(0.7)
    sfx(t0, "cheer", 0.4, dur=1.0)


@S(20, 81, 86, "The whole town was there: high wide over the crowd")
def s20(t0, t1):
    town_set()
    crowd(t0, t1, "cheer")
    M = mayor_at(t0, t1, "joy")
    E = eddie_at(t0, t1, "sleepy")
    cam = Cam()
    cam.orbit(t0, t1, (0, -32, 2), 30, 150, 175, pitch=40, lens=22, fstop=11)
    cam.handheld(0.7)
    sfx(t0, "crowd", 0.6, dur=1.0)


@S(21, 86, 90, "The mayor stepped up: low angle, he strides to the podium")
def s21(t0, t1):
    town_set()
    M = mayor(t0, t1, "joy")
    M.walk(t0, t0 + 0.8, (-3.5, -20, 1.2), MP)
    M.pose(t0 + 0.85, rot=0)
    M.act(t0 + 0.9, "hold", 0.8)
    cam = Cam()
    cam.key(t0, (2.5, -27, 1.8), (-1.5, -20, 6), lens=20, focus=(-1.5, -20, 5.5), fstop=4)
    cam.key(t1, (1.5, -27, 2.0), (0, -20, 6.2), lens=20, focus=(0, -20, 5.8), fstop=4)
    cam.handheld(0.8)
    sfx(t0, "footsteps", 0.6, dur=0.8)


@S(22, 90, 93, "Welcome, everyone, to...: the mayor close at the mic")
def s22(t0, t1):
    town_set()
    M = mayor_at(t0, t1, "happy")
    M.act(t0, "shrug", 0.6)
    lips(M, t0, t1)
    cam = Cam()
    cam.push(t0, t1, up(MP, 4.6), 5.5, 4.2, yaw=12, pitch=0, lens=28)
    cam.handheld(0.7)


@S(23, 93, 97, "Then my mouth opened: Eddie fighting it, jaw dropping")
def s23(t0, t1):
    town_set()
    E = eddie_at(t0, t1, "sleepy")
    E.face(t0 + 0.4, eyes="half", mouth="o")
    E.face(t0 + 0.9, eyes="half", mouth="ah")
    E.act(t0 + 0.6, "hands_face", 0.5)
    crowd(t0, t1, "watch", rows=(0, 1, 2, 3))
    cam = Cam()
    cam.push(t0, t1, up(EP, 4.8), 4.8, 3.0, yaw=180, pitch=0, lens=30)
    cam.handheld(0.8)


@S(24, 97, 98, "AAAAH: giant yawn, crash zoom")
def s24(t0, t1):
    town_set()
    E = eddie_at(t0, t1, "yawn")
    yawn(E, t0 - 0.15, 0.4, 1.1)
    cam = Cam()
    cam.push(t0, t1, up(EP, 5.0), 3.4, 2.6, yaw=185, pitch=-6, lens=24)
    cam.crash(t0, 22, 32, 0.1)
    cam.handheld(1.6)
    sfx(t0, "rise", 0.8)


@S(25, 98, 99, "THUD: the mayor faceplants onto the podium")
def s25(t0, t1):
    town_set()
    M = mayor_at(t0, t1, "sleepy")
    mayor_slump(M, t0, 0.15)
    cam = Cam()
    cam.push(t0, t1, (0, -21.0, 4.8), 8.0, 7.0, yaw=-60, pitch=-2, lens=24)
    cam.handheld(1.6)
    sfx(t0 + 0.1, "thud")


@S(26, 99, 106, "The mayor fell asleep on the microphone: close on his face on the mic, snoring")
def s26(t0, t1):
    town_set()
    M = mayor_at(t0, t1, "sleepy")
    mayor_slump(M, t0 - 0.4)
    zzz("zm", (0.8, -21.6, 6.0), t0, t1, yaw=0, s=0.8)
    cam = Cam()
    cam.push(t0, t1, (0, -21.2, 5.0), 5.0, 3.8, yaw=-40, pitch=-14, lens=28, yaw1=-25)
    cam.handheld(0.8)
    sfx(t0 + 0.05, "snore")
    sfx(t0 + 0.9, "snore", 0.8)


@S(27, 106, 112, "The front row saw him snore: front-row faces from the stage")
def s27(t0, t1):
    town_set()
    crowd(t0, t1, "gasp", rows=(0, 1, 2, 3))
    M = mayor_at(t0, t1, "sleepy")
    mayor_slump(M, t0 - 0.4)
    cam = Cam()
    cam.key(t0, (-8, -23.5, 5.2), (-4, -28, 4.4), lens=22, focus=(-4, -28, 4.4), fstop=5)
    cam.key(t1, (2, -23.5, 5.2), (4, -28, 4.4), lens=22, focus=(4, -28, 4.4), fstop=5)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "gasp", 0.6)


@S(28, 112, 116, "And they yawned too: the front row yawns as one")
def s28(t0, t1):
    town_set()
    crowd(t0, t1, "yawn", rows=(0, 1, 2), tm=t0 + 0.15)
    cam = Cam()
    cam.push(t0, t1, (-6.5, -28, 4.6), 7.0, 5.0, yaw=165, pitch=2, lens=24)
    cam.handheld(0.8)


@S(29, 116, 117, "THUD: the front row drops")
def s29(t0, t1):
    town_set()
    crowd(t0, t1, "yawn", rows=(0, 1, 2, 3), tm=t0 - 0.5, falls={0: t0})
    E = eddie_at(t0, t1, "shock")
    cam = Cam()
    cam.push(t0, t1, (-3, -28.5, 2.0), 14.0, 12.0, yaw=135, pitch=24, lens=22)
    cam.handheld(1.6)
    sfx(t0, "thud")


@S(30, 117, 118, "THUD: the second row drops")
def s30(t0, t1):
    town_set()
    crowd(t0, t1, "yawn", rows=(1, 2, 3), tm=t0 - 0.5, falls={1: t0}, lying=(0,))
    E = eddie_at(t0, t1, "shock")
    cam = Cam()
    cam.push(t0, t1, (2, -31.5, 2.0), 14.0, 12.0, yaw=230, pitch=26, lens=22)
    cam.handheld(1.6)
    sfx(t0, "thud")


@S(31, 118, 122, "Then the next row: they yawn and go down")
def s31(t0, t1):
    town_set()
    tf = w(121)
    crowd(t0, t1, "yawn", rows=(2, 3, 4, 5), tm=t0, falls={2: tf, 3: tf + 0.1}, lying=(0, 1))
    E = eddie_at(t0, t1, "shock")
    E.act(t0, "hands_head", 0.9)
    cam = Cam()
    cam.key(t0, (-12, -30, 7), (0, -35, 2.5), lens=22, focus=(0, -35, 2.5), fstop=8)
    cam.key(t1, (-12, -36, 7), (0, -36, 2.5), lens=22, focus=(0, -36, 2.5), fstop=8)
    cam.handheld(1.0)
    sfx(tf, "thud")


@S(32, 122, 126, "Then the whole street: aerial, the last rows go down in a wave")
def s32(t0, t1):
    town_set()
    tf = w(124)
    crowd(t0, t1, "yawn", rows=(4, 5), tm=t0, falls={4: tf, 5: tf + 0.15}, lying=(0, 1, 2, 3))
    E = eddie_at(t0, t1, "shock")
    cam = Cam()
    cam.key(t0, (14, -50, 20), (0, -36, 0), lens=22, focus=(0, -36, 0), fstop=11)
    cam.key(t1, (6, -54, 26), (0, -35, 0), lens=22, focus=(0, -35, 0), fstop=11)
    cam.handheld(0.8)
    sfx(tf, "thud")
    sfx(tf + 0.15, "thud", 0.7)


@S(33, 126, 129, "A dog yawned: the dog tips over, Zzz")
def s33(t0, t1):
    town_set(doors_open=False)
    d = W.dog("dog", DOGP)
    d.rotation_euler[2] = math.radians(150)
    tf = t0 + 0.45
    d.keyframe_insert("rotation_euler", index=1, frame=F(tf))
    d.rotation_euler[1] = math.radians(92)
    d.keyframe_insert("rotation_euler", index=1, frame=F(tf + 0.22))
    zzz("zd", up(DOGP, 2.5), tf + 0.2, t1, yaw=30, s=0.6, n=2)
    cam = Cam()
    cam.push(t0, t1, up(DOGP, 1.8), 7.0, 5.5, yaw=-150, pitch=10, lens=26)
    cam.handheld(1.0)
    sfx(tf + 0.15, "thud", 0.6)


@S(34, 129, 133, "A pigeon yawned: on the roof edge, swaying")
def s34(t0, t1):
    town_set()
    pp = (-22, -45.6, 8.5)
    pg = W.pigeon("pigeon", pp)
    pg.rotation_euler[2] = math.radians(160)
    t = t0
    while t < t1:
        pg.rotation_euler[1] = math.radians(14); pg.keyframe_insert("rotation_euler", index=1, frame=F(t))
        pg.rotation_euler[1] = math.radians(-14); pg.keyframe_insert("rotation_euler", index=1, frame=F(t + 0.25)); t += 0.5
    cam = Cam()
    cam.push(t0, t1, pp, 5.0, 3.6, yaw=-150, pitch=6, lens=28)
    cam.handheld(0.8)


@S(35, 133, 137, "And fell off a roof: the pigeon drops, THUD")
def s35(t0, t1):
    town_set()
    pp = (-22, -45.6, 8.5)
    pg = W.pigeon("pigeon", pp)
    pg.rotation_euler[2] = math.radians(160)
    tf = t0 + 0.15
    pg.keyframe_insert("location", frame=F(tf))
    pg.keyframe_insert("rotation_euler", frame=F(tf))
    pg.location = (-22, -44.0, 0.5)
    pg.rotation_euler = (math.radians(160), 0, math.radians(200))
    pg.keyframe_insert("location", frame=F(tf + 0.5))
    pg.keyframe_insert("rotation_euler", frame=F(tf + 0.5))
    set_interp(pg, "location", F(tf), "QUAD", "EASE_IN")
    zzz("zp", (-22, -43.5, 1.2), tf + 0.6, t1, yaw=-150, s=0.5, n=2)
    cam = Cam()
    cam.key(t0, (-15, -38, 8), (-22, -45.6, 8.0), lens=24, focus=(-22, -45.6, 8), fstop=6)
    cam.key(tf + 0.55, (-16, -38, 4), (-22, -44.5, 1.0), lens=24, focus=(-22, -44.5, 1.0), fstop=6)
    cam.key(t1, (-16.5, -38.5, 3.5), (-22, -44.2, 0.8), lens=24, focus=(-22, -44.2, 0.8), fstop=6)
    cam.handheld(1.0)
    sfx(tf, "whoosh", 0.6)
    sfx(tf + 0.5, "splat", 0.7)


# ================================================================== LEO
@S(36, 137, 142, "My best friend Leo shouted: Leo grabs his own face, sleepers all around")
def s36(t0, t1):
    town_set()
    crowd(t0, t1, "sleep", lying=(0, 1, 2, 3, 4, 5))
    E = eddie_at(t0, t1, "worried")
    L = leo_at(t0, t1, "terror", rot=210)
    L.act(t0 + 0.1, "hands_head", 1.0, expr="terror")
    cam = Cam()
    cam.push(t0, t1, (2.6, -34, 4.6), 9.0, 7.0, yaw=190, pitch=8, lens=24)
    cam.handheld(1.0)


@S(37, 142, 146, "Don't look at anyone!: Leo shouting with his eyes covered")
def s37(t0, t1):
    town_set()
    L = leo_at(t0, t1, "shout", rot=200)
    L.act(t0, "hands_face", 1.0)
    L.face(t0, eyes="closed", mouth="talk_wide")
    lips(L, t0, t1, "shout")
    cam = Cam()
    cam.push(t0, t1, up(LP, 4.7), 4.6, 3.4, yaw=200, pitch=2, lens=28)
    cam.crash(t0, 22, 28, 0.08)
    cam.handheld(1.3)


@S(38, 146, 149, "Then he looked at: Leo peeks between his fingers, toward Eddie")
def s38(t0, t1):
    town_set()
    L = leo_at(t0, t1, "scared", rot=200)
    L.pose(t0, armL=(140, -25), armR=(140, -25))
    L.pose(t0 + 0.4, armL=(110, -10), armR=(110, -10))
    L.face(t0 + 0.3, eyes="side_r", mouth="frown")
    look_at(L, t0 + 0.4, eye_pos := up(EP, 4.6))
    cam = Cam()
    cam.push(t0, t1, up(LP, 4.7), 4.4, 3.6, yaw=215, pitch=0, lens=28)
    cam.handheld(1.0)


@S(39, 149, 151, "Me: Eddie yawns right in his face (over Leo's shoulder)")
def s39(t0, t1):
    town_set()
    E = eddie_at(t0, t1, "sleepy", rot=facing(EP, LP))
    yawn(E, t0, 0.35)
    L = leo_at(t0, t1, "gasp", rot=facing(LP, EP))
    cam = Cam()
    cam.key(t0, (LP[0] + 1.6, LP[1] - 1.8, 5.6), up(EP, 4.7), lens=28, focus=up(EP, 4.7), fstop=3)
    cam.key(t1, (LP[0] + 1.3, LP[1] - 1.4, 5.5), up(EP, 4.8), lens=28, focus=up(EP, 4.8), fstop=3)
    cam.handheld(1.0)
    sfx(t0, "rise", 0.5)


@S(40, 151, 152, "THUD: Leo goes down flat")
def s40(t0, t1):
    town_set()
    L = leo_at(t0, t1, "sleepy", rot=facing(LP, EP))
    fall_char(L, t0, 0.2)
    cam = Cam()
    cam.push(t0, t1, up(LP, 1.5), 10.0, 9.0, yaw=100, pitch=30, lens=24)
    cam.handheld(1.6)
    sfx(t0 + 0.12, "thud")


# ================================================================== ALONE
@S(41, 152, 159, "A minute later, I was the only: top-down rising, the whole street asleep")
def s41(t0, t1):
    town_set()
    crowd(t0, t1, "sleep", lying=(0, 1, 2, 3, 4, 5))
    E = eddie_at(t0, t1, "worried")
    L = leo_at(t0, t1, "sleepy", rot=facing(LP, EP))
    lie_char(L, t0)
    M = mayor_at(t0, t1, "sleepy")
    mayor_slump(M, t0 - 0.5)
    cop(t0, t1)
    cam = Cam()
    cam.key(t0, (EP[0], EP[1] + 0.5, 14), up(EP, 0), lens=24, focus=EP, fstop=11, roll=0)
    cam.key(t1, (EP[0], EP[1] + 2.0, 42), up(EP, 0), lens=24, focus=EP, fstop=11)
    cam.handheld(0.5)
    sfx(t0, "crickets", 0.6, dur=1.6)
    sfx(t0 + 0.3, "snore", 0.4)


@S(42, 159, 165, "Person awake in the whole town: Eddie looks around")
def s42(t0, t1):
    town_set()
    crowd(t0, t1, "sleep", lying=(0, 1, 2, 3, 4, 5))
    E = eddie_at(t0, t1, "worried")
    E.look(t0 + 0.1, 45, 0)
    E.look(t0 + 0.6, -45, 0)
    E.look(t0 + 1.1, 0, 0)
    cam = Cam()
    cam.orbit(t0, t1, up(EP, 4.6), 5.0, 165, 195, pitch=4, lens=28)
    cam.handheld(0.8)


@S(43, 165, 171, "At least, I thought I was: Eddie side-eyes over his shoulder, the bank behind")
def s43(t0, t1):
    town_set()
    crowd(t0, t1, "sleep", lying=(2, 3, 4, 5), rows=(2, 3, 4, 5))
    E = eddie_at(t0, t1, "side_r", rot=200)
    E.face(t0, eyes="side_r", mouth="frown")
    E.look(t0 + 0.3, 40, 0)
    cam = Cam()
    cam.push(t0, t1, up(EP, 4.6), 6.0, 4.6, yaw=150, pitch=2, lens=26)
    cam.handheld(0.7)
    sfx(t0 + 0.4, "crickets", 0.5, dur=1.0)


# ================================================================== ROBBER
@S(44, 171, 176, "Then the bank doors opened: the doors swing open")
def s44(t0, t1):
    doors = town_set()
    td = w(174)
    open_doors(doors, td)
    cop(t0, t1)
    cam = Cam()
    cam.push(t0, t1, (0, -60, 5.5), 18.0, 13.0, yaw=180, pitch=8, lens=24)
    cam.handheld(0.7)
    sfx(td, "door")


@S(45, 176, 182, "A robber walked out: striped shirt, sneaking down the steps")
def s45(t0, t1):
    town_set(doors_open=True)
    R = robber(t0, t1, "smug", loc=RB0)
    R.walk(t0, t1, RB0, (0.4, -54.5, 0.0), rate=2.2)
    cop(t0, t1)
    cam = Cam()
    cam.key(t0, (5, -47, 2.2), (0, -57, 4.8), lens=24, focus=(0, -57, 4.5), fstop=4)
    cam.key(t1, (4, -46, 2.6), (0.4, -55, 5.0), lens=24, focus=(0.4, -55, 4.8), fstop=4)
    cam.handheld(0.9)
    sfx(t0, "footsteps", 0.6, dur=1.2)


@S(46, 182, 186, "Giant bag of money: insert on the bag")
def s46(t0, t1):
    town_set(doors_open=True)
    R = robber(t0, t1, "grin", loc=(0.4, -54.5, 0.0))
    R.pose(t0, armR=(20, 20))
    R.pose(t1, armR=(40, 25))
    cam = Cam()
    cam.key(t0, (-1.5, -50.5, 2.6), (-1.0, -54.6, 2.0), lens=26, focus=(-1.0, -54.6, 2.0), fstop=3)
    cam.key(t1, (-1.8, -51.5, 3.6), (-0.6, -54.6, 3.6), lens=26, focus=(-0.6, -54.6, 3.6), fstop=3)
    cam.handheld(0.9)
    sfx(t0 + 0.1, "coin", 0.8)
    sfx(t0 + 0.3, "cashier", 0.5)


@S(47, 186, 190, "Nobody could stop him: tracking him past the sleepers")
def s47(t0, t1):
    town_set(doors_open=True)
    crowd(t0, t1, "sleep", lying=(3, 4, 5), rows=(3, 4, 5))
    R = robber(t0, t1, "smug", loc=(0.4, -54.5, 0.0))
    R.walk(t0, t1, (0.4, -54.5, 0.0), (-4.0, -50.0, 0.0), rate=2.4)
    cop(t0, t1)
    cam = Cam()
    cam.track(R, t0, t1, offset=(7.0, 5.0, 2.5), look_up=4.0, lens=24)
    cam.handheld(0.8)


@S(48, 190, 193, "Everyone was asleep!: the cop snoring on the sidewalk")
def s48(t0, t1):
    town_set(doors_open=True)
    cop(t0, t1)
    zzz("zcop", (COP[0], COP[1] + 1, 1.5), t0, t1, yaw=160, s=0.7)
    cam = Cam()
    cam.push(t0, t1, (COP[0], COP[1], 1.0), 6.0, 4.5, yaw=160, pitch=40, lens=26)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "snore")


@S(49, 193, 195, "He laughed: the robber cracks up")
def s49(t0, t1):
    town_set(doors_open=True)
    R = robber(t0, t1, "joy", loc=RB1)
    laugh(R, t0, t1, belly=False, amp=1.2)
    cam = Cam()
    cam.push(t0, t1, up(RB1, 4.6), 6.0, 4.8, yaw=190, pitch=6, lens=26)
    cam.handheld(1.0)
    sfx(t0, "snort", 0.7)


@S(50, 195, 200, "Thanks for the nap, kid!: smug close-up")
def s50(t0, t1):
    town_set(doors_open=True)
    R = robber(t0, t1, "smug", loc=RB1)
    R.act(t0, "point_l", 0.8)
    lips(R, t0, t1)
    cam = Cam()
    cam.push(t0, t1, up(RB1, 4.7), 4.5, 3.4, yaw=175, pitch=0, lens=28)
    cam.handheld(0.8)


@S(51, 200, 204, "Then I noticed something: Eddie's eyes narrow, crash zoom")
def s51(t0, t1):
    town_set()
    E = eddie_at(t0, t1, "sus", rot=0)
    E.face(t0 + 0.4, "determined")
    cam = Cam()
    cam.push(t0, t1, up(EP, 4.7), 4.2, 3.0, yaw=0, pitch=0, lens=28)
    cam.crash(t0 + 0.35, 24, 34, 0.1)
    cam.handheld(0.9)
    sfx(t0 + 0.35, "ding", 0.7)


@S(52, 204, 210, "He was looking right at me: the robber stares straight into the lens")
def s52(t0, t1):
    town_set(doors_open=True)
    R = robber(t0, t1, "smug", loc=RB1)
    look_at(R, t0, up(EP, 4.6))
    R.face(t0 + 0.5, eyes="wide", mouth="smirk")
    cam = Cam()
    cam.push(t0, t1, up(RB1, 4.7), 8.0, 3.2, yaw=185, pitch=0, lens=30)
    cam.handheld(0.6)


@S(53, 210, 219, "So I took the biggest yawn of my life: Eddie winds up, low angle")
def s53(t0, t1):
    town_set()
    E = eddie_at(t0, t1, "determined", rot=0)
    E.act(t0 + 0.1, "brace", 0.9)
    E.pose(t1 - 0.4, torso=(0, -14, 0), head=(0, -10, 0), armL=(60, 40), armR=(60, 40))
    E.face(t1 - 0.5, eyes="closed", mouth="o")
    cam = Cam()
    cam.push(t0, t1, up(EP, 4.0), 6.5, 4.4, yaw=-10, pitch=-14, lens=24)
    cam.handheld(0.9)
    sfx(t1 - 0.6, "rise")


@S(54, 219, 220, "AAAAAAH: the biggest yawn ever, wind blast")
def s54(t0, t1):
    town_set()
    E = eddie_at(t0, t1, "yawn", rot=0)
    yawn(E, t0 - 0.2, 0.35, 1.15)
    cam = Cam()
    cam.push(t0, t1, up(EP, 5.0), 3.2, 2.4, yaw=0, pitch=-4, lens=22)
    cam.crash(t0, 20, 32, 0.1)
    cam.handheld(2.0)
    sfx(t0, "wind", 0.8, dur=0.7)


@S(55, 220, 221, "THUD: the robber drops onto his bag")
def s55(t0, t1):
    town_set(doors_open=True)
    R = robber(t0, t1, "sleepy", loc=RB1, carry=False)
    b = bag("bag_floor", loc=(RB1[0], RB1[1] - 2.6, 1.0), s=0.9)
    fall_char(R, t0, 0.2)
    cam = Cam()
    cam.push(t0, t1, (RB1[0], RB1[1] - 2.0, 1.0), 9.0, 7.5, yaw=-120, pitch=28, lens=22)
    cam.handheld(1.6)
    sfx(t0 + 0.12, "thud")
    sfx(t0 + 0.2, "coin", 0.6)


@S(56, 221, 228, "He fell asleep on his money bag: snoring, Zzz")
def s56(t0, t1):
    town_set(doors_open=True)
    R = robber(t0, t1, "sleepy", loc=RB1, carry=False)
    b = bag("bag_floor", loc=(RB1[0], RB1[1] - 2.6, 1.0), s=0.9)
    lie_char(R, t0)
    zzz("zr", (RB1[0] + 0.5, RB1[1] - 3.5, 2.0), t0, t1, yaw=160, s=0.8)
    cam = Cam()
    cam.push(t0, t1, (RB1[0], RB1[1] - 2.5, 1.0), 7.5, 5.5, yaw=150, pitch=35, lens=24)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "snore")
    sfx(t0 + 1.0, "snore", 0.8)


# ================================================================== PAYOFF
@S(57, 228, 233, "Everybody woke up and cheered: confetti over the crowd")
def s57(t0, t1):
    town_set()
    crowd(t0, t1, "cheer")
    E = eddie_at(t0, t1, "joy", rot=0)
    E.act(t0 + 0.1, "cheer")
    confetti("cf", (0, -34, 12), (12, 8, 4), t0 + 0.1, dur=1.4, n=90)
    cam = Cam()
    cam.key(t0, (6, -46, 5), up(EP, 4.0), lens=22, focus=up(EP, 4.0), fstop=6)
    cam.key(t1, (4, -44, 7), up(EP, 4.5), lens=22, focus=up(EP, 4.5), fstop=6)
    cam.handheld(1.0)
    sfx(t0, "cheer")
    sfx(t0 + 0.1, "confetti")


@S(58, 233, 239, "The mayor gave me a medal: he hangs it on Eddie")
def s58(t0, t1):
    town_set()
    p = (0.0, -26.0, 0.0)
    E = eddie(t0, t1, "grin")
    E.pose(t0, loc=p, rot=0)
    m = medal("medal", E)
    m.scale = (0.01,) * 3
    tm = w(237)
    m.keyframe_insert("scale", frame=F(tm))
    m.scale = (1, 1, 1)
    m.keyframe_insert("scale", frame=F(tm + 0.15))
    M = mayor(t0, t1, "joy")
    mp = (0.0, -29.5, 0.0)
    M.pose(t0, loc=mp, rot=180)
    M.act(tm - 0.3, "reach", 0.9)
    M.act(tm + 0.3, "idle")
    E.act(tm + 0.2, "cheer", 0.7, expr="joy")
    cam = Cam()
    cam.push(t0, t1, (0, -27.7, 4.4), 11.0, 9.0, yaw=-90, pitch=8, lens=24)
    cam.handheld(0.8)
    sfx(tm, "sparkle")


@S(59, 239, 242, "Then he yawned: the mayor, close, a huge yawn")
def s59(t0, t1):
    town_set()
    M = mayor(t0, t1, "sleepy")
    mp = (0.0, -29.5, 0.0)
    M.pose(t0, loc=mp, rot=180)
    yawn(M, w(241) - 0.25, 0.5)
    cam = Cam()
    cam.push(t0, t1, up(mp, 4.8), 4.6, 3.2, yaw=180, pitch=0, lens=28)
    cam.handheld(0.9)


@S(60, 242, 244, "Uh oh: Eddie's eyes go heavy")
def s60(t0, t1):
    town_set()
    p = (0.0, -26.0, 0.0)
    E = eddie(t0, t1, "shock")
    E.pose(t0, loc=p, rot=0)
    medal("medal", E)
    E.face(t0 + 0.3, eyes="half", mouth="frown")
    cam = Cam()
    cam.push(t0, t1, up(p, 4.7), 4.0, 3.0, yaw=0, pitch=0, lens=28)
    cam.crash(t0, 24, 32, 0.08)
    cam.handheld(1.0)


@S(61, 244, None, "THUD: Eddie goes down flat, medal and all")
def s61(t0, t1):
    town_set()
    p = (0.0, -26.0, 0.0)
    E = eddie(t0, t1, "sleepy")
    E.pose(t0, loc=p, rot=0)
    medal("medal", E)
    fall_char(E, t0 + 0.02, 0.2)
    zzz("ze", (0.6, -24.5, 1.6), t0 + 0.3, t1 + 0.5, yaw=0, s=0.7, n=2)
    cam = Cam()
    cam.push(t0, t1, (0, -23.8, 0.8), 8.0, 6.5, yaw=-20, pitch=48, lens=24)
    cam.handheld(1.6)
    sfx(t0 + 0.12, "thud")
