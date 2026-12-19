<script setup lang="ts">
import {face} from '../lib/waveFace'
import {third} from '../lib/starData'
import paperArt from "../styles/recursion-paper.svg"
import {inject,computed,ref,getCurrentInstance} from 'vue'
import waveArt from '../lib/waveArt.json'
import {names,effect,describe,cardIndex,upgraded as isPlus,family,scaling,extras} from '../lib/starData'
import {cardSchools,renderStarCardArt} from '../lib/starCardArt'
import '../styles/starCard.css'

const props=withDefaults(defineProps<{
  id:number
  cost?:number
  width?:number
  dim?:boolean
  disabled?:boolean
}>(),{width:300,dim:false,disabled:false})

const paper=inject('star-paper',ref(false))
const baseId=computed(()=>cardIndex(props.id))
const upgraded=computed(()=>isPlus(props.id))
const compact=computed(()=>props.width<=260)
const school=computed(()=>cardSchools[family(baseId.value)])
const themeVars=computed(()=>school.value.vars as Record<string,string>)
const e=computed(()=>effect(props.id))
const name=computed(()=>names[baseId.value])
const uid='face'+getCurrentInstance()!.uid
const artSvg=computed(()=>(baseId.value<40?renderStarCardArt(baseId.value):waveArt[baseId.value-40]).split('sc'+baseId.value).join(uid))
const sigils=[
 'M12 2L21 6V12Q21 18 12 23Q3 18 3 12V6Z M7 11L11 15 17 8',
 'M3 5Q12 0 21 5V19Q12 24 3 19Z M3 5Q12 10 21 5M3 12Q12 17 21 12',
 'M12 22C-3 17 4 2 12 12C20 2 27 17 12 22ZM12 12V2M7 4L12 8 17 4',
 'M14 1L4 14H11L9 23 21 9H14Z'
]


const items=computed(()=>{
  const x=e.value,arr:string[]=[]
  if(x.hit)arr.push('攻击 '+x.hit)
  if(x.block)arr.push('护盾 '+x.block)
  if(x.draw)arr.push('抽牌 '+x.draw)
  if(x.data)arr.push('数据 +'+x.data)
  if(x.bots)arr.push('组件 +'+x.bots)
  if(x.gain)arr.push('能量 +'+x.gain)
  if(x.scale)arr.push(scaling[x.scale])
  if(extras[baseId.value])arr.push(extras[baseId.value])
  return arr
})

/** 主数值行：§6.2 优先级（攻击 → 护盾 → 能量 → 抽牌 → 数据 → 组件） */
const main=computed(()=>{
  const x=e.value
  if(x.hit>0)return {label:'攻击',value:String(x.hit),text:'攻击 '+x.hit}
  if(x.block>0)return {label:'护盾',value:String(x.block),text:'护盾 '+x.block}
  if(x.gain>0)return {label:'能量',value:'+'+x.gain,text:'能量 +'+x.gain}
  if(x.draw>0)return {label:'抽牌',value:String(x.draw),text:'抽牌 '+x.draw}
  if(x.data>0)return {label:'数据',value:'+'+x.data,text:'数据 +'+x.data}
  if(x.bots>0)return {label:'组件',value:'+'+x.bots,text:'组件 +'+x.bots}
  return {label:'',value:'',text:''}
})

const secondary=computed(()=>items.value.filter(t=>t!==main.value.text))
const solo=computed(()=>secondary.value.length===0)
const fxText=computed(()=>secondary.value.join(' · '))
/** 效果句过长时折成两行并隐藏注脚（§4.7） */
const longFx=computed(()=>!solo.value&&fxText.value.replace(/\s/g,'').length>14)

const splitNums=(s:string)=>s.split(/([+-]?\d+)/g).filter(Boolean).map(t=>({t,num:/^[+-]?\d+$/.test(t)}))
const fxLines=computed(()=>longFx.value?secondary.value.map(splitNums):[splitNums(fxText.value)])

/** 公式注脚：仅 scale > 0 时生成（§6.4） */
const note=computed(()=>{
  const x=e.value
  if(!x.scale)return ''
  const factor=x.scale===3?4:x.scale>=4?2:3
  const suffix=(x.scale===1||x.scale===5)?'本回合已出牌数':(x.scale===2||x.scale===4)?'当前数据':'当前组件数'
  const base=x.hit>0?x.hit+' + ':''
  return '伤害 = '+base+factor+' × '+suffix
})

const typeLabel=computed(()=>e.value.hit>0?'攻击':'技能')
const ariaLabel=computed(()=>'卡牌：'+name.value+'，'+(third(baseId.value)?.schoolName??school.value.name)+'系，费用 '+(props.cost??e.value.cost)+'，'+describe(props.id)+(upgraded.value?'，已强化':''))

const root=ref<HTMLButtonElement|null>(null)
const stage=ref<HTMLSpanElement|null>(null)

const rootStyle=computed(()=>({width:props.width+'px',height:(props.width*584/400)+'px'}))
const stageStyle=computed(()=>({transform:'scale('+(props.width/400)+')'}))

function reduced(){
  return typeof window!=='undefined'&&!!window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
function move(ev:PointerEvent){
  if(props.disabled||props.dim||ev.pointerType==='touch'||reduced())return
  const el=stage.value,r=root.value?.getBoundingClientRect()
  if(!el||!r||!r.width||!r.height)return
  const px=Math.min(1,Math.max(0,(ev.clientX-r.left)/r.width))
  const py=Math.min(1,Math.max(0,(ev.clientY-r.top)/r.height))
  el.style.setProperty('--ry',((px-.5)*9).toFixed(2)+'deg')
  el.style.setProperty('--rx',((.5-py)*7).toFixed(2)+'deg')
  el.style.setProperty('--sx',(px*100).toFixed(1)+'%')
  el.style.setProperty('--sy',(py*100).toFixed(1)+'%')
}
function leave(){
  const el=stage.value
  if(!el)return
  el.style.setProperty('--ry','0deg')
  el.style.setProperty('--rx','0deg')
}
</script>

<template>
<button ref="root" type="button" class="star-card" :class="{'is-dim':dim,sketch:paper}" :disabled="disabled"
 :style="rootStyle" :aria-label="ariaLabel" @pointermove="move" @pointerleave="leave" @pointercancel="leave">
 <span ref="stage" class="star-card__stage" :style="stageStyle" aria-hidden="true">
  <span v-if="baseId>=52" class="wave-face" v-html="face(third(baseId),paper?'day':'night',uid,upgraded,cost??e.cost)"/>
  <span v-else class="tilt-wrap">
   <span class="card" :class="{'card--compact':compact}" :data-plus="upgraded?'true':'false'" :data-school="family(baseId)" :style="paper?undefined:themeVars">
    <span class="inner"></span>
    <span class="card__inlay"></span>

    <!-- 卡顶星芒饰件 -->
    <svg class="finial" viewBox="0 0 38 38">
     <defs>
      <linearGradient :id="'fin_'+uid" x1="0" y1="0" x2="1" y2="1">
       <stop offset="0" stop-color="#fff2cd"/><stop offset=".45" stop-color="#e2b568"/><stop offset="1" stop-color="#8a5a22"/>
      </linearGradient>
     </defs>
     <path d="M19 1.5l4.2 11.2L34.5 17l-11.3 4.3L19 32.5l-4.2-11.2L3.5 17l11.3-4.3z" :fill="'url(#fin_'+uid+')'" stroke="#1a0b07" stroke-width="2" stroke-linejoin="round"/>
     <circle cx="19" cy="17" r="4.6" :style="{fill:themeVars['--enamel-2']}" stroke="#2a0c06" stroke-width="1.6"/>
     <circle cx="17.8" cy="15.6" r="1.4" fill="#ffd2b8" opacity=".85"/>
    </svg>

    <!-- 费用宝珠 -->
    <span class="orb">
     <svg class="orb__nibs" viewBox="0 0 74 74">
      <g fill="#ffe7b4" stroke="#4a2c0e" stroke-width="1">
       <path d="M37 1l4.6 7H32.4z"/><path d="M37 73l4.6-7H32.4z"/>
       <path d="M1 37l7-4.6v9.2z"/><path d="M73 37l-7-4.6v9.2z"/>
      </g>
      <g fill="#fff6d8">
       <path d="M12 12l3.4 1.2-2.2 2.2z"/><path d="M62 12l-3.4 1.2 2.2 2.2z"/>
       <path d="M12 62l3.4-1.2-2.2-2.2z"/><path d="M62 62l-3.4-1.2 2.2-2.2z"/>
      </g>
     </svg>
     <span class="orb__gem"><b class="orb__num">{{cost??e.cost}}</b></span>
    </span>

    <!-- 卡名铭牌 -->
    <span class="title">
     <span class="title__bg">
      <span class="title__h"><span>{{name}}</span><i class="plus">+</i></span>
     </span>
    </span>

    <!-- 拱顶观星窗 -->
    <span class="art">
     <span v-if="paper && baseId===2" class="art__view"><img :src="paperArt" alt=""/></span>
     <span v-else class="art__view" v-html="artSvg"></span>
     <svg v-if="!e.hit" viewBox="0 0 32 32" class="skill-seal">
      <circle cx="16" cy="16" r="15" fill="#0c152b" stroke="#e6c682"/>
      <path :d="sigils[family(baseId)]" transform="translate(4 4)" fill="none" stroke="currentColor" stroke-width="1.7"/>
     </svg>
    </span>

    <!-- 类型牌匾 -->
    <span class="type">
     <span class="type__bg"><i></i><span>{{typeLabel}}</span><i></i></span>
    </span>

    <!-- 效果铭板 -->
    <span class="desc" :class="{'desc--solo':solo,'desc--long':longFx}">
     <span v-if="solo" class="solo-line"></span>
     <span class="dmg"><span class="dmg__k">{{main.label}}</span><b class="dmg__v">{{main.value}}</b></span>
     <template v-if="!solo">
      <span class="hr"><i></i><b>✦</b><i></i></span>
      <span class="fx" :class="{'fx--multi':longFx}"><span v-for="(line,li) in fxLines" :key="li" class="fx__line"><template v-for="(seg,i) in line" :key="i"><b v-if="seg.num" class="fx__v">{{seg.t}}</b><template v-else>{{seg.t}}</template></template></span></span>
      <span v-if="note&&!longFx" class="note">{{note}}</span>
     </template>
     <span v-else class="solo-line solo-line--b"></span>
    </span>

    <!-- 系别珐琅徽章 -->
    <span class="seal">
     <span class="seal__core">
      <svg viewBox="-12 -12 24 24"><path :d="school.glyph" fill="none" stroke="#fff0d6" stroke-width="2" stroke-linejoin="round"/></svg>
     </span>
    </span>
    <span class="school">{{school.label}}</span>

    <!-- 颗粒与流光 -->
    <svg class="card__grain">
     <filter :id="'grain_'+uid"><feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
     <rect width="100%" height="100%" :filter="'url(#grain_'+uid+')'"/>
    </svg>
    <span class="sheen"></span>
   </span>
  </span>
 </span>
</button>
</template>

<style>
.wave-face{display:block;transform:rotateX(calc(var(--pitch,0deg) + var(--rx,0deg))) rotateY(calc(var(--yaw,0deg) + var(--ry,0deg)));transition:transform .15s}
.wave-face .w3{font-size:10px}
.is-dim .wave-face{filter:grayscale(.9) brightness(.6)}
.wave-face .w3__sheen{background:radial-gradient(340px circle at calc(var(--spot,50%) + var(--sx,50%) - 50%) var(--sy,28%),#fff7,transparent 70%);opacity:var(--light,.35)}
</style>
