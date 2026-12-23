import {box,beam,cyl,local,shade,place,cylinder,leaf as ivy} from '../drawing.js'
import {white,timber,ink,slate,panel} from './house.js'
import {gate,wireFence} from './fences.js'
import {garageSteps,rackEnd,yardGate,rackBack} from './layout.js'
import {terrain} from './terrain.js'
import {wall} from './interior.js'

const red=0x9c3428,steel=0x9e9a8c,pi=Math.PI
function arched(x,y,w,h){
  const r=w/2
  box(ink,x,y+h/2,0,w+.06,h+.06,.062)
  box(0x455663,x,y+h/2,.038,w,h,.056)
  for(let i=0;i<16;i++){
    const a=pi*i/16,b=pi*(i+1)/16
    let u=x+r*Math.cos(a),v=y+h+r*Math.sin(a)
    beam(red,[u,v,.07],[x+r*Math.cos(b),y+h+r*Math.sin(b),.07],.042)
    box(0x455663,x+(i-7.5)*w/16,y+h+.5*r*Math.sin(Math.acos((i-7.5)/8)),.037,w/16+.003,r*Math.sin(Math.acos((i-7.5)/8)),.037)
  }
  for(let yy of [y,y+h/2,y+h])box(red,x,yy,.077,w,.038,.04)
  box(red,x,y+(h+r)/2,.076,.039,h+r,.04)
}
function doors(w){
  for(let i=0;i<26;i++){
    const u=(i+.5)/26-.5,h=2.376-.296*4*u*u
    box(i%2?red:0xa03b2d,u*w,h/2,.016,w/26-.004,h,.08)
  }
  for(let s of [-1,1]){
    local(w*.235*s,0,.052,0,()=>arched(0,1.003,.447,.55))
    for(let y of [.546,1.858])box(steel,s*w*.398,y,.077,w*.242,.065,.033)
  }
  box(ink,0,1.163,.056,.02,2.326,.032)
  box(steel,.065,1.04,.089,.039,.24,.046)
}
function shell(w,d,h,open){
  box(0xb8b2a5,0,.01,0,w,.08,d)
  if(h>2)box(0x484342,0,.169,0,w+.239,.342,d+.239)
  wall(-w/2,w/2,d/2,open,.22,h)
  wall(-w/2,w/2,-d/2,[],.22,h)
  for(let s of [-1,1])local(s*w/2,0,0,pi/2,()=>wall(-d/2,d/2,0,[],.22,h))
}
function garage(cut){
  local(-25.8,0,-11.55,pi/2,()=>{
    shell(8,9.2,cut?1.2:3.17,[[-1.83,2.66],[1.83,2.66]])
    for(let x of [-1.83,1.83]){
      if(!cut)local(x,0,4.7,0,()=>doors(2.66))
      else box(red,x,.107,4.7,2.65,.161,.114)
      if(!cut)box(white,x,1.215,4.603,2.67,2.43,.22)
      if(!cut)box(white,x,2.791,4.6,2.69,.77,.22)
    }
    for(let z of [-3.3,0,3.3])box(0x6e483d,0,cut?.79:1.51,z,.104,cut?1.58:3.01,.104)
    if(!cut){
      box(0x63725d,0,3.266,0,8.57,.194,9.86)
      for(let i=-25;i<=25;i++)box(0x74806c,i*.164,3.378,0,.043,.049,9.86)
      for(let i=-3;i<=3;i++)box(timber,i,3.112,4.764,.11,.21,.34)
    }
    for(let i of [-3.25,.09,3.22]){
      local(-4.116,cut?-.794:0,i,-pi/2,()=>arched(0,1.36,.54,.51))
      if(cut)box(0x799299,-3.88,.883,i,.064,.586,.56)
    }
    for(let i of [-2.82,0,2.82]){
      local(i,cut?-.794:0,-4.72,pi,()=>arched(0,1.36,.54,.51))
      if(cut)box(0x799299,i,.883,-4.48,.064,.586,.56,pi/2)
    }
  })
}
function workshop(cut){
  local(-15.15,0,-20.35,0,()=>{
    shell(5.9,9.14,cut?1.21:2.57,[[0,2.11]])
    if(!cut){
      local(0,0,4.69,0,()=>doors(2.11))
      box(white,0,2.391,4.57,2.14,.357,.22)
      box(white,0,1.11,4.574,2.113,2.226,.218)
      for(let s of [-1,1]){
        box(slate,s*1.638,3.596,0,3.998,.155,9.72,0,-s*.601)
        for(let j=0;j<45;j++)box(0x555b65,s*1.638,3.677,-4.787+j*.218,3.992,.048,.04,0,-s*.601)
        beam(timber,[0,4.686,s*4.87],[3.29,2.397,s*4.87],.123)
        beam(timber,[0,4.686,s*4.87],[-3.29,2.397,s*4.87],.123)
      }
      box(white,0,4.46,-3.27,.48,1.09,.52)
    }else{
      box(red,0,.121,4.61,2.09,.194,.16)
      for(let z of [-3.02,-.77,1.73]){
        box(0x676a54,-2.418,.477,z,.71,.855,2.165)
        box(0xaf8458,-2.418,.94,z,.8,.103,2.18)
        box(0x97afb4,-2.802,.952,z,.056,.479,.596)
      }
      box(0xe2dbce,.31,.82,-3.92,.89,1.67,.885)
      cyl(white,-.59,.72,-3.957,.331,1.44)
      for(let y of [.26,.68,1.1])box(0x907660,2.53,y,-.13,.65,.064,5.737)
    }
    for(let s of [-1,1])local(s*1.982,cut?-.537:0,4.706,0,()=>arched(0,.992,.556,.696))
    for(let z of [-3.02,-.77,1.73])local(-3.069,cut?-.537:0,z,-pi/2,()=>arched(0,.992,.556,.696))
  })

  if(!cut){
    for(let s of [-1,1]){
      box(0x6c7172,-15.15+s*2.92,1.33,-15.623,.084,2.62,.089)
      box(0x5a4a3b,-15.15+s*1.23,2.032,-15.572,.074,.233,.144)
    }
    // Round vent at the apex of the white workshop gable.
    place(cylinder,red,-15.15,3.87,-15.644,.215,.069,.215,0,0,pi/2)
    place(cylinder,0x797772,-15.15,3.87,-15.598,.17,.033,.17,0,0,pi/2)
    for(let i=0;i<3;i++)box(red,-15.15,3.87,-15.571,.036,.367,.038,0,i*pi/3)
  }
  // Enclosed store on the front half, open bays behind.
  local(-.93,0,-1.32,0,()=>{
    box(0xaca494,-9.79,.022,-19,2.79,.056,9)
    for(let z of [-14.529,-19.14,-21.33,-23.48])
      box(0x775037,-8.511,cut?.5:1.014,z,.139,cut?1:2.028,.14)
    for(let z of [-23.48,-21.33,-19.14,-14.51]){
      for(let y=.15;y<(cut?1.19:2.02);y+=.199)box(timber,-9.852,y,z,2.81,.18,.083)
    }
    box(0x573f32,-8.49,cut?.55:1.014,-16.796,.103,cut?1.1:2.028,4.57)
    if(!cut){
      for(let i=0;i<22;i++){
        const u=-11.24+i*.13,h=2.57-i*.0235
        box(0x684735,u,h/2,-14.462,.123,h,.072)
      }
      box(slate,-9.82,2.324,-19.079,3.472,.16,9.718,0,-.187)
      for(let i=0;i<44;i++)box(0x60656b,-9.82,2.409,-23.77+i*.218,3.47,.034,.044,0,-.187)
      box(red,-9.84,2.005,-14.34,2.98,.07,.081)
    }
  })
  if(!cut)for(let z of [-24.92,-15.78])panel([[-18.1,2.55,z],[-12.2,2.55,z],[-15.15,4.66,z]])
}
// The meadow gate sits at the narrow end of the wedge of paving.
// The long face of the separate rack runs ESE across the back of it.
function woodStore(cut){
  const paint=0x82382b, h=cut?1.05:2.21
  local(-7.52,0,-23.27,-.408,()=>{
    for(let i=0;i<=6;i++){
      const x=i*1.52
      for(let z of [0,-1.76]){
        box(paint,x,h/2,z,.122,h,.128)
        if(!cut)for(let s of [-1,1])if(i+s>=0&&i+s<=6)
          beam(paint,[x,1.51,z],[x+s*.54,2.143,z],.093)
      }
      if(i<=2||i===6)for(let y=.16;y<h;y+=.256)
        box(paint,x,y,-.88,.073,.162,1.77)
    }
    for(let j=0;j<11;j++){
      const y=.142+j*.135
      if(!cut||y<1.05)box(j%2?0xa29882:0x898476,6.08,y,.089,6.08,.104,.048)
    }
    for(let i=2;i<=6;i++)box(0x776c59,1.52*i,cut?.54:.92,.116,.094,cut?1.08:1.84,.084)
    // Split logs stacked behind the weathered screens.
    for(let j=0;j<(cut?5:10);j++)for(let i=0;i<29;i++){
      const x=3.21+i*.199+.061*(j%2), y=.116+j*.186
      place(cylinder,(i+j)%3?0xc39560:0xa97543,x,y,-.69,.103,1.19,.099,0,0,pi/2)
    }
    if(!cut){
      for(let z of [0,-1.76])box(timber,4.56,2.19,z,9.52,.16,.13)
      box(slate,4.56,2.308,-.88,9.72,.102,2.38,0,0,.076)
      for(let i=0;i<=54;i++)box(0x666862,-.3+.18*i,2.369,-.88,.038,.048,2.37,0,0,.076)
    }
  })
  // At 1:43 the gate ends at an independent post. Wire continues
  // across the leaf litter to the back upright of the first red bay.
  gate(yardGate)
  wireFence([yardGate[1],rackEnd,rackBack],{mesh:true})
  for(let i=0;i<6;i++)box(0xaaa28c,-8.825,.026,-24.55+i*.595,1.14,.056,.576)
  if(!cut){
    cyl(0x53534e,-9.53,1.02,-24.92,.058,2.04)
    box(0x37372f,-9.55,.13,-24.68,.23,.26,.34)
  }
}
function bank(cut){
  for(const {x,z,width,depth,rise,count} of garageSteps){
    for(let j=0;j<count;j++){
      const top=(j+1)*rise,u=x-depth*(j+.5)
      box(j%2?0x92896e:0xa1987f,u,top/2-.028,z,depth,top+.056,width)
      box(0xb7af98,u,top-.012,z,depth+.022,.03,width+.02)
    }
    box(0xa49e87,x-count*depth-.34,count*rise-.028,z,.68,.087,width)
  }
  // A paved passage runs beside the workshop, with a low lidded box
  // below the window. The flight on its west side hugs the garage.
  for(let i=0;i<4;i++)for(let j=0;j<12;j++)
    box((i+j)%3?0xaaa48d:0x9f9c84,-20.71+i*.715,.025,-24.56+j*.776,.705,.052,.765)
  box(0x726844,-18.63,.466,-17.02,.802,.835,1.86)
  box(0x889073,-18.63,.94,-17.02,.907,.077,1.98,0,-.273)
  box(0xb1ad9b,-18.64,.585,-16.077,.602,.256,.05)
  if(!cut){
    cyl(0x63513d,-21.62,1.81,-18.84,.274,3.74)
    for(let i=0;i<14;i++){
      const a=i*2.4
      place(ivy,i%2?0x385331:0x4f6636,-21.57+.58*Math.sin(a),2.29+i*.135,-18.92+.57*Math.cos(a),.912,1.03,.911,a)
    }
  }
}
export function buildings(cut=false){
  garage(cut)
  workshop(cut)
  woodStore(cut)
  bank(cut)
  if(!cut){
    for(let i=0;i<2;i++)box(steel,-25.72,1.5+i*.53,-15.75,8.33,.066,.071)
    for(let i=0;i<27;i++)box(steel,-29.62+i*.3,1.76,-15.75,.058,.54,.06)
  }
}
export function outbuildings(cut){
  terrain('yard')
  shade(-15.15,-20.34,9,12,.39)
  shade(-25.8,-11.55,12,10,.43)
  buildings(cut)
}
