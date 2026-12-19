<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { getKnowledgeSource, listKnowledgeNodes } from '../lib/knowledge'
import { eligible, excerpts, routeFor, rate, type Memory } from '../lib/expedition'

const props = defineProps<{ en:boolean }>()
const emit = defineEmits<{ read:[id:string], stars:[value:Record<string,number>] }>()
const tr = (zh:string,en:string)=>props.en ? en : zh
const pool = new Map(listKnowledgeNodes().filter(eligible).map(n=>[n.id,n]))
import {auth} from '../lib/auth'
const key='galaxy-expedition-v1'+(auth.state.user?':'+auth.state.user.pid:'')
const saved = ref(true)
const state = ref<{records:Record<string,Memory>, day:number, daily:string[], roam:string[]}>({
  records:{},day:-1,daily:[],roam:[]
})
try {
  const data=JSON.parse(localStorage.getItem(key)||'null')
  if(data?.records && Array.isArray(data.daily) && Array.isArray(data.roam)) {
    state.value = {
      records:Object.fromEntries(Object.entries<Memory>(data.records).filter(([id,m])=>pool.has(id)&&Number.isFinite(m?.due))),
      day:data.day, daily:data.daily.filter((id:string)=>pool.has(id)).slice(0,3),
      roam:data.roam.filter((id:string)=>pool.has(id))
    }
  }
} catch { saved.value=false }
function save(){
  try {localStorage.setItem(key,JSON.stringify(state.value)); saved.value=true}
  catch {saved.value=false}
}
function refresh(){
  const now=new Date()
  const day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000
  const s=state.value
  if(day!==s.day || !s.daily.length){
    s.day=day
    s.daily=routeFor([...pool.keys()],s.records,day).slice(0,3)
    save()
  }
}
refresh()
const timer=window.setInterval(refresh,30000)
onBeforeUnmount(()=>clearInterval(timer))
const due=computed(()=>Object.values(state.value.records).filter(m=>m.due<=state.value.day).length)
watch(()=>state.value, s=>{
  const stars:Record<string,number>={}
  for(const [id,m] of Object.entries(s.records)){
    stars[id]=m.due<=s.day ? 0 : m.level<2 ? -1 : (m.due-s.day)/(m.due-m.day)
  }
  emit('stars',stars)
},{deep:true,immediate:true})

const dialog=ref<HTMLDialogElement>()
const mode=ref<'daily'|'roam'>('daily')
const pending=computed(()=>state.value.daily.filter(id=>state.value.records[id]?.day!==state.value.day))
const done=computed(()=>state.value.daily.length-pending.value.length)
const node=computed(()=>pool.get((mode.value==='daily'?pending.value:state.value.roam)[0]))
const card=ref<{heading:string,body:string}>()
const failed=ref(false)
const index=ref(0)
const retry=ref(0)
watch([node,retry,mode],async ([n],_,cleanup)=>{
  card.value=undefined
  failed.value=false
  if(!n)return
  let active=true
  cleanup(()=>{active=false})
  try {
    const cards=excerpts(await getKnowledgeSource(n.id))
    if(!active)return
    const m=state.value.records[n.id]
    index.value=m && m.level<2 ? m.index ?? m.day : state.value.day
    card.value=cards[index.value%cards.length] || {heading:'',body:tr('请打开原文复习这篇笔记。','Open the note to review.')}
  } catch { if(active) failed.value=true }
},{immediate:true})
function start(next:'daily'|'roam'){
  refresh()
  const s=state.value
  if(next==='roam' && !s.roam.length){
    s.roam=routeFor([...pool.keys()],s.records,s.day)
    if(!s.roam.length)s.roam=routeFor([...pool.keys()],{},s.day)
    save()
  }
  mode.value=next
  dialog.value?.showModal()
}
function advance(score:number){
  const id=node.value?.id
  if(!id)return
  const s=state.value
  if(score>=0)s.records[id]= {...rate(s.records[id],s.day,score),index:index.value}
  s.roam=s.roam.filter(x=>x!==id)
  save()
}
function read(id:string){
  dialog.value?.close()
  emit('read',id)
}
</script>

<template>
  <div class="launch">
    <button @click="$router.push('/'+(en?'en':'zh')+'/galaxy/cards')">{{tr('星海拾忆','Cards')}}</button>
    <button @click="start('daily')">✦ {{tr('每日远征','Daily')}} · {{done}}/{{state.daily.length}}</button>
    <button @click="start('roam')">{{tr('星际漫游','Roam')}} ↗</button>
  </div>
  <dialog ref="dialog" aria-labelledby="mission" @click.self="dialog?.close()">
    <section>
      <header>
        <strong id="mission">{{ mode==='daily'?tr('每日远征','Daily expedition'):tr('星际漫游','Star roam') }}</strong>
        <span>{{mode==='daily'?done+' / '+state.daily.length:tr('剩余 ','Left ')+state.roam.length}}</span>
        <button @click="dialog?.close()" :aria-label="tr('关闭','Close')">×</button>
      </header>
      <div class="track" v-if="mode==='daily'">
        <i v-for="id in state.daily" :key="id" :class="{lit:!pending.includes(id)}"/>
      </div>
      <template v-if="node">
        <small>✧　{{node.topic}} · {{state.records[node.id]?tr('再次回忆','Review'):tr('初次探索','New')}}</small>
        <h2>{{node.title}}</h2>
        <article :key="node.id">
          <template v-if="card">
            <b v-if="card.heading && card.heading!==node.title">{{card.heading}}</b>
            <p>{{card.body}}</p>
          </template>
          <button v-else-if="failed" @click="retry++">{{tr('加载失败，重试','Retry loading')}}</button>
          <span v-else>⋯</span>
        </article>
        <nav>
          <button @click="read(node.id)">{{tr('查看原文','Read note')}} ↗</button>
          <button v-if="mode==='roam'" @click="advance(-1)">{{tr('跳过','Skip')}} →</button>
        </nav>
        <footer>
          <button v-for="(label,i) in (en?['Forgot','Unsure','Got it']:['忘了','模糊','记得'])" :key="label" :disabled="!card" @click="advance(i)">{{label}}</button>
        </footer>
      </template>
      <template v-else>
        <h2>✦ {{mode==='daily'?tr('今日远征完成','Daily mission complete'):tr('本轮漫游结束','Journey complete')}}</h2>
        <button @click="dialog?.close()">{{tr('返回星图','Back to galaxy')}}</button>
        <button v-if="mode==='daily'" @click="start('roam')">{{tr('继续漫游','Keep exploring')}} →</button>
      </template>
      <aside>{{tr('青环随时间变暗 · 紫环待巩固 · 金环到期','Teal fades over time · Violet needs practice · Gold is due')}} · {{due}} {{tr('待复习','due')}}</aside>
      <p v-if="!saved">{{tr('本次进度无法保存到浏览器','Browser storage unavailable')}}</p>
    </section>
  </dialog>
</template>

<style scoped>
.launch,dialog { color:#eef4ff; background:#101931f5; border:1px solid #98baff40; box-shadow:0 12px 42px #02091c66 }
.launch {position:absolute; bottom:56px; left:50%; transform:translateX(-50%); display:flex; white-space:nowrap; padding:4px; border-radius:24px; z-index:4}
button {cursor:pointer; font:inherit; font-size:14px; color:inherit; border:none; background:transparent; border-radius:22px; padding:10px 14px}
.launch button:first-child,footer button:last-child {background:#a6ede6;color:#12253a}
button:hover {box-shadow:inset 0 0 0 1px #aae5ff}
dialog {margin:auto; padding:0; width:min(440px,92vw); max-height:88dvh; border-radius:24px}
dialog::backdrop {background:#03081db8; backdrop-filter:blur(5px)}
section {padding:clamp(16px,5vw,26px); background:radial-gradient(ellipse at 90% 0,#33477d55,transparent 65%)}
header,nav,footer,.track {display:flex;align-items:center;justify-content:space-between;gap:6px}
header span {margin-left:auto;font-variant-numeric:tabular-nums}
header button {font-size:22px}
.track i {flex:1;height:3px;background:#ffffff20;border-radius:2px}
.track .lit {background:#97eae6}
small {display:block;margin-top:24px;color:#a6ede6}
h2 {font-size:22px; margin:10px 0 18px;color:inherit}
article {border-radius:14px; background:#ffffff0b; padding:16px; max-height:32dvh; overflow:auto; line-height:1.8; overflow-wrap:anywhere}
article p {margin:4px 0; white-space:pre-wrap}
nav,aside,header span {color:#b1c1dc}
footer button {flex:1;background:#ffffff12}
aside {margin-top:20px;font-size:12px}
@media(max-width:480px){.launch button{padding:10px 7px;font-size:12px}}
</style>

