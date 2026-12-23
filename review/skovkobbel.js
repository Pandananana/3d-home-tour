import * as T from 'three'
import {batch} from '../src/drawing.js'
import {ground,upper} from '../src/skovkobbel/interior.js'
import {buildings} from '../src/skovkobbel/outbuildings.js'
import {terrain} from '../src/skovkobbel/terrain.js'
import {walk,trace,outdoorTrack} from './outdoor-track.js'
import {exterior,grounds} from '../src/skovkobbel/land.js'

// Seconds, local X, local Z. Positions between visual landmarks are estimates.
const videos=[
  {file:'main',chapters:[
    [0,'Courtyard'],[6,'Utility'],[17,'Pantry'],[31,'Kitchen'],[51,'West room'],[65,'Family room'],
    [84,'Sitting room'],[98,'Living room'],[132,'Brick staircase'],[144,'Landing'],[155,'East bedroom'],
    [189,'Bathroom'],[205,'Service room'],[212,'Central room'],[241,'West landing'],[252,'Dormer room'],
    [268,'Courtyard room'],[289,'Timber staircase'],[303,'Hall'],[315,'Shower room'],[336,'Return']
  ],track:[
    [0,-10,-5.7],[5,-10,-3.8],[8,-9.87,-2.44],[15,-9.35,-2.1],[18,-9.17,-.65],
    [22,-9.74,-.6],[26,-9.06,-.63],[30,-8.28,-2.09],[32,-7.49,-2.11],[36,-6.31,-2.03],
    [40,-5.98,-1.83],[43,-6.55,-1.07],[46,-6.48,.82],[50,-7.16,1.92],[54,-8.51,2.02],
    [60,-9.34,2.32],[64,-7.72,2.08],[68,-5.74,1.88],[72,-5.05,1.2],[76,-3.17,1.08],
    [81,-3.32,1.34],[84,-1.96,1.81],[89,.64,1.19],[95,.91,1.84],[98,3.82,1.84],
    [102,7.7,2.04],[108,6.92,1.28],[112,9.7,.83],[117,9.4,-1.19],[123,7.44,-2.68],
    [128,5.06,-2.46],[133,5.18,-1.48],[138,6.88,-1.45],[143,6.91,.33],[148,6.58,1.13],
    [154,7.42,.77],[160,8.9,1.14],[170,10.5,0],[176,10.31,-.17],[184,7.45,.74],
    [188,5.42,.79],[192,4.19,1.69],[197,4.1,-.02],[202,3.76,.56],[206,2.06,.78],
    [211,1.67,.79],[215,.55,.89],[220,.28,-.65],[225,-1.38,-.42],[232,-1.93,-1.39],
    [237,-2.16,.6],[242,-3.39,.71],[247,-4.51,1.21],[252,-6.15,.79],[257,-7.16,1.31],
    [261,-8.15,1.27],[265,-5.93,.74],[268,-5.08,-.08],[273,-6.3,-1.19],[278,-9.2,-1.19],
    [285,-5.14,-.47],[289,-3.755,.22],[296,-3.755,-1.34],[302,-3.755,-2.76],[305,-2.38,-2.26],
    [310,-1.46,-1.78],[315,1.27,-2.75],[319,2.03,-2.46],[325,2.91,-1.14],[329,3.13,-.69],
    [333,1.43,-2.67],[337,-.92,-1.39],[340,-.94,.61],[344,-2.66,1.83]
  ]},
  {file:'outbuildings',chapters:[[0,'Yard'],[10,'Garage'],[25,'Return to yard'],[34,'Workshop'],[52,'Plant'],[66,'Store'],[81,'Doors']],
   track:[[0,-16,-9],[5,-19.2,-14.7],[11,-21.21,-13.38],[16,-25.1,-13.33],[22,-24,-12.12],
     [26,-21.2,-13.38],[32,-15.15,-14.3],[36,-15.15,-16.6],[42,-15.3,-20.1],[47,-14.5,-20.4],
     [54,-15.15,-22.6],[60,-15.3,-19.1],[65,-15.15,-14.6],[68,-10.72,-15.6],[74,-10.72,-17.2],
     [80,-10.72,-14.96],[84,-13.25,-12.4],[88,-14.37,-10.95]]},
  {file:'outside',chapters:[[0,'West gable'],[12,'Solar panels'],[22,'Glasshouse'],[36,'Orchard'],[54,'Steps'],
    [69,'Garage doors'],[76,'Workshop'],[93,'Bays'],[104,'North meadow'],[115,'Wood shelter'],[129,'Courtyard'],
    [169,'Gate'],[179,'Terrace'],[201,'East path'],[236,'Shelter'],[249,'Meadow'],[291,'Return'],
    [314,'Pens'],[327,'Store'],[356,'Lawn'],[369,'Flagpole'],[385,'Garden façade'],[395,'Greenhouse'],
    [415,'East gable'],[438,'Approach'],[453,'Drive']],
    track:outdoorTrack}
]
const $=s=>document.querySelector(s)
const video=$('video'),canvas=$('canvas'),buttons=[...document.querySelectorAll('header button')]
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
const scene=new T.Scene()
const light=new T.DirectionalLight(0xfff5e1,1.7)
light.position.set(-12,18,6)
const outside=new T.Group()
outside.add(batch(exterior),batch(buildings),batch(grounds),batch(()=>terrain('grounds')),trace(walk,0xffcc29,.18))
const models=[batch(ground),batch(upper),batch(()=>{terrain('yard');buildings(true)}),outside]
scene.add(...models,light,new T.HemisphereLight(0xffffff,0xffedda,1.78))
let selection=0,lastLevel=-1,camera
function draw(level){
  lastLevel=level
  const [x,z,w,d]=[[0,0,24,9],[0,.3,24,7],[-14.25,-14.75,36,24],[-8,28,77,200]][level]
  const width=canvas.clientWidth,height=canvas.clientHeight
  const scale=Math.min(width/w,height/d)
  renderer.setSize(width,height,false)
  camera=new T.OrthographicCamera(-width/2/scale,width/2/scale,height/2/scale,-height/2/scale,.1,300)
  camera.position.set(x,130,z)
  camera.up.set(0,0,-1)
  camera.lookAt(x,0,z)
  models.forEach((model,i)=>model.visible=i===level)
  renderer.render(scene,camera)
}
const stamp=t=>Math.floor(t/60)+'∶'+String(Math.floor(t%60)).padStart(2,'0')
function update(){
  const t=video.currentTime
  const {chapters,track}=videos[selection]
  const level=selection?selection+1:t>=140&&t<296?1:0
  if(level!==lastLevel)draw(level)
  const j=track.findLastIndex(([time])=>time<=t)
  const a=track[Math.max(j,0)],b=track[j+1]||a
  const f=(t-a[0])/(b[0]-a[0]||1)
  const at=i=>T.MathUtils.lerp(a[i],b[i],f)
  const point=new T.Vector3(at(1),0,at(2)).project(camera)
  $('#dot').style.left=(1+point.x)*50+'%'
  $('#dot').style.top=(1-point.y)*50+'%'
  const chapter=Math.max(0,chapters.findLastIndex(([time])=>time<=t))
  $('strong').textContent=stamp(t)+' · '+chapters[chapter][1]
  for(let [i,el] of [...$('#chapters').children].entries())el.setAttribute('aria-pressed',i===chapter)
}
function select(i){
  selection=i
  buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j))
  $('section').classList.toggle('wide',i===2)
  video.src='../raw/skovkobbel-2/videos/'+videos[i].file+'.MOV'
  $('#chapters').replaceChildren(...videos[i].chapters.map(([time,name])=>{
    const btn=document.createElement('button')
    btn.textContent=stamp(time)+' '+name
    btn.onclick=()=>{video.currentTime=time}
    return btn
  }))
  update()
}
buttons.forEach((btn,i)=>btn.onclick=()=>select(i))
video.ontimeupdate=video.onseeked=update
new ResizeObserver(()=>{lastLevel=-1;update()}).observe(canvas)
select(0)
