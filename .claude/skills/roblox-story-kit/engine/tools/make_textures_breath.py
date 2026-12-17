"""Textures for breath (stopwatch faces + pizza lid). python tools/make_textures_breath.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "tex")
f = lambda n, s: kit.font(n, s)

def watch(name, text, col):
    im = Image.new("RGB", (800, 800), (250, 250, 246)); d = ImageDraw.Draw(im)
    d.ellipse([20, 20, 780, 780], outline=(40, 40, 46), width=40)
    for k in range(12):
        import math
        a = k / 12 * math.tau
        x, y = 400 + 320 * math.sin(a), 400 - 320 * math.cos(a)
        d.ellipse([x - 16, y - 16, x + 16, y + 16], fill=(40, 40, 46))
    d.text((400, 410), text, font=f("ariblk.ttf", 210 if len(text) > 4 else 250), fill=col, anchor="mm",
           stroke_width=8, stroke_fill=(30, 30, 30))
    im.save(os.path.join(OUT, name + ".png"))

watch("watch_3s", "0:03", (230, 50, 40))
watch("watch_10m", "10:00", (40, 140, 60))
watch("watch_60m", "60:00", (40, 90, 220))
im = Image.new("RGB", (1000, 1000), (232, 48, 42)); d = ImageDraw.Draw(im)
d.rectangle([30, 30, 970, 970], outline=(255, 255, 255), width=30)
d.text((500, 500), "PIZZA", font=f("ariblk.ttf", 240), fill=(255, 255, 255), anchor="mm", stroke_width=8, stroke_fill=(120, 20, 20))
im.save(os.path.join(OUT, "pizza_lid.png"))
print("ok")
