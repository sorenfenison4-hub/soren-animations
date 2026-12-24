"""Textures for dragon_exam (final exam banner, golden diploma, exam timers). python tools/make_textures_exam.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "tex")
f = lambda s: kit.font("ariblk.ttf", s)
im = Image.new("RGB", (2000, 430), (190, 30, 40)); d = ImageDraw.Draw(im)
d.rectangle([16, 16, 1984, 414], outline=(255, 210, 60), width=26)
d.text((1000, 215), "FINAL EXAM", font=f(250), fill=(255, 255, 255), anchor="mm", stroke_width=12, stroke_fill=(70, 5, 10))
im.save(os.path.join(OUT, "banner_exam.png"))
im = Image.new("RGB", (1200, 860), (255, 205, 60)); d = ImageDraw.Draw(im)
d.rectangle([30, 30, 1170, 830], outline=(170, 105, 10), width=22)
d.rectangle([70, 70, 1130, 790], outline=(255, 245, 190), width=10)
d.text((600, 210), "DIPLOMA", font=f(170), fill=(110, 60, 0), anchor="mm")
d.text((600, 400), "POWER UNIVERSITY", font=f(84), fill=(110, 60, 0), anchor="mm")
d.text((600, 600), "PASSED!", font=f(190), fill=(20, 130, 50), anchor="mm")
im.save(os.path.join(OUT, "diploma.png"))
for nm, tx, col in (("timer_100", "1:00", (90, 255, 120)), ("timer_010", "0:10", (255, 60, 50))):
    im = Image.new("RGB", (1200, 600), (14, 14, 18)); d = ImageDraw.Draw(im)
    d.rectangle([14, 14, 1186, 586], outline=(230, 230, 230), width=20)
    d.text((600, 300), tx, font=f(400), fill=col, anchor="mm")
    im.save(os.path.join(OUT, nm + ".png"))
print("ok")
im = Image.new("RGB", (1000, 800), (250, 248, 240)); d = ImageDraw.Draw(im)
d.text((500, 110), "FINAL EXAM", font=f(110), fill=(40, 40, 50), anchor="mm")
for k in range(4):
    d.line([110, 230 + k * 62, 890 - (k % 2) * 160, 230 + k * 62], fill=(170, 175, 190), width=10)
d.rectangle([110, 500, 890, 730], outline=(215, 30, 40), width=20)
d.text((500, 612), "FAILED", font=f(180), fill=(215, 30, 40), anchor="mm")
im.save(os.path.join(OUT, "failed_exam.png"))
