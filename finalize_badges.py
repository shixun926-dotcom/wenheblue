# -*- coding: utf-8 -*-
"""Batch-finalize all 45 badges: strip checkerboard + watermark -> true alpha PNG."""
import os, re, glob
from collections import deque
from PIL import Image, ImageDraw

SRC = r'D:\ProgramData\myweb\generated-badges'
ONE = r'D:\ProgramData\myweb\badge_01_clean.png'
OUT = r'D:\ProgramData\myweb\badges-final'
os.makedirs(OUT, exist_ok=True)


def is_removable(r, g, b):
    mx, mn = max(r, g, b), min(r, g, b)
    spread = mx - mn
    if r >= 243 and g >= 243 and b >= 243 and spread <= 8:
        return True
    if 205 <= r <= 236 and 203 <= g <= 236 and 200 <= b <= 236 and spread <= 12:
        return True
    if r >= 232 and g >= 232 and b >= 232 and spread <= 14:
        return True
    return False


def process(src, dst):
    im = Image.open(src).convert('RGB')
    w, h = im.size
    px = im.load()
    visited = bytearray(w * h)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            i = y * w + x
            if not visited[i] and is_removable(*px[x, y]):
                visited[i] = 1; q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            i = y * w + x
            if not visited[i] and is_removable(*px[x, y]):
                visited[i] = 1; q.append((x, y))
    while q:
        x, y = q.popleft()
        for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if 0 <= nx < w and 0 <= ny < h:
                ni = ny * w + nx
                if not visited[ni] and is_removable(*px[nx, ny]):
                    visited[ni] = 1; q.append((nx, ny))
    out = Image.new('RGBA', (w, h), (0,0,0,0))
    op = out.load()
    kept = 0
    for y in range(h):
        row = y * w
        for x in range(w):
            if not visited[row + x]:
                op[x, y] = (*px[x, y], 255); kept += 1
    out.save(dst)
    return kept


# map index -> source file
sources = {}
sources[1] = ONE
for p in glob.glob(os.path.join(SRC, '*.png')):
    m = re.search(r'Badge(\d+)', os.path.basename(p))
    if m:
        sources[int(m.group(1))] = p

for idx in range(1, 46):
    if idx not in sources:
        print(f'!! MISSING badge {idx}')
        continue
    dst = os.path.join(OUT, f'badge_{idx:02d}.png')
    if idx == 1:
        # already processed; just copy
        Image.open(sources[idx]).save(dst)
        print(f'badge_{idx:02d}: copied pre-cleaned')
    else:
        kept = process(sources[idx], dst)
        print(f'badge_{idx:02d}: kept {kept*100/1024/1024:.1f}%')

# contact sheet on a light background for review
finals = sorted(glob.glob(os.path.join(OUT, 'badge_*.png')))
cols, cw, ch = 9, 150, 150
rows = (len(finals) + cols - 1) // cols
sheet = Image.new('RGB', (cols*cw, rows*ch), (245, 240, 232))
d = ImageDraw.Draw(sheet)
for n, p in enumerate(finals):
    im = Image.open(p).convert('RGBA')
    im.thumbnail((cw-14, ch-26))
    r, c = divmod(n, cols)
    cell = Image.new('RGBA', (cw, ch), (245,240,232,255))
    cell.alpha_composite(im, ((cw-im.width)//2, 4))
    sheet.paste(cell.convert('RGB'), (c*cw, r*ch))
    d.text((c*cw+4, r*ch+ch-18), os.path.basename(p)[6:8], fill=(180,40,40))
sheet.save(r'D:\ProgramData\myweb\badges-final-contact.png')
print(f'\nFinalized {len(finals)} badges -> {OUT}')
