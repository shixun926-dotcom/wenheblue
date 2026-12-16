# -*- coding: utf-8 -*-
"""生成标准化透明徽章图标：裁到内容边界，等比缩放居中到 512x512 透明画布。"""
import os
from PIL import Image

SRC = r'D:\ProgramData\myweb\badges-final'
OUT = r'D:\ProgramData\myweb\frontend\public\assets\badges\icons'
os.makedirs(OUT, exist_ok=True)

SIZE = 512
PAD_RATIO = 0.06          # 内容四周留白比例
TARGET_RATIO = 0.86       # 内容最长边占画布比例

for i in range(1, 46):
    im = Image.open(os.path.join(SRC, f'badge_{i:02d}.png')).convert('RGBA')
    bbox = im.getbbox()
    if not bbox:
        print(f'badge_{i:02d}: EMPTY, skip')
        continue
    content = im.crop(bbox)
    # 等比缩放，让最长边占画布 TARGET_RATIO
    scale = (SIZE * TARGET_RATIO) / max(content.width, content.height)
    nw = max(1, round(content.width * scale))
    nh = max(1, round(content.height * scale))
    content = content.resize((nw, nh), Image.LANCZOS)

    canvas = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    x = (SIZE - nw) // 2
    y = (SIZE - nh) // 2
    canvas.alpha_composite(content, (x, y))
    canvas.save(os.path.join(OUT, f'badge_{i:02d}.png'))
print('generated', len([f for f in os.listdir(OUT) if f.endswith('.png')]), 'icons')
