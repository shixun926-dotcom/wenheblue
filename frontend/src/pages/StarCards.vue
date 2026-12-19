<script setup lang="ts">
import {provide,nextTick,computed,onMounted,onUnmounted,ref,watch} from 'vue'
import {label as choiceLabel} from '../lib/libraryRules'
import {units,pilots,rarity,describe,cardIndex,cardIds,upgraded,names,questions,events,relics,enemies} from '../lib/starData'
import {zones,artifacts,libraryUrl} from '../lib/libraryArt'
import LibraryUnit from '../components/LibraryUnit.vue'
import ArtSwitch from '../components/ArtSwitch.vue'
import StarGuide from '../components/StarGuide.vue'
import {optional,choices,choose,costOf,formation,attackOf,escortCount,challengeWhale,fresh,visit,ask,advance,canPlay,heal,foe,sector,intent} from '../lib/starRun'
import {eligible,rate} from '../lib/expedition'
import {getKnowledgeNode} from '../lib/knowledge'
import NoteSheet from '../components/NoteSheet.vue'
import StarCard from '../components/StarCard.vue'

import {useStarSave} from '../lib/starSave'
import RouteBackdrop from '../components/RouteBackdrop.vue'
import StarRoute from '../components/StarRoute.vue'
import StarPortrait from '../components/StarPortrait.vue'
import StarViewer from '../components/StarViewer.vue'
import {useBattleFx} from '../lib/battleFx'
import FleetAtlas from '../components/FleetAtlas.vue'
import FleetModel from '../components/FleetModel.vue'
import fleet from '../lib/fleet.json'
import wave from '../assets/wave3/manifest.json'
const grade=ref('全部')
const category=ref('卡牌')
const {arena,busy,act,bossAction,shipAction,struck,firing,splash}=useBattleFx()
import StarHealth from '../components/StarHealth.vue'
import '../styles/daylightArt.css'
import {Maximize,Minimize,BookOpen,Layers,Orbit,Crown,ArrowLeft,ArrowRight,Shield,Swords} from 'lucide-vue-next'
const game=ref<HTMLElement>()
const fullscreen=ref(false),expanded=ref(false)
const tools=[Layers,BookOpen,Crown,Orbit]
function screenChange(){fullscreen.value=document.fullscreenElement===game.value||expanded.value}
function escapeScreen(e:KeyboardEvent){
 if(e.key==='Escape'&&expanded.value&&!document.querySelector('dialog[open]')&&!note.value)toggleScreen()
}
async function toggleScreen(){
 if(document.fullscreenElement===game.value){await document.exitFullscreen();return}
 if(!expanded.value&&game.value?.requestFullscreen){
  try{await game.value.requestFullscreen();return}catch{/* fall back to viewport mode */}
 }
 expanded.value=!expanded.value;screenChange()
}
onMounted(()=>{document.addEventListener('fullscreenchange',screenChange);window.addEventListener('keydown',escapeScreen)})
onUnmounted(()=>{document.removeEventListener('fullscreenchange',screenChange);window.removeEventListener('keydown',escapeScreen)})
const props=defineProps<{pid:string}>()
const paper=ref(true)
let preferred:string|null=null
const themeKey='star-art:'+props.pid
try{preferred=localStorage.getItem(themeKey);paper.value=preferred!=='night'}catch{}
provide('star-paper',paper)
function switchArt(){
 paper.value=!paper.value
 try{localStorage.setItem(themeKey,paper.value?'paper':'night')}catch{}
}
const viewer=ref<InstanceType<typeof StarViewer>>()
const warning=ref('')
const profile=ref({ship:0,run:fresh(),wrong:[] as number[],found:[...new Set(fresh().deck)],wins:0})
const s=computed(()=>profile.value.run)
watch(()=>s.value.phase,phase=>{
 if(active.value>=0&&['lost','reward'].includes(phase)&&s.value.review.length){
  profile.value.wrong=[...new Set([...profile.value.wrong,...s.value.review.splice(0)])]
 }
})
const squad=computed(()=>formation(s.value).map((unit,i)=>({...unit,i})).filter(u=>u.hp>0||busy.value&&(u.i===struck.value||splash.value.includes(u.i))))
function enemyPose(i:number){
 if(busy.value&&splash.value.includes(i))return formation(s.value)[i].hp?'hit':'death'
 if(busy.value)return i===struck.value?bossAction.value:firing.value?'attack':'idle'
 return !i&&s.value.turn%(2+foe(s.value)%3)===0?'charge':'idle'
}
function lockTarget(slot:number){
 if(!busy.value&&s.value.phase==='battle')s.value.focus=slot
}
type Profile=typeof profile.value
const slots=ref<Array<Profile|null>>([null,null,null])
const screen=ref('home'),active=ref(-1),course=ref(2)
const routes=['经典航线','第二航线','失序图书馆']
const courseOf=(v:Profile)=>v.run.library?2:v.run.wave?1:0
const slotTitle=(v:Profile)=>routes[courseOf(v)]+' · '+(v.run.phase==='lost'?'航行结束':['won','whaleWon'].includes(v.run.phase)?'已通关':'第 '+(v.run.step+1)+' 站')+' · 生命 '+v.run.hp
function normalize(data:Profile){
 if(!data.run?.routes||!Array.isArray(data.found))throw Error('存档格式错误')
 data.wrong=(data.wrong??[]).filter(i=>questions[i]?.length)
 if(data.run.q>=0&&!questions[data.run.q]?.length){data.run.q=-1;data.run.answer=0}
 data.ship=[0,1,2].includes(data.ship)?data.ship:0
 data.run={...fresh(),pilot:data.ship,...data.run}
 return data
}
const {ready,status,sync,save}=useStarSave(props.pid,text=>{
 if(!preferred)paper.value=false
 const data=JSON.parse(text)
 const rows=data.version===3?data.slots:[data,null,null]
 if(!Array.isArray(rows)||rows.length!==3)throw Error('进度槽格式错误')
 slots.value=rows.map(v=>v?normalize(v):null)
})
function persist(){
 save(JSON.stringify({version:3,slots:slots.value}))
}
function launch(i:number){
 if(screen.value==='new'){
  if(slots.value[i])return
  const run=fresh(course.value===1,course.value===2)
  slots.value[i]={ship:0,run,wrong:[],found:[...new Set(run.deck)],wins:0}
  persist()
 }
 const current=slots.value[i]
 if(!current)return
 active.value=i;profile.value=current;screen.value='play'
 picked.value=-1;boosting.value=keeping.value=false;buildName.value='';grade.value='全部'
}
function home(){
 if(status.value!=='已同步'||busy.value)return
 panel.value=note.value='';active.value=-1;screen.value='home'
}
function clearSlot(i:number){
 if(status.value==='已同步'&&confirm('永久删除进度 '+(i+1)+' 的卡组、图鉴和航程？无法恢复。')){
  slots.value[i]=null;persist()
 }
}
watch(ready,loaded=>{
 if(loaded&&!preferred&&paper.value){
  try{localStorage.setItem(themeKey,'paper')}catch{}
 }
})
watch(slots,(v,old)=>{if(v===old&&active.value>=0)persist()},{deep:true,flush:'post'})
const panel=ref(''), note=ref(''), drag=ref(-1), boosting=ref(false)
const toolsDialog=ref<HTMLDialogElement>()
const toolNames=['卡组','图鉴','航行手册']
function openTool(name:string){
 category.value=name==='首领'?'首领':'卡牌'
 panel.value=name==='首领'?'图鉴':name
}
watch(panel,async value=>{

 await nextTick()
 const el=toolsDialog.value
 if(!el)return
 if(value){
  if(!el.open)el.showModal()
  el.scrollTop=0
 }else el.close()
})
const q=computed(()=>questions[s.value.q])
const event=computed(()=>events[s.value.events[s.value.step]])

const title=(id:number)=>names[cardIndex(id)]+(upgraded(id)?' +':'')
const region=computed(()=>s.value.library?zones.map(z=>z.title):s.value.wave?['熔铸星港','层岩回廊','翠枝星原','暮色月台']:['曙光环带','深海星云','永夜核心'])
const total=computed(()=>region.value.length*5)
const scene=computed(()=>{
 const run=s.value
 if(run.routes.length>total.value)return 'unreg-clock'
 if(run.library)return zones[Math.min(6,sector(run))].key
 if(paper.value){
  const scenes=run.wave?['forge-port','strata','branch','dusk']:['dawn-ring','deep-sea','eternal-core']
  return scenes[Math.min(sector(run),scenes.length-1)]
 }
 if(run.step<5)return run.wave?'forge-port':'dawn-ring'
 return ''
})
const keeping=ref(false)
const keepCount=ref(0)
function closeTurn(){
 boosting.value=false;picked.value=-1
 if(s.value.retain&&s.value.hand.length>s.value.retain){
  keeping.value=true;keepCount.value=0
 }else act(s.value,true)
}
function enter(route:string){
 visit(s.value,route,profile.value.ship)
 if(s.value.phase==='battle')ask(s.value,'觉醒',profile.value.wrong)
}
function answer(i:number){
 const a=s.value
 if(a.answer)return
 a.answer=i
 nextTick(()=>game.value?.querySelector('.question [role=status]')?.scrollIntoView({block:'center',behavior:'instant'}))
 const id=q.value[0], n=getKnowledgeNode(id)
 if(!n||!eligible(n))return
 profile.value.wrong=profile.value.wrong.filter(x=>x!==a.q)
 if(i!==2){
  profile.value.wrong.push(a.q)
  // Keep missed prompts eligible for the next challenge.
  a.seen=a.seen.filter(x=>x!==a.q)
 }
 try{
  const k='galaxy-expedition-v1:'+props.pid
  const data=JSON.parse(localStorage.getItem(k)||'null')||{day:-1,daily:[],roam:[],records:{}}
  const d=new Date(),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
  data.records[id]=rate(data.records[id],day,i===2?2:0)
  localStorage.setItem(k,JSON.stringify(data))
 }catch{warning.value='星图进度写入失败'}
}
function finish(){
 advance(s.value)
 if(s.value.phase==='won')profile.value.wins++
}
function claim(id:number){
 if(id>=0){
  s.value.deck.push(id)
  if(!profile.value.found.includes(id))profile.value.found.push(id)
 }
 finish()
}
const picked=ref(-1)
const buildName=ref('')
function startBuild(){
 const a=s.value
 const build=wave.archetypes.find(b=>b.name===buildName.value)
 if(!build||a.phase!=='map'||a.step||a.build)return
 const ids=build.cards.map(name=>cardIds[names.indexOf(name)])
 a.deck.push(...ids);a.build=build.name
 profile.value.found=[...new Set([...profile.value.found,...ids])]
}
const chooseText:Record<number,string>={217:'消耗一张同名弃牌',131:'分配点数，每项最多 3',151:'按抽取顺序选牌，每系一张',15:'回滚额外火力和装甲？每撤销 1 点获得 2 护盾。',16:'将弃牌堆洗回牌库？手牌与已粉碎的牌保持不变。',98:'额外支付 1 生命，再抽 1 张牌？',54:'选择弃牌，每张换 5 护盾，最多两张',66:'弃一张，再抽两张',69:'选择一张攻击牌加入手牌',82:'弃一张，再抽一张',86:'按接下来的抽取顺序依次点选'}
function chooseId(i:number){const a=s.value;return [69,86].includes(a.choice)?a.pile[i]:a.hand[i]}
function shard(n:number){
 const x=n%3,y=Math.floor(n/3)
 const corner=(i:number,j:number)=>{
  const wobble=Math.sin(i*9+j*5)*6
  return (i*100/3+(i===0||i===3?0:wobble))+'% '+(j*25+(j===0||j===4?0:wobble))+'%'
 }
 return {'--x':(x-1)*78+(y%2?15:-15)+'px','--y':y*47-55+'px','--spin':(n%2?1:-1)*(n+1)*10+'deg',
  clipPath:'polygon('+[corner(x,y),corner(x+1,y),corner(x+1,y+1),corner(x,y+1)].join(',')+')'}
}
const shattering=computed(()=>s.value.answer>2&&['出牌','强化'].includes(s.value.kind))

watch([panel,boosting,()=>s.value.turn,()=>s.value.phase],()=>{picked.value=-1})
function use(i:number){
 if(busy.value||s.value.choice)return
 picked.value=-1
 if(boosting.value){
  ask(s.value,'强化',profile.value.wrong,i);boosting.value=false
 }else ask(s.value,'出牌',profile.value.wrong,i)
 drag.value=-1
}
const cards=computed(()=>{
 const a=s.value
 if(panel.value==='图鉴')return cardIds.filter(id=>grade.value==='全部'||rarity(cardIndex(id))===grade.value)
 if(panel.value==='卡组'||a.phase==='升级')return a.deck
 return a.phase==='reward'?a.loot:a.hand
})
const vw=ref(1280)
function onResize(){vw.value=window.innerWidth}
onMounted(()=>{onResize();window.addEventListener('resize',onResize)})
onUnmounted(()=>window.removeEventListener('resize',onResize))
const mobile=computed(()=>vw.value<=640)
const cardWidth=computed(()=>{
 const p=panel.value
 if(mobile.value){
  if(p==='图鉴'||p==='卡组')return Math.min(260,Math.floor((vw.value-80)/2))
  if(!p&&s.value.phase==='battle')return 154
  return 300
 }
 if(p==='图鉴'||p==='卡组')return Math.min(228,Math.floor((vw.value-112)/3))
 if(!p&&s.value.phase==='battle')return 200
 return 312
})
function select(i:number){
 if(busy.value)return
 const a=s.value
 if(panel.value){viewer.value?.open(cards.value[i]);return}
 if(keeping.value){
  if(i<keepCount.value)return
  a.hand.splice(keepCount.value++,0,a.hand.splice(i,1)[0])
  a.cheap=-1
  if(keepCount.value>=a.retain){keeping.value=false;act(a,true)}
  return
 }
 if(a.phase==='升级'&&!upgraded(a.deck[i])){a.deck[i]+=40;finish()}
 else if(a.phase==='reward')claim(a.loot[i])
 else if(!boosting.value && picked.value!==i) picked.value=i
 else use(i)
}
function reset(){
 if(confirm('重新出发将替换本局进度。图鉴和复习记录会保留。')){
  keeping.value=false;profile.value.run=fresh(s.value.wave,s.value.library);panel.value='';boosting.value=false
 }
}
</script>

<template>
<main class="voyage" ref="game" :class="{expanded,paper,daylight:paper,glowing:s.streak>=3,jet:s.streak>=5,animated:s.streak>=8}">
 <svg v-if="paper" width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <filter id="wobble" x="-6%" y="-6%" width="112%" height="112%">
      <feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="4" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="wobbleS" x="-4%" y="-4%" width="108%" height="108%">
      <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="9" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>
</svg>
 <RouteBackdrop v-if="ready" :scene="screen==='play'?scene:'region-01'" :stage="s.step%5"/>
 <button class="save-status" @click="sync">{{status}}</button>
 <section v-if="ready&&screen!=='play'" class="launchpad">
  <div class="folio">
   <small>STELLAR ARCHIVE　/　VOL. 04</small>
   <h1>{{screen==='home'?'星海拾忆':screen==='new'?'开始游戏':screen==='slots'?'继续游戏':'设置'}}</h1>
   <ArtSwitch :paper="paper" @toggle="switchArt"/>
   <template v-if="screen==='home'">
    <p>失序图书馆　·　七章航行手记</p>
    <button class="prime" @click="screen='new'">开始游戏 <ArrowRight :size="18"/></button>
    <button @click="screen='slots'">继续游戏 <small>{{slots.filter(Boolean).length}} / 3</small></button>
    <button @click="screen='settings'">设置</button>
    <RouterLink :to="'/'+$route.params.lang+'/galaxy'">← 返回星图</RouterLink>
   </template>
   <template v-else-if="screen==='settings'">
    <p>外观 · 当前设备记住选择</p>
    <button @click="toggleScreen">{{fullscreen?'退出全屏':'进入全屏'}}</button>
   </template>
   <template v-else>
    <select v-if="screen==='new'" v-model="course" aria-label="航线">
     <option v-for="(name,i) in routes" :value="i" :key="name">{{name}} · {{[15,20,35][i]}} 站</option>
    </select>
    <p>{{screen==='new'?'选择空位启航。已有记录不会被覆盖。':'每个位置只保留最新进度，自动同步，不能回档。'}}</p>
    <div v-for="(v,i) in slots" :key="i" class="slot">
     <button :disabled="screen==='new'?!!v||status!=='已同步':!v" @click="launch(i)">0{{i+1}}　{{v?slotTitle(v):'空白进度'}}</button>
     <button v-if="v&&screen==='new'" :disabled="status!=='已同步'" @click="clearSlot(i)">删除</button>
    </div>
    <button v-if="screen==='slots'&&!slots.some(Boolean)" @click="screen='new'">还没有存档，开始游戏</button>
   </template>
   <button v-if="screen!=='home'" @click="screen='home'">← 返回主菜单</button>
  </div>
 </section>
 <template v-else-if="ready">
 <header :inert="busy">
  <RouterLink :to="'/'+$route.params.lang+'/galaxy'"><ArrowLeft :size="15"/>星图</RouterLink>
  <button :disabled="status!=='已同步'" @click="home">主菜单 · 0{{active+1}}</button>
  <b>✧ 星海拾忆</b>
  <ArtSwitch :paper="paper" @toggle="switchArt"/>
  <button class="screen" :aria-pressed="fullscreen" @click="toggleScreen"><component :is="fullscreen?Minimize:Maximize" :size="16"/>{{fullscreen?'退出全屏':'全屏'}}</button>
  <nav class="tool-tabs"><button v-for="(p,i) in ['卡组','图鉴','首领','航行手册']"  :key="p" @click="openTool(p)"><component :is="tools[i]" :size="15"/>{{p}}</button></nav>
 </header>
 <p v-if="warning">{{warning}}</p>
 <div class="bar">
  <span>{{s.routes.length>total?'未登记坐标 · 隐藏挑战':region[Math.min(region.length-1,sector(s))]+'　'+Math.min(s.step+1,total)+' / '+total}}</span>
  <button @click="panel='航行手册'"><img v-for="i in s.relics.slice(-3)" :key="i" width="24" height="24" :alt="artifacts[i].name" :src="libraryUrl(artifacts[i].files[paper?'day':'night']['32'])"/>遗物 {{s.relics.length}}</button>
 </div>
 <dialog ref="toolsDialog" class="tools-dialog" :aria-label="panel" @close="panel=''" @click.self="panel=''">
  <nav class="tool-tabs">
   <button v-for="(p,i) in toolNames" :key="p" :aria-pressed="p===panel" @click="openTool(p)"><component :is="tools[i===2?3:i]" :size="15"/>{{p}}</button>
   <button aria-label="关闭" @click="panel=''">×</button>
  </nav>
  <section v-if="panel" :key="panel">
  <nav v-if="panel==='图鉴'" class="tool-tabs categories">
   <button v-for="tab in ['卡牌','战机','小怪','首领','指导书','遗物']" :key="tab" :aria-pressed="category===tab" @click="category=tab">{{tab}}</button>
  </nav>
  <div v-if="panel==='图鉴'&&category==='遗物'" class="relic-grid">
   <article v-for="(item,i) in artifacts" :key="item.id"><img width="100" loading="lazy" :alt="item.name" :src="libraryUrl(item.files[paper?'day':'night']['128'])"/><b>{{s.relics.includes(i)?'✓ ':''}}{{relics[i]}}</b><p>{{item.know}}</p></article>
  </div>
  <StarGuide v-else-if="panel==='图鉴'&&category==='指导书'" :run="s"/>
  <FleetAtlas v-else-if="(panel==='图鉴')&&category!=='卡牌'" :group="category" :ship="profile.ship" @equip="profile.ship=$event"/>
  <template v-if="panel==='航行手册'">
   <p>知识共鸣 · 连答 3 题卡框发光，5 题改变尾焰，8 题激活卡画。每连答 10 题，下一张牌减 1 费。答错清空连击。第三、四弹卡牌强化后额外获得 4 护盾。</p>
   <p>粉碎的牌本场无法再抽到，战后自动恢复。手牌与牌堆耗尽且没有组件时，下回合获得应急牌「方法调用」。</p>
   <p>首站可以选一组流派核心牌。精英与守卫更容易掉落传说牌。</p>
   <p>点击敌人切换目标。所有存活敌人的攻击合计后由护盾抵挡，击破全部敌人才会发放奖励。</p>
   <p>点击手牌选中，再点同一张进入答题。点击其他牌可改选，也可直接拖动出牌。左上角数字是费用。每次出牌先回答对应问题，出牌或强化答错会粉碎该牌，本场移除，不耗能量。每回合最多出 3 张零费牌，最多持有 9 张牌、8 点能量。</p>
   <p>战后回复 6 生命。结束回合时，每个组件攻击 3 点，随后敌人攻击，护盾仅当回合有效。数据与组件在本场保留。首领首回合减伤一半，答对觉醒题可破盾。</p>
   <p>同一回合可逐张强化手牌，答对后该牌本场升级，答错只粉碎选中的牌。整备升级永久持续到本局结束。</p>
   <p>互斥锁在敌人攻击后反击，完全格挡也生效。保存点在回合结束时选牌。原子递增的加成由本场同名牌共享。第二航线击败区域守卫额外恢复 18 生命。</p><h3>本局遗物</h3><p>{{s.relics.map(i=>relics[i]).join('　/　')||'击败精英或守卫可获得遗物。'}}</p>
   <h3>待回顾 · {{profile.wrong.length}}</h3>
   <details v-for="i in profile.wrong" :key="i"><summary>{{questions[i][1]}}</summary>{{questions[i][2]}} · {{questions[i][5]}}</details>
   <p>账号自动存档 · 通关 {{profile.wins}} 次</p><button @click="reset">重新出发</button>
  </template>
  <p v-else-if="panel==='图鉴'&&category==='卡牌'">已收集 {{profile.found.length}} / {{cardIds.length}} · 暗色卡尚未收集
   <select aria-label="按稀有度筛选" v-model="grade"><option v-for="r in ['全部','普通','稀有','史诗','传说']" :key="r">{{r}}</option></select></p>
  <div class="cards" v-if="(panel==='图鉴'&&category==='卡牌')||panel==='卡组'">
   <StarCard v-for="(id,i) in cards" :key="i+'-'+id" :id="id" :width="cardWidth"
    :dim="panel==='图鉴'&&!profile.found.includes(id)" @click="select(i)"/>
  </div>
  </section>
 </dialog>
 <template v-if="!panel">
 <div v-if="s.phase==='battle'" class="resonance" aria-live="polite">✦ 知识共鸣 · 连对 {{s.q>=0&&s.answer?(s.answer===2?s.streak+1:0):s.streak}} 题 {{s.q>=0&&s.answer?(s.answer===2&&(s.streak+1)%10===0?' · 下一张 −1 费':''):s.resonant?' · 下一张 −1 费':s.streak>=8?' · 星画苏醒':s.streak>=5?' · 尾焰点亮':s.streak>=3?' · 微光':''}}</div>
 <section v-if="s.q>=0" class="question">
  <small>✦ {{s.kind}}挑战　/　{{q[0]}}</small>
  <p v-if="s.kind==='出牌'">锁定目标 · {{enemies[formation(s)[s.focus].id]}}</p>
  <h2>{{q[1]}}</h2>
  <p>{{s.kind==='出牌'?'答对打出「'+title(s.hand[s.target])+'」 · 答错本场粉碎，不扣能量':s.kind==='事件'?'答对获得卡牌奖励':s.kind==='觉醒'?'答对本回合能量 +1'+(s.ward?'，并击破护盾':''):'答对强化 '+title(s.hand[s.target])+' · 答错本场粉碎'}}</p>
  <button v-for="(opt,i) in s.options" :key="opt" class="option" :class="{good:s.answer&&opt===2,bad:s.answer===opt&&opt!==2}" :disabled="!!s.answer" @click="answer(opt)">{{'ABC'[i]}}　{{q[opt]}}</button>
  <p v-if="s.answer" role="status"><strong>{{s.answer===2?'回答正确':'正确答案 · '+q[2]}}</strong>　{{q[5]}}</p>
  <div v-if="shattering" class="shattered">
   <div class="fragments" aria-hidden="true">
    <div v-for="n in 12" :key="n" :style="shard(n-1)">
     <StarCard :id="s.hand[s.target]" :width="94" disabled/>
    </div>
   </div>
   「{{title(s.hand[s.target])}}」已粉碎 · 战后恢复
  </div>
  <button @click="note=q[0]">查看原文 ↑</button>
  <button v-if="s.answer" class="prime" @click="act(s)">继续 →</button>
 </section>
 <section v-else-if="s.phase==='map'" class="map">
  <small>STELLAR ARCHIVE　 /　0{{sector(s)+1}}</small>
  <h2>{{region[sector(s)]}} · 第 {{s.step+1}} 站</h2>
  <p v-if="s.library">{{zones[sector(s)].topic}} · {{zones[sector(s)].subtitle}}</p>
  <details v-if="!s.step&&!s.build" class="builds">
   <summary>群星共鸣 · 选择开局流派（可选）</summary>
   <button v-for="b in wave.archetypes" :key="b.name" :aria-pressed="buildName===b.name" @click="buildName=b.name">
    {{b.name}} · {{b.feel}}
   </button>
   <template v-for="b in wave.archetypes" :key="b.name">
    <p v-if="b.name===buildName">{{b.cards.join(' · ')}} <button class="prime" @click="startBuild">加入这三张牌</button></p>
   </template>
  </details>
  <p v-if="s.build">✧ {{s.build}}</p>
  <StarRoute :run="s" :regions="region" @enter="enter"/>
  <button v-for="r in s.routes[s.step]" :key="r" class="route" @click="enter(r)">
   <small>{{r}}　↗</small><small v-if="r!=='整备'&&r!=='事件'">{{1+(s.library&&foe(s)>=20?(r==='守卫'?2:Number(s.step>=5||r==='精英')):escortCount(s.step,r==='守卫'))}} 个目标</small>
   <h2>{{r==='事件'?event[0]:r==='整备'?'轨道船坞':enemies[foe(s)]}}</h2>
   {{r==='整备'?'修复或升级':r==='事件'?'调查或绕行':r==='遭遇'?'战斗 · 三选一补牌':'高危 · 额外遗物'}}
  </button>
  <p v-if="!s.step">每回合 3 能量。先答题充能，再出牌击败敌人。护盾可以抵挡当回合攻击。</p>
 </section>
 <section v-else-if="s.phase==='事件'">
  <small>异常信号</small><h1>{{event[0]}}</h1><p>{{event[1]}}</p>
  <button class="prime" @click="ask(s,'事件',profile.wrong)">调查 · 答对补牌{{s.events[s.step]%3===0?' + 遗物':''}}</button>
  <button @click="heal(s,5+s.events[s.step]%5);finish()">绕行 · 回复 {{5+s.events[s.step]%5}}</button>
 </section>
 <section v-else-if="s.phase==='整备'">
  <h1>轨道船坞</h1>
  <button @click="heal(s,24);finish()">修复 24 生命</button>
  <button class="prime" :disabled="s.deck.every(upgraded)" @click="s.phase='升级'">升级一张牌</button>
 </section>
 <section v-else-if="s.phase==='battle'||busy" :inert="busy" @dragover.prevent @drop.prevent="drag>=0&&canPlay(s,drag)&&use(drag)">
  <div class="brief"><span>{{busy?'交战中':s.log||'点击敌人锁定目标'}}</span><b><Swords :size="15"/> 本轮来袭 {{intent(s)}} · 预计损失 {{Math.max(0,intent(s)-s.shield)}}</b></div>
  <button class="attributes" @click="openTool('图鉴');category='指导书'">火力 {{pilots[s.pilot].fire+s.fire}} · 装甲 {{pilots[s.pilot].armor+s.armor}} · 扫描 {{pilots[s.pilot].scan+s.scan}}　ⓘ</button>
  <div v-if="foe(s)>=20&&units[foe(s)-20].role==='boss'" class="resonance">
   {{units[foe(s)-20].name}} · {{units[foe(s)-20].mechanic}}
   <b v-if="foe(s)===20">剩余 {{s.shells}} 层</b>
   <b v-if="foe(s)===38">剩余 {{s.links}} 条依赖</b>
   <button v-if="s.mail.length" :disabled="s.energy<1||!!s.choice" @click="s.energy--;s.data+=2;s.mail.shift()">拆信 ×{{s.mail.length}} · 1 能量换 2 数据</button>
   <button v-if="s.expired" @click="s.expired=false">清理过期信封</button>
  </div>
  <div class="arena" ref="arena">
   <div class="pilot"><small><Shield :size="13"/> {{s.shield}} · 组件 {{s.bots}}</small>
    <FleetModel :index="s.pilot" :state="shipAction||(picked>=0?'charge':'idle')"/>
    <span>{{fleet.units[s.pilot].name}} · 数据 {{s.data}}</span>
    <StarHealth :hp="s.hp" :max="80" label="战机"/>
   </div>
   <div class="formation" :class="{trio:squad.length===3}">
    <button v-for="u in squad" :key="u.i" class="target" :data-slot="u.i" :aria-pressed="u.i===s.focus" @click="lockTarget(u.i)">
     <small>{{u.i===s.focus?'◎ ':''}}攻击 {{attackOf(s,u.i)}} {{!u.i&&s.ward?'减伤':''}}</small>
     <LibraryUnit v-if="u.id>=20" :index="u.id-20" :state="enemyPose(u.i)"/>
     <StarPortrait v-else-if="u.id>=12" :index="u.id-12" :state="enemyPose(u.i)"/>
     <FleetModel v-else :index="3+u.id" :state="enemyPose(u.i)"/>
     <small v-if="s.cover===u.i||s.barrier[u.i]||s.locked[u.i]||s.trap[u.i]">{{[s.cover===u.i&&'挡刀',s.barrier[u.i]&&'盾 '+s.barrier[u.i],s.locked[u.i]&&'禁增益',s.trap[u.i]&&'墨印'].filter(Boolean).join(' · ')}}</small>
     <small v-if="s.vulnerable[u.i]||s.poison[u.i]" class="debuff">{{[s.vulnerable[u.i]&&'易伤 ×'+s.vulnerable[u.i],s.poison[u.i]&&'中毒 ×'+s.poison[u.i]].filter(Boolean).join(' · ')}}</small>
     <span>{{enemies[u.id]}}</span>
     <StarHealth :hp="u.hp" :max="u.max" :label="enemies[u.id]" enemy/>
    </button>
   </div>
  <canvas v-if="busy" aria-hidden="true"/>
  </div>
  <div v-if="s.wheel||s.delivery.length||s.reserve>=0||s.points||s.vm||s.grow||s.freeze||s.discount||s.subscribe||s.temp||s.delayed.length" class="resonance">
   {{[s.wheel&&'时间轮 ×'+s.wheel,s.delivery.length&&'待投递 ×'+s.delivery.length,s.reserve>=0&&'寄存 · '+title(s.reserve),s.vm&&'虚拟机觉醒',s.grow&&'生长 ×'+s.grow,s.freeze&&'时间冻结',s.discount&&'技能 −1 费',s.subscribe&&'订阅 ×'+s.subscribe,s.temp&&'临时数据 '+s.temp,s.delayed.length&&'回合末追击 ×'+s.delayed.length].filter(Boolean).join(' · ')}}
  </div>
  <div v-if="s.choice&&!busy" class="choice">
   <p>{{chooseText[s.choice]||describe(cardIds[s.choice])}} {{s.choice===131?' · 剩余 '+s.points:''}}</p>
   <button v-for="i in choices(s)" :key="i" @click="choose(s,i)">{{s.choice>=102?choiceLabel(s,i):optional(s)?(i?'确认':'跳过'):title(chooseId(i))}}</button>
   <button v-if="s.choice===151" @click="choose(s,-1)">完成选择</button>
   <button v-if="s.choice===54" @click="choose(s,-1)">结束弃牌</button>
  </div>
  <div v-else class="bar"><b>⚡ {{s.energy}}　回合 {{s.turn}}</b><span>牌库 {{s.pile.length}} / 弃牌 {{s.discard.length}}</span>
   <button v-if="!keeping" class="boost" :disabled="!boosting&&s.hand.every(upgraded)" @click="boosting=!boosting">{{boosting?'取消选牌':'挑战强化 · '+s.hand.filter(id=>!upgraded(id)).length}}</button>
   <button class="prime" @click="keeping?keeping=false:closeTurn()">{{keeping?'取消留牌':'结束回合'}}<ArrowRight :size="15"/></button></div>
  <small v-if="s.counter||s.retain||s.nextBots||s.nextShield||s.growth">反击 {{s.counter}} · 留牌 {{s.retain}} · 下回合组件 +{{s.nextBots}} / 护盾 +{{s.nextShield}} · 递增 +{{s.growth}}</small>
  <p v-if="s.choice"></p>
  <p v-else-if="keeping">选择保留至下回合的牌 · {{keepCount}} / {{s.retain}}</p>
  <p v-else-if="boosting">选择未强化的手牌 · 答错将粉碎该牌，本场移除</p>
  <div v-else class="pick-tip">{{picked<0?'点击选牌 · 再点一次出牌':title(s.hand[picked])+' · '+describe(s.hand[picked])+' · 再点一次答题'}}</div>
 </section>
 <section v-else-if="s.phase==='reward'"><h2>战利品 · 选择一张加入卡组</h2><p>{{s.log}}</p><button @click="claim(-1)">跳过补牌 →</button></section>
 <section v-else-if="s.phase==='升级'"><h2>选择本局强化的卡牌</h2><button @click="s.phase='整备'">返回</button></section>
 <section v-else><h1>{{s.phase==='whaleWon'?'钟鲸已归于星海':s.phase==='won'?'星海已点亮':'本次航行结束'}}</h1><p>完成 {{s.step}} 站 · 复习记录已保留</p>
  <template v-if="s.phase==='won'">
   <p>收到未知钟声。保留卡组与遗物，恢复全部生命。挑战结果不影响本次通关。</p>
   <button @click="challengeWhale(s,profile.ship);ask(s,'觉醒',profile.wrong)">追踪信号 · 挑战停摆钟鲸</button>
  </template><button class="prime" @click="reset">再来一局</button></section>
 <div v-if="!panel&&!s.choice&&s.q<0&&['battle','reward','升级'].includes(s.phase)"
  :inert="busy" class="cards" :style="{'--n':Math.max(1,cards.length-1),'--cw':cardWidth+'px'}" :class="{'cards--hand':!panel&&s.phase==='battle'}">
  <StarCard v-for="(id,i) in cards" :key="i+'-'+id" :id="id" :width="cardWidth"
   :cost="s.phase==='battle'?costOf(s,i):undefined"
   :aria-pressed="!panel && s.phase==='battle' ? picked===i : undefined"
   :dim="panel==='图鉴'&&!profile.found.includes(id)"
   :disabled="!panel&&(s.phase==='battle'?(keeping?i<keepCount:boosting?upgraded(id):!canPlay(s,i)):s.phase==='升级'&&upgraded(id))"
   :draggable="!panel&&!keeping&&s.phase==='battle'" @dragstart="drag=i" @dragend="drag=-1" @click="select(i)"/>
 </div>
 </template>
 <NoteSheet v-if="note" :id="note" @close="note=''" @navigate="note=$event"/>
<StarViewer ref="viewer"/>
 </template>
</main>
</template>
<style scoped>
.voyage{position:relative;isolation:isolate;overflow:hidden;min-height:85vh;color:#ecf5ff;background:#070e20;padding:18px max(12px,calc(50% - 560px)) 50px;border-radius:24px;text-align:center}
header,.bar,.arena,.cards,.orbit{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:10px}
header,.bar{border-bottom:1px solid #aedbff35;padding:10px 0;font-size:14px}
header b{margin-right:auto;letter-spacing:3px}
.bar{justify-content:space-between}
.bar strong{color:#ffb1ad}
button:not(.star-card),a{display:inline-flex;align-items:center;justify-content:center;gap:7px;color:inherit;text-decoration:none;line-height:1.4;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;border:1px solid #b2c8ef50;border-radius:999px;background:linear-gradient(#ffffff12,#fff0),#162441dd;padding:10px 16px;transition:transform 220ms var(--ease),background .16s,border-color .16s,box-shadow .22s}
button:not(.star-card,.target):enabled:hover,a:hover{transform:translateY(-1px);box-shadow:0 10px 24px -12px #73ebd6}
button:not(.star-card,.target):enabled:active,a:active{transform:translateY(1px);box-shadow:none}
button.prime:not(.star-card){background:linear-gradient(130deg,#bfffee,#71daca);color:#062730;border-color:#b5ffee}
button.route:not(.star-card){display:inline-block;border-radius:22px}
button.option:not(.star-card){display:flex;justify-content:flex-start;border-radius:14px}
button.save-status:not(.star-card){background:none;border:0;color:#b6c9e2;font-size:12px;padding:3px}
button.good:disabled:not(.star-card){background:#92efdb;color:#09273a}
button.bad:disabled:not(.star-card){background:#893449}
button:not(.star-card):disabled{opacity:.52;cursor:default}
button:not(.star-card):hover:enabled,a:hover,.good:disabled,.prime{color:#072233;background:#92efdb;opacity:1}
.bad:disabled{background:#893449;opacity:1}
section{padding:22px 0}
h1,h2,h3{color:inherit;line-height:1.4;margin:18px 0}
h1{font-size:clamp(32px,5vw,60px);letter-spacing:.12em}
small,p,details{color:#b7cde6;line-height:1.7}
details{padding:8px;cursor:pointer}
small{display:block}
section>button{margin:6px}
.map{padding-top:12px}
.orbit{margin:42px auto;flex-wrap:nowrap;max-width:740px;background:linear-gradient(#7caae755,#7caae755) center 23px/80% 1px no-repeat}
.orbit span{flex:1;color:#849dc8;font-size:32px}
.orbit small{font-size:12px}
.now{color:#acfff2!important;text-shadow:0 0 22px #00ffee}
.route{min-width:min(260px,90%);padding:24px;background:linear-gradient(125deg,#37628777,#18224788);border-color:#96d9e8}
.route:hover small{color:inherit}
.question{max-width:660px;margin:auto;padding:6vh 0;text-align:left}
.option{display:block;width:100%;text-align:left;margin:10px 0;padding:18px}
.arena canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4}
.arena{position:relative;justify-content:space-around;flex-wrap:nowrap;min-height:220px}

.arena strong{color:#ffe1a6;animation:hit .45s}
.cards{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:center;gap:28px 16px;margin-top:22px;padding:8px 0 16px}
.cards--hand{gap:26px 12px}
@keyframes float{50%{transform:translateY(-8px)}}
@keyframes hit{from{transform:scale(1.35);opacity:.3}}
@media(max-width:640px){
 header,.bar{font-size:12px;gap:4px}
 header b{letter-spacing:0}
 button,a{padding:8px}
 .cards{gap:24px 12px;padding:10px 0 14px}
 .cards--hand{flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;margin:0 -4px;padding:22px 6px 20px;gap:12px;scrollbar-width:thin}
 .cards--hand>*{flex:0 0 auto}
 .arena{font-size:12px;min-height:160px}
 .arena strong{max-width:25%}
 section{padding:10px 0}
}
.cards.cards--hand{flex-wrap:nowrap;justify-content:center;gap:0;overflow:visible;margin:0;padding:55px 0 20px}
.cards--hand :deep(button.star-card){transition:transform .2s;background:transparent;padding:0;border:none;box-sizing:border-box}
.cards--hand :deep(button.star-card + button.star-card){margin-left:min(10px,calc((100% - var(--cw)) / var(--n) - var(--cw)))}
.cards--hand :deep(button.star-card:is(:hover,:focus-visible)){z-index:20;transform:translateY(-40px) scale(1.06)}
.cards--hand :deep(button.star-card:is(:hover,:focus-visible)::after){content:'';position:absolute;inset:95% 0 -45px}
.cards :deep(button.star-card){background:transparent;padding:0;border:0}
@media(max-width:640px){
 .cards.cards--hand{overflow-x:auto;justify-content:safe center;padding-inline:6px}
 .cards--hand :deep(button.star-card + button.star-card){margin-left:clamp(calc(36px - var(--cw)),calc((100% - var(--cw)) / var(--n) - var(--cw)),8px)}
}
.pick-tip{font-size:13px;color:#ffe1a6;margin-top:8px}
.cards--hand :deep(button.star-card[aria-pressed=true]){
 z-index:19;transform:translateY(-40px) scale(1.06);
 outline:2px solid #ffda8b;outline-offset:2px;box-shadow:0 0 22px #ffbc5366
}
.cards--hand :deep(button.star-card[aria-pressed=true]::after){content:'';position:absolute;inset:95% 0 -45px}
.tool-tabs{display:flex;align-items:center;gap:6px;justify-content:center}
.tools-dialog{padding:0;margin:auto;width:min(1080px,95vw);max-width:95vw;max-height:86dvh;background:linear-gradient(135deg,#192844,#080e21);color:#edf4ff;border:1px solid #bfa26599;border-radius:20px;overscroll-behavior:contain;overflow:auto}
.tools-dialog::backdrop{background:#020718cf;backdrop-filter:blur(6px)}
.tools-dialog .tool-tabs{position:sticky;top:0;background:#101b32;z-index:30;padding:12px 5px;border-bottom:1px solid #e4c58255}
.tool-tabs button[aria-pressed=true]{background:#ffe2a5;color:#1c2035}
.tools-dialog section{padding:18px;overflow-wrap:anywhere}
.tools-dialog p,.tools-dialog details{max-width:700px;margin:12px auto;text-align:left}
.tools-dialog .cards{gap:22px 12px}
.voyage .question{overflow-wrap:anywhere}
@media(max-width:640px){
 header .tool-tabs{width:100%}
 .tool-tabs button:not(.star-card){padding:9px 7px;font-size:13px}
 .tools-dialog section{padding:12px 5px}
 .tools-dialog .cards{gap:18px 6px}
}
.tools-dialog .categories{position:static;background:transparent;padding-top:0}
.voyage:fullscreen,.voyage.expanded{position:fixed;inset:0;width:100%;height:100dvh;overflow:auto;border-radius:0;z-index:9999;box-sizing:border-box;overscroll-behavior:contain}
:global(body:has(.voyage.expanded)){overflow:hidden}
.voyage>.bar{padding-inline:12px;box-sizing:border-box}
.brief,.brief b,.pilot small{display:flex;align-items:center;gap:6px}
.brief{justify-content:space-between;color:#b8cdec;font-size:13px;flex-wrap:wrap}
.brief b{color:#ffb3a6}
.pilot{display:flex;flex-direction:column;align-items:center;gap:3px;width:26%;max-width:212px;padding:8px;border-radius:20px;box-sizing:border-box;font-size:13px;background:#09142c77}
.pilot .meter{width:100%}
.voyage .attributes:not(.star-card){margin:8px auto 0;padding:6px 13px;font-size:12px}
.voyage .tool-tabs.categories{flex-wrap:wrap}
@media(max-width:640px){.arena .pilot{padding:4px}.pilot .meter{font-size:10px;line-height:14px}}
.pilot small{justify-content:center}
.formation{width:62%;display:flex;align-items:center;justify-content:center;gap:9px}
.formation button.target:not(.star-card){display:flex;flex-direction:column;gap:3px;min-width:0;width:100%;max-width:212px;border-radius:20px;background:#09142c77;padding:8px;color:#fff;box-sizing:border-box}
.formation button.target[aria-pressed=true],.formation button.target:hover{border-color:#f1c781;background:linear-gradient(#cca66a1c,#13233e99);box-shadow:inset 0 0 24px #ffcb6a1f}
.pilot small{white-space:nowrap;gap:3px}.target small{color:#ffc589;font-size:12px}
.target .meter,.target :deep(.fleet-model),.target :deep(.boss){width:100%}
.arena{padding:16px 0}
@media(max-width:640px){
 .arena{gap:4px;justify-content:space-between}
 .pilot{width:27%;font-size:11px}
 .pilot small{font-size:10px;flex-wrap:wrap}
 .formation{width:70%;gap:4px}
 .formation.trio{display:grid;grid-template-columns:1fr 1fr;align-items:center}
 .trio button:first-child{grid-row:span 2}
 .formation button.target:not(.star-card){font-size:11px;padding:4px;border-radius:13px}
 .target small{font-size:10px}
 .target .meter{font-size:10px;line-height:14px}
 .trio button:not(:first-child) :deep(.fleet-model){max-width:74px}
 .brief{font-size:11px}
 .voyage .tool-tabs button:not(.star-card){gap:4px;font-size:12px;padding:8px}
 .voyage header .tool-tabs{flex-wrap:wrap}
 .bar{justify-content:center}
}
@media(prefers-reduced-motion:reduce){.voyage button{transition:none!important}}

.voyage header,.voyage>.bar,.voyage .map h2,.brief,.voyage .pilot{text-shadow:0 1px 5px #010410,0 0 12px #060b1e}
.voyage .question{background:#071122da;border:1px solid #d7b67144;border-radius:22px;padding:24px;box-sizing:border-box;margin:24px auto}
.voyage:fullscreen :deep(.backdrop),.voyage.expanded :deep(.backdrop){position:fixed}
.brief>span,.brief>b,.target small,.pilot small,.voyage>.bar>span:not(.meter){
 background:rgba(5,13,32,.78);border-radius:14px;padding:3px 8px;line-height:1.45
}
@media(max-width:640px){
 .brief>span,.brief>b,.target small,.pilot small,.voyage>.bar>span:not(.meter){padding:3px 4px}
 .brief{gap:3px}
 .target small{white-space:nowrap}
}
</style>



<style src="../styles/starPaper.css"></style>

<style scoped>
.resonance,.builds,.choice{margin:12px auto;padding:10px;border:1px dashed #cf994a;border-radius:14px;background:#09142ccc;color:#ffdfa8}
.paper :is(.resonance,.builds,.choice){background:#fff8ebed;color:#613918}
.builds summary{cursor:pointer}
.builds button,.choice button,select{margin:5px;padding:8px 14px;border-radius:12px}
.builds button[aria-pressed=true]{outline:3px solid #e78450}
.question .option:is(.good,.bad):disabled{opacity:1}
.shattered{font-weight:bold;margin-bottom:14px}
.fragments{position:relative;width:94px;height:138px;margin:8px auto;pointer-events:none}
.fragments>div{position:absolute;inset:0;animation:break-card .92s cubic-bezier(.28,.03,.57,.99) forwards}
@keyframes break-card{0%,18%{transform:none}23%{filter:brightness(2)}100%{transform:translate(var(--x),var(--y)) rotate(var(--spin)) scale(.46);opacity:0}}
.glowing .cards--hand :deep(.star-card__stage){filter:drop-shadow(0 0 7px #ffbc49)}
.jet .pilot{position:relative;isolation:isolate}
.jet .pilot:before{content:'';position:absolute;left:0;top:39%;width:46%;height:20%;z-index:-1;background:linear-gradient(90deg,transparent,#fb9a33,#fff5b0);clip-path:polygon(0 20%,100% 0,85% 100%,12% 75%,48% 55%)}
@media(prefers-reduced-motion:no-preference){
 .animated .cards--hand :deep(:is(.art__view,.w3__artclip)>:first-child){animation:resonate 3s ease-in-out infinite alternate}
 .jet .pilot:before{animation:resonate .35s infinite alternate}
}
@keyframes resonate{to{transform:scale(1.1);filter:brightness(1.35) saturate(1.4)}}
@media(prefers-reduced-motion:reduce){.fragments>div{animation:none;opacity:.45;filter:grayscale(1)}}
</style>

<style scoped>
.launchpad{min-height:72dvh;display:grid;place-items:center;padding:26px 0}
.folio{width:min(440px,100%);padding:36px clamp(12px,4vw,40px);border:1px solid #d8b97599;border-radius:28px;background:#0b152cec;box-shadow:0 24px 65px #07122940;display:grid;gap:12px;box-sizing:border-box}
.paper .folio{background:#fff9eaf5;border:2px solid #70452b;box-shadow:5px 6px #79503655}
.folio h1{font-size:clamp(30px,5vw,46px);letter-spacing:.12em;margin:6px 0}
.folio p{margin:0 0 10px}
.folio button:not(.star-card),.folio a{min-height:46px;font-size:16px}
.folio .art-switch{justify-self:center;margin:2px 0 8px;white-space:nowrap}
.slot{display:flex;gap:6px}
.slot button:first-child{flex:1;font-size:14px}
.folio select{padding:12px;border-radius:14px;background:#fff6de;color:#382618}
.relic-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(170px,100%),1fr));gap:14px}
.relic-grid article{border:1px solid #ceae7566;border-radius:15px;padding:12px}
.relic-grid b{display:block}
</style>
