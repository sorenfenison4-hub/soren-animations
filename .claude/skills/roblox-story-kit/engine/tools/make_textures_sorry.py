"""Textures for sorry_shrink (bumper cars banned sign, 1970 calendar, cafe sign, dollhouse sign). python tools/make_textures_sorry.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "tex")
f = lambda n, s: kit.font(n, s)
# BANNED sign (square, red ring + slash over a bumper car)
im = Image.new("RGB", (1000, 1000), (250, 250, 246)); d = ImageDraw.Draw(im)
d.rounded_rectangle([170, 360, 830, 640], 60, fill=(240, 70, 60), outline=(40, 30, 30), width=14)
d.rectangle([260, 260, 560, 380], fill=(240, 200, 60), outline=(40, 30, 30), width=12)
for x in (290, 710):
    d.ellipse([x - 70, 580, x + 70, 720], fill=(40, 40, 46))
d.ellipse([60, 60, 940, 940], outline=(220, 30, 30), width=80)
d.line([210, 790, 790, 210], fill=(220, 30, 30), width=90)
d.text((500, 905), "BANNED", font=f("ariblk.ttf", 90), fill=(20, 20, 20), anchor="mm")
im.save(os.path.join(OUT, "banned_bumper.png"))
# 1970 calendar page
im = Image.new("RGB", (800, 1000), (250, 246, 232)); d = ImageDraw.Draw(im)
d.rectangle([0, 0, 800, 260], fill=(210, 50, 40))
d.text((400, 130), "JUNE", font=f("ariblk.ttf", 150), fill=(255, 255, 255), anchor="mm")
d.text((400, 600), "1970", font=f("ariblk.ttf", 260), fill=(30, 30, 30), anchor="mm")
for k in range(7):
    d.ellipse([60 + k * 100, 40 - 20, 90 + k * 100, 40 + 10], fill=(60, 60, 60))
im.save(os.path.join(OUT, "cal_1970.png"))
# cafe sign
im = Image.new("RGB", (1400, 400), (40, 90, 60)); d = ImageDraw.Draw(im)
d.rectangle([14, 14, 1386, 386], outline=(250, 240, 210), width=20)
d.text((700, 200), "SOUP CAFE", font=f("ariblk.ttf", 200), fill=(250, 240, 210), anchor="mm", stroke_width=6, stroke_fill=(20, 50, 30))
im.save(os.path.join(OUT, "cafe_sign.png"))
print("ok")
