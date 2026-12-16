import * as T from './three.module.min.js'
import {makeModel,makePalm,roundBox} from './models.js'
import {face,surface,box,gradient} from './tiles.js'
import {rel} from './rules.js'
import {backdrop,compass} from './art.js'

const $=s=>document.getElementById(s)
const clamp=(n,min=0,max=1)=>Math.min(Math.max(n,min),max)
const sin=Math.sin
export function victoryTime(g,now){
  if(g.result?.seat==null || matchMedia('(prefers-reduced-motion: reduce)').matches)return 1
  return clamp((now-g.event.at)/2600)
}
const locations=[[800,1045,1.15],[1422,300,1.17],[800,171,.93],[178,300,1.17]]
const mats=new Map(),stamps=new Map()
function enamel(c) {
  if (!mats.has(c)) mats.set(c,new T.MeshPhongMaterial({color:c,shininess:36,specular:0x484038}))
  return mats.get(c)
}
const plane=new T.PlaneGeometry(1,1)
function stamp(t) {
  if(!stamps.has(t)){
    const g=surface(120,160,2)
    if (t===-1) {
      box(g,1,1,118,158,10,gradient(g,2,0,118,158,'#64f2cd','#17c8a4','#079874'))
      box(g,8,8,104,144,9,'#006e5e',3)
      box(g,12,12,96,136,8,'#98ffe678',3)
    } else g.drawImage(face(t),0,0,120,160)
    const map=new T.CanvasTexture(g.canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    stamps.set(t,new T.MeshBasicMaterial({map,transparent:false,alphaTest:.25}))
  }
  return stamps.get(t)
}
function tile(layer,t) {
  const m=new T.Group()
  layer.add(m)
  const back=t===-1
  const base=new T.Mesh(roundBox(38,53,22,4.8),enamel('#fff4d7'))
  const top=new T.Mesh(roundBox(38,53,9,4),enamel('#13be94'))
  top.position.z=back?10:-10
  m.add(base,top)
  const ink=new T.Mesh(plane,stamp(t))
  ink.scale.set(back?34:35,back?49:48,1)
  ink.position.z=back?14.6:11.1
  m.add(ink)
  return m
}
function occlude(scene){
  const shape=new T.Shape()
  shape.moveTo(-200,-100)
  shape.lineTo(1800,-100)
  shape.lineTo(1800,20)
  shape.lineTo(1260,569)
  shape.lineTo(1235,581)
  shape.lineTo(365,581)
  shape.lineTo(340,569)
  shape.lineTo(-200,20)
  const m=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide}))
  m.position.z=110
  m.renderOrder=-5
  scene.add(m)
}
function shade(g,x,y,w,h,a=0,strength=.46){
  g.save()
  g.translate(x,y);g.rotate(a);g.scale(w,h)
  const grad=g.createRadialGradient(0,0,.06,0,0,1)
  grad.addColorStop(0,'rgba(0,23,28,'+strength+')')
  grad.addColorStop(.65,'rgba(0,28,32,'+strength*.78+')')
  grad.addColorStop(1,'rgba(0,20,25,0)')
  g.fillStyle=grad;g.fillRect(-1,-1,2,2)
  g.restore()
}
export function createScene(counter) {
  backdrop($('background'))
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(0,1600,900,0,1,4000)
  camera.position.z=2000
  const web=new T.WebGLRenderer({canvas:$('models'),alpha:true,antialias:true,powerPreference:'high-performance'})
  function resize(){
    const k=clamp($('models').clientWidth*devicePixelRatio/1600,.8,1.5)
    web.setSize(Math.round(1600*k),Math.round(900*k),false)
  }
  resize()
  window.addEventListener('resize',resize)
  scene.add(new T.HemisphereLight(0xfff1dd,0xa69e98,1.64))
  const sun=new T.DirectionalLight(0xfff4e6,2.23)
  sun.position.set(-400,600,800)
  scene.add(sun)
  occlude(scene)
  const avatars=[0,1,2,3].map(i=>makeModel(scene,i))
  const palm=makePalm(scene)
  const layer=new T.Group()
  scene.add(layer)
  const shadow=$('shadows').getContext('2d')
  const returning=new Map()
  const arrivals=[]
  const clickHeads=[0,1,2,3].map(i=>{
    const btn=document.createElement('button')
    btn.className='slap-spot'
    btn.setAttribute('aria-label','扇回去')
    btn.onclick=()=>counter(i)
    $('stage').append(btn)
    return btn
  })
  let lastKey='',latest=null,anim=null,state
  function draw(s) {
    if(state?.token!==s.token || state?.game?.round!==s.game?.round) returning.clear()
    state=s
    const {game:g,me}=state
    if(!g) return
    const key=[s.token,g.round,g.revision].join('.')
    if(key===lastKey)return
    lastKey=key
    $('status').classList.toggle('late',g.players[me].river.length>6)
    layer.clear()
    arrivals.length=0
    shadow.clearRect(0,0,1600,900)
    latest=null
    anim=null
    compass($('wind'),rel(g.turn??0,me),rel(me,g.dealer),g.left)
    for(const r of [1,2,3]){
      const seat=(me+r)%4
      const p=g.players[seat]
      const sign=r===1?1:-1
      const exposed=p.melds.flatMap(m=>m.tiles)
      const n=p.count
      const total=n+exposed.length*.77
      const across=r===2
      if(!across) {
        shade(shadow,800+sign*451,425,61,25,sign*.26,.48)
        shade(shadow,800+sign*646,583,64,26,sign*.26,.5)
      }
      for(let i=0;i<n;i++){
        const j=i-(total-1)/2
        const z=tile(layer,g.listen!=null?p.hand[i]:-1)
        if(g.openUntil || (g.drawn && seat===g.turn && i===n-1 && g.revision>1)){
          const at=g.openUntil?g.openUntil-1390+i*73:s.now
          arrivals.push({z,at,seat:r})
        }
        if(across) {
          z.scale.setScalar(.88)
          z.position.set(800+j*34.2,900-344,260)
          z.rotation.x=.4
          shade(shadow,z.position.x+3,367,36,14,0,.5)
        } else {
          z.position.set(800+sign*(499+j*21.8),900-511-j*19.9,275+j*26.6)
          z.rotation.set(.64,-sign*1.0,0)
          z.scale.setScalar(1.02)
          shade(shadow,z.position.x+1,900-z.position.y+25,42,22,-sign*.54,.53)
        }
      }
    }
    g.players.forEach((p,seat)=>{
      const r=rel(seat,me)
      const dir=r===1?1:-1
      const river=p.river
      river.forEach((t,i)=>{
        const side=r===1||r===3
        const cols=side?6:river.length>6?Math.max(8,Math.ceil(river.length/3)):6
        const row=Math.floor(i/cols), col=i%cols
        const offset=col-(Math.min(cols,river.length)-1)/2
        const scale=side?Math.min(1,3/Math.ceil(river.length/6)) : Math.min(1,6.5/cols,river.length>16?.655:1)
        const x=side?800+dir*(164+row*57*scale):800+(r===0?1:-1)*offset*41*scale
        const y=side?532-dir*offset*29*scale:r===0?625+row*37*scale:439-row*37*scale
        const a=tile(layer,t)
        const z=196+(y-532)*.32
        a.position.set(x,900-y,z)
        a.rotation.set(-.9,0,r*Math.PI/2)
        a.scale.set(scale,scale,scale*.57)
        shade(shadow,x+2,y+7,(side?40:31)*scale,(side?21:27)*scale,0,.65)
        if (g.last?.seat===seat && i===river.length-1) {
          latest={x,y,side:side?dir:0,scale}
          if(g.event?.type==='discard') anim={tile:a,x,y,z,at:g.event.at,r}
        }
      })
      if (r!==0) {
        const all=p.melds.flatMap(m=>m.tiles)
        all.forEach((t,i)=>{
          const a=tile(layer,t)
          const j=(p.count-all.length*.77)/2+.55+i*.77
          const x=r===2?800+j*34.2:800+dir*(499+j*21.8)
          const y=r===2?351:519+j*19.9
          a.position.set(x,900-y,275+j*26.6)
          a.rotation.set(-.83,0,r===2?Math.PI:r===1?-.94:.94)
          a.scale.setScalar(.68)
          shade(shadow,x,y+6,23,19)
        })
      }
    })
    $('marker').hidden=!latest
    if(latest) {
      const pos=latest.side
      position($('marker'),latest.x+pos*41*latest.scale,latest.y-(pos?0:31)*latest.scale)
      $('marker').style.rotate=(90*pos)+'deg'
    }
  }
  function position(el,x,y){
    el.style.left=x/16+'%';el.style.top=y/9+'%'
  }
  function move(now) {
    if(!state?.game)return 
    const {me,game:g}=state
    const time=now/1000
    const hit=g.hit && now-g.hit.at<900?g.hit:null
    palm.visible=false
    for(let i=arrivals.length-1;i>=0;i--){
      const {z,at,seat}=arrivals[i]
      const k=clamp((now-at)/330)
      z.visible=now>=at
      const scale=seat===2?.88:1.02
      z.scale.setScalar(scale*(1-(1-k)**3))
      if(z.userData.rest===undefined)z.userData.rest=z.position.y
      z.position.y=z.userData.rest+48*sin(k*Math.PI)
      if(k===1)arrivals.splice(i,1)
    }
    if(anim){
      const isSide=anim.r===1 || anim.r===3
      const t=clamp((now-anim.at-(isSide?120:0))/310),k=(1-t)**3
      const [ax,ay]=isSide?[anim.r===1?1368:232,526]:locations[anim.r]
      anim.tile.visible=!isSide || t>0
      anim.tile.position.set(anim.x+(ax-anim.x)*k,900-anim.y+(anim.y-ay)*k+95*sin(t*Math.PI),anim.z+300*k)
      anim.tile.rotation.x=-.9+k*3.2
      if(t===1)anim=null
    }
    for(let i=0;i<4;i++) {
      const r=rel(i,me)
      const [x,y,size]=locations[r]
      const av=avatars[i]
      const sign=r===1?1:-1
      const t=time+i*17
      let attack=g.peeks.find(a=>a.seat===i)
      let retreat=1
      if(attack?.show) returning.set(i,attack)
      if(!attack && returning.has(i)) {
        const previous=returning.get(i)
        retreat=clamp(1-(now-previous.start-4000)/370)
        if(retreat>0 && !g.result)attack=previous
        else returning.delete(i)
      }
      const slapped=hit?.target===i
      const target=slapped?hit.seat:attack?.target
      const victim=rel(target,me)
      const side=victim===1?1:-1
      const elapsed=slapped?(now-hit.at)/1000:0
      const a=attack?clamp((now-attack.start)/640):0
      const f=slapped?Math.max(0,1-elapsed*1.95)**2 : (1-Math.pow(1-a,3)*Math.cos(a*6))*retreat**2
      const active=attack || slapped
      const shake=slapped?sin(elapsed*27)*Math.max(0,1-elapsed*1.25):0
      const victory=g.result?.seat===i?victoryTime(g,now):0
      const dancing=victory>0 && victory<1
      const inView=r!==0 || !!active || dancing
      const button=clickHeads[i]
      button.hidden=!(attack?.target===me && !attack.show)
      av.head.visible=av.neck.visible=inView
      av.body.visible=r!==0
      if(!inView){av.poseArms(0,0,0);continue}
      const isSide=r===1||r===3
      const bodyY=y+(isSide?146:133)
      const breath=2.5*sin(t*2.7)
      av.body.position.set(x,900-bodyY+breath,-18)
      av.body.scale.setScalar(size)
      av.body.rotation.y=isSide?-sign*.68:0
      const since=g.event?.type==='discard' && g.event.seat===i?now-g.event.at:Infinity
      const lift=since<120?sin(clamp(since/120)*Math.PI/2):.5+.5*Math.cos(clamp((since-120)/350)*Math.PI)
      av.poseArms(r,breath,lift)
      const direction=r===0?side:sign
      const nx=r===0?(dancing?800:800+side*319):x
      let tx,ty,turn
      if(victim===0) {tx=800+sign*282;ty=607;turn=-sign*.54}
      else if(victim===2) {tx=800+sign*212;ty=204;turn=-sign*.35}
      else {tx=800+side*398;ty=r===0?477:299;turn=side*.77}
      let hx=nx+(active?tx-nx:0)*f+sin(t*1.36)*3+shake*34
      let hy=y+(active?ty-y:0)*f+breath*1.4+sin(t*1.45)*2-Math.abs(shake)*46
      let hz=110+f*476
      const yaw=isSide?-sign*.64:0
      let zoom=size*(1+.09*f),lean=0,reach=0
      if(dancing){
        const pop=clamp(victory/.18)-1
        const back=clamp((victory-.78)/.22)
        reach=(1+2.5*pop**3+1.5*pop**2)*(1-back*back*(3-2*back))
        const spin=clamp((victory-.12)/.65)
        const angle=4*Math.PI*(spin-sin(2*Math.PI*spin)*.11)
        const radius=sin(Math.PI*spin)**.5
        hx+=(800+270*radius*sin(angle)-hx)*reach
        hy+=(410-145*radius*Math.cos(angle)-hy)*reach
        hz+=reach*(510+95*radius*Math.cos(angle))
        zoom+=(1.42+.12*radius*Math.cos(angle)-zoom)*reach
        lean=radius*sin(angle)
      }
      av.head.position.set(hx,900-hy,hz)
      av.head.scale.setScalar(zoom)
      av.head.rotation.set(.055+.028*sin(t*1.56)+f*.24,yaw+(active?turn-yaw:0)*f+.055*sin(t*.93)+shake*.65,
        .032*sin(t*1.85)+(isSide?sign*.085:0)-direction*f*.28+shake*.71,'YXZ')
      av.head.rotation.y+=lean*.52-yaw*reach
      av.head.rotation.z-=lean*.48
      av.bend(nx,900-bodyY+19,4, hx,900-hy-14,hz-10,32*zoom, f*(r===0?-5:142)+reach*95)
      const blink=(t%3.95)<.09 && i!==2 && !attack
      av.eyes.forEach((eye,j)=>{
        eye.scale.y=slapped?.14:blink?.075:1+f*.17
        av.pupils[j].position.x=(j===1?-1:1)*6 + (isSide?-sign*4:0)+sin(t*2.2)*3.7
        av.pupils[j].position.y=-5+1.7*sin(t*1.6)-f*4
      })
      if(!button.hidden)position(button,hx,hy)
      if(slapped && elapsed<.38) {
        palm.visible=true
        palm.scale.set(-direction*1.15,1.15,1.15)
        palm.position.set(hx-direction*(40+Math.max(0,.1-elapsed)*1200),900-hy+29,850)
        palm.rotation.z=-direction*(elapsed*4-.3)
        position($('smack'),hx+direction*62,hy-82)
      }
    }
    $('smack').hidden=!hit || now-hit.at>650
    web.render(scene,camera)
  }
  return {draw,move}
}
