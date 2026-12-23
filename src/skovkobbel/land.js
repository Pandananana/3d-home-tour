import * as T from 'three'
import {box,beam,cyl,oval,pot,place,leaf,pick,rand,shade,mesh,floor,grain,local,texture} from '../drawing.js'
import {house,garden,white,slate,timber,ink} from './house.js'
import {wireFence,gate} from './fences.js'
import {northPerimeter,treeLine,chickenRun,southReturn,drivewayHedges,eastCorner,birchGate,fieldRail,eastHedge,terraceGate,eastSteps} from './layout.js'
import {height,forestEdge,seaLevel} from './terrain.js'

const pi=Math.PI,greens=[0x738842,0x889949,0x576f36,0x99ab53,0x637840]
const pine=new T.ConeGeometry(1,1,10)
function tree(x,z,h=5,conifer=false,fine=false){
  local(0,height(x,z),0,0,()=>canopy(x,z,h,conifer,fine))
}
function canopy(x,z,h,conifer,fine){
  const r=h*(conifer?.235:.312)
  cyl(timber,x,h*.32,z,h*.024,h*.64)
  const color=pick(greens)
  for(let j=0;j<7;j++){
    let t=j*2.4,u=x+Math.cos(t)*r*.57,v=z+Math.sin(t)*r*.57
    if(conifer)place(pine,j%2?0x305439:0x445e3d,x,h*(.387+j*.084),z,r*(1-.097*j),h*.4,r*(1-.097*j),j)
    else {
      const y=h*(.538+rand()*.23)
      beam(timber,[x,h*.262,z],[u,y,v],h*.023)
      place(leaf,j%3?color:pick(greens),u,y,v,r*.754,r*.85,r*.734,t,.31)
      if(fine)for(let k=0;k<13;k++){
        let a=rand()*pi*2,b=rand()*pi,radius=r*.66
        const tx=u+radius*Math.cos(a)*Math.sin(b),tz=v+radius*Math.sin(a)*Math.sin(b)
        place(leaf,k%3?color:pick(greens),tx,y+radius*Math.cos(b),tz,r*.325,r*.389,r*.372,a,b)
      }
    }
  }
  if(!conifer)place(leaf,color,x,h*.819,z,r*.813,h*.21,r*.788)
}
function hedge(points,h){
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[a,b]=points[j],angle=-Math.atan2(b-z,a-x)
    const d=Math.hypot(a-x,b-z),n=Math.ceil(d/.415)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,u=x+(a-x)*t,v=z+(b-z)*t,y=height(u,v)
      box(0x536737,u,y+h*.37,v,d/n+.04,h*.97,.73,angle)
      place(leaf,pick(greens),u,y+h*.79,v,.491,h*.304,.49,rand())
    }
  }
}
function shrub(x,z,r,flowers=false){
  for(let j=0;j<34;j++){
    let a=j*2.4,t=r*Math.sqrt(rand()),u=x+t*Math.cos(a),v=z+t*Math.sin(a),y=height(u,v)+r*.857-.53*t
    place(leaf,pick(greens),u,y,v,r*.351,r*.422,r*.34,a)
    if(flowers)for(let k=0;k<3;k++)place(leaf,pick([0xf3d7b9,0xd9989a,0xf3e6e2]),u+rand()*.133,y+r*.394,v+rand()*.1,.061,.056,.064)
  }
  shade(x,z,3*r,3*r,.49,height(x,z)+.043)
}
// Keep the pots well inside the panes, with a clear aisle down the middle.
function planter(x,z,y,r,h,color){
  const rim=y+r*1.64
  place(pot,color,x,y+r*.82,z,r,r*1.64,r)
  cyl(color,x,rim-.036,z,r*1.06,.07)
  cyl(0x483526,x,rim,z,r*.93,.01)
  cyl(timber,x,rim+h*.36,z,.016,h*.72)
  for(let i=0;i<7;i++){
    const a=2.4*i,u=x+Math.cos(a)*r*.66,v=z+Math.sin(a)*r*.66
    const top=rim+h*(.38+i*.085)
    beam(timber,[x,top-h*.21,z],[u,top,v],.018)
    place(leaf,greens[i%greens.length],u,top,v,r*.78,r*.62,r*.72,a,.38)
  }
}

function glasshouse(x,z,old=false){
  const base=height(x,z)
  const frame=old?0x755d43:0xfffcf5
  const end=2.18,side=1.22,sill=.16,eave=1.79,ridge=2.94
  const jamb=.56,lintel=2.28
  const shoulder=ridge-(ridge-eave)*jamb/side
  // Glaze the faces individually so the open doorway is clear all the
  // way up to the lintel. The roof and gables share the same pitch.
  const glass=[]
  function pane(a,b,c,d){
    glass.push(...a,...b,...c)
    if(d)glass.push(...a,...c,...d)
  }
  local(x,base,z,0,()=>{
    box(0x544d43,0,.103,0,2*end,.12,2*side)
    box(0xb6a891,0,sill,0,2*end,.023,2*side)
    for(let i=0;i<=8;i++){
      const u=end*(i/4-1)
      const w=i===0||i===8?.083:.044
      for(const s of [-1,1]){
        box(frame,u,(eave+sill)/2,s*side,w,eave-sill,.06)
        beam(frame,[u,eave,s*side],[u,ridge,0],w)
      }
    }
    for(const s of [-1,1]){
      const edge=s*side,j=s*jamb
      pane([-end,sill,edge],[end,sill,edge],[end,eave,edge],[-end,eave,edge])
      pane([-end,eave,edge],[end,eave,edge],[end,ridge,0],[-end,ridge,0])
      for(const y of [sill,eave])box(frame,0,y,edge,4.45,.073,.084)
      // Fixed panels flank the entrance. The opposite end is fully glazed.
      pane([-end,sill,edge],[-end,sill,j],[-end,shoulder,j],[-end,eave,edge])
      for(const u of [-end,end])box(frame,u,(shoulder+sill)/2,j,.074,shoulder-sill,.066)
      box(frame,-end,sill,(edge+j)/2,.077,.073,side-jamb)
    }
    pane([end,sill,-side],[end,sill,side],[end,eave,side],[end,eave,-side])
    pane([end,eave,-side],[end,eave,side],[end,ridge,0])
    pane([-end,lintel,-jamb],[-end,lintel,jamb],[-end,shoulder,jamb],[-end,shoulder,-jamb])
    pane([-end,shoulder,-jamb],[-end,shoulder,jamb],[-end,ridge,0])
    box(frame,end,eave,0,.073,.069,2*side)
    box(frame,end,(ridge+sill)/2,0,.054,ridge-sill,.049)
    box(frame,-end,lintel,0,.084,.071,2*jamb)
    box(frame,-end,(ridge+lintel)/2,0,.049,ridge-lintel,.044)
    box(old?frame:0x8b9497,0,ridge,0,4.53,.083,.089)

    // The white greenhouse has two narrow doors opening onto a round step.
    if(!old){
      cyl(0x928879,-end,.083,0,.58,.083,.49)
      for(const s of [-1,1]){
        const j=s*jamb
        pane([-end,.24,j],[-end-jamb,.24,j],[-end-jamb,lintel,j],[-end,lintel,j])
        box(frame,-end-jamb,1.23,j,.054,2.1,.064)
        for(const y of [.24,.83,lintel])box(frame,-end-jamb/2,y,j,jamb,y===.24?.14:.056,.062)
        box(ink,-end-jamb,1.15,j+s*.052,.023,.135,.033)
        planter(-end-.28,s*.92,.044,.175,s===1?.64:.36,s===1?0xa75b38:0x857460)
        cyl(ink,-1.5,2.36,s*.37,.008,.41)
        oval(white,-1.5,2.09,s*.37,.107)
      }
      // Narrow roof vents and their hinges on the garden-facing slope.
      for(const u of [-1.09,.545]){
        const point=(x,t)=>[x,ridge-(ridge-eave)*t+.045,side*t]
        for(const t of [.08,.51])beam(frame,point(u,t),point(u+.545,t),.042)
        for(const x of [u,u+.545])beam(frame,point(x,.08),point(x,.51),.042)
      }
    }
    for(let i=0;i<9;i++){
      const u=(i%5-2)*.77
      planter(u,i<5?.78:-.78,.172,.184,.48+(i*3%5)*.145,pick([0x98563c,0x5b483d,0x645956]))
    }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(glass,3))
  geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({color:0xb3d9dc,roughness:.23,transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide})
  mesh(geo,mat,x,base,z,false).renderOrder=1
}
function pickets(x,z,n,turn=0,h=.9){
  local(x,0,z,turn,()=>{
    for(let i=0;i<n;i++)box(0x826544,i*.171,h/2+.039,0,.109,h,.049)
    for(let y of [.184,h*.82])box(timber,(n-1)*.0855,y,.049,n*.171,.085,.063)
  })
}
function paving(x,z,w,d){
  const map=texture(256,(c,s)=>{
    c.fillStyle='#8e806d';c.fillRect(0,0,s,s)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      c.fillStyle=pick(['#b7ad98','#c7bca6','#b2a997','#bdb29d'])
      c.fillRect(i*32,j*32,30,30)
    }
  })
  floor(x,z,w,d,map,height(x,z)+.041)
}
function gardenPath(){
  const [door]=garden.find(([,,type])=>type==='french')
  // Continue the orchard path across the lawn, turning towards the
  // French doors as it passes the greenhouse terrace.
  const curve=new T.CubicBezierCurve3(
    new T.Vector3(-.43,0,11.2),new T.Vector3(-.43,0,6.6),
    new T.Vector3(door,0,7.1),new T.Vector3(door,0,4.36)
  )
  const steps=40,width=.61
  const geo=new T.PlaneGeometry(1,1,1,steps)
  for(let i=0;i<=steps;i++){
    const p=curve.getPointAt(i/steps),t=curve.getTangentAt(i/steps)
    for(let j=0;j<2;j++){
      const offset=(.5-j)*width
      geo.attributes.position.setXYZ(i*2+j,p.x-t.z*offset,.035,p.z+t.x*offset)
    }
  }
  geo.computeVertexNormals()
  const map=grain('#b4a78e')
  const ctx=map.image.getContext('2d')
  ctx.fillStyle='#83775f'
  ctx.fillRect(0,0,map.image.width,10)
  map.repeat.y=Math.round(curve.getLength()/width)
  mesh(geo,new T.MeshStandardMaterial({map}),0,0,0,false)
}
// From 2:49 to 3:44 the camera goes from gravel to the raised terrace,
// through the picket gate and along the grass below its stone wall.
function verge(x,z,r){
  const y=height(x,z)
  for(let i=0;i<7;i++){
    const t=rand()*pi*2, u=x+.57*r*Math.cos(t),v=z+.57*r*Math.sin(t)
    beam(0x69543b,[x,y-.08,z],[u,y+.89*r,v],.035)
    place(leaf,pick([0x566638,0x7c833b,0x697e3f,0x4f6535]),u,y+r*(.68+rand()*.36),v,r*.59,r*.57,r*.52,t)
  }
}
function eastEdge(){
  for(let i=0;i<24;i++){
    const z=-4.5+i*.399
    for(let j=0;j<3;j++)place(leaf,pick([0x807b63,0xa2987e,0x68694b,0x898a65]),14.85-.1*j,-.81+j*.345,z+.1*j,.34,.256,.329,rand())
    place(leaf,0x70773a,14.79,.029,z,.271,.113,.394,rand())
  }
  // Coarser grass and a broken line of weeds on both margins of the strip.
  for(let i=0;i<410;i++){
    const z=rand()*16.4-4.2
    const x=i%2?20.35-rand()*.64:15.4+rand()*.56-Math.max(z-4,0)*.293
    const y=height(x,z)
    for(let k=-1;k<=1;k++)
      place(pine,pick([0x889144,0x819342,0x969c52,0x9fa250]),x+.068*k,y+.066,z,.054,.14+.17*rand(),.058,rand(),-.4*k)
  }
  for(let i=0;i<18;i++)verge(21.09+.23*Math.sin(i),-.72+i*.77,.61+rand()*.61)
  for(let i=0;i<10;i++)verge(14.4-i*.303,5.22+i*.782,.59+rand()*.42)
  // From the gravel there is a mesh panel, then a short picket gate
  // at right angles to it. The opening along the house stays clear.
  wireFence([[13.3,-9.51],terraceGate[0]],{topRail:true,mesh:true,h:.927})
  gate(terraceGate,6,.93)
  pickets(14.489,-5.39,21,-pi/2,1.02)
  pickets(14.489,-1.799,23,-pi/2,.601)
  pickets(14.489,2.134,14,-pi/2,1.04)
  pickets(12.232,4.471,14,0,1.04)
  for(const x of [12.13,13.08,14.04])box(0xa9a18b,x,-.078,-4.954,.948,.211,1.065)
  // Retaining boards support the gravel behind the short mesh panel.
  for(let i=0;i<5;i++)box(0x83765c,13.314,-.082-i*.163,-7.525,.111,.167,4.04)
  box(0x8a8065,13.94,-.183,-5.45,1.06,.419,.131)
  const {depth,rise,count}=eastSteps
  for(let i=0;i<count;i++){
    const top=-rise*(i+1),z=terraceGate[0][1]-depth*(i+.5)
    box(0x91876d,13.94,top-.19,z,1.024,.38,depth)
    box(0xb5ab93,13.94,top,z,1.035,.044,depth+.011)
  }
  for(let i=0;i<4;i++)verge(11.85+i*.344,-5.57-.19*i,.57+.102*i)
  // The second picket gate lies down the slope between the birches.
  // Beyond it a short top rail and a field gate meet the outer hedge.
  wireFence([[13.3,-9.51],birchGate[0]],{mesh:true})
  gate(birchGate,7,1.03)
  wireFence([birchGate[1],eastCorner],{mesh:true})
  wireFence([eastCorner,[20.68,-6.91]],{mesh:true})
  gate([[20.68,-6.91],fieldRail[0]],7,.99)
  wireFence(fieldRail,{topRail:true,mesh:true,h:.95})
  for(const [x,z] of [[13.96,-10.47],[17.43,-9.97],[20.54,-5.18]]){
    const y=height(x,z)
    beam(0xc7bda5,[x,y-.15,z],[x+.26,y+5.85,z],.167)
    for(let j=0;j<8;j++){
      const a=j*2.4,u=x+Math.cos(a)*1.18,v=z+Math.sin(a)*1.11
      beam(0x817460,[x+.18,y+2.86+j*.25,z],[u,y+5.74+j*.27,v],.07)
      place(leaf,pick(greens),u,y+6.02+j*.27,v,.81,1.13,.91,a)
    }
  }
}
export function exterior(){
  eastEdge()
  paving(-11.636,.11,.49,7.74)
  paving(0,-4.303,22.681,1.542)
  paving(0,3.982,22.731,.77)
  paving(12.882,.067,3.32,8.941)
  paving(6.078,9.922,6.189,4.3)
  gardenPath()
  hedge([[-11.22,5.56],[-11.22,11.84],[-12.45,12.28],[-13.06,12.45]],1.18)
  for(let i of [-9.62,-6.36,-4.62,1.82,4.51,8.29,10.1])shrub(i,4.579,.397,true)
  for(let i of [7.91,8.92,10.05]){
    cyl(ink,i,.19,-4.119,.247,.377)
    shrub(i,-4.119,.472)
  }
  shrub(11.374,7.73,1.223,true)
  shrub(-9.17,11.054,1.132,true)
  tree(-7.58,10.18,4.433,false,true)
  tree(10.98,11.42,5.059,false,true)
  glasshouse(6.19,10.16)
  cyl(0x827054,-3.588,.214,-8,.863,.408)
  cyl(0x5f594e,-3.588,.431,-8,.87,.071)
  shade(-3.588,-8,2.75,2.76,.43,.023)
  house()
}
function solar(){
  for(let z of [1.06,7.41])for(let j=0;j<10;j++){
    let x=-36.948+j*1.068
    const y=height(x,z)
    box(0xbac1c6,x,y+1.378,z,1.065,.116,3.507,0,0,.619)
    for(let i=0;i<2;i++){
      let t=i-.5
      box(0x293e60,x,y+1.446-t*1.02,z+.048+t*1.426,1.011,.064,1.686,0,0,.619)
      for(let k=-2;k<=2;k++)box(0x516683,x+k*.172,y+1.476-t*1.02,z+.068+t*1.426,.014,.013,1.669,0,0,.619)
    }
    cyl(0x686c6d,x,y+1.105,z-1.204,.055,2.205)
  }
}
// Seen from the meadow at 4:56, then from under the eaves at 5:18–5:27.
// The red door is in the return wall at the west end of the pens.
function shelter(){
  const plank=0x89694d,post=0x5d4435
  box(0x88755e,-4.92,.03,35.3,10.45,.086,4.52)
  box(white,-7.92,1.159,35.76,4.68,2.318,5.43)
  // Follow the underside of the single-pitch roof along the side walls.
  for(let i=0;i<28;i++)
    box(white,-7.92,2.311+i*.00885,38.36-i*.193,4.675,.049+i*.0177,.2)
  box(0x504b42,-7.92,.167,35.76,4.72,.344,5.46)
  for(let x of [-9.14,-7.46]){
    box(timber,x,1.51,38.5,.824,.81,.073)
    box(0x42525b,x,1.51,38.55,.72,.705,.045)
    box(white,x,1.51,38.59,.048,.71,.066)
  }
  box(0xab3226,-5.54,1.084,37.74,.133,2.15,1.12)
  box(ink,-5.45,1.03,38.11,.067,.097,.195)
  box(0x372c26,-2.69,1.35,33.11,5.85,2.7,.14)
  box(white,.221,1.208,35.206,.121,2.414,4.319)
  for(let i=0;i<=7;i++){
    const x=-5.53+i*.812
    box(post,x,1.207,37.25,.12,2.41,.136)
    beam(post,[x,2.25,38.74],[x,2.789,33.07],.114)
    if(i<6){
      for(let j=0;j<5;j++){
        const y=.234+.201*j
        box(pick([plank,0x94775b,0x775842]),x+.407,y,37.298,.75,.144,.073)
        if(i%2===0)box(plank,x,y,35.11,.067,.126,4.2)
      }
    }
  }
  box(post,-2.66,2.23,37.29,5.83,.163,.16)
  box(slate,-5.013,2.625,35.75,11.09,.139,6.12,0,0,.092)
  for(let i=0;i<61;i++)box(0x626863,-10.49+i*.182,2.696,35.75,.049,.036,6.12,0,0,.092)
  box(0x515650,-5.014,2.32,38.79,11.12,.126,.113)
  for(let i=0;i<7;i++)box(0x786142,-6.27+i*.15,.632,38.81,.117,1.22,.06)
  for(let y of [.171,1.13])box(plank,-5.81,y,38.85,1.09,.087,.074)
  for(let z of [37.4,38.85])box(post,.39,.623,z,.114,1.24,.11)
  for(let i=0;i<5;i++)box(plank,.39,.183+i*.217,38.12,.086,.146,1.47)
  shade(-2.72,35.72,7.8,5.7,.61,.079)
  // Corrugated metal store across the paving. Its south-east bay is
  // open to the meadow behind a timber rail (visible at 5:36).
  const metal=0xe5e5da
  box(metal,5.36,1.389,33.58,6.89,2.78,.09)
  box(metal,3.674,1.292,38.604,3.486,2.584,.095)
  for(let x of [1.944,8.78]){
    box(metal,x,1.304,36.083,.105,2.627,5.08)
    for(let i=0;i<=33;i++)box(0xc5c9c1,x,1.311,33.58+i*.151,.146,2.62,.036)
  }
  for(let i=0;i<23;i++)box(0xc5c9c1,1.99+i*.149,1.29,38.673,.045,2.58,.058)
  for(let x of [5.42,7.16,8.79])box(post,x,1.306,38.63,.116,2.6,.124)
  for(let y of [.26,.976])box(plank,7.11,y,38.62,3.45,.123,.11)
  box(0x626d6c,5.36,2.743,36.085,7.593,.133,5.73,0,0,.059)
  for(let i=0;i<43;i++)box(0x798382,1.63+i*.177,2.812,36.085,.046,.027,5.74,0,0,.059)
  box(0xd2d5ce,1.857,1.12,36.08,.093,2.27,2.5)
  box(0x676e6e,1.76,2.276,36.06,.098,.08,4.71)
  box(ink,1.76,1.077,34.97,.091,.111,.169)
  for(let i=0;i<11;i++)for(let j=0;j<2;j++)
    box(0xb5ab96,-5.166+.548*i,.046,37.66+.557*j,.539,.082,.548)
  for(let i=0;i<12;i++)box(0xb7ad97,1.065,.043,32.68+i*.537,.56,.084,.517)
}
function fieldFences(){
  // The workshop and rack close the short southern side of the north
  // meadow. The section along the east entrance lives in eastEdge().
  wireFence(northPerimeter,{spacing:2.62})
  wireFence(treeLine,{mesh:true})
  wireFence(chickenRun,{mesh:true,h:1.19,spacing:2.33})
  wireFence([[8.79,36.05],[9.46,36.05],[9.46,38.92],[8,39.61],[5.19,39.61],[5.19,38.61]],{mesh:true})
  // The grass strip continues down to the forest between the tree
  // belts. A wire return follows the outside of the garden shrubs.
  wireFence([fieldRail[1],...eastHedge,[5,103.7],[-11.9,102],[-15,87],southReturn])
  wireFence([[14.47,4.49],[13.28,8.1],[11.52,14.2],[10.45,24],[8.72,33.66]],{mesh:true})
}
function approach(){
  // The clipped hedge turns back towards the bank before the drive bends.
  hedge(drivewayHedges[0],1.21)
  for(const [x,z,r] of [[-19.93,6.53,1.72],[-18.59,5.09,1.16],[-18.42,3.27,1.34],
       [-18.85,1.19,1.18],[-18.59,-.61,1.02],[-18.26,-2.39,.94],
       [-20.7,-4.38,.85],[-21.56,-7.02,.53],[-19.48,-4.16,.62]])shrub(x,z,r)
  // Outside of the curve, behind the low hedge at the end of the lawn.
  hedge([[-13.06,12.45],...drivewayHedges[1]],1.13)
  for(const [x,z,r] of [[-14.58,13.87,.86],[-15.54,15.16,1.14],[-16.85,16.05,1.59],
       [-18.64,16.27,1.22],[-20.23,16.51,1.53],[-13.21,12.97,.73]])verge(x,z,r)
}
export function grounds(){
  solar()
  glasshouse(-34.151,-3.279,true)
  approach()
  fieldFences()
  for(const [x,z,h] of [[-23.38,-4.18,5],[-29,-5,4.4],[-32,-23,5],[-24,-22,5],[-20.18,-26.78,6],[3,-17,6],[9,-16,9],[-17,17,7],[-12,22,8],[-5,14,7],[4,19,4.6],[9,19,5.1],[-12,35,5],[9.45,38,5]])tree(x,z,h)
  for(let i=0;i<10;i++)verge(11.41-i*.231,13.1+i*1.84,1+rand()*.68)
  for(let i=0;i<16;i++){
    const x=-4.83+i*1.41
    tree(x,-24.77+.72*x-rand()*2.46,3.7+rand()*3.35)
  }
  for(let i=0;i<36;i++){
    const z=13+i*2.55,x=21.02-.067*(z-13)
    tree(x+rand()*1.2,z,3+rand()*3.9)
    verge(x,z,1+rand())
    tree(-19+rand()*4,15+i*2.437,4+rand()*5)
    if(i>14&&i<25){
      tree(-14+rand()*4,15+i*2.31,3+rand()*5)
      tree(-8+rand()*3,15+i*2.31,3+rand()*4)
    }
  }
  for(let i=0;i<89;i++){
    const x=-42+rand()*68
    tree(x,forestEdge(x)+4+rand()*17,8+rand()*6,i%5===0)
  }
  for(let i=0;i<23;i++)verge(-20.2+.48*rand(),-55+i*1.03,.72+rand()*.75)
  for(let i=0;i<7;i++)verge(16.84+.55*i,-10.37+.21*Math.sin(i),.41+.27*rand())
  tree(-8,21,10.48,true)
  tree(9,23,10.48,true)
  paving(-11.8,16.43,4.33,6)
  cyl(white,-9.417,5.822,15.13,.077,11)
  oval(0xbf883a,-9.417,11.418,15.13,.126)
  for(let i=0;i<37;i++){
    const x=-14+rand()*23
    if(Math.abs(x) > 1.9)shrub(x,23+rand()*6,1+rand(),i%3===0)
  }
  for(let i=0;i<12;i++)shrub(-21+rand()*9,-28-rand()*4,1+rand())
  for(let i=0;i<15;i++)verge(-5.97+.35*rand(),43+i*1.88,.86+rand()*.43)
  local(0,height(0,36),0,0,shelter)
}
export function context(){
  for(let i=0;i<12;i++){
    const x=211+rand()*2,z=-61+i*3.27
    place(leaf,pick(greens),x,height(x,z)+1,z,2,2.21,2.52)
    place(leaf,pick(greens),x+4*i,height(x+4*i,-63)+1,-63,2.86,2.73,2.6)
  }
  for(let i=0;i<620;i++){
    const x=rand()*460-122,edge=forestEdge(x),z=edge+4+rand()*(168-edge),r=5+rand()*7
    place(leaf,pick([0x30573b,0x58804c,0x48683f,0x769354]),x,height(x,z)+5,z,r,r*.93,r,rand())
  }
  for(let i=0;i<15;i++)tree(332+rand()*7,-136+rand()*212,4+rand()*6)
  box(0x67a6b8,387,seaLevel-.041,20,134,.34,320)
  for(let i=0;i<370;i++)box(pick([0xb5dad3,0x77b8bd,0x88c3cd]),366+rand()*85,seaLevel+.14,rand()*309-135,.56,.03,1+rand()*9)
  for(let i=0;i<5;i++)tree(-125+i*14,2+i*1.9,6+rand()*3)
}
