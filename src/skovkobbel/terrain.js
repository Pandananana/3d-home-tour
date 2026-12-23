import * as T from 'three'
import {mesh,rand,texture} from '../drawing.js'
import {northMeadow,chickenRun,rackEnd,yardGate,drive,garageSteps,eastHedge,eastSteps,terraceGate} from './layout.js'
import {site,coast} from './heights.json'

const {lerp,smoothstep,clamp}=T.MathUtils
export const seaLevel=-20.45
export const forestEdge=x=>102-clamp((x-70)*.081,0,20)+3*Math.sin(x*.029)
export const frames={
  yard:[-31.5,-26,3,-3.5,-2.95],
  grounds:[-44,-68,29,127,-10.2],
  coast:[-130,-140,454,180,-23.5]
}
function sample({left,top,step,rows},x,z){
  const u=(x-left)/step,v=(z-top)/step,i=Math.floor(u),j=Math.floor(v)
  const line=row=>lerp(row[i],row[i+1],u-i)
  return lerp(line(rows[j]),line(rows[j+1]),v-j)*.05+seaLevel
}
// Blend the detailed samples into the broader coastal relief. Use separate
// level pads where the DEM smooths across walls, foundations and steps.
export function height(x,z){
  const edge=Math.min(x+49,33-x,z+73,131-z)
  if(edge<=0)return sample(coast,x,z)
  let y=sample(site,x,z)
  if(edge<5)y=lerp(sample(coast,x,z),y,smoothstep(edge,0,5))
  function pad(x0,z0,x1,z1,blend,h=0){
    const dist=Math.max(x0-x,x-x1,z0-z,z-z1)
    if(dist<blend)y=lerp(h,y,smoothstep(dist,0,blend))
  }
  pad(-16,-9,12.1,6,2.7)
  pad(-12,4,9.4,12.4,2)
  pad(-14.2,13,-9.05,19.62,1.7,.33)
  pad(-36.55,-4.7,-31.7,-1.85,1.3,1.94)
  pad(-11.1,32.3,8.9,39.1,2.7,-.82)
  pad(-21.6,-15.88,1.6,-8.1,2.6)
  pad(-30.6,-15.74,-20.42,-7.32,.91)
  pad(-18.4,-25.17,-9.18,-15.32,1.4)
  pad(-9.7,-23.7,1.53,-14.5,3.9)
  pad(-7.55,-25.22+.427*(x+7.52),1.64,-19,3.4)
  // The flat strip beside the workshop continues all the way to its
  // back corner. The uphill flights run across the bank on either side
  // of the garage, leaving the strip and the garage doors clear.
  pad(-21.06,-24.99,-18.18,-15.4,.84)
  pad(-20.15,-7.45,-16.5,-4.96,1.23)
  pad(-9.68,-25.17,-6.71,-23.22,1.28)
  if(x< -19&&x> -26){
    for(const flight of garageSteps){
      const {x:foot,z:middle,width,depth,rise,count}=flight
      const run=depth*count
      const grade=clamp((foot-x-.03)/run,0,1)*count*rise
      pad(foot-run-.77,middle-width/2,foot+.2,middle+width/2,.69,grade)
    }
  }
  // Stop the hillside at the garage foundation in both roof modes.
  pad(-30.52,-15.55,-21.1,-7.44,.22)
  // The terrace ends abruptly at a retaining wall. The lower strip
  // remains open from the birches at the gate to the south meadow.
  pad(10.7,-9.65,13.22,-5.02,.59)
  pad(13.8,-8.94,15.16,-6.97,1,-.819)
  pad(11.4,-5.5,14.54,4.58,.77)
  const {depth,rise,count}=eastSteps
  const z0=terraceGate[0][1],end=z0-depth*count
  pad(13.43,end-.25,14.91,z0-.07,.29,-clamp((z0-z+.424)/depth,0,count+.45)*rise)
  return y
}
function cover(mode,left,top,right,bottom){
  const size=mode==='yard'?1024:2048
  const map=texture(size,(ctx,n)=>{
    ctx.scale(n/(right-left),n/(bottom-top))
    ctx.translate(-left,-top)
    function rect(c,x,z,w,d){ctx.fillStyle=c;ctx.fillRect(x,z,w,d)}
    function path(points){
      ctx.beginPath()
      for(const [x,z] of points)ctx.lineTo(x,z)
    }
    function patch(color,points){
      path(points);ctx.closePath();ctx.fillStyle=color;ctx.fill()
    }
    function track(c,w,points){
      path(points);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
    }
    rect('#bfad6e',left,top,right-left,bottom-top)
    rect('#a99854',-130,-140,112,148)
    rect('#86a254',22,-140,354,245)
    rect('#d0bd82',212,-140,150,122)
    rect('#9ca653',212,-140,50,77)
    for(let x=25;x<350;x+=3.3){
      rect('#354f281c',x,-140,.55,245)
      rect('#faf9bf22',x+.66,-140,.4,245)
    }
    const edge=[]
    for(let x=-130;x<=380;x+=5)edge.push([x,forestEdge(x)])
    patch('#466942',[...edge,[382,180],[-130,180]])
    patch('#dec896',[[332,-140],[347,0],[361,180],[454,180],[454,-140]])
    // Open grass, meadow margins, then the smaller, mown garden.
    patch('#a7b361',[[-20,0],[11,-11],[22,-11],...eastHedge,[5,103.7],[-11.9,102],[-15,87],[-19,72]])
    patch('#86a254',[...eastHedge,[22,103],[22,-1.13]])
    rect('#90a259',-39,-32,39,42.16)
    rect('#9fac5d',-19,-25,36,54)
    patch('#95a854',[...northMeadow,rackEnd,...yardGate.slice().reverse()])
    // Patchy, longer pasture on the low ground.
    for(let i=0;i<6000;i++){
      const x=rand()*35-16,z=rand()*161-57
      if(z> -30&&z<38)continue
      ctx.fillStyle=i%2?'#42521a12':'#e2de8421'
      ctx.beginPath();ctx.ellipse(x,z,rand()*.68,rand()*1.3,rand(),0,2*Math.PI);ctx.fill()
    }
    patch('#83954e',[[-20,13],[-7,16],[-10,33],[-20,38]])
    const margin=[[14.7,-5],[14.9,4],[12.8,9],[11.1,16],[10.6,24],[9,32],[8.6,40]]
    patch('#71924a',[[-11.8,3],[14,3],...margin.slice(1),[-5,38],[-13,29],[-16,19]])
    patch('#788f49',chickenRun)
    for(let z=5;z<29;z+=2.4)rect('#d5ee9426',-11.6,z,22.36,1.18)
    track('#635534',.85,margin)
    track('#695d39',1.42,eastHedge)
    track('#b2ba69',3.2,[[17.5,-6],[17.64,4],[15.3,19],[13.7,39],[7,49],[5.6,65]])
    ctx.lineJoin='round'
    track('#918061',4.45,drive);track('#c7b99f',3.86,drive)
    patch('#d2c5af',[[-21.3,-16.1],[-7,-16],[-1,-14],[4,-12],[13.3,-9.49],[13.3,-5.41],[11.46,-5],[11.46,-3.6],[-15.95,-3.6],[-18,-5.05],[-20.28,-5.05],[-21.27,-7.62]])
    rect('#978f79',-21.06,-24.97,3.03,9.43)
    rect('#aba38b',-9.46,-24.91,1.24,3.16)
    patch('#aba38b',[[-18.48,-25.1],[-8,-25.1],[2.04,-20.1],[1.8,-12],[-11,-12.5],[-11,-15.8],[-18.48,-15.8]])
    for(let i=-18;i<2;i+=.8)for(let j=-24;j< -13;j+=.8){
      if(i< -8||j< -22.9+.43*(i+7))continue
      rect((i+j)%2< -1?'#b8ae96':'#c1b8a1',i,j,.77,.77)
    }
    patch('#8d794e',[[-10.24,33],[8.9,33],[9.4,39.6],[5,40.5],[-5.28,39.7],[-5.28,38.4],[-10.24,38.4]])
    track('#b6a987',.61,[[-.43,11],[-.43,27],[1.02,32],[1.02,38]])
    const img=ctx.getImageData(0,0,n,n),data=img.data
    for(let i=0;i<data.length;i+=4){
      const noise=(rand()-.53)*39
      for(let j=0;j<3;j++)data[i+j]+=noise
    }
    ctx.putImageData(img,0,0)
  })
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping
  return map
}
// Sample more closely at the retaining wall and under the two building
// groups. Reuse the same axes in the private review so the edges line up.
function axis(lo,hi,near,far){
  const a=[]
  for(let t=lo;t<hi;){
    a.push(t)
    t+=t>=near&&t<=far?.25:t>=-68&&t<=127?1:3
  }
  a.push(hi)
  return a
}
// Keep the courtyard and lawn detailed at house scale. Assign their cells
// a finer texture on the same continuous terrain, with shared edge normals.
function coastMaterials(geo,xs,zs,coast){
  const left=-54,top=-43,right=34,bottom=47
  const detail=cover('detail',left,top,right,bottom)
  // Blend the outer strip with the surrounding field at its native scale.
  const ctx=detail.image.getContext('2d')
  const n=detail.image.width
  ctx.resetTransform()
  ctx.save()
  ctx.globalCompositeOperation='destination-out'
  ctx.translate(n/2,n/2)
  const fade=ctx.createLinearGradient(-n/2,0,-n*.36,0)
  fade.addColorStop(0,'black')
  fade.addColorStop(1,'transparent')
  ctx.fillStyle=fade
  for(let side=0;side<4;side++){
    ctx.fillRect(-n/2,-n/2,n,n)
    ctx.rotate(Math.PI/2)
  }
  ctx.restore()
  const [x0,z0,x1,z1]=frames.coast
  const src=coast.map.image
  const sx=src.width/(x1-x0),sz=src.height/(z1-z0)
  ctx.globalCompositeOperation='destination-over'
  ctx.drawImage(src,(left-x0)*sx,(top-z0)*sz,(right-left)*sx,(bottom-top)*sz,0,0,n,n)
  detail.channel=1
  const uv=geo.attributes.uv.clone()
  const original=geo.index.array
  const indices=new Uint32Array(original.length)
  let start=0,end=indices.length
  for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++){
    const x=xs[i],z=zs[j]
    uv.setXY(j*xs.length+i,(x-left)/(right-left),1-(z-top)/(bottom-top))
    if(i===xs.length-1||j===zs.length-1)continue
    const offset=6*(j*(xs.length-1)+i)
    const local=x>=left&&x<right&&z>=top&&z<bottom
    if(local)end-=6
    indices.set(original.subarray(offset,offset+6),local?end:start)
    if(!local)start+=6
  }
  geo.setAttribute('uv1',uv)
  geo.setIndex(new T.BufferAttribute(indices,1))
  geo.addGroup(0,start,0)
  geo.addGroup(end,indices.length-end,1)
  return [coast,new T.MeshStandardMaterial({vertexColors:true,map:detail})]
}
export function terrain(mode){
  const [left,top,right,bottom,base]=frames[mode]
  const xs=axis(left,right,-32,23),zs=axis(top,bottom,-27,41)
  const geo=new T.PlaneGeometry(1,1,xs.length-1,zs.length-1)
  const {position,uv}=geo.attributes
  let k=0
  for(const z of zs)for(const x of xs){
    position.setXYZ(k,x,height(x,z),z)
    uv.setXY(k++,(x-left)/(right-left),1-(z-top)/(bottom-top))
  }
  geo.computeVertexNormals()
  // Hillshade makes the shallow dips legible even in the overhead view.
  // Leave all elevations in metres, with no vertical exaggeration.
  const normal=geo.attributes.normal, colors=new Float32Array(position.count*3)
  for(let i=0;i<position.count;i++){
    const relief=clamp(1-1.52*normal.getX(i)+1.21*normal.getZ(i),.57,1.39)
    colors.fill(relief,3*i,3*i+3)
  }
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  const surface=new T.MeshStandardMaterial({vertexColors:true,map:cover(mode,left,top,right,bottom)})
  mesh(geo,mode==='coast'?coastMaterials(geo,xs,zs,surface):surface,0,0,0,false)
  const sides=new T.BufferGeometry(),vertices=[],indices=[]
  for(const line of [xs.map(x=>[x,top]),xs.map(x=>[x,bottom]),zs.map(z=>[left,z]),zs.map(z=>[right,z])]){
    line.forEach(([x,z],i)=>{
      const n=vertices.length/3
      vertices.push(x,height(x,z),z,x,base,z)
      if(i)indices.push(n-2,n-1,n,n,n-1,n+1)
    })
  }
  sides.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  sides.setIndex(indices);sides.computeVertexNormals()
  mesh(sides,new T.MeshStandardMaterial({color:0xb49a77,side:T.DoubleSide}),0,0,0,false)
}
