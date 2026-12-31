"""Start / middle / end of each shot side by side (preview run with RS_AT=0.1,0.9): python tools/triptych.py <slug> <ids a-b> <out name>"""
import glob, os, sys
from PIL import Image, ImageDraw
d = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "videos", sys.argv[1]); a, b = map(int, sys.argv[2].split("-")); W, H = 190, 338; T = []
for i in range(a, b + 1):
    f = sorted(glob.glob(f"{d}/preview/at_{i:02d}_*.png")); f = f[:1] + [f"{d}/preview/shot_{i:02d}.png"] + f[1:]; im = Image.new("RGB", (W * len(f) + 8, H + 16)); ImageDraw.Draw(im).text((4, 2), str(i), fill=(255, 220, 60))
    for k, x in enumerate(f):
        im.paste(Image.open(x).convert("RGB").resize((W, H)), (k * W, 16))
    T.append(im)
c = 4; w, h = max(t.width for t in T), H + 16; S = Image.new("RGB", (w * c, h * -(-len(T) // c)))
for k, t in enumerate(T):
    S.paste(t, (k % c * w, k // c * h))
S.save(f"{d}/{sys.argv[3]}.jpg", quality=88)
