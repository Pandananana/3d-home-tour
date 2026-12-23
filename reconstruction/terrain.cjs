// Optional rebuild from Esri Terrain3D. Run with Node 20+ and lerc 4.3.2.
// The viewer only needs the resulting local height samples.
const fs=require('node:fs')
const lerc=require('lerc')
const service='https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer'
const rad=Math.PI/180, lat=54.957195*rad, lon=10.01305*rad
const scale=256*2**16/(2*Math.PI)
const u=(Math.PI+lon)*scale, v=(Math.PI-Math.asinh(Math.tan(lat)))*scale
const m=6378137*Math.cos(lat)/scale, c=Math.cos(20.5*rad), s=Math.sin(20.5*rad)
const tiles=new Map()
async function read(x,y){
  const file='checks/sk/d'+x+'_'+y
  if(!fs.existsSync(file)){
    const response=await fetch(service+'/tile/16/'+y+'/'+x)
    if(!response.ok)throw Error(response.statusText)
    fs.writeFileSync(file,Buffer.from(await response.arrayBuffer()))
  }
  const {pixels,width,height,statistics}=lerc.decode(fs.readFileSync(file))
  if(width!==257||height!==257||statistics[0].minValue< -1)throw Error('Unexpected tile '+file)
  tiles.set(x+','+y,pixels[0])
}
function elevation(x,z){
  const a=u+(c*x+s*z)/m, b=v+(-s*x+c*z)/m
  const data=tiles.get(Math.floor(a/256)+','+Math.floor(b/256))
  const i=Math.floor(b%256)*257+Math.floor(a%256)
  const t=a%1,r=b%1
  const row=j=>data[j]*(1-t)+data[j+1]*t
  return row(i)*(1-r)+row(i+257)*r
}
function profile(left,top,right,bottom,step){
  const rows=[]
  for(let z=top;z<=bottom;z+=step){
    const row=[]
    for(let x=left;x<=right;x+=step)row.push(Math.round(elevation(x,z)*20))
    rows.push(row)
  }
  return {left,top,step,rows}
}
async function main(){
  fs.mkdirSync('checks/sk',{recursive:true})
  await lerc.load()
  for(let x=34590;x<=34592;x++)for(let y=20741;y<=20743;y++)await read(x,y)
  // 5 cm units, in the same rotated frame as the KML and floor plan.
  const site=profile(-50,-74,34,132,2)
  const coast=profile(-136,-144,456,184,8)
  fs.writeFileSync('src/skovkobbel/heights.json',JSON.stringify({site,coast}).replaceAll('],[','],\n[')+'\n')
}
main().catch(error=>{console.error(error);process.exitCode=1})
