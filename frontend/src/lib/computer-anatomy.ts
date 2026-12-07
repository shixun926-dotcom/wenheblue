/**
 * 计算机组成交互实验的数据层。
 *
 * 每个部件有两套坐标：home 是装机状态下的位置，away 是拆解后的位置。
 * 组件只负责在两者之间做插值/过渡，所有几何与文案都在这里维护。
 */

export type DeviceId = 'desktop' | 'laptop'
export type GroupId = 'core' | 'memory' | 'storage' | 'thermal' | 'power' | 'io' | 'structure'

export type ShapeId =
  | 'frame'
  | 'board'
  | 'chip'
  | 'cooler'
  | 'ram'
  | 'gpu'
  | 'ssd'
  | 'hdd'
  | 'psu'
  | 'fan'
  | 'battery'
  | 'screen'
  | 'keyboard'
  | 'trackpad'
  | 'speaker'
  | 'wifi'
  | 'cable'
  | 'mouse'
  | 'webcam'
  | 'powerboard'

export interface Localized {
  zh: string
  en: string
}

export interface Point {
  x: number
  y: number
}

export interface AnatomyPart {
  id: string
  /** 装配顺序编号，也用于图上的序号标记 */
  index: number
  name: Localized
  subtitle: Localized
  group: GroupId
  shape: ShapeId
  home: Point
  away: Point
  w: number
  h: number
  /** 拆解状态下的缩放，尺寸过大的部件靠它适配网格 */
  awayScale?: number
  /** 拆解后仍留在原位的参考件（机箱 / 外壳） */
  anchor?: boolean
  specs: Localized
  role: Localized
  note: Localized
}

export const DEVICE_META: Record<DeviceId, { name: Localized; desc: Localized; badge: Localized }> = {
  desktop: {
    name: { zh: '台式机', en: 'Desktop' },
    desc: {
      zh: '模块独立、易于扩展：每一类部件都可以单独更换，是理解计算机组成最直观的形态。',
      en: 'Independent, expandable modules: every part can be replaced on its own, making it the clearest way to learn computer anatomy.'
    },
    badge: { zh: '塔式机箱 · 17 个部件', en: 'Tower case · 17 parts' }
  },
  laptop: {
    name: { zh: '笔记本', en: 'Laptop' },
    desc: {
      zh: '高度集成的整机：主板、内存、存储与散热被压缩进一块手掌大小的区域，拆装顺序比台式机更讲究。',
      en: 'A highly integrated system: board, memory, storage and cooling are packed into a palm-sized area, so disassembly order matters much more.'
    },
    badge: { zh: '轻薄本 · 16 个部件', en: 'Ultrabook · 16 parts' }
  }
}

export const GROUP_META: Record<GroupId, { name: Localized; tone: string }> = {
  core: { name: { zh: '计算核心', en: 'Compute' }, tone: '#7fd3e6' },
  memory: { name: { zh: '内存', en: 'Memory' }, tone: '#b9d38b' },
  storage: { name: { zh: '存储', en: 'Storage' }, tone: '#9dc4e8' },
  thermal: { name: { zh: '散热', en: 'Cooling' }, tone: '#f2a97e' },
  power: { name: { zh: '供电', en: 'Power' }, tone: '#f2c45c' },
  io: { name: { zh: '外设与接口', en: 'I/O' }, tone: '#c3aee0' },
  structure: { name: { zh: '结构件', en: 'Chassis' }, tone: '#a9b2c1' }
}

export const GROUP_ORDER: GroupId[] = ['core', 'memory', 'storage', 'thermal', 'power', 'io', 'structure']

// ——————————————————————————— 台式机 ———————————————————————————

const desktopParts: AnatomyPart[] = [
  {
    id: 'dt-case',
    index: 1,
    name: { zh: '机箱', en: 'Case' },
    subtitle: { zh: 'CHASSIS', en: 'CHASSIS' },
    group: 'structure',
    shape: 'frame',
    home: { x: 460, y: 330 },
    away: { x: 460, y: 330 },
    w: 250,
    h: 400,
    anchor: true,
    specs: { zh: 'ATX / Micro-ATX / ITX', en: 'ATX / Micro-ATX / ITX' },
    role: {
      zh: '机箱是所有部件的物理载体。它提供主板托盘、电源仓、硬盘位和扩展卡插槽，同时负责风道组织、电磁屏蔽与防尘。',
      en: 'The case is the physical carrier for every component. It provides the board tray, power bay, drive mounts and expansion slots, while shaping airflow, shielding EMI and keeping dust out.'
    },
    note: {
      zh: '拆机第一步是卸下侧板。图中机箱保持半透明，作为其他部件的装配参照。',
      en: 'The first step is removing the side panel. It is kept translucent here as a reference for where everything mounts.'
    }
  },
  {
    id: 'dt-board',
    index: 2,
    name: { zh: '主板', en: 'Motherboard' },
    subtitle: { zh: 'MAINBOARD', en: 'MAINBOARD' },
    group: 'core',
    shape: 'board',
    home: { x: 440, y: 280 },
    away: { x: 370, y: 250 },
    w: 180,
    h: 170,
    awayScale: 0.78,
    specs: { zh: 'CPU 插槽 · 内存槽 · PCIe · 芯片组', en: 'CPU socket · DIMM slots · PCIe · chipset' },
    role: {
      zh: '主板是各个部件之间的通信 backbone：CPU、内存、显卡和硬盘都插在它上面，由芯片组协调数据流向。供电模块则把电源的 12V 转换成 CPU 需要的精确电压。',
      en: 'The motherboard is the communication backbone: CPU, memory, graphics and storage all plug into it, with the chipset coordinating data flow. Its VRM converts 12V from the PSU into the precise voltages the CPU needs.'
    },
    note: {
      zh: '主板的 PCB 通常是 4–8 层，走线越短、供电相数越多，高频稳定性越好。',
      en: 'Boards use 4–8 PCB layers. Shorter traces and more power phases generally mean better high-frequency stability.'
    }
  },
  {
    id: 'dt-cpu',
    index: 3,
    name: { zh: '处理器', en: 'CPU' },
    subtitle: { zh: 'PROCESSOR', en: 'PROCESSOR' },
    group: 'core',
    shape: 'chip',
    home: { x: 400, y: 215 },
    away: { x: 150, y: 90 },
    w: 70,
    h: 70,
    specs: { zh: '多核 · 三级缓存 · 集成内存控制器', en: 'Multi-core · L3 cache · integrated memory controller' },
    role: {
      zh: 'CPU 执行指令、处理分支与整数/浮点运算，是整台机器的调度中心。核心数决定并行能力，主频和 IPC 决定单线程速度。',
      en: 'The CPU executes instructions and handles branch, integer and floating-point work — the machine’s scheduling centre. Core count decides parallelism; clock and IPC decide single-thread speed.'
    },
    note: {
      zh: '安装时对准三角标记，切勿触碰针脚或触点；散热器压合要均匀。',
      en: 'Align the triangle marker, never touch pins or contacts, and mount the cooler with even pressure.'
    }
  },
  {
    id: 'dt-cooler',
    index: 4,
    name: { zh: 'CPU 散热器', en: 'CPU Cooler' },
    subtitle: { zh: 'HEATSINK', en: 'HEATSINK' },
    group: 'thermal',
    shape: 'cooler',
    home: { x: 415, y: 235 },
    away: { x: 370, y: 90 },
    w: 115,
    h: 115,
    specs: { zh: '风冷塔式 / 一体式水冷', en: 'Air tower / all-in-one liquid' },
    role: {
      zh: '散热器把 CPU 产生的热量传导到鳍片，再由风扇带走。散热能力直接决定 CPU 能否长时间维持睿频。',
      en: 'The cooler conducts CPU heat into fins and the fan carries it away. Cooling capacity determines how long the CPU can sustain boost clocks.'
    },
    note: {
      zh: '硅脂只是填补微小缝隙，涂得越厚反而越差；一般 2–3 年需要更换。',
      en: 'Thermal paste only fills microscopic gaps — thicker is worse. Replace it roughly every 2–3 years.'
    }
  },
  {
    id: 'dt-ram',
    index: 5,
    name: { zh: '内存条', en: 'RAM' },
    subtitle: { zh: 'DIMM', en: 'DIMM' },
    group: 'memory',
    shape: 'ram',
    home: { x: 505, y: 190 },
    away: { x: 590, y: 90 },
    w: 130,
    h: 32,
    specs: { zh: 'DDR4 / DDR5 · 双通道', en: 'DDR4 / DDR5 · dual channel' },
    role: {
      zh: '内存是 CPU 的临时工作台，存放正在运行的程序和数据。断电后内容清空，速度远快于硬盘但容量小得多。',
      en: 'RAM is the CPU’s temporary workbench, holding running programs and data. It is wiped on power-off: far faster than storage, but much smaller.'
    },
    note: {
      zh: '插到主板建议的 A2/B2 槽位才能开启双通道；金手指不要用手直接摸。',
      en: 'Use the recommended A2/B2 slots for dual channel, and avoid touching the gold contacts.'
    }
  },
  {
    id: 'dt-wifi',
    index: 6,
    name: { zh: '无线网卡', en: 'Wi-Fi Card' },
    subtitle: { zh: 'WIRELESS', en: 'WIRELESS' },
    group: 'io',
    shape: 'wifi',
    home: { x: 520, y: 160 },
    away: { x: 810, y: 90 },
    w: 78,
    h: 30,
    specs: { zh: 'PCIe / M.2 · 2.4 / 5 / 6 GHz', en: 'PCIe / M.2 · 2.4 / 5 / 6 GHz' },
    role: {
      zh: '无线网卡负责 Wi-Fi 与蓝牙通信，通过 PCIe 或 M.2 接口连到主板，天线则引出到机箱外部。',
      en: 'The wireless card handles Wi-Fi and Bluetooth over PCIe or M.2, with antennas routed outside the case.'
    },
    note: {
      zh: '天线务必拧牢并展开，否则信号强度会明显下降，即便网卡规格很高。',
      en: 'Fasten and spread the antennas: loose antennas sharply reduce signal regardless of card specifications.'
    }
  },
  {
    id: 'dt-gpu',
    index: 7,
    name: { zh: '显卡', en: 'Graphics Card' },
    subtitle: { zh: 'GPU', en: 'GPU' },
    group: 'core',
    shape: 'gpu',
    home: { x: 450, y: 375 },
    away: { x: 150, y: 250 },
    w: 190,
    h: 62,
    awayScale: 0.88,
    specs: { zh: 'PCIe x16 · 显存 · 独立供电', en: 'PCIe x16 · VRAM · auxiliary power' },
    role: {
      zh: '显卡承担图形渲染与并行计算。GPU 拥有成千上万个轻量核心，适合图像、视频编码和 AI 推理这类高并行任务。',
      en: 'The graphics card renders images and runs parallel workloads. Its thousands of lightweight cores suit graphics, video encoding and AI inference.'
    },
    note: {
      zh: '独立显卡必须插在 CPU 直连的 PCIe x16 插槽，并接好 8pin / 12VHPWR 供电。',
      en: 'Seat it in the CPU-connected PCIe x16 slot and connect the 8-pin / 12VHPWR power cable.'
    }
  },
  {
    id: 'dt-ssd',
    index: 8,
    name: { zh: '固态硬盘', en: 'M.2 SSD' },
    subtitle: { zh: 'NVME', en: 'NVME' },
    group: 'storage',
    shape: 'ssd',
    home: { x: 490, y: 300 },
    away: { x: 590, y: 250 },
    w: 100,
    h: 30,
    specs: { zh: 'M.2 2280 · PCIe 4.0 / 5.0', en: 'M.2 2280 · PCIe 4.0 / 5.0' },
    role: {
      zh: '固态硬盘用闪存颗粒保存数据，没有机械结构，随机读写延迟极低。M.2 版本直接插在主板上，走 PCIe 通道。',
      en: 'SSDs store data in flash memory with no moving parts, giving extremely low random latency. M.2 drives plug directly into the board over PCIe.'
    },
    note: {
      zh: '注意 M-key 与 B+M key 的插槽缺口位置，并且确认主板支持对应 PCIe 代际。',
      en: 'Check the M-key / B+M-key notch and confirm the board supports the drive’s PCIe generation.'
    }
  },
  {
    id: 'dt-hdd',
    index: 9,
    name: { zh: '机械硬盘', en: 'Hard Drive' },
    subtitle: { zh: 'HDD', en: 'HDD' },
    group: 'storage',
    shape: 'hdd',
    home: { x: 505, y: 450 },
    away: { x: 810, y: 250 },
    w: 130,
    h: 64,
    specs: { zh: '3.5 英寸 · SATA · 5400 / 7200 rpm', en: '3.5-inch · SATA · 5400 / 7200 rpm' },
    role: {
      zh: '机械硬盘靠磁头在高速旋转的盘片上读写数据。单位容量成本低，适合冷数据与大文件归档，但怕震动。',
      en: 'A hard drive reads and writes with heads over spinning platters. Its cost per terabyte is low, which suits archives and cold data — but it dislikes vibration.'
    },
    note: {
      zh: '工作时不要移动机箱；长期存放前先正常卸载，避免磁头落在数据区。',
      en: 'Do not move the case while it is running, and eject normally before long-term storage so the heads park safely.'
    }
  },
  {
    id: 'dt-front-fan',
    index: 10,
    name: { zh: '前进风扇', en: 'Intake Fan' },
    subtitle: { zh: 'INTAKE', en: 'INTAKE' },
    group: 'thermal',
    shape: 'fan',
    home: { x: 370, y: 290 },
    away: { x: 150, y: 410 },
    w: 100,
    h: 100,
    specs: { zh: '120 / 140 mm · PWM', en: '120 / 140 mm · PWM' },
    role: {
      zh: '前进风扇把冷空气送入机箱，形成从前往后的风道。它决定显卡与硬盘能否获得足够的冷却气流。',
      en: 'The intake fan pulls cool air in and establishes front-to-back airflow, determining whether the GPU and drives get enough cooling.'
    },
    note: {
      zh: '进风量应略大于排风量，形成正压，能减少从缝隙吸入的灰尘。',
      en: 'Slight positive pressure — intake a little higher than exhaust — reduces dust drawn through gaps.'
    }
  },
  {
    id: 'dt-rear-fan',
    index: 11,
    name: { zh: '后排风扇', en: 'Exhaust Fan' },
    subtitle: { zh: 'EXHAUST', en: 'EXHAUST' },
    group: 'thermal',
    shape: 'fan',
    home: { x: 535, y: 215 },
    away: { x: 370, y: 410 },
    w: 82,
    h: 82,
    specs: { zh: '120 mm · PWM', en: '120 mm · PWM' },
    role: {
      zh: '后排风扇把 CPU 与主板供电区域的热空气排出机箱，避免热量在箱体内积聚。',
      en: 'The exhaust fan removes hot air from the CPU and VRM area so heat does not accumulate inside the case.'
    },
    note: {
      zh: '顺风管路的朝向安装：通常正面进风、背面与顶部出风。',
      en: 'Follow the airflow path: front in, rear and top out.'
    }
  },
  {
    id: 'dt-psu',
    index: 12,
    name: { zh: '电源', en: 'Power Supply' },
    subtitle: { zh: 'PSU', en: 'PSU' },
    group: 'power',
    shape: 'psu',
    home: { x: 460, y: 515 },
    away: { x: 590, y: 410 },
    w: 150,
    h: 72,
    specs: { zh: 'ATX · 80 PLUS · 额定功率', en: 'ATX · 80 PLUS · rated wattage' },
    role: {
      zh: '电源把 220V 交流电转换成 12V / 5V / 3.3V 直流电，通过不同接口送给各个部件。额定功率和转换效率直接关系整机稳定与电费。',
      en: 'The PSU converts mains AC into 12V / 5V / 3.3V DC for every component. Its rated wattage and efficiency affect both stability and power bills.'
    },
    note: {
      zh: '不要只看峰值功率；按 CPU + GPU 满载功耗留出 30% 余量更稳妥。',
      en: 'Ignore peak wattage: leave roughly 30% headroom above the combined CPU + GPU load.'
    }
  },
  {
    id: 'dt-cable',
    index: 13,
    name: { zh: '电源线束', en: 'Power Cables' },
    subtitle: { zh: 'CABLING', en: 'CABLING' },
    group: 'power',
    shape: 'cable',
    home: { x: 390, y: 440 },
    away: { x: 810, y: 410 },
    w: 96,
    h: 100,
    specs: { zh: '24pin · 8pin CPU · PCIe', en: '24-pin · 8-pin CPU · PCIe' },
    role: {
      zh: '线束把电源的直流电送到主板、显卡和硬盘。24pin 是主板主供电，8pin 专门给 CPU，PCIe 线给独立显卡。',
      en: 'Cables carry DC power to the board, graphics card and drives: 24-pin for the board, 8-pin for the CPU, PCIe cables for the GPU.'
    },
    note: {
      zh: '接口有防呆设计，插不进去就别硬按；显卡尽量避免用一根线一分二。',
      en: 'Connectors are keyed — never force them. Avoid splitting one PCIe cable between high-power GPUs.'
    }
  },
  {
    id: 'dt-monitor',
    index: 14,
    name: { zh: '显示器', en: 'Monitor' },
    subtitle: { zh: 'DISPLAY', en: 'DISPLAY' },
    group: 'io',
    shape: 'screen',
    home: { x: 720, y: 240 },
    away: { x: 150, y: 570 },
    w: 160,
    h: 104,
    awayScale: 0.86,
    specs: { zh: 'HDMI / DisplayPort · 分辨率 · 刷新率', en: 'HDMI / DisplayPort · resolution · refresh' },
    role: {
      zh: '显示器把显卡输出的图像信号转换成可见画面。分辨率决定清晰度，刷新率决定动态画面的流畅程度。',
      en: 'The monitor turns the GPU’s image signal into a visible picture. Resolution sets sharpness; refresh rate sets motion smoothness.'
    },
    note: {
      zh: '高刷新率需要接口带宽与显卡输出能力同时达标，线材规格也要匹配。',
      en: 'High refresh needs enough interface bandwidth, GPU output capability and a matching cable.'
    }
  },
  {
    id: 'dt-keyboard',
    index: 15,
    name: { zh: '键盘', en: 'Keyboard' },
    subtitle: { zh: 'INPUT', en: 'INPUT' },
    group: 'io',
    shape: 'keyboard',
    home: { x: 720, y: 400 },
    away: { x: 370, y: 570 },
    w: 160,
    h: 52,
    specs: { zh: 'USB / 2.4G · 机械 / 薄膜轴体', en: 'USB / 2.4G · mechanical / membrane' },
    role: {
      zh: '键盘是最主要的文本与指令输入设备。每一次按键都由控制器扫描矩阵、编码后通过 USB 发送给主机。',
      en: 'The keyboard is the primary device for text and commands. Each press is scanned from a matrix, encoded and sent over USB.'
    },
    note: {
      zh: '机械轴的触发行程与压力克数决定手感，和耐久度并不完全等价。',
      en: 'Switch travel and actuation force decide the feel; they do not fully determine durability.'
    }
  },
  {
    id: 'dt-mouse',
    index: 16,
    name: { zh: '鼠标', en: 'Mouse' },
    subtitle: { zh: 'POINTER', en: 'POINTER' },
    group: 'io',
    shape: 'mouse',
    home: { x: 755, y: 470 },
    away: { x: 590, y: 570 },
    w: 42,
    h: 62,
    specs: { zh: '光学 / 激光传感器 · DPI', en: 'Optical / laser sensor · DPI' },
    role: {
      zh: '鼠标通过传感器拍摄桌面纹理的连续帧，计算位移并转换为屏幕上的光标移动。',
      en: 'The mouse photographs surface texture frame by frame, computes displacement and turns it into cursor movement.'
    },
    note: {
      zh: 'DPI 是每英寸计数，不是速度；真正影响手感的是加速度曲线与回报率。',
      en: 'DPI is counts per inch, not speed. Acceleration curve and polling rate matter more to feel.'
    }
  },
  {
    id: 'dt-speaker',
    index: 17,
    name: { zh: '音箱', en: 'Speakers' },
    subtitle: { zh: 'AUDIO', en: 'AUDIO' },
    group: 'io',
    shape: 'speaker',
    home: { x: 700, y: 545 },
    away: { x: 810, y: 570 },
    w: 58,
    h: 78,
    specs: { zh: 'USB / 3.5mm · 有源扬声器', en: 'USB / 3.5mm · powered speakers' },
    role: {
      zh: '音箱把声卡输出的数字音频经过 DAC 转换与功放放大后播放出来，是整机声音链路的最后一环。',
      en: 'Speakers play the audio chain’s final stage: DAC conversion and amplification of the sound card’s digital output.'
    },
    note: {
      zh: '有源音箱自带功放，接 USB 同时完成供电与数据传输，不需要额外音频线。',
      en: 'Powered speakers amplify internally; a single USB cable carries both power and audio.'
    }
  }
]

// ——————————————————————————— 笔记本 ———————————————————————————

const laptopParts: AnatomyPart[] = [
  {
    id: 'nb-upper',
    index: 1,
    name: { zh: 'A 面顶盖', en: 'Display Cover' },
    subtitle: { zh: 'LID', en: 'LID' },
    group: 'structure',
    shape: 'frame',
    home: { x: 460, y: 175 },
    away: { x: 150, y: 90 },
    w: 330,
    h: 200,
    awayScale: 0.62,
    anchor: true,
    specs: { zh: '铝合金 / 镁合金 / 工程塑料', en: 'Aluminium / magnesium / polymer' },
    role: {
      zh: '顶盖保护屏幕并承担铰链传来的扭矩。轻薄本常用镁铝合金，在刚性与重量之间取得平衡。',
      en: 'The cover protects the display and carries hinge torque. Ultrabooks use magnesium-aluminium alloys to balance rigidity and weight.'
    },
    note: {
      zh: '开合请握住顶盖中央，单手从角落翻开容易让铰链和屏幕受力不均。',
      en: 'Open from the centre of the lid: a one-handed corner lift puts uneven stress on the hinge and panel.'
    }
  },
  {
    id: 'nb-screen',
    index: 2,
    name: { zh: '屏幕总成', en: 'Display Panel' },
    subtitle: { zh: 'LCD / OLED', en: 'LCD / OLED' },
    group: 'io',
    shape: 'screen',
    home: { x: 460, y: 175 },
    away: { x: 460, y: 90 },
    w: 320,
    h: 188,
    awayScale: 0.72,
    specs: { zh: 'IPS / OLED · 分辨率 · 亮度', en: 'IPS / OLED · resolution · brightness' },
    role: {
      zh: '屏幕总成包含液晶或 OLED 面板、背光层与触控层。它接收显卡输出，把电信号变成画面。',
      en: 'The display assembly includes the LCD or OLED panel, backlight and touch layer. It turns the GPU’s signal into an image.'
    },
    note: {
      zh: '排线非常脆弱，掀屏前先断开电池，沿边缘从一侧缓慢分离。',
      en: 'The ribbon cable is fragile: disconnect the battery first and lift the panel slowly from one edge.'
    }
  },
  {
    id: 'nb-webcam',
    index: 3,
    name: { zh: '摄像头与麦克风', en: 'Webcam & Mic' },
    subtitle: { zh: 'CAM', en: 'CAM' },
    group: 'io',
    shape: 'webcam',
    home: { x: 460, y: 82 },
    away: { x: 810, y: 90 },
    w: 30,
    h: 20,
    specs: { zh: '720p / 1080p · 双麦克风', en: '720p / 1080p · dual mics' },
    role: {
      zh: '摄像头模组通常集成在屏幕上边框，与双麦克风一起承担视频通话的输入。',
      en: 'The camera module usually sits in the top bezel and works with dual microphones for video calls.'
    },
    note: {
      zh: '模组通过一条细排线接到主板，拆屏幕时最容易扯断。',
      en: 'It connects by a thin ribbon to the board and is the cable most often torn when removing the display.'
    }
  },
  {
    id: 'nb-powerboard',
    index: 4,
    name: { zh: '充电控制板', en: 'Power Board' },
    subtitle: { zh: 'CHARGING', en: 'CHARGING' },
    group: 'power',
    shape: 'powerboard',
    home: { x: 555, y: 410 },
    away: { x: 810, y: 160 },
    w: 70,
    h: 30,
    specs: { zh: 'PD / 定制适配器 · 多路 DC-DC', en: 'PD / proprietary adapter · DC-DC rails' },
    role: {
      zh: '充电板把适配器输入转换成电池充电电压，并分配出主板、屏幕所需的各路直流电压。',
      en: 'The power board converts adapter input into battery charging voltage and distributes the DC rails needed by the board and display.'
    },
    note: {
      zh: '笔记本存在高压区域，未断电操作有短路与触电风险。',
      en: 'Laptops contain high-voltage sections: working without disconnecting power risks short circuits and shock.'
    }
  },
  {
    id: 'nb-keyboard',
    index: 5,
    name: { zh: '键盘', en: 'Keyboard' },
    subtitle: { zh: 'INPUT', en: 'INPUT' },
    group: 'io',
    shape: 'keyboard',
    home: { x: 455, y: 405 },
    away: { x: 150, y: 250 },
    w: 230,
    h: 72,
    specs: { zh: '剪刀脚 / 薄膜 · 背光', en: 'Scissor / membrane · backlit' },
    role: {
      zh: '笔记本键盘把按键矩阵与掌托做成一体，通过排线接到主板；背光由独立的导光层实现。',
      en: 'A laptop keyboard integrates the key matrix into the palm rest and connects by ribbon; backlighting uses a separate light-guide layer.'
    },
    note: {
      zh: '排线卡扣极薄，掀键盘前先用撬片松开卡扣，不要硬拉排线。',
      en: 'The ribbon connector is extremely thin: release the latch with a spudger before lifting the keyboard.'
    }
  },
  {
    id: 'nb-trackpad',
    index: 6,
    name: { zh: '触控板', en: 'Touchpad' },
    subtitle: { zh: 'TRACKPAD', en: 'TRACKPAD' },
    group: 'io',
    shape: 'trackpad',
    home: { x: 455, y: 452 },
    away: { x: 370, y: 250 },
    w: 120,
    h: 44,
    specs: { zh: '电容式 · 多点触控 · 压力感应', en: 'Capacitive · multi-touch · force sensing' },
    role: {
      zh: '触控板用电容阵列感知手指位置，把滑动与多点手势转换成指针和滚动事件。',
      en: 'A capacitive grid senses finger position and converts swipes and multi-finger gestures into pointer and scroll events.'
    },
    note: {
      zh: '触控板通常粘在掌托上，取下时需要加热软化胶层。',
      en: 'It is usually bonded to the palm rest; gentle heat is needed to soften the adhesive.'
    }
  },
  {
    id: 'nb-battery',
    index: 7,
    name: { zh: '电池', en: 'Battery' },
    subtitle: { zh: 'LI-PO', en: 'LI-PO' },
    group: 'power',
    shape: 'battery',
    home: { x: 430, y: 435 },
    away: { x: 590, y: 250 },
    w: 200,
    h: 70,
    specs: { zh: '锂聚合物 · 3S / 4S · Wh', en: 'Li-Po · 3S / 4S · Wh' },
    role: {
      zh: '电池为整机提供移动供电，由多节电芯串并联组成。容量用 Wh 表示，比 mAh 更适合跨电压比较。',
      en: 'The battery powers the system untethered using cells in series and parallel. Capacity is rated in Wh, which compares better across voltages than mAh.'
    },
    note: {
      zh: '鼓包电池必须立即停用；拆机第一件事永远是断开电池排线。',
      en: 'A swollen battery must be retired immediately. Disconnecting its ribbon is always step one of any repair.'
    }
  },
  {
    id: 'nb-speaker',
    index: 8,
    name: { zh: '扬声器', en: 'Speakers' },
    subtitle: { zh: 'AUDIO', en: 'AUDIO' },
    group: 'io',
    shape: 'speaker',
    home: { x: 570, y: 445 },
    away: { x: 810, y: 250 },
    w: 60,
    h: 36,
    specs: { zh: '立体声 · 独立音腔', en: 'Stereo · separate chambers' },
    role: {
      zh: '笔记本扬声器位于掌托两侧或底部，利用机身空间形成音腔，功率虽小但方向性明显。',
      en: 'Laptop speakers sit beside the palm rest or along the bottom, using the chassis as an acoustic chamber.'
    },
    note: {
      zh: '进风口一旦被灰尘堵住，扬声器开孔也可能被闷住，声音会明显发闷。',
      en: 'Blocked vents can also muffle speaker openings, making audio sound dull.'
    }
  },
  {
    id: 'nb-lower',
    index: 9,
    name: { zh: 'B 面底壳', en: 'Bottom Case' },
    subtitle: { zh: 'BASE', en: 'BASE' },
    group: 'structure',
    shape: 'frame',
    home: { x: 460, y: 455 },
    away: { x: 150, y: 410 },
    w: 240,
    h: 90,
    specs: { zh: '螺丝固定 · 卡扣 · 散热开孔', en: 'Screws · clips · vent cut-outs' },
    role: {
      zh: '底壳承载主板与电池，并通过脚垫和散热开孔组织进风。很多型号的底壳螺丝长度不同，装错会顶穿主板。',
      en: 'The bottom case carries the board and battery and organises intake through feet and vents. Screws often differ in length — the wrong one can pierce the board.'
    },
    note: {
      zh: '拆下后按位置摆放螺丝，装回时按对角线顺序逐步拧紧。',
      en: 'Keep screws in position order and tighten diagonally in stages when reassembling.'
    }
  },
  {
    id: 'nb-board',
    index: 10,
    name: { zh: '主板', en: 'Motherboard' },
    subtitle: { zh: 'MAINBOARD', en: 'MAINBOARD' },
    group: 'core',
    shape: 'board',
    home: { x: 370, y: 425 },
    away: { x: 370, y: 410 },
    w: 200,
    h: 88,
    specs: { zh: '板载 CPU / 内存 · 多层 PCB', en: 'Onboard CPU / memory · multilayer PCB' },
    role: {
      zh: '笔记本主板把 CPU、内存、供电和接口控制器高度集成在一块小板上。多数部件直接焊死，可更换的通常只有内存、硬盘和无线网卡。',
      en: 'A laptop board integrates CPU, memory, power delivery and controllers on one small PCB. Most chips are soldered; usually only RAM, storage and Wi-Fi are replaceable.'
    },
    note: {
      zh: '维修以板级为主，盲目补焊容易损坏多层板内层走线。',
      en: 'Repair is board-level: indiscriminate rework can damage inner-layer traces.'
    }
  },
  {
    id: 'nb-cpu',
    index: 11,
    name: { zh: '处理器', en: 'CPU' },
    subtitle: { zh: 'SOC', en: 'SOC' },
    group: 'core',
    shape: 'chip',
    home: { x: 330, y: 410 },
    away: { x: 590, y: 410 },
    w: 52,
    h: 52,
    specs: { zh: '低功耗 SoC · 集成显卡', en: 'Low-power SoC · integrated GPU' },
    role: {
      zh: '笔记本 CPU 更强调能效比：在有限的散热与电池容量下维持性能。现代产品多把 CPU、GPU 与神经引擎封装在同一颗 SoC 中。',
      en: 'Laptop CPUs prioritise performance per watt under tight thermal and battery limits. Modern designs package CPU, GPU and neural engine into one SoC.'
    },
    note: {
      zh: '通常是 BGA 封装直接焊在主板上，个人无法像台式机那样升级。',
      en: 'Usually BGA-soldered to the board, so it cannot be upgraded like a desktop CPU.'
    }
  },
  {
    id: 'nb-cooler',
    index: 12,
    name: { zh: '散热模组', en: 'Cooling Module' },
    subtitle: { zh: 'HEATPIPE', en: 'HEATPIPE' },
    group: 'thermal',
    shape: 'cooler',
    home: { x: 330, y: 430 },
    away: { x: 810, y: 410 },
    w: 110,
    h: 88,
    specs: { zh: '热管 / 均热板 · 鳍片 · 涡轮风扇', en: 'Heat pipes / vapour chamber · fins · blower' },
    role: {
      zh: '热管把 CPU 的热量快速送到鳍片，涡轮风扇再把热量从机身侧面的出风口吹出。空间越小，模组设计越紧凑。',
      en: 'Heat pipes move CPU heat into fins and a blower pushes it out of the side vent. The tighter the chassis, the more compact the module.'
    },
    note: {
      zh: '装回时按螺丝编号分多次对角拧紧，否则芯片角落可能接触不良。',
      en: 'Tighten screws diagonally in numbered passes, or one corner of the die may lose contact.'
    }
  },
  {
    id: 'nb-ram',
    index: 13,
    name: { zh: '内存', en: 'Memory' },
    subtitle: { zh: 'SODIMM', en: 'SODIMM' },
    group: 'memory',
    shape: 'ram',
    home: { x: 400, y: 410 },
    away: { x: 150, y: 570 },
    w: 100,
    h: 26,
    specs: { zh: 'SO-DIMM DDR5 · 双通道', en: 'SO-DIMM DDR5 · dual channel' },
    role: {
      zh: '笔记本内存与 CPU 共享系统内存，供操作系统、浏览器和独显共同使用。集成显卡尤其依赖内存带宽。',
      en: 'Laptop memory is shared by the OS, browser and integrated GPU — which depends heavily on memory bandwidth.'
    },
    note: {
      zh: '轻薄本常把内存焊在主板背面，购买前要确认是否留有插槽。',
      en: 'Thin laptops often solder memory to the board: check for sockets before buying.'
    }
  },
  {
    id: 'nb-ssd',
    index: 14,
    name: { zh: '固态硬盘', en: 'SSD' },
    subtitle: { zh: 'M.2 2280', en: 'M.2 2280' },
    group: 'storage',
    shape: 'ssd',
    home: { x: 405, y: 452 },
    away: { x: 370, y: 570 },
    w: 84,
    h: 28,
    specs: { zh: 'M.2 2280 · PCIe 4.0', en: 'M.2 2280 · PCIe 4.0' },
    role: {
      zh: '笔记本固态硬盘通常是 M.2 2280 规格，直接插在主板上。它是少数还可以自行升级的部件之一。',
      en: 'Laptop SSDs are usually M.2 2280 and plug straight into the board — one of the few user-upgradeable parts.'
    },
    note: {
      zh: '单面颗粒的硬盘更适合轻薄本；双面颗粒可能与散热垫冲突。',
      en: 'Single-sided drives suit thin laptops; double-sided chips may clash with thermal pads.'
    }
  },
  {
    id: 'nb-wifi',
    index: 15,
    name: { zh: '无线网卡', en: 'Wi-Fi Card' },
    subtitle: { zh: 'WIRELESS', en: 'WIRELESS' },
    group: 'io',
    shape: 'wifi',
    home: { x: 475, y: 410 },
    away: { x: 590, y: 570 },
    w: 70,
    h: 28,
    specs: { zh: 'M.2 2230 · Wi-Fi 6E / 7', en: 'M.2 2230 · Wi-Fi 6E / 7' },
    role: {
      zh: '笔记本无线网卡走 M.2 接口，天线沿屏幕边框布置。部分机型会锁定白名单网卡。',
      en: 'Laptop Wi-Fi cards use M.2 with antennas routed along the display bezel; some models enforce a whitelist.'
    },
    note: {
      zh: '两根天线要按主线/辅助线标记接回，接反会造成速率下降。',
      en: 'Reconnect main and auxiliary antennas to their marked connectors — swapping them reduces throughput.'
    }
  },
  {
    id: 'nb-fan',
    index: 16,
    name: { zh: '涡轮风扇', en: 'Blower Fan' },
    subtitle: { zh: 'FAN', en: 'FAN' },
    group: 'thermal',
    shape: 'fan',
    home: { x: 300, y: 440 },
    away: { x: 810, y: 570 },
    w: 80,
    h: 80,
    specs: { zh: '5V / 12V · 4 线 PWM', en: '5V / 12V · 4-wire PWM' },
    role: {
      zh: '涡轮风扇从中心吸入、沿切线方向从出风口排出，适合把热量直接吹出狭窄机身。',
      en: 'A blower draws air at the centre and ejects it tangentially, ideal for pushing heat out of a narrow chassis.'
    },
    note: {
      zh: '积尘会同时抬高温度与噪音，建议每年清理一次鳍片。',
      en: 'Dust raises both temperature and noise; clear the fins about once a year.'
    }
  }
]

export const ANATOMY_PARTS: Record<DeviceId, AnatomyPart[]> = {
  desktop: desktopParts,
  laptop: laptopParts
}

export function partName(part: AnatomyPart, lang: 'zh' | 'en'): string {
  return part.name[lang]
}

export function localized(value: Localized, lang: 'zh' | 'en'): string {
  return value[lang]
}
