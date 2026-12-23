import * as T from 'three'
import {box,beam,cyl,local,mesh,texture,shade,rand,pick} from '../drawing.js'

// Plan axes in metres. The sea-facing gable is at +X, garden at +Z.
// Positions are shared between the cutaways and external elevations.
export const length=22.8,width=7.5
export const courtyard=[[-9.95,1.04,'door'],[-8.43,.6],[-6.84,1.09],[-4.98,1.09],[-3.45,.6],[-.86,1,'door'],[.86,1.09],[3,1.09],[5.35,1.09],[10.66,.55,'tall']]
export const garden=[[-10.02,1.08],[-8.27,1.08],[-6.22,1.08],[-4.6,1.08],[-2.89,1.18,'french'],[-.9,1.08],[.72,1.08],[2.91,1.08],[5.68,1.1],[9.38,1.1]]
export const sea=[-2.88,-1.72,-.57,.57,1.72,2.88].map((z,i)=>[z,.79,i===4?'french':'tall'])
export const dormers=[-7.18,3.43]
export const skylights=[[-6.42,-1],[-1.45,-1],[3.47,-1],[8.72,-1],[-3.95,1],[-1.45,1],[6.72,1],[8.74,1]]
export const ink=0x302e2c,white=0xfbf8ed,timber=0x593729,slate=0x414753
const steel=0x8f999e,pi=Math.PI
function windowUnit(x,y,w,h,panes=2,door=false){
  const frame=door?0x65372a:ink
  box(frame,x,y,0,w+.055,h+.055,.093)
  box(0xceb694,x,y-h/2-.025,.048,w+.12,.055,.17)
  const gh=door?h*.55:h
  for(let i=0;i<panes;i++){
    const xx=x+w*((i+.5)/panes-.5)
    box(0xb8afa2,xx,y+(h-gh)/2,.051,w/panes-.055,gh-.062,.023)
    box(0x364a54,xx,y+(h-gh)/2,.066,w/panes-.091,gh-.103,.018)
    box(0x657d86,xx,y+h/2-gh*.23,.078,w/panes-.091,gh*.36,.01)
    if(door)box(0x48271e,xx,y-h*.275,.05,w/panes-.088,h*.36,.03)
  }
  if(door)box(steel,x+w*.38,y-.06,.107,.12,.034,.052)
}
function elevation(rows){
  for(const [x,w,type] of rows){
    const large=type==='tall'||type==='french', door=type==='door'
    windowUnit(x,large||door?1.17:1.46,w,large||door?2.1:1.14,w>.85?2:1,door)
    if(door||type==='french')box(0x958b7c,x,.093,.22,w+.26,.18,.47)
    if(door){
      box(steel,x-.83,2.02,.092,.08,.11,.17)
      cyl(0xf5e7ce,x-.83,1.94,.16,.084,.16)
      cyl(ink,x-.83,2.04,.16,.126,.042)
    }
  }
}

// Repeating, interlocking pantiles. UVs follow the sloping surface.
const tile=texture(512,(ctx,s)=>{
  for(let row=0;row<8;row++)for(let col=0;col<12;col++){
    let w=s/12,x=col*w,y=row*64
    const g=ctx.createLinearGradient(x,0,x+w,0)
    for(const [n,c] of [[0,'#343a42'],[.12,'#575d68'],[.33,'#757c85'],[.43,'#454a54'],[.64,'#303640'],[1,'#484e57']])g.addColorStop(n,c)
    ctx.fillStyle=g;ctx.fillRect(x,y,w+1,64)
    ctx.fillStyle=pick(['#ffffff0a','#18182115','#10101907'])
    ctx.fillRect(x,y,w,64)
    ctx.fillStyle='#131821b5';ctx.fillRect(x,y+57,w,7)
    ctx.fillStyle='#c7cddd62';ctx.fillRect(x,y+54,w,3)
  }
})
const roofMaterial=new T.MeshStandardMaterial({map:tile,side:T.DoubleSide})
const plaster=new T.MeshStandardMaterial({color:white,side:T.DoubleSide})
export function panel(points,mat=plaster,uv){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
  if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2))
  geo.setIndex(points.length===4?[0,1,2,0,2,3]:[0,1,2])
  geo.computeVertexNormals()
  mesh(geo,mat)
}
function tiled(points,end=false){
  panel(points,roofMaterial,points.map(([x,y,z])=>[(end?z:x)/2.45,y/1.95]))
}
const roofY=z=>6.76-1.105*z
function roof(){
  for(let s of [-1,1]){
    // Half hips, with a shallower last course extending past each gutter.
    const a=[-9.71,6.76,0],b=[9.71,6.76,0]
    const c=[11.68,roofY(1.74),1.74*s],d=[-11.68,c[1],c[2]]
    const e=[11.68,roofY(3.37),3.37*s],f=[-11.68,e[1],e[2]]
    const g=[11.68,2.63,4.06*s],h=[-11.68,g[1],g[2]]
    tiled([a,b,c,d]);tiled([d,c,e,f]);tiled([f,e,g,h])
    for(let [p,q] of [[a,d],[b,c],[d,f],[c,e],[f,h],[e,g],[g,h]])beam(slate,p,q,.138)
    tiled([[9.71*s,6.76,0],[11.68*s,c[1],-1.74],[11.68*s,c[1],1.74]],true)
    box(white,0,2.59,3.84*s,23.2,.106,.5)
    box(steel,0,2.56,4.07*s,23.38,.113,.117)
    for(let x of [-11,11]){
      cyl(steel,x,1.29,s*3.835,.054,2.58)
      beam(steel,[x,2.39,s*3.835],[x,2.55,s*4.04],.092)
    }
    let x=11.4*s
    panel([[x,2.6,-3.75],[x,2.6,3.75],[x,4.84,1.74],[x,4.84,-1.74]])
    box(white,x,4.78,0,.48,.104,3.382)
    local(x,0,0,s*pi/2,()=>{
      if(s<0)for(let u of [-.86,.86])windowUnit(u,3.92,.8,1.13)
      else{
        windowUnit(0,3.72,1.45,1.95)
        for(let j=-7;j<=7;j++){
          let u=j*.112,v=.35-.28*Math.abs(j/7)**3
          beam(ink,[u,2.77,v],[u,3.75,v],.024)
          beam(ink,[u,2.77,v],[u,2.77,0],.026)
          if(j<7)for(let y of [2.77,3.75])beam(ink,[u,y,v],[u+.112,y,.35-.28*Math.abs((j+1)/7)**3],.034)
        }
      }
    })
  }
  beam(slate,[-9.8,6.8,0],[9.8,6.8,0],.19)
  for(let s of [-1,1]){
    // Short eaves and the horizontal ridge across the clipped gable.
    beam(slate,[11.68*s,4.86,-1.77],[11.68*s,4.86,1.77],.146)
  }
  for(let x of [-3,5.57]){
    box(white,x,6.92,0,.53,1.27,.58)
    box(steel,x,7.57,0,.61,.066,.66)
    box(slate,x,6.58,0,.66,.23,.74)
  }
  for(let [x,s] of skylights){
    const z=2.27
    local(x,roofY(z)+.085,z*s,s===1?0:pi,()=>{
      for(const [y,w,d,c] of [[0,1.04,1.65,ink],[.06,.94,1.54,steel],[.079,.83,1.36,0x8197a8]]){
        box(c,0,y*.67,y*.74,w,.046,d,0,0,Math.atan(1.105))
      }
    })
  }
  for(let x of [-3.01,-1.29]){
    box(ink,x,roofY(.86)+.13,.86,1.7,.11,1.57,0,0,Math.atan(1.105))
    box(0x77828a,x,roofY(.86)+.18,.918,1.6,.067,1.48,0,0,Math.atan(1.105))
  }
  for(let x of dormers){
    const cheek=new T.MeshStandardMaterial({color:slate,side:T.DoubleSide})
    for(let s of [-1,1]){
      let u=x+s*.91
      panel([[u,roofY(3.16),3.16],[u,4.52,3.16],[u,5.85,.82]],cheek)
      beam(ink,[u,roofY(3.16),3.16],[u,4.52,3.16],.09)
    }
    tiled([[x-1,5.93,.79],[x+1,5.93,.79],[x+1,4.5,3.41],[x-1,4.5,3.41]])
    box(ink,x,4.47,3.4,2,.105,.105)
    box(slate,x,3.83,3.13,1.82,1.4,.08)
    local(x,0,3.19,0,()=>windowUnit(0,3.84,1.48,1.06,3))
  }
}
export function house(){
  box(ink,0,.155,0,length,.29,width)
  box(white,0,1.5,0,length,2.49,width)
  local(0,0,3.75,0,()=>elevation(garden))
  local(0,0,-3.75,pi,()=>elevation(courtyard.map(([x,...r])=>[-x,...r])))
  local(11.4,0,0,pi/2,()=>elevation(sea.map(([z,...r])=>[-z,...r])))
  // House number on the west gable below the kicked eaves.
  local(-11.42,2.36,2.93,-pi/2,()=>{
    const digit=[[-.089,.095],[-.047,.143],[.054,.143],[.099,.098],[.092,.042],[-.098,-.142],[.108,-.142]]
    for(let i=1;i<digit.length;i++)beam(ink,[...digit[i-1],0],[...digit[i],0],.049)
  })
  shade(0,0,29,11,.44,.068)
  roof()
}
