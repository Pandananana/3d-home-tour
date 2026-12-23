import {bathroom,bathFloor} from './bathroom.js'
import {box,soft,oval,cyl,beam,shade,local,boards,floor,texture,pick,rand,grain} from '../drawing.js'
import {length,width,courtyard,garden,sea,skylights,dormers,ink,white,timber} from './house.js'

const oak=0xb97740, metal=0x8b9190, brick=0xc89366,glass=0x9fc0c6
const pi=Math.PI
const windows=rows=>rows.map(([x,w,kind='window'])=>[x,w,kind])
function tileMap(){
  return texture(512,(c,s)=>{
    c.fillStyle='#967159';c.fillRect(0,0,s,s)
    for(let x=0;x<s;x+=64)for(let y=0;y<s;y+=64){
      c.fillStyle=pick(['#ba784c','#bb8159','#c18b60','#cf905b','#c78756','#c28b68'])
      c.fillRect(x+1,y+1,62,62)
      for(let i=0;i<210;i++){
        c.fillStyle=pick(['#ffda962a','#66433417'])
        c.fillRect(x+rand()*62,y+rand()*62,rand()*4,rand()*2)
      }
    }
  })
}
function plinth(w,d){
  box(0x8e7157,0,-.155,0,w,.28,d)
  box(0xcab79e,0,-.052,0,w+.02,.093,d+.02)
}
function masonry(x,z,w,d,h){
  box(0xc5ad8e,x,h/2,z,w,h,d)
  const nx=Math.ceil(w/.25),nz=Math.ceil(d/.25)
  for(let j=0;j<Math.floor(h/.08);j++){
    const colors=[0xe2b786,0xc99060,0xd4a677,0xe9bd91,0xb7805a]
    for(let s of [-1,1]){
      for(let i=0;i<nx;i++)
        box(pick(colors),x+((i+.5)/nx-.5)*w,j*.08+.04,z+s*d/2,w/nx-.011,.071,.015)
      for(let i=0;i<nz;i++)
        box(pick(colors),x+s*w/2,j*.08+.04,z+((i+.5)/nz-.5)*d,.015,.071,d/nz-.011)
    }
  }
}
// Cut plane leaves doors open, window sills intact and window frames visible.
export function wall(a,b,z,openings=[],depth=.12,h=1.19,color=white){
  function solid(l,r){
    let x=(l+r)/2,w=r-l
    if(w<.001)return
    box(color,x,h/2,z,w,h,depth)
    box(0xfffcf4,x,h,z,w,.032,depth+.009)
    box(0x826047,x,.062,z,w,.114,depth+.024)
    shade(x,z,1.28*w,depth+.53,.31,.036)
  }
  let start=a
  for(let [x,w,kind='door'] of openings){
    solid(start,x-w/2)
    start=x+w/2
    if(kind==='door'){
      for(let s of [-1,1])box(timber,x+s*w/2,h/2,z,.04,h,depth+.041)
      box(oak,x,.036,z,w,.038,depth+.04)
      continue
    }
    const sill=kind==='tall'||kind==='french'?.07:kind==='bathRoof'?.73:kind==='roof'?.39:.68
    box(color,x,sill/2,z,w,sill,depth)
    box(0xcaa376,x,sill,z,w,.047,depth+.06)
    box(glass,x,(h+sill)/2,z,w,h-sill,.043)
    for(let s of [-1,1])box(timber,x+s*w/2,(h+sill)/2,z,.054,h-sill,.103)
    if(kind==='dormer'){
      for(let s of [-1,1])box(timber,x+s*w/6,(h+sill)/2,z,.038,h-sill,.08)
    }else if(w>.85&&kind!=='bathRoof')box(timber,x,(h+sill)/2,z,.045,h-sill,.08)
    box(ink,x,h,z,w,.036,.089)
  }
  solid(start,b)
}
function cross(x,a,b,openings=[],...options){
  local(x,0,0,-pi/2,()=>wall(a,b,0,openings,...options))
}
function radiator(x,z,w){
  box(0xf0e9dd,x,.343,z,w,.53,.106)
  for(let i=0;i<w;i+=.06)box(white,x+i-w/2,.35,z,.038,.47,.14)
}
function sink(x,z,w=.56){
  soft(white,x,.86,z,w,.14,.49)
  oval(0xa3a7a2,x,.931,z,w*.39,.016,.16)
  cyl(metal,x,1,z-.184,.026,.22)
  box(metal,x,1.1,z-.113,.034,.038,.155)
}
function toilet(x,z){
  soft(white,x,.46,z,.41,.8,.19)
  oval(white,x,.257,z+.31,.225,.226,.312)
  oval(0xa3ada7,x,.466,z+.31,.159,.016,.226)
}
function shower(x,z){
  box(0xf3eee4,x,.063,z,.81,.095,.92)
  cyl(metal,x,.116,z,.08,.011)
  cyl(metal,x,.74,z+.405,.022,1.29)
  cyl(metal,x,1.389,z+.315,.102,.042)
  box(glass,x-.405,.68,z,.039,1.3,.92)
  for(let s of [-1,1])box(metal,x-.409,.69,z+s*.45,.046,1.36,.052)
}
function cupboards(x,z,n,h=.87,w=.56,d=.58){
  for(let i=0;i<n;i++){
    let u=x+w*i
    box(timber,u,h/2,z,w,h,d)
    box(oak,u,h/2+.028,z,w-.014,h-.06,d+.032)
    box(0xcf9863,u,h/2+.028,z,w-.132,h-.187,d+.046)
    box(0x63503e,u+w*.31,h*.76,z+d/2+.04,.028,.127,.037)
  }
  box(0x976039,x+(n-1)*w/2,h,z,n*w+.02,.05,d+.075)
}
function stove(x,z,size){
  local(x,0,z,0,()=>{
    box(0x86776b,0,.038,.078,size+.32,.052,.81)
    soft(ink,0,.52,0,size,.89,.454)
    box(0x13191b,0,.549,.232,size*.8,.43,.035)
    cyl(ink,0,1.194,-.086,.077,.495)
    box(metal,size*.37,.532,.268,.03,.17,.041)
    shade(0,0,1.52,1.4,.4,.077)
  })
}
function kitchen(){
  cupboards(-7.27,-2.98,4,.87,.638)
  sink(-6.25,-2.978,.71)
  box(metal,-6.99,.924,-2.99,.623,.022,.473)
  for(let i=0;i<8;i++)box(0xaeb4b7,-7.22+i*.07,.94,-2.99,.025,.015,.38)
  local(-4.69,0,-2.95,-pi/2,()=>{
    cupboards(0,0,2)
    cupboards(1.76,0,2)
    box(white,1.16,.45,0,.619,.9,.62)
    box(ink,1.16,.51,.314,.53,.49,.026)
    box(ink,1.16,.909,0,.55,.039,.53)
    for(let x of [.99,1.32])for(let z of [-.14,.14])cyl(metal,x,.935,z,.094,.016)
  })
  cupboards(-5.99,-.7,2,.87,.647)
  masonry(-5.34,-.31,2.01,.18,1.07)
  soft(0xeae8df,-7.24,1.004,-.063,.61,1.99,.65)
  box(metal,-7.24,1.34,.265,.58,.033,.024)
  cupboards(-8.99,-2.98,2)
  sink(-8.55,-2.98)
  box(white,-10.58,.45,-1.79,.62,.88,.62)
  cyl(0xbabdb9,-10.58,.903,-1.79,.177,.023)
  for(let y of [.27,.58,.89,1.2]){
    box(0xc39162,-10.69,y,-.58,.36,.042,1.31)
    box(0xc39162,-10.01,y,-1.13,1.55,.042,.29)
  }
  cupboards(-10.6,.465,6,1.55,.493,.51)
  stove(-2.53,.187,.433)
}
// The stair stringers, slab opening and central room share these two walls.
const stairWest=-4.27, centralWest=-3.24, stairX=(stairWest+centralWest)/2
const landingWest=centralWest-2.75, serviceWest=.81, bathWest=2.33, bathEast=4.97
function timberStair(upper){
  const shift=upper?-2.73:0
  const railStart=upper?-2.32:-2.59
  if(upper){
    box(0x806350,stairX,-1.98,-1.14,1.01,.1,2.49)
    for(let x of [stairWest,centralWest])box(white,x,-1,-1.141,.12,2,2.55)
    box(0xc8ac88,stairX,-1,-2.39,1,2,.071)
  }
  for(let i=upper?3:0;i<13;i++){
    const z=-2.57+i*.218,y=shift+(i+1)*.21
    box(0xc89258,stairX,y-.046,z,.9,.092,.236)
    box(0x925c32,stairX,y+.002,z-.1,.9,.01,.018)
    if(i%3===0)for(let s of [-1,1])box(ink,stairX+s*.412,y+.34,z,.03,.68,.036)
    for(let s of [-1,1])box(ink,stairX+s*.4,y-.152,z,.061,.18,.134)
  }
  for(let s of [-1,1]){
    const x=stairX+s*.412
    for(let y of [.86,.46]){
      const base=shift+y+(railStart+2.59)*2.59/2.65
      beam(timber,[x,base,railStart],[x,shift+y+2.59,.06],.064)
    }
  }
}
function brickStair(upper){
  const shift=upper?-2.8:0
  if(upper){
    box(0x907055,6.38,-1.716,-.89,2.25,.08,2.144)
    box(0xc99769,6.38,-.878,-1.952,2.26,1.714,.066)
    for(let x of [5.275,7.497])box(0xddad7a,x,-.878,-.891,.077,1.714,2.125)
  }
  // Bottom flight rises east, turns and arrives at the south side of the landing.
  for(let i=0;i<14;i++){
    const first=i<7,x=first?5.32+i*.234:6.94,z=first?-1.45:-1.45+(i-6)*.235
    const y=(i+1)*.2+shift
    box(brick,x,shift+(i+1)*.1,z,first?.237:1,(i+1)*.2,first?1:.24)
    box(0xe5b07c,x,y,z,first?.254:1,.038,first?1:.254)
    box(0xac704a,first?x-.107:x,y+.021,first?z:z-.113,first?.022:1,.018,first?1:.022)
    for(let j=1;j<5;j++)box(0xc98e5e,first?x:x-.5+j*.2,y+.021,first?z-.5+j*.2:z,first?.228:.009,.01,first?.009:.232)
    if(i%3===0)box(ink,first?x:x+.47,y+.372,first?z-.468:z,.036,.764,.036)
  }
  box(brick,6.947,shift+.69,-1.66,.99,1.38,.6)
  beam(ink,[5.28,shift+.94,-1.926],[7.409,shift+2.42,-1.926],.05)
  beam(ink,[7.409,shift+2.42,-1.926],[7.409,shift+3.58,.2],.05)
}
export function ground(){
  plinth(length,width)
  const pine=boards(true)
  floor(0,0,length,width,pine)
  floor(-6.5,0,9.32,7,tileMap(),.006)
  floor(.85,-2.18,5.78,2.63,tileMap(),.006)
  floor(2.515,-.36,2.44,1.12,tileMap(),.009)
  floor(-9.29,1.76,3.25,3.16,grain('#a5a49b'),.014)
  wall(-11.4,11.4,-3.535,windows(courtyard),.43)
  wall(-11.4,11.4,3.535,windows(garden),.43)
  cross(-11.175,-3.33,3.33,[],.45)
  cross(11.175,-3.33,3.33,sea,.45)
  cross(-7.62,-3.32,3.32,[[-2.14,.81],[2.12,.82]],.13,1.19,brick)
  wall(-10.95,-7.62,.102)
  wall(-10.95,-9.08,-1.36)
  cross(-9.08,-1.36,.1,[[-.62,.72]])
  cross(stairWest-.025,-3.32,-.29,[],.17,1.22,brick)
  wall(stairWest-.025,-2,-.29,[],.15,1.2,brick)
  cross(-2,-.88,3.32,[[1.8,.88]])
  wall(-2,1.24,-.88,[[-.96,.84]])
  cross(1.24,-3.32,.17,[[-2.72,.81]])
  wall(1.24,3.77,.17)
  cross(3.77,-3.32,3.32,[[1.86,1.48]])
  kitchen()
  timberStair(false)
  brickStair(false)
  masonry(5.85,.03,.68,.6,2.16)
  masonry(6.83,.25,1.28,.141,1.18)
  stove(5.85,.617,.587)
  toilet(3.32,-3.14)
  cupboards(3.37,-1.71,1,.79,.52,.5)
  sink(3.37,-1.71)
  shower(3.25,-.376)
  for(let y=.18;y<1.2;y+=.155)box(oak,2.109,y,.029,1.44,.052,.068)
  for(let x of [1.47,2.75])box(oak,x,.61,.012,.063,1.22,.111)
  for(let [x] of garden.slice(5))radiator(x,3.224,1.08)
  radiator(5.35,-3.22,1.12)
}
export function upper(){
  // Split floor slabs around the stairwells so both flights remain visible.
  function slab(a,b,c,d,finish=boards){
    const x=(a+b)/2,z=(c+d)/2
    local(x,0,z,0,()=>plinth(b-a,d-c))
    floor(x,z,b-a,d-c,finish())
  }
  const carpet=()=>grain('#afada4')
  slab(-11.25,stairWest,-2.48,.14)
  slab(-11.25,landingWest,.14,2.48,carpet)
  slab(landingWest,centralWest,.14,2.48)
  slab(centralWest,serviceWest,-2.48,2.48,carpet)
  slab(serviceWest,bathWest,-2.48,2.48,()=>boards(true))
  slab(bathWest,bathEast,-2.48,2.48,bathFloor)
  slab(bathEast,5.26,-2.48,2.48)
  slab(5.26,7.52,-2.48,-1.96)
  slab(5.26,6.42,-.95,.19)
  slab(5.26,7.52,.19,2.48)
  slab(7.52,11.25,-2.48,2.48)
  const lights=s=>skylights.filter(([,side])=>side===s).map(([x])=>[x,.877,s<0&&x>bathWest&&x<bathEast?'bathRoof':'roof'])
  wall(-11.25,11.25,-2.366,lights(-1),.23,.96)
  let last=-11.25
  for(let x of dormers){
    wall(last,x-.73,2.366,lights(1).filter(([u])=>u>last&&u<x-.73),.23,.96)
    slab(x-.73,x+.73,2.48,3.126,x<0?carpet:bathFloor)
    wall(x-.73,x+.73,3.05,[[x,1.02,'dormer']],.15,1.08)
    radiator(x,2.885,1.05)
    for(let s of [-1,1])cross(x+s*.65,2.26,3,[],.16)
    last=x+.73
  }
  wall(last,11.25,2.366,lights(1).filter(([u])=>u>last),.23,.96)
  cross(-11.11,-2.26,2.26,[[-.86,.83,'window'],[.86,.83,'window']],.28)
  cross(11.11,-2.26,2.26,[[0,1.5,'french']],.28)
  wall(-11,stairWest,.14,[[-5.05,.79]])
  cross(landingWest,.14,2.26,[[.762,.84]])
  cross(stairWest,-2.26,.14)
  for(let x of [centralWest,serviceWest,bathWest,bathEast,7.52])cross(x,-2.26,2.26,[[.77,.82]])
  timberStair(true)
  brickStair(true)
  masonry(centralWest+.335,-.26,.54,.57,1.19)
  masonry(bathEast+.335,-.13,.54,.61,1.59)
  box(ink,5.992,.66,.19,.856,.055,.053)
  for(let x of [5.62,6.35])box(ink,x,.33,.19,.04,.66,.04)
  cupboards(10.613,1.52,1,1.16,.56,.89)
  for(let [x,s] of skylights)if(s===1||x<-3)radiator(x,s*2.17,.94)
  local(-10.85,0,-.88,pi/2,()=>radiator(0,0,.87))
  bathroom(bathWest+.06,bathEast-.06)
  cyl(white,1.25,.76,-1.755,.306,1.513)
  box(0x8f9791,1.92,.492,-1.8,.61,.985,.7)
}
