"""hiccup: "In this town, every time you hiccup, time jumps back five seconds." Shots keyed to script words."""
from shotkit import *
from rbx import story
from rbx.story import *
from rbx.kitbag import *
from rbx.kitbag import _live, _obj
from rbx.core import fcurves

V = Video(__file__); story.bind(V)
BK = (0.0, -49.0, 0.0)            # open street in front of the bank (characters face +Y: rot 180, cameras on the +Y side: yaw 180)


# ------------------------------------------------------------------ time machine
def rewind_all(t, speed=2.0, dur=1.2):
    """Everything keyed so far (except the camera) plays BACKWARDS from time t. Call before making the camera."""
    fh, n = F(t), int(dur * 30) + 2
    acts = {}
    for blk in (D.objects, D.materials, D.lights):
        for o in blk:
            for ow in (o, getattr(o, "node_tree", None)):
                ad = getattr(ow, "animation_data", None) if ow else None
                if ad and ad.action:
                    acts[ad.action.name] = ad.action
    for a in acts.values():
        for fc in fcurves(a):
            if not fc.keyframe_points:
                continue
            const = fc.keyframe_points[0].interpolation == "CONSTANT" or "hide" in fc.data_path
            mods = [m for m in fc.modifiers]
            for m in mods:
                m.mute = True
            here = fc.evaluate(fh); back = [fc.evaluate(fh - j * speed) for j in range(1, n)]
            for m in mods:
                m.mute = False
            for k in reversed([k for k in fc.keyframe_points if k.co.x > fh]):
                fc.keyframe_points.remove(k)
            if max(abs(b - here) for b in back) < 1e-5:
                k = fc.keyframe_points.insert(fh, here); continue
            for j, v in enumerate([here] + back):
                k = fc.keyframe_points.insert(fh + j, v); k.interpolation = "CONSTANT" if const else "LINEAR"
            fc.update()


def noshadow(*obs):
    for o in obs:
        o.visible_shadow = False


def hud(cam, t0, t1, big=1.0):
    """Tape-rewind overlay riding on the camera: two back-arrows + white tracking lines sweeping up."""
    r = empty("hud", (0, 0, -1.0), parent=cam.ob); M = mat("hud_w", (1, 1, 1), 1.0, emit=(1, 1, 1), estr=1.3, spec=0.0); Mk = mat("hud_k", (0.01, 0.01, 0.012), 1.0, spec=0.0)
    z = 0.31
    for i, x in enumerate((-0.052, 0.036)):
        s = 0.052 * big
        for nm, k, dz, m in (("k", 1.32, -0.002, Mk), ("w", 1.0, 0.0, M)):
            me = D.meshes.new(f"tri{nm}{i}"); me.from_pydata([(x - s * k, z, dz), (x + s * 0.8 * k, z + s * 1.05 * k, dz), (x + s * 0.8 * k, z - s * 1.05 * k, dz)], [], [(0, 2, 1)]); me.materials.append(m)
            o = _obj(f"hud_{nm}{i}", me, None, (0, 0, 0), (0, 0, 0), r)
            if nm == "w":
                t, q = t0, i
                while t < t1:
                    o.scale = ((1.0 if q % 2 else 0.93),) * 3; o.keyframe_insert("scale", frame=F(t)); t += 0.1; q += 1
    Ml = mat("hud_l", (1, 1, 1), 1.0, emit=(1, 1, 1), estr=0.9, alpha=0.42)
    for i in range(4):
        o = plane(f"hud_l{i}", 1.4, (0.006, 0.02, 0.004, 0.012)[i], (0, 0, 0.004), Ml, parent=r); per = 0.5; ph = i * 0.13
        t = t0
        while t < t1 + 0.03:
            u = ((t - t0 + ph) % per) / per; o.location = (0, -0.6 + 1.2 * u, 0.004); o.keyframe_insert("location", frame=F(t)); t += 1 / 30
        for fc in fcurves(o.animation_data.action):
            for k in fc.keyframe_points:
                k.interpolation = "CONSTANT"
    for o in r.children_recursive:
        o.visible_shadow = False
        set_obj_visible(o, t0 - 0.05, False); set_obj_visible(o, t0, True); set_obj_visible(o, t1, False)


def hic(ch, t, s=1.0, hop=0.55, snd=True, col="#ff9a2a"):
    """One hiccup: whole body pops up, head snaps back, bubbles burst out of the mouth."""
    ch.pose(t - 0.05, hipz=-0.12); ch.pose(t + 0.06, hipz=hop, head=(0, -24, 0), armL=(24, 42), armR=(24, 42)); ch.pose(t + 0.2, hipz=0.0, head=(0, 4, 0)); ch.pose(t + 0.3, head=(0, 0, 0), armL=(10, 12), armR=(10, 12))
    ch.face(t - 0.02, eyes="wide", mouth="o"); bpy.context.view_layer.update(); k = ch.root.matrix_world.to_scale()[2]; q = ch.root.matrix_world.to_quaternion(); p = ch.root.matrix_world.translation + q @ Vector((0, -0.8 * k, 4.6 * k)); rnd = random.Random(int(t * 100))
    M = mat("bub", hexc("#ffe2b0"), 0.1, emit=hexc(col), estr=0.35, alpha=0.75)
    for i in range(9):
        b = sphere(f"{ch.name}hb{int(t * 100)}_{i}", rnd.uniform(0.06, 0.15) * s * k, tuple(p), M, seg=12); b.visible_shadow = False; d = q @ Vector((rnd.uniform(0.7, 1.7) * (-1) ** i, rnd.uniform(-1.6, -0.5), rnd.uniform(0.3, 2.0))) * s * k
        for dt, u, z in ((-0.02, 0, 0.01), (0.07, 0.55, 1.0), (0.4, 1.0, 0.9), (0.46, 1.03, 0.01)):
            b.location = tuple(p + d * u); b.scale = (z,) * 3; b.keyframe_insert("location", frame=F(t + dt)); b.keyframe_insert("scale", frame=F(t + dt))
    if snd:
        sfx(t, "hic")
    return ch


def rw(t, v=0.8):
    sfx(t, "rewind", v)


def clock(name, loc, r, t0, t1, rot=0.0, turns=3.0, parent=None):
    """Clock face looking at -Y (rot like a character) whose hands whirl backwards; red wedge = five seconds."""
    p = empty(name, loc, rot=(0, 0, rot), parent=parent); Mw = mat("clk_w", hexc("#fffdf4"), 0.5); Mk = mat("clk_k", hexc("#1b1d26"), 0.5); Mr = mat("clk_r", hexc("#f0342c"), 0.4, emit=hexc("#f0342c"), estr=0.3); Mg = mat("clk_g", hexc("#ffb81c"), 0.3)
    cyl(name + "rim", r * 1.1, 0.5, (0, 0.1, 0), Mg, 48, rot=(90, 0, 0), parent=p, bev=0.06); cyl(name + "f", r * 0.98, 0.1, (0, -0.2, 0), Mw, 48, rot=(90, 0, 0), parent=p)
    for i in range(12):
        a = i / 12 * math.tau; L = 0.2 if i % 3 == 0 else 0.11
        box(f"{name}t{i}", (r * 0.05, 0.05, r * L), (math.sin(a) * r * 0.84, -0.27, math.cos(a) * r * 0.84), Mk, 0, parent=p, rot=(0, math.degrees(a), 0))
    n = 8; poly_extrude(name + "wd", [(0, 0)] + [(-math.sin(math.radians(k * 30 / n)) * r * 0.72, math.cos(math.radians(k * 30 / n)) * r * 0.72) for k in range(n + 1)], 0.03, (0, -0.24, 0), Mr, parent=p)
    for nm, L, w_, m, tn in (("m", 0.76, 0.07, Mk, turns), ("h", 0.48, 0.1, Mk, turns / 4)):
        h = empty(name + nm, (0, -0.33, 0), parent=p); box(name + nm + "b", (r * w_, 0.08, r * L), (0, 0, r * L / 2 - r * 0.06), m, 0.02, parent=h)
        h.rotation_euler[1] = 0.6; h.keyframe_insert("rotation_euler", index=1, frame=F(t0)); h.rotation_euler[1] = 0.6 - math.tau * tn; h.keyframe_insert("rotation_euler", index=1, frame=F(t1)); set_interp(h, "rotation_euler", F(t0), "LINEAR")
    cyl(name + "c", r * 0.08, 0.2, (0, -0.35, 0), Mr, 20, rot=(90, 0, 0), parent=p)
    return p


# ------------------------------------------------------------------ cast
def can(name, loc=(0, 0, 0), parent=None, coll=None, s=1.0, rot=(0, 0, 0), col="#ff4a1c"):
    r = empty(name, loc, parent=parent, coll=coll, rot=rot); r.scale = (s,) * 3
    cyl(name + "b", 0.36, 1.05, (0, 0, 0), mat("can" + col, hexc(col), 0.25, metal=0.2, coat=0.5), 22, parent=r, coll=coll, bev=0.05); cyl(name + "w", 0.368, 0.34, (0, 0, 0), mat("can_w", hexc("#ffffff"), 0.35), 22, parent=r, coll=coll)
    for sg in (-1, 1):
        cyl(f"{name}t{sg}", 0.31, 0.06, (0, 0, sg * 0.55), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 20, parent=r, coll=coll)
    return r


def hank(t0, t1, expr="smug", p=BK, rot=180.0, loot=True, s=1.22, belly=1.0, hat=True):
    """Hiccup Hank: big, purple stripes, round soda belly, red soda helmet with two cans and straws."""
    H = _live(chars.Char("Hank", skin="#e6bd98", shirt="#7a35d6", pants="#26243a", hair="none", face="villain", sleeves="long", shirt_kind="stripes", shirt_c2="#ffd23a", scale=s), t0, t1, expr); H.pose(t0, loc=p, rot=rot)
    H.belly = sphere("hk_bel", 0.92 * belly, (0, -0.42, 0.72), mat("hk_belm", hexc("#7a35d6"), 0.5), (1, 0.8, 0.92), parent=H.hip, coll=H.coll, seg=26); box("hk_belt", (2.06, 1.06, 0.26), (0, 0, 0.12), mat("hk_beltm", hexc("#15151a"), 0.4), 0.03, parent=H.hip, coll=H.coll); box("hk_bk", (0.5, 0.1, 0.36), (0, -0.98 * belly, 0.18), mat("hk_gold", hexc("#ffc62a"), 0.25, metal=0.7), 0.04, parent=H.hip, coll=H.coll)
    if hat:
        h = H.hat = empty("hk_hat", (0, 0.04, 0.5), parent=H.head, coll=H.coll); Mr = mat("hk_red", hexc("#e4222a"), 0.25, coat=0.6)
        sphere("hk_dome", 0.76, (0, 0.03, 0.04), Mr, (1, 1.02, 0.86), parent=h, coll=H.coll, seg=30); cyl("hk_brim", 0.82, 0.12, (0, 0.03, 0.04), Mr, 30, parent=h, coll=H.coll); box("hk_vis", (0.9, 0.36, 0.08), (0, -0.8, 0.06), mat("hk_vism", hexc("#ffffff"), 0.4), 0.04, parent=h, coll=H.coll)
        for sx in (-1, 1):
            can(f"hk_can{sx}", (sx * 1.02, 0.02, 0.3), h, H.coll, 0.78); pts = [(sx * 1.02, -0.02, 0.76), (sx * 1.16, -0.45, 0.4), (sx * 0.92, -0.66, -0.4), (sx * 0.36, -0.78, -0.74)]
            for i in range(3):
                a, b = Vector(pts[i]), Vector(pts[i + 1]); d = b - a; c = cyl(f"hk_tb{sx}{i}", 0.045, d.length * 1.05, tuple((a + b) / 2), mat("hk_tube", hexc("#ffffff"), 0.3), 8, parent=h, coll=H.coll); c.rotation_mode = "QUATERNION"; c.rotation_quaternion = d.to_track_quat("Z", "Y")
    if loot:
        H.bag = bag("hkbag", parent=H.shR, loc=(0, 0, -2.75), s=0.8); H.pose(t0, armR=(8, 20))
    return H


def spooky(t0, t1, p=BK, rot=180.0, teeth=False, cuc=True, glass=True):
    """Grandma at bedtime: green mud mask, cucumber slices, curlers, pink robe, bunny slippers, teeth in a glass."""
    G = granny(t0, t1, "neutral", p, rot, shirt="#ff8fc0", pants="#ff8fc0", extras=()); Mg = hexc("#58b84a"); G.face_mat.node_tree.nodes["Skin"].outputs[0].default_value = (*Mg, 1); G.face(t0, eyes="wide", mouth="wavy")
    cl = G.coll; Mc = mat("curl", hexc("#ff4f9a"), 0.4); Mw = mat("robe_w", hexc("#fff2f8"), 0.9)
    for j, (y, z) in enumerate(((-0.42, 0.66), (0.0, 0.86), (0.42, 0.72))):
        for i, x in enumerate((-0.42, 0.0, 0.42)):
            c = cyl(f"cu{j}{i}", 0.2, 0.38, (x * (1.05 if j != 1 else 1.0), y, z - abs(x) * 0.3), Mc, 14, rot=(0, 90, 0), parent=G.head, coll=cl, bev=0.03)
            cyl(f"cuh{j}{i}", 0.21, 0.12, (x * (1.05 if j != 1 else 1.0), y, z - abs(x) * 0.3), mat("curl_h", hexc("#dcdcdc"), 0.8), 14, rot=(0, 90, 0), parent=G.head, coll=cl)
    box("rb_v", (0.34, 0.08, 2.0), (0, -0.53, 1.0), Mw, 0.04, parent=G.hip, coll=cl); box("rb_c", (1.5, 1.1, 0.22), (0, 0, 1.96), Mw, 0.08, parent=G.hip, coll=cl); box("rb_b", (2.1, 1.1, 0.22), (0, 0, 0.35), mat("robe_b", hexc("#e0408a"), 0.7), 0.05, parent=G.hip, coll=cl)
    for hp in (G.hpL, G.hpR):
        box("bs" + hp.name, (1.12, 1.6, 0.55), (0, -0.3, -1.74), Mw, 0.2, parent=hp, coll=cl)
        for sx in (-1, 1):
            box(f"be{hp.name}{sx}", (0.2, 0.12, 0.62), (sx * 0.22, -0.35, -1.25), Mw, 0.06, parent=hp, coll=cl, rot=(-18, sx * 10, 0)); sphere(f"by{hp.name}{sx}", 0.07, (sx * 0.24, -1.08, -1.62), mat("bs_k", hexc("#111111"), 0.3), parent=hp, coll=cl, seg=8)
        sphere("bn" + hp.name, 0.09, (0, -1.12, -1.76), mat("bs_p", hexc("#ff5a90"), 0.4), parent=hp, coll=cl, seg=8)
    G.cuc = []
    if cuc:
        for sx in (-1, 1):
            c = empty(f"cc{sx}", (sx * 0.25, -0.66, 0.12), parent=G.head, coll=cl, rot=(0, 0, sx * 16)); cyl(f"cca{sx}", 0.2, 0.07, (0, 0, 0), mat("cuc_o", hexc("#2f7a2c"), 0.4), 24, rot=(90, 0, 0), parent=c, coll=cl); cyl(f"ccb{sx}", 0.175, 0.08, (0, 0, 0), mat("cuc_i", hexc("#d8f2a4"), 0.4), 24, rot=(90, 0, 0), parent=c, coll=cl)
            for k in range(6):
                a = k / 6 * math.tau; sphere(f"ccs{sx}{k}", 0.022, (math.cos(a) * 0.085, -0.045, math.sin(a) * 0.085), mat("cuc_s", hexc("#8fae58"), 0.5), parent=c, coll=cl, seg=6)
            G.cuc.append(c)
    return G


def dentures(name, loc, parent=None, coll=None, s=1.0):
    """False teeth in a glass of water."""
    r = empty(name, loc, parent=parent, coll=coll); r.scale = (s,) * 3; cyl(name + "g", 0.62, 1.5, (0, 0, 0), mat("dn_g", (0.75, 0.92, 1.0), 0.05, alpha=0.25), 28, parent=r, coll=coll)
    Mp, Mw = mat("gum", hexc("#ff6f8c"), 0.35), mat("tooth", hexc("#ffffff"), 0.2)
    for sg in (-1, 1):
        for i in range(7):
            a = math.radians(-66 + i * 22); x, y = math.sin(a) * 0.42, -math.cos(a) * 0.36
            sphere(f"{name}p{sg}{i}", 0.12, (x, y, sg * 0.3), Mp, parent=r, coll=coll, seg=10); box(f"{name}t{sg}{i}", (0.13, 0.09, 0.2), (x, y - 0.03, sg * 0.14), Mw, 0.03, parent=r, coll=coll, rot=(0, 0, math.degrees(a)))
    return r


def soup(name, t0, t1, src, n=16, seed=2, col="#ff8a1c", up_=2.4, spread=2.2):
    """Soda drops bursting from src and falling (keys from t0 to t1)."""
    rnd = random.Random(seed); M = mat("soda" + col, hexc(col), 0.1, emit=hexc(col), estr=0.3)
    for i in range(n):
        o = sphere(f"{name}{i}", rnd.uniform(0.09, 0.24), tuple(src), M, (1, 1, 1.2), seg=10); arc(o, t0, t1, src, (src[0] + rnd.uniform(-spread, spread), src[1] + rnd.uniform(-spread, spread * 0.4), 0.1), up_ * rnd.uniform(0.6, 1.2), n=6)


# ------------------------------------------------------------------ sets
def bankst():
    town_scene(); W.sun(4.2, rot=(48, 0, 205)); return bank()


def bankin():
    """Bank hall: double doors in the back wall, vault on the right, teller counter on the left."""
    world((0.95, 0.95, 1.0), 0.5); box("bi_f", (40, 34, 0.4), (0, 0, -0.2), checker_mat("bi_floor", "#f3efe4", "#c9b98f", 5.0, 0.25), 0); Mw = mat("bi_w", hexc("#e6efe4"), 0.85); Mg = mat("bi_g", hexc("#2f8f5a"), 0.6)
    for sx in (-1, 1):
        box(f"bi_b{sx}", (17.4, 0.5, 15), (sx * 11.2, 8, 7.5), Mw, 0); box(f"bi_s{sx}", (0.5, 34, 15), (sx * 13, -6, 7.5), Mw, 0)
    box("bi_bt", (6, 0.5, 7.4), (0, 8, 11.4), Mw, 0); box("bi_tr", (40, 0.7, 0.8), (0, 7.8, 9.4), Mg, 0.04); card("bi_out", 14, 12, (0, 12, 6), mat("bi_sky", (0.6, 0.82, 1.0), emit=(0.6, 0.82, 1.0), estr=1.5), "-Y")
    card("bi_sign", 7.4, 2.1, (0, 7.66, 11.7), img_mat("bank_sign", os.path.join(TEX, "bank_sign.png"), 0.5), "-Y")
    Md = mat("bank_door", hexc("#7a4a2a"), 0.45); Mk = mat("gold_k", hexc("#ffc62a"), 0.25, metal=0.8); drs = []
    for sx in (-1, 1):
        h = empty(f"bi_h{sx}", (sx * 2.5, 7.8, 0)); box(f"bi_d{sx}", (2.45, 0.3, 7.6), (-sx * 1.24, 0, 3.8), Md, 0.05, parent=h); box(f"bi_dw{sx}", (1.5, 0.36, 2.6), (-sx * 1.24, 0, 5.4), mat("win_blue", hexc("#9fd3f2"), 0.1, emit=hexc("#9fd3f2"), estr=0.4), 0.05, parent=h); cyl(f"bi_k{sx}", 0.1, 1.3, (-sx * 2.15, -0.35, 3.6), Mk, 12, parent=h); drs.append(h)
    Mc = wood("wood_cab", "#6e4229", "#a06a45", 2.0); box("bi_c", (3, 12, 3.7), (-10.4, 0, 1.85), Mc, 0.06); box("bi_ct", (3.4, 12.4, 0.3), (-10.4, 0, 3.8), mat("bi_mar", hexc("#fbfbf6"), 0.2), 0.05)
    cyl("bi_v", 3.2, 0.7, (8.6, 7.5, 4.2), mat("bi_vm", hexc("#9aa3ae"), 0.25, metal=0.8), 40, rot=(90, 0, 0), bev=0.08); cyl("bi_v2", 2.6, 0.9, (8.6, 7.4, 4.2), mat("bi_vm2", hexc("#c4ccd6"), 0.2, metal=0.8), 40, rot=(90, 0, 0), bev=0.08)
    for k in range(3):
        box(f"bi_vh{k}", (2.6, 0.18, 0.18), (8.6, 6.75, 4.2), Mk, 0.04, rot=(0, k * 60, 0))
    light("bi_key", "AREA", (-4, -13, 13), 7500, (1.0, 0.97, 0.92), 11, target=(0, 2, 4)); light("bi_fill", "AREA", (10, -8, 8), 2000, (0.9, 0.95, 1.0), 7, target=(0, 2, 4))
    return drs


def swing(drs, t, a0=0, a1=105):
    for sx, h in zip((-1, 1), drs):
        krot(h, t, rz=-sx * a0); krot(h, t + 0.16, rz=-sx * a1 * 1.12); krot(h, t + 0.28, rz=-sx * a1)


def net(name, loc, w_=6.0, n=9):
    r = empty(name, loc); M = mat("net_r", hexc("#8a5a2a"), 0.8)
    for i in range(n):
        x = -w_ / 2 + w_ * i / (n - 1)
        for ax in (0, 1):
            for j in range(n - 1):
                y0 = -w_ / 2 + w_ * j / (n - 1); y1 = y0 + w_ / (n - 1); z = lambda a, b: -1.0 * ((a / (w_ / 2)) ** 2 + (b / (w_ / 2)) ** 2) * 1.3
                a, b = (Vector((x, y0, z(x, y0))), Vector((x, y1, z(x, y1)))) if ax else (Vector((y0, x, z(y0, x))), Vector((y1, x, z(y1, x)))); d = b - a
                c = cyl(f"{name}{ax}{i}{j}", 0.06, d.length, tuple((a + b) / 2), M, 6, parent=r); c.rotation_mode = "QUATERNION"; c.rotation_quaternion = d.to_track_quat("Z", "Y")
    return r


def bush(name, loc, s=1.0):
    r = empty(name, loc); r.scale = (s,) * 3; M = mat("bush", hexc("#3f8f3a"), 0.9)
    for i, (x, y, z, q) in enumerate(((-1.5, 0, 1.0, 1.4), (0, 0, 1.5, 1.8), (1.5, 0, 1.0, 1.4), (0, -0.8, 0.8, 1.3), (-0.8, -0.5, 1.0, 1.2), (0.9, -0.5, 1.0, 1.2))):
        sphere(f"{name}{i}", q, (x, y, z), M, parent=r, seg=18)
    return r


def ghost(name, loc, rot=0.0, s=1.0):
    r = empty(name, loc, rot=(0, 0, rot)); r.scale = (s,) * 3; M = mat("sheet", hexc("#f6f6ff"), 0.8, emit=(1, 1, 1), estr=0.08); Mk = mat("gh_k", hexc("#111118"), 0.6)
    sphere(name + "h", 1.15, (0, 0, 4.4), M, parent=r, seg=26); cyl(name + "b", 1.6, 4.2, (0, 0, 2.3), M, 26, r2=1.14, parent=r)
    for sx in (-1, 1):
        sphere(f"{name}e{sx}", 0.24, (sx * 0.4, -1.02, 4.6), Mk, (1, 0.4, 1.4), parent=r, seg=14); sphere(f"{name}a{sx}", 0.62, (sx * 1.6, -0.8, 3.8), M, (1, 1.5, 0.8), parent=r, seg=16)
    sphere(name + "m", 0.3, (0, -1.12, 3.95), Mk, (1, 0.4, 1.3), parent=r, seg=14)
    return r


def sit_table(z=2.3, col="#2f5fd0"):
    box("tb", (9, 2.6, 0.3), (0, -2.2, z), mat("tbc", hexc(col), 0.7), 0.05); box("tbf", (8.8, 0.15, z - 0.2), (0, -3.3, z / 2), mat("tbc", hexc(col), 0.7), 0.02)


def bingo_hall():
    world((0.95, 0.93, 1.0), 0.5); box("bh_f", (40, 34, 0.4), (0, 0, -0.2), mat("bh_fl", hexc("#b98252"), 0.6), 0); box("bh_w", (40, 0.5, 30), (0, 8, 15), mat("bh_wl", hexc("#ff9f8a"), 0.85), 0); label3d("bh_l", "BINGO", (0, 7.4, 9.6), 2.7, "#ffe14a")
    for i in range(16):
        c = ("#4aa5e8", "#f2c14e", "#63c06a", "#ffffff")[i % 4]; sphere(f"bh_b{i}", 0.6, (-9 + i * 1.2, 7.2, 13.0 + math.sin(i * 0.8) * 0.5), mat("bl" + c, hexc(c), 0.3), seg=14)
    light("bh_k", "AREA", (-4, -13, 13), 6800, (1.0, 0.97, 0.92), 10, target=(0, 0, 4)); light("bh_f2", "AREA", (10, -8, 8), 1800, (0.9, 0.95, 1.0), 7, target=(0, 0, 4)); sit_table()


def bcard(name, loc, rot, parent=None, s=1.0):
    return card(name, 1.6 * s, 1.92 * s, loc, img_mat("bingo_card", os.path.join(TEX, "bingo_card.png"), 0.5), "-Y", parent=parent)


# ================================================================== HOOK (frame 0 continues the last shot: the rewind)
def soda_eddie(t0, t1, expr="gasp"):
    street(); E = ed(t0, t1, expr, ST, 0); c = can("sc", (0, 0, -1.95), E.shR, E.coll, 1.0, (100, 0, 0)); E.pose(t0, armR=(100, 0), armL=(30, 50)); return E


@S(1, 0, 3, "HOOK: the rewind - soda flies back into the can, the bus drives backwards")
def s01(t0, t1):
    tr = t0 + 0.0; E = soda_eddie(t0 - 1.6, t1); b = bus("bs", (0, -24, 0), (0, 0, 0), 1.0); b.location[0] = -16; b.keyframe_insert("location", frame=F(t0 - 1.2)); b.location[0] = 5; b.keyframe_insert("location", frame=F(t0 + 0.01)); set_interp(b, "location", F(t0 - 1.2), "LINEAR")
    soup("sd", t0 - 0.75, t0 + 0.05, (-1.5, -36.0, 4.7), 26, up_=2.6, spread=3.0); K = townie(7, t0, t1, "gasp"); K.walk(t0 - 1.2, t0 + 0.02, (7, -29, 0), (3.6, -30, 0), rate=2.6)
    hic(E, t0 - 0.35, 1.3, 0.7, False); [E.pose(t0 - 0.35 + d, armR=(100, 0), armL=(30, 50)) for d in (0.06, 0.2, 0.3)]; E.pose(t0 + 0.02, hipz=0.5, head=(0, -22, 0)); rewind_all(tr, 1.3, t1 - t0 + 0.3)
    cam = Cam(); cam.push(t0, t1, (-0.3, -34.6, 4.4), 9.4, 11.6, yaw=6, pitch=-3, lens=24, fstop=8, yaw1=-4); cam.crash(t0, 29, 24, 0.2); cam.handheld(1.6); hud(cam, t0, t1)
    sfx(0.0, "hic"); rw(0.06); sfx(0.02, "whoosh", 0.7)


@S(2, 3, 7, "every time you hiccup: a businessman mid sip, HIC")
def s02(t0, t1):
    street(); th = T(6); M = townie(12, t0, t1, "smile", shirt="#2f3f6a", hair="slick", face="mustache"); M.pose(t0, loc=ST, rot=-6, armR=(20, 10)); M.face(t0 + 0.12, "sus"); hic(M, th, 1.4, 0.8)
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.4), 9.0, 7.4, yaw=-10, pitch=0, lens=24, fstop=6); cam.crash(th, 24, 28, 0.08); cam.handheld(1.3)


@S(3, 7, 12, "time jumps back five seconds: giant clock spins backwards, everybody walks backwards")
def s03(t0, t1):
    street(); clock("ck", (0, -25, 8.0), 4.6, t0, t1, turns=2.4)
    for i, (x, y, d) in enumerate(((-3.4, -33, 1), (-1.0, -37, -1), (1.6, -33.5, 1), (4.2, -36.4, -1))):
        K = townie(30 + i * 3, t0, t1, ("gasp", "shock", "terror", "gasp")[i]); K.walk(t0 - 1.5, t0, (x - d * 1.5, y, 0), (x + d * 1.5, y, 0), rate=3.0)
    c = W.car("cr", (9, -29.5, 0), "#ff5a3a", rot=90); c.location[0] = -14; c.keyframe_insert("location", frame=F(t0 - 1.5)); c.location[0] = 8; c.keyframe_insert("location", frame=F(t0)); set_interp(c, "location", F(t0 - 1.5), "LINEAR")
    rewind_keep("ck", t0, 1.0, t1 - t0 + 0.2)
    cam = Cam(); ck(cam, t0, (2.4, -52, 3.0), (0, -30, 6.0), 20, 16); ck(cam, t1, (-1.2, -49.6, 3.6), (0, -30, 6.2), 20, 16); cam.handheld(1.2); hud(cam, t0, t1)
    rw(t0); sfx(t0 + 0.4, "snap", 0.4); sfx(T(10), "ding", 0.6)


def rewind_keep(prefix, t, speed, dur):
    """rewind_all, but objects whose name starts with prefix keep their own animation."""
    keep = {}
    for o in D.objects:
        if o.name.startswith(prefix) and o.animation_data and o.animation_data.action:
            keep[o.name] = o.animation_data.action; o.animation_data.action = None
    rewind_all(t, speed, dur)
    for n, a in keep.items():
        D.objects[n].animation_data.action = a
        try:
            if D.objects[n].animation_data.action_slot is None:
                D.objects[n].animation_data.action_slot = a.slots[0]
        except Exception:
            pass


@S(4, 12, 16, "And my grandma just beat: sweet Grandma, knitting, cracks a grin")
def s04(t0, t1):
    street(); G = granny(t0, t1, "smile", ST, 0); G.pose(t0, armL=(78, -20), armR=(78, -20)); t, k = t0, 0
    for i, a in enumerate((-30, 30)):
        cyl(f"kn{i}", 0.06, 2.0, (0.4 * (-1) ** i, -36.0, 3.3), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 8, rot=(20, a, 0))
    box("scarf", (0.95, 0.14, 1.9), (0, -36.0, 2.2), checker_mat("scf", "#ff4f7a", "#ffd23a", 3.0), 0.05); sphere("yarn", 0.55, (2.0, -36.0, 0.55), mat("yarn", hexc("#ff4f7a"), 0.9), seg=18)
    while t < t1:
        G.pose(t, armL=(78 + 8 * (-1) ** k, -20), armR=(78 - 8 * (-1) ** k, -20)); t += 0.12; k += 1
    G.face(T(15), "wink")
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.1), 9.6, 8.0, yaw=8, pitch=2, lens=25, fstop=6); cam.handheld(0.9)
    sfx(T(15), "ding", 0.6); sfx(t0 + 0.1, "clink", 0.4)


@S(5, 16, 20, "a bank robber: Hank, low angle, money raining, bank behind")
def s05(t0, t1):
    bankst(); H = hank(t0, t1, "smug", (0, -50, 0), 180); H.act(t0, "cheer", armL=(60, 80), armR=(30, 40)); H.face(t0, eyes="angry", mouth="grin"); money_rain("m5", (0, -53, 1), t0, t1 + 0.4, 16, 6, 9, 2)
    cam = Cam(); ck(cam, t0, (2.0, -36.5, 1.4), (0, -51, 5.6), 21, 12); ck(cam, t1, (1.0, -38, 1.4), (0, -51, 5.7), 21, 12); cam.crash(t0, 17, 21, 0.14); cam.handheld(1.3)
    sfx(t0, "boom", 0.8); sfx(t0 + 0.06, "cashier", 0.5)


@S(6, 20, 23, "with her face!: over curlers and a pink robe, Hank screaming at something we can't see")
def s06(t0, t1):
    bankst(); H = hank(t0, t1, "panic", (1.3, -51.5, 0), 180); flail(H, t0, t1, 9); H.face(t0, eyes="terror", mouth="scream"); G = spooky(t0, t1, (-1.35, -45.6, 0), 0); G.pose(t0, rot=8)
    cam = Cam(); ck(cam, t0, (-0.6, -38.0, 5.4), (-0.4, -51, 5.0), 22, 14); ck(cam, t1, (-0.4, -38.8, 5.4), (0.0, -51, 5.2), 22, 14); cam.crash(T(22), 22, 27, 0.1); cam.handheld(2.0)
    sfx(t0, "zombie", 0.5); sfx(T(22), "gasp", 0.9); sfx(T(22), "boom", 0.6)


# ================================================================== RULE
def cone_kid(t0, t1, t_drop, t_hit):
    """A little kid whose ice-cream scoop slides off the cone and splats."""
    street(); K = townie(21, t0, t1, "happy", hair="messy", hair_color="#e0a040", shirt="#ff5a8a", scale=0.82); K.pose(t0, loc=(0, -34, 0), rot=0, armR=(96, 6), armL=(10, 10))
    c = empty("cone", (0, -0.35, -2.0), parent=K.shR, coll=K.coll, rot=(-96, 0, 0)); c.rotation_euler = (math.radians(96), 0, 0); cyl("cone1", 0.05, 1.2, (0, 0, 0.1), mat("cone", hexc("#d99a4a"), 0.7), 18, r2=0.42, parent=c, coll=K.coll)
    bpy.context.view_layer.update(); p = c.matrix_world @ Vector((0, 0, 0.95)); M = mat("scoop", hexc("#ff9ad0"), 0.6); s = sphere("scoop", 0.5, tuple(p), M, seg=22); sphere("chry", 0.14, (0, 0, 0.5), mat("cherry", hexc("#d9202a"), 0.25), parent=s, seg=10)
    s.keyframe_insert("location", frame=F(t0)); s.keyframe_insert("scale", frame=F(t0)); s.keyframe_insert("location", frame=F(t_drop)); s.location = (p.x + 0.2, p.y - 0.8, 0.4); s.keyframe_insert("location", frame=F(t_hit)); set_interp(s, "location", F(t_drop), "BEZIER", "EASE_IN"); s.keyframe_insert("scale", frame=F(t_hit)); s.scale = (1.9, 1.9, 0.34); s.location[2] = 0.18; s.keyframe_insert("scale", frame=F(t_hit + 0.07)); s.keyframe_insert("location", frame=F(t_hit + 0.07))
    K.face(t_drop + 0.05, "gasp"); K.look(t_drop, 0, 22); K.face(t_hit + 0.05, "cry"); return K


@S(7, 23, 28, "You see, one little hic: the scoop falls, the kid hiccups")
def s07(t0, t1):
    td = t0 + 0.12; K = cone_kid(t0, t1, td, td + 0.36); th = T(27); hic(K, th, 1.3)
    cam = Cam(); cam.push(t0, t1, (-0.3, -34.6, 2.7), 11.0, 9.6, yaw=-6, pitch=6, lens=24, fstop=8, yaw1=0); cam.crash(th, 24, 27, 0.08); cam.handheld(1.0)
    sfx(td + 0.36, "splat")


@S(8, 28, 31, "and everything rewinds: the scoop flies back onto the cone, birds and a car go backwards")
def s08(t0, t1):
    K = cone_kid(t0 - 1.4, t1, t0 - 0.62, t0 - 0.2); c = W.car("cr", (0, -26, 0), "#3a8bff", rot=90); c.location[0] = -13; c.keyframe_insert("location", frame=F(t0 - 1.2)); c.location[0] = 9; c.keyframe_insert("location", frame=F(t0 + 0.02)); set_interp(c, "location", F(t0 - 1.2), "LINEAR"); J = townie(33, t0, t1, "shock"); J.run(t0 - 1.2, t0 + 0.02, (-9, -30, 0), (4.5, -30, 0)); rewind_all(t0, 1.25, t1 - t0 + 0.2); K.face(t0 + 0.75, "joy")
    cam = Cam(); cam.push(t0, t1, (-0.3, -34.4, 3.0), 12.6, 11.4, yaw=6, pitch=5, lens=23, fstop=12, yaw1=-4); cam.handheld(1.3); hud(cam, t0, t1)
    rw(t0)


# ================================================================== EXAMPLES
def cakeobj(name, loc, s=0.8):
    r = empty(name, loc); r.scale = (s,) * 3
    for k, (rr, c) in enumerate(((1.35, "#ff9ac8"), (1.0, "#fff4dc"), (0.65, "#7ad0ff"))):
        cyl(f"{name}_l{k}", rr, 0.7, (0, 0, 0.35 + k * 0.7), mat("cake" + c, hexc(c), 0.6), 28, bev=0.1, parent=r)
    for k in range(5):
        a = k / 5 * math.tau; cyl(f"{name}_c{k}", 0.06, 0.5, (math.cos(a) * 0.4, math.sin(a) * 0.4, 2.3), mat("cndl", hexc("#ffffff"), 0.5), 8, parent=r); sphere(f"{name}_f{k}", 0.1, (math.cos(a) * 0.4, math.sin(a) * 0.4, 2.66), mat("cflame", (1, .6, .1), 0.5, emit=(1, .55, .1), estr=5), (1, 1, 1.6), parent=r, seg=8)
    return r


def phat(ch, col="#4aa5e8"):
    cyl("ph" + ch.name, 0.42, 1.0, (0, 0, 1.12), mat("ph" + col, hexc(col), 0.5), 20, r2=0.03, parent=ch.head, coll=ch.coll); sphere("phb" + ch.name, 0.14, (0, 0, 1.62), mat("phb", hexc("#ffe14a"), 0.6), parent=ch.head, coll=ch.coll, seg=10)


def cake_scene(t0, t1, tt, th):
    """Dad trips at tt, the cake hits the kitchen floor at th."""
    kitchen(); clear("k_tbl", "k_tl", "k_plate"); Q = dad3(t0, t1, "joy", (-1.8, 0.5, 0), 30); Q.pose(t0, armL=(82, -6), armR=(82, -6)); E = ed(t0, t1, "joy", (3.4, 0.4, 0), -22); phat(E); E.act(t0, "cheer")
    c = cakeobj("ck1", (-0.6, -1.7, 3.3)); c.keyframe_insert("location", frame=F(t0)); c.keyframe_insert("rotation_euler", frame=F(t0)); c.keyframe_insert("scale", frame=F(t0))
    Q.pose(tt, torso=(0, 0, 0), legL=(0, 0)); Q.pose(tt + 0.14, torso=(0, 24, 0), legL=(-46, 0), armL=(120, 20), armR=(120, 20)); Q.face(tt, "terror"); arc(c, tt, th, (-0.6, -1.7, 3.3), (0.9, -3.2, 0.1), 1.0, (0, 0, 0), 7); c.keyframe_insert("scale", frame=F(th)); c.scale = (1.35, 1.35, 0.22); c.keyframe_insert("scale", frame=F(th + 0.06))
    rnd = random.Random(8)
    for i in range(16):
        o = sphere(f"crm{i}", rnd.uniform(0.12, 0.3), (0.9, -3.2, 0.3), mat("cream", hexc("#fff4dc"), 0.6), seg=10); o.scale = (0.01,) * 3; o.keyframe_insert("scale", frame=F(th - 0.03)); o.scale = (1, 1, 1); o.keyframe_insert("scale", frame=F(th + 0.03)); a = rnd.uniform(0, 6.28); arc(o, th, th + 0.3, (0.9, -3.2, 0.3), (0.9 + math.cos(a) * 2.6, -3.2 + math.sin(a) * 1.4, 0.12), rnd.uniform(0.5, 2.2), n=5)
    E.face(th, "scream"); E.pose(th - 0.02, armL=(170, 30), armR=(170, 30)); E.pose(th + 0.12, armL=(150, 34), armR=(150, 34), head=(0, 14, 0)); return Q, E, c


def clear(*pre):
    for o in list(D.objects):
        if o.name.startswith(pre):
            D.objects.remove(o, do_unlink=True)


@S(9, 31, 34, "My dad dropped: he trips, the cake leaves his hands")
def s09(t0, t1):
    tt = T(33) - 0.05; cake_scene(t0, t1, tt, t1 + 0.2)
    cam = Cam(); cam.push(t0, t1, (0.6, -1, 4.0), 14.6, 13.2, yaw=-6, pitch=3, lens=22, fstop=12); cam.handheld(1.2)
    sfx(tt, "squeak", 0.7); sfx(tt + 0.05, "gasp", 0.8)


@S(10, 34, 37, "my birthday cake: SPLAT, low on the floor")
def s10(t0, t1):
    th = T(35); Q, E, c = cake_scene(t0 - 0.5, t1, th - 0.4, th)
    cam = Cam(); ck(cam, t0, (1.4, -13.5, 1.6), (1.0, -1.5, 3.0), 22, 12); ck(cam, t1, (1.8, -12.6, 1.6), (1.3, -1.5, 2.9), 22, 12); cam.crash(th, 22, 25, 0.08); cam.handheld(1.4)
    sfx(th, "splat")


@S(11, 37, 38, "Hic!: dad hiccups, the cake un-splats")
def s11(t0, t1):
    Q, E, c = cake_scene(t0 - 1.0, t1, t0 - 0.55, t0 - 0.2); hic(Q, t0 - 0.02); rewind_all(t0 + 0.12, 1.5, t1 - t0 + 0.2)
    cam = Cam(); cam.push(t0, t1, (0.4, -1, 3.8), 14.2, 13.2, yaw=4, pitch=3, lens=22, fstop=12); cam.handheld(1.4); hud(cam, t0 + 0.12, t1)
    rw(t0 + 0.14)


@S(12, 38, 41, "He caught it: one hand, hero pose")
def s12(t0, t1):
    kitchen(); clear("k_tbl", "k_tl", "k_plate"); tc = t0 + 0.06; Q = dad3(t0, t1, "smug", (0.1, -1, 0), 14); Q.pose(t0, armR=(60, 40), armL=(20, 40), legL=(24, 6)); Q.pose(tc, armR=(120, 52), torso=(0, 6, -8)); Q.pose(tc + 0.14, armR=(100, 62), torso=(0, 0, -5)); E = ed(t0, t1, "joy", (3.9, -0.6, 0), -14); phat(E); E.jump(t0, 1.0, 0.45, (3.9, -0.6, 0)); E.jump(t0 + 0.5, 1.0, 0.45, (3.9, -0.6, 0))
    bpy.context.view_layer.update(); c = cakeobj("ck1", (-3.1, -1.4, 4.1), 0.7); c.keyframe_insert("location", frame=F(tc + 0.14)); c.location = (-2.9, -1.6, 5.4); c.keyframe_insert("location", frame=F(t0)); c.location = (-3.1, -1.4, 3.9); c.keyframe_insert("location", frame=F(tc + 0.06)); Q.pose(tc + 0.14, armR=(30, 86)); sparkle("sp12", (-2.9, -2.6, 5.4), tc + 0.12, 0.7)
    cam = Cam(); cam.push(t0, t1, (0.2, -1, 4.2), 15.4, 14.2, yaw=-4, pitch=1, lens=22, fstop=12); cam.handheld(1.0)
    sfx(tc, "place"); sfx(tc + 0.12, "sparkle", 0.7); sfx(tc + 0.2, "cheer", 0.5)


@S(13, 41, 45, "Grandma lost at bingo: the man beside her wins, she fumes")
def s13(t0, t1):
    bingo_hall(); G = granny(t0, t1, "angry", (-1.7, -0.2, 0), 6); G.act(t0, "cross"); tl = T(44); P = pickle(t0, t1, "joy", False); P.pose(t0, loc=(2.7, 0.4, 0), rot=-8); P.act(t0 + 0.05, "cheer"); laugh(P, t0, t1, belly=False); P.pose(t0 + 0.05, armL=(165, 25), armR=(165, 25)); bcard("bc1", (-1.7, -2.7, 2.62), 0).rotation_euler = (math.radians(20), 0, 0); G.face(tl, "furious"); G.shake(T(42), 3, 14)
    cam = Cam(); cam.push(t0, t1, (0.1, -1, 4.5), 13.0, 11.4, yaw=6, pitch=4, lens=22, fstop=11, yaw1=-3); cam.handheld(1.0)
    sfx(t0 + 0.1, "cheer", 0.5); sfx(tl, "buzzer", 0.5)


@S(14, 45, 46, "Hic!: Grandma, close")
def s14(t0, t1):
    bingo_hall(); G = granny(t0, t1, "smug", (0, -0.2, 0), 0); hic(G, t0 + 0.02, 1.3, 0.6)
    cam = Cam(); cam.push(t0, t1, (0, -0.4, 4.7), 7.0, 6.2, yaw=8, pitch=0, lens=25, fstop=6); cam.crash(t0, 21, 25, 0.1); cam.handheld(1.2); hud(cam, t0 + 0.16, t1)
    rw(t0 + 0.15)


@S(15, 46, 47, "Bingo!: up on the table, confetti, the man stunned")
def s15(t0, t1):
    bingo_hall(); G = granny(t0, t1, "joy", (-0.8, -2.2, 2.45), 0); G.pose(t0, armL=(5, 138), armR=(5, 138))
    for tt, z in ((t0, 2.45), (t0 + 0.2, 3.7), (t0 + 0.42, 2.45), (t0 + 0.6, 3.4), (t0 + 0.8, 2.45)):
        G.pose(tt, loc=(-0.8, -2.2, z))
    c = bcard("bc2", (0, -0.6, -2.2), 0, None, 0.9); c.parent = G.shR; c.rotation_euler = (math.radians(-90), 0, 0); P = pickle(t0, t1, "shock", False); P.pose(t0, loc=(3.0, 0.6, 0), rot=-14); confetti("cf15", (0, -3, 9), (6, 3, 4), t0, 1.4, 50, 3)
    cam = Cam(); cam.push(t0, t1, (0.2, -1.6, 5.9), 15.0, 13.8, yaw=-4, pitch=-1, lens=21, fstop=12); cam.handheld(1.6)
    sfx(t0, "cheer"); sfx(t0 + 0.05, "confetti", 0.8)


def mathclass(t0, t1, kids=5, beards=False):
    R, ks = class_scene(t0, t1, kids, board="chalk_math.png"); K = townie(21, t0, t1, "worried", hair="messy", hair_color="#e0a040", shirt="#ff5a8a"); W.sit(K, t0, E_DESK); return R, ks, K


@S(16, 47, 51, "And one kid got the: a kid in the front row, first hiccup")
def s16(t0, t1):
    street_class(t0, t1); K = townie(21, t0, t1, "worried", hair="messy", hair_color="#e0a040", shirt="#ff5a8a"); K.pose(t0, loc=(0, 2, 0), rot=0, legL=(82, 4), legR=(82, 4), armL=(70, 6), armR=(70, 6)); desk1(0, 0.0); th = T(49); hic(K, th, 1.2, 0.6); K.pose(th + 0.3, armL=(70, 6), armR=(70, 6)); K.face(th + 0.3, "scared")
    for i, x in enumerate((-3.9, 3.9)):
        a = townie(40 + i, t0, t1, "bored"); a.pose(t0, loc=(x, 4, 0), rot=0, legL=(82, 4), legR=(82, 4), armL=(70, 6), armR=(70, 6)); desk1(x, 2.0, i + 1); a.look(th + 0.1, -40 if x > 0 else 40, 4); a.face(th + 0.1, "shock")
    cam = Cam(); cam.push(t0, t1, (0, 1.4, 3.9), 13.0, 11.2, yaw=-6, pitch=5, lens=23, fstop=9); cam.crash(th, 23, 26, 0.08); cam.handheld(1.0)


def street_class(t0, t1):
    """Back-of-the-room set: kids face -Y, posters behind."""
    world((0.9, 0.92, 1.0), 0.5); box("sc_f", (40, 40, 0.4), (0, 0, -0.2), tiles("cd_floor", "#d8d2c6", "#b8b0a2", 0.35, 1.0, 1.0, 0.4, axis="XY"), 0); box("sc_w", (40, 0.5, 16), (0, 9, 8), mat("cd_wall2", hexc("#ffe3a8"), 0.85), 0); box("sc_w2", (40, 0.6, 3.6), (0, 8.9, 1.8), mat("cd_wall3", hexc("#4fa7d8"), 0.8), 0)
    card("sc_p", 3.4, 4.3, (5.8, 8.7, 8.4), img_mat("poster", os.path.join(TEX, "poster.png"), 0.6), "-Y"); clock("wc", (-4.6, 8.4, 9.4), 1.5, t0, t1, turns=2.0)
    light("sc_k", "AREA", (-4, -13, 13), 6500, (1.0, 0.97, 0.92), 10, target=(0, 2, 3)); light("sc_f2", "AREA", (10, -8, 8), 1700, (0.9, 0.95, 1.0), 7, target=(0, 2, 3))


def desk1(x, y, i=0):
    box(f"dk{i}", (3.4, 1.9, 0.22), (x, y - 0.6, 2.75), wood("wood_desk", "#8a5634", "#c48a58", 1.5), 0.03)
    for sx in (-1, 1):
        box(f"dkl{i}{sx}", (0.14, 1.6, 2.7), (x + sx * 1.5, y - 0.6, 1.35), mat("desk_leg", hexc("#3a3a3a"), 0.4, metal=0.6), 0)
    box(f"dks{i}", (2, 1.8, 1.4), (x, y + 2.2, 0.95), mat("chair_blue", hexc("#2a5fd0"), 0.4), 0.05)


@S(17, 51, 56, "hiccups in math class: teacher at the board, jerked back to the same sum again and again")
def s17(t0, t1):
    R, ks = class_scene(t0, t1, 0, board="chalk_math.png"); clear("cd_tdesk"); H = teach(t0, t1, "talk", (2.0, 10.6, 0), 10); ts = [t0, t0 + (t1 - t0) * 0.36, t0 + (t1 - t0) * 0.7, t1 + 0.1]
    for i in range(3):
        a, b = ts[i], ts[i + 1]; H.pose(a, loc=(2.0, 10.6, 0), rot=30, armR=(10, 10)); H.pose(a + 0.1, armR=(150, 20)); H.pose(b - 0.05, loc=(-3.6, 10.6, 0), rot=-24, armR=(120, 30)); H.pose(b - 0.02, loc=(-3.6, 10.6, 0))
        if i:
            sfx(a, "hic", 0.8); rw(a + 0.03, 0.6)
    H.face(ts[1], "confused"); H.face(ts[2], "furious")
    cam = Cam(); cam.push(t0, t1, (-0.8, 11, 5.4), 15.2, 14.2, yaw=0, pitch=1, lens=22, fstop=12); cam.handheld(1.0)
    hud(cam, ts[1] - 0.02, ts[1] + 0.16)


@S(18, 56, 58, "That Monday: calendar pages tear off, all of them MONDAY")
def s18(t0, t1):
    street_class(t0, t1); clear("wc", "sc_p"); box("cal_b", (6.4, 0.3, 7.4), (0, 1, 5.4), mat("cal_r", hexc("#d9302a"), 0.5), 0.1); M = img_mat("cal_mon", os.path.join(TEX, "cal_monday.png"), 0.6)
    for i in range(4):
        c = card(f"cal{i}", 5.8, 6.2, (0, 0.8 - 0.03 * (4 - i), 5.0), M, "-Y")
        if i < 3:
            t = t0 + 0.05 + (2 - i) * 0.0 + i * 0.17; c.location[1] = 0.8 - 0.03 * (4 - i); c.keyframe_insert("location", frame=F(t)); c.keyframe_insert("rotation_euler", frame=F(t)); c.location = (3.5 - i * 3, -4.5, -1.5); c.rotation_euler = (math.radians(20), math.radians(60 - i * 50), 0.6); c.keyframe_insert("location", frame=F(t + 0.4)); c.keyframe_insert("rotation_euler", frame=F(t + 0.4)); sfx(t, "paper", 0.8)
    cam = Cam(); cam.push(t0, t1, (0, 0.8, 5.2), 12.8, 11.6, yaw=6, pitch=0, lens=23, fstop=12); cam.handheld(1.1)


@S(19, 58, 61, "lasted three weeks: the whole class has grown long white beards")
def s19(t0, t1):
    street_class(t0, t1)
    for i, (x, y) in enumerate(((0, 2), (-3.5, 4), (3.5, 4))):
        K = townie((21, 40, 41)[i], t0, t1, "sleepy", **(dict(hair="messy", hair_color="#e0a040", shirt="#ff5a8a") if i == 0 else {})); K.pose(t0, loc=(x, y, 0), rot=0, legL=(82, 4), legR=(82, 4), armL=(60, 10), armR=(60, 10), head=(0, 8, (-8, 10, -10)[i])); desk1(x, y - 2, i); K.face(t0, eyes="half", mouth="flat")
        Mb = mat("beard_w", hexc("#f4f2ec"), 0.9); rnd = random.Random(i)
        for k in range(26):
            u = k / 25; a = rnd.uniform(-1, 1); sphere(f"brd{i}{k}", 0.24 * (1 - u * 0.45), (a * 0.42 * (1 - u * 0.8), -0.62 - 0.32 * math.sin(u * 3) - u * 0.5, -0.42 - u * 2.0), Mb, parent=K.head, coll=K.coll, seg=10)
        for sx in (-1, 1):
            sphere(f"mst{i}{sx}", 0.13, (sx * 0.14, -0.66, -0.12), Mb, (1.5, 0.8, 0.7), parent=K.head, coll=K.coll, seg=10)
    fl = sphere("web", 0.12, (0, 0, 0), mat("flyk", hexc("#111111"), 0.4), seg=8);
    for k in range(9):
        fl.location = (-3 + 6 * k / 8, -1.5, 5.6 + math.sin(k * 2.1) * 0.6); fl.keyframe_insert("location", frame=F(t0 + (t1 - t0) * k / 8))
    hic(D_K(21), T(60), 1.0, 0.4)
    cam = Cam(); cam.push(t0, t1, (0, 2, 3.8), 14.6, 13.0, yaw=5, pitch=4, lens=22, fstop=12); cam.handheld(0.8)
    sfx(t0, "crickets", 0.7)


def D_K(i):
    return chars.CHARS[f"Kid{i}"]


# ================================================================== THE CURE
@S(20, 61, 65, "There's only one cure: Eddie, one finger up")
def s20(t0, t1):
    street(); E = ed(t0, t1, "smug", ST, 8); lips(E, t0, t1); E.pose(t0, armR=(20, 10)); tu = T(63); E.pose(tu - 0.05, armR=(60, 8)); E.pose(tu + 0.08, armR=(158, 22)); E.pose(tu + 0.16, armR=(150, 20))
    label3d("n1", "1", (2.3, -32, 7.9), 2.6, "#ffe14a")
    cam = Cam(); cam.push(t0, t1, up(ST, 4.7), 9.0, 7.6, yaw=-6, pitch=-2, lens=25, fstop=7); cam.handheld(0.9); sfx(tu, "ding", 0.7)


@S(21, 65, 70, "Somebody has to scare you: hiccuping Leo, a ghost rises behind him, BOO")
def s21(t0, t1):
    street(); L = leo2(t0, t1, "worried", (-0.8, -35.4, 0), 0); hic(L, T(65) + 0.04, 1.0); tb = T(68); g = ghost("gh", (2.2, -31.5, -5.5), 0, 1.15); g.keyframe_insert("location", frame=F(t0 + 0.2)); g.location[2] = 0.6; g.keyframe_insert("location", frame=F(tb)); g.location = (1.5, -32.6, 0.0); g.keyframe_insert("location", frame=F(tb + 0.12)); noise(g, "rotation_euler", 1, 0.2, 5)
    L.face(tb + 0.03, "scream"); L.pose(tb, loc=(-0.8, -35.4, 0)); L.pose(tb + 0.14, loc=(-1.6, -36.2, 1.9), armL=(150, 50), armR=(150, 50), legL=(40, 24), legR=(-20, 24)); L.pose(tb + 0.45, loc=(-1.9, -36.4, 0), legL=(0, 6), legR=(0, 6)); label3d("bo", "BOO!", (0.3, -29, 9.0), 2.2, "#ffffff"); pop(D.objects["bo"], tb)
    cam = Cam(); cam.push(t0, t1, (0.2, -34, 4.7), 14.2, 12.6, yaw=-6, pitch=0, lens=22, fstop=11); cam.crash(tb, 22, 25, 0.08); cam.handheld(1.4)
    sfx(tb, "zombie", 0.5); sfx(tb + 0.02, "gasp"); sfx(tb, "boing", 0.5)


# ================================================================== HANK
@S(22, 70, 76, "Then Hiccup Hank came to town: boots, then the whole man, low angle")
def s22(t0, t1):
    street((55, 0, -20)); H = hank(t0, t1, "smug", (0, -28, 0), 0, False); H.walk(t0, t1, (0, -27, 0), (0, -35.5, 0), rate=2.0); H.face(t0, eyes="angry", mouth="grin"); th = T(71); hic(H, th, 1.5, 0.0, True); label3d("hl", "HANK", (0, -20, 15.0), 3.0, "#ffd23a")
    people(t0, t1, "scared", [(-6.4, -27, 0), (6.4, -27, 0)], look=(0, -34, 0))
    cam = Cam(); ck(cam, t0, (1.6, -50, 1.4), (0, -30, 5.0), 21, 13); ck(cam, t1, (0.8, -49, 1.5), (0, -35, 5.0), 21, 13); cam.crash(t0, 16, 21, 0.16); cam.handheld(1.4)
    sfx(t0, "boom", 0.8); sfx(t0 + 0.45, "stomp", 0.8); sfx(t0 + 0.95, "stomp", 0.8)


@S(23, 76, 80, "He drank ten sodas: cans stacking up around him, belly growing")
def s23(t0, t1):
    street(); H = hank(t0, t1, "joy", (0, -33.5, 0), 0, False); H.belly.keyframe_insert("scale", frame=F(t0)); H.belly.scale = (1.3, 1.5, 1.2); H.belly.keyframe_insert("scale", frame=F(t1)); H.face(t0, eyes="closed", mouth="o"); H.pose(t0, head=(0, -26, 0), armR=(138, 46), armL=(20, 30)); can("hc", (0, 0, -2.0), H.shR, H.coll, 1.0, (0, 140, 0))
    for i in range(10):
        lay = 0 if i < 4 else 1 if i < 7 else 2 if i < 9 else 3; j = i - (0, 4, 7, 9)[lay]; x = -3.4 + (j + lay * 0.5) * 1.15; tt = t0 + (t1 - t0) * (i + 0.3) / 11; c = can(f"st{i}", (x, -36.4, 0.75 + lay * 1.45), None, None, 1.3, col=("#ff4a1c", "#28b8ff", "#6ad03a")[i % 3]); pop(c, tt, 1.3); sfx(tt, "clink", 0.6)
    label3d("x10", "x10", (2.0, -36.4, 0.4), 1.7, "#ffe14a"); pop(D.objects["x10"], T(78)); H.face(T(79), eyes="wide", mouth="wavy")
    cam = Cam(); cam.push(t0, t1, (-0.3, -34.5, 3.9), 17.0, 15.4, yaw=5, pitch=2, lens=22, fstop=12); cam.handheld(1.1); sfx(t0, "gulp"); sfx(t0 + 0.35, "gulp"); sfx(T(78), "ding", 0.5)


@S(24, 80, 86, "and he walked into the bank: from behind, doors burst open")
def s24(t0, t1):
    d = bankst(); H = hank(t0, t1, "smug", (0, -46, 0), 0, False); tw = T(82); H.walk(t0, t1, (0, -45, 0), (0, -56.4, 0), rate=2.4); open_doors(d, T(85) - 0.25)
    cam = Cam(); ck(cam, t0, (4.6, -33, 3.2), (0, -50, 5.0), 20, 14); ck(cam, t1, (2.0, -39, 3.4), (0, -58, 5.4), 20, 14); cam.handheld(1.2)
    sfx(T(85) - 0.2, "door"); sfx(t0 + 0.2, "stomp", 0.6); sfx(t0 + 0.6, "stomp", 0.6); sfx(t0 + 1.0, "stomp", 0.6)


def grab(t0, t1):
    dr = bankin(); H = hank(t0, t1, "smug", (0, -1, 0), 0); a = cop(1, t0, t1, "determined", (-3.4, -1.2, 0), 78); b = cop(2, t0, t1, "determined", (3.4, -1.2, 0), -78)
    for c in (a, b):
        c.pose(t0, armL=(92, -10), armR=(92, -10), torso=(0, 12, 0))
    return dr, H, a, b


@S(25, 86, 90, "The cops grabbed him: two cops tackle his arms")
def s25(t0, t1):
    dr, H, a, b = grab(t0, t1); tg = T(88); a.pose(t0, loc=(-7.5, -1.2, 0)); a.pose(tg, loc=(-3.2, -1.2, 0)); b.pose(t0, loc=(7.5, -1.2, 0)); b.pose(tg, loc=(3.2, -1.2, 0)); H.pose(tg - 0.04, torso=(0, 0, 0)); H.pose(tg + 0.06, torso=(0, -8, 5)); H.pose(tg + 0.2, torso=(0, 0, 0)); H.face(tg, "shock"); H.face(tg + 0.3, "smug")
    cam = Cam(); cam.push(t0, t1, (0, -1, 4.4), 15.6, 13.8, yaw=-5, pitch=3, lens=21, fstop=12); cam.crash(tg, 21, 23, 0.08); cam.handheld(1.4)
    sfx(tg, "swat"); sfx(t0, "footsteps", 0.6); sfx(t0, "whoosh", 0.5)


def hicshot(t0, t1, setf, p, rot, yaw, extra=None):
    """Extreme close-up of one Hank hiccup, then the tape starts."""
    setf(); H = hank(t0, t1, "smug", p, rot); hic(H, t0 + 0.02, 1.2, 0.55); q = extra(t0, t1) if extra else None
    cam = Cam(); cam.push(t0, t1, (p[0], p[1], 5.6), 7.4, 6.6, yaw=yaw, pitch=-2, lens=24, fstop=7); cam.crash(t0, 20, 25, 0.08); cam.handheld(1.4); hud(cam, t0 + 0.14, t1); rw(t0 + 0.14)


@S(26, 90, 91, "Hic!")
def s26(t0, t1):
    hicshot(t0, t1, bankin, (0, -1, 0), 0, -8)


@S(27, 91, 97, "He was back at the door: Hank strolls in again; the cops are hugging each other")
def s27(t0, t1):
    dr = bankin(); swing(dr, t0 - 0.4); H = hank(t0, t1, "smug", (1.0, 6.4, 0), 0); H.pose(t0, armL=(10, 10)); td = T(96); H.pose(td - 0.15, armL=(150, 24)); H.wiggle(td - 0.1, t1, "armL", (4, 16), 6, (156, 26)); H.face(td - 0.1, "wink"); a = cop(1, t0, t1, "confused", (-3.4, -1.0, 0), 80); b = cop(2, t0, t1, "confused", (0.2, -1.0, 0), -80)
    for c in (a, b):
        c.pose(t0, armL=(90, -14), armR=(90, -14), loc=(c.root.location[0] - 1.3, -1.0, 0)); c.face(T(94), "shock")
    a.look(T(94), 50, 0); b.look(T(94), -50, 0)
    cam = Cam(); ck(cam, t0, (2.6, -16.5, 4.4), (-0.6, 2, 4.4), 21, 16); ck(cam, t1, (2.2, -13.6, 4.8), (0.1, 4, 4.8), 22, 16); cam.handheld(1.0)
    sfx(t0 + 0.05, "squeak", 0.6); sfx(T(96), "ding", 0.5)


@S(28, 97, 101, "They locked the door: a cop slaps a giant padlock on")
def s28(t0, t1):
    bankin(); tl = T(100); a = cop(1, t0, t1, "smug", (-3.0, 5.4, 0), 40); a.pose(t0, armR=(60, 10)); a.pose(tl, armR=(96, -6)); H = hank(t0, t1, "bored", (3.0, 4.6, 0), -14)
    lk = empty("lk", (0, 6.6, 4.0)); box("lkb", (1.9, 0.7, 1.6), (0, 0, 0), mat("lkg", hexc("#ffc62a"), 0.25, metal=0.6), 0.14, parent=lk); torus("lkt", 0.62, 0.15, (0, 0, 1.0), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), parent=lk); cyl("lkk", 0.2, 0.1, (0, -0.38, 0.1), mat("bank_dark", hexc("#1b1712"), 0.9), 16, rot=(90, 0, 0), parent=lk); box("lkk2", (0.16, 0.1, 0.5), (0, -0.38, -0.2), mat("bank_dark", hexc("#1b1712"), 0.9), 0, parent=lk); pop(lk, tl, 1.0)
    for i in range(12):
        torus(f"chn{i}", 0.3, 0.09, (-2.6 + i * 0.47, 7.0, 4.9 - abs(i - 5.5) * 0.12), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), rot=(0 if i % 2 else 70, 0, 0), scale=(1.1, 1, 0.8), seg=14, ring=6)
    cam = Cam(); cam.push(t0, t1, (0, 5.8, 4.6), 15.8, 13.8, yaw=-6, pitch=0, lens=22, fstop=11); cam.crash(tl, 22, 25, 0.08); cam.handheld(1.0); sfx(tl, "clang"); sfx(t0, "rope", 0.5)


@S(29, 101, 102, "Hic!")
def s29(t0, t1):
    hicshot(t0, t1, bankin, (2.0, 3.0, 0), 0, 8)


@S(30, 102, 106, "He was already outside: strolling, the locked doors rattling behind him")
def s30(t0, t1):
    dr = bankst(); H = hank(t0, t1, "smug", (-1.5, -53, 0), 180); H.walk(t0, t1, (-2.4, -54, 0), (1.4, -47, 0), rate=2.2); H.face(t0, eyes="closed", mouth="o"); H.face(T(104), "smug"); t, k = t0, 0
    while t < t1:
        for sx, h in zip((-1, 1), dr):
            krot(h, t, rz=sx * (5 if k % 2 else 0))
        t += 0.09; k += 1
    cam = Cam(); ck(cam, t0, (3.4, -34.5, 2.6), (0, -52, 5.0), 21, 14); ck(cam, t1, (3.0, -33.6, 2.6), (0.6, -49, 5.0), 21, 14); cam.handheld(1.1); sfx(t0, "hammer", 0.6); sfx(t0 + 0.5, "hammer", 0.5); sfx(T(104), "coin", 0.6)


def netscene(t0, t1, tn, x=0.0):
    bankst(); H = hank(t0, t1, "smug", (0, -49, 0), 180); n = net("nt", (x, -49, 14)); n.keyframe_insert("location", frame=F(tn - 0.4)); n.location[2] = 7.6; n.keyframe_insert("location", frame=F(tn)); set_interp(n, "location", F(tn - 0.4), "BEZIER", "EASE_IN"); n.keyframe_insert("scale", frame=F(tn)); n.scale = (0.62, 0.62, 2.1); n.keyframe_insert("scale", frame=F(tn + 0.12)); n.location[2] = 7.4; n.keyframe_insert("location", frame=F(tn + 0.12)); return H, n


@S(31, 106, 110, "They dropped a net: it lands right on him")
def s31(t0, t1):
    tn = T(109); H, n = netscene(t0, t1, tn); H.look(tn - 0.25, 0, -30); H.face(tn - 0.25, "gasp"); H.face(tn + 0.06, "angry"); H.pose(tn, armL=(20, 20)); H.pose(tn + 0.12, armL=(50, 40), torso=(0, 10, 0))
    cam = Cam(); cam.push(t0, t1, (0, -49, 5.6), 16.6, 15.0, yaw=186, pitch=-3, lens=21, fstop=13); cam.crash(tn, 21, 23, 0.08); cam.handheld(1.3); sfx(tn - 0.35, "fwip", 0.8); sfx(tn, "thud")


@S(32, 110, 111, "Hic!: the net flies back up")
def s32(t0, t1):
    H, n = netscene(t0 - 0.9, t1, t0 - 0.2); hic(H, t0, 1.2, 0.5); rewind_all(t0 + 0.16, 1.5, t1 - t0 + 0.1)
    cam = Cam(); cam.push(t0, t1, (0, -49, 5.8), 13.4, 14.4, yaw=176, pitch=-3, lens=22, fstop=12); cam.handheld(1.5); hud(cam, t0 + 0.14, t1); rw(t0 + 0.15)


@S(33, 111, 115, "He just stepped left: one step, the net lands on the cops")
def s33(t0, t1):
    bankst(); ts = T(113); tn = ts + 0.32; H = hank(t0, t1, "bored", (0.9, -48.6, 0), 180); H.pose(ts - 0.05, loc=(0.9, -48.6, 0), legL=(0, 0)); H.pose(ts + 0.1, loc=(2.4, -48.6, 0.3), legL=(10, 34)); H.pose(ts + 0.22, loc=(3.5, -48.6, 0), legL=(0, 0)); H.face(tn, "smug")
    for i, (x, y) in enumerate(((-2.7, -50.4), (-0.6, -50.8))):
        c = cop(i + 1, t0, t1, "determined", (x, y, 0), 180); c.pose(t0, armL=(120, 20), armR=(120, 20)); c.face(tn, "panic"); c.pose(tn, torso=(0, 0, 0)); c.pose(tn + 0.12, torso=(0, 18, 0), armL=(60, 30), armR=(60, 30))
    n = net("nt", (-1.6, -50.4, 14), 7.4); n.keyframe_insert("location", frame=F(tn - 0.4)); n.location[2] = 6.6; n.keyframe_insert("location", frame=F(tn)); set_interp(n, "location", F(tn - 0.4), "BEZIER", "EASE_IN"); n.keyframe_insert("scale", frame=F(tn)); n.scale = (0.74, 0.55, 2.0); n.keyframe_insert("scale", frame=F(tn + 0.12))
    cam = Cam(); cam.push(t0, t1, (0.6, -49.4, 4.8), 17.0, 15.6, yaw=177, pitch=0, lens=21, fstop=13); cam.handheld(1.1); sfx(ts + 0.2, "stomp", 0.7); sfx(tn, "thud"); sfx(tn + 0.05, "gasp", 0.6)


# ================================================================== BOO
@S(34, 115, 119, "So I jumped out: Eddie explodes out of a bush")
def s34(t0, t1):
    bankst(); bush("bu", (3.0, -48.5, 0), 1.0); E = ed(t0, t1, "determined", (3.0, -50.4, -2.2), 180); tj = T(117); E.pose(tj, loc=(3.0, -50.0, -2.0), rot=180, armL=(20, 10), armR=(20, 10)); E.pose(tj + 0.2, loc=(1.6, -47.4, 3.0), rot=150, armL=(5, 128), armR=(5, 128), legL=(50, 24), legR=(-20, 24)); E.pose(tj + 0.45, loc=(0.4, -45.4, 0.2), legL=(10, 14), legR=(10, 14)); E.face(tj, "furious")
    H = hank(t0, t1, "smug", (-3.0, -47.0, 0), 210); rnd = random.Random(3)
    for i in range(18):
        l = box(f"lf{i}", (0.34, 0.24, 0.04), (3, -48.6, 2), mat("leaf", hexc("#6cc04a"), 0.8), 0); pop(l, tj + 0.03, 1); arc(l, tj, tj + 0.6, (3, -48.6, 2), (3 + rnd.uniform(-4, 3), -48.6 + rnd.uniform(-1, 4), 0.1), rnd.uniform(1.5, 4), (300, 200, 90), 6)
    cam = Cam(); cam.push(t0, t1, (0.3, -48.4, 4.6), 16.4, 14.8, yaw=184, pitch=-1, lens=21, fstop=13); cam.handheld(1.3); sfx(tj, "whoosh"); sfx(tj + 0.02, "paper", 0.8)


@S(35, 119, 120, "\"Boo!\": Eddie's scariest face fills the lens")
def s35(t0, t1):
    bankst(); E = ed(t0, t1, "furious", (0, -49, 0), 180); E.pose(t0, armL=(120, 60), armR=(120, 60), torso=(0, 8, 0)); E.wiggle(t0, t1, "armL", (10, 8), 10, (125, 62)); E.wiggle(t0, t1, "armR", (10, 8), 10, (125, 62)); label3d("bo", "BOO!", (0, -52.5, 8.6), 2.2, "#ffffff", (90, 0, 180)); pop(D.objects["bo"], t0 + 0.03)
    cam = Cam(); cam.push(t0, t1, (0, -49, 5.3), 9.4, 7.6, yaw=186, pitch=-2, lens=23, fstop=9); cam.crash(t0, 18, 24, 0.1); cam.handheld(2.2); sfx(t0, "zombie", 0.6); sfx(t0, "boom", 0.6)


@S(36, 120, 121, "Hic!")
def s36(t0, t1):
    hicshot(t0, t1, bankst, (0, -49, 0), 180, 172)


@S(37, 121, 124, "\"Nice try, kid.\": Hank already leans over the bush, waiting")
def s37(t0, t1):
    bankst(); bush("bu", (2.6, -48.8, 0), 0.8); E = ed(t0, t1, "gasp", (2.6, -50.2, 0), 180); E.pose(t0, armL=(60, 30), armR=(60, 30)); E.look(t0, -34, -8); H = hank(t0, t1, "smug", (-1.7, -49.2, 0), 180); H.pose(t0, rot=207, armL=(94, 18), torso=(0, 8, 0)); lips(H, t0, t1); E.face(T(123), "worried")
    cam = Cam(); cam.push(t0, t1, (0.6, -49.4, 4.9), 13.4, 12.0, yaw=176, pitch=0, lens=22, fstop=11); cam.handheld(0.9); sfx(t0 + 0.05, "squeak", 0.5)


@S(38, 124, 128, "\"I already saw that.\": Hank close, bored and smug")
def s38(t0, t1):
    bankst(); H = hank(t0, t1, "bored", (0, -49, 0), 186, False); lips(H, t0, t1); H.face(t0, eyes="half"); H.act(t0, "shrug"); E = ed(t0, t1, "cry", (3.0, -52.6, 0), 170); E.act(t0, "slump"); E.pose(t0 + 0.3, head=(0, 8, 0))
    cam = Cam(); cam.push(t0, t1, (0.6, -49, 5.4), 10.2, 8.6, yaw=174, pitch=-1, lens=23, fstop=9); cam.handheld(0.8); sfx(T(127), "rimshot", 0.5)


@S(39, 128, 133, "How do you scare a guy: Eddie thinking hard")
def s39(t0, t1):
    street(); E = ed(t0, t1, "sus", ST, -6); E.act(t0, "think"); E.face(T(131), "confused")
    for i, (x, z, s) in enumerate(((-1.9, 7.0, 1.7), (2.0, 6.6, 1.3), (0.4, 8.6, 1.5))):
        label3d(f"q{i}", "?", (x, -33, z), s, "#ffe14a"); pop(D.objects[f"q{i}"], t0 + 0.15 + i * 0.22); sfx(t0 + 0.15 + i * 0.22, "pop", 0.6)
    cam = Cam(); cam.push(t0, t1, (0, -34, 5.2), 9.8, 8.4, yaw=8, pitch=-2, lens=24, fstop=8); cam.handheld(0.9)


@S(40, 133, 137, "who's seen everything?: ghost, alarm, a lunging dog... Hank yawns on his money")
def s40(t0, t1):
    bankst(); H = hank(t0, t1, "sleepy", (0, -49.5, 0.7), 180, False); H.pose(t0, legL=(84, 14), legR=(84, 14), armL=(10, 70), armR=(10, 70), torso=(0, -10, 0));
    for i, (x, y) in enumerate(((-1.6, -50.4), (0, -50.6), (1.6, -50.4), (-2.9, -49.6), (2.9, -49.6))):
        bag(f"bg{i}", None, (x, y, 1.0), 1.15)
    g = ghost("gh", (-4.6, -47.6, 0), 150, 0.95); tt = T(134); g.location[2] = -5; g.keyframe_insert("location", frame=F(t0)); g.location[2] = 0.2; g.keyframe_insert("location", frame=F(t0 + 0.2)); noise(g, "rotation_euler", 1, 0.35, 4); d = W.dog("dg", (4.4, -46.8, 0)); d.rotation_euler[2] = math.radians(-60); d.scale = (1.2,) * 3; d.location[2] = -4; d.keyframe_insert("location", frame=F(tt)); d.location[2] = 0; d.keyframe_insert("location", frame=F(tt + 0.15)); H.face(T(135), "yawn")
    cam = Cam(); cam.push(t0, t1, (0, -49, 3.9), 16.4, 14.6, yaw=184, pitch=2, lens=21, fstop=13); cam.handheld(0.9); sfx(t0 + 0.15, "zombie", 0.4); sfx(tt + 0.1, "pop"); sfx(T(135), "snore", 0.6)


# ================================================================== THE PLAN
@S(41, 137, 141, "Then I noticed something")
def s41(t0, t1):
    street(); E = ed(t0, t1, "sus", ST, 0); ts = T(139); E.face(ts, "gasp"); E.pose(ts - 0.03, head=(8, 10, 6)); E.look(ts, 0, -4)
    cam = Cam(); cam.push(t0, t1, up(ST, 4.6), 6.6, 5.0, yaw=-8, pitch=0, lens=28, fstop=4, yaw1=0); cam.crash(ts, 28, 32, 0.1); cam.handheld(0.7); sfx(ts, "ding")


@S(42, 141, 147, "He only goes back five seconds: big clock, red five-second slice, '-5'")
def s42(t0, t1):
    bankst(); clock("ck", (0, -55, 8.6), 4.3, t0, t1, 180, 1.2); H = hank(t0, t1, "smug", (0, -48.6, 0), 180, False); hic(H, T(143), 1.2); tf = T(145); label3d("m5", "-5", (0, -47.4, 0.9), 2.4, "#ff4a3a", (90, 0, 180)); pop(D.objects["m5"], tf)
    cam = Cam(); cam.push(t0, t1, (0, -50, 6.0), 18.6, 16.6, yaw=175, pitch=-3, lens=21, fstop=16, yaw1=184); cam.handheld(1.0); rw(T(143) + 0.12, 0.6); sfx(tf, "stomp", 0.8)


def behind(t0, t1, gx=1.9, gy=-52.6):
    bankst(); H = hank(t0, t1, "smug", (-0.9, -48.0, 0), 180, False); return H


@S(43, 147, 151, "So Grandma stood behind him: seen from her back, robe and curlers, Hank unaware")
def s43(t0, t1):
    street(); H = hank(t0, t1, "smug", (0.4, -28.0, 0), 180, False); H.pose(t0, armL=(70, -20), armR=(70, -20), head=(0, 14, 0)); G = spooky(t0, t1, (-0.8, -37, 0), 180); G.pose(t0, loc=(-6.0, -36.0, 0), rot=180); G.walk(t0, T(149), (-6.5, -35.0, 0), (-0.8, -34.2, 0), rate=3.4, face_dir=False); G.pose(T(149) + 0.05, rot=180)
    cam = Cam(); ck(cam, t0, (2.6, -48.6, 5.0), (-0.6, -31, 4.4), 21, 14); ck(cam, t1, (1.6, -47.2, 5.0), (-0.2, -31, 4.6), 21, 14); cam.handheld(0.9); sfx(t0, "squeak", 0.5); sfx(t0 + 0.3, "squeak", 0.5); sfx(t0 + 0.6, "squeak", 0.5); sfx(T(149), "rise", 0.5)


@S(44, 151, 154, "for ten: bunny slippers tapping behind his boots, 8, 9, 10")
def s44(t0, t1):
    bankst(); H = hank(t0, t1, "smug", (2.3, -48.0, 0), 180, False); G = spooky(t0, t1, (-1.5, -50.4, 0), 180); t, k = t0, 0
    while t < t1:
        G.pose(t, legR=(12 if k % 2 else 0, 4)); t += 0.11; k += 1
    ts = [t0, t0 + 0.17, t0 + 0.34]
    for i, (tt, n) in enumerate(zip(ts, ("8", "9", "10"))):
        label3d("n" + n, n, (0.3, -47.0, 1.35), 1.2, ("#ffffff", "#ffffff", "#ffe14a")[i], (90, 0, 180)); o = D.objects["n" + n]
        ks = [(tt - 0.034, 0.001), (tt + 0.034, 1.2), (tt + 0.1, 1.0)] + ([(ts[i + 1] - 0.067, 1.0), (ts[i + 1] - 0.034, 0.001)] if i < 2 else [])
        for tk, v in ks:   # not pop() + gone(): their keys overlap when the numbers follow this fast
            o.scale = (v,) * 3; o.keyframe_insert("scale", frame=F(tk))
        sfx(tt, "click" if i < 2 else "ding", 0.9)
    cam = Cam(); ck(cam, t0, (-0.6, -42.4, 1.3), (0.2, -49, 0.75), 24, 11); ck(cam, t1, (-0.3, -42.8, 1.2), (0.3, -49, 0.75), 24, 11); cam.handheld(0.8)


@S(45, 154, 156, "\"Hey, Hank.\": Eddie, arms crossed, smug")
def s45(t0, t1):
    street(); E = ed(t0, t1, "smug", ST, 6); lips(E, t0, t1); E.face(t0, eyes="half"); E.pose(t0, armL=(52, -46), armR=(52, -46))
    cam = Cam(); cam.push(t0, t1, up(ST, 4.5), 7.8, 6.8, yaw=-8, pitch=-3, lens=26, fstop=5); cam.handheld(0.8)


@S(46, 156, 158, "\"Turn around.\": Hank's smirk, he starts to turn, the light goes green")
def s46(t0, t1):
    bankst(); H = hank(t0, t1, "smug", (0, -48, 0), 180, False); tt = T(157); H.face(t0, eyes="half", mouth="smirk"); H.pose(tt - 0.02, rot=180, head=(0, 0, 0)); H.pose(t1, rot=262, head=(30, 0, 0)); H.face(tt + 0.12, eyes="side_l", mouth="flat"); lt = light("gr", "SPOT", (2.6, -53.5, 1.0), 0, (0.25, 1.0, 0.3), 1.0, spot=70, target=(0, -48, 5)); lt.data.keyframe_insert("energy", frame=F(t0)); lt.data.energy = 5000; lt.data.keyframe_insert("energy", frame=F(t1))
    cam = Cam(); cam.push(t0, t1, (0, -48, 5.5), 8.6, 7.2, yaw=184, pitch=-1, lens=24, fstop=8); cam.handheld(0.8); sfx(t0, "rise", 0.8); sfx(tt, "creak", 0.6)


# ================================================================== THE FACE
def horror(p=(0, -34, 0), e=1.0):
    """Dusk with a green light from below."""
    street(power=0.5); W.sky(0.3, top=(0.01, 0.008, 0.05), bottom=(0.05, 0.03, 0.14)); light("hr_g", "SPOT", (p[0] + 0.4, p[1] - 5.0, 0.6), 2600 * e, (0.5, 1.0, 0.45), 1.0, spot=70, target=(p[0], p[1], 4.4)); light("hr_r", "AREA", (p[0] - 5, p[1] + 4, 8), 1500 * e, (0.7, 0.35, 1.0), 3, target=(p[0], p[1], 4)); light("hr_k", "AREA", (p[0] + 4, p[1] - 9, 8), 900 * e, (1.0, 0.95, 0.9), 5, target=(p[0], p[1], 4))


def flash(t, p, q=1.0):
    l = light("fls", "AREA", (p[0] - 3, p[1] - 9, 11), 0, (0.85, 0.9, 1.0), 6, target=(p[0], p[1], 4)); k = l.data
    for dt, e in ((-0.03, 0), (0.0, 14000), (0.07, 1500), (0.12, 11000), (0.24, 0)):
        k.energy = e * q; k.keyframe_insert("energy", frame=F(t + dt))


@S(47, 158, 161, "It was Grandma: silhouette, lightning, low angle")
def s47(t0, t1):
    horror(e=0.5); G = spooky(t0, t1, ST, 0); G.pose(t0, armL=(70, 30), armR=(70, 30)); G.pose(t1, armL=(96, 26), armR=(96, 26)); flash(T(160), ST)
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.2), 13.2, 9.8, yaw=8, pitch=-9, lens=22, fstop=10, yaw1=0); cam.handheld(1.0); sfx(t0, "wind", 0.8); sfx(T(160), "bolt")


@S(48, 161, 165, "In her face mask: crash into the green face, one cucumber slides off")
def s48(t0, t1):
    horror(); G = spooky(t0, t1, ST, 0); ts = T(164); c = G.cuc[1]; c.keyframe_insert("location", frame=F(ts)); c.keyframe_insert("rotation_euler", frame=F(ts)); c.location = (0.34, -0.72, -0.34); c.keyframe_insert("location", frame=F(ts + 0.24)); c.location = (0.5, -1.0, -2.6); c.rotation_euler[1] = 2.0; c.keyframe_insert("location", frame=F(ts + 0.45)); c.keyframe_insert("rotation_euler", frame=F(ts + 0.45)); G.face(t0, eyes="terror", mouth="wavy"); flash(t0, ST)
    cam = Cam(); cam.push(t0, t1, up(ST, 4.75), 7.2, 4.9, yaw=-6, pitch=-2, lens=26, fstop=6, yaw1=0); cam.crash(t0, 18, 26, 0.14); cam.handheld(1.0); sfx(t0, "bolt", 0.8); sfx(ts + 0.1, "squeak", 0.7)


@S(49, 165, 168, "With no teeth: gaping mouth, her teeth chattering in a glass beside it")
def s49(t0, t1):
    horror(); G = spooky(t0, t1, (-0.95, -34, 0), 0, cuc=False); tn = T(167); G.face(t0, eyes="terror", mouth="flat"); G.face(tn - 0.1, eyes="terror", mouth="yawn"); G.pose(t0, armL=(60, 6)); d = dentures("dn", (1.05, -35.4, 4.3), None, None, 0.95); t, k = t0, 0
    for o in D.objects:
        if o.name.startswith(("dnt1", "dnp1")):
            z = o.location[2]; t, k = t0, 0
            while t < t1:
                o.location[2] = z + (0.13 if k % 2 else 0); o.keyframe_insert("location", index=2, frame=F(t)); t += 0.08; k += 1
    cam = Cam(); cam.push(t0, t1, (0.25, -34.4, 4.6), 9.2, 7.8, yaw=2, pitch=-1, lens=25, fstop=9); cam.crash(tn - 0.1, 25, 28, 0.1); cam.handheld(0.9)
    for k in range(5):
        sfx(t0 + 0.1 + k * 0.13, "click", 0.7)
    sfx(tn - 0.1, "gasp", 0.4)


@S(50, 168, 169, "\"Boo.\": very softly, very close")
def s50(t0, t1):
    horror(); G = spooky(t0, t1, ST, 0, cuc=False); G.pose(t0, torso=(0, 6, 0), head=(0, -4, 0)); G.pose(t0 + 0.2, torso=(0, 20, 0), head=(0, -16, 5)); G.face(t0, eyes="terror", mouth="o")
    cam = Cam(); cam.push(t0, t1, (0, -35, 4.5), 5.6, 4.7, yaw=4, pitch=-2, lens=25, fstop=7); cam.handheld(0.7); sfx(t0, "wind", 0.7)


def two(t0, t1, gx, close=False, lookaway=False):
    """Hank and Grandma face to face in the horror light."""
    horror((0.5, -34, 0)); H = hank(t0, t1, "terror", (1.9, -34, 0), -58, False); G = spooky(t0, t1, (gx, -34.4, 0), 52, cuc=False); G.face(t0, eyes="terror", mouth="yawn"); return H, G


@S(51, 169, 170, "Hic!")
def s51(t0, t1):
    hicshot(t0, t1, lambda: horror((0, -34, 0)), (0, -34, 0), 0, -6)


@S(52, 170, 172, "Still there: he turns, she hasn't moved")
def s52(t0, t1):
    H, G = two(t0, t1, -2.3); H.pose(t0, rot=30, armL=(10, 10), armR=(10, 10)); H.pose(t0 + 0.16, rot=-44); H.face(t0, "worried"); H.face(t0 + 0.14, "panic"); H.pose(t0 + 0.2, armL=(-20, 40), armR=(-20, 40), torso=(0, -12, 0)); flash(t0 + 0.14, (0.4, -34, 0), 0.3)
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.6), 13.4, 12.0, yaw=-4, pitch=0, lens=22, fstop=10); cam.handheld(1.3); sfx(t0 + 0.14, "boom", 0.8)


@S(53, 172, 173, "Hic!")
def s53(t0, t1):
    hicshot(t0, t1, lambda: horror((0, -34, 0)), (0, -34, 0), 0, 8)


@S(54, 173, 175, "Still there!: nose to nose")
def s54(t0, t1):
    H, G = two(t0, t1, -0.9); H.pose(t0, rot=-46, armL=(-20, 50), armR=(-20, 50), torso=(0, -12, 0)); G.pose(t0, rot=48, torso=(0, 14, 0)); H.face(t0, eyes="terror", mouth="scream"); flash(t0 + 0.02, (0.4, -34, 0), 0.4); G.pose(t0, armL=(30, 20), armR=(30, 20))
    cam = Cam(); cam.push(t0, t1, (0.6, -34, 4.9), 11.2, 9.8, yaw=0, pitch=-1, lens=23, fstop=10); cam.crash(t0, 19, 24, 0.1); cam.handheld(1.8); sfx(t0, "bolt"); sfx(t0 + 0.05, "gasp")


@S(55, 175, 179, "He screamed so loud: helmet flies off, rings of sound, Grandma's curlers don't move")
def s55(t0, t1):
    street(); H = hank(t0, t1, "panic", (0, -34, 0), 0, False); ts = T(176); flail(H, t0, t1, 9); H.face(t0, eyes="terror", mouth="scream"); h = H.hat; bpy.context.view_layer.update(); m = h.matrix_world.copy(); h.parent = None; h.matrix_world = m; arc(h, ts, ts + 0.9, tuple(m.translation), (3.4, -30, 13), 3.0, (200, 140, 400), 8)
    Mr = mat("ringw", (1, 1, 1), 0.5, emit=(1, 1, 1), estr=1.0, alpha=0.55)
    for i in range(5):
        r = torus(f"rg{i}", 1.0, 0.05, (0, -35.2, 5.4), Mr, seg=36, ring=6); tt = ts + i * 0.16
        for dt, q in ((-0.03, 0.01), (0.0, 0.5), (0.5, 7.0), (0.53, 0.01)):
            r.scale = (q,) * 3; r.keyframe_insert("scale", frame=F(tt + dt))
    people(t0, t1, "scared", [(-6, -29, 0), (6, -29, 0), (-3.6, -26, 0), (3.6, -26, 0)], look=(0, -50, 0))
    cam = Cam(); cam.push(t0, t1, (0, -34, 5.4), 13.4, 10.8, yaw=5, pitch=-2, lens=22, fstop=11); cam.crash(ts, 22, 26, 0.1); cam.handheld(3.2); sfx(ts, "alarm", 0.5); sfx(ts, "window", 0.7); sfx(ts, "boom", 0.6)


@S(56, 179, 183, "his hiccups were gone: one last bubble floats out and pops")
def s56(t0, t1):
    street(); H = hank(t0, t1, "gasp", ST, 0, False, hat=False); H.pose(t0, armL=(30, 40), armR=(30, 40)); H.face(t0, eyes="wide", mouth="o"); M = mat("bub", hexc("#ffe2b0"), 0.1, emit=hexc("#ff9a2a"), estr=0.35, alpha=0.75); b = sphere("lb", 0.42, (0, -35.2, 5.4), M, seg=20); tp = T(182) + 0.1
    for tt, p, q in ((t0, (0, -35.1, 5.3), 0.1), (t0 + 0.2, (0.4, -35.7, 5.7), 1.0), (tp, (1.5, -35.9, 7.2), 1.25), (tp + 0.04, (1.5, -35.9, 7.2), 0.01)):
        b.location = p; b.scale = (q,) * 3; b.keyframe_insert("location", frame=F(tt)); b.keyframe_insert("scale", frame=F(tt))
    noshadow(b); sparkle("spb", (1.5, -35.9, 7.2), tp, 0.45, 8, "#ffc27a", False); H.look(t0 + 0.2, 14, -16); H.face(tp + 0.05, "terror"); H.look(tp + 0.05, 0, 0)
    cam = Cam(); cam.push(t0, t1, (0.3, -34, 5.7), 9.8, 8.4, yaw=-6, pitch=-3, lens=24, fstop=9); cam.handheld(0.8); sfx(tp, "pop")


@S(57, 183, 187, "And so was he: a cloud of dust, only his boots' smoke and one falling can")
def s57(t0, t1):
    street(); H = hank(t0, t1, "panic", (0, -33, 0), 90, False, hat=False); tg = t0 + 0.12; H.run(tg, tg + 0.5, (0, -33, 0), (15, -31, 0), rate=6.0); H.face(t0, "panic")
    for i in range(4):
        dust(f"du{i}", (0.6 + i * 1.9, -33, 0.5), tg + 0.05 + i * 0.1, 0.8)
    for i, x in enumerate((-4.4, -2.6)):
        c = cop(i + 1, t0, t1, "gasp", (x, -30.5, 0), 40); c.look(tg + 0.2, 20, 0); c.act(T(186), "point_l")
    a = can("fc", (0, -34.4, 7), None, None, 1.2); arc(a, T(185), T(186) + 0.12, (0, -34.4, 8), (0, -34.4, 0.7), 0.2, (0, 0, 0), 5); G = granny(t0, t1, "smug", (-0.6, -36.6, 0), 20); G.pose(t0, loc=(-2.2, -35.2, 0));
    clear("Granny");
    cam = Cam(); cam.push(t0, t1, (0, -33, 3.8), 14.4, 13.4, yaw=5, pitch=2, lens=22, fstop=12); cam.handheld(1.2); sfx(tg, "fwip"); sfx(tg + 0.03, "whoosh"); sfx(T(186) + 0.12, "clink")


@S(58, 187, 190, "Straight to jail: Hank hugging the bars, Grandma knits on guard in her mask")
def s58(t0, t1):
    W2.pepper_jail(); clear("pepper", "jail_sign"); world((0.7, 0.8, 1.0), 0.35); H = hank(t0, t1, "cry", (-0.2, -1.4, 0), 0, False, hat=False); H.pose(t0, armL=(96, 12), armR=(96, 12)); H.face(t0, "terror"); G = spooky(t0, t1, (3.6, -5.8, 0), -24); G.pose(t0, loc=(3.5, -5.4, 0), armL=(76, -18), armR=(76, -18)); G.face(t0, eyes="happy", mouth="smile"); H.look(t0 + 0.2, 30, 6)
    for c in G.cuc:
        c.scale = (0.001,) * 3
    for i, a in enumerate((-30, 30)):
        cyl(f"kn{i}", 0.06, 1.8, (2.9 + 0.7 * i - 0.1, -7.1, 3.3), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 8, rot=(20, a, 0))
    box("scarf", (0.9, 0.14, 1.6), (3.1, -7.1, 2.3), checker_mat("scf", "#ff4f7a", "#ffd23a", 3.0), 0.05); light("jl", "AREA", (3, -14, 8), 1800, (1, 0.96, 0.9), 6, target=(1, -4, 4))
    cam = Cam(); cam.push(t0, t1, (0.9, -3.4, 4.5), 14.6, 13.0, yaw=-6, pitch=1, lens=22, fstop=13); cam.crash(T(189), 20, 22, 0.1); cam.handheld(1.0); sfx(T(189), "clang"); sfx(t0, "door", 0.5)


# ================================================================== BUTTON
@S(59, 190, 195, "So I opened a soda: pssht")
def s59(t0, t1):
    E = soda_eddie(t0, t1, "joy"); to = T(192); E.pose(t0, armR=(90, 0), armL=(20, 20)); E.pose(to, armR=(100, 0), armL=(92, -30)); E.pose(to + 0.12, armL=(110, 0)); soup("fz", to + 0.05, to + 0.6, (-1.5, -36.0, 4.7), 10, col="#ffe2b0", up_=1.2, spread=1.2); E.face(to, "grin")
    cam = Cam(); cam.push(t0, t1, (-0.2, -34.4, 4.4), 10.0, 8.6, yaw=-8, pitch=0, lens=24, fstop=8); cam.handheld(1.0); sfx(to, "spray", 1.0); sfx(to, "click")


@S(60, 195, 197, "to celebrate: head back, glug, normal Grandma toasts beside him")
def s60(t0, t1):
    street(); E = ed(t0, t1, "relief", (-1.6, -34, 0), 8); can("sc", (0, 0, -1.85), E.shR, E.coll, 0.9, (60, 0, 0)); E.pose(t0, armR=(110, 30)); E.pose(t0 + 0.15, armR=(140, 48), head=(0, -26, 0)); E.face(t0, eyes="closed", mouth="o"); G = granny(t0, t1, "joy", (1.9, -33.4, 0), -10); G.pose(t0, armL=(5, 132)); can("sg", (0, -0.1, -2.05), G.shL, G.coll, 0.95, (0, 180, 0), "#28b8ff")
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.4), 13.0, 11.8, yaw=5, pitch=0, lens=22, fstop=10); cam.handheld(1.0); sfx(t0 + 0.12, "gulp"); sfx(t0 + 0.4, "gulp", 0.8)


@S(61, 197, 199, "Uh oh: his eyes go wide, tummy rumbles")
def s61(t0, t1):
    E = soda_eddie(t0, t1, "worried"); E.face(t0, eyes="wide", mouth="wavy"); E.pose(t0, armL=(60, -34)); t, k = t0, 0
    while t < t1:
        E.pose(t, torso=(0, 0, 3 * (-1) ** k)); t += 0.07; k += 1
    E.face(T(198), eyes="terror", mouth="wavy")
    cam = Cam(); cam.push(t0, t1, (-0.3, -34.4, 4.6), 7.4, 6.2, yaw=4, pitch=-2, lens=25, fstop=6); cam.handheld(0.9); sfx(t0 + 0.05, "creak", 0.9); sfx(T(198), "gulp", 0.6)


@S(62, 199, None, "Hic!: soda everywhere - the first frame of the video is the rewind of this shot")
def s62(t0, t1):
    E = soda_eddie(t0, t1); hic(E, t0 + 0.03, 1.3, 0.7); [E.pose(t0 + d, armR=(100 + e, 0), armL=(50, 56)) for d, e in ((0.09, 10), (0.23, -2), (0.33, 0))]; soup("sd", t0 + 0.05, t0 + 0.85, (-1.5, -36.0, 4.7), 26, up_=2.6, spread=3.0); b = bus("bs", (0, -24, 0), (0, 0, 0), 1.0); b.location[0] = -9; b.keyframe_insert("location", frame=F(t0)); b.location[0] = 5; b.keyframe_insert("location", frame=F(t1)); set_interp(b, "location", F(t0), "LINEAR")
    cam = Cam(); cam.push(t0, t1, (-0.3, -34.6, 4.4), 10.6, 9.4, yaw=0, pitch=-3, lens=24, fstop=8, yaw1=6); cam.crash(t0, 21, 26, 0.1); cam.handheld(1.6); sfx(t0 + 0.04, "splash", 0.35)
