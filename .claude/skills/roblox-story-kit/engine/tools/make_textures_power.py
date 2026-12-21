"""Textures for power_uni (Power University banner, Powers 101 chalkboard, Tickle Boy chalkboard, cafeteria sign). python tools/make_textures_power.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "tex")
f = lambda n, s: kit.font(n, s)
# school banner
im = Image.new("RGB", (2000, 500), (40, 60, 170)); d = ImageDraw.Draw(im)
d.rectangle([16, 16, 1984, 484], outline=(255, 210, 60), width=26)
for x in (150, 1850):
    d.polygon([(x, 120), (x + 40, 220), (x + 140, 230), (x + 60, 290), (x + 90, 390), (x, 330), (x - 90, 390), (x - 60, 290), (x - 140, 230), (x - 40, 220)], fill=(255, 210, 60))
d.text((1000, 250), "POWER UNIVERSITY", font=f("ariblk.ttf", 165), fill=(255, 255, 255), anchor="mm", stroke_width=10, stroke_fill=(20, 20, 60))
im.save(os.path.join(OUT, "banner_poweru.png"))
def chalk(name, lines, sizes, doodle=None):
    im = Image.new("RGB", (1600, 700), (38, 74, 56)); d = ImageDraw.Draw(im)
    y = 150
    for ln, s in zip(lines, sizes):
        d.text((800, y), ln, font=f("ariblk.ttf", s), fill=(240, 240, 232), anchor="mm")
        y += s + 70
    if doodle:
        doodle(d)
    im.save(os.path.join(OUT, name))
def bolt(d):
    d.polygon([(1380, 420), (1300, 560), (1360, 560), (1320, 680), (1450, 520), (1385, 520), (1430, 420)], outline=(255, 230, 90), width=8)
def stick(d):
    d.ellipse([1290, 380, 1390, 480], outline=(240, 240, 232), width=8)
    d.line([1340, 480, 1340, 600], fill=(240, 240, 232), width=8)
    for a, b in ((1260, 520), (1420, 520)):
        d.line([1340, 510, a, b - 40], fill=(240, 240, 232), width=8)
    for k in range(3):
        d.arc([1200 + k * 30, 330 - k * 25, 1280 + k * 30, 410 - k * 25], 200, 340, fill=(255, 230, 90), width=6)
chalk("chalk_powers.png", ["POWERS 101", "FIND YOUR POWER!"], [190, 110], bolt)
chalk("chalk_tickle.png", ["TICKLE BOY", "HA HA HA"], [200, 120], stick)
im = Image.new("RGB", (1400, 400), (200, 60, 50)); d = ImageDraw.Draw(im)
d.rectangle([14, 14, 1386, 386], outline=(255, 240, 210), width=20)
d.text((700, 200), "CAFETERIA", font=f("ariblk.ttf", 200), fill=(255, 240, 210), anchor="mm", stroke_width=6, stroke_fill=(90, 20, 20))
im.save(os.path.join(OUT, "cafe_lunch.png"))
print("ok")
im = Image.new("RGB", (1600, 240), (40, 60, 170)); d = ImageDraw.Draw(im)
d.rectangle([8, 8, 1592, 232], outline=(255, 210, 60), width=12)
d.text((800, 120), "POWER UNIVERSITY", font=f("ariblk.ttf", 150), fill=(255, 255, 255), anchor="mm")
im.save(os.path.join(OUT, "school_sign_pu.png"))
