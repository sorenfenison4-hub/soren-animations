"""Textures for yawn_sleep. python tools/make_textures_yawn.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "tex")
f = lambda n, s: kit.font(n, s)

def banner_speech():
    im = Image.new("RGB", (2000, 500), (40, 70, 170)); d = ImageDraw.Draw(im)
    for i in range(0, 2000, 80):
        d.polygon([(i, 0), (i + 40, 0), (i + 20, 40)], fill=(240, 200, 40))
    d.text((1000, 275), "MAYOR'S BIG SPEECH", font=f("ariblk.ttf", 165), fill=(255, 255, 255), anchor="mm",
           stroke_width=10, stroke_fill=(20, 30, 80))
    im.save(os.path.join(OUT, "banner_speech.png"))

def bank_sign():
    im = Image.new("RGB", (1400, 400), (245, 240, 225)); d = ImageDraw.Draw(im)
    d.rectangle([12, 12, 1388, 388], outline=(40, 90, 50), width=22)
    d.text((700, 205), "$ BANK $", font=f("ariblk.ttf", 230), fill=(40, 110, 60), anchor="mm")
    im.save(os.path.join(OUT, "bank_sign.png"))

def no_golf():
    im = Image.new("RGB", (900, 600), (255, 255, 255)); d = ImageDraw.Draw(im)
    d.rectangle([10, 10, 890, 590], outline=(200, 30, 30), width=26)
    d.text((450, 220), "NO GOLF", font=f("ariblk.ttf", 170), fill=(200, 30, 30), anchor="mm")
    d.text((450, 440), "GRANDMA!", font=f("ariblk.ttf", 120), fill=(20, 20, 20), anchor="mm")
    im.save(os.path.join(OUT, "no_golf.png"))

def tv_golf():
    im = Image.new("RGB", (1280, 720), (130, 190, 240)); d = ImageDraw.Draw(im)
    d.rectangle([0, 380, 1280, 720], fill=(90, 180, 80))
    d.ellipse([700, 470, 760, 500], fill=(30, 30, 30)); d.line([730, 485, 730, 250], fill=(240, 240, 240), width=10)
    d.polygon([(735, 250), (850, 280), (735, 310)], fill=(230, 50, 50))
    d.ellipse([400, 520, 430, 550], fill=(255, 255, 255))
    d.text((640, 90), "GOLF: 9 HOURS LIVE", font=f("ariblk.ttf", 70), fill=(255, 255, 255), anchor="mm", stroke_width=5, stroke_fill=(0, 0, 0))
    im.save(os.path.join(OUT, "tv_golf.png"))

def clock_400():
    im = Image.new("RGB", (900, 400), (12, 12, 14)); d = ImageDraw.Draw(im)
    d.text((450, 200), "4:00 AM", font=f("ariblk.ttf", 190), fill=(255, 50, 40), anchor="mm")
    im.save(os.path.join(OUT, "clock_400.png"))

def game_screen():
    im = Image.new("RGB", (1280, 720), (30, 20, 70)); d = ImageDraw.Draw(im)
    for i in range(14):
        d.rectangle([i * 100, 520 - (i % 4) * 60, i * 100 + 90, 720], fill=(80, 200, 120))
    d.ellipse([560, 300, 680, 420], fill=(255, 200, 40))
    d.text((640, 110), "LEVEL 99", font=f("ariblk.ttf", 110), fill=(255, 255, 255), anchor="mm", stroke_width=6, stroke_fill=(0, 0, 0))
    im.save(os.path.join(OUT, "game_screen.png"))

def dollar():
    im = Image.new("RGBA", (400, 400), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((200, 210), "$", font=f("ariblk.ttf", 330), fill=(30, 120, 50, 255), anchor="mm")
    im.save(os.path.join(OUT, "dollar.png"))

for fn in (banner_speech, bank_sign, no_golf, tv_golf, clock_400, game_screen, dollar):
    fn()
print("ok")
