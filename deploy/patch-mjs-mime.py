"""修正 .mjs MIME：撤掉 server 级 types 块，改为正则 location 局部覆盖。

背景：nginx 的 `types { ... }` 一旦出现在某上下文，会替换该层从上层继承的
整张类型表，而不是增量追加。此前在 server 块加了只含 mjs 的 types 块，结果
让整站所有静态文件都退化成 application/octet-stream。正确做法是用一个
regex location，清空局部类型表并把 default_type 指向 application/javascript。
"""
import io
import sys

CONF = '/www/server/panel/vhost/nginx/wenheblue.cn.conf'
BAD = (
    '    # ES module：.mjs 必须返回 JS 类型，否则浏览器按 strict MIME 拒绝加载\n'
    '    types { application/javascript mjs; }\n'
)
ANCHOR = '    location / {\n        try_files $uri $uri/ /index.html;'
BLOCK = (
    '    # .mjs 必须显式声明 JS 类型：nginx 1.20 的 mime.types 不含 mjs，\n'
    '    # 且 types 块会替换同层继承的类型表，故只能在 location 内局部覆盖。\n'
    '    location ~ \\.mjs$ {\n'
    '        types { }\n'
    '        default_type application/javascript;\n'
    '        add_header Cache-Control "no-cache";\n'
    '    }\n\n'
)

s = io.open(CONF, encoding='utf-8').read()

if BAD in s:
    s = s.replace(BAD, '', 1)
    print('removed server-level types block')
else:
    print('server-level types block not found (already clean)')

if 'location ~ \\.mjs$' in s:
    print('mjs location already present')
else:
    if ANCHOR not in s:
        print('anchor not found, abort')
        sys.exit(1)
    s = s.replace(ANCHOR, BLOCK + ANCHOR, 1)
    print('added mjs location')

io.open(CONF, 'w', encoding='utf-8').write(s)
print('done')
