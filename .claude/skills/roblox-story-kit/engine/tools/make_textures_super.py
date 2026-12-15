"""Textures for superpower. python tools/make_textures_super.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "tex")
f = lambda n, s: kit.font(n, s)

def banner_bday():
    im = Image.new("RGB", (2000, 500), (230, 70, 140)); d = ImageDraw.Draw(im)
    cols = [(255, 214, 60), (90, 200, 255), (120, 230, 120), (255, 255, 255)]
    for i in range(0, 2000, 80):
        d.polygon([(i, 0), (i + 40, 0), (i + 20, 50)], fill=cols[(i // 80) % 4])
    d.text((1000, 285), "HAPPY 12TH BIRTHDAY!", font=f("ariblk.ttf", 150), fill=(255, 255, 255), anchor="mm",
           stroke_width=10, stroke_fill=(110, 20, 70))
    im.save(os.path.join(OUT, "banner_bday.png"))

def bingo_sign():
    im = Image.new("RGB", (1000, 760), (255, 255, 255)); d = ImageDraw.Draw(im)
    d.rectangle([12, 12, 988, 748], outline=(200, 30, 30), width=28)
    d.text((500, 170), "BINGO", font=f("ariblk.ttf", 200), fill=(40, 80, 200), anchor="mm")
    d.text((500, 400), "NO LASER", font=f("ariblk.ttf", 130), fill=(200, 30, 30), anchor="mm")
    d.text((500, 560), "EYES", font=f("ariblk.ttf", 130), fill=(200, 30, 30), anchor="mm")
    d.text((500, 690), "(GRANDMA)", font=f("ariblk.ttf", 70), fill=(20, 20, 20), anchor="mm")
    im.save(os.path.join(OUT, "bingo_sign.png"))

def grocery_sign():
    im = Image.new("RGB", (1400, 400), (40, 150, 70)); d = ImageDraw.Draw(im)
    d.rectangle([12, 12, 1388, 388], outline=(255, 255, 255), width=18)
    d.text((700, 205), "GROCERY", font=f("ariblk.ttf", 220), fill=(255, 255, 255), anchor="mm")
    im.save(os.path.join(OUT, "grocery_sign.png"))

def phone_order():
    im = Image.new("RGB", (400, 720), (245, 245, 250)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 400, 110], fill=(255, 150, 40))
    d.text((200, 58), "SHOP", font=f("ariblk.ttf", 70), fill=(255, 255, 255), anchor="mm")
    d.rectangle([60, 170, 340, 420], fill=(200, 160, 110)); d.rectangle([60, 270, 340, 300], fill=(150, 110, 70))
    d.rounded_rectangle([40, 520, 360, 640], 30, fill=(40, 180, 80))
    d.text((200, 582), "ORDER", font=f("ariblk.ttf", 72), fill=(255, 255, 255), anchor="mm")
    im.save(os.path.join(OUT, "phone_order.png"))

def bingo_card():
    im = Image.new("RGB", (500, 600), (255, 255, 240)); d = ImageDraw.Draw(im)
    for k, ch in enumerate("BINGO"):
        d.rectangle([k * 100, 0, k * 100 + 100, 100], fill=(40, 80, 200))
        d.text((k * 100 + 50, 52), ch, font=f("ariblk.ttf", 70), fill=(255, 255, 255), anchor="mm")
    import random
    r = random.Random(3)
    for i in range(5):
        for j in range(5):
            d.rectangle([i * 100, 100 + j * 100, i * 100 + 100, 200 + j * 100], outline=(40, 40, 40), width=4)
            d.text((i * 100 + 50, 150 + j * 100), str(r.randint(1, 75)), font=f("ariblk.ttf", 48), fill=(20, 20, 20), anchor="mm")
    im.save(os.path.join(OUT, "bingo_card.png"))

for fn in (banner_bday, bingo_sign, grocery_sign, phone_order, bingo_card):
    fn()
print("ok")
