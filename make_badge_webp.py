# -*- coding: utf-8 -*-
"""将 512 透明 PNG 图标转为 256x256 WebP（UI 最大显示约 188px，256 足够 2x）。"""
import os
from PIL import Image

SRC = r'D:\ProgramData\myweb\frontend\public\assets\badges\icons'
OUT = r'D:\ProgramData\myweb\frontend\public\assets\badges\icons'

total_before = total_after = 0
for i in range(1, 46):
    src = os.path.join(SRC, f'badge_{i:02d}.png')
    if not os.path.exists(src):
        continue
    im = Image.open(src).convert('RGBA').resize((256, 256), Image.LANCZOS)
    dst = os.path.join(OUT, f'badge_{i:02d}.webp')
    im.save(dst, 'WEBP', quality=82, method=6)
    total_before += os.path.getsize(src)
    total_after += os.path.getsize(dst)

print(f'PNG total: {total_before/1024:.0f} KB -> WebP total: {total_after/1024:.0f} KB '
      f'({(1 - total_after/total_before)*100:.1f}% smaller)')
