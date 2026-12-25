"""redlight: "In this town, if you move on a red light, you turn to solid gold." Shots keyed to script words."""
from shotkit import *
from rbx import story
from rbx.story import *
from rbx.kitbag import *
from rbx.kitbag import _live, _obj

V = Video(__file__); story.bind(V)
RED, GRN = (1.0, 0.03, 0.02), (0.03, 1.0, 0.12)


# ------------------------------------------------------------------ gold + stillness
def gold(ch, t=None, s=1.0, fx_=True):
    """Everything on the character turns to gold at t (None = already gold). Face lines stay, dark."""
    ms = {sl.material for o in ch.coll.all_objects for sl in o.material_slots if sl.material}
    for m in ms:
        nt = m.node_tree; b = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None); out = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"), None)
        if not b or not out:
            continue
        g = nt.nodes.new("ShaderNodeBsdfPrincipled"); g.inputs["Metallic"].default_value = 0.55; g.inputs["Roughness"].default_value = 0.24
        cr = nt.nodes.new("ShaderNodeValToRGB"); e = cr.color_ramp.elements; e[0].position = 0.0; e[0].color = (0.10, 0.035, 0.0, 1); e[1].position = 0.12 if m.name.endswith("_face") else 0.02; e[1].color = (1.0, 0.50, 0.035, 1)
        lk = b.inputs["Base Color"].links
        if lk:
            nt.links.new(lk[0].from_socket, cr.inputs[0])
        else:
            c = b.inputs["Base Color"].default_value; cr.inputs[0].default_value = 0.3 * c[0] + 0.6 * c[1] + 0.1 * c[2] + 0.02
        nt.links.new(cr.outputs[0], g.inputs["Base Color"]); nt.links.new(cr.outputs[0], g.inputs["Emission Color"]); g.inputs["Emission Strength"].default_value = 0.22
        mx = nt.nodes.new("ShaderNodeMixShader"); nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(g.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
        f = mx.inputs[0]
        if t is None:
            f.default_value = 1.0
        else:
            f.default_value = 0.0; f.keyframe_insert("default_value", frame=F(t) - 1); f.default_value = 1.0; f.keyframe_insert("default_value", frame=F(t))
    still(ch, t if t is not None else -1)
    if t is not None and fx_:
        bpy.context.view_layer.update(); p = ch.root.matrix_world.translation; k = ch.root.scale[2]
        sparkle(ch.name + "_au", (p.x, p.y - 1.2, p.z + 3.6 * k), t, 1.5 * s, 14); sfx(t, "ding"); sfx(t + 0.03, "sparkle", 0.6)
    return ch


def still(ch, t):
    """Stops breathing and blinking from time t on."""
    ft = max(0, F(t))
    for o in ch.coll.all_objects:
        ad = o.animation_data
        if ad and ad.action:
            for fc in core.fcurves(ad.action):
                for md in list(fc.modifiers):
                    if md.type == "NOISE":
                        if t < 0:
                            fc.modifiers.remove(md)
                        else:
                            md.use_restricted_range = True; md.frame_start = -10; md.frame_end = ft; md.blend_out = 1
    ad = ch.face_mat.node_tree.animation_data if ch.face_mat else None
    if ad and ad.action:
        for fc in core.fcurves(ad.action):
            ks = [k for k in fc.keyframe_points if k.co.x > ft + (3 if t >= 0 else 2)]
            if len(ks) < len(fc.keyframe_points):
                for k in reversed(ks):
                    fc.keyframe_points.remove(k)
    return ch


def twinkle(name, p, t0, t1, n=4, r=2.0, seed=1):
    """Little gleams travelling over a gold statue."""
    rnd = random.Random(seed)
    for i in range(n):
        sparkle(f"{name}{i}", (p[0] + rnd.uniform(-r, r), p[1] - 1.1, p[2] + rnd.uniform(1.5, 5.5)), t0 + 0.1 + (t1 - t0) * i / n, 0.28, 6, light_=False)


# ------------------------------------------------------------------ traffic light
def tlight(loc=(5.0, -31.0, 0.0), keys=((0, "r"),), s=1.0, rot=0.0, pole=True, glow=True):
    """Traffic light facing -Y. keys = [(time, 'r'|'g')]."""
    r = empty("tl", loc, rot=(0, 0, rot)); r.scale = (s,) * 3; Mk = mat("tl_k", hexc("#20232b"), 0.45); My = mat("tl_y", hexc("#ffb81c"), 0.4)
    if pole:
        cyl("tl_p", 0.2, 7.6, (0, 0.2, 3.8), Mk, 14, parent=r); cyl("tl_b", 0.55, 0.5, (0, 0.2, 0.25), Mk, 18, parent=r)
    z = 9.4 if pole else 0.0
    box("tl_h", (2.1, 1.2, 4.3), (0, 0, z), My, 0.22, parent=r); box("tl_f", (1.75, 0.1, 3.95), (0, -0.62, z), Mk, 0.1, parent=r)
    for nm, dz, col in (("r", 1.0, RED), ("g", -1.0, GRN)):
        M = mat("tl_" + nm, tuple(c * 0.25 for c in col), 0.3, emit=col, estr=0.0); e = next(n for n in M.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Emission Strength"]
        sphere("tl_l" + nm, 0.8, (0, -0.62, z + dz), M, (1, 0.35, 1), parent=r, seg=28); cyl("tl_v" + nm, 0.92, 0.7, (0, -1.0, z + dz + 0.12), Mk, 24, rot=(90, 0, 0), parent=r).scale = (1, 1, 1)
        D.objects["tl_v" + nm].hide_render = True; box("tl_vz" + nm, (1.9, 0.8, 0.12), (0, -1.0, z + dz + 0.9), Mk, 0.04, parent=r)
        lt = light("tl_g" + nm, "POINT", (loc[0], loc[1] - 4.5 * s, loc[2] + (z + dz) * s - 1.0), 0, col, 1.5, shadow=False) if glow else None
        for i, (t, c) in enumerate(keys):
            v = 2.6 if c == nm else 0.0
            if i:
                e.default_value = 2.6 - v; e.keyframe_insert("default_value", frame=F(t) - 1)
            e.default_value = v; e.keyframe_insert("default_value", frame=F(t))
            if lt:
                if i:
                    lt.data.energy = 900 - 900 * (v > 0); lt.data.keyframe_insert("energy", frame=F(t) - 1)
                lt.data.energy = 900 * (v > 0); lt.data.keyframe_insert("energy", frame=F(t))
    return r


def red(t):
    sfx(t, "buzzer", 0.35); sfx(t, "click", 0.8)


def green(t):
    sfx(t, "place", 0.8); sfx(t, "click", 0.8)


# ------------------------------------------------------------------ cast + props
def skates(ch, spin_=None):
    """Red retro roller skates; add 0.55 to the root z."""
    Mr, Mw, My = mat("sk_r", hexc("#e8262e"), 0.35, coat=0.4), mat("sk_w", hexc("#ffffff"), 0.4), mat("sk_y", hexc("#ffd23a"), 0.35)
    for i, h in enumerate((ch.hpL, ch.hpR)):
        box(f"sk_b{i}", (1.12, 1.2, 0.95), (0, 0, -1.6), Mr, 0.12, parent=h, coll=ch.coll); box(f"sk_t{i}", (1.12, 1.75, 0.5), (0, -0.3, -1.82), Mr, 0.16, parent=h, coll=ch.coll); box(f"sk_s{i}", (1.18, 0.1, 0.14), (0, -0.62, -1.4), Mw, 0.02, parent=h, coll=ch.coll)
        box(f"sk_p{i}", (0.8, 1.6, 0.1), (0, -0.28, -2.1), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 0.02, parent=h, coll=ch.coll); cyl(f"sk_stop{i}", 0.18, 0.2, (0, -1.15, -2.2), Mw, 12, parent=h, coll=ch.coll)
        for sx in (-1, 1):
            for sy in (0.35, -0.85):
                w_ = cyl(f"sk_w{i}{sx}{sy}", 0.3, 0.26, (sx * 0.38, sy, -2.26), My, 16, rot=(0, 90, 0), parent=h, coll=ch.coll); box(f"sk_wd{i}{sx}{sy}", (0.3, 0.12, 0.12), (sx * 0.4, sy, -2.12), mat("sk_dot", hexc("#e8262e"), 0.4), 0, parent=h, coll=ch.coll)
    return ch


SZ = 0.56


def ray(t0, t1, p=ST, rot=0.0, expr="smug", frozen=True, pack=False):
    """Rollerskate Ray: afro, headband, disco stripes. Frozen pose = arms out, one hand ready to hook."""
    R = chars.Char("Ray", skin="#b9794e", shirt="#ff4fa3", pants="#ffffff", hair="none", face="mustache", sleeves="long", shirt_kind="stripes", shirt_c2="#ffd23a"); _live(R, t0, t1, expr)
    Mh = mat("afro", hexc("#3a1f12"), 0.95); sphere("afro", 1.12, (0, 0.28, 0.72), Mh, (1.08, 0.88, 0.92), parent=R.head, coll=R.coll, seg=26)
    for i in range(9):
        a = i / 9 * math.pi; sphere(f"afr{i}", 0.42, (math.cos(a) * 0.95, 0.0, 0.62 + math.sin(a) * 0.95), Mh, parent=R.head, coll=R.coll, seg=12)
    cyl("hband", 0.665, 0.18, (0, 0, 0.42), mat("hband", hexc("#19d3c5"), 0.6), 30, parent=R.head, coll=R.coll)
    skates(R); R.pose(t0, loc=(p[0], p[1], p[2] + SZ), rot=rot)
    if frozen:
        R.pose(t0, armL=(62, 40), armR=(20, 74), legL=(16, 4), legR=(-14, 4), head=(0, 0, 0), torso=(0, 4, 0)); still(R, -1); R.face(t0, expr)
    if pack:
        b = backpack("rbp", (0, 0, 0), "#e2582a"); b.parent = R.shL; b.location = (0, -0.1, -2.3); b.rotation_euler = (math.radians(62), 0, 0)
    return R


def glide(R, t0, t1, a, b):
    for t, p in ((t0, a), (t1, b)):
        R.pose(t, loc=(p[0], p[1], p[2] + SZ), interp="LINEAR")
    for o in R.coll.all_objects:
        if o.name.startswith("sk_wd"):      # spinning dots on the wheels
            y0, z0 = o.location[1], o.location[2] - 0.14; t = t0
            while t <= t1:
                an = (t - t0) * 26; o.location[1] = y0 + 0.2 * math.cos(an); o.location[2] = z0 + 0.2 * math.sin(an); o.keyframe_insert("location", frame=F(t)); t += 1 / 30


def frz(ch, t0, **kw):
    """Freeze pose for red light."""
    ch.pose(t0, **kw); still(ch, -1); return ch


def banana(name, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), s=1.0, coll=None):
    r = empty(name, loc, parent=parent, coll=coll, rot=rot); r.scale = (s,) * 3; M = mat("banana", hexc("#ffd91a"), 0.45); Mk = mat("banana_k", hexc("#4a3312"), 0.7)
    for i in range(15):
        a = math.radians(-58 + i * 116 / 14); k = 1 - (abs(i - 7) / 7) ** 3 * 0.55
        sphere(f"{name}{i}", 0.23 * k, (math.cos(a) * 1.0 - 0.8, 0, math.sin(a) * 1.0), M, parent=r, coll=coll, seg=14)
    for sg in (-1, 1):
        a = math.radians(sg * 63); cyl(f"{name}t{sg}", 0.08, 0.28, (math.cos(a) - 0.8, 0, math.sin(a) * 1.05), Mk, 8, rot=(0, 90 - math.degrees(a) - 90 * 1, 0), parent=r, coll=coll)
    return r


def peel(name, loc=(0, 0, 0), s=1.0, parent=None):
    """A banana peel, splayed on the ground."""
    r = empty(name, loc, parent=parent); r.scale = (s,) * 3; M = mat("banana", hexc("#ffd91a"), 0.45); Mi = mat("banana_i", hexc("#fff3c0"), 0.8)
    cyl(name + "s", 0.16, 0.6, (0, 0, 0.72), M, 10, r2=0.08, parent=r); cyl(name + "k", 0.09, 0.14, (0, 0, 1.05), mat("banana_k", hexc("#4a3312"), 0.7), 8, parent=r)
    for k in range(4):
        h = empty(f"{name}h{k}", (0, 0, 0.5), parent=r, rot=(0, 0, 45 + k * 90))
        for j, (x, z, a, l) in enumerate(((0.26, -0.02, 32, 0.62), (0.76, -0.34, 34, 0.66), (1.28, -0.43, -8, 0.6))):
            box(f"{name}f{k}{j}", (l, 0.42 - j * 0.1, 0.07), (x, 0, z), M, 0.03, parent=h, rot=(0, a, 0)); box(f"{name}i{k}{j}", (l * 0.95, 0.3 - j * 0.07, 0.03), (x - 0.02, 0, z - 0.045), Mi, 0.01, parent=h, rot=(0, a, 0))
    return r


def plinth(name, p, plate=None, h=1.5):
    Ms = mat("stone", hexc("#b9bcb8"), 0.85); box(name + "1", (4.0, 3.4, 0.5), (p[0], p[1], 0.25), Ms, 0.05); box(name + "2", (3.2, 2.7, h - 0.3), (p[0], p[1], 0.35 + h / 2), Ms, 0.05); box(name + "3", (3.6, 3.0, 0.3), (p[0], p[1], h + 0.2), Ms, 0.05)
    return h + 0.35


def park(night=False, power=4.2):
    street(power=power if not night else 0.7)
    box("pk_g", (60, 24, 0.12), (0, -32, 0.08), mat("grass", hexc("#5fb04a"), 0.9), 0); box("pk_p", (9, 24, 0.14), (0, -42, 0.1), mat("pk_path", hexc("#d9cba8"), 0.95), 0)
    for i, (x, y) in enumerate(((-11, -24), (11, -25), (-15, -30), (15, -30))):
        cyl(f"tr{i}", 0.5, 5, (x, y, 2.5), mat("trunk", hexc("#7a4a2a"), 0.9), 12); sphere(f"tl{i}x", 3.0, (x, y, 7.2), mat("bush", hexc("#3f8f3a"), 0.9), (1, 1, 1.1), seg=20)
    if night:
        W.sky(0.35, top=(0.004, 0.008, 0.05), bottom=(0.02, 0.04, 0.16)); D.lights["sun"].color = (0.55, 0.68, 1.0) if "sun" in D.lights else None
        sphere("moon", 3.4, (13, 40, 38), mat("moon_m", (1, 0.97, 0.85), 0.5, emit=(1, 0.96, 0.82), estr=2.2), seg=30)


def gran_gold(t0, t1, p, rot=0, eyes=None):
    G = granny(t0, t1, "joy", p, rot); G.pose(t0, armR=(170, 24), armL=(16, 62), legL=(26, 6), legR=(-6, 4), torso=(0, 0, 6), head=(0, 0, -8)); gold(G); G.face(t0, "joy"); return G


# ================================================================== HOOK
@S(1, 0, 6, "HOOK: red light, a jogger freezes on one leg, wobbling")
def s01(t0, t1):
    street(); tlight((3.4, -31, 0), ((0, "r"),)); J = townie(3, t0, t1, "terror", shirt="#39a8ff", hair="buzz", hair_color="#2a1a12"); J.pose(t0, loc=(-1.0, -36, 0.0), rot=24, legL=(64, 6), legR=(-6, 2), armL=(-30, 30), armR=(80, 30), torso=(0, 8, 0))
    t, k = t0, 0
    while t < t1:
        J.pose(t, torso=(0, 6, 9 * (-1) ** k), head=(0, 0, -9 * (-1) ** k), armL=(20, 70 + 24 * (-1) ** k), armR=(20, 70 - 24 * (-1) ** k)); t += 0.16; k += 1
    a = townie(9, t0, t1, "scared"); frz(a, t0, loc=(-5.6, -29, 0), rot=30, armL=(40, 10), armR=(-40, 10), legL=(-30, 0), legR=(30, 0)); a.face(t0, "scared")
    cam = Cam(); ck(cam, t0, (0.6, -48.4, 2.2), (0.6, -34, 5.2), 20, 14); ck(cam, t1, (0.2, -46.4, 2.6), (0.4, -34, 5.0), 21, 12); cam.crash(t0, 14, 20, 0.18); cam.handheld(1.6)
    sfx(0.0, "whoosh"); red(0.05); sfx(0.35, "creak", 0.7)


@S(2, 6, 10, "on a red light: the light slams into frame")
def s02(t0, t1):
    street(); tlight((0, -34, 7.0), ((0, "r"),), 1.0, 0, pole=False)
    cam = Cam(); cam.push(t0, t1, (0, -34.5, 7.6), 10.5, 7.6, yaw=-14, pitch=-6, lens=25, fstop=8, yaw1=4); cam.crash(t0, 17, 25, 0.16); cam.handheld(1.2)
    sfx(t0, "whoosh", 0.8); sfx(T(8), "buzzer", 0.4)


@S(3, 10, 15, "you turn to solid gold: he slips and DING")
def s03(t0, t1):
    street(); tlight((4.2, -29, 0), ((0, "r"),)); tg = T(13); J = townie(3, t0, t1, "panic", shirt="#39a8ff", hair="buzz", hair_color="#2a1a12"); J.pose(t0, loc=(0, -35, 0), rot=10, legL=(60, 6), armL=(20, 90), armR=(20, 50), torso=(0, 6, 10)); J.pose(tg - 0.05, legL=(20, 26), legR=(-14, 14), armL=(120, 50), armR=(60, 80), torso=(0, -14, -8), head=(0, -10, 0)); J.face(tg - 0.1, "scream"); gold(J, tg)
    twinkle("tw3", (0, -35, 0), tg + 0.1, t1, 3)
    cam = Cam(); cam.push(t0, t1, (0, -35, 3.8), 13.5, 10.8, yaw=-6, pitch=2, lens=23, fstop=9, yaw1=6); cam.crash(tg, 23, 26, 0.08); cam.handheld(1.3)


@S(4, 15, 19, "And my banana: Eddie holds it up like a trophy")
def s04(t0, t1):
    street(); E = ed(t0, t1, "smug", ST, 6); E.pose(t0, armR=(70, 10)); E.act(t0 + 0.02, "point", armR=(150, 16), armL=(10, 10)); banana("bn", E.shR, (0.1, -0.1, -2.0), (0, 180, 90), 1.35, E.coll); sparkle("sp4", (-1.4, -35.2, 6.4), t0 + 0.25, 0.6)
    cam = Cam(); cam.push(t0, t1, (-0.4, -34, 5.0), 9.2, 7.6, yaw=8, pitch=-3, lens=25, fstop=5); cam.handheld(1.0)
    sfx(t0 + 0.05, "fwip")


@S(5, 19, 22, "just caught a thief!: a golden roller skater frozen mid slip, peel by his feet")
def s05(t0, t1):
    street(); R = ray(t0, t1, (0, -34, 0), 14, "panic", False); slip_pose(R, t0); gold(R); R.face(t0, "panic"); peel("pl", (-2.4, -36.2, 0.05), 1.2); twinkle("tw5", (0, -34, 1), t0, t1, 4)
    a = cop(1, t0, t1, "shock", (-4.6, -31, 0), 24); a.act(t0, "shock"); b = ed(t0, t1, "joy", (4.4, -32, 0), -20); b.act(t0, "cheer")
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.3), 15, 13, yaw=-8, pitch=2, lens=22, fstop=10, yaw1=6); cam.crash(T(21), 22, 25, 0.1); cam.handheld(1.3)
    sfx(t0, "ding", 0.8); sfx(T(21), "gasp", 0.7)


def slip_pose(R, t):
    """Both skates out in front, arms everywhere, on the way down."""
    p = R.root.location; R.pose(t, loc=(p[0], p[1], 1.5), torso=(0, -34, 8), head=(0, 24, 0), legL=(66, 16), legR=(24, 20), armL=(110, 60), armR=(30, 95))


# ================================================================== RULE
@S(6, 22, 28, "You see, red light, everybody freeze: a whole street snaps still")
def s06(t0, t1):
    street(); tr = T(24); tlight((0, -28, 0), ((0, "g"), (tr, "r"))); red(tr); tf = T(26)
    for i, (x, y, d) in enumerate(((-4.6, -34, 1), (-1.6, -36.5, -1), (1.9, -34.5, 1), (4.9, -36, -1))):
        K = townie(30 + i * 3, t0, t1, "happy"); K.run(t0, tf, (x - d * 4.5, y, 0), (x, y, 0), rate=3.2) if i % 2 else K.walk(t0, tf, (x - d * 3, y, 0), (x, y, 0), rate=2.6)
        K.pose(tf + 0.05, rot=d * 40, legL=(36 * d, 2), legR=(-30 * d, 2), armL=(-34 * d, 8), armR=(46 * d, 8), torso=(0, 10, 0)); K.face(tf, "terror"); still(K, tf + 0.1)
    cam = Cam(); ck(cam, t0, (2, -53, 6), (0, -33, 5), 20, 16); ck(cam, t1, (1, -50, 4.6), (0, -33, 4.8), 20, 16); cam.crash(tf, 20, 22, 0.08); cam.handheld(1.0)
    sfx(tf, "record" if False else "squeak", 0.7); sfx(t0, "footsteps", 0.6)


@S(7, 28, 31, "Green light, go: everybody shoots off")
def s07(t0, t1):
    street(); tg = t0 + 0.05; tlight((0, -28, 0), ((0, "g"),)); green(tg)
    for i, (x, y, d) in enumerate(((-4.6, -34, 1), (-1.6, -36.5, -1), (1.9, -34.5, 1), (4.9, -36, -1))):
        K = townie(30 + i * 3, t0, t1, "joy"); K.run(tg, t1, (x, y, 0), (x + d * 7, y - 1, 0), rate=4.4); dust(f"d7{i}", (x, y, 0.2), tg + 0.05, 0.35, 5)
    cam = Cam(); ck(cam, t0, (1, -50, 4.6), (0, -33, 4.8), 20, 16); ck(cam, t1, (0, -48, 5), (0, -33, 5), 20, 16); cam.handheld(1.6)
    sfx(tg, "footsteps"); sfx(tg, "whoosh", 0.7)


@S(8, 31, 32, "Easy!: Eddie, thumbs out")
def s08(t0, t1):
    street(); E = ed(t0, t1, "wink", ST, 8); E.act(t0, "shrug")
    cam = Cam(); cam.push(t0, t1, up(ST, 4.3), 7.6, 6.4, yaw=8, pitch=0, lens=26, fstop=5); cam.handheld(1.0)


# ================================================================== EXAMPLES
@S(9, 32, 38, "But our barber sneezed on red: ah... CHOO, hair everywhere")
def s09(t0, t1):
    street(); shop("bsh", 0, -28.5, 14, 11, "#f4f1ea", "barber_sign"); tlight((5.6, -31.5, 0), ((0, "r"),)); tc = T(35) + 0.25
    B = _live(chars.Char("Barb", skin="#e9c4a0", shirt="#ffffff", pants="#2b2b33", hair="slick", hair_color="#1d1714", face="mustache", extras=("collar:#4aa5e8",)), t0, t1, "terror"); B.pose(t0, loc=(1.7, -33.2, 0), rot=-6); W2.sneeze(B, t0 + 0.1, tc); B.pose(tc + 0.05, armR=(80, 10))
    for k, a in enumerate((-10, 10)):
        box(f"sci{k}", (0.1, 0.08, 1.2), (0, -0.1, -2.1), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 0.02, parent=B.shR, coll=B.coll, rot=(0, a, 0))
    C = townie(41, t0, t1, "scared", hair="messy", hair_color="#b0562a", shirt="#ffffff", pants="#ffffff"); C.pose(t0, loc=(-1.8, -34.6, -0.4), rot=4, legL=(82, 5), legR=(82, 5)); box("bch", (2.2, 2.0, 0.5), (-1.8, -34.4, 1.0), mat("bch", hexc("#d9302a"), 0.4), 0.12); box("bchb", (2.2, 0.4, 2.6), (-1.8, -33.3, 2.4), mat("bch", hexc("#d9302a"), 0.4), 0.12); cyl("bchp", 0.3, 1, (-1.8, -34.4, 0.4), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 14)
    C.face(tc, "shock")
    cam = Cam(); cam.push(t0, t1, (0.2, -33.5, 4.0), 13.5, 11.8, yaw=-5, pitch=1, lens=22, fstop=10); cam.crash(tc, 22, 24, 0.08); cam.handheld(1.1)
    sfx(tc, "sneeze")


@S(10, 38, 39, "Ding!: the barber is gold, still sneezing")
def s10(t0, t1):
    street(); shop("bsh", 0, -28.5, 14, 11, "#f4f1ea", "barber_sign"); tg = t0 + 0.05
    B = _live(chars.Char("Barb", skin="#e9c4a0", shirt="#ffffff", pants="#2b2b33", hair="slick", hair_color="#1d1714", face="mustache", extras=("collar:#4aa5e8",)), t0, t1, "terror"); B.pose(t0, loc=(0, -33.6, 0), rot=6, head=(0, 6, 0), torso=(0, 16, 0), armL=(80, 24), armR=(110, 20)); B.face(t0, eyes="closed", mouth="scream")
    for k, a in enumerate((-10, 10)):
        box(f"sci{k}", (0.1, 0.08, 1.2), (0, -0.1, -2.1), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 0.02, parent=B.shR, coll=B.coll, rot=(0, a, 0))
    gold(B, tg); twinkle("tw10", (0, -33.6, 0), tg + 0.2, t1, 3)
    cam = Cam(); cam.push(t0, t1, (0, -34.6, 4.0), 10.2, 8.6, yaw=10, pitch=0, lens=24, fstop=7, yaw1=0); cam.handheld(1.1)


def goal():
    Mw = mat("goal_w", hexc("#ffffff"), 0.4); Mn = mat("net", hexc("#e8eef4"), 0.8)
    for x in (-6, 6):
        cyl(f"gp{x}", 0.22, 8, (x, -31, 4), Mw, 14)
    cyl("gb", 0.22, 12.4, (0, -31, 8), Mw, 14, rot=(0, 90, 0))
    for i in range(13):
        cyl(f"nv{i}", 0.035, 8, (-6 + i, -28.6, 4), Mn, 6)
    for i in range(8):
        cyl(f"nh{i}", 0.035, 12, (0, -28.6, 0.6 + i), Mn, 6, rot=(0, 90, 0))
    box("pitch", (60, 30, 0.12), (0, -36, 0.09), mat("grass", hexc("#5fb04a"), 0.9), 0); box("gl", (30, 0.3, 0.14), (0, -31.6, 0.1), Mw, 0)


def goalie(t0, t1, p):
    K = _live(chars.Char("Goal", skin="#c68a5e", shirt="#c8f02a", pants="#1d1d24", hair="buzz", hair_color="#1d1714", face="hero", sleeves="long"), t0, t1, "terror"); K.pose(t0, loc=p, rot=0, armL=(60, 62), armR=(60, 62), legL=(16, 18), legR=(16, 18), torso=(0, 12, 0), hipz=-0.25); still(K, -1)
    for sh in (K.shL, K.shR):
        box("glv" + sh.name, (1.25, 1.2, 0.95), (0, 0, -1.7), mat("glv", hexc("#ff7a1a"), 0.5), 0.18, parent=sh, coll=K.coll)
    return K


@S(11, 39, 42, "The goalie blinked: extreme close, one blink")
def s11(t0, t1):
    street(); goal(); K = goalie(t0, t1, (0, -33.5, 0)); tb = T(41) + 0.12; K.face(t0, "terror"); K.face(tb, eyes="closed", mouth="grimace_wide"); K.face(tb + 0.14, eyes="wide", mouth="o")
    tlight((4.6, -29, 0), ((0, "r"),)); drp = sphere("sweat", 0.1, (0.45, -34.3, 5.0), mat("swt", hexc("#8fd6ff"), 0.1), (1, 1, 1.5), seg=10); drp.keyframe_insert("location", frame=F(t0)); drp.location[2] = 4.3; drp.keyframe_insert("location", frame=F(t1))
    cam = Cam(); cam.push(t0, t1, (0, -33.9, 4.5), 7.4, 5.2, yaw=6, pitch=0, lens=28, fstop=5); cam.handheld(0.7)
    sfx(tb, "squeak", 0.6)


@S(12, 42, 43, "Ding!: gold goalie, the ball rolls past into the net")
def s12(t0, t1):
    street(); goal(); K = goalie(t0, t1, (0, -33.5, 0)); K.face(t0, eyes="wide", mouth="o"); gold(K, t0 + 0.05); twinkle("tw12", (0, -33.5, 0), t0 + 0.2, t1, 3)
    b = sphere("fb", 0.55, (4.4, -40, 0.7), mat("fb", hexc("#ffffff"), 0.4), seg=20); b.keyframe_insert("location", frame=F(t0)); b.location = (2.8, -29.6, 0.7); b.keyframe_insert("location", frame=F(t1))
    for i in range(5):
        sphere(f"fbk{i}", 0.2, (math.cos(i * 1.26) * 0.42, math.sin(i * 1.26) * 0.42, 0.1 * (-1) ** i), mat("fbk", hexc("#1d1d24"), 0.4), parent=b, seg=10)
    cam = Cam(); cam.push(t0, t1, (0, -33, 4.2), 15, 13.5, yaw=6, pitch=2, lens=21, fstop=12); cam.handheld(1.1)
    sfx(t0 + 0.4, "cheer", 0.4)


@S(13, 43, 47, "And Grandma was dancing: full disco under the red light")
def s13(t0, t1):
    street(); tlight((4.4, -30, 0), ((0, "r"),)); G = granny(t0, t1, "joy", ST, 0); t, k = t0, 0
    while t <= t1 + 0.05:
        s = (-1) ** k; G.pose(t, armR=(168, 26) if s > 0 else (20, 40), armL=(20, 40) if s > 0 else (168, 26), torso=(0, 0, 9 * s), head=(0, 0, -10 * s), legL=(24 if s > 0 else 0, 6), legR=(0 if s > 0 else 24, 6), hipz=0.0); G.pose(t + 0.1, hipz=0.3); t += 0.2; k += 1
    box("boom", (2.4, 0.9, 1.4), (-3.2, -34.5, 0.75), mat("bmk", hexc("#23262e"), 0.4), 0.1)
    for sx in (-1, 1):
        cyl(f"bmc{sx}", 0.45, 0.12, (-3.2 + sx * 0.65, -35.0, 0.7), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 20, rot=(90, 0, 0))
    a = leo2(t0, t1, "terror", (3.4, -31.5, 0), -10); frz(a, t0, armL=(60, 30), armR=(100, 10)); a.face(t0, "terror")
    cam = Cam(); cam.push(t0, t1, (0.2, -34, 4.0), 13.5, 11.8, yaw=-7, pitch=2, lens=22, fstop=9, yaw1=4); cam.handheld(1.2)
    sfx(t0, "crowd", 0.3); sfx(t0 + 0.1, "snap", 0.7); sfx(t0 + 0.5, "snap", 0.7)


@S(14, 47, 54, "Now she's a statue in the park: gold disco Grandma on a plinth, pigeons on her")
def s14(t0, t1):
    park(); z = plinth("pa", (0, -33, 0)); G = gran_gold(t0, t1, (0, -33, z)); twinkle("tw14", (0, -33, z), t0, t1, 6)
    p, hp = pigeon2("pg14", (-0.15, 0.05, 1.12), 0.8, 20); p.parent = G.head; bob_head(hp, t0, t1); q, hq = pigeon2("pg14b", (3.2, -35.5, 0.1), 1.3, -30); bob_head(hq, t0, t1, 2.4)
    M = mom(t0, t1, "aww" if False else "smile", (-4.0, -35, 0.1), 0); M.pose(t0, loc=(-3.2, -35.6, 0.1), rot=150); M.pose(t0, head=(-20, -16, 0))
    cam = Cam(); ck(cam, t0, (4, -48, 2.6), (0, -33, 4.4), 21, 12); ck(cam, t1, (-2.4, -48, 3.0), (0, -33, 4.9), 21, 12); cam.handheld(0.9)
    sfx(t0 + 0.05, "stomp", 0.7); sfx(T(53), "pigeon", 0.7)


# ================================================================== ME
@S(15, 54, 59, "Me? I can't sit still: Eddie vibrating on a bench")
def s15(t0, t1):
    street(); Mw = wood("wood_bench", "#6e4229", "#a06a45", 2.0); box("bn1", (5, 1.6, 0.3), (0, -33.6, 1.9), Mw, 0.05); box("bn2", (5, 0.3, 1.6), (0, -32.7, 3.4), Mw, 0.05)
    for x in (-2, 2):
        box(f"bnl{x}", (0.3, 1.3, 1.8), (x, -33.5, 0.9), mat("lamp_pole", hexc("#2b3038"), 0.4, metal=0.6), 0.03)
    E = ed(t0, t1, "grin", (0, -34, 0.6), 0); t, k = t0, 0
    while t <= t1 + 0.05:
        s = (-1) ** k; E.pose(t, loc=(0.5 * s * (k % 3 > 0), -34, 0.55 + 0.35 * (k % 2)), legL=(82 + 16 * s, 6), legR=(82 - 16 * s, 6), armL=(60 + 40 * s, 30), armR=(60 - 40 * s, 30), head=(16 * s, 0, 10 * s), torso=(0, 0, 5 * s)); t += 0.11; k += 1
    cam = Cam(); cam.push(t0, t1, (0, -34, 3.9), 10.6, 9.0, yaw=8, pitch=2, lens=24, fstop=7); cam.handheld(1.4)
    sfx(t0 + 0.2, "creak", 0.6); sfx(t0 + 0.5, "squeak", 0.6)


@S(16, 59, 64, "Not even for one photo: family portrait, flash, Eddie sideways")
def s16(t0, t1):
    street(); tf = T(63); M = mom(t0, t1, "smile", (-2.4, -33, 0), 6); Q = dad3(t0, t1, "smile", (2.4, -33, 0), -6); E = ed(t0, t1, "joy", (0, -35, 0), 0); E.jump(t0 + 0.05, 1.8, 0.45, (0, -35, 0)); E.pose(tf - 0.12, loc=(0, -35, 0.4), torso=(0, 0, 0)); E.pose(tf, loc=(0.4, -35.2, 1.9), torso=(20, 0, 34), armL=(140, 50), armR=(60, 90), legL=(40, 30), legR=(-20, 30), head=(0, 0, 12)); E.pose(t1, loc=(0.5, -35.2, 1.7)); E.face(tf - 0.05, "laugh" if False else "joy")
    for c in (M, Q):
        c.face(tf + 0.1, "bored")
    fl = light("flash", "AREA", (0, -46, 7), 0, (1, 1, 1), 5, target=(0, -34, 4)); fl.data.keyframe_insert("energy", frame=F(tf) - 1); fl.data.energy = 26000; fl.data.keyframe_insert("energy", frame=F(tf)); fl.data.energy = 0; fl.data.keyframe_insert("energy", frame=F(tf + 0.18))
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.0), 13.2, 12, yaw=0, pitch=1, lens=22, fstop=10); cam.handheld(0.8)
    sfx(tf, "snap"); sfx(tf + 0.02, "click")


# ================================================================== THINGS DISAPPEAR
def mailb(loc):
    r = empty("mbx", loc); Mb = mat("mb_blue", hexc("#2456c8"), 0.35, metal=0.2); box("mb_b", (2.1, 1.9, 2.8), (0, 0, 2.0), Mb, 0.12, parent=r); cyl("mb_t", 1.0, 2.08, (0, 0, 3.4), Mb, 32, rot=(0, 90, 0), parent=r); label3d("mb_l", "MAIL", (0, -0.98, 2.3), 0.62, "#ffffff", parent=r); return r


@S(17, 64, 69, "Then things started to disappear: mailbox, ball, bench... pop, pop, pop")
def s17(t0, t1):
    street(); a = mailb((-3.4, -33, 0)); b = empty("lampx", (3.3, -33, 0)); cyl("lx1", 0.18, 7, (0, 0, 3.5), mat("lamp_pole", hexc("#2b3038"), 0.4, metal=0.6), 12, parent=b); sphere("lx2", 0.7, (0, 0, 7.4), mat("lp_g", (1, .95, .8), 0.3, emit=(1, .95, .8), estr=1.5), parent=b, seg=16)
    d = empty("bk", (0, -35, 0)); Mt = mat("tire", hexc("#111111"), 0.7); Mf = mat("bikef", hexc("#ff3b5c"), 0.3)
    for x in (-1.5, 1.5):
        torus(f"bw{x}", 0.95, 0.12, (x, 0, 1.0), Mt, parent=d, seg=26)
    for i, (x0, z0, x1, z1) in enumerate(((-1.5, 1, -0.5, 2.4), (-0.5, 2.4, 1.0, 2.5), (1.0, 2.5, 1.5, 1.0), (-1.5, 1, 0.1, 1.0), (0.1, 1.0, 1.0, 2.5), (0.1, 1.0, -0.6, 2.8), (1.0, 2.5, 0.9, 3.2))):
        L_ = math.hypot(x1 - x0, z1 - z0); cyl(f"bf{i}", 0.09, L_, ((x0 + x1) / 2, 0, (z0 + z1) / 2), Mf, 10, rot=(0, math.degrees(math.atan2(x1 - x0, z1 - z0)), 0), parent=d)
    box("bseat", (0.7, 0.35, 0.16), (-0.65, 0, 2.9), Mt, 0.06, parent=d); box("bhb", (0.14, 1.3, 0.12), (0.9, 0, 3.25), Mt, 0.04, parent=d)
    for o, wi, p in ((a, 65, (-3.4, -34.5, 2.4)), (b, 66, (3.3, -34.5, 4)), (d, 68, (0, -36, 1.8))):
        t = T(wi) + 0.05; gone(o, t); puff(f"pf{wi}", p, t, 1.2); sfx(t, "poof", 0.8)
    cam = Cam(); cam.push(t0, t1, (0, -34, 3.6), 14.5, 13.2, yaw=-4, pitch=3, lens=22, fstop=10); cam.handheld(1.0)


def flip(t0, t1, wr, wg, yaw, tgt_shift=0.0):
    """Traffic light close-up: red ... green."""
    street(); tr, tg = T(wr), T(wg); tlight((0, -34, 7.0), ((0, "g"), (tr, "r"), (tg, "g")), 1.0, 0, pole=False); red(tr); green(tg)
    cam = Cam(); cam.push(t0, t1, (tgt_shift, -34.5, 7.0), 9.6, 8.2, yaw=yaw, pitch=-8, lens=25, fstop=8); cam.crash(tr, 22, 25, 0.08); cam.crash(tg, 25, 28, 0.08); cam.handheld(1.2)


@S(18, 69, 73, "Red light. Green light.")
def s18(t0, t1):
    flip(t0, t1, 69, 71, -16)


@S(19, 73, 78, "The mayor's hat was gone!: he pats a bald head")
def s19(t0, t1):
    street(); M = chars.Char("Mayor", skin="#efd9c0", shirt="#22232a", pants="#22232a", hair="bald", face="mustache", sleeves="long", extras=("collar:#f4f4f4",)); box("My_tie", (0.36, 0.06, 1.3), (0, -0.57, 1.25), mat("tie_red", hexc("#c8261e"), 0.4), 0.03, parent=M.hip, coll=M.coll); box("My_sash", (0.3, 0.05, 2.3), (0.35, -0.55, 1.05), mat("sash_gold", hexc("#e2b23a"), 0.35, 0.4), 0.02, parent=M.hip, coll=M.coll, rot=(0, 30, 0))
    _live(M, t0, t1, "smile"); M.pose(t0, loc=ST, rot=4, armR=(30, 10)); ts = T(75)
    for k in range(4):
        M.pose(ts - 0.05 + k * 0.12, armR=(168 + 10 * (k % 2), -20), armL=(168 + 10 * ((k + 1) % 2), -20))
    M.face(ts, "shock"); M.face(T(77), "scream"); M.look(ts, 0, -10); sphere("shine", 0.09, (0.25, -0.5, 0.52), mat("shn", (1, 1, 1), 0.1, emit=(1, 1, 1), estr=3), (1.6, 0.5, 0.8), parent=M.head, coll=M.coll, seg=10)
    cam = Cam(); cam.push(t0, t1, up(ST, 4.7), 8.4, 6.6, yaw=-8, pitch=3, lens=26, fstop=5, yaw1=2); cam.handheld(1.1)
    sfx(ts, "squeak", 0.7); sfx(T(77), "gasp", 0.8)


@S(20, 78, 82, "Red light. Green light.")
def s20(t0, t1):
    flip(t0, t1, 78, 80, 18)


@S(21, 82, 87, "The bus had no wheels!: it sits flat on the road, driver stares")
def s21(t0, t1):
    street(); b = bus("bs", (0, -31, -0.55), (0, 0, 0), 1.05)
    for o in list(D.objects):
        if o.name.startswith("bs_wh"):
            D.objects.remove(o, do_unlink=True)
    b.keyframe_insert("location", frame=F(t0)); tw = T(86); b.location[2] = 0.35; b.keyframe_insert("location", frame=F(t0)); b.keyframe_insert("location", frame=F(tw) - 2); b.location[2] = -0.62; b.keyframe_insert("location", frame=F(tw + 0.08)); dust("d21", (0, -33.4, 0.2), tw + 0.08, 0.7)
    P = pilot(t0, t1, "shock"); P.pose(t0, loc=(-4.3, -37, 0), rot=30); P.act(t0 + 0.1, "hands_head"); K = townie(17, t0, t1, "gasp"); K.pose(t0, loc=(4.5, -37, 0), rot=-30); K.act(T(85), "point")
    cam = Cam(); ck(cam, t0, (1.6, -52, 5.4), (0, -32, 3.4), 20, 14); ck(cam, t1, (0.8, -50.4, 5.0), (0, -32, 3.0), 20, 14); cam.crash(tw, 20, 22, 0.08); cam.handheld(1.2)
    sfx(tw + 0.05, "crash", 0.8); sfx(T(84), "gasp", 0.6)


@S(22, 87, 91, "Red light. Green light.")
def s22(t0, t1):
    flip(t0, t1, 87, 89, 0)


@S(23, 91, 95, "Somebody took my lunch!: empty lunchbox, one crumb")
def s23(t0, t1):
    street(); E = ed(t0, t1, "gasp", ST, 0); E.pose(t0, armL=(76, -8), armR=(76, -8), head=(0, 20, 0)); r = empty("lbx", (0, -36.3, 2.7), rot=(34, 0, 0)); Mb = mat("lbx", hexc("#ff4a3a"), 0.4); box("lb1", (2.2, 1.5, 0.12), (0, 0, 0), Mb, 0.04, parent=r)
    for sx in (-1, 1):
        box(f"lbs{sx}", (0.1, 1.5, 0.55), (sx * 1.08, 0, 0.27), Mb, 0.03, parent=r); box(f"lbf{sx}", (2.2, 0.1, 0.55), (0, sx * 0.72, 0.27), Mb, 0.03, parent=r)
    box("lbl", (2.2, 0.1, 0.9), (0, 0.95, 0.75), Mb, 0.05, parent=r, rot=(-40, 0, 0)); sphere("crumb", 0.1, (0.3, -0.1, 0.14), mat("bread", hexc("#d9a55c"), 0.8), parent=r, seg=8); tl = T(94); E.face(tl, "cry"); E.look(tl, 0, -6)
    cam = Cam(); cam.push(t0, t1, (0, -35, 4.2), 9.6, 8.2, yaw=6, pitch=24, lens=24, fstop=8); cam.handheld(1.2)
    sfx(t0 + 0.05, "gasp"); sfx(tl, "deflate", 0.7)


# ================================================================== THE STAKEOUT
@S(24, 95, 97, "But how?")
def s24(t0, t1):
    street(); E = ed(t0, t1, "sus", ST, -8); E.act(t0, "think")
    cam = Cam(); cam.push(t0, t1, up(ST, 4.5), 6.8, 5.8, yaw=-8, pitch=0, lens=27, fstop=4); cam.handheld(0.9)


@S(25, 97, 102, "Nobody can move on red: a dead still crowd, only a fly moves")
def s25(t0, t1):
    street(); tlight((0, -27.5, 0), ((0, "r"),)); red(t0 + 0.03)
    for i, (x, y, r, kw) in enumerate(((-3.6, -34, 20, dict(armL=(150, 20), legL=(40, 0), legR=(-20, 0))), (0, -35.4, -6, dict(armL=(90, 10), armR=(90, 10), torso=(0, 20, 0), legL=(30, 0))), (3.7, -34, -20, dict(armR=(120, 40), armL=(60, 60), legR=(40, 10))))):
        K = (mom, leo2, dad3)[i](t0, t1, "terror", (x, y, 0), r); frz(K, t0, **kw); K.face(t0, ("terror", "scared", "terror")[i])
    f = sphere("fly", 0.13, (0, 0, 0), mat("flyk", hexc("#111111"), 0.4), seg=10); n = 14
    for k in range(n + 1):
        u = k / n; f.location = (-4 + 8 * u, -37.4 + math.sin(u * 17) * 0.3, 5.2 + math.sin(u * 21) * 0.8); f.keyframe_insert("location", frame=F(t0 + (t1 - t0) * u))
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.4), 15, 13.4, yaw=-6, pitch=2, lens=21, fstop=12, yaw1=4); cam.handheld(0.5)
    sfx(t0 + 0.2, "crickets", 0.7)


@S(26, 102, 110, "So on the next red light, I watched: frozen Eddie, only the eyes slide")
def s26(t0, t1):
    street(); tr = T(106); tlight((2.6, -30, 0), ((0, "g"), (tr, "r"))); red(tr); E = ed(t0, t1, "determined", (-0.6, -35, 0), 0); E.act(t0 + 0.05, "hold"); E.pose(tr, armL=(100, 20), armR=(-30, 20), legL=(26, 0), legR=(-20, 0)); still(E, tr); E.face(tr, "terror"); te = T(109); E.face(te, eyes="side_l", mouth="flat"); E.face(te + 0.25, eyes="side_r", mouth="flat")
    cam = Cam(); cam.push(t0, t1, (0.1, -34.6, 4.9), 11.5, 7.6, yaw=6, pitch=0, lens=24, fstop=7, yaw1=-2); cam.crash(tr, 24, 26, 0.08); cam.handheld(0.7)
    sfx(te, "squeak", 0.6); sfx(te + 0.25, "squeak", 0.5)


@S(27, 110, 114, "And I saw him: skates roll silently past frozen legs")
def s27(t0, t1):
    street(); 
    for i, x in enumerate((-4.6, 0.2, 4.8)):
        K = townie(50 + i * 4, t0, t1, "terror"); frz(K, t0, loc=(x, -32.5, 0), rot=(20, -10, -25)[i], legL=(24, 0), legR=(-20, 0)); K.face(t0, "terror")
    R = ray(t0, t1, ST, 90); glide(R, t0, t1, (-7.5, -36, 0), (2.0, -36, 0))
    cam = Cam(); ck(cam, t0, (-1.5, -47, 1.3), (-2.6, -35, 1.9), 25, 9); ck(cam, t1, (0.8, -47, 1.3), (1.0, -35, 1.9), 25, 9); cam.handheld(0.8)
    sfx(t0, "wind", 0.5); sfx(t0 + 0.1, "zip", 0.6)


@S(28, 114, 116, "Rollerskate Ray!: hero reveal, low, gliding at the lens")
def s28(t0, t1):
    street((55, 0, -20)); R = ray(t0, t1, ST, 0, "smug"); glide(R, t0, t1, (0.6, -30, 0), (0, -34.5, 0)); label3d("rl", "RAY", (0, -26, 9.8), 2.6, "#ff4fa3")
    cam = Cam(); ck(cam, t0, (1.6, -49, 1.6), (0.3, -32, 5.2), 21, 12); ck(cam, t1, (1.0, -48.4, 1.6), (0, -34, 5.0), 21, 12); cam.crash(t0, 16, 21, 0.14); cam.handheld(1.3)
    sfx(t0, "boom", 0.8); sfx(t0 + 0.05, "whoosh", 0.7)


@S(29, 116, 119, "He wasn't moving: stone still face")
def s29(t0, t1):
    street(); R = ray(t0, t1, ST, 6, "smug"); R.face(t0, eyes="half", mouth="flat")
    for i in range(3):
        W.cloud(f"cl{i}", (-20 + i * 18, 30, 26 + i * 3), 1.4, None, i)
    cam = Cam(); cam.push(t0, t1, (0, -34, 5.3), 7.4, 6.2, yaw=6, pitch=0, lens=26, fstop=4); cam.handheld(0.4)
    sfx(t0 + 0.05, "crickets", 0.5)


@S(30, 119, 122, "He was rolling!: the wheels, spinning")
def s30(t0, t1):
    street(); R = ray(t0, t1, ST, 70); glide(R, t0, t1, (-2.0, -35, 0), (2.0, -35.6, 0))
    for i in range(5):
        s = box(f"spd{i}", (3.2, 0.03, 0.05), (-4 - i * 0.6, -34 - i * 0.5, 0.4 + i * 0.5), mat("spdl", (1, 1, 1), 0.5, emit=(1, 1, 1), estr=0.8), 0); s.keyframe_insert("location", frame=F(t0)); s.location[0] += 4; s.keyframe_insert("location", frame=F(t1))
    cam = Cam(); ck(cam, t0, (-0.6, -42.6, 0.9), (-1.6, -35, 1.2), 24, 7); ck(cam, t1, (1.0, -42.6, 0.9), (1.4, -35.4, 1.2), 24, 7); cam.crash(T(121), 22, 25, 0.1); cam.handheld(1.0)
    sfx(t0, "zip", 0.8); sfx(T(121), "whoosh", 0.7)


@S(31, 122, 129, "He rolled right up to me: frozen Eddie, Ray glides in nose to nose")
def s31(t0, t1):
    street(); tlight((4.8, -29, 0), ((0, "r"),)); E = eddie(t0, t1, "terror", extras=("backpack",)); frz(E, t0, loc=(1.6, -34.5, 0), rot=-30, armL=(100, 20), armR=(-30, 20), legL=(26, 0), legR=(-20, 0)); E.face(t0, eyes="side_r", mouth="grimace_wide")
    R = ray(t0, t1, ST, 62); glide(R, t0, t1, (-9.5, -31.5, 0), (-1.5, -35.2, 0)); E.face(T(127), eyes="terror", mouth="grimace_wide")
    cam = Cam(); ck(cam, t0, (0.5, -50, 3.6), (-2.4, -34, 4.3), 20, 12); ck(cam, t1, (0.2, -46.6, 4.2), (0, -34.6, 4.6), 22, 10); cam.handheld(0.8)
    sfx(t0, "wind", 0.6); sfx(t0 + 0.2, "zip", 0.5)


@S(32, 129, 133, "And he took my backpack: hooked on the stiff arm as he rolls off")
def s32(t0, t1):
    street(); E = ed(t0, t1, "terror", (0.4, -34.5, 0), -20); frz(E, t0, armL=(100, 20), armR=(-30, 20), legL=(26, 0), legR=(-20, 0)); E.face(t0, eyes="terror", mouth="grimace_wide"); E.face(T(131), eyes="side_l", mouth="frown")
    R = ray(t0, t1, ST, 90, "grin", pack=True); glide(R, t0, t1, (-3.4, -33, 0), (6.0, -33.6, 0)); R.face(t0, eyes="half", mouth="grin")
    cam = Cam(); ck(cam, t0, (0.2, -48, 4.0), (-0.8, -34, 4.3), 21, 12); ck(cam, t1, (1.2, -47.5, 4.0), (2.2, -34, 4.3), 21, 12); cam.handheld(0.9)
    sfx(t0 + 0.1, "swat"); sfx(t0 + 0.15, "zip", 0.7)


@S(33, 133, 139, "And my nose started to itch: extreme close, red glowing nose, crossed eyes, sweat")
def s33(t0, t1):
    street(); E = ed(t0, t1, "terror", ST, 0); still(E, -1); E.face(t0, eyes="wide", mouth="grimace_wide"); E.face(T(135), eyes="down", mouth="wavy"); E.face(T(138), eyes="cry", mouth="grimace_wide")
    n = sphere("nose", 0.13, (0, -0.68, -0.02), mat("nose", hexc("#ff6a5a"), 0.4, emit=hexc("#ff3b2f"), estr=0.8), parent=E.head, coll=E.coll, seg=16); t, k = T(135), 0; n.scale = (0.5,) * 3; n.keyframe_insert("scale", frame=F(t0))
    while t < t1:
        n.scale = ((1.5 if k % 2 else 1.0),) * 3; n.keyframe_insert("scale", frame=F(t)); t += 0.09; k += 1
    f = empty("fth", (1.6, -35.6, 4.3)); box("fth1", (0.62, 0.04, 0.2), (0.25, 0, 0), mat("fthw", hexc("#ffffff"), 0.8), 0.02, parent=f, rot=(0, 14, 0)); f.keyframe_insert("location", frame=F(t0)); f.location = (0.42, -35.0, 4.5); f.keyframe_insert("location", frame=F(T(135))); f.location = (0.24, -35.0, 4.56); f.keyframe_insert("location", frame=F(t1)); noise(f, "rotation_euler", 1, 0.8, 4)
    for i, x in enumerate((-0.5, 0.52)):
        d = sphere(f"sw{i}", 0.09, (x, -34.45, 5.0), mat("swt", hexc("#8fd6ff"), 0.1), (1, 1, 1.5), seg=10); d.keyframe_insert("location", frame=F(t0 + i * 0.2)); d.location[2] = 4.1; d.keyframe_insert("location", frame=F(t1))
    cam = Cam(); cam.push(t0, t1, up(ST, 4.6), 5.4, 3.9, yaw=4, pitch=0, lens=29, fstop=5); cam.handheld(0.5)
    sfx(T(135), "tickle", 0.8); sfx(T(138), "rise", 0.5)


@S(34, 139, 143, "Then I noticed something: eyes go to the skates")
def s34(t0, t1):
    street(); E = ed(t0, t1, "terror", ST, 0); still(E, -1); ts = T(142); E.face(t0, eyes="wide", mouth="flat"); E.face(ts, eyes="side_l", mouth="o")
    cam = Cam(); cam.push(t0, t1, up(ST, 4.6), 5.8, 4.4, yaw=-8, pitch=2, lens=29, fstop=4); cam.handheld(0.5)
    sfx(ts, "ding", 0.6)


@S(35, 143, 148, "Skates don't have brakes: he rolls stiffly into a trash can and keeps going")
def s35(t0, t1):
    street(); R = ray(t0, t1, ST, 76, "smug", pack=True); th = T(147); glide(R, t0, t1, (-6.5, -34, 0), (4.0, -35, 0)); R.face(th, eyes="wide", mouth="flat")
    c = empty("can", (1.6, -35.2, 0)); cyl("can1", 0.95, 2.4, (0, 0, 1.2), mat("can", hexc("#8b95a1"), 0.35, metal=0.6), 20, parent=c, r2=1.05); cyl("can2", 1.12, 0.22, (0, 0, 2.5), mat("can", hexc("#8b95a1"), 0.35, metal=0.6), 20, parent=c)
    arc(c, th, th + 0.6, (1.6, -35.2, 0), (6.2, -37.6, 0.6), 3.0, (60, 200, 90))
    for i in range(6):
        b = box(f"tr{i}q", (0.5, 0.4, 0.06), (1.6, -35.2, 1.6), mat("letter", hexc("#ffffff"), 0.6, emit=(1, 1, 1), estr=0.15), 0.01); pop(b, th, 1); arc(b, th, th + 0.7, (1.6, -35.2, 1.8), (1.6 + math.cos(i) * 4, -35.6 + math.sin(i) * 2, 0.1), 3.4, (300, 200, 90))
    cam = Cam(); ck(cam, t0, (0, -50, 3.0), (-2.6, -34, 3.8), 20, 14); ck(cam, t1, (0.6, -49, 3.0), (1.6, -35, 3.8), 21, 12); cam.handheld(1.0)
    sfx(t0, "zip", 0.6); sfx(th, "clang"); sfx(th + 0.1, "crash", 0.6)


@S(36, 148, 152, "And I had a banana: eyebrows, banana comes up")
def s36(t0, t1):
    street(); E = ed(t0, t1, "smug", ST, 4); E.pose(t0, armR=(10, 10)); tu = T(151); E.pose(tu - 0.06, armR=(30, 6)); E.pose(tu + 0.1, armR=(150, 14)); E.pose(tu + 0.18, armR=(146, 12)); banana("bn", E.shR, (0.1, -0.1, -2.0), (0, 180, 90), 1.3, E.coll); E.face(tu, "grin")
    cam = Cam(); cam.push(t0, t1, (-0.7, -34, 4.7), 9.6, 8.0, yaw=8, pitch=-2, lens=24, fstop=5); cam.handheld(0.9)
    sfx(tu, "fwip"); sfx(tu + 0.1, "sparkle", 0.6)


# ================================================================== THE TRAP
@S(37, 152, 154, "Green light!")
def s37(t0, t1):
    street(); tg = t0 + 0.04; tlight((0, -34, 7.0), ((0, "g"),), 1.0, 0, pole=False); green(tg)
    cam = Cam(); cam.push(t0, t1, (0, -34.5, 6.6), 10, 8.0, yaw=12, pitch=-8, lens=25, fstop=8); cam.crash(tg, 19, 25, 0.12); cam.handheld(1.4)
    sfx(tg, "whoosh", 0.7)


@S(38, 154, 160, "I ate it really fast: chipmunk chewing, bits fly")
def s38(t0, t1):
    street(); E = ed(t0, t1, "determined", ST, 0); b = banana("bn", None, (0, -35.3, 3.6), (0, -90, 0), 1.25); t, k = t0, 0
    b.keyframe_insert("scale", frame=F(t0))
    while t < t1 - 0.05:
        E.pose(t, head=(0, 14, 0), armL=(104, -20), armR=(104, -20)); E.pose(t + 0.07, head=(0, -4, 0), armL=(112, -20), armR=(112, -20)); E.face(t, eyes="closed", mouth="talk_wide"); E.face(t + 0.07, eyes="angry", mouth="grin")
        if k % 2 == 0:
            sfx(t, "chomp", 0.7)
        for j in range(2):
            c = sphere(f"bt{k}{j}", 0.1, (0, 0, 0), mat("banana_i", hexc("#fff3c0"), 0.8), seg=8); arc(c, t, t + 0.4, (0, -35.2, 4.2), ((-1) ** j * (1 + k * 0.1), -36.2, 1.5), 0.8, (0, 0, 0), 5)
        q = 1.25 * (1 - 0.85 * (t - t0) / (t1 - t0)); b.scale = (q, q, q); b.keyframe_insert("scale", frame=F(t)); t += 0.14; k += 1
    cam = Cam(); cam.push(t0, t1, (0, -34.4, 4.2), 7.6, 6.2, yaw=-6, pitch=2, lens=26, fstop=5); cam.handheld(1.5)
    sfx(t1 - 0.12, "gulp")


@S(39, 160, 163, "I dropped the peel: it splats toward the lens")
def s39(t0, t1):
    street(); p = peel("pl", (0.4, -37, 5), 1.5); tl = T(162); arc(p, t0, tl, (-0.6, -35.6, 5.2), (0.2, -38.0, 0.05), 0.6, (0, 0, 200), 7)
    for dt, sx, sz in ((0, 1.5, 1.5), (0.05, 2.0, 0.7), (0.14, 1.5, 1.6), (0.2, 1.5, 1.5)):
        p.scale = (sx, sx, sz); p.keyframe_insert("scale", frame=F(tl + dt))
    E = ed(t0, t1, "smug", (0.2, -33, 0), 0); E.pose(t0, armR=(100, 0)); E.pose(t0 + 0.2, armR=(50, 20)); E.look(tl, 0, 18)
    cam = Cam(); ck(cam, t0, (1.4, -47.5, 2.8), (0, -35, 3.8), 23, 10); ck(cam, t1, (0.8, -46.4, 1.6), (0.1, -36.5, 2.0), 23, 9); cam.handheld(1.0)
    sfx(tl, "splat")


@S(40, 163, 165, "Red light!: Eddie freezes in a silly pose, peel in front")
def s40(t0, t1):
    street(); tr = t0 + 0.04; tlight((3.0, -30, 0), ((0, "r"),)); red(tr); E = ed(t0, t1, "terror", (-1.2, -34.5, 0), 6); frz(E, t0, armL=(150, 40), armR=(30, 80), legL=(60, 10), legR=(0, 2), torso=(0, 0, -6)); E.face(t0, eyes="wide", mouth="grin"); peel("pl", (1.3, -37, 0.05), 1.3)
    cam = Cam(); cam.push(t0, t1, (0.4, -33.5, 5.4), 16.5, 15, yaw=4, pitch=0, lens=21, fstop=14); cam.crash(t0, 18, 21, 0.1); cam.handheld(0.8)


@S(41, 165, 168, "Here came Ray: far away, gliding in, peel big in front")
def s41(t0, t1):
    street(); peel("pl", (0.5, -42.6, 0.05), 1.25); R = ray(t0, t1, ST, 0, "smug"); glide(R, t0, t1, (-3.4, -14, 0), (-1.6, -24, 0))
    cam = Cam(); ck(cam, t0, (0.6, -50.5, 1.9), (-0.6, -34, 2.9), 23, 16); ck(cam, t1, (0.6, -50.0, 1.7), (-0.4, -34, 2.7), 23, 16); cam.handheld(0.7)
    sfx(t0, "wind", 0.6); sfx(t0 + 0.1, "zip", 0.4)


@S(42, 168, 169, "Closer")
def s42(t0, t1):
    street(); R = ray(t0, t1, ST, 0, "smug"); glide(R, t0, t1, (-0.8, -28, 0), (-0.4, -33.5, 0)); peel("pl", (0.2, -40.2, 0.05), 1.3)
    cam = Cam(); ck(cam, t0, (0.8, -49, 2.0), (-0.3, -33, 3.6), 23, 14); ck(cam, t1, (0.7, -48.6, 2.0), (-0.2, -34, 3.6), 23, 14); cam.handheld(0.7)
    sfx(t0, "stomp", 0.5)


@S(43, 169, 170, "Closer: wheels, peel")
def s43(t0, t1):
    street(); R = ray(t0, t1, ST, 78); glide(R, t0, t1, (-3.6, -35, 0), (-0.4, -35, 0)); peel("pl", (2.0, -35.6, 0.05), 1.15)
    cam = Cam(); ck(cam, t0, (0.4, -43.4, 1.0), (-0.4, -35, 1.3), 23, 8); ck(cam, t1, (0.6, -42.6, 0.9), (0.5, -35, 1.2), 23, 8); cam.handheld(0.7)
    sfx(t0, "stomp", 0.7); sfx(t0 + 0.1, "rise", 0.6)


@S(44, 170, 171, "Fwip!: skate on peel, feet fly up")
def s44(t0, t1):
    street(); ts = t0 + 0.07; R = ray(t0, t1, (-1.0, -35, 0), 40, "shock", False); R.pose(t0, armL=(62, 40), armR=(20, 74), legL=(16, 4), legR=(-14, 4)); R.pose(ts, loc=(-0.6, -35, SZ)); R.face(ts, "panic"); R.pose(ts + 0.16, loc=(0.2, -35, 2.4), torso=(0, -44, 0), head=(0, 26, 0), legL=(78, 14), legR=(52, 14), armL=(150, 50), armR=(130, 70)); R.pose(t1, loc=(0.5, -35, 3.0), torso=(0, -52, 0))
    p = peel("pl", (0.2, -36.4, 0.05), 1.2); arc(p, ts, ts + 0.6, (0.2, -36.4, 0.05), (5.4, -39.5, 1), 5, (300, 200, 200)); dust("d44", (0, -35, 0.3), ts, 0.4)
    cam = Cam(); cam.push(t0, t1, (0.2, -35, 4.0), 14.4, 13, yaw=0, pitch=2, lens=22, fstop=10); cam.crash(ts, 22, 25, 0.08); cam.handheld(1.8)
    sfx(ts, "fwip"); sfx(ts + 0.03, "squeak", 0.7); sfx(ts + 0.08, "whoosh", 0.8)


@S(45, 171, 175, "His arms went everywhere: windmill on one skate")
def s45(t0, t1):
    street(); tlight((4.6, -29, 0), ((0, "r"),)); R = ray(t0, t1, ST, 0, "panic", False); t, k = t0, 0
    while t <= t1 + 0.05:
        s = (-1) ** k; R.pose(t, loc=(0.7 * s, -34.4, SZ + 0.15), armL=(40 + 50 * s, 70 + 35 * s), armR=(40 - 50 * s, 70 - 35 * s), legL=(60 if s > 0 else -20, 14), legR=(-24 if s > 0 else 56, 14), torso=(8 * s, 0, 16 * s), head=(0, 0, -14 * s)); t += 0.15; k += 1
    R.face(T(173), "scream"); E = ed(t0, t1, "grin", (-4.4, -31, 0), 24); frz(E, t0, armL=(150, 40), armR=(30, 80)); E.face(t0, eyes="side_l", mouth="grin")
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.2), 14.8, 12.4, yaw=-6, pitch=2, lens=22, fstop=10, yaw1=5); cam.handheld(2.0)
    sfx(t0, "squeak", 0.8); sfx(t0 + 0.35, "squeak", 0.7); sfx(t0 + 0.6, "gasp", 0.6)


@S(46, 175, 176, "Ding!: gold")
def s46(t0, t1):
    street(); R = ray(t0, t1, (0, -34, 0), 8, "panic", False); slip_pose(R, t0); R.face(t0, "panic"); gold(R, t0 + 0.05)
    cam = Cam(); cam.push(t0, t1, (0, -34, 4.4), 13.8, 12.6, yaw=6, pitch=2, lens=23, fstop=9); cam.crash(t0 + 0.05, 20, 24, 0.08); cam.handheld(1.4)
    sfx(t0 + 0.05, "boom", 0.6)


@S(47, 176, 178, "Solid gold!: orbit the frozen face, Eddie grabs the backpack")
def s47(t0, t1):
    street(); R = ray(t0, t1, (0.6, -34, 0), 0, "panic", False); slip_pose(R, t0); gold(R); R.face(t0, "panic"); twinkle("tw47", (0.6, -34, 1), t0, t1, 5); E = ed(t0, t1, "joy", (-3.2, -35.4, 0), 24); E.pose(t0, armR=(66, -14), armL=(66, -14)); b = backpack("mbp", (0, 0, 0), "#e2582a"); b.parent = E.hip; b.location = (0, -1.35, 0.7)
    cam = Cam(); cam.push(t0, t1, (-0.7, -34.4, 4.4), 13.4, 11.8, yaw=-10, pitch=0, lens=22, fstop=9, yaw1=6); cam.handheld(1.0)
    sfx(t0, "cheer", 0.8); sfx(t0 + 0.1, "sparkle")


# ================================================================== PAYOFF
@S(48, 178, 184, "Now he stands in the park: Ray on a plinth, a bird on his afro")
def s48(t0, t1):
    park(); z = plinth("pb", (0, -33, 0)); R = ray(t0, t1, (0, -33, z), 0, "panic", False); slip_pose(R, t0); R.pose(t0, loc=(0, -33, z + 0.9)); cyl("rod", 0.12, 2.4, (0, -32.7, z + 1.0), mat("stone", hexc("#b9bcb8"), 0.85), 10); gold(R); R.face(t0, "panic"); twinkle("tw48", (0, -33, z), t0, t1, 6)
    p, hp = pigeon2("pg48", (0, 0.3, 1.72), 0.8, 20); p.parent = R.head; bob_head(hp, t0, t1); K = townie(61, t0, t1, "joy", scale=0.8); K.pose(t0, loc=(-3.1, -36.6, 0.1), rot=40); K.act(t0, "point_l"); laugh(K, t0, t1)
    cam = Cam(); ck(cam, t0, (-3.4, -49, 2.6), (0, -33, 4.6), 21, 12); ck(cam, t1, (1.0, -49, 3.0), (0, -33, 4.8), 21, 12); cam.handheld(0.9)
    sfx(t0 + 0.05, "stomp", 0.8); sfx(t0 + 0.5, "pigeon", 0.7)


def pair(t0, t1, night=False):
    park(night); z = plinth("pa", (-2.5, -33, 0)); plinth("pb", (2.5, -33, 0)); G = gran_gold(t0, t1, (-2.5, -33, z), 8); R = ray(t0, t1, (2.5, -33, z), -8, "panic", False); slip_pose(R, t0); R.pose(t0, loc=(2.5, -33, z + 0.9)); cyl("rod", 0.12, 2.4, (2.5, -32.7, z + 1.0), mat("stone", hexc("#b9bcb8"), 0.85), 10); gold(R); R.face(t0, "panic"); return G, R, z


@S(49, 184, 188, "right next to Grandma: slide across to the pair")
def s49(t0, t1):
    G, R, z = pair(t0, t1); twinkle("tw49", (-2.5, -33, z), t0, t1, 3); twinkle("tw49b", (2.5, -33, z), t0 + 0.1, t1, 3, seed=5)
    cam = Cam(); ck(cam, t0, (3.4, -49, 3.4), (2.0, -33, 4.6), 21, 12); ck(cam, t1, (0, -50.5, 3.4), (0, -33, 4.6), 20, 14); cam.handheld(0.9)
    sfx(t0 + 0.1, "whoosh", 0.5); sfx(t1 - 0.3, "aww", 0.5)


@S(50, 188, 191, "And last night: moon over two gold statues")
def s50(t0, t1):
    G, R, z = pair(t0, t1, True); light("nk", "AREA", (4, -46, 12), 2600, (0.65, 0.78, 1.0), 8, target=(0, -33, 4)); light("nw", "AREA", (-9, -40, 6), 900, (1.0, 0.75, 0.4), 4, target=(0, -33, 4))
    cam = Cam(); ck(cam, t0, (0, -52, 2.8), (0, -33, 6.4), 20, 14); ck(cam, t1, (-0.6, -49.5, 3.4), (-0.8, -33, 5.4), 20, 14); cam.handheld(0.7)
    sfx(t0, "crickets")


@S(51, 191, None, "I saw her wink: gold Grandma, close, one wink and a gleam")
def s51(t0, t1):
    park(True); z = plinth("pa", (0, -33, 0)); G = gran_gold(t0, t1, (0, -33, z)); G.face(t0, "smile"); tw = T(194); G.face(tw, "wink"); G.face(tw + 0.42, "smile"); light("nk", "AREA", (4, -44, 11), 1700, (0.65, 0.78, 1.0), 7, target=(0, -33, 6)); light("nw", "AREA", (-6, -41, 6), 700, (1.0, 0.78, 0.45), 4, target=(0, -33, 6))
    sparkle("spw", (0.5, -34.3, z + 5.0), tw + 0.03, 0.42, 8)
    cam = Cam(); cam.push(t0, t1, (0.3, -33.6, z + 4.75), 7.6, 5.4, yaw=8, pitch=-3, lens=26, fstop=5, yaw1=0); cam.handheld(0.6)
    sfx(t0, "crickets", 0.5); sfx(tw + 0.02, "ding")
