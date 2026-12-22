"""Textures for shadow (Happy Monday chalkboard, toy store sign, ice cream sign). python tools/make_textures_shadow.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "tex")
f = lambda s: kit.font("ariblk.ttf", s)
im = Image.new("RGB", (1600, 700), (38, 74, 56)); d = ImageDraw.Draw(im)
d.text((800, 230), "I LOVE", font=f(190), fill=(240, 240, 232), anchor="mm")
d.text((800, 470), "MONDAYS", font=f(230), fill=(255, 230, 90), anchor="mm")
for x in (190, 1410):
    d.ellipse([x - 70, 160, x, 230], fill=(255, 130, 150)); d.ellipse([x, 160, x + 70, 230], fill=(255, 130, 150))
    d.polygon([(x - 66, 212), (x + 66, 212), (x, 300)], fill=(255, 130, 150))
im.save(os.path.join(OUT, "chalk_monday.png"))
def sign(name, txt, bg, fg, size):
    im = Image.new("RGB", (1400, 400), bg); d = ImageDraw.Draw(im)
    d.rectangle([14, 14, 1386, 386], outline=fg, width=20)
    d.text((700, 200), txt, font=f(size), fill=fg, anchor="mm")
    im.save(os.path.join(OUT, name + ".png"))
sign("toy_sign", "TOY STORE", (220, 60, 150), (255, 255, 255), 190)
sign("ice_sign", "FREE ICE CREAM", (255, 240, 245), (230, 60, 110), 145)
print("ok")
