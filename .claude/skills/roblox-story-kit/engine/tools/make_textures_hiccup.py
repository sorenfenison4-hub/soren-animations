"""Textures for hiccup_shrink. python tools/make_textures_hiccup.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "tex")
f = lambda s: kit.font("ariblk.ttf", s)

def picture_day():
    im = Image.new("RGB", (2000, 500), (230, 70, 120)); d = ImageDraw.Draw(im)
    for i in range(0, 2000, 80):
        d.polygon([(i, 0), (i + 40, 0), (i + 20, 40)], fill=(255, 220, 60))
    d.text((1000, 275), "PICTURE DAY!", font=f(200), fill=(255, 255, 255), anchor="mm", stroke_width=12, stroke_fill=(90, 20, 60))
    im.save(os.path.join(OUT, "picture_day.png"))

def backdrop():
    im = Image.new("RGB", (1200, 1200), (70, 110, 190)); d = ImageDraw.Draw(im)
    for r in range(900, 0, -30):
        c = int(70 + (900 - r) * 0.09)
        d.ellipse([600 - r, 600 - r, 600 + r, 600 + r], fill=(c, c + 40, min(255, c + 130)))
    im.save(os.path.join(OUT, "backdrop.png"))

def no_soda():
    im = Image.new("RGB", (900, 700), (255, 255, 255)); d = ImageDraw.Draw(im)
    d.rectangle([10, 10, 890, 690], outline=(200, 30, 30), width=26)
    d.ellipse([280, 70, 620, 410], outline=(200, 30, 30), width=34)
    d.rounded_rectangle([395, 130, 505, 350], 20, fill=(40, 160, 230))
    d.line([330, 360, 570, 120], fill=(200, 30, 30), width=34)
    d.text((450, 560), "NO SODA", font=f(150), fill=(200, 30, 30), anchor="mm")
    im.save(os.path.join(OUT, "no_soda.png"))

def soda_label():
    im = Image.new("RGB", (1024, 512), (40, 150, 225)); d = ImageDraw.Draw(im)
    for x in range(0, 1024, 90):
        d.ellipse([x, 380, x + 40, 420], fill=(230, 245, 255))
        d.ellipse([x + 45, 300, x + 65, 320], fill=(230, 245, 255))
    for k in (0, 512):
        d.text((256 + k, 210), "FIZZ", font=f(170), fill=(255, 255, 255), anchor="mm", stroke_width=10, stroke_fill=(20, 60, 140))
    im.save(os.path.join(OUT, "soda_label.png"))

def photo_final():
    im = Image.new("RGB", (800, 1000), (250, 250, 250)); d = ImageDraw.Draw(im)
    d.rectangle([40, 40, 760, 820], fill=(70, 110, 190))
    d.text((400, 900), "PICTURE DAY", font=f(80), fill=(40, 40, 40), anchor="mm")
    im.save(os.path.join(OUT, "photo_frame.png"))

def hic():
    im = Image.new("RGBA", (600, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((300, 150), "HIC!", font=f(200), fill=(255, 235, 60, 255), anchor="mm", stroke_width=14, stroke_fill=(20, 20, 20, 255))
    im.save(os.path.join(OUT, "hic.png"))

def lunch_rules():
    im = Image.new("RGB", (1300, 520), (40, 70, 55)); d = ImageDraw.Draw(im)
    d.text((650, 130), "LUNCH RULES", font=f(110), fill=(245, 245, 235), anchor="mm")
    d.text((650, 290), "1 CRUMB", font=f(130), fill=(255, 230, 90), anchor="mm")
    d.text((650, 430), "AT A TIME", font=f(100), fill=(245, 245, 235), anchor="mm")
    im.save(os.path.join(OUT, "lunch_rules.png"))

def wedding():
    im = Image.new("RGB", (800, 1000), (245, 235, 210)); d = ImageDraw.Draw(im)
    d.rectangle([20, 20, 780, 980], outline=(190, 150, 60), width=30)
    d.rectangle([80, 80, 720, 800], fill=(200, 220, 240))
    d.rectangle([300, 300, 500, 760], fill=(60, 60, 70)); d.ellipse([320, 160, 480, 320], fill=(240, 220, 190))
    d.text((400, 890), "1962", font=f(110), fill=(120, 90, 40), anchor="mm")
    im.save(os.path.join(OUT, "wedding.png"))

for fn in (picture_day, backdrop, no_soda, soda_label, photo_final, hic, lunch_rules, wedding):
    fn()
print("ok")
