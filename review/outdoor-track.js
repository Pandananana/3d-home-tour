import * as T from 'three'
import {height} from '../src/skovkobbel/terrain.js'
import {walk as kml} from '../src/skovkobbel/site.json'

// The optional hand-traced walk follows the same terrain as the planting.
export function trace(points,color,r){
  const group=new T.Group()
  const path=[]
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],count=Math.ceil(Math.hypot(u-x,v-z))
    for(let j=i===1?0:1;j<=count;j++){
      const a=x+(u-x)*j/count,b=z+(v-z)*j/count
      path.push(new T.Vector3(a,height(a,b)+.18,b))
    }
  }
  const mat=new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false})
  const tube=new T.TubeGeometry(new T.CatmullRomCurve3(path),path.length*2,r,8)
  const line=new T.Mesh(tube,mat)
  line.renderOrder=12;group.add(line)
  return group
}

// Keep the original sketch in site.json. Constrain the displayed line to
// the steps, gates and paving where the video resolves the turns.
export const outdoorTrack=[
  [0,-22.73,-5.82],[3,-22.41,-4.5],[6,-22.28,-1.37],[14,...kml[2]],[16,...kml[3]],[24,-25.2,-5.7],
  [32,...kml[4]],[41,...kml[5]],[54,-22.87,-22.23],[60,-19.87,-23.59],[63,-19.62,-21.41],[68,-19.56,-16.88],[69,...kml[7]],
  [78,...kml[8]],[90,...kml[9]],[104,-8.85,-24.71],[115,...kml[11]],
  [123,...kml[12]],[126,...kml[13]],[133,...kml[14]],[141,...kml[15]],
  [169,...kml[16]],[179,12.07,-3.97],[183,13.12,.8],[187,13.94,-5.42],[190,13.94,-6.72],
  [195,...kml[18]],[206,17.3,.24],[218,15.84,9.91],[240,13.56,34.6],
  [259,...kml[20]],[265,...kml[21]],[286,...kml[22]],[305,-2.7,43.63],
  [313,-3.83,39.97],[318,-4.96,38.21],[323,-.12,38.25],[326,1.08,38.35],
  [329,1.08,36.11],[336,2.23,36.1],[344,1.12,36.1],[353,1.02,31.86],
  [363,-.43,22.1],[370,...kml[28]],[395,...kml[29]],[404,...kml[30]],
  [416,...kml[31]],[443,...kml[32]],[449,...kml[33]],[460,...kml[34]],[470,...kml[35]]
]
export const walk=outdoorTrack.map(([,x,z])=>[x,z])
