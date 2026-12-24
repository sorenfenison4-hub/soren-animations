"""Crayon drawings on school paper + chalkboards for drawing (whatever you draw comes to life). python tools/make_textures_drawing.py"""
import math, os, random, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "tex")
f = lambda s: kit.font("ariblk.ttf", s)
R = random.Random(5)
INK = (25, 25, 32)


def page(title=None):
    im = Image.new("RGB", (900, 1100), (252, 250, 242)); d = ImageDraw.Draw(im); d._image = im
    for y in range(150, 1100, 70):
        d.line([0, y, 900, y], fill=(190, 212, 240), width=4)
    d.line([95, 0, 95, 1100], fill=(240, 150, 150), width=5)
    if title:
        d.text((490, 85), title, font=f(112), fill=(215, 30, 40), anchor="mm")
    return im, d


def cr(d, pts, col, w=20, wob=5, closed=False):
    """Crayon stroke: a few jittered passes."""
    if closed:
        pts = pts + [pts[0]]
    for k in range(3):
        d.line([(x + R.uniform(-wob, wob), y + R.uniform(-wob, wob)) for x, y in pts], fill=col, width=int(w * (1 - k * 0.2)), joint="curve")


def oval(cx, cy, rx, ry, n=26, lump=0.0):
    return [(cx + rx * math.cos(i / n * math.tau) * (1 + R.uniform(-lump, lump)), cy + ry * math.sin(i / n * math.tau) * (1 + R.uniform(-lump, lump))) for i in range(n)]


def scrib(d, pts, col, gap=24, w=14):
    """Fill a polygon with diagonal-ish crayon scribble."""
    m = Image.new("L", (900, 1100), 0); ImageDraw.Draw(m).polygon(pts, fill=255)
    lay = Image.new("RGB", (900, 1100), (252, 250, 242)); ld = ImageDraw.Draw(lay)
    ld.rectangle([0, 0, 900, 1100], fill=tuple(int(c * 0.6 + 255 * 0.4) for c in col))
    for x in range(-1100, 900, gap):
        ld.line([(x + R.uniform(-6, 6), 1100), (x + 1100 + R.uniform(-6, 6), 0)], fill=col, width=w)
    d._image.paste(lay, (0, 0), m)


def save(im, n):
    im.save(os.path.join(OUT, n + ".png"))


# the worst dog ever
im, d = page("HOMEWORK")
b = oval(500, 560, 270, 200, lump=0.06); scrib(d, b, (196, 140, 72)); cr(d, b, INK, 20, 5, True)
for x0, x1 in ((330, 300), (420, 440), (510, 490), (600, 640), (690, 740)):
    cr(d, [(x0, 740), (x1, 940), (x1 - 45, 945)], INK, 18)
for cx, cy, r in ((420, 500, 62), (580, 470, 38)):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255)); cr(d, oval(cx, cy, r, r), INK, 10, 2, True)
    d.ellipse([cx - 14, cy - 4, cx + 18, cy + 28], fill=INK)
cr(d, [(390, 620), (450, 670), (540, 675), (620, 610)], INK, 16)
cr(d, [(300, 420), (240, 290), (370, 380)], INK, 18); cr(d, [(650, 390), (770, 330), (735, 460)], INK, 18)
cr(d, [(765, 560), (850, 480), (800, 430), (870, 380)], INK, 18)
save(im, "draw_dog")

# Perfect Pete's robot (ruler lines)
im, d = page("HOMEWORK")
RD, WH, CY = (232, 78, 48), (240, 240, 240), (70, 215, 240)
def rc(x0, y0, x1, y1, col, w=9):
    d.rounded_rectangle([x0, y0, x1, y1], 22, fill=col, outline=INK, width=w)
rc(330, 200, 650, 400, WH); rc(370, 240, 610, 350, INK); rc(400, 265, 470, 325, CY); rc(510, 265, 580, 325, CY)
rc(300, 430, 680, 740, RD); rc(400, 490, 580, 640, WH)
for sx in (-1, 1):
    x = 490 + sx * 250
    rc(x - 38, 450, x + 38, 700, WH); d.arc([x - 60, 690, x + 60, 810], -220, 40, fill=INK, width=18)
    rc(490 + sx * 95 - 55, 750, 490 + sx * 95 + 55, 950, WH); rc(490 + sx * 95 - 75, 940, 490 + sx * 95 + 75, 1010, RD)
d.text((490, 1055), "A+  by Pete", font=f(56), fill=(40, 90, 200), anchor="mm")
save(im, "draw_robot")

# bike
im, d = page()
for cx in (290, 670):
    cr(d, oval(cx, 720, 140, 140), INK, 18, 4, True)
cr(d, [(290, 720), (420, 480), (640, 480), (500, 720), (290, 720)], (220, 50, 60), 22); cr(d, [(500, 720), (420, 480)], (220, 50, 60), 22)
cr(d, [(670, 720), (620, 400), (700, 380)], (220, 50, 60), 22); cr(d, [(360, 440), (470, 440)], INK, 26)
save(im, "draw_bike")

# cat
im, d = page()
b = oval(480, 720, 190, 220); scrib(d, b, (240, 160, 64)); cr(d, b, INK, 16, 3, True)
b = oval(480, 420, 170, 150); scrib(d, b, (240, 160, 64)); cr(d, b, INK, 16, 3, True)
cr(d, [(340, 340), (330, 200), (430, 285)], INK, 16); cr(d, [(620, 340), (640, 200), (535, 285)], INK, 16)
for x in (420, 545):
    d.ellipse([x - 18, 380, x + 18, 430], fill=INK)
cr(d, [(430, 480), (480, 505), (530, 480)], INK, 12); cr(d, [(660, 820), (780, 760), (760, 620)], INK, 18)
save(im, "draw_cat")

# roast chicken dinner
im, d = page("DINNER")
b = oval(490, 760, 340, 110); scrib(d, b, (120, 170, 230)); cr(d, b, INK, 16, 3, True)
b = oval(480, 620, 230, 160); scrib(d, b, (200, 120, 50)); cr(d, b, INK, 18, 4, True)
for sx in (-1, 1):
    cr(d, [(480 + sx * 190, 660), (480 + sx * 300, 560)], (200, 120, 50), 60, 3); cr(d, oval(480 + sx * 315, 540, 34, 34), INK, 14, 3, True)
for x in (380, 480, 580):
    cr(d, [(x, 420), (x + 30, 370), (x - 20, 320), (x + 10, 260)], (150, 150, 160), 14)
save(im, "draw_dinner")

# hair (scribble)
im, d = page("HAIR")
cr(d, oval(490, 760, 190, 210), INK, 16, 3, True)
for x in (420, 560):
    d.ellipse([x - 16, 740, x + 16, 780], fill=INK)
cr(d, [(410, 860), (490, 900), (570, 860)], INK, 14)
p = [(490 + (90 + t * 2.0) * math.cos(t * 0.7) * 1.15, 470 + (50 + t * 1.2) * math.sin(t * 0.7)) for t in range(0, 70)]
cr(d, p, (120, 60, 200), 16, 6)
save(im, "draw_hair")

# Grandma's boyfriend
im, d = page("MR. RIGHT")
b = [(300, 560), (680, 560), (620, 900), (360, 900)]; scrib(d, b, (240, 90, 150)); cr(d, b, INK, 16, 3, True)
b = oval(490, 400, 130, 150); scrib(d, b, (245, 205, 165)); cr(d, b, INK, 16, 3, True)
b = [(350, 330), (370, 220), (500, 170), (640, 240), (620, 340), (500, 290)]; scrib(d, b, (60, 40, 30)); cr(d, b, INK, 14, 3, True)
d.rectangle([385, 370, 475, 420], fill=INK); d.rectangle([505, 370, 595, 420], fill=INK); d.line([460, 385, 520, 385], fill=INK, width=10)
cr(d, [(420, 480), (490, 520), (560, 480)], INK, 14)
for sx in (-1, 1):
    x = 490 + sx * 270
    cr(d, [(490 + sx * 190, 580), (x, 640), (x - sx * 10, 470)], (245, 205, 165), 60, 3)
    d.ellipse([x - 62, 210, x, 272], fill=(230, 40, 70)); d.ellipse([x, 210, x + 62, 272], fill=(230, 40, 70)); d.polygon([(x - 58, 256), (x + 58, 256), (x, 335)], fill=(230, 40, 70))
save(im, "draw_beau")


def chalk(name, lines):
    im = Image.new("RGB", (1600, 700), (38, 74, 56)); d = ImageDraw.Draw(im); d._image = im
    for (t, s, y, c) in lines:
        d.text((800, y), t, font=f(s), fill=c, anchor="mm")
    im.save(os.path.join(OUT, name + ".png"))


chalk("chalk_draw", [("HOMEWORK:", 190, 220, (255, 230, 90)), ("DRAW A PET", 190, 480, (240, 240, 232))])
chalk("chalk_due", [("HOMEWORK", 210, 220, (255, 230, 90)), ("DUE TODAY", 190, 480, (240, 240, 232))])
im = Image.new("RGB", (1200, 500), (60, 66, 74)); d = ImageDraw.Draw(im); d._image = im
d.rectangle([12, 12, 1188, 488], outline=(255, 255, 255), width=18)
d.text((600, 250), "TRASH", font=f(290), fill=(255, 255, 255), anchor="mm")
save(im, "trash_sign")
print("ok")
