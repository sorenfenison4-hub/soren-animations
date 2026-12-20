"""Textures for lie_hair (barber sign, Leo's drawing). python tools/make_textures_lie.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "tex")
f = lambda n, s: kit.font(n, s)
im = Image.new("RGB", (1400, 400), (30, 40, 70)); d = ImageDraw.Draw(im)
d.rectangle([14, 14, 1386, 386], outline=(240, 200, 70), width=22)
d.text((700, 200), "BARBER $$$", font=f("ariblk.ttf", 190), fill=(250, 214, 80), anchor="mm", stroke_width=6, stroke_fill=(90, 60, 10))
im.save(os.path.join(OUT, "barber_sign.png"))
# Leo's bad drawing: crayon horse-dog thing on white paper
im = Image.new("RGB", (800, 1000), (250, 250, 244)); d = ImageDraw.Draw(im)
d.ellipse([170, 420, 610, 700], outline=(120, 70, 30), width=18)      # body
d.ellipse([470, 260, 690, 450], outline=(120, 70, 30), width=18)      # head
for x in (220, 320, 460, 560):
    d.line([x, 680, x - 20 + (x % 3) * 20, 900], fill=(120, 70, 30), width=18)
d.ellipse([560, 320, 600, 360], fill=(20, 20, 20))
d.line([170, 520, 60, 420], fill=(120, 70, 30), width=16)              # tail
d.ellipse([60, 60, 260, 260], fill=(250, 210, 40))                     # sun
for k in range(8):
    import math
    a = k / 8 * math.tau
    d.line([160 + 110 * math.cos(a), 160 + 110 * math.sin(a), 160 + 160 * math.cos(a), 160 + 160 * math.sin(a)], fill=(250, 200, 40), width=12)
d.line([0, 930, 800, 930], fill=(60, 170, 60), width=40)
d.text((560, 150), "MY DOG", font=f("ariblk.ttf", 70), fill=(220, 40, 40), anchor="mm")
im.save(os.path.join(OUT, "leo_drawing.png"))
print("ok")
