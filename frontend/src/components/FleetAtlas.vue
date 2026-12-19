<script setup lang="ts">
import {computed,ref,watch} from 'vue'
import {useFleet} from '../lib/useFleet'
const fleet=useFleet()
import LibraryUnit from './LibraryUnit.vue'
import {pilots,units,enemies} from '../lib/starData'
import FleetModel from './FleetModel.vue'
import StarPortrait from './StarPortrait.vue'
const props=defineProps<{group:string,ship:number}>()
defineEmits<{equip:[index:number]}>()
const added=computed(()=>units.filter(u=>u.role==='boss'?(props.group==='首领'):props.group==='小怪'))
const library=computed(()=>added.value[index.value-(props.group==='首领'?8:12)])
const names=computed(()=>props.group==='战机'?fleet.value.units.slice(0,3).map(u=>u.name):props.group==='小怪'?enemies.slice(0,12).concat(added.value.map(u=>u.name)):enemies.slice(12,20).concat(added.value.map(u=>u.name)))
const index=ref(0),pose=ref('idle'),replay=ref(0),silhouette=ref(false)
const poses=['idle','charge','attack','hit','death']
const bossTitles=['递归之翼','潮汐档案馆','缺失的第七面','星海尽头 · 隐藏挑战','熔铸星港 · Java 并发','层岩回廊 · MySQL 索引','翠枝星原 · Spring 事件','暮色月台 · Redis 缓存']
const cues=[
 '双翼后掠，涡轮收紧｜两翼合拢成剪刀，沿青白光轨突进｜双翼翻散，涡轮脱离，核心向内坍缩',
 '反应炉聚光，炮管就位｜主炮后坐，护盾板在受击时前移｜盾板脱落，炉芯破裂',
 '两枚棱镜沿轨道点亮｜棱镜在机首汇聚，放出光锥｜棱镜分离，母舰碎裂',
 '三节金环收口｜双颚咬合｜环节脱扣，链销弹飞',
 '单眼聚焦｜蝠翼前掠｜尾膜化雾，机翼消隐',
 '三层晶刃依次亮起｜刀刃交叠突刺｜晶刃逆序剥落',
 '像素向兜帽聚拢｜投影错位｜斗篷散成光点',
 '额前准星锁定｜羽刃向前展开｜八枚羽刃散开',
 '外框翻转｜棱角能量集中｜卫星脱离，晶格解体',
 '日珥向内收束｜两颚咬合｜黑日裂开',
 '触手之间放电｜电流沿触手释放｜伞盖塌成光丝',
 '三机并成箭头｜蜂群集中突进｜无人机各自失速',
 '背罐水位升高｜巨臂挥击｜压力罐破裂，水光喷出',
 '双镰向内收拢｜镜刃交叉｜镜面碎裂',
 '天线锁定方向｜天线盘聚能｜太阳翼折断，星体旋出',
 '翼刃逐层亮起｜龙首前探，喷出熔核射线｜甲片剥落，炉心坍缩',
 '穹顶内的数据环加速｜触须聚焦放电｜穹顶裂开，数据星点上浮',
 '镜片朝瞳孔聚拢｜镜阵对准缺口射击｜碎片被核心吸入',
 '钟面指针蓄势｜冲击波沿表盘扩散｜鲸身消散成星河',
 '双螯交叉锁定｜摆锤砸开锁扣，震出金色弧波｜锁链抽离，甲壳分裂',
 '城楼逐层校准｜底层横向扫射｜甲片折叠，孤星坠落',
 '鹿角亮起，三铃抬升｜铃声化作三重弧波｜枝角散成星叶',
 '沙漏倒置，车窗逐节熄灭｜车头冲出月轨｜车厢脱钩，车头驶入光点'
]
const unit=computed(()=>index.value+(props.group==='小怪'?3:0))
const entry=computed(()=>props.group==='首领'?fleet.value.bosses[index.value]:fleet.value.units[unit.value])
const accent=computed(()=>library.value?"#d49b66":entry.value.palette[0][1])
watch(()=>props.group,()=>{index.value=props.group==='战机'?props.ship:0;pose.value='idle';silhouette.value=false},{immediate:true})
function show(state:string){pose.value=state;replay.value++;silhouette.value=false}
function select(i:number){index.value=i;show('idle')}
</script>
<template>
<div class="archive" :style="{'--tint':accent}">
 <div class="choices">
  <button v-for="(name,i) in names" :key="name" :aria-pressed="index===i" @click="select(i)">{{name}}{{group==='战机'&&ship===i?' ✓':''}}</button>
 </div>
 <div class="spread">
  <div class="deck">
   <div class="stage" :class="{silhouette}">
    <LibraryUnit v-if="library" :index="units.findIndex(u=>u.id===library?.id)" :state="pose" :key="library.id+replay"/>
    <StarPortrait v-else-if="group==='首领'" :key="index+'-'+replay" :index="index" :state="pose" large/>
    <FleetModel v-else :key="unit+'-'+replay" :index="unit" :state="pose"/>
   </div>
   <div class="choices">
    <button v-for="(v,i) in poses" :key="v" :aria-pressed="pose===v&&!silhouette" @click="show(v)">{{['待机','蓄力','攻击','受击',group==='小怪'?'击破':'阵亡'][i]}}</button>
   </div>
   <div class="choices">
    <button @click="show(pose)">↻ 重播</button>
    <button :aria-pressed="silhouette" @click="silhouette=!silhouette">剪影</button>
    <button v-if="group==='战机'" :disabled="ship===index" @click="$emit('equip',index)">{{ship===index?'当前座机':'设为座机'}}</button>
   </div>
  </div>
  <article v-if="library">
   <small>{{library.title}}</small><h2>{{library.name}}</h2>
   <p>{{library.mechanic}}</p><b>{{library.states[pose as 'idle']}}</b>
   <p>{{library.look}}</p>
  </article>
  <article v-else>
   <small>{{group}}　/　{{index+1}} · {{names.length}}</small>
   <h2>{{names[index]}}</h2>
   <b>{{group==='首领'?bossTitles[index]:fleet.units[unit].sub}}</b>
   <p>{{entry.lede}}</p>
   <p v-if="group==='战机'">{{pilots[index].trait}}。更换座机在下一场战斗生效。</p>
   <div class="palette"><span v-for="c in entry.palette" :key="c[0]"><i :style="{background:c[1]}"/>{{c[0]}}</span></div>
   <dl class="moves">
    <template v-for="(text,i) in cues[group==='首领'?15+index:unit].split('｜')" :key="i">
     <dt>{{['蓄力','攻击',group==='小怪'?'击破':'阵亡'][i]}}</dt><dd>{{text}}</dd>
    </template>
   </dl>
   <details><summary>查看造型与动作细节</summary>
   <dl>
    <dt>造型</dt><dd>{{entry.look}}</dd>
    <dt>核心</dt><dd>{{entry.core}}</dd>
    <dt>攻击</dt><dd>{{entry.attack}}</dd>
    <template v-if="'hit' in entry && entry.hit"><dt>格挡</dt><dd>{{entry.hit}}</dd></template>
    <dt>{{group==='小怪'?'击破':'阵亡'}}</dt><dd>{{entry.death}}</dd>
   </dl>
   </details>
  </article>
 </div>
</div>
</template>
<style scoped>
.archive{color:#e8ebfc}
.choices,.palette{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px auto}
button{font:inherit;font-size:13px;border:1px solid #a6c3ee40;background:#131f36;color:inherit;cursor:pointer;border-radius:12px;padding:8px 11px}
button[aria-pressed=true],button:disabled{border-color:#eabf74;color:#ffe3a4;background:#4a3b28}
.spread{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start}
.deck{position:sticky;top:80px}
.stage{display:grid;place-items:center;overflow:hidden;aspect-ratio:1.18;border:1px solid #89734e66;border-radius:20px;background:radial-gradient(circle,color-mix(in srgb,var(--tint) 23%,transparent),transparent 68%),repeating-radial-gradient(circle,#93bef822 0 1px,transparent 1px 16%),#080f20}
.stage .fleet-model,.stage :deep(.boss.large){width:82%;margin:0}
.silhouette :deep(img),.silhouette :deep(svg){filter:brightness(0) invert(1)}
.silhouette :deep(.fx),.silhouette :deep(.halo){display:none}
article{text-align:left;color:#b9c9df;line-height:1.65;font-size:14px;padding:12px}
h2{color:#fff3d8;margin:4px 0;font-size:28px}
summary{cursor:pointer;color:#ffda97}.moves{display:grid;grid-template-columns:44px 1fr}dt,b{color:#ffda97}dd{margin:0 0 10px}
.palette{justify-content:start;font-size:12px}
i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:4px}
@media(max-width:760px){.spread{display:block}.deck{position:static}.stage{max-width:360px;margin:auto}button{padding:7px 8px}}
</style>
