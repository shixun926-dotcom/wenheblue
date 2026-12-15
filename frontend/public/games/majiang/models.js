import * as T from './three.module.min.js'

// Models use Y up, with the face pointing down the positive Z axis.
const vertexShader = `
varying vec3 n;
void main() {
  n=normalize(normalMatrix*normal);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader = `
uniform vec3 paint;
uniform float gloss;
varying vec3 n;
void main(){
  vec3 N=normalize(n);
  vec3 L=normalize(vec3(-.42,.76,.64));
  float d=dot(N,L);
  float f=smoothstep(-.67,.67,d);
  vec3 c=paint*mix(vec3(.52,.33,.46),vec3(1.07,1.02,.96),f);
  c+=vec3(.074,.021,.044)*(1.-f);
  c+=vec3(1.,.56,.19)*pow(max(0.,dot(N,normalize(vec3(-1.,.42,-.45)))),3.)*.8;
  c+=vec3(.52,.41,.78)*pow(max(0.,dot(N,normalize(vec3(.92,.45,-.54)))),3.)*.69;
  c+=vec3(.24,.69,.56)*max(0.,-N.y)*.17;
  c+=vec3(1.,.86,.62)*pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),25.)*gloss;
  gl_FragColor=vec4(c,1.);
}`
const mats=new Map()
function material(color,spec=.065) {
  const k=color+spec
  if (!mats.has(k)) {
    const p=new T.Color(color).convertLinearToSRGB()
    mats.set(k,new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{paint:{value:p},gloss:{value:spec}}}))
  }
  return mats.get(k)
}
const sphere = new T.SphereGeometry(1,32,22)
const small = new T.SphereGeometry(1,16,12)
const ring = new T.TorusGeometry(1,.102,10,46)
const cylinder=new T.CylinderGeometry(1,1,1,24)
const pin=new T.CylinderGeometry(.16,1,1,16)
const rounded=new Map()
export function roundBox(w,h,d,r) {
  const key=[w,h,d,r].join(',')
  if(!rounded.has(key)){
    const b=new T.BoxGeometry(w,h,d,10,10,10)
    const v=b.attributes.position,n=b.attributes.normal
    const a=new T.Vector3(w/2-r,h/2-r,d/2-r),min=a.clone().negate(),u=new T.Vector3(),p=new T.Vector3()
    for(let i=0;i<v.count;i++){
      p.fromBufferAttribute(v,i)
      u.copy(p).clamp(min,a)
      p.sub(u).normalize()
      n.setXYZ(i,p.x,p.y,p.z)
      u.addScaledVector(p,r)
      v.setXYZ(i,u.x,u.y,u.z)
    }
    rounded.set(key,b)
  }
  return rounded.get(key)
}
function group(parent,x=0,y=0,z=0){
  const m=new T.Group()
  parent.add(m)
  m.position.set(x,y,z)
  return m
}
function mesh(p,geo,col,x,y,z,sx=1,sy=1,sz=1,gloss) {
  const o=new T.Mesh(geo,material(col,gloss))
  o.position.set(x,y,z)
  o.scale.set(sx,sy,sz)
  p.add(o)
  return o
}
function ball(p,col,x,y,z,rx,ry=rx,rz=rx,gloss){
  return mesh(p,rx>28?sphere:small,col,x,y,z,rx,ry,rz,gloss)
}
function block(p,col,x,y,z,w,h,d,r){
  return mesh(p,roundBox(w,h,d,r),col,x,y,z)
}
const up=new T.Vector3(0,1,0)
function rod(p,col,start,end,r,sharp=false) {
  const a=new T.Vector3(...start),b=new T.Vector3(...end)
  const m=mesh(p,sharp?pin:cylinder,col,0,0,0,r,a.distanceTo(b),r)
  m.position.lerpVectors(a,b,.5)
  m.quaternion.setFromUnitVectors(up,b.sub(a).normalize())
  return m
}
function curve(p,col,pts,r){
  return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),16,r,9,false),col,0,0,0)
}
const black='#211528',hair='#291d2a',pink='#f84166',gold='#ffba2e',white='#fff9e9'
const skins=['#ffb469','#ffb782','#ffa25a','#ee814a']
const coats=['#00b8b2','#8c49d1','#ffb20b','#df3433']
const trims=['#ffdb62','#ff94c9','#c62e23','#ffc430']
function hairdo(head,id) {
  if(id===2) {
    // A tuft tied into a tiny knot, with a stray hair on either side.
    for(const d of [-1,1]){
      ball(head,hair,84*d,15,-13,18,41,41)
      curve(head,hair,[[0,87,4],[10*d,105,2],[26*d,105,1]],2.2)
    }
    ball(head,hair,0,116,-1,24,23,23)
    mesh(head,cylinder,'#d42c21',0,97,0,18,13,18)
    mesh(head,cylinder,gold,0,101,0,19,4,19)
    ball(head,gold,0,96,18,6)
  }
  if(id===1){
    ball(head,black,0,27,-19,103,96,87,.14)
    for (const d of [-1,1]){
      ball(head,black,d*76,99,-29,42,42,41,.18)
      ball(head,pink,d*63,75,-24,41,24,40).rotation.z=-d*.72
      rod(head,gold,[d*47,77,-5],[d*132,114,4],3)
      ball(head,gold,d*130,113,3,8)
      ball(head,pink,d*130,96,2,5)
      ball(head,gold,d*130,84,2,4)
      ball(head,black,d*90,12,16,14,62,30).rotation.z=d*.13
      ball(head,hair,d*47,65,54,54,29,25,.17).rotation.z=-.45*d
      ball(head,'#ffb414',d*100,-41,24,9,13,8,.32)
      for(let i=0;i<5;i++){
        const a=i*1.257
        ball(head,pink,d*87+Math.cos(a)*14,72+Math.sin(a)*14,39,10,11,8)
      }
      ball(head,gold,d*87,72,48,8)
    }
    ball(head,black,4,78,50,27,19,21)
  }
  if(id===3){
    block(head,black,0,68,-7,182,73,145,32)
    for(let i=-3;i<=3;i++){
      ball(head,hair,i*24-1,92-i*i*1.7,16,21,30-(i%2)*5,46,.125).rotation.z=-.34
    }
    ball(head,'#ae101d',-94,51,-39,24,17,18)
    for (const a of [0,1]) {
      ball(head,'#ee2223',-117,58+a*32,-47,49,13,10).rotation.z=a?-.67:.24
      ball(head,black,(a?1:-1)*87,26,3,12,33,40)
    }
    block(head,'#fb2625',0,62,-1,199,30,171,13)
    block(head,'#ff8f1f',0,73,-1,200,6,172,3)
    ball(head,white,0,62,86,17,14,3)
    ball(head,'#dc191c',0,62,89,9,9,3)
  }
  if(id===0){
    ball(head,hair,0,40,-18,101,72,90)
    mesh(head,cylinder,'#039888',0,93,-6,91,58,78)
    ball(head,'#32d8be',0,122,-6,90,12,77)
    mesh(head,cylinder,'#ffd431',0,83,-6,92,13,79)
    ball(head,'#13c9ac',0,68,-5,125,14,116)
    ball(head,gold,0,97,72,16,16,5)
    ball(head,'#ef5b26',0,97,77,10,10,3)
  }
}
function face(head,id,skin) {
  const boss=id===2,girl=id===1,brute=id===3
  if (brute) block(head,skin,0,-5,0,190,174,154,63)
  else ball(head,skin,0,0,0,98,boss?94:92,82)
  const eyes=[],pupils=[],brows=[]
  for (const d of [-1,1]) {
    ball(head,skin,d*97,-9,1,22,31,18)
    ball(head,'#dd5840',d*103,-9,11,11,17,8)
    ball(head,skin,d*98,-13,15,7,11,7)
    const cheekZ=brute?59:48
    ball(head,skin,d*47,-32,cheekZ,39,32,24)
    const blush=ball(head,girl?'#fd6571':'#f96b4c',d*60,-31,cheekZ+21,18,girl?10:8,3)
    blush.rotation.y=d*.26
    if(!brute) for(let j=-1;j<=1;j++) {
      ball(head,girl?'#db394b':'#dd5137',d*59+6*j,-31,cheekZ+25-d*j*1.7,1.5,4,1.2).rotation.z=-.3
    }
    const x=d*(boss?36:34), y=brute?11:10, z=brute?78:76
    const eye=group(head,x,y,z)
    eyes.push(eye)
    const rx=brute && d===1?27:30
    ball(eye,'#b24b36',0,-3,-6,rx+2,32,19)
    ball(eye,'#fffef4',0,0,1,rx,30,24,.15)
    if(boss) {
      mesh(eye,ring,black,0,0,17,32,32,32,.2)
      rod(head,black,[d*66,10,90],[d*98,2,5],2.5)
    }
    const pupil=group(eye,-d*6,-3,23)
    pupils.push(pupil)
    ball(pupil,girl?'#4d2030':black,0,0,0,girl?12:9,girl?15:11,5,.05)
    ball(pupil,'#100e20',0,0,2,girl?9:7,girl?12:9,4,0)
    ball(pupil,'#ffffff',-3,4,6,3.5)
    if(girl){
      curve(eye,black,[[-d*18,22,14],[0,29,12],[d*20,23,15],[d*29,10,13]],3.7)
      for(let j=0;j<3;j++) rod(eye,black,[d*(15+j*5),23-j*5,13],[d*(23+j*7),35-j*7,12],3,true)
    }
    const brow=ball(head,black,x+(brute?3*d:0),brute?35:boss?50:45,brute?98:79,brute?33:24,brute?9:girl?4.2:6,6)
    brow.rotation.z=d*(brute?.32:girl?-.16:-.23)
    brows.push(brow)
  }
  if(boss) rod(head,black,[-7,10,97],[7,10,97],3)
  const nz=brute?92:87
  ball(head,girl?'#ff926e':'#fa7749',0,-17,nz,girl?10:boss?23:20,girl?9:16,girl?11:21,.14)
  if(!girl) for (const d of [-1,1]) {
    ball(head,'#9e3027',d*8,-25,nz+15,4,3,3)
  }
  if(boss) {
    ball(head,'#531929',0,-56,65,30,18,9)
    block(head,white,-6,-51,75,13,13,8,2)
    block(head,gold,8,-51,75,12,13,8,2)
    for(const d of [-1,1]) {
      ball(head,hair,d*18,-38,83,26,9,8,.025).rotation.z=-d*.22
      curve(head,hair,[[d*25,-40,83],[d*44,-43,80],[d*56,-35,78]],4)
    }
    ball(head,hair,0,-83,42,17,13,11)
  } else if (girl) {
    ball(head,'#b91c39',0,-50,71,16,10,5)
    for(const d of [-1,1]) ball(head,'#e5234b',d*7,-46,76,10,6,6)
    ball(head,'#ff4464',0,-54,74,14,6,6)
    ball(head,'#641336',0,-50,80,6,3,4)
    ball(head,black,-28,-57,63,2.5)
  } else {
    ball(head,'#591722',0,-51,78,36,18,10).rotation.z=.08
    for(let j=-2;j<=2;j++) block(head,white,j*12,-46+j,86-Math.abs(j)*1.6,11.7,14,7,2)
    ball(head,'#e14e50',4,-62,84,15,5,4)
    if(brute) for(let j=-3;j<=3;j++) ball(head,'#803025',j*6,-78+Math.abs(j)*1.5,62,1.8,4,2).rotation.z=-j*.14
  }
  hairdo(head,id)
  return {eyes,pupils,brows}
}
// Side seats share one inward-facing arm rig, mirrored as a whole at the right seat.
// The upper arms follow the shoulders while resting wrists stay planted on the rail.
const upperShape=new T.CylinderGeometry(.84,1,1,24)
const forearmShape=new T.CylinderGeometry(.79,1,1,24)
function makeSideArms(scene,coat,trim,skin) {
  const root=group(scene)
  const direction=new T.Vector3()
  function segment(obj,from,to,r) {
    direction.subVectors(to,from)
    obj.position.lerpVectors(from,to,.5)
    obj.scale.set(r,direction.length(),r)
    obj.quaternion.setFromUnitVectors(up,direction.normalize())
  }
  const arms=[false,true].map(near=>{
    const radius=near?44:38
    const shoulder=ball(root,coat,0,0,0,radius)
    const elbow=ball(root,coat,0,0,0,radius*.85)
    const upper=mesh(root,upperShape,coat,0,0,0)
    const sleeve=mesh(root,forearmShape,coat,0,0,0)
    const cuff=mesh(root,cylinder,trim,0,0,0)
    const cuffStart=new T.Vector3(),sleeveEnd=new T.Vector3()
    const hand=group(root)
    // The wrist is the pivot. The fingers curl over the edge of the palm.
    const thumbSide=near?1:-1
    ball(hand,skin,0,0,4,23,17,20)
    ball(hand,skin,0,1,26,34,20,32)
    for(let j=0;j<4;j++) {
      const finger=group(hand,thumbSide*(1.5-j)*15,1,41-Math.abs(j-1)*2)
      finger.rotation.x=.44+.09*j
      finger.rotation.y=thumbSide*(1.5-j)*.055
      ball(finger,skin,0,1,3,8.6,13,20-j*1.2)
      ball(finger,skin,0,-7,13-j,8.3,11,10.5)
    }
    const thumb=ball(hand,skin,thumbSide*30,-2,27,13,13,21)
    thumb.rotation.y=-thumbSide*.33
    thumb.rotation.x=.37
    return function pose(breath,throwing){
      const lift=near?throwing:0
      if(near) {
        shoulder.position.set(-89,-9+breath,13)
        elbow.position.set(-119+lift*14,-78+lift*23,141)
        hand.position.set(-54+lift*40,-106+lift*36,197+lift*19)
      } else {
        shoulder.position.set(48,24+breath,52)
        elbow.position.set(82,12,149)
        hand.position.set(126,52,171)
      }
      segment(upper,shoulder.position,elbow.position,radius)
      // Terminate the sleeve inside the cuff so their end caps never coincide.
      direction.subVectors(elbow.position,hand.position).normalize()
      cuffStart.copy(hand.position).addScaledVector(direction,19)
      sleeveEnd.copy(hand.position).addScaledVector(direction,14)
      segment(sleeve,elbow.position,sleeveEnd,radius*.84)
      segment(cuff,cuffStart,hand.position,radius*.72)
      hand.rotation.set(.62-lift*.4,near?1.13:1.04,near?.05:-.09)
    }
  })
  return {root,pose(breath,throwing){for(const arm of arms)arm(breath,throwing)}}
}

export function makeModel(scene,id){
  const coat=coats[id],trim=trims[id],skin=skins[id]
  const body=group(scene),head=group(scene)
  const facial=face(head,id,skin)
  ball(body,coat,0,-44,-18,126,110,77)
  ball(body,trim,0,31,0,59,21,60)
  ball(body,coat,0,39,0,48,13,54)
  if (id===3){
    ball(body,skin,0,6,32,53,64,38)
    curve(body,gold,[[-58,33,44],[-45,1,66],[0,-26,77],[45,1,66],[58,33,44]],5)
    ball(body,gold,0,-31,79,14,15,6)
  } else {
    for (const d of [-1,1]) curve(body,trim,[[d*52,38,25],[d*40,13,51],[d*15,4,61],[0,-13,63]],4)
    for(let i=0;i<2;i++) {
      block(body,trim,0,-22-i*22,62,40,6,8,2.5)
      ball(body,trim,0,-22-i*22,69,7)
    }
  }
  const shoulders=group(body)
  for(const d of [-1,1]) {
    ball(shoulders,coat,d*118,-27,0,45,69,51).rotation.z=d*.83
    ball(shoulders,trim,d*149,-27,39,39,32,32)
  }
  const frontArms=group(scene)
  const hands=[],sleeves=[]
  for(const d of [-1,1]){
    const sleeve=group(frontArms)
    sleeves.push(sleeve)
    ball(sleeve,coat,0,0,0,1,1,1)
    mesh(sleeve,cylinder,trim,0,.63,0,.88,.27,.88)
    ball(sleeve,skin,0,.85,0,.64,.46,.64)
    const hand=group(frontArms)
    hands.push(hand)
    ball(hand,skin,0,0,0,39,23,28)
    for(let j=-1;j<=2;j++) ball(hand,skin,j*14-7,-5,18,10,16-Math.abs(j)*1.2,14)
    ball(hand,skin,-d*27,7,22,14,11,15)
  }
  const neckGeo=new T.CylinderGeometry(1,1,1,24,24,true)
  const base=neckGeo.attributes.position.clone()
  const neck=mesh(scene,neckGeo,skin,0,0,0)
  neck.frustumCulled=false
  function bend(x1,y1,z1,x2,y2,z2,r,bow) {
    const a=neckGeo.attributes.position
    const dx=x2-x1,dy=y2-y1
    for(let i=0;i<a.count;i++){
      const t=base.getY(i)+.5
      const angle=Math.atan2(dx,dy+bow*4*(1-2*t))
      const u=base.getX(i)*r
      a.setXYZ(i,x1+dx*t+u*Math.cos(angle),y1+dy*t+4*t*(1-t)*bow-u*Math.sin(angle),z1+t*(z2-z1)+base.getZ(i)*r)
    }
    a.needsUpdate=true
    neckGeo.computeVertexNormals()
  }
  const axis=new T.Vector3(0,1,0)
  const delta=new T.Vector3()
  function reach(index,x,y,z,r){
    const hand=hands[index],sleeve=sleeves[index]
    sleeve.position.set(x,y,z)
    delta.subVectors(hand.position,sleeve.position)
    sleeve.position.addScaledVector(delta,.32)
    sleeve.scale.set(r,delta.length()*.7,r)
    sleeve.quaternion.setFromUnitVectors(axis,delta.normalize())
  }
  let sideArms
  function poseArms(seat,breath,throwing) {
    shoulders.visible=frontArms.visible=seat===2
    const side=seat===1 || seat===3
    if(side && !sideArms)sideArms=makeSideArms(scene,coat,trim,skin)
    if(sideArms)sideArms.root.visible=side
    if(side) {
      const root=sideArms.root
      root.position.copy(body.position)
      root.position.y-=breath
      root.position.z=0
      root.scale.x=seat===3?1:-1
      sideArms.pose(breath,throwing)
    } else if(seat===2) {
      for(let j=0;j<2;j++){
        const d=2*j-1
        hands[j].position.set(body.position.x+d*271,body.position.y-31+(j?throwing:0)*35,145)
        hands[j].scale.copy(body.scale)
        reach(j,body.position.x+d*120,body.position.y-6,84,29)
      }
    }
  }
  return {body,head,poseArms,neck,bend,...facial}
}
export function makePalm(scene) {
  const p=group(scene)
  ball(p,'#ff9e51',0,0,0,48,49,20)
  for(let i=0;i<4;i++) ball(p,'#ffa956',i*22-32,54,0,12,45-Math.abs(i-1.4)*8,13).rotation.z=(1.6-i)*.13
  ball(p,'#ffaf5e',-49,9,0,15,33,16).rotation.z=.66
  ball(p,'#f6522b',0,-48,0,48,18,27)
  return p
}
