import * as T from 'three'
import {batch} from '../drawing.js'
import {ground,upper} from './interior.js'
import {outbuildings} from './outbuildings.js'
import {terrain,height} from './terrain.js'
import {exterior,grounds,context,walk,trace} from './land.js'
export {length,width} from './house.js'

function combine(...parts){
  const group=new T.Group()
  group.add(...parts)
  return group
}
export function buildModels(){
  const home=batch(exterior)
  const house=combine(home.clone(),batch(()=>terrain('house')))
  const site=combine(home,batch(grounds))
  const land=combine(site.clone(),batch(()=>terrain('grounds')))
  const coast=combine(site,batch(()=>{terrain('coast');context()}))
  const path=trace(walk,0xffce22,.227)
  path.name='walk'
  path.visible=false
  land.add(path)
  const roofed=batch(()=>outbuildings(false))
  const cutaway=batch(()=>outbuildings(true))
  return [house,batch(ground),batch(upper),combine(roofed,cutaway),land,coast]
}

// Width and depth refer to the physical model. Azimuth and elevation are radians.
export const views=[
  {x:2.75,y:1.41,z:.5,w:38.5,d:24,az:.52,angle:.49,shadow:27},
  {x:0,y:.52,z:0,w:22.8,d:7.5,az:.164,angle:1.03,shadow:14},
  {x:0,y:.5,z:.24,w:22.5,d:5.62,az:.162,angle:1.14,shadow:14,stops:{
    bath:{angle:.995,span:7.15},
    hall:{angle:1.17,span:9.55}
  }},
  {x:-14.25,y:.64,z:-14.75,w:34.5,d:22.5,az:.52,angle:.69,shadow:22,stops:{
    '3':{angle:.38,span:29,aim:{x:-18.45,y:1.76,z:-15.5},roof:true},
    yard:{angle:.295,span:21,aim:{x:-5.15,y:1.08,z:-19.56},roof:true}
  }},
  {x:-7.5,y:-1.4,z:29.5,w:73,d:195,az:1.52,angle:.79,shadow:117,stops:{
    path:{angle:.39,span:23,aim:{x:15.16,y:.82,z:1.43}},
    shelter:{angle:.231,span:24,aim:{x:-.8,y:.57,z:37.3}},
    meadow:{angle:.32,span:62},
    paddock:{angle:.316,span:56}
  }},
  {x:162,y:-6,z:20,w:583,d:320,az:-.09,angle:.76,shadow:346,stops:{
    '27':{angle:.51,span:196},
    '22':{angle:.49,span:340}
  }}
]
export const route=[
 ['17','The approach',0,-11,.1,5,-.95,'The drive curves around the west gable into the gravel courtyard.'],
 ['2','Courtyard',0,-2,.1,-6.36,-2.81,'Two doors open to the entrance hall and utility room. Four roof windows face the yard.'],
 ['garden','Garden façade',0,-2.88,.1,5.82,-.23,'Two dormers flank the roof collectors. Double doors open onto the lawn.'],
 ['4','Greenhouse',0,6.19,2.03,10.16,-1.04,'The white glasshouse stands on a paved terrace beside the lawn.'],
 ['15','Garden path',0,8.81,.1,5.23,1.14,'A narrow strip of paving follows the house to the sea-facing terrace.'],
 ['8','Sea view',0,12.71,.31,0,1.31,'The tall gable windows look across the field to the water.'],
 ['utility','Utility room',1,-9.36,.53,-2.3,-2.85,'The courtyard entrance leads past a sink into the kitchen.'],
 ['pantry','Pantry',1,-10.09,.63,-.61,-.63,'A small shelved room opens off the utility room.'],
 ['kitchen','Kitchen',1,-6.09,.73,-1.81,.61,'Wooden worktops wrap around the hob and the sink beneath the windows.'],
 ['room','West room',1,-9.29,.34,2.14,-.42,'A row of fitted cupboards faces the garden windows.'],
 ['hatch','Family room',1,-4.31,.38,1.46,.17,'An opening in the brick wall looks back into the tiled kitchen.'],
 ['middle','Sitting room',1,.61,.37,1.87,-.62,'Glazed double doors join the two rooms with wooden floors.'],
 ['living','Living room',1,9.08,.33,1.38,.75,'Five tall panes and a glazed door face the water.'],
 ['stairs','Brick staircase',1,6.09,1.21,-1.12,-2.15,'The stairs turn behind the chimney beside the wood stove.'],
 ['landing','East landing',2,6.158,.42,1.21,.54,'The brick staircase arrives between the bathroom and the east bedroom.'],
 ['bedroom','East bedroom',2,9.17,.42,-.38,.36,'Roof windows on both sides light the room under the ridge.'],
 ['13','French doors',2,10.93,.81,0,1.24,'A metal guard runs across the gable doors above the terrace.'],
 ['bath','Bathroom',2,3.65,.52,-.82,.29,'The corner spa sits under the roof window. The shower faces the wall basin across the aisle.'],
 ['services','Service room',2,1.57,.26,.51,.13,'This narrow space links the bathroom and the central room.'],
 ['center','Central room',2,-.84,.34,-.32,.57,'Roof windows face both the courtyard and the garden.'],
 ['hall','West landing',2,-4.47,.48,-.09,.095,'The straight timber stairs open onto a landing with doors to both west rooms and the central room.'],
 ['west','Dormer room',2,-8.34,.32,1.44,-.41,'The garden dormer projects beyond the line of the eaves.'],
 ['long','Courtyard room',2,-7.77,.24,-1.25,-2.77,'This long room has a gable window and a second window in the roof.'],
 ['entry','Entrance hall',1,-1.64,.32,-2.15,2.87,'The straight timber staircase descends to the tiled hall.'],
 ['shower','Shower room',1,2.42,.61,-1.79,-2.48,'The vanity sits between the toilet and the recessed shower.'],
 ['3','Outbuildings',3,-17.63,.15,-11.4,.82,'Three sets of arched red doors face the gravel yard.'],
 ['garage','Double garage',3,-25.8,.35,-11.55,1.19,'Two wide doors lead into one shared garage.'],
 ['workshop','Workshop',3,-15.15,.6,-20.35,-.44,'A long workbench runs beneath the arched windows.'],
 ['store','Timber store',3,-10.72,.4,-18.1,.74,'A sliding timber door closes off the store alongside the workshop.'],
 ['yard','Open bays and firewood',3,-6.1,.76,-20.56,.52,'The open bays face a diagonal wood shelter across the paving. A gate leads to the meadow.'],
 ['solar','Solar panels',4,-32.25,1,4,-.51,'Two banks of panels stand beside the approach road.'],
 ['meadow','North meadow',4,-1,.28,-39,-2.36,'The timber gate next to the open bays leads into a fenced meadow that slopes downhill.'],
 ['1','House and garden',4,0,6,0,-.91,'The ridge of the house points across farmland towards the water.'],
 ['path','East field path',4,15.75,.36,2,1.11,'Below the stone bank, a grassy strip runs between the garden and the field hedge to the south meadow.'],
 ['21','Flagpole terrace',4,-11.77,.23,16.78,-.16,'A sheltered paved corner sits at the edge of the lawn.'],
 ['19','Orchard',4,-3.46,.35,23.51,-1.09,'Fruit trees and shrubs separate the lawn from the shelters.'],
 ['shelter','Field shelter',4,-.93,.48,37.35,.426,'Slatted pens sit under a deep overhang beside the red door. A paved passage separates them from the metal shed.'],
 ['paddock','South meadow',4,4,.26,77,3.08,'The meadow runs past the fenced chicken run and rises towards the public forest.'],
 ['27','Skovkobbel 2',5,0,7,0,-1.18,'The north meadow slopes away from the courtyard. The public forest borders the south meadow.'],
 ['22','Coastline',5,355,-20,0,.08,'The water is about 350 metres from the house across the neighbouring field.']
].map(stop=>{
  const [,,level,x,y,z]=stop
  if(level===4)stop[4]=y+height(x,z)
  return stop
})
