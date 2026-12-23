import * as T from 'three'
import {batch} from '../drawing.js'
import {ground,upper} from './interior.js'
import {buildings} from './outbuildings.js'
import {terrain,height} from './terrain.js'
import {exterior,grounds,context} from './land.js'
export {length,width} from './house.js'

// All outdoor viewpoints share one terrain. Only the yard buildings
// change when the visitor looks inside the garage and workshop.
export function buildModels(){
  const coast=new T.Group()
  const site=new T.Group()
  const house=batch(exterior)
  const roofed=batch(buildings)
  const open=batch(()=>buildings(true))
  open.visible=false
  site.add(house,roofed,open,batch(grounds))
  coast.add(site,batch(()=>{terrain('coast');context()}))
  coast.userData.setCutaway=cut=>{
    roofed.visible=!cut
    open.visible=cut
  }
  return [coast,batch(ground),batch(upper)]
}

// Width and depth refer to the physical model. Azimuth and elevation are radians.
export const views=[
  {x:.75,y:1.95,z:.9,w:30,d:17.5,az:.43,angle:.56,stops:{
    '4':{angle:.36,span:11.6,aim:{x:6.19,y:1.28,z:10.16}},
    '15':{angle:.87,span:22,aim:{x:1.9,y:.85,z:7}}
  }},
  {x:0,y:.52,z:0,w:22.8,d:7.5,az:.164,angle:1.03,shadow:14},
  {x:0,y:.5,z:.24,w:22.5,d:5.62,az:.162,angle:1.14,shadow:14,stops:{
    bath:{angle:.995,span:7.15}
  }},
  {x:-15.8,y:1.55,z:-16.75,w:32,d:18.8,az:.52,angle:.65,stops:{
    '3':{angle:.38,span:29,aim:{x:-18.45,y:1.76,z:-15.5}}
  }},
  {x:-6,y:-1,z:8,w:94,d:80,az:.24,angle:.89,shadow:54,stops:{
    '27':{angle:.51,span:196},
    '22':{angle:.68,span:500,aim:{x:173,y:-8,z:0}}
  }}
]
export const route=[
 ['17','The approach',0,-11,.1,5,-.95,'The drive curves around the west gable into the gravel courtyard.'],
 ['2','Courtyard',0,-2,.1,-6.36,-2.81,'Two doors open to the entrance hall and utility room. Four roof windows face the yard.'],
 ['4','Greenhouse',0,6.19,2.03,10.16,-1.91,'The white glasshouse stands on a paved terrace beside the lawn.'],
 ['15','Garden path',0,-2.89,.1,4.36,.12,'The path curves across the lawn to the French doors.'],
 ['8','Sea view',0,12.71,.31,0,1.31,'The tall gable windows look across the field to the water.'],
 ['hatch','Family room',1,-4.31,.38,1.46,.17,'An opening in the brick wall looks back into the tiled kitchen.'],
 ['middle','Sitting room',1,.61,.37,1.87,-.62,'Glazed double doors join the two rooms with wooden floors.'],
 ['living','Living room',1,9.08,.33,1.38,.75,'Five tall panes and a glazed door face the water.'],
 ['bedroom','East bedroom',2,9.17,.42,-.38,.36,'Roof windows on both sides light the room under the ridge.'],
 ['bath','Bathroom',2,3.65,.52,-.82,.29,'The corner spa sits under the roof window. The shower faces the wall basin across the aisle.'],
 ['3','Outbuildings',3,-17.63,.15,-11.4,.82,'Three sets of arched red doors face the gravel yard.'],
 ['1','House and garden',4,0,6,0,-.91,'The ridge of the house points across farmland towards the water.'],
 ['21','Flagpole terrace',4,-11.77,.23,16.78,-.16,'A sheltered paved corner sits at the edge of the lawn.'],
 ['19','Orchard',4,-3.46,.35,23.51,-1.09,'Fruit trees and shrubs separate the lawn from the shelters.'],
 ['27','Skovkobbel 2',4,0,7,0,-1.18,'The north meadow slopes away from the courtyard. The public forest borders the south meadow.'],
 ['22','Coastline',4,355,0,0,.08,'The water is about 350 metres from the house across the neighbouring field.']
].map(stop=>{
  const [,,level,x,y,z]=stop
  if(level===4)stop[4]=y+height(x,z)
  return stop
})
