"""Textures for breakfast. python tools/make_textures_breakfast.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "tex")
f = lambda n, s: kit.font(n, s)

def sign(name, text, bg, fg, border=(255, 255, 255), w=1400, h=400, size=200):
    im = Image.new("RGB", (w, h), bg); d = ImageDraw.Draw(im)
    d.rectangle([12, 12, w - 12, h - 12], outline=border, width=18)
    d.text((w // 2, h // 2 + 5), text, font=f("ariblk.ttf", size), fill=fg, anchor="mm", stroke_width=6, stroke_fill=(60, 30, 10))
    im.save(os.path.join(OUT, name + ".png"))

sign("bakery_sign", "BAKERY", (245, 190, 120), (255, 255, 255), (140, 80, 30))
sign("fire_sign", "FIRE STATION", (200, 30, 25), (255, 255, 255), (255, 255, 255), size=150)
print("ok")
