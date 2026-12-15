import {Game} from './game.js'
import {createScene} from './scene.js'
import {tileElement} from './tiles.js'
import {tileName,winds,rel} from './rules.js'

const $=id=>document.getElementById(id)
const labels={win:'胡',chi:'吃',pong:'碰',kong:'杠',pass:'过',hidden:'暗杠',add:'补杠'}
let table,retry,scene,ws,state,offset=0,selected=-1,modal='',lastHand='',lastEvent='',peekKey='',toastTimer,animations=0
let audio, muted=localStorage.silent==='1'
const now=()=>Date.now()+offset
const onDesk=()=>state?.game && !state.game.result
const canPlay=()=>onDesk() && state.game.phase==='discard' && state.game.turn===state.me
const name=i=>i===state.me?'你':state.members[i].name
const positions=['自己','右家','对家','左家']
const modeName=i=>state.members[i].online?'在线':state.members[i].empty?'等待加入':'电脑托管'
const mySeat=()=>rel(state.me,state.game.dealer)
function el(tag,cls='',text=''){
  const o=document.createElement(tag)
  o.className=cls
  if(text!=='')o.textContent=text
  return o
}
function button(text,go,cls='primary'){
  const b=el('button',cls,text)
  b.onclick=go
  return b
}
const members=['你','桃子姐','胡老板','大壮'].map((name,i)=>({name,online:i===0,bot:i!==0}))
function sync(){
  state={token:"local",me:0,host:0,members,game:structuredClone(table.view(0))}
  update()
}
function send(type,data={}){
  if(type==='create'||type==='join')return connect({type,...data})
  if(type!=='practice' && state?.code){
    if(ws?.readyState===1)ws.send(JSON.stringify({type,...data}))
    return
  }
  if(type==='practice'){
    clearTimeout(retry)
    sessionStorage.removeItem('majiangRoom')
    if(ws?.readyState===1)ws.send(JSON.stringify({type:"leave"}))
    ws?.close()
    ws=null
    offset=0
    $('disconnect').hidden=true
  }
  if(type==='practice'||type==='start'){
    const round=type==='start'?table.round+1:1
    table=new Game({bots:members.map(p=>p.bot),practice:true,round,intro:data.intro})
    lastHand=lastEvent=peekKey=''
    selected=-1
    hide()
  }else{
    const time=now()
    const dirty=table.tick(time)
    if(!table.act(0,{type,...data},time)&&!dirty)return
  }
  sync()
}

function connect(request){
  if(ws && ws.readyState<2)return
  const socket=ws=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/majiang-ws')
  const timeout=setTimeout(()=>socket.close(),8000)
  socket.onopen=()=>socket.send(JSON.stringify(request))
  socket.onclose=()=>{
    clearTimeout(timeout)
    if(ws!==socket)return
    ws=null
    if(state?.code){
      $('disconnect').hidden=false
      retry=setTimeout(()=>connect({type:'join',code:state.code,token:state.token}),1600)
    }else{
      $('error').textContent='暂时连不上房间服务，请稍后再试'
      if(!modal)toast($('error').textContent)
    }
  }
  socket.onmessage=e=>{
    if(ws!==socket)return
    clearTimeout(timeout)
    const m=JSON.parse(e.data)
    if(m.type==='error'){
      if(!state.code || request.token){
        ws=null
        socket.close()
        if(request.token)send('practice',{intro:true})
      }
      if(modal)$('error').textContent=m.message
      else toast(m.message)
      return
    }
    $('disconnect').hidden=true
    table=null
    sessionStorage.majiangRoom=JSON.stringify({code:m.code,token:m.token})

    const prev=state
    state=m
    const jump=m.now-Date.now()
    offset=!prev||Math.abs(jump-offset)>500?jump:Math.max(jump,offset-.5)
    if(prev?.token!==m.token && prev)hide()
    if(!m.game){
      $('glimpse').hidden=$('sneak').hidden=$('reveal').hidden=$('smack').hidden=$('toast').hidden=true
      $('reveal').replaceChildren()
      peekKey=''
      waiting()
      return
    }
    if(modal==='waiting'||(modal==='end'&&!m.game.result))hide()
    else if(modal==='info' && !m.game.result && prev?.members.some((p,i)=>p.online!==m.members[i].online))waiting()
    update()
  }
}
function sound(type){
  if(!audio||muted)return
  function note(hz,last,duration,volume=.09,delay=0,wave='sine'){
    const time=audio.currentTime+delay
    const o=audio.createOscillator(),v=audio.createGain()
    o.type=wave
    o.frequency.setValueAtTime(hz,time)
    o.frequency.exponentialRampToValueAtTime(last,time+duration)
    v.gain.setValueAtTime(volume,time)
    v.gain.exponentialRampToValueAtTime(.0001,time+duration)
    o.connect(v).connect(audio.destination)
    o.start(time);o.stop(time+duration)
  }
  if (type==='slap'){
    const b=audio.createBuffer(1,Math.floor(audio.sampleRate*.14),audio.sampleRate)
    const a=b.getChannelData(0)
    for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*Math.pow(1-i/a.length,5)*.84
    const o=audio.createBufferSource();o.buffer=b;o.connect(audio.destination);o.start()
    note(300,64,.26,.35)
    note(510,150,.36,.16,.06,'triangle')
  } else if(type==='peek'){
    note(230,935,.57,.13,0,'triangle');note(520,980,.34,.07,.27)
  } else if(type==='show'||type==='end'){
    ;[660,880,1108,1320].forEach((hz,i)=>note(hz,hz,.38,.085,i*.088))
  } else if(type==='discard'){
    note(1500,330,.04,.16,0,'triangle');note(820,220,.1,.19,.047,'triangle');note(370,130,.07,.09,.046)
  } else note(650,985,.11,.075)
}
function syncSound(){
  $('audio').querySelector('use').setAttribute('href',muted?'#mute':'#speaker')
  $('audio').title=muted?'开启音效':'关闭音效'
  $('audio').setAttribute('aria-label',$('audio').title)
}
function initAudio(){
  if(!audio && window.AudioContext)audio=new AudioContext()
  if(audio?.state==='suspended')audio.resume()
}
document.addEventListener('pointerdown',initAudio)
$('audio').onclick=()=>{muted=!muted;localStorage.silent=muted?'1':'0';syncSound();sound('click')}
syncSound()
function toast(text,ms=1400){
  $('toast').textContent=text
  $('toast').hidden=false
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>$('toast').hidden=true,ms)
}
function play(type,i){
  if(!onDesk())return
  send(type,{i,revision:state.game.revision,round:state.game.round})
}
function pick(i){
  if(!canPlay())return
  if(selected===i)return play('discard',i)
  selected=i
  sound('click')
  refreshSelection()
}
function refreshSelection(){
  document.querySelectorAll('#hand button').forEach((b,i)=>{
    b.classList.toggle('selected',i===selected);b.setAttribute('aria-pressed',i===selected)
  })
  actions()
}
function actions(){
  const {game:g,me}=state
  const bar=$('status')
  bar.replaceChildren()
  const hand=g.players[me].hand
  if(!g.result){
    if(canPlay() && selected!==-1)bar.append(button('出牌',()=>play('discard',selected),'action discard'))
    for(const [i,o] of g.options.entries()){
      let l=o.kind==='win'&&canPlay()?'自摸':labels[o.kind]
      const b=button(l,()=>play('choose',i),'action '+o.kind)
      if(o.tiles && ['chi','hidden','add'].includes(o.kind)) {
        const pieces=o.tiles.map(tileName)
        b.append(el('small','',pieces.join(' ')))
      }
      bar.append(b)
    }
    if(!bar.childElementCount){
      const text=canPlay()?'轮到你出牌':g.phase==='claim'?'等待响应':name(g.turn)+'正在出牌'
      bar.append(el('div','turn'+(canPlay()?' active':''),text))
    }
    if(g.deadline && (canPlay() || g.options.length)) {
      const time=el('span','timer')
      time.id='timer'
      bar.append(time)
    }
  }
  $('tip').textContent=canPlay()?(selected!==-1?'再点一次或按空格出牌  ·  点空白处取消':'单击选牌  ·  再次点击出牌'):(g.options.length?'请选择操作':'留神左右两家，别让他们偷看')
}
function update(){
  const {game:g,me,members,code}=state
  const hand=g.players[me].hand
  $('mode').textContent=code?'房间 '+code:'人机练习'
  $('room-text').textContent=code?'房间信息':'房间联机'
  $('round').textContent=winds[Math.floor((g.round-1)/4)%4]+'风'+'一二三四'[g.dealer]+'局'
  $('reset').hidden=!!code
  $('wind').setAttribute('aria-label','余牌 '+g.left+' 张，你是'+winds[mySeat()]+'家')
  $('players').replaceChildren()
  for(let r=1;r<4;r++){
    const i=(me+r)%4,p=members[i]
    const label=el('div','person'+(g.turn===i && g.phase==='discard'?' playing':''))
    label.dataset.r=r
    label.append(el('b','',winds[rel(i,g.dealer)]),el('span','',p.name))
    if(p.bot)label.insertAdjacentHTML('beforeend','<svg aria-label="电脑"><use href="#bot"/></svg>')
    $('players').append(label)
  }
  const stableKey=state.token+'|'+g.round+'|'+g.revision
  if(lastHand!==stableKey) {
    lastHand=stableKey
    selected=-1
    const h=$('hand')
    h.replaceChildren()
    for(const m of g.players[me].melds){
      const group=el('div','meld')
      for(const t of m.tiles)group.append(tileElement(t))
      h.append(group)
    }
    hand.forEach((t,i)=>{
      const b=tileElement(t,true)
      if(canPlay()&&g.drawn&&i===hand.length-1)b.classList.add('drawn')
      b.onclick=()=>pick(i)
      b.disabled=!canPlay()
      h.append(b)
    })
  }
  actions()
  scene.draw(state)
  const e=g.event
  if(e&&e.at+1200>now()&&lastEvent!==e.at+'-'+e.seq){
    lastEvent=e.at+'-'+e.seq
    sound(e.type)
    if(e.type==='meld')toast(name(e.seat)+' · '+labels[e.kind]+'！',900)
    if(e.type==='slap'){
      if(e.target===me)toast('被抓现行！',940)
      if(e.seat===me)toast('抓到啦！',940)
    }
  }
  if(g.result && modal!=='rooms')results()
  const peeks=g.peeks.map(p=>p.start+'-'+p.show).join()
  if(peeks!==peekKey){
    peekKey=peeks
    const mine=g.peeks.find(a=>a.seat===me)
    if(mine?.show){
      const hand=g.players[mine.target].hand
      if(hand){
        sound('show')
        $('toast').hidden=true
        const row=el('div')
        for(const t of hand)row.append(tileElement(t))
        $('reveal').replaceChildren(el('strong','',name(mine.target)+'的手牌'),row)
        $('reveal').hidden=false
      }
    }else if(g.peeks.length)sound('peek')
  }
  if(g.glimpse){
    const row=$('glimpse')
    if(row.childElementCount!==g.glimpse.length){
      row.replaceChildren(...g.glimpse.map(t=>tileElement(t)))
      if(g.glimpse.length>1)sound('click')
    }
  }
  timers()
}
function counter(i){send('slap',{target:i})}
function trick(r){
  if(!onDesk()||modal)return
  const {game:g,me}=state
  const target=(me+r)%4
  if(g.peeks.some(a=>a.seat===target&&a.target===me&&!a.show))return counter(target)
  if(!g.peeks.some(a=>a.seat===me) && now()>=g.ready[target])send('peek',{target})
}
function timers(){
  if(!state?.game)return
  const {game:g,me}=state
  const t=now()
  if($('timer'))$('timer').textContent=Math.max(0,Math.ceil((g.deadline-t)/1000))+'s'
  const attempt=g.peeks.find(a=>a.seat===me)
  const duration=attempt?t-attempt.start:Infinity
  if(!attempt?.show||duration>=4000){
    $('reveal').hidden=true
    if($('reveal').childElementCount)$('reveal').replaceChildren()
  }
  $('sneak').hidden=!attempt||duration>=3000
  $('glimpse').hidden=$('sneak').hidden || !g.glimpse
  if($('glimpse').hidden && $('glimpse').childElementCount)$('glimpse').replaceChildren()
  if(!$('sneak').hidden){
    $('sneak').textContent='正在偷看'+positions[rel(attempt.target,me)]+'  '+((3000-duration)/1000).toFixed(1)+'s'
    $('sneak').style.setProperty('--progress',Math.min(100,duration/30)+'%')
  }
  for(const r of [3,1]){
    const btn=$(r===3?'left':'right')
    const target=(me+r)%4
    const wait=Math.ceil((g.ready[target]-t)/1000)
    const danger=g.peeks.some(p=>p.target===me && p.seat===target && t-p.start<3000)
    btn.classList.toggle('alert',danger)
    btn.disabled=!!g.result || (!danger && (wait>0 || !!attempt))
    btn.querySelector('.eyes').hidden=danger
    btn.querySelector('svg').toggleAttribute('hidden',!danger)
    const l=btn.querySelector('strong')
    const label=danger?'扇回去！':wait>0?'冷却 '+wait+'s':'偷看'+positions[r]
    if(l.textContent!==label)l.textContent=label
  }
}
$('left').onclick=()=>trick(3)
$('right').onclick=()=>trick(1)
$('stage').addEventListener('pointerdown',e=>{
  if(selected!==-1 && !e.target.closest('button,#status')) {selected=-1;refreshSelection()}
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(modal)closeModal();else if(canPlay()){selected=-1;refreshSelection()}return}
  if(modal || !onDesk() || e.repeat)return
  initAudio()
  if(e.code==='KeyQ')trick(3)
  if(e.code==='KeyE')trick(1)
  if(e.code==='Space' && selected!==-1 && canPlay()){e.preventDefault();play('discard',selected)}
  if(canPlay() && ['ArrowLeft','ArrowRight'].includes(e.code)){
    const n=state.game.players[state.me].hand.length
    pick(selected===-1?e.code==='ArrowRight'?0:n-1:(selected+(e.code==='ArrowRight'?1:-1)+n)%n)
  }
})
function open(kind,title,locked=false){
  modal=kind
  $('veil').hidden=false
  $('title').textContent=title
  $('close').hidden=locked
  $('error').textContent=''
  $('content').replaceChildren()
  return $('content')
}
function hide(){modal='';$('veil').hidden=true}
function closeModal(){
  if(!$('close').hidden){
    if(state?.game?.result){results();return}
    hide()
  }
}
$('close').onclick=closeModal
$('veil').onclick=e=>{if(e.target===$('veil'))closeModal()}
$('help').onclick=()=>{
  const c=open('help','怎么玩？')
  c.innerHTML='<div class="rule"><b>摸牌和出牌</b><p>自动摸牌，点一次选牌，再点一次或按空格出牌。能吃、碰、杠、胡时会出现按钮。四组顺子或刻子加一对就能胡，也支持七对和十三幺。</p></div>'+
    '<div class="rule"><b>脖子伸长一点</b><p>点左家（Q）或右家（E）偷看。伸头先看 1 张，每 0.5 秒再看 1 张。3 秒没被抓，可看全部手牌 1 秒。左右各冷却 30 秒，收回后可换边。</p></div>'+
    '<div class="rule"><b>有人偷看？</b><p>在 3 秒内点伸过来的脑袋、点「扇回去」或按对应方向的 Q / E，就能打断对方。反击不占偷看次数。</p></div>'+
    '<p class="hint">练习首局从第四轮开始，可点左上角重开。<br>联机房限时 30 秒出牌，8 秒响应。全程无输赢积分。</p>'
  c.append(button('知道了',hide))
}
$('reset').onclick=()=>{
  const c=open('reset','重新开局？')
  c.append(el('p','hint','本桌练习进度会清空，新牌局从发牌开始。'),button('重新发牌',()=>send('practice',{intro:false})),button('接着打',hide,'secondary'))
}
function rooms(){
  const c=open('rooms','房间联机')
  const nick=el('input')
  nick.placeholder='你的昵称（可选）'
  nick.maxLength=7
  nick.setAttribute('aria-label','昵称')
  nick.value=localStorage.nickname||''
  const code=el('input')
  code.placeholder='六位房间号'
  code.setAttribute('aria-label','房间号')
  code.inputMode='numeric'
  code.maxLength=6
  function enter(create){
    if(!create&&!/^\d{6}$/.test(code.value.trim())){$('error').textContent='请输入六位数字房间号';code.focus();return}
    localStorage.nickname=nick.value.trim()
    send(create?'create':'join',{name:localStorage.nickname,code:code.value.trim()})
  }
  const row=el('div','row')
  row.append(code,button('加入房间',()=>enter(false)))
  code.onkeydown=e=>{if(e.key==='Enter')enter(false)}
  c.append(nick,button('创建四人房',()=>enter(true)),el('p','hint','或输入好友的房间号'),row,el('p','hint','把六位房间号告诉其他玩家即可同桌。'))
}
function practice(){
  send('practice')
}
function waiting(){
  const {members,me,code,host,game}=state
  const online=members.filter(p=>p.online).length
  const c=open(game?'info':'waiting',game?'房间信息':'等待牌友  '+online+'/4',!game)
  const id=el('div','',code)
  id.id='code'
  const seats=el('div','seats')
  members.forEach((p,i)=>{
    const item=el('div','',p.empty?'空位':p.name+(i===me?'（你）':''))
    item.append(el('small','',i===host?'房主':modeName(i)))
    seats.append(item)
  })
  c.append(id,seats)
  if(!game){
    const copy=button('复制房间号',async()=>{
      try{await navigator.clipboard.writeText(code);copy.textContent='已复制房间号'}
      catch{$('error').textContent='请手动复制房间号 '+code}
    },'secondary')
    c.append(copy)
    if(me===host)c.append(button(online<4?'电脑补位并开局':'开始游戏',()=>send('start')))
    else c.append(el('p','hint','等房主开局，空位可由电脑补齐。'))
  }else c.append(el('p','hint','你是'+winds[mySeat()]+'家，退出后由电脑接手。'),button('回到牌桌',hide))
  c.append(button('退出房间',practice,'secondary'))
}
$('room').onclick=()=>state?.code?waiting():rooms()
function results(){
  const {game:g,me,host}=state
  const {seat,from,tile,style}=g.result
  const c=open('end',seat===null?'流局':name(seat)+(from===null?'自摸！':'胡了！'),true)
  if(seat!==null){
    const p=g.players[seat]
    c.append(el('p','hint',style+(from!==null?' · '+name(from)+'打出'+tileName(tile):'')))
    const row=el('div','result')
    const tiles=[...p.melds.flatMap(m=>m.tiles),...p.hand]
    if(tile!==null)tiles.push(tile)
    for(const t of tiles)row.append(tileElement(t))
    c.append(row)
  }else c.append(el('p','hint','牌摸完了，大家都没胡。'))
  if(me===host)c.append(button('再来一局',()=>send('start')))
  else c.append(el('p','hint','等待房主开始下一局'))
  if(state.code)c.append(button('退出房间',practice,'secondary'))
  else c.append(button('房间联机',()=>rooms(),'secondary'))
}
for(let i=0;i<28;i++){
  const p=el('i')
  p.style.cssText='left:'+Math.random()*100+'%;animation-delay:-'+Math.random()*10+'s;animation-duration:'+(5+Math.random()*6)+'s'
  $('particles').append(p)
}
function frame(t){
  if(state?.game && t-animations>(modal?600:state.game.peeks.length?15:32)){
    scene.move(now())
    animations=t
  }
  requestAnimationFrame(frame)
}
try{
  scene=createScene(counter)
  const saved=sessionStorage.majiangRoom
  send('practice',{intro:true})
  if(saved)connect({type:'join',...JSON.parse(saved)})
  setInterval(()=>{if(table?.tick(now()))sync()},25)
  setInterval(timers,50)
  document.addEventListener('visibilitychange',timers)
  requestAnimationFrame(frame)
}catch(error){
  console.error(error)
  $('disconnect').textContent='3D 渲染初始化失败，请使用支持 WebGL 2 的浏览器'
  $('disconnect').hidden=false
}
