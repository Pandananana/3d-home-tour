import {box,beam,cyl,local} from '../drawing.js'
import {height} from './terrain.js'

const wood=0x786448,wire=0x615e50,iron=0x42433c
// Interpolate long spans before placing posts. Wires follow the ground
// between posts, including the steeper part of the north meadow.
export function wireFence(points,{topRail=false,mesh=false,spacing=2.45,h=1.05}={}){
  let last
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i]
    const n=Math.ceil(Math.hypot(u-x,v-z)/spacing)
    for(let j=i===1?0:1;j<=n;j++){
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=height(a,b)
      cyl(wood,a,y+h/2,b,.068,h+.18)
      if(last){
        const [p,q,r]=last
        const rows=mesh?7:4
        for(let k=1;k<=rows;k++){
          const rail=topRail&&k===rows,t=h*k/rows
          beam(rail?wood:wire,[p,q+t,r],[a,y+t,b],rail?.085:k===rows?.031:.016)
        }
        if(mesh){
          const divisions=Math.ceil(Math.hypot(p-a,r-b)/.224)
          for(let k=1;k<divisions;k++){
            const f=k/divisions
            box(wire,p+(a-p)*f,q+(y-q)*f+h*.57,r+(b-r)*f,.011,h*.865,.011)
          }
        }
      }
      last=[a,y,b]
    }
  }
}

// The diagonal and straps sit on the same plane as the boards even on
// oblique runs. A small clearance beneath the leaf allows it to swing.
export function gate([[x,z],[u,v]],count=6,h=1.04){
  const w=Math.hypot(u-x,v-z),y=Math.max(height(x,z),height(u,v))
  local(x,y,z,-Math.atan2(v-z,u-x),()=>{
    for(const t of [0,w])box(0x554c37,t,h*.49,0,.128,h+.24,.13)
    const gap=(w-.29)/(count-1)
    for(let i=0;i<count;i++)box(0x827554,.145+gap*i,h/2+.043,0,.113,h-.069,.054)
    for(const t of [.128,h-.043]){
      box(wood,w/2,t,.046,w-.145,.093,.051)
      box(iron,.178,t,-.042,.315,.05,.032)
    }
    beam(wood,[.131,h-.09,.05],[w-.13,.169,.05],.078)
    box(iron,w-.085,h-.169,-.055,.197,.041,.044)
  })
}
