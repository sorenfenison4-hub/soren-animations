"""masked_lady: the Japanese urban legend of the lady in the mask ("Am I pretty?"), and Eddie's three tricks. Shots keyed to script words."""
from shotkit import *
from rbx import story
from rbx.story import *
from rbx.kitbag import *
from rbx.kitbag import _live, _obj, _at

V = Video(__file__); story.bind(V)
O = (0.0, 0.0, 0.0)               # middle of the street; characters with rot 0 face -Y, cameras stand on the -Y side
tx = lambda n: os.path.join(TEX, n + ".png")


# ------------------------------------------------------------------ the street
def noshade(o):
    o.visible_shadow = False
    for c in o.children_recursive:
        c.visible_shadow = False
    return o


def fogbank(t0, t1, ys=(9, 18, 30), n=3, a=0.75, seed=1, zs=(1.0, 3.2)):
    M = img_mat("fog_puff", tx("fog_puff"), 1.0, emit=0.42 * a, alpha=True); M.surface_render_method = "BLENDED"; rnd = random.Random(seed)
    for j, y in enumerate(ys):
        for i in range(n):
            x = (i - (n - 1) / 2) * 9 + rnd.uniform(-2, 2); o = card(f"fog{j}_{i}", 19, 8, (x, y + i * 0.3, rnd.uniform(*zs)), M, "-Y"); o.visible_shadow = False
            o.keyframe_insert("location", frame=F(t0)); o.location[0] += rnd.choice((-1, 1)) * 1.2 * (t1 - t0); o.keyframe_insert("location", frame=F(t1)); set_interp(o, "location", F(t0), "LINEAR")


def jhouse(n, x, y, h=7.5, col="#c9b79c", lit=True, day=False):
    sx = 1 if x > 0 else -1
    box(n, (9, 12, h), (x, y, h / 2), mat("jh" + col, hexc(col), 0.85), 0.05); Mr = mat("kawara", hexc("#3d4a66"), 0.5)
    poly_extrude(n + "r", [(-6.4, 0), (6.4, 0), (0, 3.6)], 13.6, (x, y + 6.8, h), Mr); box(n + "rg", (0.7, 14, 0.5), (x, y, h + 3.6), Mr, 0.1)
    Mw = mat("jwin_d", hexc("#9fd3f2"), 0.1, emit=hexc("#9fd3f2"), estr=0.3) if day else mat("jwin_l", (1.0, 0.72, 0.36), emit=(1.0, 0.66, 0.3), estr=2.2) if lit else mat("jwin_o", hexc("#1c2438"), 0.2)
    for k in (-1, 1):
        box(f"{n}w{k}", (0.15, 2.6, 2.0), (x - sx * 4.52, y + k * 3, h - 1.9), Mw, 0.02); [box(f"{n}wb{k}{q}", (0.2, 0.1, 2.1), (x - sx * 4.55, y + k * 3 + q * 0.65, h - 1.9), mat("jframe", hexc("#3a2a1e"), 0.7), 0) for q in (-2, 0, 2)]


def vending(n, loc, rot=0.0, glow=True):
    r = empty(n, loc, rot=(0, 0, rot)); box(n + "b", (3.0, 2.2, 5.6), (0, 0, 2.8), mat("vm_red", hexc("#c8242c"), 0.35), 0.1, parent=r); M = img_mat("vending", tx("vending"), 0.4, emit=0.9 if glow else 0.0); card(n + "f", 2.86, 5.3, (0, -1.12, 2.85), M, "-Y", parent=r)
    if glow:
        l = light(n + "l", "AREA", (0, -1.5, 3.2), 420, (0.85, 0.95, 1.0), 2.4, rot=(90, 0, 0)); l.parent = r
    return r


def torii(n, loc, rot=0.0, s=1.0):
    r = empty(n, loc, rot=(0, 0, rot)); r.scale = (s,) * 3; M = mat("torii", hexc("#e0381f"), 0.5); Mk = mat("torii_k", hexc("#1d1a20"), 0.5)
    for sx in (-1, 1):
        cyl(f"{n}p{sx}", 0.5, 9.4, (sx * 3.6, 0, 4.7), M, 20, parent=r); cyl(f"{n}k{sx}", 0.62, 0.9, (sx * 3.6, 0, 0.45), Mk, 20, parent=r)
    box(n + "b1", (9.6, 0.6, 0.8), (0, 0, 7.4), M, 0.05, parent=r); box(n + "b2", (11.2, 0.9, 0.8), (0, 0, 9.5), M, 0.05, parent=r); box(n + "b3", (12.4, 1.2, 0.45), (0, 0, 10.1), Mk, 0.05, parent=r); box(n + "b4", (1.1, 0.5, 1.4), (0, 0, 8.4), Mk, 0.05, parent=r)
    return r


def lantern(n, loc, lit=True):
    r = empty(n, loc); M = mat("stone", hexc("#8f939c"), 0.9); cyl(n + "a", 0.75, 0.5, (0, 0, 0.25), M, 6, parent=r); cyl(n + "b", 0.3, 2.0, (0, 0, 1.4), M, 10, parent=r); box(n + "c", (1.2, 1.2, 0.3), (0, 0, 2.5), M, 0.05, parent=r)
    box(n + "d", (0.9, 0.9, 0.8), (0, 0, 3.05), mat("lan_l", (1, .6, .2), emit=(1, .55, .18), estr=4.0) if lit else M, 0.05, parent=r); cyl(n + "e", 1.1, 0.7, (0, 0, 3.8), M, 6, r2=0.15, parent=r); return r


def pole(n, x, y, lamp=True, day=False):
    Mp = mat("pole", hexc("#7a7d86"), 0.85); cyl(n, 0.3, 15, (x, y, 7.5), Mp, 14); sx = -1 if x > 0 else 1
    for z in (12.4, 13.6):
        box(f"{n}x{z}", (3.4, 0.25, 0.25), (x, y, z), Mp, 0)
    cyl(n + "t", 0.55, 1.5, (x - sx * 0.8, y, 11), mat("trafo", hexc("#a7abb4"), 0.6), 16)
    box(n + "s1", (0.66, 0.66, 1.4), (x, y, 1.6), checker_mat("polestripe", "#f6c81c", "#1b1b1f", 1.6), 0)
    if lamp:
        box(n + "a", (2.2, 0.16, 0.16), (x + sx * 1.1, y, 8.6), Mp, 0); box(n + "h", (1.4, 0.6, 0.25), (x + sx * 2.1, y, 8.5), Mp, 0.05)
        if not day:
            box(n + "g", (1.2, 0.5, 0.1), (x + sx * 2.1, y, 8.34), mat("lampglow", (1, .85, .55), emit=(1, .8, .45), estr=14), 0); light(n + "l", "SPOT", (x + sx * 2.1, y, 8.2), 2600, (1.0, 0.78, 0.45), 0.4, spot=95, blend=0.7, rot=(0, 0, 0))


def jst(t0=0, t1=1, day=False, fog=True, a=0.75, key=1.0, shrine=True, vm=True, seed=1, warm=False):
    """Japanese back street along Y: block walls, tiled houses, poles and wires, vending machine on the right, shrine on the left."""
    if day:
        W.sky(1.0); W.sun(5.0, rot=(50, 0, -7)); light("dfl", "AREA", (-3, -18, 14), 5200, (1, .97, .92), 10, target=(0, 2, 3))
    else:
        W.sky(0.55, top=(0.012, 0.014, 0.085), bottom=(0.07, 0.06, 0.22)); light("nk", "AREA", (-5, -11, 10), 2300 * key, (0.72, 0.82, 1.0), 6, target=(0, 0, 4)); light("nr", "AREA", (5, 9, 9), 2600 * key, (0.55, 0.45, 1.0), 5, target=(0, 0, 4)); light("nf", "AREA", (7, -8, 4), 700 * key, (1.0, 0.72, 0.5), 5, target=(0, 0, 4))
        sphere("moon", 9, (17, 150, 62), mat("moonm", (1, .95, .8), emit=(1, .93, .74), estr=2.6), seg=40); light("nb", "AREA", (0, 34, 16), 9000, (0.45, 0.55, 1.0), 18, target=(0, 20, 0))
    box("rd", (16, 190, 0.4), (0, 30, -0.2), mat("jroad", hexc("#4a4e5c"), 0.75), 0); box("gr", (260, 260, 0.3), (0, 30, -0.3), mat("jgr", hexc("#4f6f4a" if day else "#26344a"), 0.95), 0)
    for sx in (-1, 1):
        box(f"ln{sx}", (0.28, 190, 0.02), (sx * 5.2, 30, 0.02), mat("jline", hexc("#e8e8ee"), 0.7), 0)
        for y0, y1 in ((-60, 6.5), (20, 110)) if (sx < 0 and shrine) else ((-60, 110),):
            box(f"wl{sx}{y0}", (0.6, y1 - y0, 3.4), (sx * 8.2, (y0 + y1) / 2, 1.7), tiles("blockwall", "#a9a9b4", "#74747f", 1.0, 2.6, 1.3, 0.9, axis="YZ"), 0); box(f"wc{sx}{y0}", (0.9, y1 - y0, 0.25), (sx * 8.2, (y0 + y1) / 2, 3.5), mat("wallcap", hexc("#7f8290"), 0.9), 0)
    cs = ("#c9b79c", "#a9b4bf", "#d6cbb8", "#b39a86")
    for i, y in enumerate((-46, -31, -16, -1, 14, 29, 44, 60)):
        jhouse(f"hr{i}", 13.6, y, 7 + (i * 5 % 3), cs[i % 4], i % 3 != 1, day)
        if not (shrine and 2 < y < 20):
            jhouse(f"hl{i}", -13.6, y + 3, 7 + (i * 7 % 3), cs[(i + 2) % 4], i % 2 == 0, day)
    for i, y in enumerate((-22, 3.5, 30)):
        pole(f"pl{i}", 7.3, y, True, day)
    for k in range(4):
        cyl(f"wr{k}", 0.05, 190, (7.3 + (-1.4 + k * 0.9), 30, 12.6 + (k % 2) * 1.2), mat("wire", hexc("#15151c"), 0.9), 6, rot=(90, 0, 0))
    if vm:
        vending("vm", (6.1, 13.0, 0), -62, not day)
    if shrine:
        torii("to", (-11.0, 13.2, 0), 90, 0.95); [lantern(f"la{k}", (-7.4, y, 0), not day) for k, y in enumerate((7.6, 18.8))]
        for k, (x, y, r) in enumerate(((-24, 8, 6), (-27, 17, 7), (-22, 24, 5))):
            sphere(f"tr{k}", r, (x, y, 8), mat("jtree", hexc("#3d7a44" if day else "#1f4638"), 0.95), (1, 1, 1.2), seg=18); cyl(f"trt{k}", 0.8, 8, (x, y, 3), mat("jtrunk", hexc("#4a3526"), 0.9), 12)
    if fog and not day:
        fogbank(t0, t1, a=a, seed=seed)


# ------------------------------------------------------------------ props + cast
def scissors(n, parent=None, coll=None, loc=(0, 0, 0), rot=(0, 0, 0), s=1.0):
    """Giant scissors: blades along +Z, rings at -Z, flat side to -Y. Returns root with two pivots (.children)."""
    r = empty(n, loc, parent=parent, coll=coll, rot=rot); r.scale = (s,) * 3; M = mat("steel", hexc("#dfe6ee"), 0.16, metal=0.85, emit=hexc("#aebccc"), estr=0.12); Mr = mat("sc_red", hexc("#d3202e"), 0.35)
    for sx in (-1, 1):
        p = empty(f"{n}_p{sx}", (0, sx * 0.05, 0), parent=r, coll=coll)
        poly_extrude(f"{n}_b{sx}", [(-0.05 * sx, -0.15), (0.3 * sx, 0.0), (0.27 * sx, 1.5), (-0.04 * sx, 2.9), (-0.06 * sx, 1.2)][::sx], 0.08, (0, 0.04, 0), M, parent=p, coll=coll)
        b = box(f"{n}_h{sx}", (0.2, 0.12, 0.9), (-sx * 0.16, 0, -0.5), Mr, 0.04, parent=p, coll=coll, rot=(0, sx * 20, 0)); torus(f"{n}_r{sx}", 0.33, 0.1, (-sx * 0.42, 0, -1.15), Mr, p, coll, scale=(1, 1, 1.25))
    cyl(n + "_c", 0.12, 0.3, (0, 0, 0), mat("sc_g", hexc("#ffcf4a"), 0.3, metal=0.7), 16, rot=(90, 0, 0), parent=r, coll=coll); r["n"] = n; return r


def snip(sc, t, a=24, snd=True, v=1.0, re=True):
    n = sc.name.split(".")[0]
    for sx in (-1, 1):
        p = D.objects[f"{n}_p{sx}"]; krot(p, t - 0.13, ry=sx * a); krot(p, t, ry=-sx * 1)
        if re:
            krot(p, t + 0.05, ry=-sx * 1); krot(p, t + 0.18, ry=sx * a)
    if snd:
        sfx(t, "snip", v)


def maskmesh(n, parent, coll, col="#f7f9fc"):
    """Paper mask: a bulging arc in front of the lower face, two folds and ear loops."""
    r = empty(n, (0, 0, 0), parent=parent, coll=coll); rows, cols = 9, 20; vs, fs = [], []
    for j in range(rows):
        v = j / (rows - 1); z = -0.69 + 0.57 * v; rr = 0.665 + 0.075 * math.sin(math.pi * v) + (0.014 if j % 3 == 1 else 0)
        for i in range(cols + 1):
            a = math.radians(-72 + 144 * i / cols); vs.append((rr * math.sin(a), -rr * math.cos(a), z))
    for j in range(rows - 1):
        for i in range(cols):
            q = j * (cols + 1) + i; fs.append((q, q + 1, q + cols + 2, q + cols + 1))
    me = D.meshes.new(n + "m"); me.from_pydata(vs, [], fs); me.materials.append(mat("maskw" + col, hexc(col), 0.85, emit=hexc(col), estr=0.1)); me.materials.append(mat("maskf", hexc("#dbe2ea"), 0.9))
    for k, p in enumerate(me.polygons):
        p.use_smooth = True; p.material_index = 1 if (k // cols) in (2, 5) else 0
    _obj(n + "o", me, coll, (0, 0, 0), (0, 0, 0), r)
    for sx in (-1, 1):
        for z in (-0.18, -0.6):
            box(f"{n}l{sx}{z}", (0.04, 0.55, 0.05), (sx * 0.655, 0.02, z + 0.06 * (1 if z < -0.4 else -1)), mat("maskf", hexc("#b4bfcc"), 0.9), 0, parent=r, coll=coll)
    return r


def longhair(ch, L=2.7):
    """Long straight black hair: crown, blunt fringe above the eyes, curtain behind, two locks over the coat."""
    M = mat("lhair", hexc("#1b1826"), 0.45, coat=0.2); h, c = ch.head, ch.coll; rnd = random.Random(4)
    sphere("lh_c", 0.74, (0, 0.02, 0.45), M, (1.03, 1.03, 0.66), parent=h, coll=c, seg=36)
    for i in range(9):
        a = math.radians(-64 + 16 * i); box(f"lh_f{i}", (0.25, 0.12, 0.26 + 0.05 * (i % 2)), (0.675 * math.sin(a), -0.675 * math.cos(a), 0.45), M, 0.05, parent=h, coll=c, rot=(0, 0, math.degrees(a)))
    for i in range(13):
        a = math.radians(78 + 17 * i); ln = L + 0.18 * (i % 2); box(f"lh_b{i}", (0.25, 0.16, ln), (0.69 * math.sin(a), -0.69 * math.cos(a) + 0.04, 0.55 - ln / 2), M, 0.05, parent=h, coll=c, rot=(0, 0, math.degrees(a)))
    for sx in (-1, 1):
        for k, (x, w, ln) in enumerate(((0.66, 0.2, 2.5), (0.83, 0.2, 2.25))):
            box(f"lh_s{sx}{k}", (w, 0.16, ln), (sx * x, -0.42 - 0.24 + k * 0.05, 0.3 - ln / 2), M, 0.05, parent=h, coll=c); box(f"lh_t{sx}{k}", (w, 0.5, 0.3), (sx * x * 0.97, -0.36 + k * 0.05, 0.25), M, 0.05, parent=h, coll=c)


def lady(t0, t1, p=O, rot=0.0, look=None, eyes="half", mask=True, s=1.25, hold="up", coat="#c41f30", skin="#f4e7de", sc=1.0, dent=False):
    """Kuchisake-onna: long black hair, red coat, white mask, giant scissors. hold: up / fwd / down / None."""
    L = chars.Char("Lady", skin=skin, shirt=coat, pants="#26222e", hair="none", face="slit", sleeves="long", scale=s); _live(L, t0, t1, "neutral", 0.6); _at(L, t0, p, rot, look); longhair(L); L.face(t0, eyes=eyes, mouth="flat" if mask else "grin")
    M = mat("coat" + coat, hexc(coat), 0.6); k = cyl("ct", 1.5, 1.75, (0, 0, -0.55), M, 28, r2=1.0, parent=L.hip, coll=L.coll); k.scale = (1, 0.72, 1); box("ct_b", (2.06, 1.08, 0.24), (0, 0, 0.3), mat("ctb", hexc("#eef6fb" if dent else "#7d0f1d"), 0.5), 0.03, parent=L.hip, coll=L.coll)
    for sx in (-1, 1):
        poly_extrude(f"ct_l{sx}", [(0, 0), (sx * 0.62, 0.05), (sx * 0.5, -0.5), (0, -0.95)][::sx], 0.06, (0, -0.5, 1.98), mat("ctl", hexc("#dff1fa" if dent else "#8f1424"), 0.5), parent=L.hip, coll=L.coll)
    for z in (1.0, 0.65):
        cyl(f"ct_n{z}", 0.09, 0.06, (0, -0.54, z), mat("sc_g", hexc("#ffcf4a"), 0.3, metal=0.7), 14, rot=(90, 0, 0), parent=L.hip, coll=L.coll)
    L.mask = maskmesh("mk", L.head, L.coll) if mask else None; L.sc = None
    if hold:
        f = {"up": 62, "fwd": 88, "down": 6}[hold]; L.pose(t0, armR=(f, 6), armL=(0, 5)); L.sc = scissors("sci", L.shR, L.coll, (0, -0.35, -1.75), ((f, -12, 0) if hold == "up" else (180, 0, 0)), sc)
    return L


def unmask(L, t, side=-1, drop=True):
    """The mask whips off to the side; the smile is there from the same frame."""
    m = L.mask; m.keyframe_insert("location", frame=F(t)); m.keyframe_insert("rotation_euler", frame=F(t)); m.location = (side * 1.3, -0.7, 0.1); m.rotation_euler = (0.3, side * 0.9, side * 0.9); m.keyframe_insert("location", frame=F(t + 0.12)); m.keyframe_insert("rotation_euler", frame=F(t + 0.12))
    m.location = (side * 2.4, -0.9, -4.6); m.rotation_euler = (1.3, side * 2.0, side * 2.0); m.keyframe_insert("location", frame=F(t + 0.6)); m.keyframe_insert("rotation_euler", frame=F(t + 0.6)); L.face(t + 0.02, eyes="terror", mouth="grin"); sfx(t, "whoosh", 0.8); sfx(t + 0.1, "zombie", 0.5)


def grin_talk(L, t0, t1):
    L.talk(t0, t1, open_m="talk", wide_m="talk_wide", rest="grin", syll=0.11)


def toothcandy(L, r=0.115):
    M = mat("cndg", hexc("#22d04a"), 0.12, emit=hexc("#22d04a"), estr=0.7, coat=0.8); o = sphere("tcn", r, (0.13, -0.63, -0.42), M, (1, 0.4, 0.9), parent=L.head, coll=L.coll, seg=20); o.rotation_euler[1] = 0.4; return o


def candy(n, loc, col, s=1.0):
    r = empty(n, loc, rot=(random.uniform(0, 360), random.uniform(0, 360), random.uniform(0, 360))); r.scale = (s,) * 3; M = mat("cn" + col, hexc(col), 0.15, emit=hexc(col), estr=0.35, coat=0.7)
    sphere(n + "s", 0.24, (0, 0, 0), M, parent=r, seg=14)
    for sx in (-1, 1):
        cyl(f"{n}c{sx}", 0.03 if sx > 0 else 0.2, 0.26, (sx * 0.32, 0, 0), M, 10, r2=0.2 if sx > 0 else 0.03, rot=(0, 90, 0), parent=r)
    return r


CC = ("#ff3b4e", "#ffc21f", "#22d04a", "#2f9bff", "#ff6ad0")


def candybag(n, parent=None, coll=None, loc=(0, 0, 0), rot=(0, 0, 0), s=1.0):
    r = empty(n, loc, parent=parent, coll=coll, rot=rot); r.scale = (s,) * 3; M = mat("cbag", hexc("#ff8fd0"), 0.35); sphere(n + "b", 0.9, (0, 0, 0), M, (1, 0.72, 1.05), parent=r, coll=coll); cyl(n + "n", 0.5, 0.5, (0, 0, 0.95), M, 18, r2=0.75, parent=r, coll=coll)
    for i in range(7):
        a = i * 0.9; sphere(f"{n}c{i}", 0.22, (math.cos(a) * 0.4, math.sin(a) * 0.35, 1.25 + (i % 2) * 0.12), mat("cn" + CC[i % 5], hexc(CC[i % 5]), 0.15, emit=hexc(CC[i % 5]), estr=0.35, coat=0.7), parent=r, coll=coll, seg=12)
    label3d(n + "l", "CANDY", (0, -0.72, 0.0), 0.5, "#ffffff", parent=r); return r


def big(n, body, loc, t, size=1.6, col="#ffe14a", parent=None, rot=(90, 0, 0), snd="pop"):
    o = noshade(label3d(n, body, loc, size, col, rot, parent)); pop(o, t)
    if snd:
        sfx(t, snd, 0.7)
    return o


def cross(n, loc, t, s=1.0):
    r = empty(n, loc); M = mat("xred", hexc("#ff2a35"), 0.4, emit=hexc("#ff2a35"), estr=0.9)
    for a in (45, -45):
        box(f"{n}{a}", (3.0 * s, 0.2, 0.5 * s), (0, 0, 0), M, 0.05, parent=r, rot=(0, a, 0))
    noshade(r); pop(r, t); return r


def ned(t0, t1, expr="scared", p=O, rot=0.0, look=None, pack=True):
    """Eddie walking home from school."""
    return ed(t0, t1, expr, p, rot, look, **(dict(extras=("backpack",)) if pack else {}))


def tatami(t0, t1):
    """Grandma's room: tatami floor, paper doors with warm light, low table."""
    world((1.0, 0.9, 0.78), 0.5); Mt = mat("ttm", hexc("#b9b56a"), 0.9); Me = mat("ttme", hexc("#2f5a3a"), 0.8); Mw = mat("ttw", hexc("#6a4327"), 0.6); box("tf", (40, 34, 0.4), (0, 0, -0.2), Mt, 0)
    for i in range(-3, 4):
        box(f"te{i}", (0.35, 34, 0.03), (i * 5, 0, 0.02), Me, 0)
    box("twl", (40, 0.4, 16), (0, 7.2, 8), mat("twl", hexc("#dcc9a0"), 0.9), 0); Ms = mat("shoji", (1, .93, .78), emit=(1, .86, .62), estr=0.75)
    for i in range(4):
        x = -7.8 + i * 5.2; box(f"sj{i}", (4.9, 0.1, 9.4), (x, 6.9, 5.0), Ms, 0)
        for q in range(4):
            box(f"sv{i}{q}", (0.16, 0.2, 9.4), (x - 2.4 + q * 1.6, 6.8, 5.0), Mw, 0)
        for q in range(6):
            box(f"sh{i}{q}", (4.9, 0.2, 0.16), (x, 6.8, 0.4 + q * 1.85), Mw, 0)
    box("tbm", (40, 0.5, 0.7), (0, 6.8, 10.1), Mw, 0); light("tk", "AREA", (-4, -12, 12), 5200, (1.0, 0.92, 0.8), 9, target=(0, 0, 4)); light("tf2", "AREA", (9, -7, 7), 1500, (1.0, 0.85, 0.7), 6, target=(0, 0, 4))


def table(y=-2.4):
    M = mat("ttw", hexc("#6a4327"), 0.6); box("tbt", (6.6, 2.6, 0.3), (0, y, 2.0), M, 0.06); [box(f"tbl{a}{b}", (0.35, 0.35, 1.9), (a * 2.9, y + b * 0.95, 0.95), M, 0.02) for a in (-1, 1) for b in (-1, 1)]


def gran(t0, t1, expr="smug", p=O, rot=0.0):
    return granny(t0, t1, expr, p, rot, shirt="#7d4fc4", pants="#54407a")


def track(t0, t1):
    W.sky(1.0); W.sun(5.0, rot=(46, 0, -16)); box("tkg", (300, 300, 0.3), (0, 40, -0.3), mat("tkgr", hexc("#4f9f45"), 0.95), 0); box("tk", (21, 260, 0.3), (0, 60, -0.13), mat("tkr", hexc("#c9452f"), 0.9), 0)
    for i in range(7):
        box(f"tl{i}", (0.16, 260, 0.03), (-9 + i * 3, 60, 0.04), mat("jline", hexc("#f4f4f6"), 0.7), 0)
    for k in range(4):
        for sx in (-1, 1):
            box(f"std{k}{sx}", (4, 120, 2.2), (sx * (15 + k * 4), 50, 1.1 + k * 2.2), mat(f"std{k}", hexc(("#4a6fd0", "#e8e8f0")[k % 2]), 0.8), 0)


def dentist(t0, t1):
    """Bright dentist room; the chair stands at the origin, facing -Y."""
    world((0.9, 0.96, 1.0), 0.28); box("df", (40, 34, 0.4), (0, 0, -0.2), checker_mat("dfl", "#dfeaf0", "#6fb9d2", 5.0, 0.3), 0); box("dw", (40, 0.5, 18), (0, 8, 9), mat("dwl", hexc("#7fcbe0"), 0.85), 0); box("dw2", (40, 0.6, 3.4), (0, 7.9, 1.7), mat("dwl2", hexc("#2a8fb0"), 0.8), 0); card("dsg", 8.6, 3.6, (-3.2, 7.6, 11.0), img_mat("dentist_sign", tx("dentist_sign"), 0.5), "-Y")
    cyl("dlb", 1.15, 0.35, (4.2, 2.2, 9.8), mat("dlm", hexc("#f2f6f8"), 0.3), 28, rot=(60, -25, 0)); light("dk", "AREA", (-4, -13, 13), 3600, (1.0, 0.98, 0.95), 10, target=(0, 0, 4)); light("df2", "AREA", (10, -8, 8), 900, (0.9, 0.96, 1.0), 7, target=(0, 0, 4))


def chair(p=O):
    M = mat("dch", hexc("#2f8fd6"), 0.45); x, y, z = p; box("dc1", (2.7, 2.6, 0.6), (x, y - 0.1, 1.6), M, 0.18); box("dc2", (2.7, 0.6, 4.3), (x, y + 1.5, 3.7), M, 0.2, rot=(-12, 0, 0)); box("dc3", (1.5, 0.5, 1.1), (x, y + 1.9, 6.1), M, 0.18, rot=(-12, 0, 0)); cyl("dc4", 0.5, 1.4, (x, y, 0.7), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 20); cyl("dc5", 1.4, 0.2, (x, y, 0.1), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 24)


def sitchair(E, t, arms=True):
    E.pose(t, loc=(0, -0.1, -0.05), legL=(84, 6), legR=(84, 6)); arms and E.pose(t, armL=(48, 8), armR=(48, 8))


# ================================================================== HOOK (the last shot is the same framing, so the loop is a match cut)
def face_cam(t0, t1, d0, d1, z=5.55, yaw=0.0, lens=24, crash=True, p=(0, 0), y1=None):
    cam = Cam(); cam.push(t0, t1, (p[0], p[1], z), d0, d1, yaw=yaw, pitch=-4, lens=lens, fstop=7, yaw1=y1)
    if crash:
        cam.crash(t0, lens - 5, lens, 0.16)
    cam.handheld(1.3); return cam


@S(1, 0, 5, "HOOK: her masked face fills the frame, leaning in, giant scissors opening")
def s01(t0, t1):
    jst(t0, t1); L = lady(t0, t1, O, 0, eyes="normal"); L.pose(t0, torso=(0, 4, 0), head=(0, 0, 4)); L.pose(t1, torso=(0, 15, 0), head=(0, -9, 10)); snip(L.sc, t0 + 0.3, 26, True, 0.9); face_cam(t0, t1, 7.4, 6.2, 5.35, -4, y1=4)
    sfx(0.0, "boom", 0.9); sfx(0.02, "wind", 0.6)


@S(2, 5, 9, "in a mask asks: wide, tiny Eddie in front of the tall lady under the lamp")
def s02(t0, t1):
    jst(t0, t1, a=1.0); L = lady(t0, t1, (1.3, 2.6, 0), look=(-1.6, -1.6), s=1.6, eyes="normal"); E = ned(t0, t1, "scared", (-1.9, -1.4, 0), 148); L.pose(t0, torso=(0, 4, 0)); L.pose(t1, torso=(0, 22, 0), head=(0, 6, 0))
    cam = Cam(); ck(cam, t0, (-4.4, -14.5, 2.0), (0, 0.5, 4.4), 23, 14); ck(cam, t1, (-3.0, -13.2, 2.0), (0, 0.5, 4.5), 23, 14); cam.handheld(1.2); sfx(t0, "whoosh", 0.7)


@S(3, 9, 12, '"Am I pretty?": tilts her head, one snip')
def s03(t0, t1):
    jst(t0, t1); L = lady(t0, t1, O, 0, eyes="normal"); L.pose(t0, head=(0, 0, -6)); L.pose(t0 + 0.2, head=(4, 0, 17)); L.face(T(11), eyes="happy"); snip(L.sc, T(11) + 0.12); face_cam(t0, t1, 7.6, 7.0, 5.5, 8)


@S(4, 12, 17, "there is no right answer: YES and NO both get a red cross")
def s04(t0, t1):
    jst(t0, t1, a=0.5); E = ned(t0, t1, "worried", (0, 0, 0), 0, pack=False); E.act(t0, "shrug"); big("yes", "YES", (-1.5, -0.6, 7.2), t0 + 0.02, 1.0, "#5dff7a"); big("no", "NO", (1.5, -0.6, 7.2), t0 + 0.14, 1.0, "#5dc8ff"); cross("x1", (-1.5, -1.1, 7.2), T(15), 0.55); cross("x2", (1.5, -1.1, 7.2), T(16), 0.55); E.face(T(15), "gasp"); E.look(t0 + 0.05, 20, -12); E.look(T(15), -20, -12)
    cam = Cam(); cam.push(t0, t1, (0, 0, 5.1), 11.4, 10.4, yaw=-4, pitch=0, lens=24, fstop=9, yaw1=4); cam.handheld(1.0); sfx(T(15), "buzzer", 0.5); sfx(T(16), "buzzer", 0.6)


@S(5, 17, 22, "And she just asked me!: Eddie's horror, the blades beside his head")
def s05(t0, t1):
    jst(t0, t1); E = ned(t0, t1, "terror", (-0.75, 0, 0), 0); flail(E, t0, t1, 8); E.face(T(21), "panic"); L = lady(t0, t1, (2.1, 2.6, 0), -10, eyes="terror", s=1.4, hold="up"); L.pose(t1, torso=(0, 18, 0)); snip(L.sc, T(19) + 0.08, 24)
    cam = Cam(); cam.push(t0, t1, (0.25, 0, 4.9), 9.4, 8.0, yaw=-5, pitch=-2, lens=24, fstop=9, yaw1=2); cam.crash(T(21), 24, 29, 0.1); cam.handheld(2.0); sfx(T(21), "gasp")


# ================================================================== RULE
def biz(t0, t1, expr="neutral", p=O, rot=0.0, look=None):
    return _at(townie(12, t0, t1, expr, shirt="#33436f", hair="slick", hair_color="#1d1a1a", face="mustache", skin="#e6c3a0", extras=("collar:#f4f4f4",), pants="#26304f"), t0, p, rot, look)


@S(6, 22, 24, "Say no: a businessman shakes his head at her")
def s06(t0, t1):
    jst(t0, t1); B = biz(t0, t1, "bored", (-1.5, 0, 0), 24); B.shake(t0, 3, 24, 9); B.act(t0, "cross"); L = lady(t0, t1, (1.8, 1.4, 0), -28, eyes="angry"); cross("x", (-1.5, -0.4, 6.8), T(23), 0.6)
    cam = Cam(); cam.push(t0, t1, (0.1, 0.4, 4.7), 10.6, 9.8, yaw=-4, pitch=0, lens=23, fstop=9); cam.handheld(1.2); sfx(T(23), "buzzer", 0.5)


def chase(t0, t1, who, gap=4.6, v=15, x0=-1.5, x1=2.5, **kw):
    """who runs at the lens, the lady right behind him with open scissors; the camera backs away."""
    d = v * (t1 - t0); who.run(t0, t1, (x0, d / 2, 0), (x0, -d / 2, 0), rate=4.2); flail(who, t0, t1, 7); L = lady(t0, t1, (x1, d / 2 + gap, 0), 0, eyes="angry", hold="up", **kw); L.walk(t0, t1, (x1, d / 2 + gap, 0), (x1, -d / 2 + gap - 0.4, 0), rate=3.8, arm=0, swing=48, bob=0.3); t = t0
    while t <= t1:
        L.pose(t, armR=(66, 6)); t += 0.12
    cam = Cam(); q = lambda y: (0.3, y, 4.3); ck(cam, t0, (-0.6, d / 2 - 9.0, 3.2), q(d / 2), 22, 12); ck(cam, t1, (0.6, -d / 2 - 7.8, 3.4), q(-d / 2), 22, 12); cam.handheld(2.2); return L, cam


@S(7, 24, 31, "and she chases you with giant scissors")
def s07(t0, t1):
    jst(t0, t1, fog=False); fogbank(t0, t1, (26, 36)); B = biz(t0, t1, "panic"); L, c = chase(t0, t1, B); [snip(L.sc, t0 + 0.28 + k * 0.33, 30, True, 0.9) for k in range(int((t1 - t0) / 0.33))]; B.talk(t0, t1, open_m="scream", wide_m="grimace_wide", rest="scream"); sfx(t0, "footsteps", 0.9); sfx(T(29), "boom", 0.6)


@S(8, 31, 33, "Say yes: a girl nods happily, thumbs up")
def s08(t0, t1):
    jst(t0, t1); G = _at(townie(5, t0, t1, "happy", shirt="#ffd23a", pants="#2f8f8a", hair="bob", hair_color="#3a2418", face="girl", skin="#f1dfc6"), t0, (-1.5, 0, 0), 22, None); G.nod(t0, 3, 16, 8); G.pose(t0, armR=(118, 24)); L = lady(t0, t1, (1.8, 1.4, 0), -28, eyes="happy"); big("ys", "YES", (-1.5, -0.4, 7.0), T(32) - 0.08, 1.0, "#5dff7a", snd="ding")
    cam = Cam(); cam.push(t0, t1, (0.1, 0.4, 4.9), 10.8, 9.8, yaw=4, pitch=0, lens=23, fstop=9); cam.handheld(1.0)


@S(9, 33, 39, "and she takes off the mask")
def s09(t0, t1):
    jst(t0, t1, key=0.8); L = lady(t0, t1, O, 0, eyes="half", hold=None); tm = T(37); L.pose(t0, armL=(20, 10)); L.pose(tm - 0.14, armL=(128, 2, -22)); L.pose(tm + 0.12, armL=(110, 62)); L.pose(t0, head=(0, 10, 0)); L.pose(tm, head=(0, 10, 0)); L.pose(tm + 0.14, head=(0, -8, 0)); unmask(L, tm, 1); face_cam(t0, t1, 8.2, 6.4, 5.5, -6, crash=False, y1=0); sfx(t0, "rise", 0.6)


@S(10, 39, 42, '"How about now?": the smile, crash zoom')
def s10(t0, t1):
    jst(t0, t1); L = lady(t0, t1, O, 0, eyes="terror", mask=False); grin_talk(L, t0, t1 - 0.1); L.pose(t0, head=(0, 0, -5)); L.pose(t0 + 0.25, head=(0, -4, 14), torso=(0, 10, 0)); snip(L.sc, t1 - 0.14, 24); face_cam(t0, t1, 6.6, 5.4, 5.5, 3); sfx(t0, "boom"); sfx(t0 + 0.05, "gasp", 0.8)


@S(11, 42, 49, "Her smile goes from ear to ear: the camera rides round it from one ear to the other")
def s11(t0, t1):
    jst(t0, t1); L = lady(t0, t1, O, 0, eyes="wide", mask=False, hold=None); [D.objects.remove(o) for o in list(D.objects) if o.name.startswith(("lh_s", "lh_t"))]; cam = Cam(); cam.orbit(t0, t1, (0, 0, 5.62), 4.3, -50, 50, pitch=-3, lens=24, steps=6, fstop=7); cam.handheld(0.8); L.face(T(48), eyes="happy"); sfx(t0, "creak", 0.9); sfx(T(46), "squeak", 0.5); sfx(T(48), "sparkle", 0.5)


@S(12, 49, 53, "And you can't run: Eddie sprints flat out, she jogs beside him filing her nails")
def s12(t0, t1):
    jst(t0, t1, a=0.4); d = 13 * (t1 - t0); E = ned(t0, t1, "panic"); E.run(t0, t1, (-1.6, d / 2, 0), (-1.6, -d / 2, 0), rate=5.0); L = lady(t0, t1, (1.6, d / 2, 0), 0, eyes="half", hold="up", s=1.15); L.walk(t0, t1, (1.6, d / 2 + 0.6, 0), (1.6, -d / 2 + 0.6, 0), rate=2.2, swing=34, arm=0); L.pose(t0, armR=(62, 6), armL=(0, 40)); t = t0
    while t <= t1:
        L.pose(t, armR=(62, 6), armL=(60, -20)); t += 0.1
    L.look(t0 + 0.1, 30, 0); cam = Cam(); q = lambda y: (0.1, y, 4.3); ck(cam, t0, (-1.0, d / 2 - 11, 3.4), q(d / 2), 23, 12); ck(cam, t1, (0.6, -d / 2 - 10.2, 3.4), q(-d / 2), 23, 12); cam.handheld(2.0); sfx(t0, "footsteps")


@S(13, 53, 58, "She does a hundred meters: race track, she rockets past three sprinters")
def s13(t0, t1):
    track(t0, t1); rn = []
    for i, x in enumerate((-4.5, -1.5, 4.5)):
        K = townie(20 + i * 3, t0, t1, "determined", hair="short", skin=("#a8714a", "#f1dfc6", "#7a4e33")[i]); K.run(t0, t1, (x, 9 + i, 0), (x, 1 + i, 0), rate=4.5); K.face(T(56) - 0.1, "shock")
    L = lady(t0, t1, (1.5, 44, 0), 0, eyes="angry", hold="fwd", s=1.25); tp = T(57); L.run(t0, t1, (1.5, 34, 0), (1.5, -7, 0), rate=6.5); L.pose(t0, armR=(96, 6)); [dust(f"du{k}", (1.5, 36 - 41 * k / 7, 0.3), t0 + (t1 - t0) * k / 7, 0.8, 5) for k in range(7)]
    cam = Cam(); ck(cam, t0, (-2.2, -9.5, 2.6), (0.4, 8, 4.2), 22, 18); ck(cam, t1, (-1.8, -10.5, 2.6), (0.4, 6, 4.2), 22, 18); cam.handheld(1.8); sfx(t0 + (t1 - t0) * 0.72, "jet", 0.8); sfx(t0, "footsteps", 0.7)


@S(14, 58, 61, "in three seconds: at the finish with the stopwatch, not even sweating")
def s14(t0, t1):
    track(t0, t1); L = lady(t0, t1, (1.3, 0, 0), 4, eyes="half", hold="down"); L.pose(t0, armL=(84, 22)); card("fin", 15, 2.44, (0, 3.4, 9.0), img_mat("finish_100", tx("finish_100"), 0.5), "-Y"); [cyl(f"fp{s}", 0.25, 10.2, (s * 7.6, 3.5, 5.1), mat("chrome", hexc("#d0d4da"), 0.15, metal=1.0), 14) for s in (-1, 1)]
    w_ = empty("sw", (-1.45, -1.4, 4.6)); cyl("swb", 1.35, 0.3, (0, 0.2, 0), mat("sc_g", hexc("#ffcf4a"), 0.3, metal=0.7), 36, rot=(90, 0, 0), parent=w_); cyl("swt", 0.22, 0.4, (0, 0.2, 1.5), mat("sc_g", hexc("#ffcf4a"), 0.3, metal=0.7), 14, parent=w_); cyl("swf", 1.2, 0.32, (0, 0.17, 0), mat("clk_w", hexc("#fffdf4"), 0.5), 36, rot=(90, 0, 0), parent=w_); label3d("swl", "3.00", (0, -0.1, 0), 0.95, "#ff3b3b", parent=w_); pop(w_, t0 + 0.06)
    for i, x in enumerate((-4.5, 4.5)):
        K = townie(20 + i * 3, t0, t1, "panic"); K.run(t0, t1, (x, 42, 0), (x, 36, 0), rate=4.5)
    confetti("cf", (0, 0, 8), (5, 2, 3), t0, 1.2, 36, 4); cam = Cam(); cam.push(t0, t1, (-0.3, 0, 4.9), 12.6, 11.2, yaw=-6, pitch=-4, lens=23, fstop=10); cam.handheld(1.1); sfx(t0 + 0.04, "ding", 0.9); sfx(t0, "cheer", 0.4)


# ================================================================== 1979
def schoolkid(i, t0, t1, expr, p, rot, col="#e0353f"):
    """Yellow hat, box backpack."""
    K = _at(chars.Char(f"SK{i}", skin=("#f1dfc6", "#e9c9a8")[i % 2], shirt="#ffffff", pants="#2a3f7a", hair=("short", "bob", "short")[i % 3], hair_color="#1f1815", face=("kid", "girl")[i % 3 == 1], scale=0.78), t0, p, rot, None); _live(K, t0, t1, expr); My = mat("yhat", hexc("#ffd21f"), 0.6); cyl(f"yh{i}", 0.95, 0.08, (0, 0, 0.62), My, 26, parent=K.head, coll=K.coll); sphere(f"yd{i}", 0.68, (0, 0.03, 0.62), My, (1, 1, 0.75), parent=K.head, coll=K.coll); box(f"rs{i}", (1.5, 0.8, 1.7), (0, 0.9, 1.1), mat("rs" + col, hexc(col), 0.35), 0.14, parent=K.hip, coll=K.coll)
    for sx in (-1, 1):
        box(f"rt{i}{sx}", (0.22, 0.08, 1.9), (sx * 0.62, -0.52, 1.0), mat("rs" + col, hexc(col), 0.35), 0.02, parent=K.hip, coll=K.coll)
    return K


@S(15, 61, 65, "In 1979: the newspaper slams in")
def s15(t0, t1):
    world((0.95, 0.9, 0.8), 0.5); box("dsk", (60, 60, 0.4), (0, 0, -0.25), wood("wood_desk", "#8a5634", "#c48a58", 1.5), 0); o = plane("nw", 7.4, 9.62, (0, 0, 0.1), img_mat("news_1979", tx("news_1979"), 0.8)); light("nl", "AREA", (-5, -4, 12), 2600, (1, .95, .85), 6, target=(0, 0, 0)); tl = t0 + 0.14
    for t, z, r, s in ((t0 - 0.02, 7, 70, 0.7), (tl, 0.1, -6, 1.0)):
        o.location[2] = z; o.rotation_euler[2] = math.radians(r); o.scale = (s,) * 3; [o.keyframe_insert(c, frame=F(t)) for c in ("location", "rotation_euler", "scale")]
    cam = Cam(); ck(cam, t0, (0, -2.4, 15.6), (0, -0.9, 0), 24, 14); ck(cam, t1, (0, -1.6, 12.8), (0, -0.2, 0), 24, 14); cam.handheld(1.0); sfx(tl, "paper"); sfx(tl, "thud", 0.7)


@S(16, 65, 69, "so scared of her: four kids in yellow hats hug each other, shaking")
def s16(t0, t1):
    jst(t0, t1, day=True); cs = ("#e0353f", "#1f2430", "#e0353f", "#3a66d0")
    for i, (x, y, r) in enumerate(((-2.4, 0.6, 24), (-0.8, 0, 8), (0.85, 0.1, -8), (2.4, 0.7, -24))):
        K = schoolkid(i, t0, t1, ("panic", "cry", "scream", "terror")[i], (x, y, 0), r, cs[i]); K.wiggle(t0, t1, "armL", (8, 8), 12, (70, 30)); K.wiggle(t0, t1, "armR", (8, 8), 12, (70, 30)); noise(K.root, "rotation_euler", 1, 0.12, 2.5)
    cam = Cam(); cam.push(t0, t1, (0, 0, 3.4), 12.0, 10.2, yaw=-5, pitch=4, lens=23, fstop=10, yaw1=4); cam.handheld(1.3); sfx(t0, "gasp", 0.9); sfx(T(66), "zombie", 0.25)


@S(17, 69, 75, "teachers had to walk them home: teacher with a flag and a line of kids")
def s17(t0, t1):
    jst(t0, t1, day=True); M = _at(_live(chars.Char("Sensei", skin="#eccdaa", shirt="#2f8f6a", pants="#3a3a4a", hair="bun", hair_color="#1f1815", face="girl", sleeves="long", extras=("glasses", "collar:#f4f4f4"), scale=1.1), t0, t1, "determined"), t0, O, 0, None); dx = 5.2 * (t1 - t0)
    def go(c, x, y, rate):
        c.walk(t0, t1, (x, y + dx / 2, 0), (x, y - dx / 2, 0), rate=rate)
    go(M, -0.9, 0, 2.3); t = t0
    while t <= t1 + 0.1:
        M.pose(t, armR=(165, 14)); t += 0.1
    fl = empty("fl", (0, -0.1, -1.6), parent=M.shR, coll=M.coll, rot=(180, 0, 0)); cyl("flp", 0.07, 2.6, (0, 0, 1.0), mat("trim_w", hexc("#ffffff"), 0.5), 10, parent=fl, coll=M.coll); box("flf", (1.7, 0.06, 1.1), (-0.9, 0, 1.75), mat("yhat", hexc("#ffd21f"), 0.6), 0, parent=fl, coll=M.coll)
    for i in range(5):
        K = schoolkid(i, t0, t1, ("worried", "scared", "side_l", "worried", "scared")[i], O, 0, ("#e0353f", "#1f2430", "#3a66d0")[i % 3]); go(K, 1.0 + (i % 2) * 1.5, 1.6 + i * 2.3, 3.0); K.look(t0 + 0.2, 25 * (-1) ** i, 0)
    cam = Cam(); ck(cam, t0, (-4.4, -11.5, 4.6), (0.5, 1.4, 3.7), 23, 14); ck(cam, t1, (-3.6, -12.8, 4.6), (0.5, 0.2, 3.7), 23, 14); cam.handheld(1.0); sfx(t0, "footsteps", 0.9)


# ================================================================== GRANDMA'S THREE TRICKS
@S(18, 75, 79, "But my grandma: she leans over the low table, very serious")
def s18(t0, t1):
    tatami(t0, t1); table(); G = gran(t0, t1, "sus", (0, 0, 0), 0); G.pose(t0, torso=(0, 6, 0), armL=(44, 14), armR=(44, 14)); G.pose(t1, torso=(0, 24, 0), head=(0, -16, 0), armL=(56, 16), armR=(56, 16)); G.face(T(77), "determined")
    cam = Cam(); cam.push(t0, t1, (0, -0.6, 4.3), 9.6, 7.4, yaw=-7, pitch=2, lens=24, fstop=7, yaw1=0); cam.handheld(0.9); sfx(t0, "whoosh", 0.6)


@S(19, 79, 82, "three tricks: 1, 2, 3 pop up over her head")
def s19(t0, t1):
    tatami(t0, t1); G = gran(t0, t1, "smug", O, 0); G.act(t0, "cheer", armL=(40, 120), armR=(40, 120), head=(0, 0, 0)); d = (t1 - t0) / 5.5
    for k in range(3):
        big(f"n{k}", str(k + 1), (-2.1 + k * 2.1, -0.4, 7.2), t0 + 0.05 + k * d, 1.7, ("#5dff7a", "#ffe14a", "#ff6a9a")[k])
    cam = Cam(); cam.push(t0, t1, (0, 0, 5.2), 11.6, 10.6, yaw=5, pitch=0, lens=24, fstop=9); cam.handheld(1.0)


# ================================================================== THE WALK HOME
@S(20, 82, 86, "So I'm walking home: high wide, tiny Eddie in the empty street")
def s20(t0, t1):
    jst(t0, t1, a=1.0); E = ned(t0, t1, "worried"); E.walk(t0, t1, (0.4, 5.5, 0), (0.2, 1.5, 0), rate=2.3); cam = Cam(); ck(cam, t0, (-3.6, -14.5, 9.6), (0.6, 8, 4.0), 20, 16); ck(cam, t1, (-2.6, -13, 7.0), (0.5, 7, 4.2), 20, 16); cam.handheld(0.8); sfx(t0, "wind"); sfx(t0, "footsteps", 0.6); sfx(t0 + 0.3, "crickets", 0.7)


@S(21, 86, 90, "dark, foggy: the lamp goes out, he hugs himself")
def s21(t0, t1):
    jst(t0, t1, a=1.1); E = ned(t0, t1, "side_l", O, 0); E.pose(t0, armL=(72, -34), armR=(72, -34)); E.look(t0 + 0.1, 32, 0); E.look(T(88), -32, 0); E.face(T(88), "side_r"); noise(E.root, "rotation_euler", 1, 0.05, 2.5); toff = T(87) + 0.12
    for nm in ("nf", "nk"):
        k = D.objects[nm].data; e = k.energy; k.keyframe_insert("energy", frame=F(toff - 0.03)); k.energy = e * 0.25; k.keyframe_insert("energy", frame=F(toff)); k.energy = e * 0.8; k.keyframe_insert("energy", frame=F(toff + 0.08)); k.energy = e * 0.42; k.keyframe_insert("energy", frame=F(toff + 0.14))
    fogbank(t0, t1, (2.2,), 2, 0.8, 5, (0.2, 1.2)); cam = Cam(); cam.push(t0, t1, (0, 0, 4.4), 9.6, 8.0, yaw=-5, pitch=1, lens=24, fstop=8, yaw1=5); cam.handheld(1.2); sfx(toff, "glitch", 0.5); sfx(t0, "wind", 0.8)


@S(22, 90, 92, "Snip. Snip.: only the blades come out of the fog")
def s22(t0, t1):
    jst(t0, t1, a=1.0); s = scissors("big", None, None, (0.15, 0.4, 3.4), (0, -14, 0), 1.25); s.keyframe_insert("location", frame=F(t0)); s.location = (-0.1, -0.9, 3.7); s.keyframe_insert("location", frame=F(t1)); snip(s, T(90) + 0.1, 30); snip(s, T(91) + 0.1, 30); box("arm", (1.1, 1.1, 2.6), (1.3, 2.2, 0.9), mat("coat#c41f30", hexc("#c41f30"), 0.6), 0.1, rot=(-40, -30, 0)); fogbank(t0, t1, (3.0, 5.5), 3, 1.2, 9, (1.0, 4.5))
    cam = Cam(); cam.push(t0, t1, (0, 0, 4.4), 9.4, 7.6, yaw=-6, pitch=-4, lens=24, fstop=5, yaw1=3); cam.handheld(1.3)


@S(23, 92, 95, '"Am I pretty?": she rises behind his shoulder')
def s23(t0, t1):
    jst(t0, t1, a=0.8); E = ned(t0, t1, "scared", (-1.1, -1.2, 0), 8, pack=False); E.face(T(94), "terror"); L = lady(t0, t1, (1.5, 2.2, 0), -10, eyes="normal", s=1.5); L.pose(t0, hipz=-2.2); L.pose(t0 + 0.3, hipz=0.0); L.pose(t0, torso=(0, 2, 0)); L.pose(t1, torso=(0, 20, 0), head=(0, -6, 14)); E.look(T(93), 34, -6)
    cam = Cam(); cam.push(t0, t1, (0.1, 0, 5.0), 10.0, 9.0, yaw=-3, pitch=-2, lens=24, fstop=11); cam.handheld(1.4); sfx(t0, "rise", 0.5); sfx(T(94), "boom", 0.6)


# ================================================================== TRICK ONE
@S(24, 95, 99, "Trick one. Confuse her.")
def s24(t0, t1):
    jst(t0, t1, a=0.5); E = ned(t0, t1, "determined", O, 0, pack=False); E.pose(t0, armR=(20, 10), armL=(10, 10)); E.pose(t0 + 0.14, armR=(168, 20)); E.pose(t0 + 0.24, armR=(160, 18)); E.face(T(97), "smug"); big("t1", "TRICK 1", (0.3, -0.3, 7.3), t0 + 0.06, 1.25, "#5dff7a", snd="ding")
    cam = Cam(); cam.push(t0, t1, (0, 0, 5.0), 10.4, 9.0, yaw=6, pitch=-1, lens=24, fstop=9, yaw1=-3); cam.handheld(1.0)


@S(25, 99, 101, '"You\'re... so-so!": his cheesiest shrug')
def s25(t0, t1):
    jst(t0, t1); E = ned(t0, t1, "side_l", O, 0, pack=False); ts = T(100); E.pose(t0, armL=(8, 8), armR=(8, 8)); E.act(ts, "shrug", 1.15); E.face(ts, eyes="happy", mouth="grin"); E.talk(ts, t1 - 0.2, open_m="talk", wide_m="open_smile", rest="grin"); big("ss", "SO-SO", (0, -0.3, 7.2), ts + 0.1, 1.35, "#ffffff"); cam = Cam(); cam.push(t0, t1, (0, 0, 5.0), 9.6, 8.8, yaw=-3, pitch=0, lens=24, fstop=8); cam.crash(ts, 24, 27, 0.1); cam.handheld(1.0); sfx(ts + 0.45, "crickets", 0.5)


@S(26, 101, 103, "She stopped: frozen mid snip")
def s26(t0, t1):
    jst(t0, t1); L = lady(t0, t1, O, 0, eyes="wide"); snip(L.sc, t0 + 0.14, 26, re=False); L.look(t0 + 0.2, 0, 0, 20); face_cam(t0, t1, 7.4, 6.8, 5.4, 4, crash=False); sfx(T(102) + 0.15, "squeak", 0.5)


@S(27, 103, 107, "She did the math: sums float round her head")
def s27(t0, t1):
    jst(t0, t1, a=0.4); D.objects["moon"].location[0] = 90; L = lady(t0, t1, O, 0, eyes="up", hold="down"); L.pose(t0, armL=(126, -34), head=(10, -6, 10)); L.face(T(105), eyes="side_l"); L.face(T(106), eyes="squint"); M = img_mat("so_math", tx("so_math"), 0.9, emit=0.9, alpha=True); M.surface_render_method = "BLENDED"; o = card("mth", 5.4, 3.35, (0, -0.2, 8.5), M, "-Y"); o.visible_shadow = False; pop(o, t0 + 0.05); noise(o, "location", 2, 0.25, 9)
    cam = Cam(); cam.push(t0, t1, (0, 0, 6.3), 11.2, 10.2, yaw=-5, pitch=-3, lens=24, fstop=9, yaw1=3); cam.handheld(0.9); [sfx(t0 + k * 0.17, "click", 0.7) for k in range(4)]


@S(28, 107, 109, "I ran!: Eddie is a dust cloud")
def s28(t0, t1):
    jst(t0, t1, a=0.4); E = ned(t0, t1, "panic"); E.run(t0, t1, (-0.8, 7, 0), (0.9, -6.5, 0), rate=5.0); L = lady(t0, t1, (1.6, 11, 0), 0, eyes="up", hold="down"); [dust(f"d{k}", (-0.8 + k * 0.3, 6.6 - k * 2.6, 0.3), t0 + k * 0.1, 0.55, 6) for k in range(5)]
    cam = Cam(); ck(cam, t0, (-2.0, -7.5, 2.8), (0.2, 6, 4.0), 22, 14); ck(cam, t1, (1.6, -15.5, 3.0), (0.6, -4, 4.0), 22, 14); cam.handheld(2.2); sfx(t0, "rocket", 0.5); sfx(t0, "footsteps")


@S(29, 109, 110, "Whoosh: a red streak passes him")
def s29(t0, t1):
    jst(t0, t1, a=0.4); d = 6; E = ned(t0, t1, "panic"); E.run(t0, t1, (-1.3, d / 2, 0), (-1.3, -d / 2, 0), rate=5.0); tp = t0 + 0.1; L = lady(t0, t1, (2.0, 16, 0), 0, eyes="angry", hold="fwd"); L.run(t0, t1, (2.1, 15, 0), (2.1, -20, 0), rate=6.5); E.look(t0 + 0.2, 25, 0); E.face(t0 + 0.22, "shock")
    Ms = mat("streak", (1, .25, .3), emit=(1, .2, .28), estr=2.0, alpha=0.5)
    for k in range(6):
        o = box(f"st{k}", (0.1, 13, 0.1), (1.0 + (k % 3) * 0.5, 15, 1.5 + k * 0.8), Ms, 0); o.visible_shadow = False; o.keyframe_insert("location", frame=F(t0)); o.location[1] = -16; o.keyframe_insert("location", frame=F(t1)); set_interp(o, "location", F(t0), "LINEAR")
    cam = Cam(); ck(cam, t0, (-2.6, -8.0, 3.0), (-0.3, 2, 4.2), 21, 14); ck(cam, t1, (-2.6, -13.4, 3.0), (-0.3, -3, 4.2), 21, 14); cam.handheld(2.4); sfx(t0 + 0.08, "whoosh"); sfx(t0, "jet", 0.6)


@S(30, 110, 117, "She was already in front of me: he skids, she leans on the vending machine")
def s30(t0, t1):
    jst(t0, t1, vm=False, a=0.7); vending("v2", (3.4, 1.9, 0), -12); L = lady(t0, t1, (1.3, 1.2, 0), -6, eyes="half", s=1.25, hold="down"); L.pose(t0, torso=(0, 0, -7), armL=(20, 62)); tk = T(112); E = ned(t0, t1, "panic"); E.run(t0, tk, (-6.2, -5.5, 0), (-2.1, -0.6, 0), rate=5.0); E.pose(tk, rot=120, torso=(0, -18, 0), armL=(70, 60), armR=(70, 60), legL=(30, 0), legR=(-10, 0)); E.pose(tk + 0.2, rot=70, torso=(0, -8, 0), legL=(8, 0), legR=(-4, 0), loc=(-1.8, -0.2, 0)); E.pose(tk + 0.3, rot=40); E.face(tk, "shock"); dust("sk", (-1.9, -0.8, 0.2), tk, 0.5, 6); L.pose(T(114), head=(0, 0, 0)); L.pose(T(114) + 0.15, head=(26, 0, 8)); snip(L.sc, T(116), 24)
    cam = Cam(); cam.push(t0, t1, (0.1, 0.2, 4.5), 12.0, 10.0, yaw=-4, pitch=0, lens=23, fstop=11); cam.handheld(1.3); sfx(tk, "squeak"); sfx(tk + 0.05, "gasp", 0.7)


# ================================================================== TRICK TWO
@S(31, 117, 123, "Trick two. She loves hard candy: the bag")
def s31(t0, t1):
    jst(t0, t1, a=0.4); E = ned(t0, t1, "determined", O, 0, pack=False); E.pose(t0, armL=(30, 0), armR=(30, 0)); E.pose(T(119), armL=(66, -14), armR=(66, -14)); b = candybag("cb", None, None, (0, -2.1, 1.7), (0, 0, 0), 1.15); b.keyframe_insert("location", frame=F(T(119) - 0.16)); b.location = (0, -2.3, 2.7); b.keyframe_insert("location", frame=F(T(119))); E.face(T(119), "grin"); big("t2", "TRICK 2", (0.2, -0.3, 7.3), t0 + 0.06, 1.25, "#ffe14a", snd="ding"); sparkle("sp", (0.3, -2.9, 4.0), T(121), 0.6)
    cam = Cam(); cam.push(t0, t1, (0, 0, 4.7), 10.6, 9.4, yaw=-6, pitch=1, lens=24, fstop=10, yaw1=3); cam.handheld(1.0); sfx(T(121), "sparkle", 0.7)


def candystorm(n, t0, dt, a, b, seed=1, spread=2.4, h=2.5, stagger=0.02, s=1.0):
    rnd = random.Random(seed); out = []
    for i in range(n):
        c = candy(f"cy{seed}_{i}", a, CC[i % 5], s); ts = t0 + i * stagger; gone0 = ts - 0.04; c.scale = (0.01,) * 3; c.keyframe_insert("scale", frame=F(gone0)); c.scale = (s,) * 3; c.keyframe_insert("scale", frame=F(ts)); e = (b[0] + rnd.uniform(-spread, spread), b[1] + rnd.uniform(-spread, spread) * 0.5, b[2] + rnd.uniform(-spread, spread) * 0.5 if b[2] > 0.5 else b[2]); arc(c, ts, ts + dt, a, e, h * rnd.uniform(0.6, 1.3), (400, 300, 200), 6); out.append(c)
    return out


@S(32, 123, 128, "I threw my whole bag!: candy flies at the lens")
def s32(t0, t1):
    jst(t0, t1, a=0.4); E = ned(t0, t1, "shout", (0, 0, 0), 0, pack=False); tt = T(124); E.pose(t0, armL=(150, 20), armR=(150, 20), torso=(0, -14, 0)); E.pose(tt, armL=(160, 24), armR=(160, 24), torso=(0, -18, 0)); E.pose(tt + 0.14, armL=(70, 34), armR=(70, 34), torso=(0, 18, 0), head=(0, -18, 0)); E.face(tt, "furious"); candystorm(30, tt + 0.05, 0.55, (0, -1.2, 5.0), (0, -10.5, 4.6), 2, 4.2, 1.4, 0.018, 1.0)
    cam = Cam(); cam.push(t0, t1, (0, 0, 4.5), 9.0, 10.4, yaw=-4, pitch=-2, lens=24, fstop=12, yaw1=2); cam.handheld(1.8); sfx(tt, "whoosh"); sfx(T(127), "confetti", 0.7)


@S(33, 128, 133, "She ate every single piece: candies get sucked in under the mask")
def s33(t0, t1):
    jst(t0, t1, a=0.4); L = lady(t0, t1, O, 0, eyes="happy", hold=None); L.pose(t0, armL=(60, 46), armR=(60, 46)); mp = (0, -1.05, 5.3); rnd = random.Random(5)
    for i in range(18):
        ts = t0 + 0.02 + i * (t1 - t0 - 0.25) / 18; a = rnd.uniform(0, 6.28); q = (math.cos(a) * 4.6, -2.4 + rnd.uniform(-1, 1), 4.4 + math.sin(a) * 3.2); c = candy(f"e{i}", q, CC[i % 5], 0.9); c.keyframe_insert("location", frame=F(ts - 0.15)); c.location = mp; c.keyframe_insert("location", frame=F(ts + 0.16)); set_interp(c, "location", F(ts - 0.15), "BEZIER", "EASE_IN"); c.keyframe_insert("scale", frame=F(ts + 0.1)); c.scale = (0.01,) * 3; c.keyframe_insert("scale", frame=F(ts + 0.18))
    m = L.mask; t, k = t0, 0
    while t < t1:
        v = 1.0 + 0.16 * (k % 2); m.scale = (v, v * 1.05, 1.0 + 0.08 * (k % 2)); m.keyframe_insert("scale", frame=F(t)); t += 0.1; k += 1
        if k % 3 == 1:
            sfx(t, "chomp", 0.8)
    L.face(T(131), eyes="closed"); cam = Cam(); cam.push(t0, t1, (0, 0, 5.1), 8.8, 7.4, yaw=5, pitch=-2, lens=24, fstop=10, yaw1=-3); cam.handheld(1.1)


def track_side(t0, t1, E, y0, y1, side=1, look=4.0, dist=11.0, lens=23):
    cam = Cam(); ck(cam, t0, (side * 3.0, y0 - dist, 3.4), (-side * 2.2, y0 + 2, look), lens, 16); ck(cam, t1, (side * 2.6, y1 - dist, 3.4), (-side * 2.2, y1 + 2, look), lens, 16); cam.handheld(1.9); return cam


@S(34, 133, 138, "I ran past the shrine: red gate and stone lanterns")
def s34(t0, t1):
    jst(t0, t1, a=0.45, vm=False); E = ned(t0, t1, "scream"); E.run(t0, t1, (-1.5, 11.5, 0), (-0.6, 3.0, 0), rate=4.8); D.objects["to"].rotation_euler[2] = math.radians(38); D.objects["to"].location = (-4.9, 15.5, 0); light("tol", "AREA", (-2, 7, 7), 2200, (1, .7, .5), 4, target=(-5, 15.5, 6)); cam = Cam(); ck(cam, t0, (1.6, -3.0, 2.6), (-2.4, 13, 5.6), 20, 16); ck(cam, t1, (1.4, -6.5, 2.6), (-1.6, 8, 4.8), 20, 16); cam.handheld(2.0); sfx(t0, "footsteps"); sfx(T(137), "ding", 0.35)


@S(35, 138, 142, "Past the vending machine: lit blue as he goes by")
def s35(t0, t1):
    jst(t0, t1, a=0.45, vm=False, shrine=False); vending("v3", (3.3, 3.2, 0), -18); E = ned(t0, t1, "panic"); E.run(t0, t1, (-0.9, 7.5, 0), (-1.0, -2.0, 0), rate=4.8); E.look(T(140), 20, 0); cam = Cam(); ck(cam, t0, (-2.0, -7.0, 2.8), (0.8, 4, 4.0), 22, 16); ck(cam, t1, (-1.0, -11.0, 2.8), (0.3, 0, 4.0), 22, 16); cam.handheld(2.0); sfx(t0, "footsteps"); sfx(t0 + 0.2, "whoosh", 0.6)


@S(36, 142, 143, "Snip: the blades shut right in front of his nose")
def s36(t0, t1):
    jst(t0, t1, a=0.5); E = ned(t0, t1, "terror", O, 0, pack=False); E.pose(t0, torso=(0, -10, 0), armL=(50, 60), armR=(50, 60)); s = scissors("sz", None, None, (4.6, -1.9, 4.2), (0, -90, 0), 1.25); s.keyframe_insert("location", frame=F(t0)); s.location = (2.7, -1.9, 4.2); s.keyframe_insert("location", frame=F(t0 + 0.1)); snip(s, t0 + 0.15, 26, re=False); E.face(t0 + 0.14, eyes="wide", mouth="wavy")
    cam = Cam(); cam.push(t0, t1, (0.3, 0, 4.7), 7.8, 7.2, yaw=-2, pitch=0, lens=24, fstop=12); cam.handheld(1.8); sfx(t0 + 0.16, "gasp", 0.7)


# ================================================================== TRICK THREE
def geljar(n, loc, s=1.0):
    r = empty(n, loc); r.scale = (s,) * 3; cyl(n + "b", 1.1, 1.3, (0, 0, 0), mat("gelg", hexc("#1e7a5a"), 0.15, coat=0.7), 32, parent=r, bev=0.08); cyl(n + "l", 1.16, 0.4, (0, 0, 0.82), mat("sc_g", hexc("#ffcf4a"), 0.3, metal=0.7), 32, parent=r, bev=0.05); card(n + "c", 1.9, 0.76, (0, -1.14, -0.05), img_mat("pomade", tx("pomade"), 0.5, emit=0.25), "-Y", parent=r); return r


@S(37, 143, 149, "Trick three. She hates hair gel: Grandma shows the jar")
def s37(t0, t1):
    tatami(t0, t1); G = gran(t0, t1, "determined", O, 0); G.pose(t0, armL=(66, -12), armR=(66, -12)); j = geljar("gj", (0, -2.2, 2.6), 1.0); pop(j, T(145)); G.face(T(147), "smug"); big("t3", "TRICK 3", (0.2, -0.3, 7.4), t0 + 0.06, 1.25, "#ff6a9a", snd="ding"); sfx(T(145), "place", 0.8); cam = Cam(); cam.push(t0, t1, (0, 0, 4.8), 10.8, 9.2, yaw=5, pitch=1, lens=24, fstop=10, yaw1=-3); cam.handheld(0.9)


@S(38, 149, 154, "Just yell pomade three times: Grandma yells, x3")
def s38(t0, t1):
    tatami(t0, t1); G = gran(t0, t1, "shout", O, 0); G.pose(t0, armL=(30, 110), armR=(30, 110)); G.talk(t0, t1, open_m="talk_wide", wide_m="scream", rest="grimace"); tx3 = T(152); G.pose(tx3 - 0.02, torso=(0, 0, 0)); G.pose(tx3 + 0.12, torso=(0, 18, 0), head=(0, -12, 0)); big("x3", "x3", (0.95, -0.6, 7.3), tx3, 1.5, "#ffe14a"); cam = Cam(); cam.push(t0, t1, (0, 0, 4.9), 9.6, 8.2, yaw=-4, pitch=-2, lens=24, fstop=9); cam.crash(tx3, 24, 27, 0.1); cam.handheld(1.4)


@S(39, 154, 156, '"Pomade! Pomade!": he shouts, she covers her ears')
def s39(t0, t1):
    jst(t0, t1, a=0.5); E = ned(t0, t1, "shout", (-1.8, -0.8, 0), 62, pack=False); E.pose(t0, armL=(84, 30), armR=(84, 30)); L = lady(t0, t1, (1.7, 1.2, 0), -34, eyes="scared", hold=None); L.pose(t0, armL=(120, 30), armR=(120, 30)); L.pose(t0 + 0.14, armL=(162, -14), armR=(162, -14), torso=(0, -10, 0))
    for t in (T(154), T(155)):
        E.pose(t, torso=(0, 0, 0)); E.pose(t + 0.1, torso=(0, 16, 0)); E.face(t, mouth="scream"); E.face(t + 0.28, mouth="grimace"); L.pose(t + 0.02, head=(0, 0, 0)); L.pose(t + 0.12, head=(0, 16, 10)); sfx(t + 0.02, "bonk", 0.4)
    big("p1", "POMADE!", (-0.5, -0.5, 7.9), T(154) + 0.02, 1.05, "#ffe14a"); big("p2", "POMADE!", (0.5, -0.5, 6.9), T(155) + 0.02, 1.05, "#ffe14a"); cam = Cam(); cam.push(t0, t1, (0, 0, 5.0), 11.6, 10.4, yaw=2, pitch=-1, lens=23, fstop=12); cam.handheld(1.8)


@S(40, 156, 157, '"Potato!": a potato drops on his head')
def s40(t0, t1):
    jst(t0, t1, a=0.4); E = ned(t0, t1, "scream", O, 0, pack=False); E.pose(t0, armL=(20, 110), armR=(20, 110)); p = empty("pt", (0, -0.1, 9.4)); M = mat("pota", hexc("#b98648"), 0.85); sphere("pt1", 0.85, (0, 0, 0), M, (1.25, 0.9, 0.85), parent=p); [sphere(f"pe{k}", 0.07, (math.cos(k * 1.3) * 0.75, -0.62, math.sin(k * 2.1) * 0.4), mat("pte", hexc("#6a4522"), 0.9), parent=p, seg=8) for k in range(6)]; th = t0 + 0.22
    p.keyframe_insert("location", frame=F(t0)); p.location[2] = 5.95; p.keyframe_insert("location", frame=F(th)); set_interp(p, "location", F(t0), "BEZIER", "EASE_IN"); p.location[2] = 6.5; p.keyframe_insert("location", frame=F(th + 0.1)); p.location[2] = 5.95; p.keyframe_insert("location", frame=F(th + 0.2)); E.pose(th, hipz=0.0); E.pose(th + 0.05, hipz=-0.25); E.pose(th + 0.16, hipz=0.0); E.face(th, eyes="side_l", mouth="wavy")
    cam = Cam(); cam.push(t0, t1, (0, 0, 5.1), 8.8, 8.0, yaw=3, pitch=0, lens=24, fstop=8); cam.handheld(1.2); sfx(th, "bonk")


@S(41, 157, 159, "Wrong word: she lowers her hands and stares")
def s41(t0, t1):
    jst(t0, t1); L = lady(t0, t1, O, 0, eyes="scared", hold=None); L.pose(t0, armL=(162, -14), armR=(162, -14), head=(0, 10, 0)); L.pose(t0 + 0.14, armL=(162, -14), armR=(162, -14)); L.pose(t0 + 0.36, armL=(14, 10), armR=(14, 10), head=(0, 0, 0)); L.face(t0 + 0.16, eyes="half"); L.face(T(158) + 0.1, eyes="angry"); face_cam(t0, t1, 8.2, 6.8, 5.3, -4, crash=False); sfx(t0 + 0.05, "buzzer", 0.7)


@S(42, 159, 163, "The mask came off: seen from behind her, Eddie's face falls")
def s42(t0, t1):
    jst(t0, t1, a=0.4); E = ned(t0, t1, "scared", (-1.3, 0, 0), -8, pack=False); L = lady(t0, t1, (1.9, -4.4, 0), 168, eyes="half", hold=None, s=1.25); tm = T(161); L.pose(t0, armL=(60, 0)); L.pose(tm - 0.1, armL=(120, -10)); L.pose(tm + 0.12, armL=(70, 88)); m = L.mask; m.keyframe_insert("location", frame=F(tm - 0.02)); m.location = (2.2, -0.3, 0.2); m.keyframe_insert("location", frame=F(tm + 0.14)); m.location = (3.0, -0.3, -4.6); m.keyframe_insert("location", frame=F(tm + 0.6)); L.face(tm, mouth="grin"); E.face(tm + 0.02, "panic"); E.act(tm + 0.02, "recoil"); light("e42", "AREA", (-4, -7, 7), 1300, (0.85, 0.9, 1), 3, target=(-1.3, 0, 4.5))
    cam = Cam(); ck(cam, t0, (-1.0, -11.6, 4.9), (0.2, 0, 4.5), 23, 14); ck(cam, t1, (-1.3, -10.2, 4.9), (-0.2, 0, 4.6), 23, 14); cam.handheld(1.3); sfx(tm, "whoosh"); sfx(tm + 0.1, "gasp")


@S(43, 163, 166, '"How about now?": the full smile, green candy stuck in it')
def s43(t0, t1):
    jst(t0, t1); L = lady(t0, t1, O, 0, eyes="terror", mask=False); toothcandy(L); grin_talk(L, t0, t1 - 0.12); L.pose(t0, head=(0, 0, 8)); L.pose(t0 + 0.3, head=(0, -4, 2), torso=(0, 10, 0)); snip(L.sc, t1 - 0.16, 24); face_cam(t0, t1, 6.6, 5.6, 5.5, -3); sfx(t0, "boom"); sfx(t0 + 0.05, "zombie", 0.5)


# ================================================================== THEN I NOTICED SOMETHING
@S(44, 166, 170, "Then I noticed something: Eddie stops shaking and squints")
def s44(t0, t1):
    jst(t0, t1, a=0.4); E = ned(t0, t1, "terror", O, 0, pack=False); E.pose(t0, armL=(50, 50), armR=(50, 50), torso=(0, -12, 0)); tn = T(168); E.face(tn, "confused"); E.pose(tn, torso=(0, -12, 0), head=(0, 0, 0)); E.pose(tn + 0.22, torso=(0, 20, 0), head=(0, -14, 12), armL=(10, 8), armR=(10, 8)); E.face(T(169), "sus"); cam = Cam(); cam.push(t0, t1, (0, -0.2, 4.7), 8.6, 6.0, yaw=4, pitch=0, lens=24, fstop=7, yaw1=-2); cam.handheld(0.8); sfx(tn, "rise", 0.5); sfx(T(169), "ding", 0.6)


@S(45, 170, 172, '"Um, ma\'am?": he puts up one polite hand')
def s45(t0, t1):
    jst(t0, t1, a=0.5); E = ned(t0, t1, "worried", (-1.7, -0.6, 0), 50, pack=False); E.pose(t0, armR=(30, 10)); E.pose(t0 + 0.16, armR=(158, 14)); E.talk(t0, t1); L = lady(t0, t1, (1.7, 1.2, 0), -36, eyes="terror", mask=False, hold="up"); toothcandy(L); L.face(T(171), eyes="side_l"); cam = Cam(); cam.push(t0, t1, (0, 0, 4.9), 11.2, 10.2, yaw=-2, pitch=0, lens=23, fstop=12); cam.handheld(0.9); sfx(t0 + 0.05, "pop", 0.6)


@S(46, 172, 178, "You have candy in your teeth: push right into the smile, sparkle")
def s46(t0, t1):
    jst(t0, t1); L = lady(t0, t1, O, 0, eyes="wide", mask=False, hold=None); c = toothcandy(L); ts = T(174); cam = Cam(); cam.push(t0, ts, (0.05, -0.4, 5.55), 5.4, 4.6, yaw=-5, pitch=-3, lens=24, fstop=8); cam.push(ts + 0.18, t1, (0.16, -0.7, 5.3), 2.9, 2.5, yaw=2, pitch=-2, lens=24, fstop=8); cam.handheld(0.7); L.face(T(177), eyes="down"); sparkle("gl", (0.35, -1.0, 5.45), ts + 0.2, 0.22, 8, "#c8ffd2", False); sfx(ts, "whoosh", 0.7); sfx(ts + 0.2, "ding"); sfx(T(177), "squeak", 0.6)


@S(47, 178, 180, "She gasped")
def s47(t0, t1):
    jst(t0, t1); L = lady(t0, t1, O, 0, eyes="wide", mask=False, hold=None); toothcandy(L); L.face(t0 + 0.08, eyes="scared", mouth="yawn"); L.pose(t0, armL=(20, 20), armR=(20, 20)); L.pose(t0 + 0.2, armL=(50, 74), armR=(50, 74), torso=(0, -10, 0), head=(0, -6, 0)); face_cam(t0, t1, 7.8, 7.0, 5.3, 4); sfx(T(179), "gasp")


@S(48, 180, 184, "She covered her mouth: both hands up, cheeks red, scissors clatter down")
def s48(t0, t1):
    jst(t0, t1); L = lady(t0, t1, O, 0, eyes="scared", mask=False, hold=None, s=1.25); tc = T(181); L.pose(t0, armL=(60, 40), armR=(60, 40)); L.pose(tc + 0.05, armL=(118, 36, -30), armR=(118, 36, -30)); L.pose(tc + 0.15, armL=(114, 36, -30), armR=(114, 36, -30)); noise(L.root, "rotation_euler", 1, 0.05, 2.5); s = scissors("sf", None, None, (2.6, -1.0, 4.0), (0, 30, 0), 1.0); arc(s, t0, T(183), (2.6, -1.0, 4.4), (2.9, -1.4, 0.3), 0.6, (80, 200, 0), 5)
    for sx in (-1, 1):
        sphere(f"bl{sx}", 0.16, (sx * 0.42, -0.5, -0.02), mat("blush", hexc("#ff5a78"), 0.8, alpha=0.6), (1, 0.4, 0.6), parent=L.head, coll=L.coll, seg=14)
    cam = Cam(); cam.push(t0, t1, (0.1, 0, 5.0), 8.8, 7.8, yaw=-5, pitch=-1, lens=24, fstop=9); cam.handheld(1.0); sfx(tc, "smack", 0.5); sfx(T(183), "clang", 0.6)


@S(49, 184, 188, "And she ran home: zooming off down the street")
def s49(t0, t1):
    jst(t0, t1, a=0.35); L = lady(t0, t1, (0.9, 1, 0), 180, eyes="scared", mask=False, hold=None); E = ned(t0, t1, "gasp", (-2.3, 0.4, 0), 150, pack=True); E.look(t0 + 0.1, 20, 0); ts = t0 + 0.1; L.run(ts, t1, (0.9, 1, 0), (1.5, 46, 0), rate=6.0); t = ts
    while t < t1:
        L.pose(t, armL=(114, 36, -30), armR=(114, 36, -30)); t += 0.1
    [dust(f"g{k}", (0.9, 1.5 + k * 5, 0.3), ts + k * 0.07, 0.8, 6) for k in range(5)]; cam = Cam(); ck(cam, t0, (-0.6, -9.6, 3.6), (0, 2, 4.2), 23, 16); ck(cam, t1, (-0.4, -8.4, 3.8), (0.2, 6, 4.2), 23, 16); cam.handheld(1.4); sfx(ts, "rocket", 0.7); sfx(ts, "footsteps")


@S(50, 188, 190, "to brush!: her bathroom, a giant toothbrush, foam everywhere")
def s50(t0, t1):
    world((0.85, 0.94, 1.0), 0.3); box("bf", (30, 30, 0.4), (0, 0, -0.2), mat("bfl", hexc("#dfe9ee"), 0.4), 0); box("bw", (30, 0.5, 18), (0, 5, 9), tiles("btile", "#4fb6c8", "#d8f2f6", 1.0, 1.4, 1.4, 0.25, axis="XZ"), 0); light("bk", "AREA", (-4, -11, 12), 3200, (1, .98, .95), 8, target=(0, 0, 5)); light("bf2", "AREA", (8, -7, 7), 1500, (.9, .95, 1), 6, target=(0, 0, 5)); box("sink", (4.6, 2.0, 0.6), (0, -1.9, 2.5), mat("snk", hexc("#ffffff"), 0.15, coat=0.6), 0.2)
    L = lady(t0, t1, O, 0, eyes="determined" if False else "angry", mask=False, hold=None); Mb = mat("brush", hexc("#ff4fa0"), 0.3); b = empty("tb", (0.9, -1.35, 5.28)); box("tbh", (4.0, 0.3, 0.34), (1.6, 0, 0), Mb, 0.1, parent=b); box("tbr", (1.1, 0.35, 0.4), (-0.3, 0.16, 0.0), mat("brist", hexc("#ffffff"), 0.8), 0.05, parent=b); t, k = t0, 0
    while t < t1 + 0.05:
        b.location[0] = 0.75 + 0.5 * (k % 2); b.keyframe_insert("location", frame=F(t)); L.pose(t, armL=(96, 30 + 9 * (k % 2)), armR=(30, 20), head=(5 * (-1) ** k, 0, 0)); t += 0.07; k += 1
    rnd = random.Random(3); Mf = mat("foam", (1, 1, 1), 0.5, emit=(1, 1, 1), estr=0.25)
    for i in range(22):
        o = sphere(f"fo{i}", rnd.uniform(0.1, 0.27), (rnd.uniform(-0.75, 0.75), -1.0 - rnd.uniform(0, 0.25), 4.85 + rnd.uniform(-0.25, 0.15)), Mf, seg=12)
    for i in range(12):
        o = sphere(f"fb{i}", rnd.uniform(0.1, 0.24), (0, 0, 0), Mf, seg=10); arc(o, t0 + rnd.uniform(-0.1, 0.2), t1 + 0.1, (0, -1.3, 4.8), (rnd.uniform(-3.5, 3.5), -2.5, rnd.uniform(2.5, 4.5)), 0.6, n=5)
    cam = Cam(); cam.push(t0, t1, (0.2, 0, 5.1), 8.2, 7.4, yaw=-3, pitch=-1, lens=24, fstop=10); cam.handheld(1.3); sfx(t0, "squeak", 0.9); sfx(t0 + 0.18, "squeak", 0.8); sfx(t0 + 0.05, "spray", 0.7)


@S(51, 190, 192, "I survived!: fists up, confetti")
def s51(t0, t1):
    jst(t0, t1, a=0.35, key=1.25); E = ned(t0, t1, "joy", O, 0); E.jump(t0, 1.5, 0.5, O); E.pose(t0 + 0.25, armL=(10, 140), armR=(10, 140)); E.pose(t0 + 0.6, armL=(10, 138), armR=(10, 138)); confetti("cs", (0, -1, 8), (4, 2, 3), t0, 1.3, 60, 9); cam = Cam(); cam.push(t0, t1, (0, 0, 5.0), 10.6, 9.2, yaw=-5, pitch=-4, lens=23, fstop=10, yaw1=4); cam.handheld(1.3); sfx(t0, "cheer"); sfx(t0, "confetti")


# ================================================================== BUTTON
@S(52, 192, 197, "The next day, I went: sunny street, the dentist's sign")
def s52(t0, t1):
    jst(t0, t1, day=True, vm=False, shrine=False); box("dn", (14, 8, 11), (0.5, 12, 5.5), mat("dnw", hexc("#f6fbfd"), 0.7), 0.1); box("dnd", (3, 0.3, 5.4), (0.5, 7.9, 2.7), mat("dnd", hexc("#3fa8c8"), 0.3), 0.05); card("dns", 9.6, 4.0, (0.5, 7.85, 8.3), img_mat("dentist_sign", tx("dentist_sign"), 0.5), "-Y"); E = ned(t0, t1, "happy"); E.walk(t0, t1, (-3.4, -1.0, 0), (-0.2, 1.4, 0), rate=2.6); E.pose(t0, rot=20); E.pose(t1, rot=20); cam = Cam(); ck(cam, t0, (-1.6, -14.4, 3.6), (0, 4, 5.0), 23, 16); ck(cam, t1, (0.2, -12.6, 3.6), (0.2, 4, 5.0), 23, 16); cam.handheld(0.9); sfx(t0, "pigeon", 0.5); sfx(t0, "footsteps", 0.6)


@S(53, 197, 200, "to the dentist: in the chair, mouth wide open")
def s53(t0, t1):
    dentist(t0, t1); chair(); E = ned(t0, t1, "happy", O, 0, pack=False); sitchair(E, t0); E.face(t0 + 0.08, eyes="happy", mouth="ah"); cam = Cam(); cam.push(t0, t1, (0, -0.3, 4.6), 10.8, 9.6, yaw=-6, pitch=3, lens=23, fstop=10); cam.handheld(0.8); sfx(t0, "door", 0.6)


@S(54, 200, 205, "She was wearing a mask: the dentist turns round")
def s54(t0, t1):
    dentist(t0, t1); chair((-1.9, 0.2, 0)); E = ned(t0, t1, "happy", O, 0, pack=False); E.pose(t0, loc=(-1.9, 0.1, -0.05), legL=(84, 6), legR=(84, 6), armL=(48, 8), armR=(48, 8)); L = lady(t0, t1, (1.9, 1.4, 0), 172, eyes="half", hold=None, coat="#f4f9fc", dent=True); tt = T(202); L.pose(t0, rot=172); L.pose(tt, rot=172); L.pose(tt + 0.3, rot=-8); L.face(T(204), eyes="happy"); E.face(tt + 0.25, "side_l"); E.look(tt + 0.1, 34, -4); E.face(T(204), "terror"); cam = Cam(); cam.push(t0, t1, (0.1, 0.2, 4.9), 11.8, 10.4, yaw=-2, pitch=1, lens=23, fstop=13); cam.handheld(0.9); sfx(tt, "creak", 0.7); sfx(T(204), "gasp", 0.9)


@S(55, 205, 206, "Snip: the giant scissors rise beside her")
def s55(t0, t1):
    dentist(t0, t1); s = scissors("se", None, None, (0, -1.0, 1.2), (0, 10, 0), 1.3); s.keyframe_insert("location", frame=F(t0)); s.location[2] = 3.6; s.keyframe_insert("location", frame=F(t0 + 0.12)); snip(s, t0 + 0.2, 28, re=False); cam = Cam(); cam.push(t0, t1, (0, -1, 4.4), 8.4, 7.6, yaw=-4, pitch=-2, lens=24, fstop=9); cam.handheld(1.3)


@S(56, 206, None, '"Am I pretty?": the same close-up as shot 1, in a dentist coat')
def s56(t0, t1):
    dentist(t0, t1); L = lady(t0, t1, O, 0, eyes="normal", coat="#f4f9fc", dent=True); L.pose(t0, torso=(0, 2, 0), head=(0, 0, 12)); L.pose(t1, torso=(0, 4, 0), head=(0, 0, 4)); L.face(T(208) + 0.05, eyes="happy"); L.face(t1 - 0.14, eyes="normal"); k = D.objects["dk"].data; k.keyframe_insert("energy", frame=F(t0 + 0.1)); k.energy = 1700; k.keyframe_insert("energy", frame=F(t1)); cam = Cam(); cam.push(t0, t1, (0, 0, 5.35), 6.6, 7.4, yaw=2, pitch=-4, lens=24, fstop=7, yaw1=-4); cam.handheld(1.0); sfx(t0, "boom", 0.6); snip(L.sc, t1 - 0.12, 26, True, 0.7)
