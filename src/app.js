import {destinations,hit,outbuildings} from './destinations.js'
import * as T from 'three'
import {buildModels,length as houseLength,width as houseWidth,route,views} from '#tour'
const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const icons={
 more:'M5 12h.1m6.9 0h.1m6.9 0h.1',
 camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 tree:'M12 2l7 9h-3l5 7H3l5-7H5zM12 18v4',
 photos:'M5 3h16v15H5zM2 7v14h15M5 15l5-5 4 4 3-3 4 4M16 7a1 1 0 1 0 .1 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 close:'M6 6l12 12M6 18 18 6',
 reset:'M3 11a9 9 0 1 1 1 6M3 4v7h7',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 play:'M5 3 20 12 5 21Z',
 next:'M3 12h18M14 5l7 7-7 7',prev:'M21 12H3M10 5l-7 7 7 7',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
}
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>'
$$('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))

const stops=route.map(([id,name,level,x,y,z,az,note])=>({id,name,level,point:new T.Vector3(x,y,z),az,note}))
const levels=['Exterior','Ground floor','Upper floor','Outbuildings','Grounds']
const photos=LISTING_PHOTOS
const n=stops.length
const firstPhoto=stop=>photos.findIndex(p=>p.stop===stop.id)
$('#photos').hidden=!photos.length
const canvas=$('canvas')
const gallery=$('#gallery'), about=$('#about')
let level=0, current=-1, photo=0, cut=false, guided=false, moved=false
let returnView
// 0, 3 and 4 are camera presets on the same Skovkobbel model.
const onCoast=(l=level)=>views!=null&&(l===0||l===3||l===4)
const indoors=()=>level===1||level===2||cut
const areaList=()=>destinations(views,level)
const stopIndex=id=>stops.findIndex(s=>s.id===id)
const coarse=()=>matchMedia('(pointer: coarse)').matches
let width,height,unit
let renderer,models,camera,scene,sun
const params={x:0,y:0,z:0,az:0,angle:0,zoom:1}
let frame,cameraGoal
const clamp=T.MathUtils.clamp
const mobile=()=>innerWidth<=620 && innerHeight>innerWidth
function init(){
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,stencil:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  camera=new T.OrthographicCamera(-1,1,1,-1,.1,190)
  scene=new T.Scene()
  models=buildModels()
  scene.add(...models)
  scene.add(new T.HemisphereLight(0xf5f8ff,0xffe9ce,1.78))
  sun=new T.DirectionalLight(0xfff0d8,2.04)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.016
  sun.shadow.bias=-.00014
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:15,bottom:-15,near:1,far:70})
  scene.add(sun,sun.target)
  const shade=document.createElement('canvas')
  shade.width=1024;shade.height=640
  const ctx=shade.getContext('2d')
  for(let [blur,a] of [[39,.19],[12,.22]]){
    ctx.filter='blur('+blur+'px)'
    ctx.fillStyle='rgba(53,42,31,'+a+')'
    ctx.fillRect(96,94,832,451)
  }
  const ground=new T.Mesh(new T.PlaneGeometry(32,20),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false}))
  ground.rotation.x=-Math.PI/2
  ground.renderOrder=-10
  scene.add(ground)
  scene.userData.base=ground
  resize()
}
function propertyView(l){
  const {x,y,z,az,angle,w,d}=views[l]
  const rotate=(w>d)===mobile()
  return {x,y,z,zoom:1,angle:mobile()?Math.max(.72,angle):angle,
    az:mobile()?(rotate?-1.4:-.11):az}
}
function propertyScale(l){
  const {w,d}=views[l]
  const {az,angle}=propertyView(l)
  const a=Math.abs(Math.sin(az)),b=Math.abs(Math.cos(az))
  const extent=(d*b+w*a)*Math.sin(angle)+[7,2.8,1.8,2.2,11][l]*Math.cos(angle)
  const space=height-(height<=550?126:mobile()?330:width<1050?277:l===0?260:225)
  return Math.min(width*.9/(w*b+d*a),Math.max(space,150)/extent)
}
function home(){
  if(views){
    const goal=propertyView(level)
    if(onCoast())goal.zoom=propertyScale(level)/baseScale()
    return goal
  }
  return level===0?{x:0,y:1.65,z:-1.75,az:mobile()?.97:.48,angle:mobile()?.59:.39,zoom:1}:
    {x:0,y:.67,z:0,az:mobile()?1.19:.21,angle:mobile()?1.09:.987,zoom:1}
}
function resize(){
  const wasPortrait=width<=620&&height>width
  width=innerWidth;height=innerHeight
  renderer.setSize(width,height,false)
  if(!unit)return navigate(0,true)
  if(wasPortrait!==mobile()){
    stopMotion()
    if(returnView)returnView.params=null
    Object.assign(params,defaultView())
    if(current>=0)return visit(current,true)
    moved=false
  }
  draw()
}
function selectModel(l,inside=false){
  const sameTerrain=onCoast()&&onCoast(l)&&unit
  level=l
  stopMotion()
  if(views&&cut!==inside){
    cut=inside
    models[0].userData.setCutaway(cut)
    renderer.shadowMap.needsUpdate=true
  }
  if(sameTerrain)return
  const index=onCoast()?0:l
  models.forEach((m,i)=>m.visible=i===index)
  if(views){
    const {x,z,w,d}=onCoast()?landBounds:views[l]
    const lighting=views[onCoast()?4:l]
    const r=lighting.shadow
    const base=scene.userData.base
    base.position.set(x,[-23.53,-.31,-2.97][index],z)
    base.scale.set(w/26,d/14,1)
    base.material.opacity=l===2?.45:1
    sun.target.position.set(lighting.x,0,lighting.z)
    sun.position.set(lighting.x-r*.67,r*(index===0?1.45:2),lighting.z+r*.87)
    Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.1,far:r*4})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias=r*.0009
    camera.far=onCoast()?1350:r*9
  }else{
    scene.userData.base.position.set(level?.12:0,[-1.13,-.31,-2.93][level],level?-.12:-1.75)
    scene.userData.base.material.opacity=level===2?.37:1
    const footprint=[[28*houseLength/20,17.5*houseWidth/8],[houseLength,houseWidth],[18.8,4.6]][level]
    scene.userData.base.scale.set(footprint[0]/26,footprint[1]/14,1)
    sun.position.set(-9,l===0?16:28,13)
  }
  renderer.shadowMap.needsUpdate=true
}
function controls(){
  const browsing=current<0
  const floor=level===1||level===2
  $('#browse').hidden=!browsing
  $('#card').hidden=browsing
  $('#tour').hidden=!browsing||level===0
  $('#inside').hidden=level!==0&&(level!==3||cut)
  $('#floors').hidden=!floor
  $('#ground').setAttribute('aria-pressed',level===1)
  $('#upper').setAttribute('aria-pressed',level===2)
  $('#start').hidden=level!==0
  const leave=$('#leave')
  leave.hidden=level===0
  leave.innerHTML=icon('prev')+(level===4?'Back to house':level===3&&!cut?'Back to grounds':'Go outside')
  if(views){
    $('#grounds').hidden=level!==0
    $('#buildings').hidden=!browsing||level!==4
    $('#mapLabels').hidden=$('#compass').hidden=!browsing||level<4
  }
  const roomPhotos=$('#roomPhotos')
  roomPhotos.replaceChildren()
  if(browsing&&floor){
    for(const [i,stop] of stops.entries()){
      if(stop.level!==level||firstPhoto(stop)<0)continue
      const btn=document.createElement('button')
      btn.innerHTML=icon('camera')
      btn.title=stop.name+' photo'
      btn.setAttribute('aria-label',btn.title)
      btn.onclick=()=>focusRoom(i)
      btn.dataset.stop=i
      roomPhotos.append(btn)
    }
  }
  roomPhotos.hidden=!roomPhotos.childElementCount
  $('#hint').hidden=!browsing||moved
  const action=coarse()?'Tap':'Click'
  $('#hint').textContent=!roomPhotos.hidden?action+' a camera for a room photo':
    level===4?'Zoom out to see the coast':floor?'Select stairs to change floors':
    'Drag to rotate  ·  '+(coarse()?'Pinch':'Scroll')+' to zoom'
  clearHover()
  canvas.setAttribute('aria-label',levels[level]+(cut?' interior':'')+'. Use arrow keys to rotate and plus or minus to zoom.')
}
function defaultView(){
  return cut?{...home(),angle:1.04}:home()
}
function navigate(l,instant=false,inside=false){
  const floors=(level===1||level===2)&&(l===1||l===2)
  const outdoorMove=onCoast()&&onCoast(l)
  const old=cameraGoal??params
  const oldScale=floors?baseScale():0
  const oldAngle=old.angle
  const wasInside=indoors()
  current=-1
  guided=false
  selectModel(l,inside)
  if(!floors)moved=false
  controls()
  const goal=defaultView()
  if(outdoorMove){
    animate(goal,instant)
  }else if(floors){
    // Keep the same physical scale so stacked rooms stay aligned.
    const ratio=oldScale/baseScale()
    Object.assign(params,old,{zoom:old.zoom*ratio})
    draw()
  }else{
    Object.assign(params,goal)
    if(!instant){
      params.zoom*=indoors()?.8:wasInside?1.22:.88
      if(indoors())params.angle=Math.min(oldAngle,goal.angle)
    }
    animate(goal,instant)
  }
}
function leave(){
  if(level===3&&cut)navigate(3)
  else navigate(level===3?4:0)
}
function baseScale(){
  if(views)return propertyScale(onCoast()?4:level)
  const compact=mobile()
  const space=height-(height<=550?115:compact?284:height*.25)
  return level===0?Math.min(width/(compact?33:36),space/(compact?27:17)):
    Math.min(width/(compact?16.8:24.4),space/(compact?24.5:12.8))
}
// The closer framing and the entire coastline use the same terrain.
const landBounds={x:162,z:20,w:584,d:320}
function landMinZoom(){
  const {w,d}=landBounds
  const a=Math.abs(Math.sin(params.az)),b=Math.abs(Math.cos(params.az))
  const margin=height<=550?120:mobile()?260:210
  const fit=Math.min(width*.94/(w*b+d*a),(height-margin)/((d*b+w*a)*Math.sin(params.angle)+34))
  return fit/baseScale()
}
function draw(){
  const {x,y,z,az,angle,zoom}=params
  const ct=Math.cos(angle)
  const focus=new T.Vector3(x,y,z)
  const compact=mobile()
  unit=baseScale()*zoom
  const offset=current>=0?(compact?-22:height<=550?-16:-43):height<=550?-8:compact?(onCoast()?-26:level?-8:-26):level===0&&!views?-52:-24
  camera.position.set(Math.sin(az)*ct,Math.sin(angle),Math.cos(az)*ct).multiplyScalar(onCoast()?600:views?views[level].shadow*4:64).add(focus)
  camera.lookAt(focus)
  camera.left=-width/2/unit;camera.right=-camera.left
  camera.top=(height/2+offset)/unit;camera.bottom=(-height/2+offset)/unit
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  $('#reset').hidden=!moved
  for(const button of $('#roomPhotos').children){
    const p=stops[button.dataset.stop].point.clone().project(camera)
    const left=(1+p.x)*width/2,top=(1-p.y)*height/2
    button.hidden=left<18||left>width-18||top<(height<=550?60:80)||top>height-(height<=550?60:130)
    button.style.left=left+'px'
    button.style.top=top+'px'
  }
  if(level===4&&current<0){
    // Project geographic north into the tilted orthographic view.
    const direction=az+20.5*Math.PI/180
    const rotation=Math.atan2(Math.sin(direction),Math.sin(angle)*Math.cos(direction))
    $('#compass svg').style.transform='rotate('+rotation+'rad)'
    const meters=[100,50,20,10,5,2,1,.5,.2].find(m=>m*unit<=(compact?66:103))||.1
    $('#compass b').textContent=meters+' m'
    $('#compass b').style.width=(meters*unit)+'px'
    $$('#mapLabels span').forEach((el,i)=>{
      const p=new T.Vector3(...(i?[395,-20,0]:[65,5,130])).project(camera)
      const left=(1+p.x)*width/2,top=(1-p.y)*height/2
      el.hidden=left<65||left>width-65||top<85||top>height-135
      el.style.left=left+'px'
      el.style.top=top+'px'
    })
    placeBuildings()
  }
}
function placeBuildings(){
  const points=[[0,6,0],[-15,4,-20]].map(xyz=>{
    const p=new T.Vector3(...xyz).project(camera)
    return [(1+p.x)*width/2,(1-p.y)*height/2]
  })
  const wide=params.zoom<.5
  const house=$('#housePin')
  const label=wide?'Skovkobbel 2':'Main house'
  if(house.textContent!==label)house.textContent=label
  const left=points[0][0]<points[1][0]?0:1
  const upper=points[0][1]<points[1][1]?0:1
  const top=height<=550?75:132
  const bottom=height-(height<=550?80:165)
  const lines=$$('#buildings line'),dots=$$('#buildings circle')
  const pins=[house,$('#yardPin')]
  pins.forEach((btn,i)=>{
    const [x,y]=points[i]
    const hidden=wide&&i===1||x<0||x>width||y<0||y>height
    btn.hidden=hidden
    lines[i].style.display=dots[i].style.display=hidden?'none':''
    if(hidden)return
    const dir=i===left?-1:1
    const above=wide||i===upper
    const w=btn.offsetWidth
    const u=clamp(x+dir*(w/2+12),w/2+10,width-w/2-10)
    const v=clamp(y+(above?-1:1)*(height<=550?45:68),top+(above?0:50),bottom-(above||wide?50:0))
    btn.style.left=u+'px'
    btn.style.top=v+'px'
    // Draw both leaders in the layer underneath the opaque buttons.
    for(const [attr,value] of Object.entries({x1:x,y1:y,x2:u,y2:v}))lines[i].setAttribute(attr,value)
    dots[i].setAttribute('cx',x)
    dots[i].setAttribute('cy',y)
  })
}
function stopMotion(){
  cancelAnimationFrame(frame)
  cameraGoal=null
}
function animate(goal,instant=false){
  if(!renderer)return
  const start={...params}
  const end={...start,...goal}
  end.az=start.az+Math.atan2(Math.sin(end.az-start.az),Math.cos(end.az-start.az))
  const duration=instant||matchMedia('(prefers-reduced-motion: reduce)').matches?0:610
  const t=performance.now()
  const move=now=>{
    let a=duration?clamp((now-t)/duration,0,1):1
    let f=a*a*(3-2*a)
    for(let key in end)params[key]=T.MathUtils.lerp(start[key],end[key],f)
    if(a===1)cameraGoal=null
    draw()
    if(a<1)frame=requestAnimationFrame(move)
  }
  stopMotion()
  cameraGoal=end
  move(t)
}
function update(){
  moved=true
  $('#hint').hidden=true
  clearHover()
  stopMotion()
  frame=requestAnimationFrame(draw)
}
function zoom(f,x=width/2,y=height/2){
  const old=params.zoom
  const min=onCoast()?landMinZoom():.55
  params.zoom=clamp(old*f,min,onCoast()?16:6)
  // Keep the point under the mouse or the centre of the pinch stationary.
  const ratio=1-old/params.zoom
  const offset=(camera.top+camera.bottom)*unit/2
  pan((width/2-x)*ratio,(height/2+offset-y)*ratio,baseScale()*old)
  // Scrolling out of either close-up reveals the same pins as Explore grounds.
  if(onCoast()&&level!==4&&current<0&&params.zoom<1.55&&f<1){
    selectModel(4)
    controls()
    update()
  }
  if(onCoast()&&f>1&&old<1&&x===width/2&&y===height/2){
    const t=clamp((params.zoom-old)/(1-old),0,1)
    params.x=T.MathUtils.lerp(params.x,views[4].x,t)
    params.z=T.MathUtils.lerp(params.z,views[4].z,t)
  }
  if(onCoast()&&f<1){
    // As the whole map comes into view, keep both house and sea in frame.
    const recenter=1-clamp((params.zoom-min)/Math.max(Math.min(old,.86)-min,.001),0,1)
    params.x=T.MathUtils.lerp(params.x,landBounds.x,recenter)
    params.z=T.MathUtils.lerp(params.z,landBounds.z,recenter)
  }
}
function pan(dx,dy,scale=baseScale()*params.zoom){
  const a=params.az,b=Math.max(.28,Math.sin(params.angle))
  const {x,z,w,d}=onCoast()?landBounds:views?views[level]:{x:0,z:0,w:level?houseLength:30,d:level?houseWidth:18}
  params.x=clamp(params.x-(dx*Math.cos(a)+dy*Math.sin(a)/b)/scale,x-w/2,x+w/2)
  params.z=clamp(params.z+(dx*Math.sin(a)-dy*Math.cos(a)/b)/scale,z-d/2,z+d/2)
  update()
}
function orbit(dx,dy){
  params.az-=dx*.007
  params.angle=clamp(params.angle+dy*.007,indoors()?.48:onCoast()?.27:.1,Math.PI/2-.0001)
  update()
}
const ray=new T.Raycaster()
function targetAt(e){
  if(current>=0||!renderer||cut)return
  ray.setFromCamera({x:e.clientX/width*2-1,y:1-e.clientY/height*2},camera)
  // The buildings use instanced meshes. Pick the visible surface, then
  // resolve its plan coordinates instead of relying on mesh names.
  const surface=onCoast()
    ?ray.intersectObjects(models[0].children[0].children.filter(group=>group.visible))[0]?.point
    :ray.intersectObject(models[level])[0]?.point
  if(!surface||surface.y<-.3&&level!==2)return
  if(indoors()){
    const id=hit(areaList(),surface)
    if(id&&(actions[id]||photos.some(p=>p.stop===id)))return id
    return
  }
  if(Math.abs(surface.x)<=houseLength/2+.6&&Math.abs(surface.z)<=houseWidth/2+.7)
    return level===0?'inside':'house'
  if(views&&hit(outbuildings,surface))return level===3?'inside':'yardPin'
}
const actions={
  house:['Main house',()=>navigate(0)],
  yardPin:['Outbuildings',()=>navigate(3)],
  inside:['See inside',()=>level===3?navigate(3,false,true):navigate(1)],
  up:['Go upstairs',()=>navigate(2)],
  down:['Go downstairs',()=>navigate(1)]
}
let hoverFrame
function clearHover(){
  cancelAnimationFrame(hoverFrame)
  $('#hover').hidden=true
  canvas.style.cursor=''
}
function hover(e){
  cancelAnimationFrame(hoverFrame)
  if(e.pointerType!=='mouse')return
  hoverFrame=requestAnimationFrame(()=>{
    const id=targetAt(e)
    if(!id)return clearHover()
    const label=$('#hover')
    label.textContent=actions[id]?.[0]??stops[stopIndex(id)].name
    label.hidden=false
    label.style.left=clamp(e.clientX,100,width-100)+'px'
    label.style.top=Math.max(10,e.clientY-55)+'px'
    canvas.style.cursor='pointer'
  })
}
const pointers=new Map()
let tap,lastTap
canvas.onpointerdown=e=>{
  clearHover()
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,e)
  tap=pointers.size===1&&e.button===0&&!e.shiftKey&&!$(':popover-open')?e:null
}
const distance=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return hover(e)
  if(tap&&distance(tap,e)<6)return
  tap=null
  const old=pointers.get(e.pointerId)
  pointers.set(e.pointerId,e)
  const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY
  if(pointers.size===2){
    const other=[...pointers.values()].find(p=>p.pointerId!==e.pointerId)
    zoom(distance(e,other)/Math.max(1,distance(old,other)),(old.clientX+other.clientX)/2,(old.clientY+other.clientY)/2)
    pan(dx/2,dy/2)
  }else if(e.shiftKey||e.buttons===2)pan(dx,dy)
  else orbit(dx,dy)
}
canvas.onpointerup=e=>{
  pointers.delete(e.pointerId)
  if(!tap||distance(tap,e)>=6)return
  tap=null
  let id=targetAt(e)
  // A narrow gap between stair treads can expose the floor underneath.
  if(!id&&e.pointerType==='touch'&&(level===1||level===2)&&current<0){
    for(const [dx,dy] of [[6,0],[-6,0],[0,6],[0,-6]]){
      const near=targetAt({clientX:e.clientX+dx,clientY:e.clientY+dy})
      if(near==='up'||near==='down'){id=near;break}
    }
  }
  if(id){
    lastTap=null
    if(actions[id])actions[id][1]()
    else focusRoom(stopIndex(id))
  }else if(lastTap&&e.timeStamp-lastTap.timeStamp<350&&distance(lastTap,e)<24){
    zoom(1.75,e.clientX,e.clientY)
    lastTap=null
  }else lastTap=e
}
canvas.onpointerleave=clearHover
canvas.onlostpointercapture=canvas.onpointercancel=e=>{
  pointers.delete(e.pointerId)
  tap=null
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>{
  e.preventDefault()
  zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?.055:.0016),-.34,.34)),e.clientX,e.clientY)
}
function counter(i,total){
  return String(i+1).padStart(2,'0')+' / '+total
}
function startVisit(i,tour){
  returnView={level,cut,params:{...(cameraGoal??params)},moved}
  guided=tour
  visit(i)
}
function finish(){
  current=-1
  guided=false
  const saved=returnView
  const changed=saved.level!==level&&!(onCoast()&&onCoast(saved.level))
  selectModel(saved.level,saved.cut)
  moved=saved.moved
  controls()
  animate(saved.params??defaultView(),changed)
}
function focusRoom(i){
  startVisit(i,false)
}
function visit(i,instant=false){
  const stop=stops[i]
  if(stop.level!==level||cut){
    const outdoorMove=onCoast()&&onCoast(stop.level)
    selectModel(stop.level)
    if(!outdoorMove)Object.assign(params,home())
  }
  current=i
  moved=false
  controls()
  $('#card small').textContent=levels[level]+'  ·  '+counter(i,n)
  $('#card h2').textContent=stop.name
  const image=photos[firstPhoto(stop)]
  $('#preview').hidden=!image
  if(image){
    $('#preview img').src=image.thumb??image.src
    $('#preview img').alt=image.title
  }
  $('#card p').textContent=stop.note
  $('.step').hidden=!guided
  $('#finish').setAttribute('aria-label',guided?'Exit guided tour':'Close room')
  $('#finish').title=$('#finish').getAttribute('aria-label')
  const {x,y,z}=stop.point
  if(!guided){
    $('#card small').textContent=levels[level]
    const zoom=Math.min(width/8,(height-145)/7)/baseScale()
    animate({x,z,zoom:clamp(zoom,1.25,6)},instant)
    return
  }
  const ext=level===0
  if(views){
    const preset=views[level].stops?.[stop.id]
    const angle=preset?.angle??[.43,1.02,1.12,.93,.86][level]
    const span=preset?.span??[29,11,10,17,48][level]
    const zoom=Math.min(width/(mobile()?span*.73:span),(height-(mobile()?270:161))/(span*.58))/baseScale()
    const aim=preset?.aim??(ext?{x:x*.76,y:2.53,z:z*.59}:{x,y,z})
    animate({...aim,az:stop.az,angle,zoom},instant)
    return
  }
  if(i===2){
    animate({x:3.8,y:1.38,z:-5.75,az:stop.az,angle:.69,zoom:mobile()?1.78:1.42},instant)
    return
  }
  animate({x:ext?x*.64:x*.87,y:ext?1.82:y,z:ext?z*.46:z*.74,az:stop.az,angle:ext?.47:1.02,zoom:ext?(i?1.56:1.15):(mobile()?1.7:2.05)},instant)
}
let album=photos
function openPhoto(i){
  photo=i
  const {title,src}=album[i]
  $('#lightbox img').src=src
  $('#lightbox img').alt=$('#lightbox h2').textContent=title
  $('#lightbox small').textContent=counter(i,album.length)
  $('#left').hidden=$('#right').hidden=album.length<2
  $('#grid').hidden=true
  $('#lightbox').hidden=false
  if(!gallery.open)gallery.showModal()
}
function grid(){
  album=photos
  if(!$('#grid div').childElementCount)photos.forEach(({title,src,thumb:preview},i)=>{
    const thumb=document.createElement('button')
    thumb.innerHTML='<img alt="" loading="lazy"><span></span>'
    thumb.lastChild.textContent=title
    thumb.firstChild.src=preview??src
    thumb.onclick=()=>openPhoto(i)
    $('#grid div').append(thumb)
  })
  $('#grid').hidden=false;$('#lightbox').hidden=true
  if(!gallery.open)gallery.showModal()
}
$('#start').onclick=$('#tour').onclick=()=>startVisit(stops.findIndex(s=>s.level===level),true)
$('#finish').onclick=finish
$('#inside').onclick=actions.inside[1]
$('#ground').onclick=actions.down[1]
$('#upper').onclick=actions.up[1]
$('#leave').onclick=leave
if(views){
  $('#grounds').onclick=()=>navigate(4)
  $('#housePin').onclick=()=>params.zoom<.5?reset():navigate(0)
  $('#yardPin').onclick=actions.yardPin[1]
}
$('#options').onclick=e=>{if(e.target.closest('button'))$('#options').hidePopover()}
$('#next').onclick=()=>visit((current+1)%n)
$('#prev').onclick=()=>visit((current+n-1)%n)
$('#left').onclick=()=>stepPhoto(-1)
$('#right').onclick=()=>stepPhoto(1)
function stepPhoto(dir){
  openPhoto((photo+album.length+dir)%album.length)
}
$('#preview').onclick=()=>{
  const stop=stops[current]
  album=guided?photos:photos.filter(p=>p.stop===stop.id)
  openPhoto(guided?firstPhoto(stop):0)
}
gallery.onclose=()=>{
  if(!guided||$('#lightbox').hidden)return
  const index=stopIndex(photos[photo].stop)
  if(index>=0&&index!==current)visit(index)
}
$('#photos').onclick=$('#back').onclick=grid
$('#info').onclick=()=>about.showModal()
$$('.exit').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close())
$$('dialog').forEach(el=>el.onclick=e=>{
  if(e.target!==el)return
  let r=el.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()
})
function reset(){
  moved=false
  if(current>=0)visit(current)
  else animate(defaultView())
}
$('#reset').onclick=reset
$('#plus').onclick=()=>zoom(1.23)
$('#minus').onclick=()=>zoom(1/1.23)
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>$('#full').lastChild.textContent=document.fullscreenElement?'Exit full screen':'Full screen'
window.onkeydown=e=>{
  if(about.open||$('#options').matches(':popover-open'))return
  const key=e.key
  let dir=key==='ArrowRight'?1:key==='ArrowLeft'?-1:0
  if(gallery.open){
    if(dir&&!$('#lightbox').hidden)stepPhoto(dir)
    return
  }
  if(!renderer)return
  if(key==='Escape')current>=0?finish():moved?reset():leave()
  if(key==='+'||key==='=')zoom(1.2)
  if(key==='-')zoom(1/1.2)
  if(dir)guided?visit((current+n+dir)%n):orbit(18*dir,0)
  if(key==='ArrowUp'||key==='ArrowDown')orbit(0,key==='ArrowUp'?18:-18)
}
// Let the loading screen paint before the synchronous geometry and WebGL work.
$('#loading span').textContent='Preparing the 3D view…'
requestAnimationFrame(()=>requestAnimationFrame(startViewer))
function startViewer(){
  try{
    init()
    window.addEventListener('resize',resize)
    canvas.addEventListener('webglcontextrestored',resize)
  }catch(error){
    console.error(error)
    renderer=null
    $('aside').hidden=$('footer').hidden=$('#tour').hidden=true
    $('#hint').textContent=photos.length?'3D requires WebGL 2. The photo gallery is still available.':'Open this tour in a browser with WebGL 2 to explore the house.'
    document.body.classList.add('photos-only')
    if(photos.length)grid()
  }finally{
    $('#loading').remove()
  }
}
