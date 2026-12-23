import * as T from 'three'
import {buildModels,length as houseLength,width as houseWidth,route,views} from '#tour'
const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const icons={
 garage:'M2 21V7l10-5 10 5v14H2M6 21V10h12v11M6 14h12M6 17h12',
 waves:'M2 7q2 3 5 0t5 0t5 0t5 0M2 12q2 3 5 0t5 0t5 0t5 0M2 17q2 3 5 0t5 0t5 0t5 0',
 tree:'M12 2l7 9h-3l5 7H3l5-7H5zM12 18v4',
 home:'M3 11 12 3l9 8v10h-6v-7H9v7H3z',
 ground:'M2 12 12 6l10 6-10 6zM2 16l10 6 10-6M2 8l10-6 10 6',
 upper:'M2 8 12 2l10 6-10 6zM2 12l10 6 10-6M2 16l10 6 10-6',
 photos:'M5 3h16v15H5zM2 7v14h15M5 15l5-5 4 4 3-3 4 4M16 7a1 1 0 1 0 .1 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 close:'M6 6l12 12M6 18 18 6',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 plan:'M3 3h18v18H3zM12 3v6M3 13h9v3m0 3v2M16 13h5',
 reset:'M3 11a9 9 0 1 1 1 6M3 4v7h7',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 orbit:'M4 9c-6 4 2 8 8 8s14-4 8-8M9 5c4-6 8 1 8 7s-4 14-8 7M2 7l3 1-1 3',
 scroll:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',
 play:'M5 3 20 12 5 21Z',
 next:'M3 12h18M14 5l7 7-7 7',prev:'M21 12H3M10 5l-7 7 7 7',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 camera:'M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
}
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>'
$$('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))

const stops=route.map(([id,name,level,x,y,z,az,note])=>({id,name,level,point:new T.Vector3(x,y,z),az,note}))
const levels=$$('nav button')
const n=stops.length
const canvas=$('canvas')
const gallery=$('#gallery'), about=$('#about')
let level=0, current=-1, photo=0, showPins=true
let width,height,unit
let renderer,models,camera,scene,sun
const params={x:0,y:0,z:0,az:0,angle:0,zoom:1}
let frame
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
function propertyView(top=false){
  const {x,y,z,az,angle,w,d}=views[level]
  const rotate=(w>d)===mobile()
  const overhead=rotate?-Math.PI/2:0
  return {x,y,z,zoom:1,angle:top?Math.PI/2-.0001:mobile()?Math.max(.72,angle):angle,
    az:top?overhead:mobile()?(rotate?-1.4:-.11):az}
}
function propertyScale(){
  const {w,d}=views[level]
  const {az,angle}=propertyView()
  const a=Math.abs(Math.sin(az)),b=Math.abs(Math.cos(az))
  const extent=(d*b+w*a)*Math.sin(angle)+[7,2.8,1.8,2.2,11,18][level]*Math.cos(angle)
  const space=height-(height<=550?126:mobile()?322:width<1050?277:225)
  return Math.min(width*.9/(w*b+d*a),Math.max(space,150)/extent)
}
function home(){
  if(views)return propertyView()
  return level===0?{x:0,y:1.65,z:-1.75,az:mobile()?.97:.48,angle:mobile()?.59:.39,zoom:1}:
    {x:0,y:.67,z:0,az:mobile()?1.19:.21,angle:mobile()?1.09:.987,zoom:1}
}
function resize(){
  width=innerWidth;height=innerHeight
  renderer.setSize(width,height,false)
  if(current===-1)changeLevel(level)
  else visit(current,true)
}
function showInterior(cut){
  const [exterior,interior]=models[3].children
  exterior.visible=!cut
  interior.visible=cut
  const btn=$('#roof')
  btn.setAttribute('aria-pressed',cut)
  btn.innerHTML=icon(cut?'garage':'ground')+(cut?'Show roofs':'Show interior')
  renderer.shadowMap.needsUpdate=true
}
function changeLevel(l){
  level=l
  current=-1
  $('#card').hidden=true
  $('#start').hidden=false
  $('#hint').hidden=false
  if(!renderer)return
  models.forEach((m,i)=>{
    m.visible=i===l
    levels[i].setAttribute('aria-pressed',i===l)
  })
  if(views){
    const {x,z,w,d,shadow:r}=views[l]
    const base=scene.userData.base
    base.position.set(x,[-3,-.31,-2.97,-2.98,-10.23,-23.53][l],z)
    base.scale.set(w/26,d/14,1)
    base.material.opacity=l===2?.45:1
    sun.target.position.set(x,0,z)
    sun.position.set(x-r*.67,r*(l===0?1.45:2),z+r*.87)
    Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.1,far:r*4})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias=r*.0009
    camera.far=r*9
    $('#roof').hidden=l!==3
    if(l===3)showInterior(false)
    $('#legend').hidden=l!==4
    $('#walk').hidden=l!==4
  }else{
    scene.userData.base.position.set(level?.12:0,[-1.13,-.31,-2.93][level],level?-.12:-1.75)
    scene.userData.base.material.opacity=level===2?.37:1
    const footprint=[[28*houseLength/20,17.5*houseWidth/8],[houseLength,houseWidth],[18.8,4.6]][level]
    scene.userData.base.scale.set(footprint[0]/26,footprint[1]/14,1)
    sun.position.set(-9,l===0?16:28,13)
  }
  renderer.shadowMap.needsUpdate=true
  cancelAnimationFrame(frame)
  Object.assign(params,home())
  draw()
}
function draw(){
  const {x,y,z,az,angle,zoom}=params
  document.body.classList.toggle('closeup',zoom>1.03||current>=0||Math.abs(x)>1||Math.abs(z-(level?0:-1.75))>1||angle>1.16)
  const ct=Math.cos(angle)
  const focus=new T.Vector3(x,y,z)
  const compact=mobile(),out=level===0
  const space=height-(height<=550?93:compact?234:height*.22)
  let scale=out?Math.min(width/(compact?33:36),space/(compact?27:17)):
    Math.min(width/(compact?16.8:24.4),space/(compact?24.5:12.8))
  if(views)scale=propertyScale()
  unit=scale*zoom
  let offset=current>=0?(compact?-22:height<=550?-16:-43):compact?-18:7
  if(views){
    offset=current>=0?(compact?-25:height<=550?-16:-47):compact?-6:width<1050&&height>550?30:7
    if(level>=3&&current<0)offset+=compact?18:20
  }
  camera.position.set(Math.sin(az)*ct,Math.sin(angle),Math.cos(az)*ct).multiplyScalar(views?views[level].shadow*4:64).add(focus)
  camera.lookAt(focus)
  camera.left=-width/2/unit;camera.right=-camera.left
  camera.top=(height/2+offset)/unit;camera.bottom=(-height/2+offset)/unit
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  $('#top').setAttribute('aria-pressed',angle>1.56)
  if(views){
    $('#compass').hidden=level<4||current>=0
    if(level>=4){
      // Project geographic north into the tilted orthographic view.
      const direction=az+20.5*Math.PI/180
      const rotation=Math.atan2(Math.sin(direction),Math.sin(angle)*Math.cos(direction))
      $('#compass svg').style.transform='rotate('+rotation+'rad)'
      const meters=[100,50,20,10,5,2,1,.5,.2].find(m=>m*unit<=(compact?66:103))||.1
      $('#compass b').textContent=meters+' m'
      $('#compass b').style.width=(meters*unit)+'px'
    }
    $('#mapLabels').hidden=level<4||current>=0
    $('#legend').hidden=level!==4||current>=0
    $$('#mapLabels span').forEach((el,i)=>{
      const coast=compact?[397,-20,68]:[403,-20,0]
      const forest=level===4?[0,7,118]:[192,0,141]
      const p=new T.Vector3(...(i?coast:forest)).project(camera)
      el.hidden=i===1&&level===4
      el.style.left=(1+p.x)*width/2+'px'
      el.style.top=(1-p.y)*height/2+'px'
    })
    return
  }
  const used=[]
  for(let [i,stop] of stops.entries()){
    let el=stop.pin
    el.hidden=!showPins||stop.level!==level||(current!==-1&&current!==i)
    if(el.hidden)continue
    let p=stop.point.clone().project(camera)
    let u=Math.round((1+p.x)*width/2),v=Math.round((1-p.y)*height/2)-27
    // Hide the far side when a solid roof obscures its marker.
    if((i===2&&Math.cos(az)>.18&&angle<.94)||(i===0&&Math.cos(az)<-.18&&angle<.94)||(i===1&&Math.sin(az)<-.25&&angle<.97))el.hidden=true
    if(used.some(([a,b])=>Math.hypot(a-u,b-v)<(compact?30:40)))el.hidden=true
    if(current===i)el.hidden=!showPins
    if(!el.hidden)used.push([u,v])
    el.style.transform='translate('+u+'px,'+v+'px)'
    el.classList.toggle('active',current===i)
  }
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
    draw()
    if(a<1)frame=requestAnimationFrame(move)
  }
  cancelAnimationFrame(frame)
  move(t)
}
function update(){
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(draw)
}
function zoom(f){
  params.zoom=clamp(params.zoom*f,.42,views&&level>=4?34:6)
  update()
}
function pan(dx,dy){
  const a=params.az,b=Math.sin(params.angle)
  const {x,z,w,d}=views?views[level]:{x:0,z:0,w:30,d:18}
  params.x=clamp(params.x-(dx*Math.cos(a)+dy*Math.sin(a)*b)/unit,x-w/2,x+w/2)
  params.z=clamp(params.z+(dx*Math.sin(a)-dy*Math.cos(a)*b)/unit,z-d/2,z+d/2)
  update()
}
function orbit(dx,dy){
  params.az-=dx*.007
  params.angle=clamp(params.angle+dy*.007,views&&level>=4?.17:level?.29:.07,Math.PI/2-.0001)
  update()
}
const pointers=new Map()
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,e)
  update()
}
canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  let old=pointers.get(e.pointerId)
  pointers.set(e.pointerId,e)
  let dx=e.clientX-old.clientX,dy=e.clientY-old.clientY
  if(pointers.size===2){
    let other=[...pointers.values()].find(p=>p.pointerId!==e.pointerId)
    let distance=p=>Math.hypot(other.clientX-p.clientX,other.clientY-p.clientY)
    zoom(distance(e)/Math.max(1,distance(old)))
    pan(dx/2,dy/2)
  }else if(e.shiftKey||e.buttons===2)pan(dx,dy)
  else orbit(dx,dy)
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId)
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?.055:.0016),-.34,.34)))}
function caption(el,i){
  let s=stops[i]
  $(el+' small').textContent=levels[s.level].textContent+'  ·  '+String(i+1).padStart(2,'0')+' / '+n
  $(el+' h2').textContent=s.name
  const img=$(el+' img')
  img.onload=()=>img.classList.toggle('portrait',img.naturalHeight>img.naturalWidth)
  img.src=STILLS[s.id]
  $(el+' img').alt=s.name
}
function visit(i,instant=false){
  const stop=stops[i]
  if(stop.level!==level)changeLevel(stop.level)
  current=i
  $('#start').hidden=$('#hint').hidden=true
  $('#card').hidden=false
  caption('#card',i)
  $('#card p').textContent=stop.note
  if(!renderer){openPhoto(i);return}
  const {x,y,z}=stop.point
  const ext=level===0
  if(views){
    const preset=views[level].stops?.[stop.id]
    if(level===3)showInterior(!preset?.roof)
    const angle=preset?.angle??[.43,1.02,1.12,.93,.86,1.03][level]
    const span=preset?.span??[29,11,10,17,48,380][level]
    const zoom=Math.min(width/(mobile()?span*.73:span),(height-(mobile()?270:161))/(span*.58))/propertyScale()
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
function openPhoto(i){
  photo=i
  caption('#lightbox',i)
  $('#grid').hidden=true
  $('#lightbox').hidden=false
  if(!gallery.open)gallery.showModal()
}
function grid(){
  $('#grid').hidden=false;$('#lightbox').hidden=true
  if(!gallery.open)gallery.showModal()
}
stops.forEach((stop,i)=>{
  if(!views){
    const btn=stop.pin=document.createElement('button')
    btn.className='pin'
    btn.innerHTML=icon('camera')+'<span>'+stop.name+'</span>'
    btn.setAttribute('aria-label',stop.name+' photo stop')
    btn.onclick=()=>current===i?openPhoto(i):visit(i)
    $('#pins').append(btn)
  }
  let thumb=document.createElement('button')
  thumb.innerHTML='<img alt=""><span>'+stop.name+'</span>'
  thumb.firstChild.src=STILLS[stop.id]
  thumb.onclick=()=>openPhoto(i)
  $('#grid div').append(thumb)
})
levels.forEach((b,i)=>b.onclick=()=>changeLevel(i))
$('#start').onclick=()=>visit(level===0?0:stops.findIndex(s=>s.level===level))
$('#finish').onclick=()=>changeLevel(level)
$('#next').onclick=()=>visit((current+1)%n)
$('#prev').onclick=()=>visit((current+n-1)%n)
$('#left').onclick=()=>openPhoto((photo+n-1)%n)
$('#right').onclick=()=>openPhoto((photo+1)%n)
$('#preview').onclick=()=>openPhoto(current)
gallery.onclose=()=>{
  if(current>=0&&!$('#lightbox').hidden&&renderer&&current!==photo)visit(photo)
}
$('#photos').onclick=$('#back').onclick=grid
$('#info').onclick=()=>about.showModal()
$$('.exit').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close())
$$('dialog').forEach(el=>el.onclick=e=>{
  if(e.target!==el)return
  let r=el.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()
})
if(views)$('#labels').remove()
else $('#labels').onclick=()=>{
  showPins=!showPins
  $('#labels').setAttribute('aria-pressed',showPins)
  draw()
}
if(views)$('#roof').onclick=()=>{
  const cut=!models[3].children[1].visible
  showInterior(cut)
  if(current<0)animate({angle:cut?1.04:.57})
  else draw()
}
if(views)$('#walk').onclick=()=>{
  const path=models[4].getObjectByName('walk')
  path.visible=!path.visible
  $('#walk').setAttribute('aria-pressed',path.visible)
  draw()
}
$('#reset').onclick=()=>changeLevel(level)
$('#top').onclick=()=>{
  const portrait=mobile()
  if(params.angle>1.56)current>=0?visit(current):animate(home())
  else {
    if(views){
      const top=propertyView(true),{w,d}=views[level]
      const [u,v]=top.az?[d,w]:[w,d]
      top.zoom=Math.min(width*.9/u,(height-(height<=550?131:mobile()?331:248))/v)/propertyScale()
      animate(top)
      return
    }
    const scale=unit/params.zoom
    const siteZoom=portrait?Math.min(1.45,(height-247)/(scale*28)):Math.min(1.1,height*.76/(scale*17.5))
    animate({...home(),az:portrait?Math.PI/2:0,angle:Math.PI/2-.0001,zoom:level?(portrait?1.04:.98):siteZoom})
  }
}
$('#plus').onclick=()=>zoom(1.23)
$('#minus').onclick=()=>zoom(1/1.23)
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>$('#full').title=document.fullscreenElement?'Exit full screen':'Full screen'
window.onkeydown=e=>{
  if(about.open)return
  const key=e.key
  let dir=key==='ArrowRight'?1:key==='ArrowLeft'?-1:0
  if(gallery.open){
    if(dir&&!$('#lightbox').hidden)openPhoto((photo+n+dir)%n)
    return
  }
  if(!renderer)return
  if(key==='Escape')changeLevel(level)
  if(key==='+'||key==='=')zoom(1.2)
  if(key==='-')zoom(1/1.2)
  if(dir)current===-1?orbit(18*dir,0):visit((current+n+dir)%n)
  if(key==='ArrowUp'||key==='ArrowDown')orbit(0,key==='ArrowUp'?18:-18)
}
try{
  init()
  window.addEventListener('resize',resize)
  canvas.addEventListener('webglcontextrestored',resize)
}catch(error){
  console.error(error)
  renderer=null
  $('#pins').hidden=$('aside').hidden=$('nav').hidden=$('#start').hidden=true
  $('#hint').textContent='3D requires WebGL 2. The photo gallery is still available.'
  document.body.classList.add('photos-only')
  grid()
}
