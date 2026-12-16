# -*- coding: utf-8 -*-
"""Render badge name + unlock condition onto each badge card (crisp programmatic text)."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

BASE = r'D:\ProgramData\myweb'
SRC = os.path.join(BASE, 'badges-final')
OUT = os.path.join(BASE, 'badges-text')
MANIFEST = os.path.join(SRC, 'manifest.json')
os.makedirs(OUT, exist_ok=True)

FONT_NAME = r'C:\Windows\Fonts\simkai.ttf'      # 楷体 - 文艺手写感
FONT_COND  = r'C:\Windows\Fonts\simsun.ttc'      # 宋体 - 小字清晰
BG = (247, 241, 230, 255)      # 暖米色纸底
INK = (92, 70, 48, 255)        # 深棕 - 名称
INK_SUB = (146, 120, 92, 255)  # 浅棕 - 条件
ACCENT = (191, 148, 74, 255)   # 金棕 - 装饰线

CARD_W, CARD_H = 600, 700
BADGE_MAX = 470
IMG_TOP = 44


def fit_font(text, path, start, min_size, max_width, draw):
    size = start
    while size > min_size:
        f = ImageFont.truetype(path, size)
        if draw.textlength(text, font=f) <= max_width:
            return f
        size -= 2
    return ImageFont.truetype(path, min_size)


def build(item, out_path):
    badge = Image.open(os.path.join(SRC, item['file'])).convert('RGBA')
    bbox = badge.getbbox()
    if bbox:
        badge = badge.crop(bbox)
    # scale to fit badge area
    scale = min(BADGE_MAX / badge.width, BADGE_MAX / badge.height)
    nw, nh = int(badge.width * scale), int(badge.height * scale)
    badge = badge.resize((nw, nh), Image.LANCZOS)

    card = Image.new('RGBA', (CARD_W, CARD_H), BG)
    d = ImageDraw.Draw(card)

    # subtle inner border
    d.rounded_rectangle((16, 16, CARD_W-16, CARD_H-16), radius=18,
                        outline=(224, 208, 183, 255), width=2)

    # badge centered horizontally, top area
    bx = (CARD_W - nw) // 2
    by = IMG_TOP + (BADGE_MAX - nh) // 2
    card.alpha_composite(badge, (bx, by))

    text_top = IMG_TOP + BADGE_MAX + 8
    # divider
    d.line((90, text_top, CARD_W-90, text_top), fill=ACCENT, width=2)
    d.ellipse((CARD_W//2-4, text_top-4, CARD_W//2+4, text_top+4), fill=ACCENT)

    name = item['name']
    cond = item['condition']

    f_name = fit_font(name, FONT_NAME, 52, 34, CARD_W-70, d)
    y = text_top + 26
    d.text((CARD_W//2, y), name, font=f_name, fill=INK, anchor='ma')

    f_cond = fit_font(cond, FONT_COND, 30, 18, CARD_W-90, d)
    y2 = y + 62
    d.text((CARD_W//2, y2), cond, font=f_cond, fill=INK_SUB, anchor='ma')

    card.convert('RGB').save(out_path, quality=95)


if __name__ == '__main__':
    with open(MANIFEST, encoding='utf-8') as fp:
        data = json.load(fp)
    items = data['badges']
    only = None
    if len(sys.argv) > 1:
        only = [int(x) for x in sys.argv[1:]]
    for it in items:
        if only and it['id'] not in only:
            continue
        out = os.path.join(OUT, f"badge_{it['id']:02d}.png")
        build(it, out)
        print('built', os.path.basename(out))
