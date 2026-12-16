# -*- coding: utf-8 -*-
"""Fix badge 13: remove dark-blue starry square, keep golden armillary + laurel."""
from PIL import Image, ImageFilter
import os

SRC = r'D:\ProgramData\myweb\generated-badges\Badge13__Recreate_ONLY_the_bad_2026-12-10T20-58-55.png'
OUT = r'D:\ProgramData\myweb\badges-final\badge_13.png'

im = Image.open(SRC).convert('RGB')
w, h = im.size
px = im.load()

# Build alpha: keep pixels that are warm (gold/cream/green laurel) or bright star specks
# inside the central badge; drop dark-blue background.
out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
op = out.load()

for y in range(h):
    for x in range(w):
        r, g, b = px[x, y]
        mx = max(r, g, b)
        # golden/cream/warm tones: r & g elevated, blue not dominant
        warm = (r + g) > (b * 2 + 20) and mx > 110
        # green laurel leaves
        green = g > r and g > b and g > 70
        if warm or green:
            op[x, y] = (r, g, b, 255)

# smooth alpha edges slightly
r_, g_, b_, a_ = out.split()
a_ = a_.filter(ImageFilter.GaussianBlur(0.6))
out = Image.merge('RGBA', (r_, g_, b_, a_))

# crop to content bbox with padding
bbox = out.getbbox()
if bbox:
    pad = 24
    bbox = (max(0, bbox[0]-pad), max(0, bbox[1]-pad),
            min(w, bbox[2]+pad), min(h, bbox[3]+pad))
    out = out.crop(bbox)
    # paste centered back on 1024 canvas
    canvas = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    canvas.alpha_composite(out, ((w-out.width)//2, (h-out.height)//2))
    out = canvas

out.save(OUT)
print('saved', OUT, 'bbox', bbox)
