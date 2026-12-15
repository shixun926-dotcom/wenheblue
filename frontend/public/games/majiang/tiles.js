import {tileName} from './rules.js'
export function surface(w,h,scale=1) {
  const c=document.createElement('canvas')
  c.width=w*scale
  c.height=h*scale
  const g=c.getContext('2d')
  g.scale(scale,scale)
  return g
}
export function box(g,x,y,w,h,r,color,line=0) {
  g.beginPath()
  g.roundRect(x,y,w,h,r)
  if(line){g.lineWidth=line;g.strokeStyle=color;g.stroke()}
  else {g.fillStyle=color;g.fill()}
}
export function circle(g,x,y,r,color,line=0) {
  g.beginPath()
  g.arc(x,y,r,0,Math.PI*2)
  if (line) {g.strokeStyle=color;g.lineWidth=line;g.stroke()}
  else {g.fillStyle=color;g.fill()}
}
export function gradient(g,x,y,u,v,...colors) {
  const grad=g.createLinearGradient(x,y,u,v)
  colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
  return grad
}
export function glyph(g,text,x,y,size,color,bold=2) {
  g.textAlign='center'
  g.textBaseline='middle'
  g.fillStyle=g.strokeStyle=color
  g.font='900 '+size+'px KaiTi, STKaiti, "Microsoft Yahei", sans-serif'
  g.lineJoin='round'
  g.lineWidth=bold
  if (bold) g.strokeText(text,x,y+size*.045)
  g.fillText(text,x,y+size*.045)
}
const ink='#172743',red='#cf2028',green='#007a4e',cream='#fff9e4',blue='#16458c'
function dot(g,x,y,r,c) {
  circle(g,x,y,r,c)
  circle(g,x,y,r*.66,cream,r*.095)
  circle(g,x,y,r*.24,cream)
  for (let i=0;i<8;i++) circle(g,x+Math.cos(Math.PI*i/4)*r*.81,y+Math.sin(Math.PI*i/4)*r*.81,r*.065,cream)
}
function dots(g,n) {
  if(n===1) {
    dot(g,60,80,47,green)
    circle(g,60,80,34,cream)
    dot(g,60,80,31,blue)
    circle(g,60,80,21,cream)
    dot(g,60,80,18,red)
    return
  }
  if (n===2) {dot(g,60,48,27,green); dot(g,60,112,27,blue);return}
  if (n===3) {dot(g,32,37,21,blue);dot(g,60,80,21,red);dot(g,88,123,21,green);return}
  if (n<=5) {
    for (const a of [-1,1]) for(const b of [-1,1]) dot(g,60+a*26,80+b*39,21,a===b?green:blue)
    if(n===5) dot(g,60,80,21,red)
    return
  }
  if(n===6) {
    for (const x of [35,85]) for(const y of [37,80,123]) dot(g,x,y,20,y===37?green:red)
    return
  }
  if(n===7) {
    for(let i=0;i<3;i++) dot(g,28+i*32,26+i*13,15,red)
    for (const x of [38,82]) for (const y of [87,126]) dot(g,x,y,18,green)
  }
  if(n===8) for(const x of [38,82]) for(let i=0;i<4;i++) dot(g,x,27+i*35,16.5,blue)
  if(n===9) for (const x of [27,60,93]) for(let i=0;i<3;i++) dot(g,x,38+i*42,15.5,[green,red,blue][i])
}
function bamboo(g,x,y,h,c,angle=0) {
  g.save()
  g.translate(x,y)
  g.rotate(angle)
  g.scale(h/48,h/48)
  box(g,-7,-22,14,44,6,c)
  for(const j of [-18,0,18]) box(g,-10,j-4,20,8,3,c)
  box(g,-3,-15,3,11,1,cream)
  box(g,-3,4,3,11,1,cream)
  g.restore()
}
function bird(g) {
  const shape=(s,c)=>{g.fillStyle=c; g.fill(new Path2D(s))}
  shape('M44 50 Q22 75 26 102 L12 135 Q26 136 40 117 L27 148 Q41 145 54 119 Q90 107 84 78 L73 52 Z',green)
  shape('M45 53 Q29 3 76 16 L71 7 Q91 11 92 38 L108 46 L84 50 L77 65 Z',blue)
  shape('M45 46 Q53 19 81 36 L75 46 Q51 40 82 82 Q90 116 44 122 Q66 107 52 80 Z',cream)
  shape('M56 60 Q105 73 78 104 Q68 116 55 116 Q78 98 56 60',red)
  shape('M45 56 Q26 55 10 107 Q48 90 45 56',blue)
  shape('M67 118 L96 131 L87 131 L94 138 L58 123',blue)
  circle(g,69,37,6,cream); circle(g,70,37,3,ink)
}
function sticks(g,n) {
  if(n===1) return bird(g)
  if(n===2 || n===3) {
    bamboo(g,60,45,58,n===2?green:blue)
    if(n===2) bamboo(g,60,112,58,blue)
    else for(const x of [34,86]) bamboo(g,x,111,56,green)
  } else if (n<=5) {
    for (const x of [32,88]) for(const y of [47,113]) bamboo(g,x,y,54,green)
    if (n===5) bamboo(g,60,80,52,red)
  } else if (n===8) {
    for(const a of [-1,1]) for(const b of [-1,1]) for(const d of [-1,1]) bamboo(g,60+a*26+b*13,80+d*30,52,a===b?green:blue,-a*d*.31)
  } else {
    const xs=n===7?[32,60,88]:[27,60,93]
    if(n===7) bamboo(g,60,34,39,red)
    for (const x of xs) for(let i=n===7?1:0; i<(n===6?2:3); i++)
      bamboo(g,x,n===6?46+i*68:36+i*44,n===6?52:39,x===60?(n===9?red:blue):green)
  }
}
const faces=new Map()
export function face(t) {
  if (faces.has(t)) return faces.get(t)
  const g=surface(120,160,2)
  if (t<9) {
    glyph(g,'一二三四五六七八九'[t],60,44,72,ink,3.7)
    glyph(g,'萬',60,112,72,red,3)
  } else if(t<18) dots(g,t-8)
  else if(t<27) sticks(g,t-17)
  else if(t<33) glyph(g,'東南西北中發'[t-27],60,81,t===31?106:98,t===31?red:t===32?green:ink,4)
  else {
    box(g,21,22,78,116,6,blue,9)
    box(g,29,30,62,100,2,blue,2.5)
  }
  faces.set(t,g.canvas)
  return g.canvas
}
export function tileElement(t,action=false) {
  const wrap=document.createElement(action?'button':'span')
  wrap.className='tile'
  const name=t<0?'暗牌':tileName(t)
  wrap.setAttribute('aria-label',name)
  wrap.title=name
  const g=surface(120,160,1.5)
  if(t>=0) g.drawImage(face(t),0,0,120,160)
  else wrap.classList.add('back')
  wrap.append(g.canvas)
  return wrap
}
