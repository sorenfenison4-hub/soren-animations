"""Textures + face for masked_lady (Kuchisake-onna). python tools/make_textures_masked.py"""
import math, os, random, shutil, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
A = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets"); OUT = os.path.join(A, "tex"); FC = os.path.join(A, "faces")
f = lambda s: kit.font("ariblk.ttf", s)
JP = "/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf"
j = lambda s: ImageFont.truetype(JP, s)
def jt(d, xy, s, size, col, sw=None):
    d.text(xy, s, font=j(size), fill=col, anchor="mm", stroke_width=size // 22 if sw is None else sw, stroke_fill=col)
# ---- face: ear-to-ear smile. Cells follow acting.MOUTH; "flat" is blank (she wears the mask)
S = 1024
def mouth(op, teeth=True, line=False):
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); n = 60
    X = [0.085 + 0.83 * i / n for i in range(n + 1)]
    up = [0.265 + 0.23 * abs((x - 0.5) / 0.415) ** 1.9 for x in X]; lo = [u - op * max(0, 1 - abs((x - 0.5) / 0.415) ** 2.2) for u, x in zip(up, X)]
    P = lambda x, v: (x * S, (1 - v) * S); red = (196, 24, 44, 255)
    if line:
        d.line([P(x, u) for x, u in zip(X, up)], fill=red, width=26, joint="curve"); return im.resize((512, 512), Image.LANCZOS)
    poly = [P(x, u) for x, u in zip(X, up)] + [P(x, l) for x, l in reversed(list(zip(X, lo)))]
    d.polygon(poly, fill=(58, 8, 20, 255))
    if teeth:
        m = Image.new("L", (S, S), 0); ImageDraw.Draw(m).polygon(poly, fill=255); T = Image.new("RGBA", (S, S), (0, 0, 0, 0)); td = ImageDraw.Draw(T); k = 13
        for i in range(k):
            a, b = 0.085 + 0.83 * i / k, 0.085 + 0.83 * (i + 1) / k; c = (a + b) / 2; u = 0.265 + 0.23 * abs((c - 0.5) / 0.415) ** 1.9; h = max(0.03, op * 0.46 * (1 - abs((c - 0.5) / 0.415) ** 2.2)); l = u - op * max(0, 1 - abs((c - 0.5) / 0.415) ** 2.2)
            for v0, v1 in ((u + 0.06, u - h), (l + h, l - 0.05)):
                td.rounded_rectangle([a * S + 3, (1 - v0) * S, b * S - 3, (1 - v1) * S], 16, fill=(255, 253, 244, 255), outline=(150, 120, 120, 255), width=4)
        im.paste(T, (0, 0), Image.composite(T.split()[3], Image.new("L", (S, S), 0), m))
    d = ImageDraw.Draw(im); d.line(poly + [poly[0]], fill=red, width=22, joint="curve")
    return im.resize((512, 512), Image.LANCZOS)
at = Image.new("RGBA", (2048, 2048), (0, 0, 0, 0)); cells = {i: mouth(0.17) for i in range(1, 16)}
cells[1] = mouth(0, line=True); cells[3] = mouth(0.24); cells[6] = mouth(0.2); cells[7] = mouth(0.25); cells[10] = mouth(0.27, True); cells[13] = mouth(0.27); cells[14] = mouth(0.17)
for i, c in cells.items():
    at.paste(c, ((i % 4) * 512, (i // 4) * 512))
at.save(os.path.join(FC, "slit_mouth.png")); shutil.copy(os.path.join(FC, "girl_eyes.png"), os.path.join(FC, "slit_eyes.png"))
# ---- fog puff
im = Image.new("L", (512, 256), 0); d = ImageDraw.Draw(im); r = random.Random(3)
for _ in range(26):
    x, y, q = r.uniform(90, 420), r.uniform(95, 165), r.uniform(25, 62); d.ellipse([x - q * 1.5, y - q * .7, x + q * 1.5, y + q * .7], fill=r.randint(120, 220))
im = im.filter(ImageFilter.GaussianBlur(26)); fog = Image.new("RGBA", im.size, (176, 196, 236, 255)); fog.putalpha(im); fog.save(os.path.join(OUT, "fog_puff.png"))
# ---- vending machine front
im = Image.new("RGB", (700, 1300), (226, 44, 52)); d = ImageDraw.Draw(im); d.rounded_rectangle([40, 170, 660, 850], 20, fill=(236, 248, 255))
jt(d, (350, 88), "つめた〜い", 92, (255, 255, 255)); cs = [(40, 140, 230), (250, 190, 30), (60, 180, 90), (240, 90, 140), (140, 90, 220), (250, 120, 40)]
for row in range(3):
    for c in range(6):
        x, y = 90 + c * 92, 200 + row * 215; d.rounded_rectangle([x, y, x + 62, y + 140], 12, fill=cs[(c + row * 2) % 6], outline=(40, 40, 60), width=4); d.rectangle([x + 4, y + 50, x + 58, y + 90], fill=(255, 255, 255)); d.rounded_rectangle([x + 2, y + 152, x + 60, y + 176], 6, fill=(60, 110, 230))
d.rectangle([500, 900, 620, 1000], fill=(40, 40, 50)); d.rectangle([530, 930, 590, 944], fill=(220, 220, 230)); d.rounded_rectangle([90, 1060, 610, 1210], 16, fill=(36, 36, 44)); jt(d, (270, 950), "ジュース", 84, (255, 255, 255)); im.save(os.path.join(OUT, "vending.png"))
# ---- dentist sign
im = Image.new("RGB", (1200, 500), (255, 255, 255)); d = ImageDraw.Draw(im); d.rectangle([10, 10, 1190, 490], outline=(30, 150, 200), width=22)
d.polygon([(110, 130), (170, 105), (215, 130), (260, 105), (320, 130), (325, 230), (290, 390), (255, 390), (215, 280), (175, 390), (140, 390), (105, 230)], fill=(170, 225, 250), outline=(30, 150, 200)); jt(d, (760, 190), "歯医者", 230, (20, 110, 170)); d.text((760, 390), "DENTIST", font=f(110), fill=(30, 150, 200), anchor="mm"); im.save(os.path.join(OUT, "dentist_sign.png"))
# ---- 1979 paper (an invented paper with no real masthead)
im = Image.new("RGB", (1000, 1300), (236, 228, 204)); d = ImageDraw.Draw(im); K = (36, 32, 30); d.rectangle([24, 24, 976, 1276], outline=K, width=8); d.text((500, 120), "1979", font=f(170), fill=K, anchor="mm"); d.line([50, 220, 950, 220], fill=K, width=10)
d.rectangle([90, 260, 700, 960], fill=(196, 188, 168)); d.ellipse([190, 330, 600, 800], fill=(24, 22, 24)); d.rectangle([190, 560, 600, 960], fill=(24, 22, 24)); d.ellipse([255, 400, 535, 760], fill=(240, 232, 214))
for x in (335, 455):
    d.ellipse([x - 42, 500, x + 42, 590], fill=(255, 255, 255), outline=K, width=6); d.ellipse([x - 12, 530, x + 12, 560], fill=K)
d.rounded_rectangle([268, 612, 522, 740], 30, fill=(255, 255, 255), outline=K, width=6)
for k, c in enumerate("口裂け女"):
    jt(d, (840, 340 + k * 175), c, 165, (170, 24, 30), 8)
for k in range(7):
    d.rectangle([90, 1010 + k * 34, 910 - (k % 3) * 90, 1022 + k * 34], fill=(110, 102, 92))
im.save(os.path.join(OUT, "news_1979.png"))
# ---- her maths, drawn on a see-through card
im = Image.new("RGBA", (1000, 620), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
for (x, y), s, z in (((330, 120), "SO + SO", 115), ((790, 130), "= ?", 140), ((230, 330), "50%", 130), ((700, 340), "2 x SO", 120), ((500, 520), "PRETTY?", 130)):
    d.text((x, y), s, font=f(z), fill=(255, 255, 255, 255), stroke_width=12, stroke_fill=(20, 20, 40, 255), anchor="mm")
im.save(os.path.join(OUT, "so_math.png"))
# ---- hair gel label, finish banner
im = Image.new("RGB", (900, 360), (30, 120, 90)); d = ImageDraw.Draw(im); d.rectangle([12, 12, 888, 348], outline=(255, 214, 80), width=16); d.text((450, 130), "POMADE", font=f(165), fill=(255, 230, 120), anchor="mm"); d.text((450, 270), "HAIR GEL", font=f(84), fill=(255, 255, 255), anchor="mm"); im.save(os.path.join(OUT, "pomade.png"))
im = Image.new("RGB", (1600, 260), (255, 255, 255)); d = ImageDraw.Draw(im); [d.rectangle([i * 50, k * 50, i * 50 + 50, k * 50 + 50], fill=(20, 20, 24)) for i in range(32) for k in (0, 4) if (i + k) % 2 == 0]; d.text((800, 130), "100 METERS", font=f(130), fill=(216, 30, 40), anchor="mm"); im.save(os.path.join(OUT, "finish_100.png"))
