import {ref,onUnmounted,onMounted} from 'vue'
import {request} from './api'
import {auth} from './auth'
// One revision protects all three slots. Store only the latest state, never a history.
async function encode(text:string){
 const bytes=await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
 const result='G3:'+btoa(String.fromCharCode(...new Uint8Array(bytes)))
 if(result.length>12000)throw Error('存档容量不足，进度仍保留在本机')
 return result
}
async function decode(text:string){
 if(!text.startsWith('G3:'))return text
 const bytes=Uint8Array.from(atob(text.slice(3)),c=>c.charCodeAt(0))
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
}
export function useStarSave(pid:string,restore:(text:string)=>void){
 const ready=ref(false),status=ref('正在读取存档')
 const key='star-voyage-v2:'+pid
 let revision=0,busy=false,pending='',closed=false
 onUnmounted(()=>{closed=true})
 const active=()=>!closed&&auth.state.user?.pid===pid
 function cache(payload:string){
  try{localStorage.setItem(key,JSON.stringify({revision,payload,dirty:!!pending}))}catch{status.value='本机存储不可用'}
 }
 async function sync(){
  if(busy||!active())return
  busy=true
  try{
   if(!ready.value){
    const remote=await request<{revision:number,payload:string}>('/api/star-save')
    if(!active())return
    revision=remote.revision
    let local
    try{local=JSON.parse(localStorage.getItem(key)||'null')}catch{}
    if(local?.dirty&&local.revision===revision)pending=local.payload
    const text=pending||await decode(remote.payload)
    if(!active())return
    if(text)restore(text)
    ready.value=true;status.value='已同步'
   }
   while(pending&&active()){
    const payload=pending
    status.value='保存中'
    const packed=await encode(payload)
    if(!active())return
    revision=await request<number>('/api/star-save',{method:'POST',body:JSON.stringify({revision,payload:packed}),keepalive:true})
    if(pending===payload)pending=''
    cache(pending||payload)
    status.value='已同步'
   }
  }catch(e){status.value=(e instanceof Error?e.message:'同步失败')+' · 点击重试'}
  finally{busy=false}
 }
 onMounted(sync)
 function save(payload:string){
  if(!ready.value||!active())return
  pending=payload;status.value='保存中';cache(payload);sync()
 }
 return {ready,status,sync,save}
}
