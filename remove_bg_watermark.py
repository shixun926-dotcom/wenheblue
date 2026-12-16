# -*- coding: utf-8 -*-
"""Convert ImageGen checkerboard/watermarked badge images to true transparent PNG.

Strategy: multi-source flood fill from the image borders. A pixel is considered
"removable background" when it is bright and near-neutral (checkerboard white or
light gray) OR the faint semi-transparent watermark. The badge body is enclosed
by a dark gold outline, so the fill cannot leak into it.
"""
import sys
from collections import deque
from PIL import Image


def is_removable(r, g, b):
    mx, mn = max(r, g, b), min(r, g, b)
    spread = mx - mn
    # checkerboard white cells
    if r >= 243 and g >= 243 and b >= 243 and spread <= 8:
        return True
    # checkerboard gray cells (~222) - neutral, no strong hue
    if 205 <= r <= 236 and 203 <= g <= 236 and 200 <= b <= 236 and spread <= 12:
        return True
    # faint watermark blends: light and low saturation
    if r >= 232 and g >= 232 and b >= 232 and spread <= 14:
        return True
    return False


def process(src, dst):
    im = Image.open(src).convert('RGB')
    w, h = im.size
    px = im.load()
    visited = bytearray(w * h)
    q = deque()

    # seed all border pixels that look like background
    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if not visited[idx] and is_removable(*px[x, y]):
                visited[idx] = 1
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx] and is_removable(*px[x, y]):
                visited[idx] = 1
                q.append((x, y))

    while q:
        x, y = q.popleft()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h:
                ni = ny * w + nx
                if not visited[ni] and is_removable(*px[nx, ny]):
                    visited[ni] = 1
                    q.append((nx, ny))

    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    op = out.load()
    kept = 0
    for y in range(h):
        row = y * w
        for x in range(w):
            if not visited[row + x]:
                r, g, b = px[x, y]
                op[x, y] = (r, g, b, 255)
                kept += 1
    out.save(dst)
    total = w * h
    print(f'{src} -> {dst} | kept {kept}/{total} ({kept * 100 / total:.1f}%)')


if __name__ == '__main__':
    process(sys.argv[1], sys.argv[2])
