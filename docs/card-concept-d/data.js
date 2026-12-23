/* 自动生成：node docs/card-concept-d/src/build.mjs */
window.W4_DATA = {
 "meta": {
  "wave": 4,
  "title": "失序图书馆",
  "round": "全量素材",
  "since": "2026-12-19",
  "prefix": "../../frontend/src/assets/wave4/",
  "counts": {
   "regions": 7,
   "backgrounds": 28,
   "units": 21,
   "actorSvg": 210,
   "cards": 50,
   "cardArtSvg": 100,
   "cardExtraSvg": 10,
   "relics": 15,
   "relicSvg": 60,
   "totalSvg": 408
  },
  "notes": [
   "只新增素材：未修改任何既有组件、样式、资源与策划文档；运行时接线由接入方完成。",
   "卡牌数值为策划稿初值，接入前需平衡测试。",
   "角色 400×400 透明底五态；背景横 1600×900 / 竖 900×1600；卡画 360×242，卡面 400×584；遗物 128×128 与 32×32。"
  ],
  "files": {
   "regions": "region-{01..07}/{night|day}/bg-{land|port}.svg",
   "actors": "region-{01..07}/{night|day}/{unitId}-{idle|charge|attack|hit|death}.svg",
   "cardArt": "cards/{night|day}/{id}-{artKey}.svg",
   "cardExtra": "cards/{night|day}/{id}-{artKey}-extra.svg（111 / 121 / 131 / 141 / 151）",
   "relics": "relics/{night|day}/{id}-{128|32}.svg",
   "regionsJson": "regions.json",
   "unitsJson": "units.json",
   "cardsJson": "cards.json",
   "relicsJson": "relics.json",
   "legacy": [
    "region-02.json",
    "card-111.json"
   ],
   "cardCss": "frontend/src/styles/wave3Cards.css（复用，未改动）",
   "gallery": "docs/card-concept-d/index.html"
  }
 },
 "regions": [
  {
   "id": "01",
   "key": "region-01",
   "title": "括号峡谷",
   "subtitle": "BRACKET CANYON",
   "topic": "栈与配对",
   "number": "01",
   "school": "java",
   "night": "星夜版两岸是镜像的月牙形山崖，湖面倒映未闭合的光弧，雾里只露出下一对括号。",
   "day": "白昼版用橙色书签、铅笔括号和折起的页角记下这一页，雾中只露出下一对括号。",
   "palette": {
    "night": [
     "#102b55",
     "#0a1738",
     "#060b1d",
     "#ff8f6b",
     "#ffc2a8",
     "#ffd27a"
    ],
    "day": [
     "#fffaf0",
     "#f9e2d0",
     "#f4d3bb",
     "#d9553a",
     "#f0916f",
     "#d99b3e"
    ]
   },
   "backgrounds": [
    {
     "aspect": "land",
     "style": "night",
     "file": "region-01/night/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "land",
     "style": "day",
     "file": "region-01/day/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "port",
     "style": "night",
     "file": "region-01/night/bg-port.svg",
     "w": 900,
     "h": 1600
    },
    {
     "aspect": "port",
     "style": "day",
     "file": "region-01/day/bg-port.svg",
     "w": 900,
     "h": 1600
    }
   ],
   "units": [
    {
     "id": "hermit",
     "name": "千层寄居蟹",
     "role": "boss",
     "anchors": {
      "muzzle": [
       352,
       286
      ],
      "hit": [
       200,
       224
      ]
     }
    },
    {
     "id": "luoying",
     "name": "左括萤",
     "role": "minion",
     "anchors": {
      "muzzle": [
       252,
       268
      ],
      "hit": [
       202,
       250
      ]
     }
    },
    {
     "id": "youe",
     "name": "右括蛾",
     "role": "minion",
     "anchors": {
      "muzzle": [
       358,
       282
      ],
      "hit": [
       200,
       220
      ]
     }
    }
   ]
  },
  {
   "id": "02",
   "key": "region-02",
   "title": "回收温室",
   "subtitle": "REACHABILITY GREENHOUSE",
   "topic": "可达性与引用",
   "number": "02",
   "school": "spring",
   "night": "荧光根须从根星原点牵引六只悬浮花盆；右上两只失去连接的灰蓝花盆彼此相连也点不亮，枝梢枯萎。",
   "day": "压花标本页：图钉标签「根」压住红线，红线牵到六只纸杯花盆的图钉上；右上两只褪色花盆只与彼此相连，铅笔注「连不到根 → 枯萎」。",
   "palette": {
    "night": [
     "#0b2d28",
     "#061b1d",
     "#02100f",
     "#63e6b0",
     "#ffd27a",
     "#ff8f6b"
    ],
    "day": [
     "#fdf8ea",
     "#f6efdd",
     "#ebe2c8",
     "#4a9d6e",
     "#c2492f",
     "#d99b3e"
    ]
   },
   "backgrounds": [
    {
     "aspect": "land",
     "style": "night",
     "file": "region-02/night/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "land",
     "style": "day",
     "file": "region-02/day/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "port",
     "style": "night",
     "file": "region-02/night/bg-port.svg",
     "w": 900,
     "h": 1600
    },
    {
     "aspect": "port",
     "style": "day",
     "file": "region-02/day/bg-port.svg",
     "w": 900,
     "h": 1600
    }
   ],
   "units": [
    {
     "id": "gardener",
     "name": "根系园丁",
     "role": "boss",
     "anchors": {
      "muzzle": [
       377,
       272
      ],
      "hit": [
       200,
       250
      ]
     }
    },
    {
     "id": "ladybug",
     "name": "牵线瓢虫",
     "role": "minion",
     "anchors": {
      "muzzle": [
       352,
       224
      ],
      "hit": [
       200,
       252
      ]
     }
    },
    {
     "id": "orchid",
     "name": "弱引用兰",
     "role": "minion",
     "anchors": {
      "muzzle": [
       346,
       282
      ],
      "hit": [
       200,
       190
      ]
     }
    }
   ]
  },
  {
   "id": "03",
   "key": "region-03",
   "title": "红黑棋海",
   "subtitle": "RED-BLACK CHESS SEA",
   "topic": "平衡树",
   "number": "03",
   "school": "common",
   "night": "星夜版是浮在墨色海上的朱红与玄黑棋岛，潮汐沿树枝爬升，虚线先画出下一步旋转。",
   "day": "白昼版以棋谱纸、朱砂印和炭笔连线组成，虚线节点提示下一步的旋转，从左到右的键序保持不变。",
   "palette": {
    "night": [
     "#33224d",
     "#1b1433",
     "#0c0818",
     "#ffd27a",
     "#fff0c4",
     "#ffd27a"
    ],
    "day": [
     "#fffbf1",
     "#f8ecd2",
     "#f1e0bd",
     "#d99b3e",
     "#f6d488",
     "#d99b3e"
    ]
   },
   "backgrounds": [
    {
     "aspect": "land",
     "style": "night",
     "file": "region-03/night/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "land",
     "style": "day",
     "file": "region-03/day/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "port",
     "style": "night",
     "file": "region-03/night/bg-port.svg",
     "w": 900,
     "h": 1600
    },
    {
     "aspect": "port",
     "style": "day",
     "file": "region-03/day/bg-port.svg",
     "w": 900,
     "h": 1600
    }
   ],
   "units": [
    {
     "id": "queen",
     "name": "旋枝棋后",
     "role": "boss",
     "anchors": {
      "muzzle": [
       358,
       250
      ],
      "hit": [
       198,
       200
      ]
     }
    },
    {
     "id": "sparrow",
     "name": "赤卒雀",
     "role": "minion",
     "anchors": {
      "muzzle": [
       364,
       272
      ],
      "hit": [
       198,
       200
      ]
     }
    },
    {
     "id": "turtle",
     "name": "玄车龟",
     "role": "minion",
     "anchors": {
      "muzzle": [
       72,
       270
      ],
      "hit": [
       200,
       280
      ]
     }
    }
   ]
  },
  {
   "id": "04",
   "key": "region-04",
   "title": "版本盐湖",
   "subtitle": "VERSION SALT LAKE",
   "topic": "多版本读取",
   "number": "04",
   "school": "mysql",
   "night": "星夜版层层水面映出不同年代的城堡，旧版本用虚线、当前版本用实线，回放的数字从水面浮起。",
   "day": "白昼版用三张半透明描图纸叠出同一座钟楼，分别标上 v1、v2、v3，旧版本只用铅笔虚线。",
   "palette": {
    "night": [
     "#11345c",
     "#081b36",
     "#040d20",
     "#5cc8ff",
     "#c8f2ff",
     "#ffd27a"
    ],
    "day": [
     "#f8fcfc",
     "#e6f2f6",
     "#d5e7ee",
     "#3f8ea3",
     "#86c4d8",
     "#d99b3e"
    ]
   },
   "backgrounds": [
    {
     "aspect": "land",
     "style": "night",
     "file": "region-04/night/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "land",
     "style": "day",
     "file": "region-04/day/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "port",
     "style": "night",
     "file": "region-04/night/bg-port.svg",
     "w": 900,
     "h": 1600
    },
    {
     "aspect": "port",
     "style": "day",
     "file": "region-04/day/bg-port.svg",
     "w": 900,
     "h": 1600
    }
   ],
   "units": [
    {
     "id": "surveyor",
     "name": "昨日测绘师",
     "role": "boss",
     "anchors": {
      "muzzle": [
       358,
       228
      ],
      "hit": [
       198,
       206
      ]
     }
    },
    {
     "id": "cursorfish",
     "name": "游标鱼",
     "role": "minion",
     "anchors": {
      "muzzle": [
       326,
       240
      ],
      "hit": [
       192,
       214
      ]
     }
    },
    {
     "id": "heron",
     "name": "旧影鹭",
     "role": "minion",
     "anchors": {
      "muzzle": [
       240,
       246
      ],
      "hit": [
       198,
       200
      ]
     }
    }
   ]
  },
  {
   "id": "05",
   "key": "region-05",
   "title": "注解钟楼",
   "subtitle": "ANNOTATION BELFRY",
   "topic": "生命周期与回调",
   "number": "05",
   "school": "spring",
   "night": "星夜版是翡翠色悬钟与纵向升降梯，三枚注解气泡悬在钟侧，声纹一圈圈荡开。",
   "day": "白昼版用铜铃、便签和手绘流程箭头串成一张立体贺卡，三片注解便签贴满钟身。",
   "palette": {
    "night": [
     "#0d322c",
     "#061c19",
     "#040e10",
     "#5fe0a8",
     "#c6ffe3",
     "#ffd27a"
    ],
    "day": [
     "#fafcf4",
     "#e8f3e2",
     "#d8ecd4",
     "#4a9d6e",
     "#9fdcb6",
     "#d99b3e"
    ]
   },
   "backgrounds": [
    {
     "aspect": "land",
     "style": "night",
     "file": "region-05/night/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "land",
     "style": "day",
     "file": "region-05/day/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "port",
     "style": "night",
     "file": "region-05/night/bg-port.svg",
     "w": 900,
     "h": 1600
    },
    {
     "aspect": "port",
     "style": "day",
     "file": "region-05/day/bg-port.svg",
     "w": 900,
     "h": 1600
    }
   ],
   "units": [
    {
     "id": "bellkeeper",
     "name": "三时司钟人",
     "role": "boss",
     "anchors": {
      "muzzle": [
       326,
       252
      ],
      "hit": [
       196,
       190
      ]
     }
    },
    {
     "id": "postbell",
     "name": "后置铃",
     "role": "minion",
     "anchors": {
      "muzzle": [
       316,
       312
      ],
      "hit": [
       198,
       250
      ]
     }
    },
    {
     "id": "prebell",
     "name": "前置铃",
     "role": "minion",
     "anchors": {
      "muzzle": [
       296,
       220
      ],
      "hit": [
       196,
       234
      ]
     }
    }
   ]
  },
  {
   "id": "06",
   "key": "region-06",
   "title": "过期雪原",
   "subtitle": "EXPIRED SNOWFIELD",
   "topic": "TTL 与惰性清理",
   "number": "06",
   "school": "redis",
   "night": "星夜版是极光下的冰封邮局，时刻刻在冰面，信封随风飘散，过期与清除分得清清楚楚。",
   "day": "白昼版是浅紫信封、日期戳与渐淡的水彩雪花，褪色的信只剩灰蓝剪影。",
   "palette": {
    "night": [
     "#1e1652",
     "#100b2c",
     "#070415",
     "#c79bff",
     "#ead8ff",
     "#ffd27a"
    ],
    "day": [
     "#fbf8fe",
     "#eee6f8",
     "#e2d6f2",
     "#8b6fc4",
     "#c5afe9",
     "#d99b3e"
    ]
   },
   "backgrounds": [
    {
     "aspect": "land",
     "style": "night",
     "file": "region-06/night/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "land",
     "style": "day",
     "file": "region-06/day/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "port",
     "style": "night",
     "file": "region-06/night/bg-port.svg",
     "w": 900,
     "h": 1600
    },
    {
     "aspect": "port",
     "style": "day",
     "file": "region-06/day/bg-port.svg",
     "w": 900,
     "h": 1600
    }
   ],
   "units": [
    {
     "id": "postmaster",
     "name": "霜邮总长",
     "role": "boss",
     "anchors": {
      "muzzle": [
       364,
       268
      ],
      "hit": [
       198,
       204
      ]
     }
    },
    {
     "id": "lazyhare",
     "name": "惰删雪兔",
     "role": "minion",
     "anchors": {
      "muzzle": [
       332,
       282
      ],
      "hit": [
       198,
       214
      ]
     }
    },
    {
     "id": "renewmink",
     "name": "续期貂",
     "role": "minion",
     "anchors": {
      "muzzle": [
       358,
       276
      ],
      "hit": [
       196,
       208
      ]
     }
    }
   ]
  },
  {
   "id": "07",
   "key": "region-07",
   "title": "装订尽头",
   "subtitle": "BINDING END",
   "topic": "依赖与拓扑顺序",
   "number": "07",
   "school": "common",
   "night": "星夜版七道银色书脊汇入一座空心天球，纸页依次落位组成星图。",
   "day": "白昼版让前六区的纸材围成装订台，最后一页留白，盖的章是本局最常用的知识系别。",
   "palette": {
    "night": [
     "#33224d",
     "#1b1433",
     "#0c0818",
     "#ffd27a",
     "#fff0c4",
     "#ffd27a"
    ],
    "day": [
     "#fffbf1",
     "#f8ecd2",
     "#f1e0bd",
     "#d99b3e",
     "#f6d488",
     "#d99b3e"
    ]
   },
   "backgrounds": [
    {
     "aspect": "land",
     "style": "night",
     "file": "region-07/night/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "land",
     "style": "day",
     "file": "region-07/day/bg-land.svg",
     "w": 1600,
     "h": 900
    },
    {
     "aspect": "port",
     "style": "night",
     "file": "region-07/night/bg-port.svg",
     "w": 900,
     "h": 1600
    },
    {
     "aspect": "port",
     "style": "day",
     "file": "region-07/day/bg-port.svg",
     "w": 900,
     "h": 1600
    }
   ],
   "units": [
    {
     "id": "binder",
     "name": "空白装订师",
     "role": "boss",
     "anchors": {
      "muzzle": [
       358,
       284
      ],
      "hit": [
       198,
       196
      ]
     }
    },
    {
     "id": "citespider",
     "name": "引文蛛",
     "role": "minion",
     "anchors": {
      "muzzle": [
       352,
       190
      ],
      "hit": [
       198,
       244
      ]
     }
    },
    {
     "id": "pagekite",
     "name": "孤页鸢",
     "role": "minion",
     "anchors": {
      "muzzle": [
       358,
       274
      ],
      "hit": [
       198,
       212
      ]
     }
    }
   ]
  }
 ],
 "units": [
  {
   "id": "hermit",
   "region": "01",
   "name": "千层寄居蟹",
   "role": "boss",
   "title": "首领 · 01 括号峡谷",
   "element": "java",
   "school": "java",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "seed": 401,
   "anchors": {
    "muzzle": [
     352,
     286
    ],
    "hit": [
     200,
     224
    ]
   },
   "look": "背负大小三层括号壳的珊瑚色寄居蟹：每层壳以一对粗括号弧围成，层间露金钮；蟹身从壳底探出，双螯钳口、眼柄高举。",
   "mechanic": "每层壳需一次命中拆开，最新扣上的壳最先打开；连击牌比一次大伤害拆得更快，蓄力时背后虚线预告下一层形状。",
   "states": {
    "idle": "待机：三层括号壳逐层扣合，双螯垂在身前，星点浮动。",
    "charge": "蓄力：蟹身微抬，双螯张开，背后用金虚线画出下一层（第 4 层）壳的轮廓与数字。",
    "attack": "攻击：右螯前探挥出珊瑚弧光，钳口星芒落在右侧出手点。",
    "hit": "受击：外层层壳出现折线裂纹，蟹身后仰、双眼变叉，壳屑飞溅。",
    "death": "阵亡：三层括号壳拆散滚落三方，蟹身翻倒、眼部成横线，尘团与碎屑留场。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-01/night/hermit-idle.svg",
     "charge": "region-01/night/hermit-charge.svg",
     "attack": "region-01/night/hermit-attack.svg",
     "hit": "region-01/night/hermit-hit.svg",
     "death": "region-01/night/hermit-death.svg"
    },
    "day": {
     "idle": "region-01/day/hermit-idle.svg",
     "charge": "region-01/day/hermit-charge.svg",
     "attack": "region-01/day/hermit-attack.svg",
     "hit": "region-01/day/hermit-hit.svg",
     "death": "region-01/day/hermit-death.svg"
    }
   }
  },
  {
   "id": "luoying",
   "region": "01",
   "name": "左括萤",
   "role": "minion",
   "title": "小怪 · 01 括号峡谷",
   "element": "java",
   "school": "java",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "seed": 411,
   "anchors": {
    "muzzle": [
     252,
     268
    ],
    "hit": [
     202,
     250
    ]
   },
   "look": "炭色腹、薄荷荧光尾灯的萤火虫，背上一根弯钩吊着半圈形提灯——灯弧恰是一枚朝左的括号「(」，灯心一颗金珠。",
   "mechanic": "隔回合给首领压上一层新壳；只要它还在场，首领的括号壳就多一层要拆。",
   "states": {
    "idle": "待机：悬停半空，半圈提灯垂在左前轻轻晃动，尾灯泛薄荷光。",
    "charge": "蓄力：双翼展开、身体上浮，提灯外浮出金色虚线光环，灯心亮起。",
    "attack": "攻击：提灯向前右方摆出，甩出一道薄荷弧光，灯下星芒落在出手点。",
    "hit": "受击：虫身侧仰、双眼成叉，提灯向后甩，翅根震出白屑。",
    "death": "阵亡：提灯落地只剩灰弧，虫身侧翻、尾灯熄灭，纸翼散落。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-01/night/luoying-idle.svg",
     "charge": "region-01/night/luoying-charge.svg",
     "attack": "region-01/night/luoying-attack.svg",
     "hit": "region-01/night/luoying-hit.svg",
     "death": "region-01/night/luoying-death.svg"
    },
    "day": {
     "idle": "region-01/day/luoying-idle.svg",
     "charge": "region-01/day/luoying-charge.svg",
     "attack": "region-01/day/luoying-attack.svg",
     "hit": "region-01/day/luoying-hit.svg",
     "death": "region-01/day/luoying-death.svg"
    }
   }
  },
  {
   "id": "youe",
   "region": "01",
   "name": "右括蛾",
   "role": "minion",
   "title": "小怪 · 01 括号峡谷",
   "element": "java",
   "school": "java",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "seed": 412,
   "anchors": {
    "muzzle": [
     358,
     282
    ],
    "hit": [
     200,
     220
    ]
   },
   "look": "绒白分节的蛾身配两片大翼，收翅时两翼边缘合拢成一段朝右的圆环弧「)」；翼上各一枚纸底珊瑚眼斑，羽状金触角。",
   "mechanic": "合翅时补齐圆环；首领每被拆掉一层壳，它就失去 1 点攻击。",
   "states": {
    "idle": "待机：双翼合拢如右括号弧，眼斑微亮，触角轻颤。",
    "charge": "蓄力：双翼向两侧半张，翼面浮出淡紫虚线圆环，触角上挑。",
    "attack": "攻击：振翅前扑，紫白弧光扫出，鳞粉与星芒飞散在右侧。",
    "hit": "受击：合翅被震开、双眼成叉，翅缘抖落鳞片，身体侧仰。",
    "death": "阵亡：双翼褪成灰蓝纸片飘落四角，蛾身横陈地面，只剩一点残星。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-01/night/youe-idle.svg",
     "charge": "region-01/night/youe-charge.svg",
     "attack": "region-01/night/youe-attack.svg",
     "hit": "region-01/night/youe-hit.svg",
     "death": "region-01/night/youe-death.svg"
    },
    "day": {
     "idle": "region-01/day/youe-idle.svg",
     "charge": "region-01/day/youe-charge.svg",
     "attack": "region-01/day/youe-attack.svg",
     "hit": "region-01/day/youe-hit.svg",
     "death": "region-01/day/youe-death.svg"
    }
   }
  },
  {
   "id": "gardener",
   "region": "02",
   "name": "根系园丁",
   "role": "boss",
   "title": "首领 · 02 回收温室",
   "element": "spring",
   "school": "spring",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "seed": 301,
   "anchors": {
    "muzzle": [
     377,
     272
    ],
    "hit": [
     200,
     250
    ]
   },
   "look": "透明园艺罩头盔的修枝机器人：玻璃钟罩里一株幼芽与深色面屏，围裙上别着发芽胸章，右手修枝剪、左手小盆芽，轮式底盘拖出荧光根须。",
   "mechanic": "每两轮连上一名护卫，沿连线吸取护盾；击破中间节点后，失去根连接的花盆在回合末枯萎。",
   "states": {
    "idle": "待机：修枝剪垂在身侧，根须贴地，罩内幼芽微亮。",
    "charge": "蓄力：身体后仰上抬，修枝剪举起张开，玻璃罩亮起薄荷光环，脚下浮出虚线反应圈。",
    "attack": "攻击：前倾挥剪斩出珊瑚弧光，右侧根须绷直前探。",
    "hit": "受击：后仰失衡，面屏变成叉眼，玻璃罩出现裂纹，叶片与螺栓震飞。",
    "death": "阵亡：玻璃罩碎裂飞散，头顶幼芽枯萎，面屏熄灭，机身歪倒，掉落的剪子与小盆留在原地。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-02/night/gardener-idle.svg",
     "charge": "region-02/night/gardener-charge.svg",
     "attack": "region-02/night/gardener-attack.svg",
     "hit": "region-02/night/gardener-hit.svg",
     "death": "region-02/night/gardener-death.svg"
    },
    "day": {
     "idle": "region-02/day/gardener-idle.svg",
     "charge": "region-02/day/gardener-charge.svg",
     "attack": "region-02/day/gardener-attack.svg",
     "hit": "region-02/day/gardener-hit.svg",
     "death": "region-02/day/gardener-death.svg"
    }
   }
  },
  {
   "id": "ladybug",
   "region": "02",
   "name": "牵线瓢虫",
   "role": "minion",
   "title": "小怪 · 02 回收温室",
   "element": "spring",
   "school": "spring",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "seed": 302,
   "anchors": {
    "muzzle": [
     352,
     224
    ],
    "hit": [
     200,
     252
    ]
   },
   "look": "朱红半圆甲壳上三点墨斑，背上驮着金线卷轴，尾部牵出一根发亮的线，线头系着红色图钉。",
   "mechanic": "替首领向另一名护卫延伸连线。",
   "states": {
    "idle": "待机：线头松弛垂地并卷成小圈，卷轴微微旋转。",
    "charge": "蓄力：身体下压，卷轴外圈出现金色旋转虚线，线段绷直。",
    "attack": "攻击：线头笔直弹出，末端的图钉在目标处闪出星芒。",
    "hit": "受击：整只翻开肚皮朝天，六足朝天乱蹬，线头垂落。",
    "death": "阵亡：甲壳裂成两半，头和空卷轴滚落两侧，线散成螺旋。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-02/night/ladybug-idle.svg",
     "charge": "region-02/night/ladybug-charge.svg",
     "attack": "region-02/night/ladybug-attack.svg",
     "hit": "region-02/night/ladybug-hit.svg",
     "death": "region-02/night/ladybug-death.svg"
    },
    "day": {
     "idle": "region-02/day/ladybug-idle.svg",
     "charge": "region-02/day/ladybug-charge.svg",
     "attack": "region-02/day/ladybug-attack.svg",
     "hit": "region-02/day/ladybug-hit.svg",
     "death": "region-02/day/ladybug-death.svg"
    }
   }
  },
  {
   "id": "orchid",
   "region": "02",
   "name": "弱引用兰",
   "role": "minion",
   "title": "小怪 · 02 回收温室",
   "element": "redis",
   "school": "redis",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "seed": 303,
   "anchors": {
    "muzzle": [
     346,
     282
    ],
    "hit": [
     200,
     190
    ]
   },
   "look": "吊在挂钩上的白盆吊兰：半透明薄荷与淡紫带状叶用虚线描出幽灵边，盆底垂着气生根，右侧细线吊着一枚补给信封标签。",
   "mechanic": "像半透明吊兰，失去连接时掉落一张临时补给。",
   "states": {
    "idle": "待机：叶片自然下垂，气生根尖挂着微光小点，吊牌轻晃。",
    "charge": "蓄力：叶心向上提亮，盆口浮出两圈虚线光环，节点星点亮。",
    "attack": "攻击：一条气生根甩成鞭状抽向右下，线端在目标处绽开星芒。",
    "hit": "受击：吊盆向右摆荡，叶片与花瓣四散，吊牌甩起。",
    "death": "阵亡：盆内只剩残影虚线，盆身倾斜，补给信封落在左下的页面上。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-02/night/orchid-idle.svg",
     "charge": "region-02/night/orchid-charge.svg",
     "attack": "region-02/night/orchid-attack.svg",
     "hit": "region-02/night/orchid-hit.svg",
     "death": "region-02/night/orchid-death.svg"
    },
    "day": {
     "idle": "region-02/day/orchid-idle.svg",
     "charge": "region-02/day/orchid-charge.svg",
     "attack": "region-02/day/orchid-attack.svg",
     "hit": "region-02/day/orchid-hit.svg",
     "death": "region-02/day/orchid-death.svg"
    }
   }
  },
  {
   "id": "queen",
   "region": "03",
   "name": "旋枝棋后",
   "role": "boss",
   "title": "首领 · 03 红黑棋海",
   "element": "common",
   "school": "common",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "seed": 403,
   "anchors": {
    "muzzle": [
     358,
     250
    ],
    "hit": [
     198,
     200
    ]
   },
   "look": "朱红胸甲与玄黑长袍的棋后：底座如棋墩，裙边嵌棋盘格；头顶金冠托着三枚小棋子（车 · 后 · 马），双臂化作带棋格节点的树枝，身后旋着朱红虚线圆环。",
   "mechanic": "每轮把一枚带标记的护卫转到中央成为新挡刀者，位置交换时各单位的生命、毒层与易伤全部保留。",
   "states": {
    "idle": "待机：旋枝虚线环缓慢环绕，三枚棋子端坐冠顶，右臂树节点垂于身侧。",
    "charge": "蓄力：右臂上举托起发亮棋格，冠顶棋子绽金光，旋环加密。",
    "attack": "攻击：右臂平伸前指，珊瑚弧光扫出，金色棋格随星芒飞出。",
    "hit": "受击：身体后仰、双眼成叉，头顶银冠歪斜，金珠飞溅。",
    "death": "阵亡：棋袍倾倒，车、后、马三枚棋子滚落在地，徽记残光留于两侧。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-03/night/queen-idle.svg",
     "charge": "region-03/night/queen-charge.svg",
     "attack": "region-03/night/queen-attack.svg",
     "hit": "region-03/night/queen-hit.svg",
     "death": "region-03/night/queen-death.svg"
    },
    "day": {
     "idle": "region-03/day/queen-idle.svg",
     "charge": "region-03/day/queen-charge.svg",
     "attack": "region-03/day/queen-attack.svg",
     "hit": "region-03/day/queen-hit.svg",
     "death": "region-03/day/queen-death.svg"
    }
   }
  },
  {
   "id": "sparrow",
   "region": "03",
   "name": "赤卒雀",
   "role": "minion",
   "title": "小怪 · 03 红黑棋海",
   "element": "common",
   "school": "common",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "seed": 413,
   "anchors": {
    "muzzle": [
     364,
     272
    ],
    "hit": [
     198,
     200
    ]
   },
   "look": "朱红鸟身配金色胸腹的棋卒雀：圆头是一枚赤色棋子，头顶三根冠羽顶金珠，喙为金锥；尾后一柄六骨折扇，扇骨珊瑚与深红相间。",
   "mechanic": "被转到中央时折扇全开进入蓄力；移到哪一格，哪一格就成为当轮挡刀者。",
   "states": {
    "idle": "待机：折扇半收立在身后，单足轻点，冠羽微颤。",
    "charge": "蓄力：折扇完全展开如扇面，冠羽扬起并绽出金光，脚下浮出虚线环。",
    "attack": "攻击：扇尾收束前甩，珊瑚与金色弧光扫出，扇骨羽片飞射。",
    "hit": "受击：雀身后仰、双眼成叉，折扇震歪，羽片飘落。",
    "death": "阵亡：六根扇骨散落一地，雀身侧卧闭眼，金珠滚在两侧。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-03/night/sparrow-idle.svg",
     "charge": "region-03/night/sparrow-charge.svg",
     "attack": "region-03/night/sparrow-attack.svg",
     "hit": "region-03/night/sparrow-hit.svg",
     "death": "region-03/night/sparrow-death.svg"
    },
    "day": {
     "idle": "region-03/day/sparrow-idle.svg",
     "charge": "region-03/day/sparrow-charge.svg",
     "attack": "region-03/day/sparrow-attack.svg",
     "hit": "region-03/day/sparrow-hit.svg",
     "death": "region-03/day/sparrow-death.svg"
    }
   }
  },
  {
   "id": "turtle",
   "region": "03",
   "name": "玄车龟",
   "role": "minion",
   "title": "小怪 · 03 红黑棋海",
   "element": "common",
   "school": "common",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "seed": 414,
   "anchors": {
    "muzzle": [
     72,
     270
    ],
    "hit": [
     200,
     280
    ]
   },
   "look": "玄黑龟壳以金线勾出棋盘格纹的乌龟，短足如墨，长颈探向左侧；背上稳压一方石砚，砚池盛墨、斜插一支毛笔。",
   "mechanic": "离开中央时给新挡刀者加一层护盾；蓄力时龟甲外浮出蓝色虚线护环。",
   "states": {
    "idle": "待机：四足着地缓行，石砚稳稳架在龟甲上，长颈平伸。",
    "charge": "蓄力：长颈抬起，石砚倾侧、墨池旋转，龟甲外浮出蓝色虚线护环。",
    "attack": "攻击：长颈猛探向左下，笔锋带出墨蓝弧光，墨点飞溅。",
    "hit": "受击：龟身侧翻，石砚滑斜，头缩一半、眼睛成叉。",
    "death": "阵亡：四脚朝天翻壳，石砚倒扣一旁，墨汁摊成一洼。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-03/night/turtle-idle.svg",
     "charge": "region-03/night/turtle-charge.svg",
     "attack": "region-03/night/turtle-attack.svg",
     "hit": "region-03/night/turtle-hit.svg",
     "death": "region-03/night/turtle-death.svg"
    },
    "day": {
     "idle": "region-03/day/turtle-idle.svg",
     "charge": "region-03/day/turtle-charge.svg",
     "attack": "region-03/day/turtle-attack.svg",
     "hit": "region-03/day/turtle-hit.svg",
     "death": "region-03/day/turtle-death.svg"
    }
   }
  },
  {
   "id": "surveyor",
   "region": "04",
   "name": "昨日测绘师",
   "role": "boss",
   "title": "首领 · 04 版本盐湖",
   "element": "mysql",
   "school": "mysql",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "seed": 404,
   "anchors": {
    "muzzle": [
     358,
     228
    ],
    "hit": [
     198,
     206
    ]
   },
   "look": "戴宽檐蓝帽与护目镜的测绘师：湖水分层线环绕脚下，身旁立着三支长短不一的测深笔（绳锤 + 刻度），腰挂记录纸签。",
   "mechanic": "记录当前攻击数值，两轮后按记录值回放；提前削弱可让更低攻击进入快照，生命值不会回档。",
   "states": {
    "idle": "待机：三支测深笔静立，湖面虚线环绕，手按记录纸条。",
    "charge": "蓄力：举起最长测深笔，头顶浮出记录着「2」的蓝珠与虚线环，提示两轮后回放。",
    "attack": "攻击：右臂前摆，测深笔挑出蓝白弧光，笔尖星芒落在出手点。",
    "hit": "受击：身体侧仰、护目镜成叉，三支笔摇晃，纸签震荡。",
    "death": "阵亡：测绘师仰坐，三支测深笔倒向四周，记录纸签飞出。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-04/night/surveyor-idle.svg",
     "charge": "region-04/night/surveyor-charge.svg",
     "attack": "region-04/night/surveyor-attack.svg",
     "hit": "region-04/night/surveyor-hit.svg",
     "death": "region-04/night/surveyor-death.svg"
    },
    "day": {
     "idle": "region-04/day/surveyor-idle.svg",
     "charge": "region-04/day/surveyor-charge.svg",
     "attack": "region-04/day/surveyor-attack.svg",
     "hit": "region-04/day/surveyor-hit.svg",
     "death": "region-04/day/surveyor-death.svg"
    }
   }
  },
  {
   "id": "cursorfish",
   "region": "04",
   "name": "游标鱼",
   "role": "minion",
   "title": "小怪 · 04 版本盐湖",
   "element": "mysql",
   "school": "mysql",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "seed": 416,
   "anchors": {
    "muzzle": [
     326,
     240
    ],
    "hit": [
     192,
     214
    ]
   },
   "look": "天蓝半透明的游标鱼：尾鳍折成一支朝左的鼠标游标箭头，背鳍与腹鳍珊瑚色；嘴前总衔着一枚写着「v2」的金色版本页签。",
   "mechanic": "存活时把首领的记录快照提前一轮触发；杀死它，回放就晚一轮。",
   "states": {
    "idle": "待机：横游半空，嘴衔「v2」页签微晃，尾鳍如游标静悬。",
    "charge": "蓄力：页签浮起发亮，鱼身周围泛起金色虚线环。",
    "attack": "攻击：张口把页签平射向右侧，牵出金蓝虚线尾迹与弧光。",
    "hit": "受击：鱼身翻转、眼睛成叉，背鳍收拢，页签歪到一側。",
    "death": "阵亡：鱼腹翻白横漂，页签脱落在右下角，泡沫与残星留场。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-04/night/cursorfish-idle.svg",
     "charge": "region-04/night/cursorfish-charge.svg",
     "attack": "region-04/night/cursorfish-attack.svg",
     "hit": "region-04/night/cursorfish-hit.svg",
     "death": "region-04/night/cursorfish-death.svg"
    },
    "day": {
     "idle": "region-04/day/cursorfish-idle.svg",
     "charge": "region-04/day/cursorfish-charge.svg",
     "attack": "region-04/day/cursorfish-attack.svg",
     "hit": "region-04/day/cursorfish-hit.svg",
     "death": "region-04/day/cursorfish-death.svg"
    }
   }
  },
  {
   "id": "heron",
   "region": "04",
   "name": "旧影鹭",
   "role": "minion",
   "title": "小怪 · 04 版本盐湖",
   "element": "mysql",
   "school": "mysql",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "seed": 415,
   "anchors": {
    "muzzle": [
     240,
     246
    ],
    "hit": [
     198,
     200
    ]
   },
   "look": "蓝灰羽的瘦长鹭鸟，单足立于湖面线间，长颈曲起、金喙下垂，头顶一撮珊瑚冠羽；湖面下倒映着一只虚线「旧影」，随它动作复写。",
   "mechanic": "在湖面复写上一次攻击；蓄力时倒影轮廓加深，出手落点与上一次相同。",
   "states": {
    "idle": "待机：单足静立，湖面线环脚下，水下旧影以虚线倒垂。",
    "charge": "蓄力：长颈伸直上探，冠羽亮起，倒影外的水纹收紧成圈。",
    "attack": "攻击：长颈下探左前，金喙带出蓝白弧光，水面溅起水珠。",
    "hit": "受击：全身侧仰、眼睛成叉，颈羽与羽片飘落，倒影散去。",
    "death": "阵亡：鹭身倒伏，长喙触地，羽片散于水面，只余一圈残纹。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-04/night/heron-idle.svg",
     "charge": "region-04/night/heron-charge.svg",
     "attack": "region-04/night/heron-attack.svg",
     "hit": "region-04/night/heron-hit.svg",
     "death": "region-04/night/heron-death.svg"
    },
    "day": {
     "idle": "region-04/day/heron-idle.svg",
     "charge": "region-04/day/heron-charge.svg",
     "attack": "region-04/day/heron-attack.svg",
     "hit": "region-04/day/heron-hit.svg",
     "death": "region-04/day/heron-death.svg"
    }
   }
  },
  {
   "id": "bellkeeper",
   "region": "05",
   "name": "三时司钟人",
   "role": "boss",
   "title": "首领 · 05 注解钟楼",
   "element": "spring",
   "school": "spring",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "seed": 405,
   "anchors": {
    "muzzle": [
     326,
     252
    ],
    "hit": [
     196,
     190
    ]
   },
   "look": "薄荷色钟形披风的司钟人：兜帽下暗面亮着两点金星，披风上横贯金、薄荷、珊瑚三道缝线，右手提铜铃，腰间垂着钟摆，脚下踩时环。",
   "mechanic": "每三轮完成一次循环：依次召唤护卫、增幅护卫、回收幸存护卫并回复生命；可在回收前集中击破。",
   "states": {
    "idle": "待机：披风垂成钟形，铜铃低提，钟摆轻晃，三道缝线静默。",
    "charge": "蓄力：兜帽抬起、铜铃高举过肩，三道缝线齐亮，钟摆摆偏，时环泛光。",
    "attack": "攻击：铜铃向前摆出，铃声化作一圈圈可见波纹荡向右下。",
    "hit": "受击：披风侧仰、兜帽下双眼成叉，缝线崩开，尘屑飞起。",
    "death": "阵亡：披风塌落成空壳，铜铃滚落右侧，缝线褪成灰。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-05/night/bellkeeper-idle.svg",
     "charge": "region-05/night/bellkeeper-charge.svg",
     "attack": "region-05/night/bellkeeper-attack.svg",
     "hit": "region-05/night/bellkeeper-hit.svg",
     "death": "region-05/night/bellkeeper-death.svg"
    },
    "day": {
     "idle": "region-05/day/bellkeeper-idle.svg",
     "charge": "region-05/day/bellkeeper-charge.svg",
     "attack": "region-05/day/bellkeeper-attack.svg",
     "hit": "region-05/day/bellkeeper-hit.svg",
     "death": "region-05/day/bellkeeper-death.svg"
    }
   }
  },
  {
   "id": "postbell",
   "region": "05",
   "name": "后置铃",
   "role": "minion",
   "title": "小怪 · 05 注解钟楼",
   "element": "spring",
   "school": "spring",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "seed": 418,
   "anchors": {
    "muzzle": [
     316,
     312
    ],
    "hit": [
     198,
     250
    ]
   },
   "look": "一只倒扣的淡紫杯形铃：杯口朝下、杯底朝上宛如铃纽，碟子倒扣作铃肩，杯耳是一道弯弧，杯口冒着薄荷色热气，碟上浮一颗珊瑚爱心。",
   "mechanic": "敌方攻击结束后才给队友治疗；蓄力时杯口爱心亮起、热气成环。",
   "states": {
    "idle": "待机：杯铃倒扣静立，热气轻袅，爱心停在杯耳旁。",
    "charge": "蓄力：杯身上浮微倾，大爱心悬在碟顶，淡紫虚线环自上而下收束。",
    "attack": "攻击：杯铃向前倾倒，珊瑚弧光泼出，爱心随星芒飘落右下。",
    "hit": "受击：杯身被震出裂纹，身体侧仰，杯耳甩动，蒸汽散开。",
    "death": "阵亡：杯壁裂成两半倒向两侧，碟子滚到右下，水汽与残光散尽。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-05/night/postbell-idle.svg",
     "charge": "region-05/night/postbell-charge.svg",
     "attack": "region-05/night/postbell-attack.svg",
     "hit": "region-05/night/postbell-hit.svg",
     "death": "region-05/night/postbell-death.svg"
    },
    "day": {
     "idle": "region-05/day/postbell-idle.svg",
     "charge": "region-05/day/postbell-charge.svg",
     "attack": "region-05/day/postbell-attack.svg",
     "hit": "region-05/day/postbell-hit.svg",
     "death": "region-05/day/postbell-death.svg"
    }
   }
  },
  {
   "id": "prebell",
   "region": "05",
   "name": "前置铃",
   "role": "minion",
   "title": "小怪 · 05 注解钟楼",
   "element": "spring",
   "school": "spring",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "seed": 417,
   "anchors": {
    "muzzle": [
     296,
     220
    ],
    "hit": [
     196,
     234
    ]
   },
   "look": "一株薄荷茎叶托起的黄铜小花铃：两圈金瓣环绕珊瑚花心，胸前挂着一面小盾徽——开战时先撑盾再摇铃。",
   "mechanic": "敌方攻击前先给队友加盾；蓄力时盾徽升起放大，提示「前置」。",
   "states": {
    "idle": "待机：茎叶轻摇，花铃低垂，小盾徽贴在茎前。",
    "charge": "蓄力：盾徽升到花心上方并放大泛光，花瓣外圈浮出金虚线。",
    "attack": "攻击：花铃前倾、盾徽前砸，金色弧光与星芒落在右下。",
    "hit": "受击：花茎弯折、花瓣合拢，左侧一片花瓣裂开，露水溅起。",
    "death": "阵亡：花瓣散落一地，只剩折茎与枯叶，花心滚到右侧。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-05/night/prebell-idle.svg",
     "charge": "region-05/night/prebell-charge.svg",
     "attack": "region-05/night/prebell-attack.svg",
     "hit": "region-05/night/prebell-hit.svg",
     "death": "region-05/night/prebell-death.svg"
    },
    "day": {
     "idle": "region-05/day/prebell-idle.svg",
     "charge": "region-05/day/prebell-charge.svg",
     "attack": "region-05/day/prebell-attack.svg",
     "hit": "region-05/day/prebell-hit.svg",
     "death": "region-05/day/prebell-death.svg"
    }
   }
  },
  {
   "id": "postmaster",
   "region": "06",
   "name": "霜邮总长",
   "role": "boss",
   "title": "首领 · 06 过期雪原",
   "element": "redis",
   "school": "redis",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "seed": 406,
   "anchors": {
    "muzzle": [
     364,
     268
    ],
    "hit": [
     198,
     204
    ]
   },
   "look": "银白横斑的雪鸮，背着蓝顶小邮局（门、窗、信封徽与小红旗一应俱全）；面盘金黄双眼、耳羽高竖，胸前垂金扣，双翼覆蓝羽。",
   "mechanic": "每轮投递一封两回合后到期的信：提前拆信要付 1 能量但得 2 数据，等待自然到期则信件消失。",
   "states": {
    "idle": "待机：雪鸮静立、双翼收拢，邮局稳背在身，尾羽垂地。",
    "charge": "蓄力：双翼半张，叼起一封待投的信，周身上下飘起雪花，邮局泛蓝光。",
    "attack": "攻击：双翼展开前扑，信件掷出，蓝白弧光与冰晶散落右侧。",
    "hit": "受击：身体后仰、双眼成叉，尾羽与信封被震飞。",
    "death": "阵亡：雪鸮坐倒、双眼成线，小邮局歪在一旁，信封与雪花散落。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-06/night/postmaster-idle.svg",
     "charge": "region-06/night/postmaster-charge.svg",
     "attack": "region-06/night/postmaster-attack.svg",
     "hit": "region-06/night/postmaster-hit.svg",
     "death": "region-06/night/postmaster-death.svg"
    },
    "day": {
     "idle": "region-06/day/postmaster-idle.svg",
     "charge": "region-06/day/postmaster-charge.svg",
     "attack": "region-06/day/postmaster-attack.svg",
     "hit": "region-06/day/postmaster-hit.svg",
     "death": "region-06/day/postmaster-death.svg"
    }
   }
  },
  {
   "id": "lazyhare",
   "region": "06",
   "name": "惰删雪兔",
   "role": "minion",
   "title": "小怪 · 06 过期雪原",
   "element": "redis",
   "school": "redis",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "seed": 420,
   "anchors": {
    "muzzle": [
     332,
     282
    ],
    "hit": [
     198,
     214
    ]
   },
   "look": "雪白团子似的雪兔，粉耳内、红鼻头、腮点粉晕，前爪抱着一封灰色虚线剪影信——过期却还没被清走的实体，信封上画着小叉。",
   "mechanic": "把过期信封留成灰色剪影；点击检查即清走，不再触发原效果。",
   "states": {
    "idle": "待机：雪兔团坐抱着灰信，长耳微垂，偶尔抖一下。",
    "charge": "蓄力：双耳竖起，怀里灰信微微放大，周围飘起雪花与蓝色虚线环。",
    "attack": "攻击：前爪一推，把灰信剪影抛向右侧，带出蓝紫弧光与雪点。",
    "hit": "受击：雪兔侧仰、眼睛成叉，双耳向后压，灰信险险滑出。",
    "death": "阵亡：雪兔趴平闭眼，灰信剪影脱手飘向右上，雪花散落。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-06/night/lazyhare-idle.svg",
     "charge": "region-06/night/lazyhare-charge.svg",
     "attack": "region-06/night/lazyhare-attack.svg",
     "hit": "region-06/night/lazyhare-hit.svg",
     "death": "region-06/night/lazyhare-death.svg"
    },
    "day": {
     "idle": "region-06/day/lazyhare-idle.svg",
     "charge": "region-06/day/lazyhare-charge.svg",
     "attack": "region-06/day/lazyhare-attack.svg",
     "hit": "region-06/day/lazyhare-hit.svg",
     "death": "region-06/day/lazyhare-death.svg"
    }
   }
  },
  {
   "id": "renewmink",
   "region": "06",
   "name": "续期貂",
   "role": "minion",
   "title": "小怪 · 06 过期雪原",
   "element": "redis",
   "school": "redis",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "seed": 419,
   "anchors": {
    "muzzle": [
     358,
     276
    ],
    "hit": [
     196,
     208
    ]
   },
   "look": "雾紫色长身小貂，白腹、金项圈，长尾末端弯成一只双色沙漏（天蓝玻璃、金色上下盖）；前爪环抱着待续期的信封。",
   "mechanic": "给最早到期的敌方增益续上一轮；蓄力时头顶浮出金色「+1」圆标与沙漏光环。",
   "states": {
    "idle": "待机：小貂伏身环抱信封，沙漏尾斜举在右后。",
    "charge": "蓄力：沙漏尾竖起并泛出金虚线环，头顶浮出「+1」圆标。",
    "attack": "攻击：貂身前探、沙漏尾甩出紫金弧光，信封被顶向右侧。",
    "hit": "受击：貂身侧仰、眼睛成叉，沙漏尾歪倒，金项圈震响。",
    "death": "阵亡：小貂仰卧在地，沙漏尾停在一旁，信封散落两张。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-06/night/renewmink-idle.svg",
     "charge": "region-06/night/renewmink-charge.svg",
     "attack": "region-06/night/renewmink-attack.svg",
     "hit": "region-06/night/renewmink-hit.svg",
     "death": "region-06/night/renewmink-death.svg"
    },
    "day": {
     "idle": "region-06/day/renewmink-idle.svg",
     "charge": "region-06/day/renewmink-charge.svg",
     "attack": "region-06/day/renewmink-attack.svg",
     "hit": "region-06/day/renewmink-hit.svg",
     "death": "region-06/day/renewmink-death.svg"
    }
   }
  },
  {
   "id": "binder",
   "region": "07",
   "name": "空白装订师",
   "role": "boss",
   "title": "首领 · 07 装订尽头",
   "element": "common",
   "school": "common",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "seed": 407,
   "anchors": {
    "muzzle": [
     358,
     284
    ],
    "hit": [
     198,
     196
    ]
   },
   "look": "身体由书脊拼成的高个装订师：双肩横一本厚册，胸腹三根竖脊间挖出暗腔、悬一颗星核；头是翻开的白书册，双袖各挂订书针，左右垂着带书册节点的虚线索引。",
   "mechanic": "两只护卫是前置条件：先打没有入边的护卫、再断开剩余的线，才会露出书心（星核）；每两轮自动松开一根线避免卡死。",
   "states": {
    "idle": "待机：星核缓亮，两侧虚线索引垂下，袖口订书针轻晃。",
    "charge": "蓄力：双臂上举，袖口订书针张开发亮，胸腔星核绽出金环与光束。",
    "attack": "攻击：右臂前伸夹着大号订书针压下，银金弧光与星芒炸在右侧。",
    "hit": "受击：书脊躯干侧倾，头部书页双眼成叉，右侧索引线被扯离。",
    "death": "阵亡：书脊散架倒地，头册翻开，星核褪成灰点，两册残书滚落两侧。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-07/night/binder-idle.svg",
     "charge": "region-07/night/binder-charge.svg",
     "attack": "region-07/night/binder-attack.svg",
     "hit": "region-07/night/binder-hit.svg",
     "death": "region-07/night/binder-death.svg"
    },
    "day": {
     "idle": "region-07/day/binder-idle.svg",
     "charge": "region-07/day/binder-charge.svg",
     "attack": "region-07/day/binder-attack.svg",
     "hit": "region-07/day/binder-hit.svg",
     "death": "region-07/day/binder-death.svg"
    }
   }
  },
  {
   "id": "citespider",
   "region": "07",
   "name": "引文蛛",
   "role": "minion",
   "title": "小怪 · 07 装订尽头",
   "element": "common",
   "school": "common",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "seed": 421,
   "anchors": {
    "muzzle": [
     352,
     190
    ],
    "hit": [
     198,
     244
    ]
   },
   "look": "腹部是一册摊开书页的蜘蛛：八条腿是八根带箭头与页码小签的索引线，珊瑚色头胸部点着四只金睛，螯肢银灰。",
   "mechanic": "吐出带方向的索引线，为其它单位建立前置依赖；攻击时线头带箭头钉出。",
   "states": {
    "idle": "待机：八足撑地，索引线轻垂，一条金线搭在右前。",
    "charge": "蓄力：左右吐出的索引线绷直、末端浮起金环，书页腹外泛出虚线环。",
    "attack": "攻击：向右上方射出珊瑚索引线，线头箭头与箭头星芒钉在出手点。",
    "hit": "受击：书页腹被震歪、多眼成叉，四条腿向内蜷缩。",
    "death": "阵亡：书页腹裂成交叉虚线，足肢散落垂地，页码小签跌落两侧。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-07/night/citespider-idle.svg",
     "charge": "region-07/night/citespider-charge.svg",
     "attack": "region-07/night/citespider-attack.svg",
     "hit": "region-07/night/citespider-hit.svg",
     "death": "region-07/night/citespider-death.svg"
    },
    "day": {
     "idle": "region-07/day/citespider-idle.svg",
     "charge": "region-07/day/citespider-charge.svg",
     "attack": "region-07/day/citespider-attack.svg",
     "hit": "region-07/day/citespider-hit.svg",
     "death": "region-07/day/citespider-death.svg"
    }
   }
  },
  {
   "id": "pagekite",
   "region": "07",
   "name": "孤页鸢",
   "role": "minion",
   "title": "小怪 · 07 装订尽头",
   "element": "common",
   "school": "common",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "seed": 422,
   "anchors": {
    "muzzle": [
     358,
     274
    ],
    "hit": [
     198,
     212
    ]
   },
   "look": "一张折起页角的空白纸页扎成菱形纸鸢：十字竹骨、珊瑚结、尾后两条珊瑚与金色飘带，纸面上留着几行淡墨线。",
   "mechanic": "没有前置条件的自由纸页；击破后替玩家解除一条依赖，让首领更早露出书心。",
   "states": {
    "idle": "待机：纸鸢悬于半空，尾带向后飘垂，纸页轻摆。",
    "charge": "蓄力：风筝上提，尾带拉直，纸鸢外浮出金色虚线环。",
    "attack": "攻击：纸鸢前扑俯冲，尾带甩出，珊瑚金弧光与星芒扫向右下。",
    "hit": "受击：纸鸢被撞歪、飘带打卷，一角撕出小纸片。",
    "death": "阵亡：纸页沿对角线撕成两半，一半落左一半落右，线绳垂地。"
   },
   "statesList": [
    "idle",
    "charge",
    "attack",
    "hit",
    "death"
   ],
   "files": {
    "night": {
     "idle": "region-07/night/pagekite-idle.svg",
     "charge": "region-07/night/pagekite-charge.svg",
     "attack": "region-07/night/pagekite-attack.svg",
     "hit": "region-07/night/pagekite-hit.svg",
     "death": "region-07/night/pagekite-death.svg"
    },
    "day": {
     "idle": "region-07/day/pagekite-idle.svg",
     "charge": "region-07/day/pagekite-charge.svg",
     "attack": "region-07/day/pagekite-attack.svg",
     "hit": "region-07/day/pagekite-hit.svg",
     "death": "region-07/day/pagekite-death.svg"
    }
   }
  }
 ],
 "cards": [
  {
   "id": 102,
   "name": "入栈",
   "school": "java",
   "cost": 0,
   "type": "技能",
   "rarity": "普通",
   "artKey": "push-stack",
   "main": "压 1 张手牌到抽牌堆顶 · 下次抽到它减 1 费",
   "effect": "把一张手牌压到抽牌堆顶，下一次抽到它时减 1 费。",
   "brief": "栈顶插入，一片红书签压在最上层",
   "tags": [
    "栈",
    "后进先出",
    "栈顶插入",
    "牌堆顶"
   ],
   "fxNight": "红书签牌从上方压落，书签丝带垂过牌堆，顶端金箭头指示「压入」。",
   "fxDay": "水彩红书签垂在纸牌堆正面，铅笔箭头与「压到最上层」小注。",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "legendary": false,
   "sub": "把一张手牌压到抽牌堆顶，下一次抽到它时减 1 费。",
   "art": {
    "night": {
     "art": "cards/night/102-push-stack.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/102-push-stack.svg",
     "extra": null
    }
   }
  },
  {
   "id": 103,
   "name": "出栈",
   "school": "java",
   "cost": 1,
   "type": "技能",
   "rarity": "普通",
   "artKey": "pop-stack",
   "main": "抽牌顶 1 张 · 若为本轮放回牌再抽 1",
   "effect": "抽顶部一张牌，若是本轮放回的牌，再抽一张。",
   "brief": "后进先出，弹簧托出最上层书页",
   "tags": [
    "栈",
    "弹出",
    "后进先出",
    "抽牌"
   ],
   "fxNight": "弹簧从牌堆顶托起最上方书页，第二张虚影跟在后面表示追加抽牌。",
   "fxDay": "铅笔弹簧托出画着横线的纸页，页码签与「最后进 → 最先出」批注。",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "legendary": false,
   "sub": "抽顶部一张牌，若是本轮放回的牌，再抽一张。",
   "art": {
    "night": {
     "art": "cards/night/103-pop-stack.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/103-pop-stack.svg",
     "extra": null
    }
   }
  },
  {
   "id": 104,
   "name": "短路求值",
   "school": "java",
   "cost": 0,
   "type": "技能",
   "rarity": "稀有",
   "artKey": "short-circuit",
   "main": "目标已有易伤 → 抽 2；否则仅施加 1 次易伤",
   "effect": "若目标已有易伤，直接抽两张；否则只施加 1 次易伤。",
   "brief": "左侧条件决定是否经过右侧灯泡",
   "tags": [
    "短路求值",
    "条件运算符",
    "逻辑或",
    "易伤"
   ],
   "fxNight": "左侧条件菱形亮起，上方电路经亮灯泡直通出口；下方支路被虚线跳过、灯泡熄灭。",
   "fxDay": "铅笔电路两分支：上支路灯泡点亮并打勾，下支路用虚线划掉并标「跳过」。",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "legendary": false,
   "sub": "若目标已有易伤，直接抽两张；否则只施加 1 次易伤。",
   "art": {
    "night": {
     "art": "cards/night/104-short-circuit.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/104-short-circuit.svg",
     "extra": null
    }
   }
  },
  {
   "id": 105,
   "name": "深拷贝",
   "school": "java",
   "cost": 2,
   "type": "技能",
   "rarity": "史诗",
   "artKey": "deep-copy",
   "main": "复制 1 张普通技能 · 副本临时费用独立",
   "effect": "复制一张普通技能到手中，副本的临时费用独立计算。",
   "brief": "两本同样的书各有一把独立小锁",
   "tags": [
    "深拷贝",
    "对象复制",
    "独立引用",
    "临时费用"
   ],
   "fxNight": "两本同款蓝皮册并排，各自挂一把异色小锁；中间虚线复制弧带星芒与「副本」小签。",
   "fxDay": "两册同封面的手账各扣一把铜锁 / 蓝锁，炭笔复制箭头与「各算各的」注记。",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "legendary": false,
   "sub": "复制一张普通技能到手中，副本的临时费用独立计算。",
   "art": {
    "night": {
     "art": "cards/night/105-deep-copy.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/105-deep-copy.svg",
     "extra": null
    }
   }
  },
  {
   "id": 106,
   "name": "弱引用",
   "school": "java",
   "cost": 0,
   "type": "技能",
   "rarity": "普通",
   "artKey": "weak-ref",
   "main": "标记 1 张手牌 · 本轮不用则移出本场并抽 1",
   "effect": "标记一张手牌，本轮不用则回合末移出本场并抽一张。",
   "brief": "虚线风筝随回收风飘远",
   "tags": [
    "弱引用",
    "WeakReference",
    "垃圾回收",
    "自动移出"
   ],
   "fxNight": "虚线纸鸢被回收风卷向右上，线头只剩一圈松开的荧光钩，牌位淡成灰点。",
   "fxDay": "虚线轮廓的纸鸢飘远，风筝线用点线画到最后断开，风纹铅笔线渐淡。",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "legendary": false,
   "sub": "标记一张手牌，本轮不用则回合末移出本场并抽一张。",
   "art": {
    "night": {
     "art": "cards/night/106-weak-ref.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/106-weak-ref.svg",
     "extra": null
    }
   }
  },
  {
   "id": 107,
   "name": "迭代器",
   "school": "java",
   "cost": 1,
   "type": "技能",
   "rarity": "稀有",
   "artKey": "iterator",
   "main": "依次查看牌顶 3 张 · 取 1 张，余者顺序不变",
   "effect": "逐张查看牌顶三张，拿走一张，其余顺序不变。",
   "brief": "游标灯笼沿三格脚印移动",
   "tags": [
    "迭代器",
    "Iterator",
    "遍历",
    "顺序不变"
   ],
   "fxNight": "提灯游标悬在第二格脚印上方投下光锥，三枚脚印依次亮起又保持原序。",
   "fxDay": "铅笔小灯笼的光圈照着三格脚印，便签注「只看 · 拿一张 · 序不变」。",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "legendary": false,
   "sub": "逐张查看牌顶三张，拿走一张，其余顺序不变。",
   "art": {
    "night": {
     "art": "cards/night/107-iterator.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/107-iterator.svg",
     "extra": null
    }
   }
  },
  {
   "id": 108,
   "name": "异常抛出",
   "school": "java",
   "cost": 1,
   "type": "技能",
   "rarity": "稀有",
   "artKey": "throw-exception",
   "main": "付 1 生命抽 1 · 本轮有异常捕获则免付",
   "effect": "付 1 生命抽 1 张，若本轮有异常捕获则免付。",
   "brief": "抛物线上的红色信封落入接网",
   "tags": [
    "异常",
    "throw",
    "try-catch",
    "代价"
   ],
   "fxNight": "红信封沿发光虚线抛物线飞向右下接网，起点处一枚珊瑚星标代价，网口星芒绽开。",
   "fxDay": "炭笔抛物线画着红色信封，落点是一面粉铅网兜，左上角小注「代价 1 生命」。",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "legendary": false,
   "sub": "付 1 生命抽 1 张，若本轮有异常捕获则免付。",
   "art": {
    "night": {
     "art": "cards/night/108-throw-exception.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/108-throw-exception.svg",
     "extra": null
    }
   }
  },
  {
   "id": 109,
   "name": "泛型边界",
   "school": "java",
   "cost": 1,
   "type": "能力",
   "rarity": "史诗",
   "artKey": "generic-bound",
   "main": "声明攻击 / 技能 · 之后 2 次抽到该类型各减 1 费",
   "effect": "声明攻击或技能，接下来两次抽到该类型时各减 1 费。",
   "brief": "带类型孔位的几何模板",
   "tags": [
    "泛型",
    "类型参数",
    "上界",
    "减费"
   ],
   "fxNight": "金属模板上的 T 形孔位透出三种备选几何体，虚线边界弧兜住它们，两个小灯位表示两次减费。",
   "fxDay": "牛皮纸镂空模板压在几何纸片上，铅笔弧线画上界，贴「T extends」便签。",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "legendary": false,
   "sub": "声明攻击或技能，接下来两次抽到该类型时各减 1 费。",
   "art": {
    "night": {
     "art": "cards/night/109-generic-bound.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/109-generic-bound.svg",
     "extra": null
    }
   }
  },
  {
   "id": 110,
   "name": "尾递归",
   "school": "java",
   "cost": 1,
   "type": "能力",
   "rarity": "史诗",
   "artKey": "tail-recursion",
   "main": "下回合重复上一张普通技能的非抽牌效果 1 次",
   "effect": "下回合重复上一张普通技能的非抽牌效果一次，本场一次。",
   "brief": "箭头折回同一层台阶",
   "tags": [
    "尾递归",
    "尾调用",
    "循环",
    "重复一次"
   ],
   "fxNight": "虚线箭头从最高一级台阶折回，绕成回环落回同一层，尾尖发亮；只表重复，不承诺栈帧优化。",
   "fxDay": "铅笔台阶上的金色回折箭头，便签注「折回同一层 · 再走一遍」。",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "legendary": false,
   "sub": "下回合重复上一张普通技能的非抽牌效果一次，本场一次。",
   "art": {
    "night": {
     "art": "cards/night/110-tail-recursion.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/110-tail-recursion.svg",
     "extra": null
    }
   }
  },
  {
   "id": 111,
   "name": "可达性分析",
   "school": "java",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "cost": 2,
   "type": "技能",
   "rarity": "传说",
   "legendary": true,
   "priority": true,
   "main": "抽 2 · 同系弃牌洗回 3",
   "sub": "指定 1 张核心牌，同系弃牌最多 3 张洗回牌库，其余留在弃牌区；抽 2 张。",
   "effect": "指定一张核心牌，同系弃牌最多三张洗回牌库，其余留在弃牌区；抽两张。",
   "brief": "从一颗根星沿红线点亮相连节点",
   "tags": [
    "可达性分析",
    "GC Roots",
    "引用链",
    "强引用",
    "标记-清除"
   ],
   "artKey": "reachability",
   "fxNight": "根星亮起后，红线沿卡框外侧回环，逐一点亮相连节点；未连通的幽灵节点在暗处保持灰蓝虚线并淡出。",
   "fxDay": "红线从「根」星图钉牵出，图钉与打勾逐个点亮纸片节点；边缘贴着「可达」小注与金箔纸星。",
   "art": {
    "night": {
     "art": "cards/night/111-reachability.svg",
     "extra": "cards/night/111-reachability-extra.svg"
    },
    "day": {
     "art": "cards/day/111-reachability.svg",
     "extra": "cards/day/111-reachability-extra.svg"
    }
   }
  },
  {
   "id": 112,
   "name": "去重查询",
   "school": "mysql",
   "cost": 0,
   "type": "技能",
   "rarity": "普通",
   "artKey": "distinct",
   "main": "重名牌每名保留 1 张 · 每弃 1 张得 1 数据",
   "effect": "手中每种重名牌保留一张，其余弃掉，每弃一张得 1 数据。",
   "brief": "重叠底片合成一幅图",
   "tags": [
    "DISTINCT",
    "去重",
    "底片叠印",
    "数据"
   ],
   "fxNight": "两张半透明底片交叠成一幅清晰的树形图，第三张重影被虚线剥离并淡出，金色星标浮现。",
   "fxDay": "两张描图底片叠印出同一棵树，被抽走的多余一张只剩虚线框，橡皮屑在旁。",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "legendary": false,
   "sub": "手中每种重名牌保留一张，其余弃掉，每弃一张得 1 数据。",
   "art": {
    "night": {
     "art": "cards/night/112-distinct.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/112-distinct.svg",
     "extra": null
    }
   }
  },
  {
   "id": 113,
   "name": "降序排列",
   "school": "mysql",
   "cost": 1,
   "type": "技能",
   "rarity": "普通",
   "artKey": "order-desc",
   "main": "看牌顶 4 张 · 按原费用从高到低排，首张减 1 费",
   "effect": "查看牌顶四张，按原费用从高到低排列，首张减 1 费。",
   "brief": "四格蓝水晶阶梯",
   "tags": [
    "ORDER BY",
    "降序",
    "索引排序",
    "减费"
   ],
   "fxNight": "四根蓝水晶柱由高到低排成台阶，顶端各悬一枚光点，金色斜箭头压向最高那根。",
   "fxDay": "四根天蓝水晶棒错落成下行阶梯，铅笔箭头与「最高的那张 −1 费」标注。",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "legendary": false,
   "sub": "查看牌顶四张，按原费用从高到低排列，首张减 1 费。",
   "art": {
    "night": {
     "art": "cards/night/113-order-desc.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/113-order-desc.svg",
     "extra": null
    }
   }
  },
  {
   "id": 114,
   "name": "条件筛选",
   "school": "mysql",
   "cost": 1,
   "type": "技能",
   "rarity": "普通",
   "artKey": "where-filter",
   "main": "看牌顶 5 张 · 选 1 张费用 ≤ 1 的牌入手，未命中得 2 数据",
   "effect": "从牌顶五张选一张费用不高于 1 的牌入手，未命中得 2 数据。",
   "brief": "穿过尺寸筛网的小书签",
   "tags": [
    "WHERE",
    "筛选",
    "条件",
    "未命中补偿"
   ],
   "fxNight": "珊瑚书签从左上落入发光的筛网，只有小尺寸书签穿过网眼落向右下，大尺寸被格线挡住淡出。",
   "fxDay": "牛皮筛框网格里，一张小书签穿过网眼，掉不出来的一堆留在框内，旁注「费 ≤ 1」。",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "legendary": false,
   "sub": "从牌顶五张选一张费用不高于 1 的牌入手，未命中得 2 数据。",
   "art": {
    "night": {
     "art": "cards/night/114-where-filter.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/114-where-filter.svg",
     "extra": null
    }
   }
  },
  {
   "id": 115,
   "name": "空值替代",
   "school": "mysql",
   "cost": 0,
   "type": "技能",
   "rarity": "稀有",
   "artKey": "coalesce",
   "main": "无备用卡 → 抽 1 张普通牌；有则取回备用卡",
   "effect": "若没有寄存的备用卡，则抽一张普通牌；已有备用卡时将其取回。",
   "brief": "空白表格覆上备用字条，备用卡来自 116",
   "tags": [
    "COALESCE",
    "IFNULL",
    "空值",
    "备用卡"
   ],
   "fxNight": "灰色表格里一格空着只剩虚线，一张发光字条从上方盖下来填满空格，箭头指向「取回」。",
   "fxDay": "空白表格的空格上覆一条牛皮备用字条，橡皮屑与铅笔注「NULL → 备用字条」。",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "legendary": false,
   "sub": "若没有寄存的备用卡，则抽一张普通牌；已有备用卡时将其取回。",
   "art": {
    "night": {
     "art": "cards/night/115-coalesce.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/115-coalesce.svg",
     "extra": null
    }
   }
  },
  {
   "id": 116,
   "name": "临时视图",
   "school": "mysql",
   "cost": 1,
   "type": "技能",
   "rarity": "稀有",
   "artKey": "temp-view",
   "main": "寄存 1 张手牌作备用卡 · 抽 2；下回合取回",
   "effect": "从手牌寄存一张作为备用卡，再抽两张。下回合自动取回，手满则放牌顶。",
   "brief": "透明窗口下保留原始表格",
   "tags": [
    "CREATE VIEW",
    "临时视图",
    "寄存",
    "备用卡"
   ],
   "fxNight": "一块半透明蓝玻璃窗浮在原表上方，窗后表格清晰可见；四角挂点发光，虚线连着底下的原始表格。",
   "fxDay": "透明描图纸窗口盖在牛皮表格上，窗框胶带固定，底层的表线透过玻璃仍可读。",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "legendary": false,
   "sub": "从手牌寄存一张作为备用卡，再抽两张。下回合自动取回，手满则放牌顶。",
   "art": {
    "night": {
     "art": "cards/night/116-temp-view.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/116-temp-view.svg",
     "extra": null
    }
   }
  },
  {
   "id": 117,
   "name": "联合去重",
   "school": "mysql",
   "cost": 1,
   "type": "技能",
   "rarity": "稀有",
   "artKey": "union-distinct",
   "main": "手牌与弃牌各选 1 张 · 同名合成 1 张本场强化牌",
   "effect": "分别从手牌与弃牌选一张，若同名则合成一张本场强化牌。",
   "brief": "两圈重叠处出现一枚金色印章",
   "tags": [
    "UNION",
    "去重合并",
    "交集",
    "强化牌"
   ],
   "fxNight": "珊瑚环与蓝环相交，交叠的叶形区域镀金，中央一枚金色星印压住结合处，两侧标签一明一暗。",
   "fxDay": "两枚水彩圆环交叠处盖一枚金色圆章，炭笔把两张同名牌签牵到章下。",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "legendary": false,
   "sub": "分别从手牌与弃牌选一张，若同名则合成一张本场强化牌。",
   "art": {
    "night": {
     "art": "cards/night/117-union-distinct.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/117-union-distinct.svg",
     "extra": null
    }
   }
  },
  {
   "id": 118,
   "name": "锁等待",
   "school": "mysql",
   "cost": 1,
   "type": "技能",
   "rarity": "史诗",
   "artKey": "lock-wait",
   "main": "目标攻击延至下轮 · 此前击破则取消",
   "effect": "目标本轮攻击延迟至下轮；若此前击破目标则取消。",
   "brief": "卡在闸门前的蓝色钟摆",
   "tags": [
    "行锁",
    "锁等待",
    "延迟攻击",
    "取消"
   ],
   "fxNight": "闸门落锁，蓝色钟摆停在门前半摆处，摆锤下方的虚线弧示意被按下的那一轮，门上挂蓝色微光。",
   "fxDay": "墨线闸门挂铜锁，蓝色钟摆斜停在门槛前，炭笔注「下一轮再动」。",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "legendary": false,
   "sub": "目标本轮攻击延迟至下轮；若此前击破目标则取消。",
   "art": {
    "night": {
     "art": "cards/night/118-lock-wait.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/118-lock-wait.svg",
     "extra": null
    }
   }
  },
  {
   "id": 119,
   "name": "撤销日志",
   "school": "mysql",
   "cost": 1,
   "type": "技能",
   "rarity": "史诗",
   "artKey": "undo-log",
   "main": "撤回本轮最近一次属性增减 · 抽 1",
   "effect": "撤回本轮最近一次属性增减，抽一张，不恢复生命和能量。",
   "brief": "卷轴沿笔迹反向收卷",
   "tags": [
    "undo log",
    "回滚",
    "撤销",
    "日志"
   ],
   "fxNight": "发光卷轴沿着一道珊瑚笔迹向左逆向收卷，卷芯回旋成金色小涡，笔迹被卷走的部分变成虚线。",
   "fxDay": "牛皮卷轴从右端顺着铅笔线往回卷起，未卷的线渐渐变淡，便签写「只撤属性 · 不回血」。",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "legendary": false,
   "sub": "撤回本轮最近一次属性增减，抽一张，不恢复生命和能量。",
   "art": {
    "night": {
     "art": "cards/night/119-undo-log.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/119-undo-log.svg",
     "extra": null
    }
   }
  },
  {
   "id": 120,
   "name": "范围锁",
   "school": "mysql",
   "cost": 2,
   "type": "技能",
   "rarity": "史诗",
   "artKey": "range-lock",
   "main": "标记相邻 2 名敌人 · 下回合它们不能获得新增益",
   "effect": "标记两个相邻敌人，下一回合禁止它们获得新增益。",
   "brief": "两枚界标与横跨空隙的蓝丝带",
   "tags": [
    "间隙锁",
    "范围锁",
    "区间",
    "禁增益"
   ],
   "fxNight": "两枚发光界标钉在左右，一条蓝丝带横跨中间的空隙并打结，结心星光示意区间被整体罩住。",
   "fxDay": "两枚旗形界标之间牵一条蓝色丝带蝴蝶结，中间用铅笔虚线标出「这段空隙被锁住」。",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "legendary": false,
   "sub": "标记两个相邻敌人，下一回合禁止它们获得新增益。",
   "art": {
    "night": {
     "art": "cards/night/120-range-lock.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/120-range-lock.svg",
     "extra": null
    }
   }
  },
  {
   "id": 121,
   "name": "事务提交",
   "school": "mysql",
   "cost": 2,
   "type": "技能",
   "rarity": "传说",
   "artKey": "commit",
   "main": "本回合临时数据转为常驻 · 每 2 点抽 1，最多 3 张",
   "effect": "把本回合获得的临时数据转为常驻本场的数据；每转 2 点抽一张，最多三张。",
   "brief": "签字后褪色的铅笔数字变成墨迹",
   "tags": [
    "COMMIT",
    "事务",
    "持久化",
    "临时数据"
   ],
   "fxNight": "左侧灰虚线数字在签字笔划过之后，于右侧凝成发光的实心墨迹数字，底部金印一闪。",
   "fxDay": "铅笔写的浅灰数字被钢笔墨迹重新描实，签名横线落下，金色火漆章盖在右下角。",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "legendary": true,
   "sub": "把本回合获得的临时数据转为常驻本场的数据；每转 2 点抽一张，最多三张。",
   "art": {
    "night": {
     "art": "cards/night/121-commit.svg",
     "extra": "cards/night/121-commit-extra.svg"
    },
    "day": {
     "art": "cards/day/121-commit.svg",
     "extra": "cards/day/121-commit-extra.svg"
    }
   }
  },
  {
   "id": 122,
   "name": "候选组件",
   "school": "spring",
   "cost": 1,
   "type": "能力",
   "rarity": "普通",
   "artKey": "candidate-bean",
   "main": "二选一：本场火力 +1 或装甲 +1（守上限）",
   "effect": "二选一，本场火力 +1 或装甲 +1，遵守加成上限。",
   "brief": "两个芽点共用一只花盆",
   "tags": [
    "@Component",
    "候选",
    "二选一",
    "加成上限"
   ],
   "fxNight": "陶盆里伸出两株幼芽：左芽顶着珊瑚火力星，右芽托着蓝色小盾，两条虚线候选取其一。",
   "fxDay": "一只牛皮花盆两株嫩芽，左贴「火力 +1」、右贴「装甲 +1」两张小签，铅笔圈出其一。",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "legendary": false,
   "sub": "二选一，本场火力 +1 或装甲 +1，遵守加成上限。",
   "art": {
    "night": {
     "art": "cards/night/122-candidate-bean.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/122-candidate-bean.svg",
     "extra": null
    }
   }
  },
  {
   "id": 123,
   "name": "首选装配",
   "school": "spring",
   "cost": 0,
   "type": "技能",
   "rarity": "普通",
   "artKey": "primary-bean",
   "main": "指定 1 组件 · 本轮只攻击生命最低的敌人",
   "effect": "指定一个组件，本轮它只攻击生命最低的敌人。",
   "brief": "一朵压着金星的绿花",
   "tags": [
    "@Primary",
    "首选",
    "集火",
    "最低生命"
   ],
   "fxNight": "翠绿花朵被一朵金色星形镇纸压住花心，星芒余辉化作箭头指向右下的低血标记。",
   "fxDay": "墨线绿花心口压一颗厚金星，铅笔箭头牵向「血最少的那只」。",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "legendary": false,
   "sub": "指定一个组件，本轮它只攻击生命最低的敌人。",
   "art": {
    "night": {
     "art": "cards/night/123-primary-bean.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/123-primary-bean.svg",
     "extra": null
    }
   }
  },
  {
   "id": 124,
   "name": "限定符",
   "school": "spring",
   "cost": 0,
   "type": "技能",
   "rarity": "普通",
   "artKey": "qualifier",
   "main": "标记 1 名敌人 · 本回合组件只追踪它",
   "effect": "标记敌人，本回合的组件只追踪它，手动攻击仍可切换。",
   "brief": "绿线把同名标签牵到唯一插座",
   "tags": [
    "@Qualifier",
    "限定符",
    "追踪",
    "标记"
   ],
   "fxNight": "三枚写着同名的标签悬在左侧，只有一条发光的绿线接到右侧唯一亮起的插座，另两个插座灰暗。",
   "fxDay": "牛皮小牌用绿铅笔线牵到唯一插孔，其余两孔打上浅灰叉，旁注「本回合都追它」。",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "legendary": false,
   "sub": "标记敌人，本回合的组件只追踪它，手动攻击仍可切换。",
   "art": {
    "night": {
     "art": "cards/night/124-qualifier.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/124-qualifier.svg",
     "extra": null
    }
   }
  },
  {
   "id": 125,
   "name": "懒初始化",
   "school": "spring",
   "cost": 1,
   "type": "能力",
   "rarity": "稀有",
   "artKey": "lazy-init",
   "main": "本轮不产组件 · 下次首次用技能时生成 2 个",
   "effect": "本轮不产组件，下次首次使用技能时生成两个。",
   "brief": "种子等到水滴落下才发芽",
   "tags": [
    "@Lazy",
    "懒加载",
    "延迟初始化",
    "首次使用"
   ],
   "fxNight": "一粒种子卧在土上，斜上方一滴发光水珠将落未落，种子上方的芽影只以虚线预告，滴点处才算数。",
   "fxDay": "种子躺在泥土格线上等雨，蓝色水珠用铅笔线牵着，虚线的幼芽旁注「等第一滴水才长」。",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "legendary": false,
   "sub": "本轮不产组件，下次首次使用技能时生成两个。",
   "art": {
    "night": {
     "art": "cards/night/125-lazy-init.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/125-lazy-init.svg",
     "extra": null
    }
   }
  },
  {
   "id": 126,
   "name": "构造参数",
   "school": "spring",
   "cost": 1,
   "type": "能力",
   "rarity": "稀有",
   "artKey": "constructor-args",
   "main": "耗 1 组件 + 2 数据 · 本场扫描 +1，下回合起多抽 1（限一次）",
   "effect": "消耗 1 组件与 2 数据，本场扫描 +1，从下回合开始额外抽一张，限一次。",
   "brief": "两个零件插入构造图纸",
   "tags": [
    "构造器注入",
    "构造参数",
    "扫描",
    "额外抽牌"
   ],
   "fxNight": "蓝格图纸上开着两个凹槽，一枚齿轮与一枚绿色插头正沿虚线滑入槽位，右上扫描星标加一。",
   "fxDay": "蓝晒图纸上的两个卡槽，齿轮与插销用铅笔箭头指示装进去，胶带固定纸角。",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "legendary": false,
   "sub": "消耗 1 组件与 2 数据，本场扫描 +1，从下回合开始额外抽一张，限一次。",
   "art": {
    "night": {
     "art": "cards/night/126-constructor-args.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/126-constructor-args.svg",
     "extra": null
    }
   }
  },
  {
   "id": 127,
   "name": "作用域结束",
   "school": "spring",
   "cost": 0,
   "type": "技能",
   "rarity": "稀有",
   "artKey": "scope-end",
   "main": "撤销自己 1 项临时属性 · 按撤销量抽牌（最多 2）",
   "effect": "撤销自己一项临时属性，按撤销量抽牌，最多两张。",
   "brief": "圈内树叶随边界擦除而落下",
   "tags": [
    "作用域",
    "生命周期",
    "撤销",
    "临时属性"
   ],
   "fxNight": "虚线圆圈边界正在擦除：上缘还亮、下缘变淡，圈内两片叶子正穿过断口飘落，卷起的擦痕像橡皮尾迹。",
   "fxDay": "铅笔画的圆圈缺了一截，圈里的绿叶顺着缺口掉出来，旁注「出圈就撤掉」。",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "legendary": false,
   "sub": "撤销自己一项临时属性，按撤销量抽牌，最多两张。",
   "art": {
    "night": {
     "art": "cards/night/127-scope-end.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/127-scope-end.svg",
     "extra": null
    }
   }
  },
  {
   "id": 128,
   "name": "环绕通知",
   "school": "spring",
   "cost": 2,
   "type": "能力",
   "rarity": "史诗",
   "artKey": "around-advice",
   "main": "下张技能前施加 1 次易伤 · 结算后抽 1",
   "effect": "下张技能前施加 1 次易伤，结算后抽一张。",
   "brief": "两瓣叶子夹住一枚齿轮",
   "tags": [
    "@Around",
    "AOP",
    "环绕通知",
    "前置 / 后置"
   ],
   "fxNight": "两片发光藤叶从左右包住中央齿轮，形成环绕括号；上方前置星标写「前」，下方后置星标写「后」，虚线弧绕过齿轮。",
   "fxDay": "藤蔓画成一对括号把铜齿轮夹在中间，左上贴「前 · 易伤」、右下贴「后 · 抽 1」两张便签。",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "legendary": false,
   "sub": "下张技能前施加 1 次易伤，结算后抽一张。",
   "art": {
    "night": {
     "art": "cards/night/128-around-advice.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/128-around-advice.svg",
     "extra": null
    }
   }
  },
  {
   "id": 129,
   "name": "事件队列",
   "school": "spring",
   "cost": 1,
   "type": "能力",
   "rarity": "史诗",
   "artKey": "event-queue",
   "main": "记录本回合前 2 次得数据 · 回合末每次生成 1 组件",
   "effect": "记录本回合前两次获得数据的事件，回合末每次生成 1 组件。",
   "brief": "种子排队沿水渠进入温室",
   "tags": [
    "ApplicationEvent",
    "事件队列",
    "发布订阅",
    "组件"
   ],
   "fxNight": "一条发光的小水渠从左侧蜿蜒流进薄荷玻璃温室，三粒发光的种子沿线排成一列依次漂入，温室冒出一颗小齿轮。",
   "fxDay": "钢笔水渠从纸边拐进温室小门，三颗种子排在渠里依次进门，门口便签写「先进先出」。",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "legendary": false,
   "sub": "记录本回合前两次获得数据的事件，回合末每次生成 1 组件。",
   "art": {
    "night": {
     "art": "cards/night/129-event-queue.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/129-event-queue.svg",
     "extra": null
    }
   }
  },
  {
   "id": 130,
   "name": "销毁回调",
   "school": "spring",
   "cost": 1,
   "type": "能力",
   "rarity": "史诗",
   "artKey": "destroy-callback",
   "main": "本场下次主动消耗组件时 · 每个回收 1 数据（最多 5）",
   "effect": "本场下一次主动消耗组件时，每个回收 1 数据，最多 5 点。",
   "brief": "拆下的旧叶脉变成蓝色晶片",
   "tags": [
    "@PreDestroy",
    "销毁回调",
    "资源回收",
    "数据"
   ],
   "fxNight": "左侧褪色的旧叶只剩发光叶脉骨架，沿虚线箭头拆解成右侧三枚蓝水晶碎片，碎片间升起数据光点。",
   "fxDay": "干枯的叶脉标本旁摆着几枚天蓝晶片，铅笔箭头与「用完 → 拆件回收」便签。",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "legendary": false,
   "sub": "本场下一次主动消耗组件时，每个回收 1 数据，最多 5 点。",
   "art": {
    "night": {
     "art": "cards/night/130-destroy-callback.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/130-destroy-callback.svg",
     "extra": null
    }
   }
  },
  {
   "id": 131,
   "name": "容器重建",
   "school": "spring",
   "cost": 3,
   "type": "技能",
   "rarity": "传说",
   "artKey": "context-rebuild",
   "main": "重置额外属性与组件 · 按撤销量重分至多 5 点火力 / 装甲（每场一次）",
   "effect": "重置全部额外属性和组件，按撤销量重新分配最多 5 点火力或装甲，本场一次。",
   "brief": "玻璃温室摊成零件图再合拢",
   "tags": [
    "refresh",
    "容器重建",
    "重置",
    "重新分配"
   ],
   "fxNight": "玻璃温室先摊成七块发光线框零件，沿金色弧线重新收拢，合拢瞬间星芒从屋脊炸开。",
   "fxDay": "描图纸上的温室被拆成屋顶、框架、底座几片，铅笔箭头把它们合回一座薄荷玻璃房。",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "legendary": true,
   "sub": "重置全部额外属性和组件，按撤销量重新分配最多 5 点火力或装甲，本场一次。",
   "art": {
    "night": {
     "art": "cards/night/131-context-rebuild.svg",
     "extra": "cards/night/131-context-rebuild-extra.svg"
    },
    "day": {
     "art": "cards/day/131-context-rebuild.svg",
     "extra": "cards/day/131-context-rebuild-extra.svg"
    }
   }
  },
  {
   "id": 132,
   "name": "剩余寿命",
   "school": "redis",
   "cost": 0,
   "type": "技能",
   "rarity": "普通",
   "artKey": "ttl",
   "main": "查看目标毒层 · 若只剩 1 层则补到 3 层",
   "effect": "查看目标中毒层数，若只剩 1 层，补到 3 层。",
   "brief": "一滴紫墨悬在沙漏颈部",
   "tags": [
    "TTL",
    "剩余寿命",
    "倒计时",
    "补毒"
   ],
   "fxNight": "紫晶沙漏的细颈处悬着一滴将落未落的紫墨，下腔只剩一点墨面，瓶颈泛起 TTL 微光。",
   "fxDay": "玻璃沙漏里一滴紫墨卡在颈部，下腔浅薄一层，铅笔注「只剩 1 滴 → 补到 3」。",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "legendary": false,
   "sub": "查看目标中毒层数，若只剩 1 层，补到 3 层。",
   "art": {
    "night": {
     "art": "cards/night/132-ttl.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/132-ttl.svg",
     "extra": null
    }
   }
  },
  {
   "id": 133,
   "name": "惰性过期",
   "school": "redis",
   "cost": 1,
   "type": "技能",
   "rarity": "普通",
   "artKey": "lazy-expire",
   "main": "挂 2 回合标记 · 下次命中才爆 3 层毒，过期则移除",
   "effect": "挂一个两回合标记，下次命中才引爆成 3 层毒，过期则移除。",
   "brief": "封蜡在被触碰时裂开",
   "tags": [
    "惰性过期",
    "Lazy Expire",
    "封蜡",
    "引爆"
   ],
   "fxNight": "一封盖着紫色火漆的信封静静躺着，一枚发光图钉轻触封蜡，裂纹沿蜡面绽开，缝里透出毒光。",
   "fxDay": "牛皮信封上的火漆印被指尖一按裂开几道墨线，便签写「不碰不爆 · 过期就清」。",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "legendary": false,
   "sub": "挂一个两回合标记，下次命中才引爆成 3 层毒，过期则移除。",
   "art": {
    "night": {
     "art": "cards/night/133-lazy-expire.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/133-lazy-expire.svg",
     "extra": null
    }
   }
  },
  {
   "id": 134,
   "name": "集合交集",
   "school": "redis",
   "cost": 1,
   "type": "技能",
   "rarity": "普通",
   "artKey": "sinter",
   "main": "找出手牌与弃牌共有的牌名 · 取回 1 张对应弃牌",
   "effect": "找出手牌与弃牌共有的一种牌名，取回一张对应弃牌。",
   "brief": "重叠圆环夹住同一颗星",
   "tags": [
    "SINTERSTORE",
    "交集",
    "SINTER",
    "取回"
   ],
   "fxNight": "珊瑚环与紫环相交，交叠的叶形区被星辉填满，同一颗金星被两环同时夹在正中。",
   "fxDay": "两枚水彩圆环交叠处托着一颗金箔星，两边的便签分别写「手牌」与「弃牌」。",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "legendary": false,
   "sub": "找出手牌与弃牌共有的一种牌名，取回一张对应弃牌。",
   "art": {
    "night": {
     "art": "cards/night/134-sinter.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/134-sinter.svg",
     "extra": null
    }
   }
  },
  {
   "id": 135,
   "name": "列表左推",
   "school": "redis",
   "cost": 0,
   "type": "技能",
   "rarity": "稀有",
   "artKey": "lpush",
   "main": "把 1 张手牌放到队首 · 抽队尾 1 张",
   "effect": "把手中一张牌放到队首，抽队尾一张牌。",
   "brief": "双头纸轨，一端推入另一端滑出",
   "tags": [
    "LPUSH",
    "RPOP",
    "双端列表",
    "队首 / 队尾"
   ],
   "fxNight": "一条两端开槽的发光纸轨横贯画面，左端红牌被推入、右端蓝牌顺势滑出，三节车厢节点保持线性顺序。",
   "fxDay": "牛皮纸导轨上左塞右滑，珊瑚色与蓝色两张牌带着铅笔速度线，旁注「一头进一头出」。",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "legendary": false,
   "sub": "把手中一张牌放到队首，抽队尾一张牌。",
   "art": {
    "night": {
     "art": "cards/night/135-lpush.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/135-lpush.svg",
     "extra": null
    }
   }
  },
  {
   "id": 136,
   "name": "最近最少使用",
   "school": "redis",
   "cost": 1,
   "type": "技能",
   "rarity": "稀有",
   "artKey": "lru",
   "main": "移出 1 张最久未用的手牌 · 本场不再抽到，抽 2",
   "effect": "移出手中最久未使用的牌，本场不再抽到，随后抽两张。",
   "brief": "最旧邮戳被橡皮擦抹去",
   "tags": [
    "LRU",
    "最近最少使用",
    "淘汰",
    "移出本场"
   ],
   "fxNight": "一枚盖着旧日期的邮戳印正在被淡紫橡皮擦去，擦过处只剩虚线轮廓与飘散的星屑，旁边两张新牌亮起。",
   "fxDay": "牛皮标签上的旧邮戳被粉橡皮擦得只剩半个虚圈，碎屑落在旁，铅笔注「最久没用 → 移出本场」。",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "legendary": false,
   "sub": "移出手中最久未使用的牌，本场不再抽到，随后抽两张。",
   "art": {
    "night": {
     "art": "cards/night/136-lru.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/136-lru.svg",
     "extra": null
    }
   }
  },
  {
   "id": 137,
   "name": "低频淘汰",
   "school": "redis",
   "cost": 1,
   "type": "技能",
   "rarity": "稀有",
   "artKey": "lfu",
   "main": "从弃牌找使用次数最低的 2 张 · 任选 1 张暂时移出，抽 1",
   "effect": "从弃牌中找使用次数最低的两张，任选一张暂时移出，再抽一张。",
   "brief": "计数最少的灯泡被摘下",
   "tags": [
    "LFU",
    "最少使用",
    "计数",
    "淘汰"
   ],
   "fxNight": "一串四枚灯泡悬在灯线上，三枚明亮各带计数刻痕，最左一枚黯淡无光、被虚线挂钩轻轻提走，旁边掉出一张新牌。",
   "fxDay": "纸灯串上三只亮灯泡底部标着计数刻痕，最暗的一只被铅笔箭头摘下，便签写「计数最少 → 先摘它」。",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "legendary": false,
   "sub": "从弃牌中找使用次数最低的两张，任选一张暂时移出，再抽一张。",
   "art": {
    "night": {
     "art": "cards/night/137-lfu.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/137-lfu.svg",
     "extra": null
    }
   }
  },
  {
   "id": 138,
   "name": "延迟队列",
   "school": "redis",
   "cost": 1,
   "type": "技能",
   "rarity": "史诗",
   "artKey": "delay-queue",
   "main": "把 1 张手牌排到 2 回合后免费入手（到达当轮费用为 0）",
   "effect": "把一张手牌排到两回合后免费入手，费用只在到达当轮为零。",
   "brief": "写着时间的纸飞机绕钟飞行",
   "tags": [
    "延迟队列",
    "Delayed Queue",
    "定时",
    "免费"
   ],
   "fxNight": "一只纸飞机载着小钟面沿虚线轨道绕大钟盘旋两圈，机翼上标着「2」，到达处星芒亮起。",
   "fxDay": "紫色纸飞机拖着铅笔轨道线绕钟飞，机身上写「+2 回合」，旁注「到点免费」。",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "legendary": false,
   "sub": "把一张手牌排到两回合后免费入手，费用只在到达当轮为零。",
   "art": {
    "night": {
     "art": "cards/night/138-delay-queue.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/138-delay-queue.svg",
     "extra": null
    }
   }
  },
  {
   "id": 139,
   "name": "位图签到",
   "school": "redis",
   "cost": 1,
   "type": "能力",
   "rarity": "史诗",
   "artKey": "bitmap",
   "main": "本战首次打出不同费用的牌点亮一格 · 0–3 费四格全亮抽 3",
   "effect": "本战每次首次打出不同费用的牌点亮一格，点满 0 至 3 费共四格时抽三张。",
   "brief": "四颗只有亮灭两态的信号灯",
   "tags": [
    "SETBIT",
    "位图",
    "BITCOUNT",
    "签到"
   ],
   "fxNight": "2×2 面板上四盏信号灯分别标着 0、1、2、3：三盏亮着暖金、一盏熄成暗灰，每盏只留亮灭两种状态。",
   "fxDay": "四格仪表箱里三盏灯已点亮、灯丝画成 1，一格尚暗标 0，旁边贴着「全亮 → 抽 3」。",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "legendary": false,
   "sub": "本战每次首次打出不同费用的牌点亮一格，点满 0 至 3 费共四格时抽三张。",
   "art": {
    "night": {
     "art": "cards/night/139-bitmap.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/139-bitmap.svg",
     "extra": null
    }
   }
  },
  {
   "id": 140,
   "name": "原子交换",
   "school": "redis",
   "cost": 1,
   "type": "技能",
   "rarity": "史诗",
   "artKey": "atom-swap",
   "main": "一次性交换 2 名敌人的毒层 · 仅 1 个目标时改为 +1 层毒",
   "effect": "一次性交换两名敌人的毒层，不存在第二个目标时改为增加 1 层毒。",
   "brief": "两只密封墨水瓶同时换位",
   "tags": [
    "原子操作",
    "交换",
    "毒层",
    "单目标回退"
   ],
   "fxNight": "左紫右蓝两只密封墨水瓶被两道交叉的金色弧箭同时托起，瓶塞未开、瓶身同位对调，中间星环一闪。",
   "fxDay": "两只软木塞墨水瓶骑着交叉铅笔箭头互换位置，瓶底拖出速度线，注「同时换 · 不丢不多」。",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "legendary": false,
   "sub": "一次性交换两名敌人的毒层，不存在第二个目标时改为增加 1 层毒。",
   "art": {
    "night": {
     "art": "cards/night/140-atom-swap.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/140-atom-swap.svg",
     "extra": null
    }
   }
  },
  {
   "id": 141,
   "name": "时间轮",
   "school": "redis",
   "cost": 3,
   "type": "技能",
   "rarity": "传说",
   "artKey": "time-wheel",
   "main": "未来三回合：依次 抽 2 → 能量 +1 → 所有敌人中毒 +2（每场一次）",
   "effect": "未来三回合依次触发抽两张、能量 +1、所有敌人中毒 +2，本场一次。",
   "brief": "三格紫色转盘，每格一枚任务签",
   "tags": [
    "时间轮",
    "Timing Wheel",
    "定时调度",
    "三回合"
   ],
   "fxNight": "紫色三格转盘由外圈刻度驱动，三格各钉一枚任务签（抽牌 / 能量 / 毒），指针正滑向第一格，三颗未来刻点依次点亮。",
   "fxDay": "描图纸剪出的三格紫转盘，三枚牛皮任务签用金钉固定，铅笔箭头标出「第 1 / 2 / 3 回合」。",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "legendary": true,
   "sub": "未来三回合依次触发抽两张、能量 +1、所有敌人中毒 +2，本场一次。",
   "art": {
    "night": {
     "art": "cards/night/141-time-wheel.svg",
     "extra": "cards/night/141-time-wheel-extra.svg"
    },
    "day": {
     "art": "cards/day/141-time-wheel.svg",
     "extra": "cards/day/141-time-wheel-extra.svg"
    }
   }
  },
  {
   "id": 142,
   "name": "边注",
   "school": "common",
   "cost": 0,
   "type": "技能",
   "rarity": "普通",
   "artKey": "margin-note",
   "main": "标记刚答过的一题 · 战后入回顾清单 · 抽 1（每战一次）",
   "effect": "标记刚答过的一道题，战后加入回顾清单，抽一张，每战一次。",
   "brief": "页边贴着小小金色问号，主动回忆",
   "tags": [
    "边注",
    "主动回忆",
    "回顾清单",
    "每战一次"
   ],
   "fxNight": "墨色书页右缘贴着一枚发光的金色问号签，红丝线从题干牵到页边，角上闪出一粒勾选星。",
   "fxDay": "米色书页页边贴一张圆问号贴纸，红铅笔从题干画弧指到页边，旁注「课后回顾」。",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "legendary": false,
   "sub": "标记刚答过的一道题，战后加入回顾清单，抽一张，每战一次。",
   "art": {
    "night": {
     "art": "cards/night/142-margin-note.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/142-margin-note.svg",
     "extra": null
    }
   }
  },
  {
   "id": 143,
   "name": "校对",
   "school": "common",
   "cost": 1,
   "type": "技能",
   "rarity": "普通",
   "artKey": "proofread",
   "main": "抽 1 道错题 · 答对回收 1 张普通弃牌（无错题则正常出题并抽 1）",
   "effect": "从本局错题抽一道，答对回收一张普通弃牌，无错题则正常出题并抽牌。",
   "brief": "红笔把错字圈进放大镜，纠错学习",
   "tags": [
    "错题",
    "纠错",
    "回收",
    "普通弃牌"
   ],
   "fxNight": "暗色稿纸上一处红色叉号被金框放大镜圈住，镜中变成一枚亮起的对勾，右下返回的弃牌带着回弧。",
   "fxDay": "米色稿纸上红笔圈住错处，放大镜把圈内放大成一枚对勾，便签写「答对 → 取回一张」。",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "legendary": false,
   "sub": "从本局错题抽一道，答对回收一张普通弃牌，无错题则正常出题并抽牌。",
   "art": {
    "night": {
     "art": "cards/night/143-proofread.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/143-proofread.svg",
     "extra": null
    }
   }
  },
  {
   "id": 144,
   "name": "抽样",
   "school": "common",
   "cost": 1,
   "type": "技能",
   "rarity": "普通",
   "artKey": "sample",
   "main": "展示 3 张手牌 · 选 1 入手 · 其余洗回",
   "effect": "随机展示三张牌，选一张入手，其余洗回。",
   "brief": "从星砂瓶里舀出三颗星，抽样与总体",
   "tags": [
    "抽样",
    "随机",
    "三选一",
    "洗回"
   ],
   "fxNight": "星砂瓶里舀起三张星点卡片摊在右上，两粒星被虚线引回瓶中洗回，只留下一张金边卡。",
   "fxDay": "玻璃瓶盛着金砂，小勺舀出三张画星的小卡，两条铅笔虚线把其中两张送回瓶口。",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "legendary": false,
   "sub": "随机展示三张牌，选一张入手，其余洗回。",
   "art": {
    "night": {
     "art": "cards/night/144-sample.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/144-sample.svg",
     "extra": null
    }
   }
  },
  {
   "id": 145,
   "name": "交换律",
   "school": "common",
   "cost": 0,
   "type": "技能",
   "rarity": "稀有",
   "artKey": "commutate",
   "main": "交换额外火力与额外装甲 · 基础属性不变",
   "effect": "交换额外火力和额外装甲，基础属性不变。",
   "brief": "两只等大的金色托盘，交换变量",
   "tags": [
    "交换律",
    "交换",
    "额外属性",
    "基础不变"
   ],
   "fxNight": "等大的两只金盘各盛一颗珊瑚火力星与一面蓝盾，交叉金弧把两团光互换位置，底座锁着「基础」。",
   "fxDay": "两只金箔托盘分别托着火苗牌与盾牌，铅笔交叉箭头把它们对调，底下一行小注「基础值不动」。",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "legendary": false,
   "sub": "交换额外火力和额外装甲，基础属性不变。",
   "art": {
    "night": {
     "art": "cards/night/145-commutate.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/145-commutate.svg",
     "extra": null
    }
   }
  },
  {
   "id": 146,
   "name": "断点续读",
   "school": "common",
   "cost": 1,
   "type": "技能",
   "rarity": "稀有",
   "artKey": "bookmark-resume",
   "main": "标记 1 张手牌位置 · 下轮放回原位并减 1 费",
   "effect": "标记手牌位置，下轮把一张保留牌放回该位置并减 1 费。",
   "brief": "书脊上的燕尾书签，保存执行位置",
   "tags": [
    "书签",
    "断点",
    "恢复位置",
    "减费"
   ],
   "fxNight": "皮面书脊上一枚珊瑚燕尾书签闪闪发光，金虚线在书脊刻出一个卡位，回旋箭头把书签送回原位并亮起「-1」。",
   "fxDay": "牛皮书脊夹着红色燕尾丝带，铅笔画出的空卡位旁有回旋箭头与「-1 费」小签。",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "legendary": false,
   "sub": "标记手牌位置，下轮把一张保留牌放回该位置并减 1 费。",
   "art": {
    "night": {
     "art": "cards/night/146-bookmark-resume.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/146-bookmark-resume.svg",
     "extra": null
    }
   }
  },
  {
   "id": 147,
   "name": "最小代价",
   "school": "common",
   "cost": 1,
   "type": "技能",
   "rarity": "稀有",
   "artKey": "min-cost",
   "main": "看手中费用最低的 2 张 · 选 1 张本轮免费打出",
   "effect": "查看手中费用最低的两张，选一张本轮免费打出。",
   "brief": "两条标有权重的山路，局部贪心选择",
   "tags": [
    "最小代价",
    "贪心",
    "免费打出",
    "二选一"
   ],
   "fxNight": "两座薄荷色山丘各伸出一条带费用签的山路，左侧较矮的那条被红丝线一路牵到山顶免费的亮星。",
   "fxDay": "两座水彩小山，两条铅笔山路各挂一枚费用牌，红铅笔圈住较低的一条，山顶插着「免费」金旗。",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "legendary": false,
   "sub": "查看手中费用最低的两张，选一张本轮免费打出。",
   "art": {
    "night": {
     "art": "cards/night/147-min-cost.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/147-min-cost.svg",
     "extra": null
    }
   }
  },
  {
   "id": 148,
   "name": "二分定位",
   "school": "common",
   "cost": 1,
   "type": "技能",
   "rarity": "史诗",
   "artKey": "binary-search",
   "main": "从按费用排好的牌库预览里选 1 个费用 · 取回 1 张相符牌",
   "effect": "从按费用排列的牌库预览中选一个费用，取回一张相符牌。",
   "brief": "每次对折缩小一半纸面，有序是前提",
   "tags": [
    "二分查找",
    "有序",
    "折半",
    "取回"
   ],
   "fxNight": "七张按费用排好的小牌一字排开，珊瑚 / 金 / 薄荷三道括号逐层减半，聚光落在中间费用为 2 的那张。",
   "fxDay": "按 0 到 5 排好的七张小卡上，三道铅笔括号把范围对半折小，红圈圈住费用 2 的取回目标。",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "legendary": false,
   "sub": "从按费用排列的牌库预览中选一个费用，取回一张相符牌。",
   "art": {
    "night": {
     "art": "cards/night/148-binary-search.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/148-binary-search.svg",
     "extra": null
    }
   }
  },
  {
   "id": 149,
   "name": "滑动窗口",
   "school": "common",
   "cost": 1,
   "type": "能力",
   "rarity": "史诗",
   "artKey": "sliding-window",
   "main": "跟踪最近 3 张出牌 · 三张系别各异就抽 1（每回合至多 2 次）",
   "effect": "跟踪最近三张出牌，每次三张系别各异就抽一张，每回合最多两次。",
   "brief": "三格镂空尺沿纸带滑动",
   "tags": [
    "滑动窗口",
    "最近三张",
    "系别各异",
    "每回合两次"
   ],
   "fxNight": "一条六格纸带排着四系色块，金色三窗尺框住三格互不相同的系别，尺外两道箭头左右滑动，右侧亮起抽牌星。",
   "fxDay": "铅笔纸带分成六格涂上四色，牛皮三格镂空尺套住三格，左右箭头表示滑动，旁注「每格只留最近三张」。",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "legendary": false,
   "sub": "跟踪最近三张出牌，每次三张系别各异就抽一张，每回合最多两次。",
   "art": {
    "night": {
     "art": "cards/night/149-sliding-window.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/149-sliding-window.svg",
     "extra": null
    }
   }
  },
  {
   "id": 150,
   "name": "状态快照",
   "school": "common",
   "cost": 2,
   "type": "技能",
   "rarity": "史诗",
   "artKey": "snapshot",
   "main": "记录当前额外属性 · 下回合开始恢复记录值（每场一次）",
   "effect": "记录当前额外属性，下回合开始恢复记录值。本场一次，不复制生命、能量或牌。",
   "brief": "透明幻灯片覆盖战机仪表盘",
   "tags": [
    "快照",
    "恢复",
    "额外属性",
    "每场一次"
   ],
   "fxNight": "透明蓝幻灯片覆上仪表盘，两枚指针被定格成发光虚影，右上回旋箭头指向下回合，底色小字「不带走生命与牌」。",
   "fxDay": "一张描图纸幻灯叠在仪表盘上，抄下两枚指针位置，回旋铅笔箭头旁注「下回合开始恢复原值」。",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "legendary": false,
   "sub": "记录当前额外属性，下回合开始恢复记录值。本场一次，不复制生命、能量或牌。",
   "art": {
    "night": {
     "art": "cards/night/150-snapshot.svg",
     "extra": null
    },
    "day": {
     "art": "cards/day/150-snapshot.svg",
     "extra": null
    }
   }
  },
  {
   "id": 151,
   "name": "终章索引",
   "school": "common",
   "cost": 3,
   "type": "技能",
   "rarity": "传说",
   "artKey": "final-index",
   "main": "从已用四系各选 1 张普通弃牌放牌顶 · 按点选顺序抽 2（每场一次）",
   "effect": "从本战已用的四个知识系各选一张普通弃牌放到牌顶，按点选顺序抽两张，本场一次。",
   "brief": "四种书签展开成整张航线，倒排索引由标签找到原文",
   "tags": [
    "倒排索引",
    "终章",
    "四系",
    "按序抽牌"
   ],
   "fxNight": "四枚书签（珊瑚 / 蓝 / 薄荷 / 紫）从书脊向四方展开成一张航线，倒排索引的发光标签线把每枚书签连回原文，航线尽头亮起终章金星。",
   "fxDay": "四张彩签钉在航线图四角，红铅笔把标签逐条牵回原文卡，航线末端盖着一枚「终章」金印。",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "legendary": true,
   "sub": "从本战已用的四个知识系各选一张普通弃牌放到牌顶，按点选顺序抽两张，本场一次。",
   "art": {
    "night": {
     "art": "cards/night/151-final-index.svg",
     "extra": "cards/night/151-final-index-extra.svg"
    },
    "day": {
     "art": "cards/day/151-final-index.svg",
     "extra": "cards/day/151-final-index-extra.svg"
    }
   }
  }
 ],
 "relics": [
  {
   "id": "dawn-cup",
   "name": "晨光杯",
   "school": "common",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "outline": "杯口浮着半颗太阳",
   "trigger": "开战时，半颗太阳从杯口升起",
   "know": "像程序启动时注入初值",
   "files": {
    "night": {
     "32": "relics/night/dawn-cup-32.svg",
     "128": "relics/night/dawn-cup-128.svg"
    },
    "day": {
     "32": "relics/day/dawn-cup-32.svg",
     "128": "relics/day/dawn-cup-128.svg"
    }
   }
  },
  {
   "id": "pulse-keyboard",
   "name": "脉冲键盘",
   "school": "java",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "outline": "五枚高低错落的键帽",
   "trigger": "每出一张亮一格，第五格弹起后归零",
   "know": "取模：五格循环计数",
   "files": {
    "night": {
     "32": "relics/night/pulse-keyboard-32.svg",
     "128": "relics/night/pulse-keyboard-128.svg"
    },
    "day": {
     "32": "relics/day/pulse-keyboard-32.svg",
     "128": "relics/day/pulse-keyboard-128.svg"
    }
   }
  },
  {
   "id": "iso-pod",
   "name": "隔离舱",
   "school": "spring",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "outline": "两片透明蛋壳扣合",
   "trigger": "开战时，密封边缘紧扣",
   "know": "像独立作用域，内外互不可见",
   "files": {
    "night": {
     "32": "relics/night/iso-pod-32.svg",
     "128": "relics/night/iso-pod-128.svg"
    },
    "day": {
     "32": "relics/day/iso-pod-32.svg",
     "128": "relics/day/iso-pod-128.svg"
    }
   }
  },
  {
   "id": "memory-chip",
   "name": "记忆芯片",
   "school": "mysql",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "outline": "金手指上长出一片叶子",
   "trigger": "触发回复时，点亮一道存储轨迹",
   "know": "记忆即写入与读取",
   "files": {
    "night": {
     "32": "relics/night/memory-chip-32.svg",
     "128": "relics/night/memory-chip-128.svg"
    },
    "day": {
     "32": "relics/day/memory-chip-32.svg",
     "128": "relics/day/memory-chip-128.svg"
    }
   }
  },
  {
   "id": "debug-mirror",
   "name": "调试镜",
   "school": "java",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "outline": "圆镜内有一枚小叉",
   "trigger": "触发时，镜中的叉被擦掉，留下两条路径",
   "know": "擦除一个错误分支",
   "files": {
    "night": {
     "32": "relics/night/debug-mirror-32.svg",
     "128": "relics/night/debug-mirror-128.svg"
    },
    "day": {
     "32": "relics/day/debug-mirror-32.svg",
     "128": "relics/day/debug-mirror-128.svg"
    }
   }
  },
  {
   "id": "branch-core",
   "name": "分支核心",
   "school": "spring",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "outline": "三叉树枝包住骰形晶石",
   "trigger": "开局时分出一片纸叶飞向手牌",
   "know": "分支：同一处起点走向不同路径",
   "files": {
    "night": {
     "32": "relics/night/branch-core-32.svg",
     "128": "relics/night/branch-core-128.svg"
    },
    "day": {
     "32": "relics/day/branch-core-32.svg",
     "128": "relics/day/branch-core-128.svg"
    }
   }
  },
  {
   "id": "navi-compass",
   "name": "导航仪",
   "school": "mysql",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "outline": "有缺口的罗盘",
   "trigger": "回合开始时，指针归北",
   "know": "周期任务：每到整轮回到原点",
   "files": {
    "night": {
     "32": "relics/night/navi-compass-32.svg",
     "128": "relics/night/navi-compass-128.svg"
    },
    "day": {
     "32": "relics/day/navi-compass-32.svg",
     "128": "relics/day/navi-compass-128.svg"
    }
   }
  },
  {
   "id": "rubber-duck",
   "name": "橡皮鸭",
   "school": "common",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "outline": "鸭嘴夹一张便签",
   "trigger": "答错时，便签翻到背面",
   "know": "提醒复述错误原因，像小黄鸭调试法",
   "files": {
    "night": {
     "32": "relics/night/rubber-duck-32.svg",
     "128": "relics/night/rubber-duck-128.svg"
    },
    "day": {
     "32": "relics/day/rubber-duck-32.svg",
     "128": "relics/day/rubber-duck-128.svg"
    }
   }
  },
  {
   "id": "mini-db",
   "name": "数据库",
   "school": "mysql",
   "schoolName": "MySQL",
   "schoolTitle": "深蓝档案",
   "outline": "三层圆筒抽屉",
   "trigger": "触发时，四枚蓝色索引片逐一入槽",
   "know": "索引与分层存储",
   "files": {
    "night": {
     "32": "relics/night/mini-db-32.svg",
     "128": "relics/night/mini-db-128.svg"
    },
    "day": {
     "32": "relics/day/mini-db-32.svg",
     "128": "relics/day/mini-db-128.svg"
    }
   }
  },
  {
   "id": "micro-hangar",
   "name": "微型机库",
   "school": "spring",
   "schoolName": "Spring",
   "schoolTitle": "翡翠织界",
   "outline": "火柴盒形折叠机库",
   "trigger": "开盖放出一个组件",
   "know": "像实例化：盖开时对象才出现",
   "files": {
    "night": {
     "32": "relics/night/micro-hangar-32.svg",
     "128": "relics/night/micro-hangar-128.svg"
    },
    "day": {
     "32": "relics/day/micro-hangar-32.svg",
     "128": "relics/day/micro-hangar-128.svg"
    }
   }
  },
  {
   "id": "light-blade",
   "name": "光刃",
   "school": "java",
   "schoolName": "Java",
   "schoolTitle": "赤焰星轨",
   "outline": "单斜面透明裁纸刀",
   "trigger": "命中时，刃口扫过一条加粗线",
   "know": "一击斩断：命中结算的瞬间",
   "files": {
    "night": {
     "32": "relics/night/light-blade-32.svg",
     "128": "relics/night/light-blade-128.svg"
    },
    "day": {
     "32": "relics/day/light-blade-32.svg",
     "128": "relics/day/light-blade-128.svg"
    }
   }
  },
  {
   "id": "reflect-mirror",
   "name": "反射镜",
   "school": "redis",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "outline": "一面六角折镜",
   "trigger": "护盾亮起时，折出第二圈细边",
   "know": "反射：把一份效果折回自身",
   "files": {
    "night": {
     "32": "relics/night/reflect-mirror-32.svg",
     "128": "relics/night/reflect-mirror-128.svg"
    },
    "day": {
     "32": "relics/day/reflect-mirror-32.svg",
     "128": "relics/day/reflect-mirror-128.svg"
    }
   }
  },
  {
   "id": "repair-bee",
   "name": "维修蜂",
   "school": "common",
   "schoolName": "星海通用",
   "schoolTitle": "琥珀金",
   "outline": "带扳手尾针的小蜜蜂",
   "trigger": "战后缝补裂口",
   "know": "像收尾清理：把残局补好",
   "files": {
    "night": {
     "32": "relics/night/repair-bee-32.svg",
     "128": "relics/night/repair-bee-128.svg"
    },
    "day": {
     "32": "relics/day/repair-bee-32.svg",
     "128": "relics/day/repair-bee-128.svg"
    }
   }
  },
  {
   "id": "fusion-furnace",
   "name": "聚变炉",
   "school": "redis",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "outline": "两个相向旋转的半圆",
   "trigger": "每轮合成一个能量点",
   "know": "聚变：两份燃料合成一份能量",
   "files": {
    "night": {
     "32": "relics/night/fusion-furnace-32.svg",
     "128": "relics/night/fusion-furnace-128.svg"
    },
    "day": {
     "32": "relics/day/fusion-furnace-32.svg",
     "128": "relics/day/fusion-furnace-128.svg"
    }
   }
  },
  {
   "id": "overclock-meter",
   "name": "超频仪",
   "school": "redis",
   "schoolName": "Redis",
   "schoolTitle": "紫电回响",
   "outline": "多出一根秒针的表盘",
   "trigger": "快针提前一格，送出额外手牌",
   "know": "超频：把下一拍提前到现在",
   "files": {
    "night": {
     "32": "relics/night/overclock-meter-32.svg",
     "128": "relics/night/overclock-meter-128.svg"
    },
    "day": {
     "32": "relics/day/overclock-meter-32.svg",
     "128": "relics/day/overclock-meter-128.svg"
    }
   }
  }
 ]
};
