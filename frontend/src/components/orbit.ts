import * as T from 'three'

export function createOrbit(canvas: HTMLCanvasElement, tilt: number) {
  const context = canvas.getContext('webgl2', { antialias: true })
  if (!context) return null
  const renderer = new T.WebGLRenderer({ canvas, context })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  renderer.setClearColor(0x030612)
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1,1,1,-1,1,30000)
  camera.position.z = 15000
  const disk = new T.Group()
  scene.add(disk)
  disk.rotation.x = Math.acos(tilt)
  const tau = 2 * Math.PI
  let seed = 729
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const scatter = () => rand()+rand()+rand()-1.5

  // The same world units as the note graph. Dust has depth above and below the disk.
  function cloud(count: number, layer: 'sky'|'dust'|'stars') {
    const xyz = [], colors = [], sizes = []
    const sky = layer === 'sky', dust = layer === 'dust'
    for (let i=0;i<count;i++) {
      const u = rand(), r = 1120*u
      const a = tau*(i%3)/3 + 6*Math.sqrt(u) + scatter()*(i%5 ? .27 : 1.7)
      const radius = r + scatter()*75
      if (sky) xyz.push(scatter()*2200,scatter()*1500,-9000)
      else xyz.push(radius*Math.cos(a),radius*Math.sin(a),scatter()*(28+70*(1-u)**5))
      const color = sky ? new T.Color(0xb1d5ff) :
        new T.Color(0xffac69).lerp(new T.Color(0x529fff), Math.min(1,u*3))
          .lerp(new T.Color(0xce77ff),rand()*.58)
      const power = sky ? rand() : (1-u**3)*(dust ? .026 : .3+rand()*.65)
      colors.push(color.r*power,color.g*power,color.b*power)
      sizes.push(dust ? 40+rand()*115 : 1.2+5*rand()**7)
    }
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geometry.setAttribute('tint',new T.Float32BufferAttribute(colors,3))
    geometry.setAttribute('size',new T.Float32BufferAttribute(sizes,1))
    const material = new T.ShaderMaterial({
      transparent:true, depthWrite:false, blending:T.AdditiveBlending,
      uniforms:{scale:{value:1}},
      vertexShader:`
        attribute vec3 tint;
        attribute float size;
        uniform float scale;
        varying vec3 light;
        void main(){
          light=tint;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          gl_PointSize=max(1.,size*scale);
        }`,
      fragmentShader:`
        varying vec3 light;
        void main(){
          vec2 p=gl_PointCoord-.5;
          gl_FragColor=vec4(light,exp(-18.*dot(p,p)));
        }`
    })
    const points = new T.Points(geometry,material)
    ;(sky ? scene : disk).add(points)
    return points
  }
  const sky = cloud(4300,'sky')
  const dust = cloud(3600,'dust')
  const stars = cloud(42000,'stars')

  let width=0,height=0
  return {
    draw(w:number,h:number,v:{tx:number,ty:number,k:number},angle:number){
      if(width!==w || height!==h){
        width=w
        height=h
        renderer.setSize(w,h,false)
        Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
        camera.updateProjectionMatrix()
        sky.scale.set(w/1500,h/1050,1)
      }
      disk.position.set(v.tx-w/2,h/2-v.ty,0)
      disk.scale.setScalar(v.k)
      disk.rotation.z=-angle
      const ratio=renderer.getPixelRatio()
      dust.material.uniforms.scale.value=ratio*v.k
      stars.material.uniforms.scale.value=ratio*Math.sqrt(v.k)
      sky.material.uniforms.scale.value=ratio
      renderer.render(scene,camera)
    },
    dispose(){
      scene.traverse(obj=>{
        if(obj instanceof T.Points){
          obj.geometry.dispose()
          obj.material.dispose()
        }
      })
      renderer.dispose()
    }
  }
}
