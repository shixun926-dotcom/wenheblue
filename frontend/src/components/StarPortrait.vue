<script setup lang="ts">
import {computed,inject,ref} from 'vue'
import {enemies} from '../lib/starData'
import '../styles/starBoss.css'
import dragon from '../assets/starBoss/boss-01-furnace-dragon.svg?raw'
import warden from '../assets/starBoss/boss-02-abyss-warden.svg?raw'
import compiler from '../assets/starBoss/boss-03-void-compiler.svg?raw'
import whale from '../assets/starBoss/boss-04-stopped-clockwhale.svg?raw'

import '../styles/waveBoss.css'
import claw from '../assets/starBoss/boss-05-forge-claw.svg?raw'
import turtle from '../assets/starBoss/boss-06-strata-turtle.svg?raw'
import stag from '../assets/starBoss/boss-07-branch-messenger.svg?raw'
import train from '../assets/starBoss/boss-08-dusk-train.svg?raw'
const props=withDefaults(defineProps<{index:number,state?:string,large?:boolean}>(),{state:'idle'})
// Only bundled SVGs are rendered. Their internal groups drive the pose animations.
const paper=inject('star-paper',ref(false))
const raw=import.meta.glob<string>('../assets/daylight/bosses/*.svg',{eager:true,query:'?raw',import:'default'})
const day=Object.keys(raw).sort().map(key=>raw[key])
const art=computed(()=>paper.value?day[props.index]:[dragon,warden,compiler,whale,claw,turtle,stag,train][props.index])
</script>
<template>
 <span class="boss" :class="['b-'+index,{large,wave2:index>=4}]" :data-state="state" role="img" :aria-label="enemies[12+index]" v-html="art"/>
</template>
<style scoped>
.boss{display:block;position:relative;margin:0 auto;width:min(100%,196px);aspect-ratio:1;pointer-events:none}
.boss.large{width:min(80vw,420px);margin:25px auto}
@media(max-width:640px){.boss:not(.large){width:min(100%,126px)}}
</style>
