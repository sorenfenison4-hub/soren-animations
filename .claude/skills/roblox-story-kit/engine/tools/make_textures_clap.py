"""Textures for clap (mosquito ban sign, FREE MITTENS banner). python tools/make_textures_clap.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "tex"); f = lambda s: kit.font("ariblk.ttf", s)
im = Image.new("RGB", (900, 1100), (255, 255, 255)); d = ImageDraw.Draw(im); K = (25, 25, 32); R_ = (216, 34, 34); d.rectangle([12, 12, 888, 1088], outline=R_, width=26)
for a, b in (((450, 470), (190, 250)), ((450, 470), (710, 250)), ((450, 500), (180, 470)), ((450, 500), (720, 470)), ((450, 540), (220, 690)), ((450, 540), (680, 690))):
    d.line([a, b], fill=K, width=16)
d.ellipse([400, 440, 500, 720], fill=K); d.ellipse([385, 300, 515, 440], fill=K); d.ellipse([400, 335, 445, 385], fill=(255, 255, 255)); d.ellipse([455, 335, 500, 385], fill=(255, 255, 255)); d.polygon([(440, 300), (460, 300), (450, 150)], fill=K)
d.ellipse([470, 420, 700, 540], outline=K, width=10); d.ellipse([200, 420, 430, 540], outline=K, width=10); d.ellipse([110, 110, 790, 790], outline=R_, width=62); d.line([215, 215, 685, 685], fill=R_, width=62)
d.text((450, 945), "ILLEGAL", font=f(165), fill=R_, anchor="mm"); im.save(os.path.join(OUT, "no_mosquito.png"))
im = Image.new("RGB", (1400, 400), (255, 214, 60)); d = ImageDraw.Draw(im); d.rectangle([10, 10, 1390, 390], outline=(200, 40, 120), width=20); d.text((700, 200), "FREE MITTENS", font=f(158), fill=(200, 40, 120), anchor="mm"); im.save(os.path.join(OUT, "free_mittens.png"))
im = Image.new("RGB", (800, 300), (40, 44, 54)); d = ImageDraw.Draw(im); d.text((400, 150), "JAIL", font=f(220), fill=(255, 255, 255), anchor="mm"); im.save(os.path.join(OUT, "jail_sign.png"))
