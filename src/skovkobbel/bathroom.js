import * as T from 'three'
import {box,soft,beam,cyl,oval,mesh,shade,texture,rand} from '../drawing.js'

const porcelain=0xfffdf6, chrome=0x92999a, shadow=0x626564, trim=0x96897d
const tau=Math.PI*2
export function bathFloor(){
  return texture(512,(c,s)=>{
    c.fillStyle='#a39990'
    c.fillRect(0,0,s,s)
    for(let i=0;i<95000;i++){
      c.fillStyle=rand()<.5?'#ffede31f':'#402c2022'
      c.fillRect(rand()*s,rand()*s,1,1)
    }
  })
}

// Sweep a continuous ceramic surface from the outer apron, over the rolled
// edge and down into the empty bowl. Each section is a closed horizontal ring.
function ceramic(rings){
  const count=80, positions=[],indices=[],colors=[]
  for(const [y,outline,tone=porcelain] of rings){
    const color=new T.Color(tone)
    for(let i=0;i<count;i++){
      const [x,z]=outline(tau*i/count)
      const k=positions.length/3, next=k+(i===count-1?1-count:1)
      if(k>=count)indices.push(k-count,k,next,next,next-count,k-count)
      positions.push(x,y,z)
      colors.push(color.r,color.g,color.b)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.32,side:T.DoubleSide}))
}
const ellipse=(x,z,w,d)=>a=>[x+w*Math.cos(a),z+d*Math.sin(a)]
function cornerBath(x,z){
  const radius=1.49
  // Intersect rays from the bowl centre with the two walls and circular front.
  const apron=r=>a=>{
    const c=Math.cos(a),s=Math.sin(a),b=.61*(c+s)
    const t=Math.min(-b+Math.sqrt(b*b+r*r-2*.61**2),c<0?-.61/c:Infinity,s<0?-.61/s:Infinity)
    return [x+.61+c*t,z+.61+s*t]
  }
  // The long axis runs between the two headrests, along the diagonal.
  const inside=(scale,offset)=>a=>{
    const u=.492*scale*Math.cos(a-Math.PI/4),v=.688*scale*Math.sin(a-Math.PI/4)
    return [x+offset+(u-v)*Math.SQRT1_2,z+offset+(u+v)*Math.SQRT1_2]
  }
  ceramic([
    [.01,apron(radius-.03),0xbcb8ac],[.04,apron(radius-.03)],[.048,apron(radius)],
    [.55,apron(radius)],[.56,apron(radius-.009),0xd0cdc4],[.57,apron(radius+.018)],
    [.618,apron(radius+.018)],[.634,apron(radius+.008)],[.638,inside(1.03,.639)],
    [.628,inside(1,.639)],[.592,inside(.975,.639),0xe0e5e4],
    [.383,inside(.88,.657),0xd2dcde],[.339,inside(.79,.687),0xe7edec],
    [.318,inside(.684,.732),0xe1e8e8],[.178,inside(.567,.758),0xc6d2d5],
    [.154,inside(.49,.758),0xdce6e6],[.153,inside(0,.758),0xe0e8e8]
  ])
  shade(x+.73,z+.73,2.24,2.24,.37)
  for(let s of [-1,1]){
    soft(0x414649,x+.446+s*.357,.644,z+.446-s*.357,.32,.087,.106,Math.PI/4-s*.53)
    cyl(chrome,x+.19+s*.067,.666,z+.19-s*.067,.034,.059)
  }
  beam(chrome,[x+.19,.64,z+.19],[x+.19,.755,z+.19],.042)
  beam(chrome,[x+.19,.752,z+.19],[x+.342,.725,z+.342],.044)
  for(let i=-1;i<=1;i++){
    const a=.785+i*.073
    cyl(chrome,x+1.458*Math.cos(a),.65,z+1.458*Math.sin(a),.031,.029)
  }
  for(let i=0;i<12;i++){
    const [u,v]=inside(.915,.65)(tau*i/12)
    oval(chrome,u,.46,v,.022,.022,.022)
  }
  for(let i=0;i<8;i++){
    const [u,v]=inside(.397,.758)(tau*i/8)
    cyl(chrome,u,.159,v,.017,.007)
  }
  cyl(shadow,x+.679,.16,z+.679,.038,.012)
  cyl(chrome,x+.679,.168,z+.679,.03,.006)
}

function washbasin(x,z){
  const rim=scale=>ellipse(x+.237,z,.226*scale,.318*scale)
  const bowl=scale=>ellipse(x+.285,z,.146*scale,.245*scale)
  ceramic([[.695,rim(.55),0xbababa],[.76,rim(.925)],[.825,rim(1)],
    [.85,rim(.98)],[.857,bowl(1.07)],[.845,bowl(1)],[.755,bowl(.751),0xc3c9ca],
    [.727,bowl(.35),0xe0e5e4],[.726,bowl(0)]])
  soft(porcelain,x+.068,.793,z,.14,.115,.536)
  cyl(shadow,x+.259,.736,z,.023,.012)
  cyl(chrome,x+.082,.925,z,.025,.155)
  box(chrome,x+.14,.973,z,.142,.024,.034)
  box(chrome,x+.117,1.004,z,.11,.012,.023)
  beam(chrome,[x+.259,.69,z],[x+.259,.533,z],.033)
  beam(chrome,[x,.533,z],[x+.259,.533,z],.033)
  // Retain a small section above the wall cut to show the mirror and three bulbs.
  box(0xfbf8ed,x-.06,1.483,z,.119,.57,.91)
  const disc=new T.CylinderGeometry(.298,.298,.014,48)
  mesh(disc,new T.MeshStandardMaterial({color:0xb0c8cd,roughness:.25}),x+.015,1.344,z,false).rotation.z=Math.PI/2
  box(porcelain,x+.018,1.71,z,.042,.055,.63)
  for(let dz of [-.224,0,.224])oval(0xfff6db,x+.067,1.71,z+dz,.048)
  shade(x+.19,z,.85,1,.26)
}

function wc(x,z){
  soft(porcelain,x-.105,.529,z,.186,.618,.384)
  soft(porcelain,x-.105,.846,z,.199,.046,.398)
  cyl(chrome,x-.105,.875,z,.032,.014)
  const rim=k=>ellipse(x-.427,z,.257*k,.192*k)
  ceramic([[.008,rim(.668),0xc9c8c4],[.043,rim(.67)],[.217,rim(.54)],
    [.315,rim(.94)],[.387,rim(1)],[.402,rim(1)],[.411,rim(.734)],
    [.365,rim(.70),0xbac6cb],[.237,rim(.35),0x909fa4],[.235,rim(0),0x9bacb3]])
  ceramic([[.411,rim(1)],[.434,rim(1.02)],[.445,rim(.98)],[.445,rim(.713)],[.41,rim(.71)]])
  shade(x-.395,z,1,.827,.3)
}

function showerBay(x,z){
  const left=x-1.03, frame=0x91857b
  const frosted=new T.MeshStandardMaterial({color:0xdbe6e4,roughness:.91,
    transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide})
  box(0x91867d,x-.515,.034,z,1.03,.064,.954)
  box(trim,x-.021,.627,z,.04,1.19,.97)
  for(const v of [z-.47,z+.47]){
    mesh(new T.PlaneGeometry(.99,1.286),frosted,x-.52,.727,v,false)
    for(const u of [left,x-.03])box(frame,u,.719,v,.031,1.37,.032)
    for(const y of [.088,.825,1.383])box(frame,x-.515,y,v,1.03,.036,.034)
  }
  for(const y of [.087,1.386])box(frame,left,y,z,.034,.036,.962)
  // The curtain is gathered by the entrance. The long side facing the sink stays open.
  for(let i=0;i<10;i++){
    const u=left+.034*(i%2),v=z+.255+i*.022
    cyl([0xd4a393,0xefe0cc,0xb99586][i%3],u,.74,v,.022,1.27)
  }
  cyl(shadow,x-.45,.071,z,.081,.01)
  cyl(chrome,x-.45,.078,z,.067,.01)
  for(let i=-2;i<=2;i++)box(shadow,x-.45+i*.02,.085,z,.007,.007,.075)
  box(chrome,x-.094,.893,z,.055,.045,.336)
  for(let s of [-1,1])box(shadow,x-.069,.895,z+s*.124,.092,.052,.048)
  cyl(porcelain,x-.075,1.143,z,.013,.283)
  const curve=new T.CatmullRomCurve3([[x-.115,.894,z-.078],[x-.2,.4,z-.09],
    [x-.316,.088,z-.156],[x-.569,.09,z-.096],[x-.55,.091,z+.061]].map(p=>new T.Vector3(...p)))
  mesh(new T.TubeGeometry(curve,24,.011,8,false),new T.MeshStandardMaterial({color:0xe3ded1}))
  beam(chrome,[x-.549,.095,z+.061],[x-.415,.099,z+.095],.029)
  cyl(chrome,x-.409,.118,z+.095,.053,.04)
}

export function bathroom(west,east){
  cornerBath(west+.018,-2.224)
  washbasin(west,-.088)
  wc(east,-1.576)
  showerBay(east,-.285)
  // Timber reveal, sill and partially drawn blind above the spa.
  box(porcelain,3.47,.742,-2.284,.887,.04,.309)
  box(0xad496c,3.47,.936,-2.332,.811,.073,.021)
  for(let s of [-1,1])box(0xb57849,3.47+s*.432,.86,-2.304,.038,.262,.174)
  box(0x986338,4.254,.793,-2.196,.175,.027,.114)
  for(let s of [-1,1])box(0x986338,4.254+s*.076,.719,-2.196,.024,.139,.114)
  soft(porcelain,4.254,.711,-2.193,.132,.108,.106)
  for(let [a,b] of [[west,2.708],[4.16,east]])box(0xa26941,(a+b)/2,.766,2.227,b-a,.049,.05)
}
