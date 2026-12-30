"""Textures for hiccup (math blackboard, MONDAY calendar page). python tools/make_textures_hiccup.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "tex"); f = lambda s: kit.font("ariblk.ttf", s)
im = Image.new("RGB", (1625, 650), (38, 84, 62)); d = ImageDraw.Draw(im); d.rectangle([8, 8, 1616, 641], outline=(120, 78, 44), width=16)
d.text((812, 150), "MONDAY", font=f(120), fill=(255, 226, 110), anchor="mm"); d.text((812, 400), "7 x 8 = ?", font=f(230), fill=(245, 245, 240), anchor="mm"); im.save(os.path.join(OUT, "chalk_math.png"))
im = Image.new("RGB", (930, 1000), (252, 250, 243)); d = ImageDraw.Draw(im); d.rectangle([0, 0, 930, 210], fill=(214, 40, 40)); d.text((465, 105), "MONDAY", font=f(150), fill=(255, 255, 255), anchor="mm")
d.text((465, 600), "1", font=f(600), fill=(28, 28, 36), anchor="mm"); d.rectangle([5, 5, 925, 995], outline=(28, 28, 36), width=10); im.save(os.path.join(OUT, "cal_monday.png"))
