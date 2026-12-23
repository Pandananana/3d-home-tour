import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const pi=Math.PI
let seed=435
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const pick=a=>a[Math.floor(rand()*a.length)]
const cube=new T.BoxGeometry(), round=new RoundedBoxGeometry(1,1,1,2,.135),
  ball=new T.SphereGeometry(1,14,10), leaf=new T.DodecahedronGeometry(1,0),
  cylinder=new T.CylinderGeometry(1,1,1,20), pot=new T.CylinderGeometry(1,.72,1,18)
const surface=new T.MeshStandardMaterial({roughness:.89})
let root, batches, basis
const dummy=new T.Object3D()
function place(geo,c,x,y,z,w,h,d,ry=0,rz=0,rx=0){
  dummy.position.set(x,y,z)
  dummy.scale.set(w,h,d)
  dummy.rotation.set(rx,ry,rz,'YXZ')
  dummy.updateMatrix()
  const m=dummy.matrix.clone().premultiply(basis)
  if(!batches.has(geo))batches.set(geo,[])
  batches.get(geo).push([m,c])
}
function local(x,y,z,ry,build){
  const prev=basis
  basis=prev.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z))
  build()
  basis=prev
}
function batch(fn){
  root=new T.Group()
  batches=new Map()
  basis=new T.Matrix4()
  fn()
  for(const [geo,list] of batches){
    const mesh=new T.InstancedMesh(geo,surface,list.length)
    list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))})
    mesh.castShadow=mesh.receiveShadow=true
    root.add(mesh)
  }
  return root
}
const box=(...a)=>place(cube,...a), soft=(...a)=>place(round,...a)
const oval=(c,x,y,z,w,h=w,d=w)=>place(ball,c,x,y,z,w,h,d)
const cyl=(c,x,y,z,r,h,r2=r)=>place(cylinder,c,x,y,z,r,h,r2)
function beam(c,a,b,r){
  let u=new T.Vector3(...a),v=new T.Vector3(...b),p=u.clone().lerp(v,.5)
  const diff=v.sub(u)
  place(cube,c,p.x,p.y,p.z,r,diff.length(),r,0,-Math.atan2(diff.x,Math.hypot(diff.y,diff.z)),Math.atan2(diff.z,diff.y))
}
function texture(size,draw){
  let canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  draw(canvas.getContext('2d'),size)
  const map=new T.CanvasTexture(canvas)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
function grain(color,straw=false){
  return texture(512,(ctx,s)=>{
    ctx.fillStyle=color;ctx.fillRect(0,0,s,s)
    for(let i=0;i<48000;i++){
      ctx.fillStyle=rand()<.5?'rgba(255,244,201,.20)':'rgba(25,21,13,.30)'
      let x=rand()*s,y=rand()*s
      ctx.fillRect(x,y,rand()*2+.6,straw?rand()*26:rand()*3)
    }
  })
}
function mesh(geo,mat,x=0,y=0,z=0,shadow=true){
  let m=new T.Mesh(geo,mat)
  m.position.set(x,y,z)
  m.castShadow=shadow;m.receiveShadow=true
  root.add(m)
  return m
}
const fade=texture(128,(ctx,s)=>{
  let g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fff');g.addColorStop(.5,'#ffffff80');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,s,s)
})
function shade(x,z,w,d,alpha=.32,y=.012){
  let m=mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:fade,color:0x362716,transparent:true,opacity:alpha,depthWrite:false}),x,y,z,false)
  m.rotation.x=-pi/2
  m.applyMatrix4(basis)
}
function floor(x,z,w,d,map,y=0){
  map.repeat.set(w/2.6,d/2.6)
  const m=mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map,roughness:1}),x,y,z,false)
  m.rotation.x=-pi/2
}
function boards(red=false){
  return texture(512,(c,s)=>{
    c.fillStyle=red?'#653c27':'#b99a79'
    c.fillRect(0,0,s,s)
    for(let j=0;j<16;j++){
      let offset=rand()*320
      for(let x of [offset-512,offset]){
        c.fillStyle=red?pick(['#a86542','#c28862','#b57450']):pick(['#e6cbaa','#e4c8a7','#edd5b8','#e8cdaf'])
        c.fillRect(x,j*32,510,30.7)
        for(let i=0;i<150;i++){
          c.fillStyle=pick(['#6141240f','#fffae719'])
          c.fillRect(x+rand()*490,j*32+rand()*30,rand()*132,rand()*1.2)
        }
      }
    }
  })
}
function tiles(pale=false){
  return texture(512,(c,s)=>{
    c.fillStyle=pale?'#9b8567':'#ac9077'
    c.fillRect(0,0,s,s)
    c.rotate(pi/4)
    let a=s*Math.SQRT2/12
    for(let i=0;i<13;i++)for(let j=-6;j<6;j++){
      c.fillStyle=pale?pick(['#e5c189','#eac891','#edce98']):pick(['#c37851','#ca7449','#d49063','#e8ad62','#dc964d'])
      c.fillRect(i*a,j*a,a-2,a-2)
    }
  })
}

export {rand,pick,leaf,cylinder,pot,place,local,batch,box,soft,oval,cyl,beam,texture,grain,mesh,shade,floor,boards,tiles}
