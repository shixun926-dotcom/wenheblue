<script setup lang="ts">
import {auth} from '../lib/auth'
import {computed, onErrorCaptured, ref, shallowRef, watch, type Component} from 'vue'
const pid=computed(()=>auth.isLoggedIn.value ? auth.state.user?.pid : null)
const StarCards=shallowRef<Component>()
const failed=ref(false)
const slow=ref(false)
function reload(){window.location.reload()}
function fail(error:unknown){
 console.error('星海拾忆加载异常',error)
 failed.value=true
}
onErrorCaptured(error=>{fail(error);return false})
watch(pid,(id,_,cleanup)=>{
 failed.value=slow.value=false
 if(id==null||StarCards.value)return
 let active=true
 const timer=setTimeout(()=>slow.value=true,10000)
 cleanup(()=>{active=false;clearTimeout(timer)})
 import('./StarCards.vue').then(module=>{
  if(active)StarCards.value=module.default
 }).catch(error=>{if(active)fail(error)}).finally(()=>clearTimeout(timer))
},{immediate:true})
</script>
<template>
 <div class="star-entry">
 <section v-if="failed" role="alert">
  <h1>星海拾忆加载失败</h1><p>请检查网络连接后重试。</p>
  <button @click="reload">重新加载</button>
 </section>
 <StarCards v-else-if="pid!=null && StarCards" :key="pid" :pid="pid"/>
 <section v-else-if="pid!=null || !auth.state.ready" role="status">
  <h1>星海拾忆</h1><p>正在加载航行界面…</p>
  <button v-if="slow" @click="reload">重新加载</button>
 </section>
 <section v-else>
  <h1>星海拾忆</h1><p>登录后继续航行，卡组、图鉴和错题将随账号保存。</p>
  <button :disabled="!auth.state.ready" @click="auth.openLogin()">登录并启航</button>
 </section>
 </div>
</template>
<style scoped>
.star-entry,.star-entry>section{min-height:calc(100dvh - var(--header-total-h, 90px))}
.star-entry>section{text-align:center;padding:18vh 20px;background:linear-gradient(#081027bb,#081027ee),url(/assets/background/starry-night.jpg) center/cover;color:#fff}
button{padding:14px 32px;border-radius:28px;background:#ffdea1;color:#24152c;cursor:pointer}
</style>
