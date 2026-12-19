import {extensions,tag,tagged,FREE,LESS,WEAK,STACK,MARK,clean,discard,gainCard,allowed,options,pageEffect,selectPage,attributes,setAttrs,remember} from './libraryRules.ts'
import {available,firstCardQuestion} from './starPrompts.ts'
import {isBoss,pilots,third,rarity,cardType,questions,relics,effect,cardIndex,cardIds,family,upgraded} from './starData.ts'
export const range=(n:number)=>Array.from({length:n},(_,i)=>i)
export const rand=(n:number)=>Math.floor(Math.random()*n)
export function shuffle(a:number[]){
 const b=a.slice()
 for(let i=b.length-1;i>0;i--){
  const j=rand(i+1)
  ;[b[i],b[j]]=[b[j],b[i]]
 }
 return b
}
function combatState(){
 return {...extensions(),pilot:0,fire:0,armor:0,poison:[0,0,0],vulnerable:[0,0,0],extraAfterPick:false,weak:[0,0,0],reflect:false,freeze:false,vm:false,attacked:false,lastAttack:false,
  temp:0,grow:0,extra:0,schools:[] as number[],used:[] as number[],usedTurn:[] as number[],
  delayed:[] as number[],discount:false,cheap:-1,subscribe:0,choice:0,order:[] as number[],scrap:0}
}
export function fresh(wave=false,library=false){
 const total=library?35:wave?20:15
 return {...combatState(),library,streak:0,resonant:false,build:"",wave,recent:[] as number[],lastByCard:{} as Record<number,number>,trail:[] as string[],counter:0,retain:0,nextBots:0,nextShield:0,growth:0,phase:'map',step:0,hp:80,deck:library?[0,0,5,5,10,20,30,34,cardIds[102],cardIds[103],cardIds[104],cardIds[122]]:wave?[0,5,80,81,82,83,85,86,89,91]:[0,0,0,5,5,5,10,20,30,34],relics:[] as number[],
 routes:range(total).map(i=>[['遭遇'],['遭遇','事件'],['精英',rand(2)?'遭遇':'事件'],['整备','事件'],['守卫']][i%5]),
 foes:range(total).map(i=>library?20+Math.floor(i/5)*3+(i%5===4?0:1+i%2):i%5===4?(wave?16:12)+Math.floor(i/5):rand(12)),events:[...shuffle(range(15)),...shuffle(range(15)),...shuffle(range(15))].slice(0,total),
 hand:[] as number[],pile:[] as number[],discard:[] as number[],loot:[] as number[],
 escorts:[] as {id:number,hp:number,max:number}[],focus:0,
 enemy:0,max:0,turn:0,shield:0,energy:0,data:0,bots:0,played:0,zero:0,ward:false,
 q:-1,qLast:-1,options:[] as number[],answer:0,kind:'',target:-1,seen:[] as number[],log:'',elite:false}
}
export type Run=ReturnType<typeof fresh>
export const has=(s:Run,i:number)=>Number(s.relics.includes(i))
export const foe=(s:Run)=>s.foes[s.step]
export const sector=(s:Run)=>Math.floor(s.step/5)
export function formation(s:Run){
 return [{id:foe(s),hp:s.enemy,max:s.max},...s.escorts]
}
export function escortCount(step:number,boss:boolean){
 return Math.min(2,Math.floor(step/5)+(boss?1:0))
}
export function targetHp(s:Run,slot=s.focus){
 return slot===0?s.enemy:s.escorts[slot-1].hp
}
export function attackOf(s:Run,slot:number){
 if(s.freeze||slot===s.deferring||!targetHp(s,slot))return 0
 const id=foe(s)
 const bonus=s.debt[slot]+(id===32&&s.turn%3===2&&slot&&!s.locked[slot]?3:0)
 if(id===29&&slot===2&&s.history.length)return Math.max(0,s.history.at(-1)!-s.weak[2])+bonus
 const support=s.escorts.length
 if(slot)return bonus+Math.max(0,2+(id===26&&s.cover===1&&slot===1?2:0)-(id===20&&slot===2?s.broken:0)+Number((s.turn+slot)%3===0)-s.weak[slot])
 const lag=id===29&&s.escorts[0]?.hp?1:2
 return bonus+Math.max(0,Math.max(2,baseAttack(s)-2*support)-s.weak[slot])+(id===29?(s.history.at(-lag)||0):0)+s.renew
}
export function intent(s:Run){
 return formation(s).reduce((total,_,i)=>total+attackOf(s,i),0)
}
function baseAttack(s:Run){
 const f=foe(s)
 return 5+(s.library?Math.min(3,sector(s)):s.wave?Math.min(2,sector(s)):sector(s))*2+f%4+(s.elite?3:0)+(s.turn%(2+f%3)===0?5+Math.floor((f>=20?f%12:f)/3):0)
}
function draw(s:Run,n:number){
 while(n-- && s.hand.length<9){
  if(!s.pile.length){s.pile=shuffle(s.discard);s.discard=[]}
  if(!s.pile.length)return
  gainCard(s,s.pile.pop()!)
 }
}
function turn(s:Run){
 s.undo=[];s.catching=false;s.matches=0;s.preferred=false;s.tracking=-1;s.eventsLeft=0
 if(s.snapshot.length){setAttrs(s,s.snapshot);s.snapshot=[]}
 s.weak=[0,0,0];s.freeze=s.reflect=s.attacked=s.lastAttack=false
 s.usedTurn=[];s.cheap=-1;s.subscribe=0
 if(s.grow){s.grow--;s.bots++}
 s.bots+=s.nextBots
 s.nextBots=0
 s.turn++;s.zero=0;s.played=0
 s.energy=3+has(s,13)+(s.turn===1?has(s,0):0)
 s.shield=pilots[s.pilot].armor+s.armor+s.nextShield+3*has(s,6)+(s.turn===1?12*has(s,2):0)
 s.nextShield=0
 if(s.reserve>=0){gainCard(s,s.reserve);s.reserve=-1}
 for(const [due,id] of s.delivery)if(due<=s.turn)gainCard(s,tag(id,FREE))
 s.delivery=s.delivery.filter(([due])=>due>s.turn)
 draw(s,5+s.scan+has(s,14)+(s.turn===1?has(s,5)+pilots[s.pilot].scan:0))
 s.extra=0
 if(s.wheel){
  if(s.wheel===3)draw(s,2)
  else if(s.wheel===2)s.energy++
  else s.poison=s.poison.map(n=>Math.min(6,n+2))
  s.wheel--
 }
 if(s.repeat>=0){
  const id=s.repeat,n=cardIndex(id),e=effect(id);s.repeat=-1
  s.shield+=e.block;s.data+=e.data;s.bots+=e.bots;s.energy=Math.min(8,s.energy+e.gain)
  if(n===72){s.shield+=4;s.bots++;s.armor=Math.min(3,s.armor+1)}
  if(n===66)s.data+=2
  if(n===5)s.catching=true
  if(n===16&&s.discard.length)s.choice=16
  if(n===25)damage(s,s.bots*4)
  if(n===54&&s.hand.length){s.scrap=0;s.choice=54}
  if(n===73)s.bots+=2
  if(n===76){if(s.hp<40)s.shield+=14;else damage(s,10)}
  if(n===77)s.shield+=s.bots*2
  if(n===86){s.shield+=8;if(s.pile.length)s.choice=86}
  if(n===87)s.discount=true
  if(n===88)s.subscribe+=2
  if(n===94){s.shield+=8;s.retain++}
  if(n===133)s.trap[s.focus]=2
  if([102,106,112,113,114,123,124,134,144].includes(n)&&allowed(s,n))pageEffect(s,n,{draw,remove,shuffle})
  if(n===64){s.data+=3;s.temp+=3}
  if(n===92){s.data++;s.shield+=2}
  if(n===95)s.data++
  if(n===67){s.weak[s.focus]+=3;s.vulnerable[s.focus]=2;s.shield+=6}
  if(n===104&&!s.vulnerable[s.focus])s.vulnerable[s.focus]=1
  if(n===132&&s.poison[s.focus]===1)s.poison[s.focus]=3
 }
 if(!s.hand.length&&!s.bots)s.hand.push(0)
 if(s.choice&&!choices(s).length)s.choice=0
 if(foe(s)===35){
  s.expired=s.mail.some(t=>t<=s.turn)&&!!s.escorts[0]?.hp
  s.mail=s.mail.filter(t=>t>s.turn);s.mail.push(s.turn+2)
 }
 if(foe(s)===26){
  const prev=s.cover
  s.cover=[1+s.turn%2,2-s.turn%2].find(i=>targetHp(s,i)>0)??-1
  if(prev===2&&s.cover===1&&!s.locked[1])s.barrier[1]+=4
 }
}
export function visit(s:Run,route:string,pilot=0){
 if(s.phase!=='map'||!s.routes[s.step].includes(route))return
 Object.assign(s,combatState(),{pilot})
 s.trail[s.step]=route
 s.counter=s.retain=s.nextBots=s.nextShield=s.growth=0
 s.log=''
 if(route==='整备'||route==='事件'){s.phase=route;return}
 s.elite=route!=='遭遇'
 s.ward=isBoss(foe(s))
 s.max=s.enemy=30+(s.library?Math.min(3,sector(s)):s.wave?Math.min(2,sector(s)):sector(s))*15+foe(s)%4*3+(s.elite?20:0)+(s.ward?27:0)
 s.focus=0
 const count=s.library&&foe(s)>=20?(s.ward?2:Number(s.step>=5||s.elite)):escortCount(s.step,s.ward)
 const ids=s.library&&foe(s)>=20?[21+sector(s)*3,22+sector(s)*3].filter(id=>id!==foe(s)):shuffle(range(12).filter(id=>id!==foe(s)))
 const hp=Math.round(s.max*(s.ward ? .13 : .21))
 s.escorts=ids.slice(0,count).map(id=>({id,hp,max:hp}))
 s.max-=count*hp;s.enemy=s.max
 s.hand=[];s.discard=[];s.pile=shuffle(s.deck)
 s.shells=foe(s)===20?3:0
 s.turn=0;s.data=4*has(s,8);s.bots=has(s,9)
 turn(s);s.phase='battle'
}
function cardQuestion(s:Run,index:number,wrong:number[]){
 const anchor=firstCardQuestion+index
 const source=index<52?questions[anchor][0]:''
 const recent=new Set(s.recent.map(i=>questions[i]?.[1]))
 const last=s.lastByCard[index]
 const group=family(index)
 const candidates=available.filter(i=>i!==last&&i!==s.qLast&&!recent.has(questions[i][1]))
 const concepts:Record<number,RegExp>={
  15:/回滚|ROLLBACK/i,16:/事务日志|redo log|binlog/i,58:/原子|CAS\b|synchronized/,
  67:/行级锁|行锁|InnoDB/,72:/Bean定义|BeanDefinition|@Bean|Bean基本注解/,83:/定期删除|过期策略|过期与淘汰/,98:/边界条件|前置条件|数组越界/
 }
 const matching=candidates.filter(i=>{
  const text=questions[i].slice(0,3).join(' ')
  return concepts[index]?concepts[index].test(text):questions[i][0]===source||third(index)?.tags.some(tag=>text.includes(tag))
 })
 const adjacent=candidates.filter(i=>/^(Java|Javaweb|Skill)\//.test(questions[i][0])&&group===0
  ||group===1&&questions[i][0].startsWith('MySQL/')
  ||group===2&&/^(Spring|SpringBoot)\//.test(questions[i][0])
  ||group===3&&questions[i][0].startsWith('面试/'))
 // Every fourth play samples across the vault. Other plays prefer the exact note.
 const pool=(s.recent.length+1)%4===0?candidates:concepts[index]&&matching.length?matching:group===4?candidates:
  matching.length&&Math.random()<.7?matching:adjacent.length?adjacent:candidates
 const misses=pool.filter(i=>wrong.includes(i))
 const options=misses.length&&Math.random()<.35?misses:pool
 const pick=options[rand(options.length)]
 s.lastByCard[index]=pick
 s.recent.push(pick)
 if(s.recent.length>64)s.recent.splice(0,4)
 return pick
}
export function ask(s:Run,kind:string,wrong:number[],target=-1){
 if(s.q>=0)return
 if(kind==='出牌'||kind==='强化'){
  if(kind==='强化'){
   if(s.phase!=='battle'||s.choice||s.hand[target]===undefined||upgraded(s.hand[target]))return
  }else if(!canPlay(s,target))return
  const n=cardIndex(s.hand[target])
  s.proof=kind==='出牌'&&n===143&&wrong.length>0
  s.q=s.proof?wrong[rand(wrong.length)]:cardQuestion(s,n,wrong)
  s.qLast=s.q
  s.target=target;s.kind=kind;s.answer=0
  s.options=shuffle(has(s,4)?[2,3]:[2,3,4])
  return
 }
 if(s.seen.length>=64)s.seen=s.seen.slice(-32)
 let pool=shuffle(available).filter(i=>!s.seen.includes(i)&&!s.recent.includes(i))
 // Long runs can exhaust the smaller curated bank across both histories.
 if(!pool.length)pool=shuffle(available).filter(i=>!s.seen.includes(i))
 s.q=pool.find(i=>wrong.includes(i) && i!==s.qLast)??pool.find(i=>i!==s.qLast)??pool[0]
 s.qLast=s.q;s.seen.push(s.q);s.kind=kind;s.target=target;s.answer=0
 s.options=shuffle(has(s,4)?[2,3]:[2,3,4])
}
export function heal(s:Run,n:number){s.hp=Math.min(80,s.hp+n)}
export function challengeWhale(s:Run,pilot=0){
 if(s.phase!=='won')return
 s.routes[s.step]=['守卫']
 s.foes[s.step]=15
 s.hp=80
 s.phase='map'
 visit(s,'守卫',pilot)
}
export function advance(s:Run){
 const end=s.library?35:s.wave?20:15
 s.step++;s.phase=s.step===end+1?'whaleWon':s.step===end?'won':'map'
}
export function reward(s:Run,takeRelic:boolean){
 const weights:Record<string,number>={'普通':1,'稀有':.75,'史诗':.48,'传说':takeRelic?1:.24}
 const pool=cardIds.map(id=>({id,key:-Math.log(1-Math.random())/weights[rarity(cardIndex(id))]})).sort((a,b)=>a.key-b.key)
 s.loot=pool.slice(0,3).map(x=>x.id)
 const r=shuffle(range(relics.length)).find(i=>!s.relics.includes(i))
 if(takeRelic && r!==undefined){s.relics.push(r);s.log='获得 '+relics[r]}
 s.phase='reward'
}
export function resolveQuiz(s:Run){
 if(!s.answer||s.q<0)return
 const ok=s.answer===2
 s.q=-1
 s.streak=ok?s.streak+1:0
 const earned=ok&&s.streak%10===0
 if(!ok)s.resonant=false
 if(s.kind==='出牌'){
  if(ok){play(s,s.target);if(earned)s.resonant=true}
  else destroy(s)
  return
 }
 if(earned)s.resonant=true
 if(!ok&&s.kind==='强化')destroy(s)
 if(ok)heal(s,3*has(s,3))
 else s.shield+=6*has(s,7)
 if(s.kind==='事件'){
  if(ok)reward(s,s.events[s.step]%3===0)
  else advance(s)
 }else if(ok){
  if(s.kind==='强化'){if(!upgraded(s.hand[s.target]))s.hand[s.target]+=40}
  else {s.energy++;s.ward=false}
 }
}
function damage(s:Run,n:number){
 if(n<=0)return
 const id=foe(s)
 if(id===26&&s.focus===0&&s.cover>0&&targetHp(s,s.cover))s.focus=s.cover
 if(id===38&&(s.focus===0&&s.links>0||s.focus===1&&s.links===2&&targetHp(s,2))){s.log='前置依赖未解除';return}
 if(s.trap[s.focus]){s.poison[s.focus]=Math.min(6,s.poison[s.focus]+3);s.trap[s.focus]=0}
 if(!s.focus&&s.shells){s.shells--;s.broken++;s.log='拆除一层括号壳';return}
 const absorbed=Math.min(s.barrier[s.focus],n);s.barrier[s.focus]-=absorbed;n-=absorbed
 const hit=s.focus===0&&s.ward?Math.ceil(n/2):n
 const hp=Math.max(0,targetHp(s)-hit)
 if(s.focus===0)s.enemy=hp
 else s.escorts[s.focus-1].hp=hp
 if(hp===0){
  if(id===38&&s.focus)s.links=Math.max(0,s.links-1)
  const next=formation(s).findIndex(unit=>unit.hp>0)
  if(next>=0){s.focus=next;s.log='击破 · 自动切换目标';return}
 }
 s.log='命中 '+hit
 if(!hp){
  heal(s,6+6*has(s,12)+(s.wave&&foe(s)>=16?18:0));reward(s,s.elite)
 }
}
function remove(s:Run,i:number){
 if(s.cheap===i)s.cheap=-1
 else if(s.cheap>i)s.cheap--
 return s.hand.splice(i,1)[0]
}
function destroy(s:Run){
 remove(s,s.target)
 s.log='卡牌已粉碎 · 战后恢复 · 未扣能量'
}
export function costOf(s:Run,i:number){
 const id=s.hand[i]
 if(tagged(id,FREE))return 0
 return Math.max(0,effect(id).cost-Number(tagged(id,LESS))-Number(s.cheap===i)-Number(s.resonant)-Number(s.discount&&cardType(cardIndex(id))==='技能'))
}
export function canPlay(s:Run,i:number){
 if(s.phase!=='battle'||s.q>=0||s.choice||s.hand[i]===undefined)return false
 const n=cardIndex(s.hand[i]),cost=costOf(s,i)
 if(n>=102&&!allowed(s,n))return false
 if(s.used.includes(n)||s.usedTurn.includes(n)||n===70&&s.data<4||n===98&&s.hp<=4)return false
 if([66,82,90].includes(n)&&s.hand.length<2)return false
 if(n===69&&!s.pile.some(isAttack))return false
 return cost<=s.energy && (cost>0||s.zero<3)
}
const isAttack=(id:number)=>cardType(cardIndex(id))==='攻击'
export function optional(s:Run){return [15,16,98].includes(s.choice)}
export function choices(s:Run){
 if(s.choice>=102)return options(s,s.choice)
 if(optional(s))return [0,1]
 if(s.choice===69)return s.pile.flatMap((id,i)=>isAttack(id)?[i]:[])
 if(s.choice===86)return range(Math.min(3-s.order.length,s.pile.length)).map(i=>s.pile.length-i-1)
 return range(s.hand.length)
}
export function choose(s:Run,i:number){
 if(!s.choice||!choices(s).includes(i)&&!(i===-1&&[54,151].includes(s.choice)))return
 if(s.choice>=102)return selectPage(s,i,{draw,remove,shuffle})
 if(optional(s)){
  if(i===1){
   if(s.choice===15){s.undo=attributes(s);s.shield+=2*(s.fire+s.armor);s.fire=s.armor=0}
   if(s.choice===16){s.pile=shuffle([...s.pile,...s.discard]);s.discard=[]}
   if(s.choice===98&&s.hp>1&&s.hand.length<9&&(s.pile.length||s.discard.length)){s.hp--;draw(s,1)}
  }
  s.choice=0;return
 }
 if(s.choice===69){
  gainCard(s,s.pile.splice(i,1)[0])
  if(s.extraAfterPick){s.extraAfterPick=false;draw(s,1)}
 }
 else if(s.choice===86){
  s.order.push(s.pile.splice(i,1)[0])
  if(s.pile.length&&s.order.length<3)return
  s.pile.push(...s.order.reverse());s.order=[]
 }else if(i>=0){
  discard(s,remove(s,i))
  if(s.choice===54){
   s.shield+=5
   if(++s.scrap<2&&s.hand.length)return
  }else draw(s,s.choice===66?2:1)
 }
 s.choice=0
}
export function play(s:Run,i:number){
 if(!canPlay(s,i))return
 const cost=costOf(s,i)
 const id=remove(s,i),e=effect(id),index=cardIndex(id)
 if(!cost)s.zero++
 s.resonant=false
 const skill=cardType(index)==='技能'
 const before=attributes(s),dataBefore=s.data,botsBefore=s.bots
 const wrap=skill&&s.around
 if(wrap){s.around=false;s.vulnerable[s.focus]++}
 if(skill&&s.lazy){s.lazy=false;s.bots+=2}
 if(skill)s.discount=false
 if(index===5)s.catching=true
 s.uses[index]=(s.uses[index]||0)+1;s.lastUse[index]=++s.clock
 if(skill&&rarity(index)==='普通')s.previous=id%400
 s.energy=Math.min(8,s.energy-cost+e.gain)
 s.shield+=e.block+(e.block?3*has(s,11):0)
 if(index===40)s.counter+=4
 if(index===45)s.retain++
 if(index===46&&s.bots)s.shield+=3
 if(index===47)s.nextBots+=e.bots
 else s.bots+=e.bots
 if(index===49)s.nextShield+=3
 s.data+=e.data
 let hit=e.hit+[0,s.played*3,s.data*3,s.bots*4,s.data*2,s.played*2][e.scale]+(index===42&&s.shield?5:0)+(index===51?s.growth:0)+(e.hit?2*has(s,10):0)
 if(index===51)s.growth+=2
 const focus=s.focus,attack=isAttack(id)
 const echo=attack&&s.vm&&!s.attacked
 const school=family(index)
 if(school<4&&!s.schools.includes(school))s.schools.push(school)
 const energy=(n:number)=>s.energy=Math.min(8,s.energy+n)
 function spend(n:number){
  s.data-=n;s.temp=Math.max(0,s.temp-n)
  return n
 }
 function strike(slot:number,n:number){
  if(s.phase!=='battle'||!targetHp(s,slot)||!n)return
  s.focus=slot
  if(s.vulnerable[slot]){n+=2;s.vulnerable[slot]--}
  damage(s,n)
  if(targetHp(s,focus))s.focus=focus
 }
 const living=()=>formation(s).flatMap((u,k)=>u.hp?[k]:[])
 const others=living().filter(k=>k!==focus)
 const subscribed=skill&&s.subscribe>0
 if(subscribed)s.subscribe--
 if([61,80,81,91,93,101].includes(index))s.used.push(index)
 if([87,98].includes(index))s.usedTurn.push(index)
 const boost=attack&&!s.attacked?pilots[s.pilot].fire+s.fire:0
 switch(index){
  case 15: if(s.fire+s.armor)s.choice=15;break
  case 16: if(s.discard.length)s.choice=16;break
  case 54: if(s.hand.length){s.choice=index;s.scrap=0}break
  case 55: s.shield+=10;s.reflect=true;break
  case 57: if(targetHp(s)<formation(s)[focus].max*.3)hit+=6;break
  case 58: s.fire=Math.min(3,s.fire+1);if(!s.played)energy(1);break
  case 59: s.weak[focus]+=6;break
  case 61: s.vm=true;break
  case 62: s.data+=2;break
  case 64: s.data+=3;s.temp+=3;break
  case 65: hit+=6*Math.min(3,Math.floor(s.data/4));break
  case 66: s.data+=2;s.choice=index;break
  case 67: s.vulnerable[focus]=2;s.shield+=6;s.weak[focus]+=3;break
  case 68: s.shield+=3*spend(Math.min(s.data,5));break
  case 69: s.choice=index;break
  case 70: spend(4);break
  case 71: hit+=4*spend(s.data);break
  case 72: s.armor=Math.min(3,s.armor+1);s.shield+=4;s.bots++;break
  case 73: s.bots+=2;draw(s,1);break
  case 74: if(s.bots)s.shield+=10;else s.bots=2;break
  case 75: s.bots+=Math.min(3,s.bots);break
  case 76: if(s.hp<40)s.shield+=14;else hit=10;break
  case 77: s.shield+=s.bots*2;break
  case 79: hit+=3*Math.floor(s.bots/2);break
  case 80: heal(s,Math.min(10,s.bots*2));s.bots=0;break
  case 81: s.grow=5;break
  case 82: s.choice=index;break
  case 83: s.poison[focus]=Math.min(6,s.poison[focus]+2);s.delayed.push(focus);break
  case 84: if(s.extra>=3)hit+=8;break
  case 85: s.hand.splice(0).forEach(x=>discard(s,x));s.cheap=-1;break
  case 86: s.shield+=8;if(s.pile.length)s.choice=index;break
  case 87: s.discount=true;break
  case 88: s.subscribe+=2;break
  case 89:{
   const next=s.hand.length;draw(s,2)
   if(s.hand.length>next)s.cheap=next
   break
  }
  case 90:{
   const costs=s.hand.map(x=>effect(x).cost)
   discard(s,remove(s,costs.indexOf(Math.max(...costs))));energy(2);break
  }
  case 91: s.freeze=true;break
  case 92: s.data++;s.shield+=2;break
  case 93: heal(s,5);break
  case 94: s.shield+=8;s.retain++;break
  case 95: draw(s,2);s.data++;break
  case 98: s.hp-=4;energy(2);break
  case 99: s.bots+=spend(Math.min(6,s.data-s.data%3))/3;break
  case 100: hit+=6*s.schools.length;break
  case 101: if(s.hp<24)hit+=10;break
  default:if(index>=102)pageEffect(s,index,{draw,remove,shuffle})
 }
 if(index!==119)remember(s,before)
 if(s.recycle&&botsBefore>s.bots){s.data+=Math.min(5,botsBefore-s.bots);s.recycle=false}
 if(s.eventsLeft&&s.data>dataBefore){s.generated++;s.eventsLeft--}
 if(s.bitmap>=0&&cost<=3){s.bitmap|=1<<cost;if(s.bitmap===15){s.bitmap=-1;draw(s,3)}}
 if(s.windowOn){
  s.window=[...s.window.slice(-2),school]
  if(s.matches<2&&new Set(s.window).size===3){s.matches++;draw(s,1)}
 }
 if(wrap)draw(s,1)
 draw(s,e.draw)
 if(subscribed&&s.choice!==69)draw(s,1)
 if(subscribed&&s.choice===69)s.extraAfterPick=true
 if(!s.used.includes(index))discard(s,id)
 if(index===98&&s.hp>1&&s.hand.length<9)s.choice=98
 s.played++
 if(s.played%5===0)hit+=6*has(s,1)
 if(index===60){
  for(let k=0;k<5&&s.phase==='battle';k++){
   const targets=living()
   strike(targets[rand(targets.length)],k?4:hit)
  }
  strike(focus,boost)
 }else strike(focus,hit+boost)
 if([56,70,85,97,101].includes(index))for(const k of others)strike(k,hit)
 if(others.length&&[52,63,78].includes(index))strike(others[rand(others.length)],index===78?s.bots*3:e.hit)
 if(index===53&&s.lastAttack)strike(focus,7)
 if(echo)strike(focus,e.hit)
 if(index===96&&!targetHp(s,focus))energy(2)
 s.lastAttack=attack;s.attacked||=attack
 if(s.phase!=='battle'||s.choice&&!choices(s).length)s.choice=0
}
export function endTurn(s:Run){
 if(s.phase!=='battle'||s.q>=0||s.choice)return
 s.data-=s.temp;s.temp=0
 for(const slot of s.delayed.splice(0)){
  if(!targetHp(s,slot))continue
  const focus=s.focus;s.focus=slot;damage(s,6)
  if(s.phase!=='battle')return
  if(targetHp(s,focus))s.focus=focus
 }
 for(const [slot,stacks] of s.poison.entries()){
  if(!stacks||!targetHp(s,slot))continue
  const focus=s.focus;s.focus=slot
  damage(s,stacks);s.poison[slot]--
  if(s.phase!=='battle')return
  if(targetHp(s,focus))s.focus=focus
 }
 s.bots+=s.generated;s.generated=0
 if(s.preferred&&s.bots){
  const focus=s.focus
  s.focus=formation(s).map((u,i)=>({...u,i})).filter(u=>u.hp).sort((a,b)=>a.hp-b.hp)[0].i
  damage(s,3);if(s.phase!=='battle')return
  if(targetHp(s,focus))s.focus=focus
 }
 const lockedFocus=s.focus
 if(s.tracking>=0&&targetHp(s,s.tracking))s.focus=s.tracking
 damage(s,(s.bots-Number(s.preferred&&s.bots>0))*3)
 if(targetHp(s,lockedFocus))s.focus=lockedFocus
 if(s.phase!=='battle')return
 const id=foe(s)
 if(id===23&&!s.escorts[0].hp&&s.escorts[1].hp){
  const prev=s.focus;s.focus=2;s.barrier[2]=0;damage(s,targetHp(s,2))
  if(s.phase!=='battle')return
  if(targetHp(s,prev))s.focus=prev
  s.nextShield+=5
 }
 if(id===32&&s.escorts[1].hp&&!s.locked[0])s.barrier[0]+=3
 const loss=Math.max(0,intent(s)-s.shield)
 const deferred=s.deferring;s.deferring=-1
 const debt=deferred>=0?attackOf(s,deferred):0
 if(id===29)s.history=[...s.history.slice(-1),Math.max(0,Math.max(2,baseAttack(s)-4)-s.weak[0])]
 s.debt=[0,0,0];if(deferred>=0)s.debt[deferred]=debt
 if(id===20&&s.turn%2===0&&s.escorts[0].hp&&!s.locked[0])s.shells++
 if(id===23&&s.turn%2===0&&s.escorts[0].hp&&!s.locked[0])s.barrier[0]+=5
 if(id===32&&s.enemy){
  if(s.turn%3===0&&!s.locked[0]){
   s.enemy=Math.min(s.max,s.enemy+5*s.escorts.filter(u=>u.hp).length)
   s.escorts.forEach(u=>u.hp=0);s.focus=0
  }else if(s.turn%3===1){
   s.escorts.forEach((u,i)=>{if(!u.hp&&!s.locked[i+1])u.hp=u.max})
  }
  if(s.escorts[0].hp&&!s.locked[0])s.enemy=Math.min(s.max,s.enemy+2)
 }
 if(id===35)s.renew=!s.locked[0]&&s.escorts[1].hp?1:0
 if(id===38&&s.turn%2===0)s.links=Math.max(0,s.links-1)
 s.locked=s.locked.map(x=>Math.max(0,x-1));s.trap=s.trap.map(x=>Math.max(0,x-1))
 s.hp=Math.max(0,s.hp-loss);s.ward=false
 s.log='组件攻击 '+s.bots*3+' · 受到 '+loss+' 伤害'
 if(!s.hp){s.phase='lost';return}
 if(s.reflect)s.counter+=Math.floor(loss/2)
 if(s.freeze)s.counter=0
 if(s.counter){
  const n=s.counter;s.counter=0
  damage(s,n)
  if(s.phase!=='battle')return
  s.log='反击 '+n+' · 受到 '+loss+' 伤害'
 }
 const marked=s.hand.find(id=>tagged(id,MARK))
 const redraw=s.hand.filter(id=>tagged(id,WEAK)).length
 s.hand=s.hand.filter(id=>!tagged(id,WEAK)&&!tagged(id,MARK))
 s.hand.splice(s.retain).forEach(id=>discard(s,id))
 s.hand=s.hand.map(clean)
 s.pile=s.pile.map(id=>tagged(id,STACK)?id-400*STACK:id)
 if(marked!==undefined&&!tagged(marked,WEAK))s.hand.splice(s.bookmark,0,tag(clean(marked),LESS))
 s.bookmark=-1;s.retain=0;turn(s);draw(s,redraw)
}




