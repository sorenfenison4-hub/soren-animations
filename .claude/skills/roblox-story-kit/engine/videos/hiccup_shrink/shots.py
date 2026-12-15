"""hiccup_shrink: "In this town, every time you hiccup, you shrink to half your size." Shots keyed to script words."""
from shotkit import *
from rbx import story
from rbx.story import *
import math, os, random
from rbx.sets import wood, planks
from rbx.story import _live
from rbx import locs

V = Video(__file__)
story.bind(V)
TEX = os.path.join(rbx.ASSETS, "tex")
HT = 5.25                      # root -> top of head at scale 1

# ------------------------------------------------------------------ layout (W.classroom_day: board wall y=14, desks rows y=7/1.5/-4)
EP = (0.0, 11.2, 0.0)          # Eddie on the photo spot, faces -Y (rot 0) toward the photographer
PH = (0.0, 3.4, 0.0)           # photographer, faces +Y (rot 180)
CATP = (-3.2, 10.4, 0.0)       # school cat, sitting beside the photo spot
LP = (4.8, 10.0, 0.0)          # Leo watching
RUN1 = (1.6, 8.7, 0.0)         # where tiny Eddie runs to (mouse size, pencil size)
DE = (2.5, 6.3, 0.0)           # dead end under the desk (2.5, 7): a backpack on the floor
CF = (2.5, 9.0, 0.0)           # the cat waiting at the desk edge; Eddie grows back here
SKIP = ((2.5, 7.0), (-2.5, 7.0))
S_CHAIR, S_BP, S_CAT, S_MOUSE, S_PEN = 0.5, 0.32, 0.2, 0.08, 0.035


def tip(p, s):
    return up(p, FH * s)


# ------------------------------------------------------------------ props
def hic_text(name, loc, t, size=1.0, facing="-Y", hold=0.45, parent=None):
    M = img_mat("hic_txt", os.path.join(TEX, "hic.png"), 0.5, emit=1.0, alpha=True)
    ob = card(name, 2.0 * size, 1.0 * size, loc, M, facing, parent=parent)
    ob.scale = (0.01,) * 3
    ob.keyframe_insert("scale", frame=F(t - 0.04))
    ob.scale = (1.25,) * 3
    ob.keyframe_insert("scale", frame=F(t + 0.08))
    ob.scale = (1.0,) * 3
    ob.keyframe_insert("scale", frame=F(t + 0.16))
    ob.keyframe_insert("scale", frame=F(t + hold))
    ob.scale = (0.01,) * 3
    ob.keyframe_insert("scale", frame=F(t + hold + 0.12))
    return ob


def hic(ch, t, s_from, s_to, txt=True, face_after="shock", sound=True, tsize=None, tfacing="-Y", toff=(0.9, -0.3)):
    """The hiccup: body jolts, then the whole character pops down to s_to (overshoot + settle)."""
    r = ch.root
    r.scale = (s_from,) * 3
    r.keyframe_insert("scale", frame=F(t - 0.02))
    ch.pose(t - 0.02, torso=(0, 0, 0), head=(0, 0, 0))
    ch.face(t, eyes="wide", mouth="o")
    ch.pose(t + 0.07, torso=(0, -14, 0), head=(0, -14, 0), armL=(40, 40), armR=(40, 40))
    r.scale = (s_to * 0.78,) * 3
    r.keyframe_insert("scale", frame=F(t + 0.1))
    r.scale = (s_to * 1.08,) * 3
    r.keyframe_insert("scale", frame=F(t + 0.18))
    r.scale = (s_to,) * 3
    r.keyframe_insert("scale", frame=F(t + 0.26))
    ch.pose(t + 0.26, torso=(0, 0, 0), head=(0, 0, 0))
    ch.face(t + 0.22, face_after)
    p = Vector(r.location)
    W2.poof(f"{ch.name}_hp{int(t * 100)}", tuple(p + Vector((0, 0, 2.6 * s_from))), t + 0.04, s=0.5 * s_from, n=5)
    if txt:
        ts = tsize or 1.6 * s_from
        hic_text(f"{ch.name}_ht{int(t * 100)}", tuple(p + Vector((toff[0] * ts * 1.2, toff[1] * ts, HT * s_from + 0.75 * ts))), t, ts,
                 tfacing)
    if sound:
        sfx(t, "pop", 1.0)
        sfx(t + 0.08, "boing", 0.5)
    return ch


def grow(ch, t, s_from, s_to):
    r = ch.root
    r.scale = (s_from,) * 3
    r.keyframe_insert("scale", frame=F(t - 0.02))
    r.scale = (s_to * 1.18,) * 3
    r.keyframe_insert("scale", frame=F(t + 0.1))
    r.scale = (s_to,) * 3
    r.keyframe_insert("scale", frame=F(t + 0.2))
    sfx(t, "pop", 1.0)


def soda_can(name, loc=(0, 0, 0), parent=None, s=1.0, dusty=False):
    root = empty(name, loc, parent=parent)
    root.scale = (s,) * 3
    Mc = mat("can_blue" + ("_d" if dusty else ""), hexc("#7f9fb5" if dusty else "#2a8fe0"), 0.6 if dusty else 0.25,
             metal=0.2 if dusty else 0.6)
    cyl(name + "_b", 0.32, 0.9, (0, 0, 0), Mc, 20, parent=root)
    Mt = mat("can_top", hexc("#c9ced6"), 0.2, metal=1.0)
    cyl(name + "_t", 0.3, 0.06, (0, 0, 0.47), Mt, 20, parent=root)
    card(name + "_l", 0.5, 0.42, (0, -0.33, 0.02), img_mat("soda_label", os.path.join(TEX, "soda_label.png"), 0.4), "-Y",
         parent=root)
    return root


def tripod_camera(loc=(0, 4.9, 0)):
    x, y, _ = loc
    Mk = mat("cam_black", hexc("#1b1c20"), 0.35, metal=0.3)
    root = empty("tripod", (x, y, 0))
    for k in range(3):
        a = math.radians(90 + k * 120)
        cyl(f"tri_leg{k}", 0.06, 4.6, (math.cos(a) * 0.55, math.sin(a) * 0.55, 2.2), Mk, 8, parent=root,
            rot=(math.degrees(math.sin(a) * 0.24), -math.degrees(math.cos(a) * 0.24), 0))
    body = box("cam_body", (1.3, 0.9, 0.9), (0, 0, 4.75), Mk, 0.1, parent=root)
    cyl("cam_lens", 0.32, 0.7, (0, 0.75, 4.75), Mk, 20, parent=root, rot=(90, 0, 0))
    cyl("cam_glass", 0.24, 0.04, (0, 1.11, 4.75), mat("cam_glass", hexc("#3a5a90"), 0.05, metal=0.5), 20, parent=root,
        rot=(90, 0, 0))
    box("cam_flash", (0.6, 0.3, 0.3), (0, 0.1, 5.4), mat("flash_w", hexc("#f4f4f4"), 0.3, emit=(1, 1, 1), estr=0.5), 0.04,
        parent=root)
    return root


def flash(t, loc=(0, 5.2, 5.4)):
    lt = light(f"flash{int(t * 100)}", "POINT", loc, 0, (1, 1, 1), 1.0)
    lt.data.keyframe_insert("energy", frame=F(t - 0.03))
    lt.data.energy = 60000
    lt.data.keyframe_insert("energy", frame=F(t + 0.02))
    lt.data.energy = 0
    lt.data.keyframe_insert("energy", frame=F(t + 0.35))
    sfx(t, "click", 1.0)


def photo_room(t0, t1, kids=5, cat=True, eddie_s=None, leo=True, photog=True, tripod=True):
    """Classroom on picture day: backdrop on the board wall, banner, tripod, seated kids watching."""
    R, ks = class_scene(t0, t1, kids=kids, board="chalk_joke.png", skip=SKIP)
    for k in ks:
        k.pose(t0, head=(0, -4, 0))
        k.face(t0, "smile")
    card("backdrop", 9.5, 9.0, (0, 13.85, 4.9), img_mat("backdrop", os.path.join(TEX, "backdrop.png"), 0.8), "-Y")
    card("pd_banner", 10.0, 2.5, (0, 13.85, 10.9), img_mat("picture_day", os.path.join(TEX, "picture_day.png"), 0.5), "-Y")
    if tripod:
        tripod_camera()
    out = dict(R=R, kids=ks)
    if photog:
        P = chars.Char("Photog", skin="#d9a47c", shirt="#2b2b33", pants="#3a3a44", hair="cap", hair_color="#c8261e",
                       face="mustache", sleeves="long")
        P.pose(t0, loc=PH, rot=180, armL=(80, -20), armR=(80, -20))
        _live(P, t0, t1, "happy")
        out["P"] = P
    if eddie_s is not None:
        E = eddie(t0, t1, "grin")
        E.pose(t0, loc=EP, rot=0)
        E.root.scale = (eddie_s,) * 3
        out["E"] = E
    if cat:
        out["cat"] = school_cat("cat", CATP, rot=facing(CATP, EP))
    if leo:
        L = story.leo(t0, t1, "gasp")
        L.pose(t0, loc=LP, rot=facing(LP, EP))
        out["L"] = L
    return out


def school_cat(name, loc, rot=0, scale=0.62):
    root = W2.cat(name, loc, rot=rot, scale=scale, color="#8a8f9a")
    head = D.objects[name + "_headpiv"]
    Mm = mat("cat_maw", hexc("#3a0a12"), 0.6)
    maw = card(name + "_maw", 0.4, 0.28, (0, -0.47, 0.06), Mm, "-Y", parent=head)
    card(name + "_tongue", 0.3, 0.16, (0, -0.475, -0.02), mat("cat_tongue", hexc("#f07090"), 0.5), "-Y", parent=maw)
    for sx in (-1, 1):
        cyl(f"{name}_fang{sx}", 0.05, 0.14, (sx * 0.12, -0.48, 0.16), mat("fang", hexc("#ffffff"), 0.3), 6, parent=head,
            rot=(180, 0, 0), r2=0.0)
    maw.scale = (0.01, 0.01, 0.01)
    return root


def cat_mouth(name, t, open_=True, dur=0.12):
    maw = D.objects[name + "_maw"]
    maw.keyframe_insert("scale", frame=F(t))
    maw.scale = (1.0, 1.0, 1.0) if open_ else (0.01, 0.01, 0.01)
    maw.keyframe_insert("scale", frame=F(t + dur))
    for sx in (-1, 1):
        fg = D.objects[f"{name}_fang{sx}"]
        fg.keyframe_insert("location", frame=F(t))
        fg.location[2] = 0.16 if open_ else 0.09
        fg.keyframe_insert("location", frame=F(t + dur))


def cat_head(name, t, pitch=0.0, yaw=0.0):
    h = D.objects[name + "_headpiv"]
    h.rotation_euler[0] = math.radians(pitch)
    h.rotation_euler[2] = math.radians(yaw)
    h.keyframe_insert("rotation_euler", frame=F(t))


def backpack_floor(name="bp_floor", loc=(2.5, 5.7, 0.85), color="#d9453a"):
    return backpack(name, loc, color)


def town_set():
    town_scene()
    W.sun(4.0, rot=(50, 0, 25))


def vending(loc=(-5.0, -36.0, 0)):
    x, y, _ = loc
    box("vm_body", (3.2, 2.4, 6.4), (x, y, 3.2), mat("vm_red", hexc("#2a6fd0"), 0.35), 0.12)
    card("vm_front", 2.6, 2.6, (x, y - 1.22, 4.4), img_mat("soda_label", os.path.join(TEX, "soda_label.png"), 0.4, emit=0.6), "-Y")
    card("vm_sign", 2.8, 2.2, (x, y - 1.32, 2.0), img_mat("no_soda", os.path.join(TEX, "no_soda.png"), 0.5), "-Y")
    Mch = mat("chain", hexc("#9aa0a8"), 0.3, metal=1.0)
    for k, a in enumerate((35, -35)):
        box(f"vm_chain{k}", (4.4, 0.18, 0.22), (x, y - 1.4, 3.6), Mch, 0.06, rot=(0, a, 0))
    box("vm_lock", (0.55, 0.3, 0.6), (x, y - 1.55, 3.6), mat("lock_gold", hexc("#e2b23a"), 0.3, metal=0.7), 0.06)


def living_set():
    world((0.85, 0.9, 1.0), 0.45)
    L = locs.living_room()
    # dollhouse on the coffee table (table top z=2.18, centre (0, 0.5))
    x, y, z = 1.1, 0.7, 2.18
    box("dh_body", (2.8, 1.7, 1.8), (x, y, z + 0.9), mat("dh_pink", hexc("#f59bb5"), 0.6), 0.05)
    poly_extrude("dh_roof", [(-1.6, 0), (1.6, 0), (0, 1.0)], 1.9, (x, y + 0.95, z + 1.8), mat("dh_roofc", hexc("#a33b2f"), 0.6),
                 rot=(90, 0, 0))
    box("dh_door", (0.55, 0.05, 0.85), (x, y - 0.86, z + 0.43), mat("dh_dark", hexc("#5a3a22"), 0.6), 0.02)
    for sx in (-1, 1):
        box(f"dh_win{sx}", (0.5, 0.05, 0.45), (x + sx * 0.85, y - 0.86, z + 1.15), mat("dh_win", hexc("#fff2b0"), 0.3,
            emit=hexc("#fff2b0"), estr=1.0), 0.02)
    # wedding photo standing on the table
    fr = empty("wed_root", (-1.6, 0.7, z), rot=(0, 0, 12))
    box("wed_frame", (1.35, 0.12, 1.65), (0, 0.04, 0.85), mat("gold_frame", hexc("#c9a040"), 0.3, metal=0.6), 0.03, parent=fr,
        rot=(-8, 0, 0))
    card("wed_pic", 1.1, 1.38, (0, -0.04, 0.86), img_mat("wedding", os.path.join(TEX, "wedding.png"), 0.5), "-Y", parent=fr)
    return (x, y - 1.05, z)


def grandpa(t0, t1, expr="joy", s=0.17, loc=(0, 0, 0)):
    G = chars.Char("Grandpa", skin="#f2dcc8", shirt="#2b2d36", pants="#2b2d36", hair="bald", face="mustache", sleeves="long",
                   extras=("glasses", "beard"), vneck="#f4f4f4", scale=s)
    G.pose(t0, loc=loc, rot=0)
    return _live(G, t0, t1, expr)


def garage_set():
    world((0.8, 0.82, 0.9), 0.35)
    c = collection("GARAGE")
    box("gr_floor", (24, 24, 0.4), (0, 4, -0.2), mat("concrete", hexc("#9a9a96"), 0.9), 0, coll=c)
    Mw = mat("gr_wall", hexc("#c9b89a"), 0.85)
    box("gr_back", (24, 0.5, 12), (0, 8.5, 6), Mw, 0, coll=c)
    for sx in (-1, 1):
        box(f"gr_side{sx}", (0.5, 24, 12), (sx * 10, 4, 6), Mw, 0, coll=c)
    Ms = wood("gr_shelf", "#8a6a44", "#a8845a", 2.0)
    for k, z in enumerate((2.5, 5.0, 7.5)):
        box(f"gr_sh{k}", (9, 1.6, 0.2), (-4.5, 7.6, z), Ms, 0.02, coll=c)
        for j in range(3):
            box(f"gr_bx{k}{j}", (1.6, 1.2, 1.3), (-7.5 + j * 2.6, 7.6, z + 0.75), mat("cardboard", hexc("#c49a5e"), 0.8), 0.05,
                coll=c, rot=(0, 0, (k * 7 + j * 11) % 14 - 7))
    box("gr_bench", (7, 2.2, 3.2), (5.5, 7.2, 1.6), wood("gr_bench", "#6e4229", "#a06a45", 2.0), 0.05, coll=c)
    box("gr_tire", (1.8, 1.8, 0.7), (7.5, 4.5, 0.35), mat("tire", hexc("#1a1a1a"), 0.7), 0.3, coll=c)
    box("gr_bike", (0.2, 3.5, 2.0), (-8.5, 3.0, 1.0), mat("bike_red", hexc("#d9453a"), 0.4), 0.08, coll=c)
    light("gr_bulb", "POINT", (0, 3, 10.5), 2500, (1.0, 0.85, 0.6), 1.0, coll=c)
    light("gr_door", "AREA", (0, -8, 7), 6000, (0.9, 0.95, 1.0), 12, coll=c, target=(0, 4, 2))
    return c


def cam_at(t0, t1, target, d0, d1, yaw=0, pitch=6, lens=28, yaw1=None, pitch1=None, hh=1.0, fstop=2.8):
    cam = Cam()
    cam.push(t0, t1, target, d0, d1, yaw=yaw, pitch=pitch, lens=lens, yaw1=yaw1, pitch1=pitch1, fstop=fstop)
    cam.handheld(hh)
    return cam


# ================================================================== HOOK
@S(1, 0, 8, "HOOK: Eddie on picture day mid-hiccup, HIC, crash in")
def s01(t0, t1):
    o = photo_room(t0, t1, eddie_s=1.0, leo=False, tripod=False)
    E = o["E"]
    E.face(t0, eyes="wide", mouth="o")
    E.pose(t0, torso=(0, -12, 0), head=(0, -12, 0), armL=(40, 40), armR=(40, 40))
    E.pose(t0 + 0.25, torso=(0, 0, 0), head=(0, 0, 0), armL=(10, 8), armR=(10, 8))
    hic_text("h0", up(EP, 6.3), 0.02, 1.8)
    hic(E, w(6), 1.0, 0.5, tsize=1.6)
    cam = Cam()
    cam.push(t0, t1, up(EP, 3.6), 7.5, 6.2, yaw=-12, pitch=4, lens=26, yaw1=4)
    cam.crash(t0, 18, 26, 0.14)
    cam.handheld(1.4)
    sfx(0.0, "whoosh")
    sfx(0.03, "pop", 0.9)


@S(2, 8, 13, "you shrink to half your size: low angle, half-size Eddie stares at his hands")
def s02(t0, t1):
    o = photo_room(t0, t1, eddie_s=0.5, leo=False, kids=3, tripod=False)
    E = o["E"]
    E.face(t0, "shock")
    E.act(t0 + 0.1, "hands_face", 0.7)
    E.pose(t0 + 0.1, head=(0, 22, 0))
    E.face(t0 + 0.5, eyes="down", mouth="grimace")
    tgt = tip(EP, 0.5)
    cam_at(t0, t1, tgt, 3.0, 2.3, yaw=20, pitch=-8, lens=24, yaw1=8, hh=1.2)


@S(3, 13, 22, "I just got the hiccups on picture day: wide, banner, photographer, class")
def s03(t0, t1):
    o = photo_room(t0, t1, eddie_s=0.5, kids=6)
    E = o["E"]
    E.face(t0, "worried")
    o["L"].face(t0, "gasp")
    for k in o["kids"]:
        k.face(t0 + 0.2, "gasp")
    cam = Cam()
    cam.key(t0, (5.0, 4.6, 7.0), up(EP, 3.0), lens=20, focus=EP, fstop=6)
    cam.key(t1, (3.8, 6.0, 5.6), up(EP, 2.2), lens=22, focus=EP, fstop=6)
    cam.handheld(0.8)


@S(4, 22, 25, "Hic! Hic! Hic! three pops in one shot")
def s04(t0, t1):
    o = photo_room(t0, t1, eddie_s=0.5, kids=2, leo=False, tripod=False)
    E = o["E"]
    a, b, c = w(22), w(23), w(24)
    hic(E, a, 0.5, 0.36)
    hic(E, b, 0.36, 0.26)
    hic(E, c, 0.26, 0.2)
    cam = Cam()
    cam.push(t0, t1, tip(EP, 0.3), 4.6, 2.4, yaw=-8, pitch=10, lens=26, pitch1=6)
    cam.crash(b, 26, 30, 0.08)
    cam.crash(c, 30, 34, 0.08)
    cam.handheld(1.3)


@S(5, 25, 31, "Now I'm smaller than a cat: the cat leans over tiny Eddie")
def s05(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_CAT, kids=2, leo=False)
    E, cat = o["E"], o["cat"]
    E.face(t0, "terror")
    look_at(E, t0, up(CATP, 1.0))
    cat.location = (-0.9, 10.8, 0)
    cat.rotation_euler[2] = math.radians(facing((-0.9, 10.8), EP))
    cat_head("cat", t0, 0, 0)
    cat_head("cat", t0 + 0.5, -22, 8)
    sfx(t0 + 0.3, "meow", 0.6)
    tgt = (-0.45, 11.0, 0.8)
    cam_at(t0, t1, tgt, 3.8, 3.0, yaw=10, pitch=2, lens=22, yaw1=28, hh=1.1)


# ================================================================== RULE + SOCIETY
@S(6, 31, 35, "Hiccups are dangerous here: a kid on the street hiccups and shrinks, his mom gasps")
def s06(t0, t1):
    town_set()
    p = (0.0, -32.0, 0.0)
    K = townie(3, t0, t1, "neutral")
    K.pose(t0, loc=p, rot=-15)
    M = townie(8, t0, t1, "smile")
    mp = (2.8, -31.0, 0.0)
    M.pose(t0, loc=mp, rot=facing(mp, p))
    hic(K, t0 + 0.35, 1.0, 0.45, tsize=1.5)
    M.face(t0 + 0.55, "gasp")
    M.act(t0 + 0.55, "hands_face")
    cam_at(t0, t1, up(p, 3.0), 10.0, 8.0, yaw=-25, pitch=8, lens=26, yaw1=-15)


@S(7, 35, 40, "That's why soda is banned: chained vending machine, NO SODA")
def s07(t0, t1):
    town_set()
    vending()
    C = chars.kid(77, shirt="#2a4fa0", pants="#1e2a4a", hair="cap", hair_color="#1e2a4a")
    cp = (-1.6, -38.0, 0.0)
    C.pose(t0, loc=cp, rot=-30)
    _live(C, t0, t1, "determined")
    C.act(t0, "cross")
    cam_at(t0, t1, (-4.0, -37.5, 3.6), 11.0, 8.0, yaw=-10, pitch=6, lens=26, yaw1=5)
    sfx(t0 + 0.05, "clink", 0.8)


@S(8, 40, 48, "Kids eat lunch one crumb at a time: kid lifts a single crumb, LUNCH RULES board")
def s08(t0, t1):
    R, ks = class_scene(t0, t1, kids=0)
    K = townie(4, t0, t1, "smile")
    d = (-2.5, 7.0)
    W.sit(K, t0, d)
    sx, sy, sz = W.seat_pos(d)
    box("tray", (2.2, 1.4, 0.1), (d[0], d[1] - 0.4, 3.46), mat("tray", hexc("#e8e8e8"), 0.4), 0.03)
    sphere("sandwich", 0.5, (d[0] + 0.4, d[1] - 0.3, 3.65), mat("bread", hexc("#e8c48a"), 0.7), (1.2, 1, 0.45))
    crumb = sphere("crumb", 0.07, (d[0] - 0.2, d[1] - 0.6, 3.55), mat("bread", hexc("#e8c48a"), 0.7))
    crumb.keyframe_insert("location", frame=F(t0 + 0.3))
    crumb.location = (sx - 0.35, sy - 0.65, 4.4)
    crumb.keyframe_insert("location", frame=F(t1 - 0.4))
    K.pose(t0 + 0.3, armR=(76, 6))
    K.pose(t1 - 0.4, armR=(150, -30), head=(0, 6, 0))
    K.face(t1 - 0.5, eyes="happy", mouth="o")
    card("lunch_easel", 4.2, 1.7, (sx - 1.2, sy - 2.6, 6.2), img_mat("lunch_rules", os.path.join(TEX, "lunch_rules.png"), 0.6), "+Y")
    cam = Cam()
    cam.key(t0, (sx + 4.2, sy + 5.2, 6.0), (sx - 0.4, sy - 0.5, 5.0), lens=24, focus=up((sx, sy, 0), 4.5), fstop=5)
    cam.key(t1, (sx + 2.6, sy + 3.6, 5.4), (sx - 0.3, sy - 0.2, 4.8), lens=26, focus=up((sx, sy, 0), 4.5), fstop=4)
    cam.handheld(0.8)


@S(9, 48, 56, "my grandpa hiccupped at his own wedding: the 1962 wedding photo")
def s09(t0, t1):
    living_set()
    tgt = (-1.6, 0.7, 3.05)
    cam_at(t0, t1, tgt, 4.5, 2.6, yaw=10, pitch=4, lens=30, yaw1=0, hh=0.7, fstop=4)
    sfx(t0 + 0.1, "sparkle", 0.6)


@S(10, 56, 63, "so now he lives in a dollhouse: tiny grandpa waves from the door")
def s10(t0, t1):
    door = living_set()
    G = grandpa(t0, t1, "joy", loc=door)
    G.act(t0 + 0.2, "wave")
    G.wiggle(t0 + 0.4, t1, "armR", (18, 10), 5.0, (160, 25))
    tgt = up(door, 0.75)
    cam = Cam()
    cam.push(t0, t1, tgt, 9.0, 3.2, yaw=-6, pitch=14, lens=28, pitch1=6, fstop=3)
    cam.handheld(0.8)


# ================================================================== BUT
@S(11, 63, 70, "But this morning, my best friend Leo: in his garage, holding something up")
def s11(t0, t1):
    garage_set()
    L = story.leo(t0, t1, "grin")
    L.pose(t0, loc=(0, 3, 0), rot=0)
    can = soda_can("can", dusty=True)
    locs.hand_prop(L, "R", can, (0, -0.6, -2.3), (180, 0, 0))
    L.act(t0 + 0.1, "cheer", 0.7)
    L.pose(t0 + 0.1, armL=(10, 8))
    cam_at(t0, t1, (0, 3, 4.6), 11.0, 8.5, yaw=8, pitch=6, lens=26, yaw1=-6)
    sfx(t0 + 0.15, "sparkle", 0.8)


@S(12, 70, 79, "an old can of soda in his garage: dusty can insert, cobweb glow")
def s12(t0, t1):
    garage_set()
    can = soda_can("can", (0.3, 3.0, 3.6), dusty=True, s=1.6)
    can.keyframe_insert("rotation_euler", index=2, frame=F(t0))
    can.rotation_euler[2] = math.radians(40)
    can.keyframe_insert("rotation_euler", index=2, frame=F(t1))
    box("can_stand", (2.0, 2.0, 2.9), (0.3, 3.0, 1.45), mat("cardboard", hexc("#c49a5e"), 0.8), 0.05)
    light("can_glow", "POINT", (0.3, 1.0, 5.0), 400, (1.0, 0.9, 0.6), 0.5)
    for i in range(6):
        sp = sphere(f"dust{i}", 0.04, (0.3 + math.cos(i) * 1.2, 2.4, 3.8 + math.sin(i * 2) * 0.9), mat("dust", (1, 1, 1), 0.5,
                    emit=(1, 0.95, 0.8), estr=2))
        noise(sp, "location", 2, 0.3, 12)
    cam_at(t0, t1, (0.3, 3.0, 4.3), 4.6, 3.0, yaw=-15, pitch=10, lens=30, yaw1=10, hh=0.6, fstop=2.2)


@S(13, 79, 83, "He dared me: Leo smug, pushing the can at Eddie")
def s13(t0, t1):
    garage_set()
    L = story.leo(t0, t1, "smug")
    lp, ep = (-1.4, 3, 0), (1.6, 2.6, 0)
    L.pose(t0, loc=lp, rot=facing(lp, ep))
    can = soda_can("can", dusty=True)
    locs.hand_prop(L, "R", can, (0, -0.6, -2.3), (180, 0, 0))
    L.act(t0, "reach")
    E = eddie(t0, t1, "worried")
    E.pose(t0, loc=ep, rot=facing(ep, lp))
    lips(L, t0, t1)
    L.face(t0, "smug")
    cam_at(t0, t1, up(lp, 4.6), 5.5, 4.4, yaw=facing(lp, ep) + 35, pitch=4, lens=28)


@S(14, 83, 90, "to drink the whole thing in one go: Eddie chugs, can straight up")
def s14(t0, t1):
    garage_set()
    ep = (0.0, 3.0, 0.0)
    E = eddie(t0, t1, "determined")
    E.pose(t0, loc=ep, rot=0)
    can = soda_can("can", dusty=True)
    locs.hand_prop(E, "R", can, (0, -0.6, -2.3), (180, 0, 0))
    E.pose(t0, armR=(100, -25), head=(0, 0, 0))
    E.pose(t0 + 0.35, armR=(165, -30), head=(0, -30, 0), torso=(0, -8, 0))
    E.face(t0 + 0.3, eyes="closed", mouth="o")
    noise(E.neck, "rotation_euler", 0, 0.05, 3)
    L = story.leo(t0, t1, "gasp")
    L.pose(t0, loc=(3.4, 4.2, 0), rot=facing((3.4, 4.2), ep))
    cam_at(t0, t1, up(ep, 4.8), 5.6, 4.2, yaw=-20, pitch=-6, lens=26, yaw1=-10)
    sfx(t0 + 0.4, "splat", 0.3)


@S(15, 90, 93, "So I did: Eddie crushes the empty can, smug")
def s15(t0, t1):
    garage_set()
    ep = (0.0, 3.0, 0.0)
    E = eddie(t0, t1, "smug")
    E.pose(t0, loc=ep, rot=0)
    can = soda_can("can", dusty=True)
    locs.hand_prop(E, "R", can, (0, -0.6, -2.3), (180, 0, 0))
    E.pose(t0, armR=(80, -20))
    can.keyframe_insert("scale", frame=F(t0 + 0.15))
    can.scale = (1.2, 1.2, 0.35)
    can.keyframe_insert("scale", frame=F(t0 + 0.25))
    cam = cam_at(t0, t1, up(ep, 4.2), 4.8, 3.8, yaw=12, pitch=4, lens=28)
    sfx(t0 + 0.15, "clink", 1.0)


# ================================================================== PICTURE DAY
@S(16, 93, 98, "At school, the photographer said: behind the photographer, Eddie at the backdrop")
def s16(t0, t1):
    o = photo_room(t0, t1, eddie_s=1.0, kids=6)
    o["E"].face(t0, "grin")
    cam = Cam()
    cam.key(t0, (3.8, -1.5, 8.2), up(EP, 3.6), lens=24, focus=EP, fstop=6)
    cam.key(t1, (2.8, 0.2, 7.6), up(EP, 3.8), lens=26, focus=EP, fstop=6)
    cam.handheld(0.6)


@S(17, 98, 100, "Say cheese! photographer close-up")
def s17(t0, t1):
    o = photo_room(t0, t1, eddie_s=1.0, kids=2, cat=False, leo=False, tripod=False)
    P = o["P"]
    P.pose(t0, rot=180, armL=(80, -20), armR=(150, 40))
    lips(P, t0, t1, "shout")
    P.face(t0, eyes="happy")
    cam_at(t0, t1, up(PH, 4.7), 5.2, 4.4, yaw=185, pitch=4, lens=28, yaw1=175)


@S(18, 100, 104, "Then my chest jumped: Eddie's grin breaks, chest jolts")
def s18(t0, t1):
    o = photo_room(t0, t1, eddie_s=1.0, kids=2, leo=False, tripod=False)
    E = o["E"]
    E.face(t0, "grin")
    tj = w(102)
    E.pose(tj - 0.02, torso=(0, 0, 0), head=(0, 0, 0))
    E.pose(tj + 0.07, torso=(0, -14, 0), head=(0, -12, 0), armL=(30, 30), armR=(30, 30))
    E.pose(tj + 0.25, torso=(0, 0, 0), head=(0, 0, 0), armL=(5, 6), armR=(5, 6))
    E.face(tj + 0.05, eyes="wide", mouth="o")
    cam = Cam()
    cam.push(t0, t1, up(EP, 4.5), 4.0, 3.0, yaw=0, pitch=3, lens=30)
    cam.crash(tj, 30, 40, 0.1)
    cam.handheld(1.0)
    sfx(tj, "thud", 0.6)


@S(19, 104, 112, "Hic! the size of a chair: half-size Eddie next to a chair")
def s19(t0, t1):
    o = photo_room(t0, t1, eddie_s=1.0, kids=3, leo=False)
    E = o["E"]
    hic(E, w(104), 1.0, S_CHAIR, face_after="shock")
    Mch = mat("chair_blue", hexc("#2a5fd0"), 0.4)
    cx = 2.6
    box("pc_seat", (2.0, 1.8, 0.22), (cx, 11.2, 2.1), Mch, 0.05)
    box("pc_back", (2.0, 0.22, 1.8), (cx, 12.1, 3.1), Mch, 0.05)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(f"pc_l{sx}{sy}", (0.14, 0.14, 2.0), (cx + sx * 0.85, 11.2 + sy * 0.75, 1.0), mat("desk_leg", hexc("#3a3a3a"), 0.4,
                metal=0.6), 0)
    E.pose(w(104) + 0.4, head=(-35, 0, 0))
    E.face(w(104) + 0.5, eyes="side_r", mouth="grimace")
    cam = Cam()
    cam.key(t0, (7.0, 8.6, 3.8), (1.3, 11.2, 2.3), lens=24, focus=(1.3, 11.2, 2.3), fstop=5)
    cam.key(t1, (6.0, 9.0, 3.4), (1.3, 11.2, 2.1), lens=24, focus=(1.3, 11.2, 2.1), fstop=5)
    cam.handheld(1.0)


@S(20, 112, 115, "Hic! A backpack.")
def s20(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_CHAIR, kids=0, cat=False, leo=False, photog=False)
    E = o["E"]
    backpack("bp_red", (1.6, 11.2, 0.85), "#d9453a")
    hic(E, w(112), S_CHAIR, S_BP)
    cam = Cam()
    cam.push(t0, t1, up((0.8, 11.2, 0), 1.2), 5.2, 4.0, yaw=-10, pitch=4, lens=24, yaw1=-20)
    cam.crash(w(112), 24, 30, 0.08)
    cam.handheld(1.2)


@S(21, 115, 118, "Hic! A cat.")
def s21(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_BP, kids=0, leo=False, photog=False)
    E = o["E"]
    cat = o["cat"]
    cat.location = (-1.6, 11.0, 0)
    cat.rotation_euler[2] = math.radians(-20)
    hic(E, w(115), S_BP, S_CAT)
    cam = Cam()
    cam.push(t0, t1, up((-0.8, 11.1, 0), 0.9), 4.0, 3.2, yaw=10, pitch=2, lens=24, yaw1=0)
    cam.crash(w(115), 24, 30, 0.08)
    cam.handheld(1.2)


@S(22, 118, 127, "the school cat was staring right at me: slow push on the cat's face")
def s22(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_CAT, kids=0, leo=False, photog=False)
    cat = o["cat"]
    cat_head("cat", t0, -10, 0)
    cat_head("cat", t1, -16, 0)
    hc = (CATP[0], CATP[1], 0.62 * 1.6)
    yaw = facing(CATP, EP)
    cam = Cam()
    cam.push(t0, t1, hc, 2.6, 1.3, yaw=yaw, pitch=4, lens=28, fstop=2.0)
    cam.handheld(0.5)
    sfx(t0 + 0.1, "rise", 0.6)


@S(23, 127, 129, "Meow. the cat's mouth opens, fangs")
def s23(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_CAT, kids=0, leo=False, photog=False)
    cat_head("cat", t0, -16, 0)
    cat_mouth("cat", t0 + 0.02, True, 0.1)
    hc = (CATP[0], CATP[1], 0.62 * 1.6)
    cam = Cam()
    cam.push(t0, t1, hc, 1.4, 1.1, yaw=facing(CATP, EP), pitch=-4, lens=26, fstop=2.0)
    cam.crash(t0, 26, 32, 0.1)
    cam.handheld(1.4)
    sfx(t0, "meow", 1.0)


@S(24, 129, 131, "I ran: tiny Eddie sprints along the floor, the cat behind")
def s24(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_CAT, kids=2, leo=False)
    E = o["E"]
    E.face(t0, "panic")
    E.run(t0, t1, EP, (1.2, 9.4, 0), rate=6.0)
    cam = Cam()
    cam.track(E, t0, t1, offset=(1.6, -1.2, 0.6), look_up=0.6, lens=22, fstop=3)
    sfx(t0, "footsteps", 0.6)


@S(25, 131, 136, "Hic! The size of a mouse: pops mid-run, floor level")
def s25(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_CAT, kids=2, leo=False)
    E = o["E"]
    E.pose(t0, loc=(1.2, 9.4, 0), rot=facing((1.2, 9.4), RUN1))
    E.run(t0 + 0.3, t1, (1.2, 9.4, 0), RUN1, rate=6.0)
    hic(E, w(131), S_CAT, S_MOUSE, face_after="panic", tsize=0.5, tfacing="-Y")
    sphere("mouse_hole_dummy", 0.01, (0, 0, -5))
    cam = Cam()
    cam.key(t0, (2.6, 7.4, 0.35), (1.3, 9.2, 0.4), lens=22, focus=(1.3, 9.2, 0.4), fstop=2.4)
    cam.key(t1, (2.4, 7.6, 0.25), (1.6, 8.8, 0.25), lens=24, focus=(1.6, 8.8, 0.25), fstop=2.4)
    cam.handheld(1.2)


@S(26, 136, 141, "Leo shouted, Hold your breath!")
def s26(t0, t1):
    o = photo_room(t0, t1, eddie_s=None, kids=2, cat=False, photog=False)
    L = o["L"]
    L.pose(t0, rot=facing(LP, RUN1))
    look_at(L, t0, RUN1)
    L.act(t0 + 0.1, "point")
    L.pose(t0 + 0.1, head=(0, 20, 0))
    lips(L, t0, t1, "shout")
    cam_at(t0, t1, up(LP, 4.4), 4.2, 3.2, yaw=facing(LP, RUN1) + 20, pitch=-14, lens=26, hh=1.2)


@S(27, 141, 144, "I held it: tiny Eddie, cheeks shut, shaking")
def s27(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_MOUSE, kids=0, leo=False, photog=False)
    E = o["E"]
    E.pose(t0, loc=RUN1, rot=facing(RUN1, LP))
    E.face(t0, eyes="squint", mouth="flat")
    E.act(t0, "fists")
    noise(E.root, "location", 0, 0.01, 2)
    tgt = tip(RUN1, S_MOUSE)
    cam_at(t0, t1, tgt, 1.6, 1.15, yaw=facing(RUN1, LP), pitch=6, lens=26, hh=1.0, fstop=2.0)


@S(28, 144, 149, "Hic! Smaller than a pencil: pops next to a pencil on the floor")
def s28(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_MOUSE, kids=0, leo=False, photog=False)
    E = o["E"]
    E.pose(t0, loc=RUN1, rot=0)
    pencil("pen", (RUN1[0] + 0.3, RUN1[1] + 0.35, 0.09), rot=(0, 90, 5))
    hic(E, w(144), S_MOUSE, S_PEN, face_after="terror", tsize=0.18)
    tgt = up(RUN1, 0.12)
    cam = Cam()
    cam.push(t0, t1, (RUN1[0] + 0.12, RUN1[1], 0.1), 0.9, 0.6, yaw=-12, pitch=10, lens=26, pitch1=5, fstop=2.2)
    cam.handheld(1.0)


# ================================================================== THE CURE
@S(29, 149, 156, "only one cure for hiccups: a tiny townie on the sidewalk")
def s29(t0, t1):
    town_set()
    p = (0.0, -32.0, 0.0)
    K = townie(3, t0, t1, "worried")
    K.pose(t0, loc=p, rot=-10)
    K.root.scale = (0.3,) * 3
    look_at(K, t0, (0, -40, 3))
    cam_at(t0, t1, tip(p, 0.3), 5.0, 3.8, yaw=-15, pitch=10, lens=26, yaw1=-5)


@S(30, 156, 159, "A big scare: Gus jumps out, BOO")
def s30(t0, t1):
    town_set()
    p = (0.0, -32.0, 0.0)
    K = townie(3, t0, t1, "worried")
    K.pose(t0, loc=p, rot=-10)
    K.root.scale = (0.3,) * 3
    gp = (2.2, -33.5, 0.0)
    G = gus(t0, t1, None, loc=(5.0, -33.5, 0.0), rot=facing(gp, p))
    G.pose(t0, loc=(5.0, -33.5, 0.0))
    G.pose(t0 + 0.18, loc=gp)
    G.act(t0 + 0.1, "brace", 1.0)
    G.pose(t0 + 0.1, armL=(120, 50), armR=(120, 50))
    G.face(t0 + 0.1, "furious")
    K.face(t0 + 0.2, "terror")
    cam = Cam()
    cam.push(t0, t1, (1.4, -33.0, 3.5), 11.0, 9.0, yaw=-30, pitch=6, lens=24)
    cam.crash(t0 + 0.12, 24, 30, 0.1)
    cam.handheld(1.6)
    sfx(t0 + 0.1, "boom", 0.5)
    sfx(t0 + 0.15, "gasp", 0.8)


@S(31, 159, 166, "It pops you right back to normal: the townie pops back full size")
def s31(t0, t1):
    town_set()
    p = (0.0, -32.0, 0.0)
    K = townie(3, t0, t1, "terror")
    K.pose(t0, loc=p, rot=-10)
    K.root.scale = (0.3,) * 3
    tg = t0 + 0.35
    grow(K, tg, 0.3, 1.0)
    W2.poof("kgrow", up(p, 2.5), tg, s=0.8)
    K.face(tg + 0.2, "relief")
    K.act(tg + 0.25, "cheer")
    G = gus(t0, t1, None, loc=(2.2, -33.5, 0.0), rot=facing((2.2, -33.5), p))
    G.face(tg + 0.2, "smug")
    cam_at(t0, t1, up(p, 2.8), 11.0, 9.5, yaw=-15, pitch=6, lens=24)
    sfx(tg + 0.02, "sparkle", 0.6)


# ================================================================== CHASE
@S(32, 166, 169, "The cat jumped: pounce at camera")
def s32(t0, t1):
    o = photo_room(t0, t1, eddie_s=None, kids=2, leo=False, photog=False)
    cat = o["cat"]
    a = CATP
    b = (RUN1[0] - 0.4, RUN1[1] + 0.5, 0.0)
    cat.rotation_euler[2] = math.radians(facing(a, b))
    cat.keyframe_insert("location", frame=F(t0))
    cat.location = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1.8)
    cat.keyframe_insert("location", frame=F(t0 + 0.28))
    cat.location = b
    cat.keyframe_insert("location", frame=F(t0 + 0.55))
    cat_mouth("cat", t0, True, 0.1)
    cat_head("cat", t0, 10, 0)
    cam = Cam()
    cam.key(t0, (RUN1[0] + 1.6, RUN1[1] + 1.6, 0.4), (a[0], a[1], 1.0), lens=18, focus=a, fstop=4)
    cam.key(t1, (RUN1[0] + 1.4, RUN1[1] + 0.6, 0.3), (b[0], b[1], 0.6), lens=20, focus=b, fstop=4)
    cam.handheld(1.8)
    sfx(t0, "whoosh")
    sfx(t0 + 0.05, "meow", 0.8)


@S(33, 169, 174, "I ran under the desks: pencil-sized Eddie sprints between giant desk legs")
def s33(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_PEN, kids=4, cat=False, leo=False, photog=False)
    E = o["E"]
    E.face(t0, "panic")
    E.run(t0, t1, (2.5, 8.4, 0), (2.5, 6.9, 0), rate=7.0)
    backpack_floor()
    cam = Cam()
    cam.key(t0, (3.2, 7.2, 0.08), (2.5, 8.4, 0.08), lens=18, focus=(2.5, 8.2, 0.1), fstop=3)
    cam.key(t1, (3.0, 6.0, 0.1), (2.5, 7.2, 0.08), lens=18, focus=(2.5, 7.0, 0.1), fstop=3)
    cam.handheld(1.3)
    sfx(t0, "footsteps", 0.6)


@S(34, 174, 178, "Bonk! A dead end: smacks into a backpack, the cat peers under the desk")
def s34(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_PEN, kids=2, cat=False, leo=False, photog=False)
    E = o["E"]
    backpack_floor()
    p1 = (2.5, 6.12, 0.0)
    E.pose(t0, loc=(2.5, 6.6, 0), rot=0)
    E.pose(t0 + 0.1, loc=p1)
    E.pose(t0 + 0.2, loc=(2.5, 6.45, 0), torso=(0, -20, 0))
    E.face(t0 + 0.1, eyes="closed", mouth="grimace")
    stars_ring(E, t0 + 0.15, t1, z=6.5)
    E.pose(t0 + 0.9, rot=180, torso=(0, 0, 0))
    E.face(t0 + 0.9, "terror")
    cat = school_cat("cat", CF, rot=0)
    cat_head("cat", t0, 18, 0)
    cam = Cam()
    cam.push(t0, t1, (2.5, 6.6, 0.14), 0.9, 0.7, yaw=70, pitch=6, lens=22, yaw1=60, fstop=3)
    cam.handheld(1.4)
    sfx(t0 + 0.1, "bonk")


@S(35, 178, 182, "Then I noticed something: Eddie's face, eyes narrow")
def s35(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_PEN, kids=0, cat=False, leo=False, photog=False)
    E = o["E"]
    backpack_floor()
    p = (2.5, 6.45, 0.0)
    E.pose(t0, loc=p, rot=180)
    E.face(t0, "terror")
    E.face(t0 + 0.45, "sus")
    E.act(t0 + 0.4, "think")
    tgt = tip(p, S_PEN)
    cam_at(t0, t1, tgt, 0.75, 0.55, yaw=180, pitch=3, lens=28, hh=0.7, fstop=2.0)
    sfx(t0 + 0.4, "ding", 0.7)


@S(36, 182, 187, "If a scare cures hiccups: the cat's face fills the gap under the desk")
def s36(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_PEN, kids=0, cat=False, leo=False, photog=False)
    E = o["E"]
    p = (2.5, 6.45, 0.0)
    E.pose(t0, loc=p, rot=180)
    E.face(t0, "sus")
    cat = school_cat("cat", CF, rot=0)
    cat_head("cat", t0, 22, 0)
    cat_mouth("cat", t0 + 0.6, True, 0.15)
    cam = Cam()
    cam.key(t0, (2.5, 6.1, 0.12), (2.5, 9.0, 0.9), lens=22, focus=(2.5, 8.7, 0.8), fstop=3)
    cam.key(t1, (2.5, 6.25, 0.1), (2.5, 9.0, 0.8), lens=24, focus=(2.5, 8.7, 0.8), fstop=3)
    cam.handheld(0.8)
    sfx(t0 + 0.6, "meow", 0.5)


@S(37, 187, 195, "I needed the biggest scare of my life: determined push-in")
def s37(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_PEN, kids=0, cat=False, leo=False, photog=False)
    E = o["E"]
    p = (2.5, 6.45, 0.0)
    E.pose(t0, loc=p, rot=180)
    E.face(t0, "determined")
    E.act(t0 + 0.2, "fists")
    cat = school_cat("cat", CF, rot=0)
    cat_head("cat", t0, 22, 0)
    tgt = tip(p, S_PEN)
    cam = Cam()
    cam.push(t0, t1, tgt, 0.9, 0.5, yaw=200, pitch=4, lens=26, yaw1=185, fstop=2.0)
    cam.handheld(0.6)
    sfx(t0 + 0.1, "rise", 0.7)


@S(38, 195, 199, "So I stopped running: he walks out from under the desk toward the cat")
def s38(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_PEN, kids=2, cat=False, leo=False, photog=False)
    E = o["E"]
    E.face(t0, "determined")
    E.walk(t0, t1, (2.5, 6.6, 0), (2.5, 8.35, 0), rate=3.0)
    cat = school_cat("cat", CF, rot=0)
    cat_head("cat", t0, 22, 0)
    cat_head("cat", t1, 30, -8)
    cam = Cam()
    cam.key(t0, (3.6, 7.0, 0.25), (2.5, 7.8, 0.3), lens=20, focus=(2.5, 7.6, 0.2), fstop=3)
    cam.key(t1, (3.5, 7.4, 0.35), (2.5, 8.6, 0.45), lens=22, focus=(2.5, 8.4, 0.3), fstop=3)
    cam.handheld(0.9)


@S(39, 199, 207, "jumped straight into the cat's mouth: leap into the open jaws")
def s39(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_PEN, kids=2, cat=False, leo=False, photog=False)
    E = o["E"]
    cat = school_cat("cat", CF, rot=0)
    cat_head("cat", t0, 30, -8)
    cat_mouth("cat", t0, True, 0.15)
    tj = w(201)
    E.pose(t0, loc=(2.5, 8.35, 0), rot=180)
    E.face(t0, "determined")
    E.pose(tj, loc=(2.5, 8.35, 0), hipz=-0.35)
    mouth = (2.5, 8.62, 0.86)
    E.pose(tj + 0.35, loc=(2.5, 8.5, 1.1), armL=(170, 30), armR=(170, 30), hipz=0)
    E.pose(tj + 0.6, loc=(mouth[0], mouth[1] + 0.12, mouth[2] - 0.12))
    E.face(tj + 0.1, "scream")
    E.set_visible(t0, True)
    E.set_visible(tj + 0.66, False)
    cat_mouth("cat", tj + 0.62, False, 0.08)
    cam = Cam()
    cam.key(t0, (4.0, 7.4, 0.6), (2.5, 8.6, 0.6), lens=24, focus=(2.5, 8.6, 0.6), fstop=3.5)
    cam.key(t1, (3.8, 7.6, 0.8), (2.5, 8.8, 0.8), lens=26, focus=(2.5, 8.6, 0.8), fstop=3.5)
    cam.handheld(1.0)
    sfx(tj, "boing", 0.7)


@S(40, 207, 208, "Chomp!")
def s40(t0, t1):
    o = photo_room(t0, t1, eddie_s=None, kids=2, cat=False, leo=False, photog=False)
    cat = school_cat("cat", CF, rot=0)
    cat_head("cat", t0, 0, 0)
    noise(D.objects["cat_headpiv"], "rotation_euler", 2, 0.25, 2)
    hc = (CF[0], CF[1], 0.62 * 1.6)
    cam = Cam()
    cam.push(t0, t1, hc, 1.6, 1.3, yaw=0, pitch=2, lens=26, fstop=2.4)
    cam.crash(t0, 26, 34, 0.08)
    cam.handheld(2.0)
    sfx(t0, "splat", 0.9)


@S(41, 208, 209, "Aaaaah!: the cat's eyes go wide, its body shakes")
def s41(t0, t1):
    o = photo_room(t0, t1, eddie_s=None, kids=2, cat=False, leo=False, photog=False)
    cat = school_cat("cat", CF, rot=0)
    cat.scale = (0.62, 0.62, 0.62)
    cat.keyframe_insert("scale", frame=F(t0))
    cat.scale = (0.7, 0.66, 0.6)
    cat.keyframe_insert("scale", frame=F(t1))
    noise(cat, "location", 0, 0.05, 1.5)
    hc = (CF[0], CF[1], 0.62 * 1.4)
    cam_at(t0, t1, hc, 2.2, 1.8, yaw=25, pitch=4, lens=24, hh=2.0)
    sfx(t0, "gasp", 0.8)


@S(42, 209, 212, "Pop! Pop! Pop!: Eddie grows out from under the cat, it rides up on his head")
def s42(t0, t1):
    o = photo_room(t0, t1, eddie_s=S_PEN, kids=4, cat=False, leo=False)
    E = o["E"]
    E.pose(t0, loc=CF, rot=0)
    E.face(t0, "scream")
    E.pose(t0, armL=(150, 35), armR=(150, 35))
    cat = school_cat("cat", CF, rot=0)
    cat_mouth("cat", t0, True, 0.05)
    tp = [w(209), w(210), w(211)]
    sizes = [S_PEN, 0.25, 0.6, 1.0]
    for k, tk in enumerate(tp):
        grow(E, tk, sizes[k], sizes[k + 1])
        cat.keyframe_insert("location", frame=F(tk - 0.02))
        cat.location = (CF[0], CF[1] + 0.1, HT * sizes[k + 1] + 0.25 * sizes[k + 1])
        cat.keyframe_insert("location", frame=F(tk + 0.12))
        W2.poof(f"gp{k}", up(CF, HT * sizes[k + 1] * 0.6), tk, s=0.25 + 0.5 * sizes[k + 1])
    cam = Cam()
    cam.key(t0, (CF[0] + 2.0, CF[1] - 4.5, 1.2), (CF[0], CF[1], 0.8), lens=22, focus=CF, fstop=5)
    cam.key(t1, (CF[0] + 3.2, CF[1] - 9.0, 4.0), (CF[0], CF[1], 4.0), lens=22, focus=CF, fstop=5)
    cam.handheld(1.6)
    for k in o["kids"]:
        k.face(tp[2], "gasp")


@S(43, 212, 217, "I grew back so fast: Eddie normal size, looking up, stunned")
def s43(t0, t1):
    o = photo_room(t0, t1, eddie_s=1.0, kids=5, cat=False)
    E = o["E"]
    E.pose(t0, loc=CF, rot=0)
    E.face(t0, "gasp")
    E.pose(t0, head=(0, -22, 0))
    cat = school_cat("cat", (CF[0], CF[1] + 0.1, HT + 0.25), rot=0)
    cat_head("cat", t0, 0, 0)
    o["L"].face(t0, "gasp")
    o["L"].pose(t0, rot=facing(LP, CF))
    cam_at(t0, t1, up(CF, 4.5), 6.5, 5.2, yaw=30, pitch=-4, lens=24, yaw1=20)


@S(44, 217, 224, "the cat ended up on my head: close on the cat sitting on Eddie's head, smug")
def s44(t0, t1):
    o = photo_room(t0, t1, eddie_s=1.0, kids=2, cat=False, leo=False)
    E = o["E"]
    E.pose(t0, loc=CF, rot=0)
    E.face(t0, "lookup")
    cat = school_cat("cat", (CF[0], CF[1] + 0.1, HT + 0.25), rot=0)
    cat_head("cat", t0, 10, 0)
    cat_head("cat", t0 + 0.6, 8, 12)
    E.face(t0 + 1.0, eyes="up", mouth="grimace")
    cam = Cam()
    cam.push(t0, t1, up(CF, 5.3), 5.2, 3.8, yaw=8, pitch=2, lens=28, yaw1=-6)
    cam.handheld(0.7)
    sfx(t0 + 0.4, "meow", 0.5)


@S(45, 224, 225, "Click! the flash")
def s45(t0, t1):
    o = photo_room(t0, t1, eddie_s=1.0, kids=2, cat=False, leo=False)
    E = o["E"]
    E.pose(t0, loc=CF, rot=0)
    E.face(t0, "grin")
    school_cat("cat", (CF[0], CF[1] + 0.1, HT + 0.25), rot=0)
    P = o["P"]
    P.pose(t0, rot=facing(PH, CF))
    flash(t0 + 0.02, (0.0, 5.3, 5.5))
    cam = Cam()
    cam.push(t0, t1, (0, 4.9, 4.8), 3.2, 2.6, yaw=150, pitch=6, lens=28)
    cam.handheld(1.2)


@S(46, 225, 229, "Best school picture ever: the portrait, grin, cat on head")
def s46(t0, t1):
    o = photo_room(t0, t1, eddie_s=1.0, kids=0, cat=False, leo=False, photog=False, tripod=False)
    E = o["E"]
    E.pose(t0, loc=CF, rot=0)
    E.face(t0, "grin")
    E.act(t0, "fists", 0.8)
    cat = school_cat("cat", (CF[0], CF[1] + 0.1, HT + 0.25), rot=0)
    cat_head("cat", t0, 6, 0)
    D.objects["cat"].keyframe_insert("rotation_euler", frame=F(t0))
    cam = Cam()
    cam.push(t0, t1, up(CF, 5.0), 5.8, 5.2, yaw=0, pitch=2, lens=26)
    cam.handheld(0.3)
    sfx(t0 + 0.05, "cheer", 0.5)


@S(47, 229, 235, "Then Leo drank the rest of my soda: Leo chugging behind Eddie")
def s47(t0, t1):
    o = photo_room(t0, t1, eddie_s=1.0, kids=2, cat=False, photog=False)
    E = o["E"]
    E.pose(t0, loc=CF, rot=0)
    school_cat("cat", (CF[0], CF[1] + 0.1, HT + 0.25), rot=0)
    L = o["L"]
    lp = (5.2, 9.6, 0.0)
    L.pose(t0, loc=lp, rot=-20)
    can = soda_can("can")
    locs.hand_prop(L, "R", can, (0, -0.6, -2.3), (180, 0, 0))
    L.pose(t0, armR=(100, -25), head=(0, 0, 0))
    L.pose(t0 + 0.5, armR=(165, -30), head=(0, -30, 0), torso=(0, -8, 0))
    L.face(t0 + 0.4, eyes="closed", mouth="o")
    E.pose(t0 + 0.8, head=(-40, 0, 0))
    E.face(t0 + 0.9, "shock")
    cam_at(t0, t1, up((3.9, 9.3, 0), 4.4), 8.0, 6.5, yaw=-10, pitch=2, lens=26, yaw1=4)
    sfx(t0 + 0.5, "splat", 0.3)


@S(48, 235, None, "Hic!: Leo pops to half size, crash zoom")
def s48(t0, t1):
    o = photo_room(t0, t1, eddie_s=1.0, kids=2, cat=False, photog=False)
    E = o["E"]
    E.pose(t0, loc=CF, rot=-30)
    E.face(t0, "shock")
    school_cat("cat", (CF[0], CF[1] + 0.1, HT + 0.25), rot=0)
    L = o["L"]
    lp = (5.2, 9.6, 0.0)
    L.pose(t0, loc=lp, rot=-20)
    L.pose(t0, armR=(150, -30), head=(0, -20, 0)); L.face(t0, eyes="closed", mouth="o")
    hic(L, w(237), 1.0, 0.5, face_after="shock", tsize=1.4)
    cam = Cam()
    cam.push(t0, t1, up(lp, 2.6), 7.0, 5.5, yaw=-15, pitch=4, lens=24)
    cam.crash(w(237), 24, 32, 0.1)
    cam.handheld(1.4)
