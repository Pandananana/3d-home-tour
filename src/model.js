import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Metres, with X along the ridge and positive Z towards the courtyard.
// Each storey has a local floor datum of zero for independent viewing.
export const length=19.25, width=8.2, eaves=2.5
const white=0xfff9ec, cream=0xeee5d3, ink=0x343335, brass=0xb69058, wood=0xae7950,
  plaster=0xf2d08a, tan=0xd3ae81, dark=0x534236, sage=0x738071
// The PDF is rotated 180° into the courtyard view. All openings below
// are measured in metres from the footprint centre on the 80 px/m drawing.
const front=[-8.30,-6.76,-3.08,-1.54,1.88,3.43,6.99,8.41]
const rear=[-8.32,-6.74,-3.18,-1.66,.12,1.57,3.34,6.62,8.28]
const dormers=[-5.08,.17,5.12]
const entry=.14,gardenDoor=4.91
const sideDoors=[-2.72,2.73],gableWindows=[-2.35,1.93]
const upperWindows=[-.82,1.18]
// Keep the landscape, thatch and house together in the original exterior
// frame. Only the exterior group is scaled. Cutaways use plan metres directly.
const sx=length/20,sz=width/8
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
function pane(x,y,w,h,n=2,rows=3,lit=false){
  box(0x695240,x,y,.015,w+.085,h+.085,.05)
  box(white,x,y,.055,w,h,.07)
  let a=w/n,b=h/rows
  for(let i=0;i<n;i++){
    const u=x-w/2+a*(i+.5)
    for(let j=0;j<rows;j++){
      let v=y-h/2+b*(j+.5)
      box(lit?[0xd98d46,0xffbe6c,0xffda95][Math.min(j,2)]:[0x34434a,0x516064,0x748789,0x82989a,0x97a6a6][j],u,v,.093,a-.076,b-.04,.024)
    }
    for(let s of [-1,1])box(white,u+s*(a/2-.02),y,.11,.042,h,.065)
    for(let j=1;j<rows;j++) box(white,u,y-h/2+b*j,.118,a,.025,.03)
  }
  box(white,x,y+h/2,.11,w+.04,.055,.08)
  box(0xffe7b2,x,y-h/2-.04,.09,w+.12,.085,.23)
}
function door(){
  box(dark,0,1.08,.02,1.48,2.16,.07)
  for(let s of [-1,1]){
    box(white,s*.353,1.08,.082,.69,2.09,.07)
    for(let y of [.37,.98,1.65]){
      box(0xd5cdbd,s*.35,y,.123,.49,.52,.02)
      box(white,s*.35,y,.14,.43,.46,.032)
    }
    cyl(ink,s*.92,1.85,.16,.093,.21)
    cyl(0xffd091,s*.92,1.83,.16,.099,.106)
    cyl(ink,s*.92,1.994,.16,.132,.08)
    box(ink,s*.92,1.84,.07,.07,.36,.1)
  }
  oval(brass,.08,1,.2,.052)
  for(let i=0;i<38;i++){
    let t=i*pi/19
    oval(pick([0x35583a,0x284934,0x587343]),.52+.226*Math.cos(t),1.52+.226*Math.sin(t),.2,.072)
  }
  box(0xaaa395,0,.06,.3,1.85,.12,.7)
}
function thatch(){
  // Both roof slopes curve out over matching rows of eyebrow dormers.
  const map=grain('#6c5844',true)
  map.repeat.set(8,2.6)
  const mat=new T.MeshStandardMaterial({map,roughness:1,side:T.DoubleSide,vertexColors:true})
  for(let side of [-1,1]){
    const nx=360,ny=116,geo=new T.PlaneGeometry(1,1,nx,ny)
    let p=geo.attributes.position
    let shade=new T.BufferAttribute(new Float32Array(p.count*3),3)
    geo.setAttribute('color',shade)
    for(let i=0;i<p.count;i++){
      let v=Math.floor(i/(nx+1))/ny
      let x=(i%(nx+1)/nx-.5)*(20.86-2.5*Math.pow(Math.max(0,(v-.7)/.3),1.06))
      let y=2.48+v*4.12
      let light=.94-.22*Math.exp(-v*21)+.10*Math.sin(x*3.05+v*2)+.09*Math.cos(x*1.42+v*5)
      let z=4.44*(1-v)+.09*Math.sin(pi*v)+.019*Math.sin(x*3+v*4)
      for(const center of dormers){
        const cx=center/sx
        let dist=Math.abs(x-cx)
        let brow=Math.exp(-Math.pow(dist/1.38,4))
        let start=T.MathUtils.smoothstep(y,3.13,3.58)
        let fall=1-T.MathUtils.smoothstep(y,4.54,6.05)
        let lip=1-T.MathUtils.smoothstep(y,3.32,3.49)+T.MathUtils.smoothstep(y,4.35,4.54)
        z+=brow*start*fall*(3.07+.764*lip-z)
        light*=1-brow*.68*Math.exp(-(((y-4.42)/.16)**2))
        light*=1-.57*Math.exp(-(((dist-1.06)/.28)**2)-(((y-4.01)/.67)**2))
        light*=1-.34*brow*Math.exp(-(((y-3.3)/.21)**2))
        y+=brow*.24*Math.exp(-(((y-4.6)/.47)**2))
      }
      shade.setXYZ(i,light,light,light)
      p.setXYZ(i,x,y+.012*Math.cos(x*6+v*6),side*z)
      geo.attributes.uv.setXY(i,x/20,v)
    }
    geo.computeVertexNormals()
    mesh(geo,mat)
    box(0x544436,0,2.415,side*4.235,20.86,.17,.41)
    box(white,0,2.31,side*4.046,20.1,.13,.14)
    for(let s of [-1,1]){
      local(10*s,0,0,pi/2*s,()=>{
        box(white,side*2.83,3.68,.08,4.2,.12,.16,0,-side*.748)
        box(white,side*3.66,2.42,.09,.86,.18,.24)
        box(0x544436,side*2.92,3.78,.21,4.15,.235,.46,0,-side*.748)
      })
    }
  }
  for(let s of [-1,1]){
    const tri=new T.Shape()
    tri.moveTo(-4,2.47);tri.lineTo(-1.13,5.25);tri.lineTo(1.13,5.25);tri.lineTo(4,2.47)
    const m=mesh(new T.ExtrudeGeometry(tri,{depth:.12,bevelEnabled:false}),new T.MeshStandardMaterial({color:plaster}),10*s,0,0)
    m.rotation.y=-pi/2*s
    const cap=new T.BufferGeometry()
    cap.setAttribute('position',new T.Float32BufferAttribute([s*10.48,5.31,1.5,s*9.23,6.64,0,s*10.48,5.31,-1.5],3))
    cap.setAttribute('uv',new T.Float32BufferAttribute([0,0,.065,.37,.13,0],2))
    cap.computeVertexNormals();mesh(cap,new T.MeshStandardMaterial({map,side:T.DoubleSide}))
    box(0x503f31,s*10.22,5.235,0,.53,.228,3.01)
    local(10*s,0,0,pi/2*s,()=>{
      for(const z of upperWindows)pane(-s*z/sz,4.12,1.2,.841,3,2)
    })
  }
  for(const side of [-1,1])for(const x of dormers)local(x/sx,0,side*3.32,side===1?0:pi,()=>{
    box(0xa27c4b,0,3.97,-.49,1.78,1.23,1.12)
    pane(0,3.977,1.64,1.025,3,3,x>1)
    for(let j=-12;j<=12;j++){
      const a=j/12
      box(0x4b392c,a*1.11,4.649-.124*a*a,.187-.235*a*a,.11,.145,.37,.39*a,-.217*a)
    }
    box(0x8d7960,0,3.387,.054,2.04,.095,.4)
  })
  soft(0x554538,0,6.56,0,18.64,.31,.36)
  for(let x=-9;x<=9;x+=.39){
    for(let side of [-1,1])box(0x41362c,x,6.595,0,.064,.68,.067,0,0,side*.93)
  }
  for(const x of [-4.655/sx,4.595/sx]){
    box(white,x,6.61,0,.65,1.74,.63)
    for(let i=0;i<3;i++)box(white,x,7.29+i*.105,0,.74+i*.083,.1,.72+i*.083)
    box(0x645b50,x,7.556,0,.54,.02,.54)
  }
}
const greens=[0x536638,0x74854d,0x405634,0x738453,0x9d9c57,0x395436]
function bush(x,y,z,r,palette=greens,n=18){
  for(let i=0;i<n;i++){
    const a=rand()*pi*2,b=rand()*2-1,q=Math.sqrt(1-b*b)
    let u=x+.67*r*q*Math.cos(a),v=y+.57*r*b,w=z+.67*r*q*Math.sin(a)
    let s=r*(.33+rand()*.33)
    place(leaf,pick(palette),u,v,w,s,s*.97,s,rand()*4,rand()*3)
  }
}
function tree(x,z,h){
  shade(x,z,h*.85,h*.78,.39,.03)
  const pal=pick([[0x586731,0x8b9638,0xa2a94c,0x747f35],[0x546a39,0x849552,0x688245,0x506537]])
  cyl(dark,x,.29*h,z,h*.017,.58*h)
  for(let i=0;i<10;i++){
    let a=i*2.4,d=h*(.07+rand()*.136),u=x+Math.cos(a)*d,v=z+Math.sin(a)*d,y=h*(.54+i*.036)
    beam(dark,[x,h*.32,z],[u,y,v],.013*h)
    bush(u,y,v,h*(.12+rand()*.087),pal,28)
  }
}
function planter(x,z,r=.23){
  place(pot,pick([0x688884,0x647376,0xae6346,0x898169]),x,r,z,r,r*2,r)
  cyl(dark,x,r*2,z,r*.89,.03)
  bush(x,r*2.87,z,r*1.03)
  shade(x,z,r*4,r*4)
}
// The display base follows the lawn down at the open end of the house.
function lawn(){
  const grass=grain('#90a961')
  grass.repeat.set(8,5)
  const surface=new T.PlaneGeometry(28,17.5,112,70).rotateX(-pi/2).translate(0,0,-1.75)
  const p=surface.attributes.position
  const fall=(x,z)=>-.61*T.MathUtils.smoothstep(-x,11.4,14.48)
    -.29*T.MathUtils.smoothstep(-z,5.45,11)*(1-T.MathUtils.smoothstep(x,-7,.5))
  for(let i=0;i<p.count;i++)p.setY(i,fall(p.getX(i),p.getZ(i)))
  surface.computeVertexNormals()
  mesh(surface,new T.MeshStandardMaterial({map:grass}),0,0,0,false)
  const soil=new T.BoxGeometry(28,1.1,17.5,112,1,70).translate(0,-.55,-1.75)
  const edge=soil.attributes.position
  for(let i=0;i<edge.count;i++){
    if(edge.getY(i)>-.1)edge.setY(i,fall(edge.getX(i),edge.getZ(i))-.001)
  }
  soil.computeVertexNormals()
  mesh(soil,new T.MeshStandardMaterial({color:0xcfbda5}))
}
function cobbles(entrance=false){
  return texture(512,(ctx,size)=>{
    ctx.fillStyle=entrance?'#ccc6b6':'#766f64'
    ctx.fillRect(0,0,size,size)
    const columns=entrance?11:24,rows=entrance?20:24
    const w=size/columns,h=size/rows
    const colors=entrance?['#918e82','#979485','#88877b','#969285']:
      ['#a29c8f','#b1aa9f','#b9b3a6','#9d988d','#aaa59b']
    for(let i=0;i<rows;i++)for(let j=-1;j<columns;j++){
      ctx.fillStyle=pick(colors)
      ctx.beginPath()
      ctx.roundRect((j+i%2*.5)*w,i*h,w-1,h-1,entrance?1:2+rand()*3)
      ctx.fill()
    }
  })
}
function perimeterPath(){
  // One continuous texture across both turns, open at the paved entrance gable.
  function strip(inner,outer,end,map,y){
    const shape=new T.Shape()
    shape.moveTo(end,4+outer)
    shape.lineTo(-10-outer,4+outer)
    shape.lineTo(-10-outer,-4-outer)
    shape.lineTo(end,-4-outer)
    shape.lineTo(end,-4-inner)
    shape.lineTo(-10-inner,-4-inner)
    shape.lineTo(-10-inner,4+inner)
    shape.lineTo(end,4+inner)
    shape.closePath()
    map.repeat.setScalar(1/2.6)
    const geo=new T.ShapeGeometry(shape).rotateX(-pi/2)
    mesh(geo,new T.MeshStandardMaterial({map}),0,y,0,false)
  }
  strip(.45,1.4,12,cobbles(),.024)
  strip(0,.45,10,grain('#766f65'),.009)
  const colors=[0x938880,0xb4a99a,0x757676,0xc3bfb2,0xa09890]
  function stone(x,z){
    place(leaf,pick(colors),x,.026,z,.068,.033+rand()*.019,.058,rand())
  }
  for(let row=0;row<4;row++){
    const offset=.065+row*.11
    for(let side of [-1,1])for(let i=0;i<162;i++){
      const x=-10.45+(i+.5)*20.45/162
      if(side>0?Math.abs(x-entry/sx)<.94:Math.abs(x-gardenDoor/sx)<.6)continue
      stone(x,side*(4+offset+rand()*.018))
    }
    for(let i=0;i<64;i++)stone(-10-offset-rand()*.018,-3.94+i*.125)
  }
}
function gardenTerrace(){
  box(0x817c70,gardenDoor/sx,.078,-4.25,1.13,.15,.49)
  box(0xb9b6aa,gardenDoor/sx,.164,-4.25,1.17,.035,.5)
  box(0xd4cfc1,5.1,.012,-7,6.4,.046,3.2)
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    for(let a of [-1,1])for(let b of [-1,1]){
      box(pick([0x949592,0x9c9e9b,0xa5a5a0,0x999a99]),2.3+i*.8+a*.18,.035,-5.8-j*.8+b*.18,.352,.013,.352)
    }
  }
  const silver=[0x798773,0xa1ab88,0x96a68c,0x627660]
  const russet=[0x824f42,0x87564a,0x613e36,0x9a6f57]
  function bed(x,z,w,d,colors){
    box(0x63533e,x,.009,z,w,.018,d)
    const along=w>d
    for(let i=.16;i<Math.max(w,d);i+=.29){
      const u=along?x-w/2+i:x,v=along?z:z+d/2-i
      const dx=along?0:Math.sign(5.1-x),dz=along?1:0
      bush(u+dx*.45,.14,v+dz*.45,.19+rand()*.07,silver,10)
      bush(u-dx*.12,.22,v-dz*.12,.3+rand()*.17,colors,15)
      if(!along)for(let k=0;k<7;k++){
        const a=u+rand()*.57-.285,b=.48+rand()*.38,c=v+rand()*.21-.1
        const tip=a+rand()*.21-.105
        beam(pick(colors),[a,.1,c],[tip,b,c],.015)
        place(leaf,pick(colors),tip,b,c,.042,.066,.048)
      }
      if(along)for(let k=0;k<4;k++){
        const a=u+rand()*.32,b=.63+rand()*.29,c=v+rand()*.4-.3
        cyl(0x536638,a,b/2,c,.008,b)
        place(leaf,0xfff4d6,a,b,c,.047,.039,.047)
      }
    }
  }
  bed(1.24,-7,1.32,3.2,russet)
  bed(8.96,-7,1.32,3.2,russet)
  bed(5.1,-9.24,9.04,1.28,greens)
  planter(11.63,-4.93,.15)
  cyl(ink,8.68,.79,-8.41,.027,1.58)
  cyl(ink,8.68,1.26,-8.41,.21,.041)
  place(new T.ConeGeometry(.28,.2,8),ink,8.68,1.65,-8.41,1,1,1)
}
function exterior(){
  lawn()
  floor(.47,6.2,21.14,1.6,grain('#c9b79e'),.008)
  floor(12,.325,4,9.55,cobbles(true),.008)
  perimeterPath()
  gardenTerrace()
  for(let i=0;i<21;i++)box(pick([0x91634d,0x805843,0x97654c]),12.5,.087,-3.25+i*.153,2.46,.16,.145)
  for(let i=0;i<4;i++)box(0xafa593,entry/sx,.02,5.6+i*.4,1.84,.038,.388)
  {
    const x=11 // Gate and potted tree to the right of the entrance
    for(let i=0;i<14;i++)box(white,x-.93+i*.146,.72,4,.142,1.44,.085)
    for(let u of [-1,1]){
      box(white,x+u, .89,4,.13,1.78,.14)
      box(white,x+u,1.79,4,.16,.06,.16)
    }
    box(white,x,1.7,4,2,.09,.1)
    for(let i=0;i<15;i++)box(white,x-.91+i*.13,1.55,4,.04,.27,.05,0,.56)
    tree(x-.22,4.52,2.46)
    place(pot,0x668985,x-.22,.254,4.52,.32,.49,.32)
  }
  for(let [x,z,n] of [[7.55,5.48,8],[11.87,5.39,6]]){
    for(let i=0;i<n;i++){
      let u=x+i*.28,w=z+rand()*.38
      bush(u,.19,w,.2+rand()*.26,greens,10)
      shade(u,w,1,1,.28,.023)
      for(let k=0;k<5;k++)place(leaf,pick([0xffefc6,0xcbadac,0xfff7d6]),u+rand()*.27,.45+rand()*.2,w+rand()*.2,.07,.067,.068)
    }
  }
  for(let x of [-9.86,-6.32,-1.06,1.12,9.62])planter(x,4.43)
  for(let z of [-1.45,-1.01,1.2,1.7])planter(10.49,z)
  cyl(0x958070,10.54,.44,0,.34,.88)
  for(let h of [.13,.68,.86])cyl(dark,10.54,h,0,.351,.04)
  planter(12.72,.37,.31)
  box(plaster,0,eaves/2,0,20,eaves,8)
  box(ink,0,.111,0,20.045,.224,8.045)
  local(0,0,4,0,()=>{
    for(let x of front)pane(x/sx,1.395,.9/sx,1.26)
    local(entry/sx,0,0,0,door)
  })
  local(0,0,-4,pi,()=>{
    for(let x of rear)pane(-x/sx,1.395,.9/sx,1.26)
    pane(-gardenDoor/sx,1.08,.95,2.12,2,5)
  })
  for(let s of [-1,1])local(10*s,0,0,s*pi/2,()=>{
    if(s===1){
      pane(.06/sz,1.41,1.4/sz,.95,3)
      box(white,0,2.14,.05,2.47,.14,.1)
      for(const z of sideDoors)pane(-z/sz,1.07,.9/sz,2.1,2,5)
    }else for(const z of gableWindows)pane(z/sz,1.395,.9/sz,1.26)
  })
  thatch()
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
// Wall axes follow the centres of the drawn strokes. A positive reveal
// offsets the glass towards the outside of a deep masonry opening.
function wall(a,b,z,open=[],windows=[],c=cream,h=1.12,depth=.105,reveal=0){
  let start=a
  function solid(l,r){
    if(r<=l)return
    let x=(l+r)/2,w=r-l
    box(c,x,h/2,z,w,h,depth)
    box(0xfffaee,x,h+.012,z,w,.032,depth+.007)
    box(white,x,.067,z,w,.134,depth+.022)
    shade(x,z,w*1.14,depth+.53,.21)
  }
  const gaps=[...open.map(([x,w])=>[x,w,false]),...windows.map(v=>[...(Array.isArray(v)?v:[v,.89]),true])].sort((a,b)=>a[0]-b[0])
  for(let [x,w,glass] of gaps){
    solid(start,x-w/2)
    start=x+w/2
    if(glass){
      box(c,x,.22,z,w,.44,depth)
      if(h>1.2)box(c,x,(1.15+h)/2,z,w,h-1.15,depth)
      box(white,x,.458,z,w,.045,depth+.06)
      box(0x92acb0,x,.784,z+reveal,w,.68,.048)
      for(let u of [x-w/2,x,x+w/2])box(white,u,.78,z+reveal,.05,.71,.098)
      for(let y of [.48,.795,1.135])box(white,x,y,z+reveal,w,.045,.107)
    }else{
      for(let u of [-.5,.5])box(white,x+u*w,h*.5,z,.045,h,depth+.026)
      box(tan,x,.016,z,w,.028,depth+.016)
    }
  }
  solid(start,b)
}
function cross(x,a,b,...args){local(x,0,0,-pi/2,()=>wall(a,b,0,...args))}
function diagonal(x1,z1,x2,z2,opening=0){
  const dx=x2-x1,dz=z2-z1,d=Math.hypot(dx,dz)
  local(x1,0,z1,-Math.atan2(dz,dx),()=>wall(0,d,0,opening?[[d/2,opening]]:[]))
}
function rails(a,b,z){
  box(white,(a+b)/2,.93,z,b-a,.085,.1)
  box(white,(a+b)/2,.058,z,b-a,.09,.08)
  for(let x=a;x<=b;x+=.131)box(white,x,.48,z,.036,.9,.036)
}
// Both floors share the 3.40 × 0.95 m flight and 3.40 × 2.00 m void.
const west=-4.16,east=-.76,back=-2.08,split=back+2,landing=split+.95,rise=2.67
function stairs(){
  const run=(east-west)/14
  for(let i=0;i<14;i++){
    const x=east-(i+.5)*run,h=(i+1)*rise/14
    box(white,x,h/2,(split+landing)/2,run,h,landing-split)
    box(0x87543d,x,h,(split+landing)/2,run+.01,.043,landing-split)
    box(0xb8845c,x+run/2-.014,h+.024,(split+landing)/2,.028,.006,landing-split)
    box(white,x,h+.34,split,.04,.68,.04)
  }
  beam(white,[east,.77,split],[west,rise+.77,split],.079)
}
function plant(x,z,s=1,y=0){
  place(pot,0xdfc9a3,x,y+.145*s,z,.166*s,.29*s,.166*s)
  for(let i=0;i<16;i++){
    let a=i*2.4,t=rand()*.14*s
    place(leaf,pick(greens),x+t*Math.cos(a),y+(.4+rand()*.21)*s,z+t*Math.sin(a),.085*s,.19*s,.064*s,-a,rand()*1.6)
  }
  if(!y)shade(x,z,.89*s,.84*s)
}
function rug(x,z,w,d,c,edge=0xede1cb){
  box(c,x,.017,z,w,.024,d)
  box(edge,x,.031,z,w-.14,.009,d-.14)
  box(c,x,.037,z,w-.193,.006,d-.193)
  for(let s of [-1,1])for(let t=-d/2+.05;t<d/2;t+=.063)box(edge,x+s*w/2,.018,z+t,.12,.012,.024)
}
function sofa(x,z,angle,n,c,accent=0xe9d8b8){
  local(x,0,z,angle,()=>{
    let w=n*.74
    shade(0,0,w*1.6+.55,1.87,.45,.049)
    soft(c,0,.235,0,w,.35,.86)
    for(let i=0;i<n;i++){
      let u=(i+.5)*.74-w/2
      soft(c,u,.46,.075,.73,.179,.774)
      soft(c,u,.709,-.328,.736,.59,.24,0,0,-.12)
    }
    for(let s of [-1,1]){
      soft(c,s*(w/2+.084),.461,0,.174,.48,.899)
      if(s===1||n>1)soft(accent,s*(w/2-.238),.72,-.072,.387,.387,.159,s*.26,.23,-.31)
    }
  })
}
function bed(x,z,angle,w,c){
  local(x,0,z,angle,()=>{
    shade(0,0,w*1.67,3.27,.46,.051)
    soft(0x998574,0,.21,0,w,.38,2.06)
    soft(white,0,.49,0,w,.251,2.03)
    soft(0xbba997,0,.59,-1.01,w+.085,1.038,.14)
    for(let s of w>1.3?[-1,1]:[0])soft(white,s*w*.25,.71,-.691,.719,.178,.43,.048*s)
    soft(0xe8dfce,0,.647,.314,w+.066,.221,1.48)
    soft(c,0,.749,.654,w+.085,.12,.616)
    soft(c,0,.79,.409,w+.092,.052,.137)
    if(w>1.3)for(let s of [-1,1]){
      let u=s*(w/2+.319)
      box(wood,u,.248,-.77,.455,.467,.442)
      cyl(brass,u,.68,-.77,.054,.397)
      cyl(white,u,.886,-.77,.167,.205)
    }
  })
}
function cabinet(x,z,w,d,h,c=cream,top=tan,n=3){
  shade(x,z,w*1.54,d*2,.31)
  box(c,x,h/2,z,w,h,d)
  box(top,x,h,z,w+.035,.061,d+.042)
  for(let i=0;i<n;i++){
    const u=x+(i+.5)*w/n-w/2
    for(let s of [-1,1]){
      box(c,u,h/2,z+s*d/2,w/n-.02,h-.08,.042)
      oval(brass,u,h*.79,z+s*(d/2+.024),.035)
    }
  }
}
function basin(x,z){
  soft(white,x,.902,z,.61,.11,.393)
  soft(0xc9c9c1,x,.959,z,.5,.021,.304)
  cyl(0x787972,x,1.038,z-.205,.023,.27)
  box(0x787972,x,1.173,z-.142,.04,.043,.186)
}
function wc(x,z,angle){
  local(x,0,z,angle,()=>{
    soft(white,0,.414,-.21,.46,.773,.197)
    oval(white,0,.271,.03,.212,.22,.29)
    cyl(white,0,.466,.05,.217,.058,.285)
    cyl(0xbebeb8,0,.496,.05,.149,.016,.207)
    shade(0,0,.86,1.15)
  })
}
function shower(x,z){
  box(white,x,.053,z,.95,.102,.95)
  box(0xbbc9c5,x,.111,z,.87,.013,.87)
  for(let s of [-.45,.45])for(let t of [-.45,.45])cyl(ink,x+s,.71,z+t,.017,1.42)
  for(let u of [-.45,.45]){
    box(ink,x+u,1.412,z,.033,.036,.93)
    box(ink,x,1.412,z+u,.93,.036,.033)
  }
  cyl(ink,x,1.205,z,.148,.036)
  box(ink,x,1.23,z-.23,.039,.038,.463)
}
function dining(){local(-1.19,0,.04,0,diningSet)}
function diningSet(){
  rug(.54,-2.05,3.43,1.972,0x855053,0xce9b7b)
  for(let x of [-.61,.55,1.71])for(let s of [-1,1]){
    let z=-2.05+s*.696
    soft(white,x,.489,z,.478,.115,.47)
    soft(white,x,.702,z+.196*s,.468,.44,.093)
    for(let t of [-1,1])box(wood,x+.186*t,.27,z,.042,.47,.342)
  }
  for(let x of [-.61,.55,1.71])for(let s of [-1,1]){
    cyl(0xdfd6c4,x,.892,-2.05+s*.278,.153,.025)
    cyl(white,x,.91,-2.05+s*.278,.118,.012)
  }
  for(let s of [-1,1])box(wood,.54+1.11*s,.41,-2.05,.121,.78,.77)
  soft(white,.54,.819,-2.05,2.97,.11,.891)
  box(0xc14939,.54,.881,-2.05,2.86,.018,.27)
  plant(.54,-2.05,.62,.895)
  for(let s of [-1,1])cyl(white,.54+.524*s,1.004,-2.05,.055,.248)
}
function kitchen(){
  cabinet(9.0,-.38,.6,2.23,.866,0xb0a697,ink)
  cabinet(7.96,1.205,2.63,.59,.866,0xb0a697,ink,5)
  box(ink,9,.45,-1.86,.60,.9,.74)
  for(let x of [8.86,9.14])for(let z of [-2.01,-1.7]){
    cyl(0x8c8b85,x,.91,z,.12,.025)
    cyl(ink,x,.923,z,.078,.02)
  }
  local(9,0,-.06,-pi/2,()=>basin(0,0))
  cabinet(6.94,-1.16,1.04,1.83,.91,0xc8bfac,0xd4a269)
  plant(6.93,-.67,.68,.944)
  cyl(0x8c552e,6.98,.989,-1.6,.206,.087)
  for(let j=0;j<6;j++)oval(j%2?0x809041:0xbc4738,6.98+.112*Math.cos(j*1.047),1.052,-1.6+.112*Math.sin(j*1.047),.065)
  for(let z of [-1.75,-1.16,-.576]){
    cyl(ink,6.17,.37,z,.049,.72)
    cyl(0x443733,6.17,.699,z,.216,.089)
    cyl(ink,6.17,.049,z,.19,.041)
  }
  cabinet(7.41,-3.49,3.44,.515,.44,cream,wood)
  for(let x of [6.61,8.24])soft(0x70645e,x,.538,-3.49,1.38,.103,.528)
  sofa(3.49,-3.04,.63,1,0xbf9873)
  plant(4.14,-3.51,.8)
  cabinet(3.48,-.44,1.31,.44,1.22,cream,white)
  local(4.72,0,.99,pi/2,()=>cabinet(0,0,1.02,.51,1.27,cream,white,2))
}
function passage(){
  // The laundry and pantry have separate angled doors meeting at a point.
  wall(4.34,5.35,1.58)
  diagonal(5.35,1.58,6.09,2.38,.9)
  diagonal(6.09,2.38,6.67,1.58,.89)
  cross(6.09,2.38,3.8)
  wall(6.67,9.33,1.58)
  cabinet(5.21,3.57,1.55,.38,1.13,cream,white)
  for(let level of [.54,1.063]){
    box(white,4.6,level,2.55,.35,.04,1.36)
    for(let j=0;j<6;j++){
      cyl([0x85513f,0x746444,0xd6a747,0x9e6c43,0x7b805e,0x976344][j],4.6,level+.12,2.02+j*.195,.068,.206)
      cyl(ink,4.6,level+.225,2.02+j*.195,.071,.023)
    }
  }
  cabinet(7.75,3.5,3.04,.51,.875,cream,white,6)
  for(let x of [7.84,8.53]){
    box(white,x,.456,1.98,.65,.905,.64)
    place(cylinder,ink,x,.462,2.309,.222,.05,.222,0,0,pi/2)
  }
  plant(8.94,3.5,.683,.914)
}
function endRooms(){
  cross(-5.805,-3.53,-1.08)
  diagonal(-5.805,-1.08,-6.61,-.14,.89)
  wall(-9.05,-6.61,-.14)
  diagonal(-6.61,-.14,-5.805,.60,.89)
  cross(-5.805,.60,3.51)
  diagonal(-5.805,.60,-5.19,-.14)
  bed(-7.45,-2.39,0,1.64,0xc7a681)
  plant(-6.26,-3.11)
  bed(-6.49,2.33,pi,.96,0x687776)
  cabinet(-8.01,3.14,1.86,.56,.761,dark,tan)
  local(-8.71,0,2.11,pi/2,()=>cabinet(0,0,1.38,.54,.761,dark,tan))
  for(let x of [-8.4,-7.66])box(ink,x,1.09,3.23,.61,.421,.06)
  sofa(-7.76,2.09,0,1,0x515550)
  plant(-7.19,3.1,.74)
  cabinet(-5.45,-1.81,.49,1.03,1.365,white,white)
  sofa(-4.99,-2.84,.62,1,0xb79370)
  cyl(cream,-4.15,.24,-2.33,.32,.455)
  plant(-5.36,-1.04,.69)
  box(ink,-4.65,.58,-.7,.566,1.16,.563)
  cyl(ink,-4.65,1.465,-.7,.079,.612)
  cabinet(-3.32,-.405,1.39,.338,.847,white,white)
  plant(-3.3,-.41,.59,.881)
}
function frontRooms(){
  wall(-5.19,-4.17,-.14)
  cross(-4.17,-.14,.91)
  wall(-4.17,.96,.91,[[.13,1.4]])
  cross(-2.33,.91,3.51,[[2.03,.89]])
  cross(.96,-.14,3.8)
  // The walkthrough shows an opening in the unbroken snug wall on the PDF.
  wall(.96,4.34,-.14,[[1.63,.91]])
  cross(4.34,-.14,3.8)
  cross(2.65,-3.79,-.14,[[-1.90,1.4]])
  shower(-5.21,2.93)
  local(-5.44,0,1.27,pi/2,()=>{
    cabinet(0,0,1.04,.552,.85,ink,white)
    basin(0,0)
  })
  cabinet(-5.42,2.12,.549,.57,1.392,ink,ink)
  wc(-2.84,3.13,pi)
  rug(-4.15,2.21,.695,1.152,0x665951)
  rug(.085,2.99,1.47,.741,0xbca182)
  plant(-1.84,3.07,1.1)
  cabinet(-1.47,1.20,1.44,.394,.493,white,white)
  box(ink,.84,.743,2.451,.123,1.462,.863)
  box(0xb4c1bd,.772,.746,2.451,.03,1.371,.765)
  sofa(3.77,1.89,-pi/2,3,0x596060)
  local(1.25,0,1.95,-pi/2,()=>{
    cabinet(0,0,1.84,.391,.49,white,white)
    box(ink,0,.973,0,1.416,.79,.065)
  })
  cyl(ink,2.659,.241,3.411,.292,.48)
  plant(2.66,3.42,.573,.49)
  sofa(1.974,3.22,pi,1,0xd2b892)
  cabinet(2.87,.16,1.16,.44,.66,cream,wood)
}
function stacks(kitchenZ){
  for(const [x,z] of [[-4.655,-.05],[4.595,kitchenZ]]){
    box(0xc28d69,x,.64,z,.59,1.28,.59)
    box(cream,x,1.29,z,.61,.04,.61)
    box(dark,x,1.314,z,.39,.01,.39)
  }
}
function ground(){
  box(0xc4ad92,0,-.154,0,length,.298,width)
  floor(0,0,length,width,boards())
  floor(5.99,-1.96,6.68,3.64,tiles(),.005)
  floor(6.83,1.83,4.98,3.94,tiles(),.005)
  floor(-2.39,2.20,6.7,2.6,tiles(true),.005)
  const corner=new T.Shape([[-5.80,.60],[-5.19,-.14],[-4.17,-.14],[-4.17,.91],[-5.8,.91]].map(([x,z])=>new T.Vector2(x,-z)))
  const tile=tiles(true)
  tile.repeat.setScalar(1/2.6)
  mesh(new T.ShapeGeometry(corner).rotateX(-pi/2),new T.MeshStandardMaterial({map:tile}),0,.005,0,false)
  // The original masonry is thicker than the walls at the kitchen end.
  wall(-9.625,.96,3.8,[[entry,1.39]],front.slice(0,4),cream,1.12,.60,.17)
  wall(.96,9.625,3.95,[],front.slice(4),cream,1.12,.30,.025)
  wall(-9.625,2.65,-3.81,[],rear.slice(0,6),cream,1.12,.58,-.17)
  wall(2.65,9.625,-3.95,[[gardenDoor,.89]],rear.slice(6),cream,1.12,.30,-.025)
  cross(-9.335,-3.52,3.50,[],gableWindows,cream,1.12,.58,-.17)
  cross(9.475,-3.80,3.80,sideDoors.map(z=>[z,.89]),[[-.06,1.4]],cream,1.12,.30,.025)
  stairs();dining();kitchen();passage();frontRooms();endRooms();stacks(.11)
}
function suite(){
  cross(.90,-3.1,3.1,[[1.41,.89]],[],0xaa6246,1.32)
  wall(.9,5.99,-.10,[[5.39,.89]])
  cross(5.99,-.10,2.29)
  cross(4.17,-2.20,-.10,[[-.96,.89]])
  floor(3.45,1.09,5.09,2.39,boards(true),.008)
  soft(white,2.18,.299,1.71,1.831,.548,.83)
  soft(0xc3d5d3,2.18,.572,1.71,1.647,.038,.67)
  cyl(ink,2.84,.601,1.71,.046,.023)
  shower(1.48,.49)
  wc(3.37,.34,0)
  cabinet(4.03,1.85,1.08,.57,.84,cream,white)
  local(4.03,0,1.85,pi,()=>basin(0,0))
  box(ink,5.89,.857,1.37,.07,1.72,.84)
  box(0xa9b6b4,5.85,.857,1.37,.031,1.62,.79)
  rug(7.69,.66,2.53,2.59,0xdbbd96)
  bed(7.69,1.09,pi,1.834,0x97a5a2)
  plant(8.91,-1.63,1.13)
  box(ink,9.22,1.174,.09,.093,.544,.75)
  cabinet(5.13,-2.68,1.13,.59,.815,white,white)
  cabinet(2.74,-1.85,2.13,.49,.78,white,wood)
  for(let i=0;i<20;i++){
    const color=pick([0xa6bdc7,0xc3b294,0x475357,0xa0674e,0xf6ebd0])
    soft(color,1.44+i*.117,.865,-.38,.107,.913,.36)
    if(i<13)soft(color,1.19,.865,-.54-i*.116,.36,.913,.105)
  }
}
// Mask the lower storey to the opening so it never sticks out beyond
// the stepped outline of the attic when orbiting the upper cutaway.
function addGalleryView(loft,lower){
  const mask=new T.Mesh(new T.PlaneGeometry(east-west,landing-back).rotateX(-pi/2),
    new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,stencilWrite:true,
      stencilRef:1,stencilFunc:T.AlwaysStencilFunc,stencilZPass:T.ReplaceStencilOp}))
  mask.position.set((west+east)/2,-.005,(back+landing)/2)
  loft.add(mask)
  mask.renderOrder=-5
  const below=lower.clone()
  below.position.y=-rise
  for(const child of below.children){
    child.material=child.material.clone()
    child.material.stencilWrite=true
    child.material.stencilRef=1
    child.material.stencilFunc=T.EqualStencilFunc
  }
  loft.add(below)
}
function upper(){
  function deck(a,b,c,d,red=false){
    const x=(a+b)/2,z=(c+d)/2
    box(0xcab198,x,-.112,z,b-a,.214,d-c)
    floor(x,z,b-a,d-c,boards(red))
  }
  const left=-9.35,right=9.39,low=-2.2,high=2.29
  deck(left,west,low,high)
  deck(east,right,low,high)
  deck(west,east,landing,high)
  deck(west,east,low,back)
  rails(west,east,landing+.085)
  local(west,0,0,-pi/2,()=>rails(back,split,0))
  local(east,0,0,-pi/2,()=>rails(back,landing+.085,0))
  // Step the knee walls out into the six bays before placing the windows.
  for(const side of [-1,1]){
    const z=side===1?high:low,face=side*3.10
    let start=left
    for(const x of dormers){
      const a=x-.725,b=x+.725
      wall(start,a,z,[],[],cream,.87)
      cross(a,Math.min(z,face),Math.max(z,face),[],[],cream,.87)
      if(x!==dormers[1])cross(b,Math.min(z,face),Math.max(z,face),[],[],cream,.87)
      wall(a-.05,b+.05,face,[],[[x,1.2]],cream,.87)
      deck(a-.05,b+.05,Math.min(z,face+side*.05),Math.max(z,face+side*.05),side>0&&x===dormers[2])
      start=b
    }
    wall(start,right,z,[],[],cream,.87)
  }
  const windows=upperWindows.map(z=>[z,1.2])
  cross(left,low-.05,high+.05,[],windows,0xb76648)
  cross(right,low-.05,high+.05,[],windows)
  sofa(-7.45,-1.53,0,4,0x585859,0xa95f47)
  sofa(-5.47,-.57,-pi/2,2,0x585859,0xbb6c54)
  rug(-7.27,.04,2.48,1.94,0xb7a898)
  cabinet(-7.22,-.13,1.23,.713,.384,white,white)
  plant(-7.12,-.13,.57,.416)
  oval(0x413936,-8.82,.35,.25,.38,.32,.37)
  box(ink,-8.15,.975,1.7,1.84,1.03,.089,-.265)
  box(dark,-8.15,.38,1.7,.65,.754,.082,-.265)
  rug(-5.61,1.69,1.846,.771,0x608582)
  cabinet(-2.59,1.97,2.857,.41,.657,white,white,6)
  plant(-2.16,1.95,.942,.7)
  cabinet(.15,-2.65,1.13,.5,.85,dark,wood)
  plant(.11,2.55,1.419)
  rug(.07,-.72,.89,1.86,0xb6936b)
  suite();stacks(-.05)
}
export function buildModels(){
  const outside=batch(exterior)
  outside.scale.set(sx,1,sz)
  const lower=batch(ground),loft=batch(upper)
  addGalleryView(loft,lower)
  return [outside,lower,loft]
}
