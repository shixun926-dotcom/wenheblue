<script setup lang="ts">
import {onMounted,ref,watch} from 'vue'
import KnowledgePanel from './KnowledgePanel.vue'
import {getKnowledgeNode} from '../lib/knowledge'
const props=defineProps<{id:string}>()
defineEmits<{close:[],navigate:[id:string]}>()
const sheet=ref<HTMLDialogElement>()
const expanded=ref(false)
function toggleSize(){
 const el=sheet.value
 if(!el)return
 expanded.value=!expanded.value
 el.scrollTo({top:expanded.value?Math.max(el.scrollTop,el.clientHeight/2):0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
onMounted(()=>{
 const el=sheet.value!
 el.showModal()
 el.scrollTop=0
})
watch(()=>props.id,()=>{
 const el=sheet.value
 if(el)el.scrollTop=Math.min(el.scrollTop,el.clientHeight/2)
},{flush:'post'})
</script>
<template>
 <dialog ref="sheet" class="note-sheet" aria-label="笔记原文" @close="$emit('close')" @click.self="sheet?.close()">
  <KnowledgePanel v-if="getKnowledgeNode(id)" :key="id" :node="getKnowledgeNode(id)||null" lang="zh" :sheet-expanded="expanded" @expand-sheet="toggleSize" @close="sheet?.close()" @navigate="$emit('navigate',$event)"/>
  <div v-else class="fallback">原文暂不可用。<button @click="sheet?.close()">返回答题</button></div>
 </dialog>
</template>
<style scoped>
/* The first half-screen of native scroll moves the entire page of notes.
   Once the header meets the top it sticks, leaving inertia and touch handling native. */
.note-sheet{position:fixed;inset:0;margin:0 auto;padding:0;width:100%;max-width:100vw;height:100dvh;max-height:100dvh;border:0;overflow:auto;overflow-anchor:none;overscroll-behavior:contain;background:transparent;color:var(--text-primary);text-align:left;font:400 16px/1.6 system-ui}
.note-sheet::before{content:'';display:block;height:50%}
.note-sheet::backdrop{background:#050c1d75}
.note-sheet :deep(.kb-panel),.fallback{position:relative;inset:auto;width:min(100%,1060px);margin:auto;height:auto;min-height:100%;border:0;border-radius:22px 22px 0 0;background:var(--bg-elevated);display:block;overflow:visible;padding-bottom:env(safe-area-inset-bottom);overflow-wrap:anywhere;box-shadow:0 -12px 65px #0003}
.note-sheet :deep(.kb-panel.fullscreen){width:100%;border-radius:0}
.note-sheet :deep(.kb-panel.fullscreen .kb-body),.note-sheet :deep(.kb-panel.fullscreen .kb-foot),.note-sheet :deep(.kb-panel.fullscreen .kb-tabs){max-width:1060px;margin:auto}
.note-sheet :deep(.kb-head){position:sticky;top:0;border-radius:inherit;z-index:3;background:var(--bg-elevated);padding:10px 18px}
.note-sheet :deep(.kb-head:before){content:'';display:block;width:45px;height:4px;border-radius:5px;background:var(--text-muted);opacity:.45;margin:0 auto 6px}
.note-sheet :deep(.kb-title){font-size:17px;margin:5px 0 0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.note-sheet :deep(.kb-meta){display:none}
.note-sheet :deep(.kb-body),.note-sheet :deep(.kb-foot){overflow:visible;max-height:none}
.note-sheet :deep(.kb-body){scroll-margin-top:110px}
.note-sheet :deep(.kb-body [id]){scroll-margin-top:110px}
:global(html:has(.note-sheet[open])){overflow:hidden}
@media(max-width:600px){.note-sheet :deep(.kb-degree),.note-sheet :deep(.kb-head-actions a){display:none}}
@media(prefers-reduced-motion:no-preference){
 .note-sheet[open]{animation:note-rise .22s ease-out}
 @keyframes note-rise{from{transform:translateY(50%)}}
}
</style>
