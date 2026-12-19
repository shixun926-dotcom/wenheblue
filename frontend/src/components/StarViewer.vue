<script setup lang="ts">
import {ref} from 'vue'
import StarCard from './StarCard.vue'
import {rarity,describe,names,cardIndex,cardIds,upgraded} from '../lib/starData'
const modal=ref<HTMLDialogElement>(),id=ref(0),plus=ref(false)
const light=ref(85),pitch=ref(0),yaw=ref(0),spot=ref(35)
const width=ref(400)
function reset(){light.value=85;pitch.value=0;yaw.value=0;spot.value=35}
function open(card:number){
 width.value=Math.min(400,window.innerWidth-76,Math.max(215,window.innerHeight*.53))
 id.value=cardIndex(card);plus.value=upgraded(card);reset();modal.value?.showModal()
}
defineExpose({open})
</script>
<template>
<dialog ref="modal" aria-label="卡面观察室" @click.self="modal?.close()">
 <div class="studio">
  <StarCard :id="cardIds[id]+(plus?40:0)" :width="width" :style="{'--light':light/100,'--pitch':pitch+'deg','--yaw':yaw+'deg','--spot':spot+'%'}"/>
  <div class="controls">
   <button @click="modal?.close()">关闭 ×</button>
   <h2>{{names[id]}}</h2>
   <p style="max-width:245px">{{rarity(id)}} · {{describe(cardIds[id]+(plus?40:0))}}</p>
   <button @click="plus=!plus">{{plus?'强化形态':'普通形态'}} ⇄</button>
   <label>水平 {{yaw}}°<input type="range" min="-28" max="28" v-model.number="yaw"/></label>
   <label>俯仰 {{pitch}}°<input type="range" min="-24" max="24" v-model.number="pitch"/></label>
   <label>光位<input type="range" v-model.number="spot"/></label>
   <label>闪光<input type="range" v-model.number="light"/></label>
   <button @click="reset">恢复默认</button>
  </div>
 </div>
</dialog>
</template>
<style scoped>
dialog{margin:auto;padding:0;background:#090f23;color:#ffedc5;border:1px solid #af895a;border-radius:22px;max-height:95dvh;max-width:96vw}
dialog::backdrop{background:#020714dd;backdrop-filter:blur(8px)}
.studio{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:28px;padding:32px;background:radial-gradient(ellipse at 25% 28%,#374568,#060c1a 70%)}
.controls{min-width:220px;position:relative}
label{display:flex;justify-content:space-between;margin:16px 0;accent-color:#edc07e}
.controls button{padding:8px 15px;color:inherit;background:#28354d;border-radius:20px;border:1px solid #a58858;cursor:pointer}
.studio :deep(.card){transform:rotateX(calc(var(--pitch) + var(--rx,0deg))) rotateY(calc(var(--yaw) + var(--ry,0deg)))}
.studio :deep(.star-card .card .sheen){opacity:var(--light)!important;background:radial-gradient(370px circle at calc(var(--spot) + var(--sx,50%) - 50%) var(--sy,28%),#fff8,transparent 65%)}
@media(max-width:700px){.studio{padding:22px 12px;gap:8px}.controls{width:100%}.controls h2{display:inline;font-size:16px;margin:8px}label{margin:6px 0}input{width:65%}}
</style>
