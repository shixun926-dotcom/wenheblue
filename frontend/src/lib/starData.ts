import wave3 from '../assets/wave3/cards.json' with {type:'json'}
import library from '../assets/wave4/cards.json' with {type:'json'}
import actors from '../assets/wave4/units.json' with {type:'json'}
export const units=actors.units
export const newCards=[...wave3.cards,...library.cards]
export const third=(index:number)=>newCards[index-52]
export const rarity=(index:number)=>third(index)?.rarity??(index>=40?'史诗':stats[index][0]>=2?'稀有':'普通')
export const schools=['Java','MySQL','Spring','Redis','星海通用']
export const names=[
 '方法调用 方法重载 递归展开 并行线程 即时编译 异常捕获 继承 链式调用 栈帧 解构',
 '数据写入 索引扫描 事务隔离 数据聚合 联表查询 回滚 日志同步 视图 快照 批处理',
 '组件注册 依赖注入 容器启动 切面增强 自动装配 代理拦截 事件广播 生命周期 资源加载 上下文',
 '缓存预热 热点键 过期策略 快照存储 缓存穿透 管道 队列弹出 主从同步 集群扩展 持久化'
].flatMap(x=>x.split(' '))
// energy, damage, shield, draw, data, drones, energy gain, scaling
export const stats:number[][]=[
 [1,8],[1,5,0,0,0,0,0,1],[2,12,0,0,0,0,0,1],[2,19],[1,4,3,1],
 [1,0,9],[0,3],[1,6,0,1],[2,9,10],[3,31],
 [1,4,0,0,3],[1,6,0,1,1],[1,0,8,0,2],[2,6,0,0,0,0,0,2],[2,11,0,2,1],
 [2,0,14,0,4],[0,0,0,0,2],[1,0,3,2],[1,2,5,0,2],[3,16,0,0,2,0,0,2],
 [1,0,0,0,0,1],[2,5,4,0,0,1],[3,0,0,0,0,3],[1,6,0,0,0,0,0,3],[2,0,0,1,0,2],
 [1,0,7,0,0,0,0,3],[2,10,0,0,0,1,0,3],[2,0,9,0,0,1],[1,0,4,1],[3,9,8,0,0,2],
 [0,0,0,1],[1,3,0,1,0,0,0,1],[0,0,0,0,0,0,1],[1,0,6,1],[2,12,0,1],
 [1,0,0,3],[0,0,3,1],[2,7,6,2],[1,0,0,1,0,0,1],[2,0,12,2]
]
// Stable save IDs: 0..39 / 40..79 and 80..91 / 120..131.
names.push(...'互斥锁 线程池 解除死锁 覆盖索引 范围扫描 保存点 事件监听 延迟加载 作用域 生存时间 有序集合 原子递增'.split(' '))
stats.push([1,0,8],[2,12,0,1],[1,7],[1,6,0,0,2],[2,10,0,0,0,0,0,4],[1,0,7],
 [1,0,0,0,0,1],[0,0,0,0,0,1],[2,9,0,0,0,0,0,3],[0,0,0,1],[1,5,0,0,0,0,0,5],[1,6])
// Keep +40 upgrades in separate blocks of 40, including the legacy IDs.
const bases:Record<number,number>={52:6,53:7,56:5,57:4,58:9,59:12,60:4,62:7,63:5,65:14,70:14,71:15,78:8,79:3,83:6,84:18,85:16,96:12,97:9,100:12,101:20}
for(const c of newCards){
 names.push(c.name)
 stats.push([c.cost,bases[c.id]||0])
}
export const cardIds=names.map((_,i)=>i<40?i:i<52?i+40:i<92?i+108:i<132?i+148:i+188)
export const upgraded=(id:number)=>id%80>=40
export const cardIndex=(id:number)=>id%40+([0,40,52,92,132][Math.floor(id%400/80)]??0)
export const family=(i:number)=>i<40?Math.floor(i/10):i<52?Math.floor((i-40)/3):Math.floor((i-52)%50/10)
export const cardType=(i:number)=>third(i)?.type??(stats[i]?.[1]?'攻击':'技能')
export const scaling=['','本回合每张已出牌 +3 伤害','每点数据 +3 伤害','每个组件 +4 伤害','每点数据 +2 伤害','本回合每张已出牌 +2 伤害']
export const extras:Record<number,string>={40:'本回合受击反击 4',42:'已有护盾时攻击 +5',45:'保留 1 张手牌',46:'已有组件时护盾 +3',47:'下回合生效',49:'下回合护盾 +3',51:'本场每用一次攻击 +2'}
export function effect(id:number){
 const i=cardIndex(id),plus=upgraded(id)

 const [cost,hit,block=0,draw=0,data=0,bots=0,gain=0,scale=0]=stats[i]
 if(i>=52)return {cost,hit,block:plus?4:0,draw,data,bots,gain,scale}
 const bonus=plus&&(i<40||hit)?4:0
 return {cost,hit:hit+bonus,block:block+(plus&&i>=40&&block?3:0),draw:draw+Number(plus&&i===49),data,bots:bots+Number(plus&&(i===46||i===47)),gain,scale}
}
export const pilots=[
 {name:'折光燕',trait:'火力 2 · 每回合首张攻击牌对锁定目标额外造成 2 点伤害',fire:2,armor:0,scan:0},
 {name:'星槌',trait:'装甲 3 · 每回合开始获得 3 护盾',fire:0,armor:3,scan:0},
 {name:'织星梭',trait:'扫描 1 · 每场战斗起手多抽 1 张牌',fire:0,armor:0,scan:1}
]
export const traits:Record<number,string>={
 15:'可选回退至战机基础属性，每撤销 1 点获得 2 护盾',
 16:'可选将弃牌堆洗回抽牌堆',
 58:'本场火力 +1，加成上限 3',
 67:'目标易伤 2 次，每次牌伤 +2',
 72:'本场装甲 +1，加成上限 3',
 83:'目标中毒 +2，最多 6 层',
 98:'可再消耗 1 生命抽 1 张牌'
}
export function describe(id:number){
 const trait=traits[cardIndex(id)]
 return baseDescription(id)+(trait?' · '+trait:'')
}
function baseDescription(id:number){
 const c=third(cardIndex(id))
 if(c)return c.effect+(upgraded(id)?" 额外护盾 +4":"")
 const e=effect(id)
 return [e.hit&&'攻击 '+e.hit,e.block&&'护盾 '+e.block,e.draw&&'抽牌 '+e.draw,e.data&&'数据 +'+e.data,e.bots&&'组件 +'+e.bots,e.gain&&'能量 +'+e.gain,scaling[e.scale],extras[cardIndex(id)]].filter(Boolean).join(' · ')
}
export const relics=['晨光杯 开场能量+1','脉冲键盘 每第五张牌伤害+6','隔离舱 开场盾+12','记忆芯片 答对回血3','调试镜 排除一个错误项','分支核心 开场抽牌+1','导航仪 每回合盾+3','橡皮鸭 答错加盾6','数据库 开场数据+4','微型机库 开场组件+1','光刃 攻击+2','反射镜 防御牌盾+3','维修蜂 战后回血6','聚变炉 每回合能量+1','超频仪 每回合抽牌+1']
export const enemies='断链虫 雾隐侦察机 栈影 幽灵进程 索引猎手 晶格哨兵 日蚀兽 数据水母 空指针蜂群 潮汐机甲 镜像螳螂 失序卫星 熔核巨龙 深渊守卫 虚空编译者 停摆钟鲸 铸锁双螯 层岩巨龟 万枝信使 暮色列车'.split(' ')
enemies.push(...units.map(u=>u.name))
export const isBoss=(id:number)=>id>=12&&(id<20||units[id-20]?.role==='boss')
export const events=[
 '旧服务器|尘封的日志里有一段求救信号。','祖传代码|无人维护的程序正在反复重启。','残破机库|维修蜂群等待重新编程。','星门断电|备用电源只够一次点火。','记忆风暴|碎片中浮现出旧笔记。','孤岛电台|远方传来一串加密脉冲。','晶体矿脉|采集器被困在冰层里。','幽灵车站|一列无人列车迟迟未能靠站。','双星潮汐|导航系统失去基准。','废弃实验室|休眠舱里存着一份航行记录。','迷航商船|对方请求你校正航向。','深空档案|数据库的最后一页被锁住了。','故障灯塔|指向母星的信标正在熄灭。','彗星尾迹|高速粒子干扰了引擎。','静默花园|温室等待重启供氧。'
].map(x=>x.split('|'))
// source, prompt, answer, alternatives, explanation
export const questions=[
 ['Java/多线程','哪一个关键字可对代码块加锁？','synchronized','volatile','static','同一监视器上的同步块互斥执行，volatile 本身不提供互斥。'],
 ['Java/抽象类 & 接口','Java 类实现接口使用哪个关键字？','implements','extends','instanceof','类使用 implements 实现接口，可以同时实现多个接口。'],
 ['Java/数组','长度为 n 的非空 Java 数组，最后一个下标是？','n - 1','n','n + 1','下标从 0 开始，共 n 个位置。'],
 ['Java/数据结构/数据结构 - 栈和队列','后进先出对应哪种结构？','栈','普通队列','集合','栈顶既是插入端也是移除端。'],
 ['Java/String','比较两个非空字符串内容是否相同用什么？','equals','==','length','equals 比较字符序列，== 比较引用。'],
 ['Java/封装、继承、多态/继承extends','声明类继承关系用哪个关键字？','extends','implements','import','子类通过 extends 指定父类。'],
 ['MySQL/四、DML（数据操作语言）','修改表中已有记录用哪条语句？','UPDATE','INSERT','SELECT','UPDATE 修改已有数据，WHERE 限定范围。'],
 ['MySQL/五、DQL（数据查询语言）','按字段分组用什么子句？','GROUP BY','ORDER BY','LIMIT','GROUP BY 分组，ORDER BY 排序。'],
 ['MySQL/十、事务','撤销尚未提交的事务用哪条命令？','ROLLBACK','COMMIT','BEGIN','ROLLBACK 回滚，COMMIT 提交。'],
 ['MySQL/八、约束','禁止字段出现空值用什么？','NOT NULL','DEFAULT','UNIQUE','NOT NULL 排除空值，唯一约束只限制重复。'],
 ['Spring/基于注解的Spring应用/一、Bean基本注解开发','哪个注解通常标记服务层组件？','@Service','@Controller','@Repository','服务层用 Service，控制层用 Controller，持久层用 Repository。'],
 ['Spring/SpringAOP开发/一、AOP简介','将日志等横切逻辑从业务方法中抽离适合用什么？','AOP','DDL','JDBC','切面可集中定义在多个连接点执行的增强逻辑。'],
 ['面试/Redis篇-缓存-三大问题','反复请求数据库也不存在的键属于什么？','缓存穿透','缓存击穿','缓存雪崩','缓存与数据库均未命中，请求仍然到达数据库。'],
 ['面试/Redis篇-缓存-持久化','Redis 哪种持久化方式主要记录写命令？','AOF','RDB','TTL','AOF 追加写命令，RDB 保存数据快照。'],
 ['面试/Redis篇-缓存-三大问题','单个热点键过期引发大量并发回源称为？','缓存击穿','缓存穿透','内存泄漏','击穿集中于热点键，雪崩通常影响大量键或整个服务。'],
 ['Javaweb/Web项目部署/六、Docker(三)','容器内服务要通过指定宿主机端口提供访问，运行时用哪个参数映射端口？','-p','--name','-d','-p 指定宿主机端口与容器端口的映射。']
]
