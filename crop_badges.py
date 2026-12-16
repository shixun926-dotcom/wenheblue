# -*- coding: utf-8 -*-
"""Crop each badge icon from the reference sheet and build a contact sheet for review."""
from PIL import Image, ImageDraw

REF = r'C:\Users\Administrator\.workbuddy\clipboard-images\clipboard-2026-12-10T20-04-25-337Z-d6a505aa.jpg'
OUT = r'D:\ProgramData\myweb\refs'
import os
os.makedirs(OUT, exist_ok=True)

im = Image.open(REF).convert('RGB')

# row specs: (row_id, y_top, y_bottom, [x centers])
rows = [
    (1, 118, 215, [350, 555, 760, 965, 1170, 1375]),                    # 6
    (2, 288, 385, [350, 505, 660, 815, 970, 1125, 1280, 1435]),        # 8
    (3, 438, 535, [370, 580, 790, 1000, 1210, 1420]),                  # 6
    (4, 588, 685, [350, 505, 660, 815, 970, 1125, 1280, 1435]),        # 8
    (5, 738, 835, [380, 555, 730, 905, 1080, 1255, 1430]),             # 7
    (6, 888, 985, [350, 470, 590, 710, 830, 950, 1070, 1190, 1310, 1430]),  # 10
]

HALF_W = 96
crops = []
for rid, y0, y1, xs in rows:
    for i, cx in enumerate(xs, 1):
        idx = sum(len(r[3]) for r in rows[:rid-1]) + i
        left, right = max(0, cx - HALF_W), min(im.width, cx + HALF_W)
        crop = im.crop((left, y0, right, y1))
        path = os.path.join(OUT, f'ref_{idx:02d}.png')
        crop.save(path)
        crops.append((idx, crop))

# contact sheet: 6 columns, each cell 200x130
cols, cw, ch = 6, 200, 130
sheet_rows = (len(crops) + cols - 1) // cols
sheet = Image.new('RGB', (cols * cw, sheet_rows * ch), 'white')
d = ImageDraw.Draw(sheet)
for n, (idx, crop) in enumerate(crops):
    r, c = divmod(n, cols)
    thumb = crop.copy()
    thumb.thumbnail((cw - 8, ch - 24))
    x = c * cw + (cw - thumb.width) // 2
    y = r * ch + 2
    sheet.paste(thumb, (x, y))
    d.text((c * cw + 4, r * ch + ch - 20), f'#{idx:02d}', fill=(200, 0, 0))
sheet.save(r'D:\ProgramData\myweb\refs_contact.png')
print(f'cropped {len(crops)} badges')
