import {nextTick,onUnmounted,ref} from 'vue'
import {endTurn,formation,targetHp,intent,resolveQuiz,type Run} from './starRun'
import {isBoss,names,cardIndex,family} from './starData'

export function useBattleFx(){
 const arena=ref<HTMLElement>()
 const busy=ref(false)
 const splash=ref<number[]>([])
 const bossAction=ref(''),shipAction=ref(''),struck=ref(-1),firing=ref(false)
 let frame=0

 function stop(){
  cancelAnimationFrame(frame)

  splash.value=[]
  struck.value=-1;firing.value=false;bossAction.value='';shipAction.value=''
  busy.value=false
 }
 onUnmounted(stop)
 async function act(s:Run,turn=false){
  if(busy.value)return
  const card=!turn&&s.kind==='出牌'&&s.answer===2?cardIndex(s.hand[s.target]):-1
  const slot=s.focus
  const old={hp:s.hp,enemy:targetHp(s),units:formation(s).map(u=>({...u})),shield:s.shield,ward:s.ward,attack:intent(s)}
  if(turn)endTurn(s)
  else resolveQuiz(s)
  const broken=old.ward&&!s.ward&&!turn
  if(!turn&&card<0&&!broken)return
  splash.value=old.units.flatMap((u,i)=>i!==slot&&u.hp>targetHp(s,i)?[i]:[])
  struck.value=slot
  const hit=old.enemy-targetHp(s,slot),loss=old.hp-s.hp,dead=targetHp(s,slot)===0
  const boss=isBoss(old.units[slot].id), counter=turn&&old.attack>0&&(s.phase!=='reward'||loss>0)
  const guard=turn?Math.min(old.attack,old.shield):s.shield-old.shield
  const delay=hit?410:0
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const duration=reduced?450:Math.max(dead?(boss?2400:1650):0,counter?delay+(s.hp===0?1800:1300):1050)
  busy.value=true
  await nextTick()
  const box=arena.value
  if(!box){stop();return}
  const bounds=box.getBoundingClientRect()
  if(bounds.top<90||bounds.bottom>innerHeight)box.scrollIntoView({block:'center',behavior:'instant'})
  const canvas=box.querySelector('canvas')!
  const ctx=canvas.getContext('2d')
  if(!ctx){stop();return}
  const w=box.clientWidth,h=box.clientHeight,dpr=Math.min(devicePixelRatio,2)
  canvas.width=w*dpr;canvas.height=h*dpr
  ctx.scale(dpr,dpr)
  const ship=box.querySelector('.pilot .fleet-model svg')
  const enemy=box.querySelector('[data-slot="'+slot+'"] :is(svg,img)')
  if(!ship||!enemy){stop();return}
  const origin=box.getBoundingClientRect()
  function point(el:Element,key:string){
   const [u,v]=(el.getAttribute('data-'+key)||'200,200').split(',').map(Number)
   const r=el.getBoundingClientRect()
   return {x:r.left-origin.left+r.width*u/400,y:r.top-origin.top+r.height*v/400}
  }
  const player=point(ship,'hit'),target=point(enemy,'hit')
  const muzzle=point(ship,'muzzle')
  const splashes=splash.value.map(i=>point(box.querySelector('[data-slot="'+i+'"] :is(svg,img)')!,'hit'))
  const guns=Array.from(box.querySelectorAll<HTMLElement>('[data-slot]'))
   .filter(el=>targetHp(s,Number(el.dataset.slot))>0)
   .map(el=>point(el.querySelector('svg,img')!,'muzzle'))
  const x=player.x,z=target.x
  const row=(cx:number)=>cx===x?player.y:target.y
  const ink=turn?'#79ffd6':['#ff996f','#68dcff','#7fffba','#c19aff'][family(card)]||'#ffe5ac'
  const start=performance.now()
  function line(a:number,b:number,c:number,d:number,color:string,width:number){
   ctx!.beginPath();ctx!.moveTo(a,b);ctx!.lineTo(c,d);ctx!.lineWidth=width;ctx!.strokeStyle=color;ctx!.stroke()
  }
  function ring(cx:number,r:number,color:string,width:number){
   ctx!.beginPath();ctx!.arc(cx,row(cx),r,0,Math.PI*2);ctx!.strokeStyle=color;ctx!.lineWidth=width;ctx!.stroke()
  }
  function paint(now:number){
   const t=now-start
   ctx!.clearRect(0,0,w,h)
   firing.value=counter&&t>=delay
   bossAction.value=firing.value&&!dead?'attack':t>=135&&dead?'death':t>=135&&(hit||broken)?'hit':'idle'
   shipAction.value=counter&&t>=delay+145?(s.hp===0?'death':'hit'):hit?'attack':guard?'hit':'idle'
   if(t>=duration){stop();return}
   function label(cx:number,msg:string,color:string,time:number){
    if(!reduced&&(time<0||time>570))return
    ctx!.save();ctx!.globalAlpha=reduced?1:Math.min(1,(570-time)/180)
    ctx!.textAlign='center';ctx!.font='900 '+(w<500?16:23)+'px system-ui'
    ctx!.strokeStyle='#091126';ctx!.lineWidth=5;ctx!.fillStyle=color
    const ty=row(cx)-32-(reduced?0:time*.064)
    ctx!.strokeText(msg,cx,ty);ctx!.fillText(msg,cx,ty);ctx!.restore()
   }
   function burst(cx:number,time:number,color:string,big=false){
    const p=time/(big?815:480)
    if(reduced||p<0||p>=1)return
    ctx!.save();ctx!.globalCompositeOperation='lighter';ctx!.globalAlpha=1-p
    const size=(big?155:78)*Math.sqrt(p)
    ring(cx,size,color,4*(1-p))
    if(p<.4)ring(cx,14,color,26*(1-p*2.5))
    for(let i=0;i<(big?76:28);i++){
     const a=i*2.4,r=size*(.43+i%11*.09),dx=Math.cos(a),dy=Math.sin(a)
     line(cx+dx*r,row(cx)+dy*r,cx+dx*(r+15),row(cx)+dy*(r+15),i%3?color:'#fff5ce',1+i%3)
    }
    ctx!.restore()
   }
   function beam(a:typeof player,b:typeof player,time:number,color:string){
    if(reduced||time<0||time>270)return
    const at=(p:number)=>[a.x+(b.x-a.x)*p,a.y+(b.y-a.y)*p] as const
    const head=at(Math.min(1,time/145)),tail=at(Math.max(0,(time-120)/150))
    ctx!.save();ctx!.shadowBlur=16;ctx!.shadowColor=color
    line(...tail,...head,color,8);line(...tail,...head,'white',2)
    ctx!.restore()
   }
   for(const end of splashes)beam(muzzle,end,t,ink)
   if(hit){beam(muzzle,target,t,ink);burst(z,t-145,ink);label(z,'−'+hit,'#fff1b5',t-100)}
   if(broken){burst(z,t,'#8ae5ff');label(z,'破盾','#a3eeff',t)}
   if(counter){
    for(const gun of guns)beam(gun,player,t-delay,'#ff6883')
    burst(x,t-delay-145,loss?'#ff6576':'#84ffff')
    label(x,loss?'−'+loss:'格挡 '+guard,loss?'#ff8997':'#a0ffff',t-delay-110)
   }
   if(!turn&&card>=0&&(guard||!hit)){
    burst(x,t,ink);label(x,guard?'护盾 +'+guard:names[card],ink,t)
   }
   if(guard&&!reduced){
    ctx!.save();ctx!.globalAlpha=Math.max(0,1-(t%700)/700)
    ring(x,Math.min(w*.14,84),'#80eeff',4);ctx!.restore()
   }
   if(dead){

    if(!boss)burst(z,t-410,'#ffca73',boss)
    label(z,boss?'守卫击破':'击破','#ffdb86',t-(boss?1720:430))
   }
   frame=requestAnimationFrame(paint)
  }
  frame=requestAnimationFrame(paint)
 }
 return {arena,busy,act,bossAction,shipAction,struck,firing,splash}
}

