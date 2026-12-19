<script setup lang="ts">
import {computed,ref} from 'vue'
import {pilots,relics,cardIndex,names} from '../lib/starData'
import type {Run} from '../lib/starRun'
const props=defineProps<{run:Run}>()
const search=ref('')
const tab=ref('起飞')
const deck=computed(()=>props.run.deck.map(id=>names[cardIndex(id)]))
const entries=[
 ['起飞','独立进度与自动同步','从开始游戏选择一条航线和一个空位。三个进度槽各有自己的卡组、遗物、图鉴和错题。游戏自动更新当前进度，不能退回上一轮。等待已同步再更换设备。外观偏好在本设备共享。'],
 ['起飞','失序图书馆','每区两种小怪会在第五站协助首领。点击图鉴里的首领或小怪，可查看机制与五种状态。先打左括萤能阻止加壳，装订师的依赖链要从孤页鸢开始拆。'],
 ['资源','寄存、复制与延迟','临时视图把一张手牌存至下一轮，空值替代能提前取回。深拷贝的副本不会进入弃牌堆。延迟队列两轮后送回一张免费牌。'],
 ['原理','入栈与出栈','先用入栈把一张手牌压到牌顶，再用出栈取回它。本轮取回会多抽一张。牌堆顶最后放入的牌最先出来。'],
 ['起飞','第一回合怎么打','先看本轮来袭，再点敌机锁定。点一次选牌读效果，点第二次答题。答对才出牌。优先击破本轮能打掉的敌人，阵亡的敌人无法还击。'],
 ['起飞','能量、手牌与弃牌','每回合基础 3 能量，抽 5 张。手牌上限 9，能量上限 8，零费牌每回合最多打 3 张。回合末未保留的牌进入弃牌堆，抽牌堆空时再洗回。灰色牌也可能缺少数据、弃牌对象或已达到使用次数。'],
 ['起飞','答错、强化与粉碎','出牌或强化答错会显示答案和解释，本场粉碎选中的牌，不扣能量。下场战斗从完整卡组开局。每回合可逐张挑战强化，同名牌也能分别强化，每张成功一次后保持至战斗结束，整备升级持续本局。第三、四弹强化额外获得 4 护盾。'],
 ['起飞','觉醒、共鸣与首领','答对开场觉醒题多 1 能量，同时破除首领首轮减伤。连对 3、5、8 题依次点亮卡框、尾焰和卡画。每 10 题获得一次下一张牌减 1 费，答错清零。'],
 ['起飞','航线与奖励','首站可选 3 张流派核心牌。经典航线 15 站，第二航线 20 站，失序图书馆 35 站，每 5 站一位守卫。精英和守卫更容易掉传说牌，并授予未持有的遗物。通关后可挑战停摆钟鲸。'],
 ['资源','数据 · 先存再用','数据跨回合保留，战后归零。数据聚合按现有数量增伤而不消耗，全库重构会用光。临时表给的 3 点优先消耗，剩余部分回合末消失。'],
 ['资源','组件 · 回合末自动攻击','每个组件在回合末对当前目标造成 3 点伤害，跨回合保留。比如 3 个组件每轮自动打 9。切面增强每个组件额外加 4 伤害，容器刷新则消耗组件回血。'],
 ['资源','护盾、反击与结算','回合结束依次结算延迟追击、中毒、组件、存活敌人的合计攻击，再结算反击。护盾仅挡当轮，互斥锁完全格挡也能反击。时间冻结会跳过敌方攻击与反击。'],
 ['原理','原子操作 · 状态更新','原子操作从外部看不可分割。卡牌把首击火力的增长记作一次完整更新，不因本次攻击打了几段而重复累加。'],
 ['原理','Bean 定义 · 配置与生效','Bean 定义描述要创建的对象。游戏把定义类比为装甲配置，先登记加成，再在下一回合开始时应用。'],
 ['原理','行级锁 · 选中一个目标','行锁可把并发控制范围缩小到特定记录。游戏把一行画成一架敌机，易伤和减攻都绑定这架敌机，换目标后不会带过去。'],
 ['原理','定期删除 · 周期检查','Redis 会周期性抽样检查过期键。游戏把回合末当作检查时点，每轮结算毒层并减一。层数和伤害是游戏里的比喻。'],
 ['原理','日志同步与回滚 · 哪些状态能恢复','把弃牌洗回类比为利用记录重新组织可用资源。事务回滚则撤销尚未提交的修改，所以这里只撤销额外属性，不动座机初始值。'],
 ['原理','能量超载 · 有限资源','额外抽牌前要检查生命余额与手牌容量，像在执行操作前检查前置条件。先满足条件，再一起扣除代价并获得收益。'],
 ['资源','重洗、回滚和生命换牌','日志同步能将弃牌洗回牌库，保留手牌与粉碎区。回滚可撤销本场额外火力与装甲，每点换 2 护盾。能量超载先扣 4 生命换 2 能量，若仍有至少 2 生命和手牌空间，可再付 1 生命抽 1 张。三项追加操作都能跳过。'],
 ...pilots.map(p=>['战机',p.name,p.trait+'。在图鉴的战机页选择座机，下场战斗生效。']),
 ['战机','属性如何增长','原子操作使火力 +1，从下次首击起生效。Bean 定义使装甲 +1，从下回合起生效。两项各最多额外 +3，只持续本场。首击只给锁定目标加一次，不会给所有护卫重复加。'],
 ['战机','易伤与中毒','行级锁让指定目标接下来两次直接牌伤各 +2，再次施加刷新次数。定期删除让指定目标中毒 +2，最多 6 层。每回合结束按层数伤害，再减 1 层。切换目标不会转移状态。'],
 ['连招','数据写入 → 数据聚合','3 费。从 0 数据开始，写入先打 4 并存 3，聚合再打 6 + 3 × 3，共 19 点基础伤害。数据还在，下回合可再用。'],
 ['连招','组件注册 → 切面增强','2 费。注册 1 个组件，切面增强从 6 提到 10，回合末组件再打 3。组件多时先用原型模式复制。'],
 ['连招','行级锁 → 方法调用 → 方法重载','3 费。先锁定敌人并降低来袭，后两张分别消耗一次易伤。方法重载还能计算前两张已出牌的加成。'],
 ['连招','定期删除 → 时间冻结','4 费。觉醒答对后可以同轮使用。目标先吃 6 点牌伤，回合末追击 6、中毒 2，冻结让敌人跳过攻击。下一轮还有 1 层毒。'],
 ['连招','临时表 → 数据迁移','1 费。从零开始，先拿 3 临时数据，趁过期前全部转成 9 护盾。'],
 ['连招','消息发布 → 管道','基础共 1 费，发布将管道降至 0 费，抽 3 张。两张都计入零费上限，先留足手牌空间。'],
 ['连招','缓存预热 → 跳表 → 缓存击穿','3 费。前两张额外抽满 3 张，击穿从 18 提到 26。手牌已满导致没抽够时不会触发。'],
 ['连招','万象转换 → 切面增强','2 费。先备好 6 数据，转换得到 2 个组件，切面增强多打 8，回合末再追加 6。'],
 ...relics.map((v,i)=>['遗物',v.split(' ')[0],v.slice(v.indexOf(' ')+1)+'。'+(props.run.relics.includes(i)?'本局已获得。':'本局尚未获得。')])
]
const shown=computed(()=>entries.filter(row=>search.value.trim()?row.join('').toLowerCase().includes(search.value.trim().toLowerCase()):row[0]===tab.value))
</script>
<template>
<div class="guide">
 <input v-model="search" type="search" aria-label="查找规则" placeholder="查机制、卡名或遗物，例如「组件」"/>
 <div class="chapters"><button v-for="t in ['起飞','资源','战机','连招','遗物','原理']" :key="t" :aria-pressed="!search&&tab===t" @click="tab=t;search=''">{{t}}</button></div>
 <p v-if="run.phase==='battle'">当前战机 · {{pilots[run.pilot].name}}　数据 {{run.data}}　组件 {{run.bots}}（回合末 {{run.bots*3}} 点基础伤害）</p>
 <p v-if="tab==='连招'&&!search">按箭头顺序出牌。示例不计机体、遗物、强化与减伤。</p>
 <article v-for="[group,title,body] in shown" :key="title">
  <strong>{{title}}</strong>
  <small v-if="group==='连招'">本局卡组 · {{title.split(' → ').filter(n=>deck.includes(n)).length}} / {{title.split(' → ').length}} 张</small>
  <p>{{body}}</p>
 </article>
 <p v-if="!shown.length">没找到相关条目，试试「数据」「易伤」或「抽牌」。</p>
</div>
</template>
<style scoped>
.guide{max-width:760px;margin:auto;text-align:left;padding:12px 4px 28px}
input{box-sizing:border-box;width:100%;padding:12px 15px;border:1px solid #ac915d99;border-radius:14px;background:transparent;color:inherit;font:inherit}
input::placeholder{color:inherit;opacity:.7}
.chapters{display:flex;flex-wrap:wrap;gap:5px;margin:14px 0}
.chapters button{font:inherit;cursor:pointer;background:transparent;color:inherit;border:1px solid #be9a68;border-radius:14px;padding:6px 10px}
.chapters button[aria-pressed=true]{background:#ffda99;color:#39230c;box-shadow:inset 0 -3px #bf7733}
article{border-top:1px dashed #ab875e80;padding:16px 2px 10px}
p{line-height:1.8;font-size:15px;margin:7px 0}
small{display:block;margin-top:5px}
</style>
