// Hit areas follow the wall lines of each cutaway in model metres.
// Stairs take priority where they overlap a room.
const skovkobbel=[
  [],
  [
    ['up',-4.31,-3.19,-2.75,.2], ['up',5.1,7.6,-2.1,.34],
    ['hatch',-7.62,-2,.1,3.75], ['middle',-2,3.77,-.88,3.75],
    ['living',3.77,11.4,-3.75,3.75]
  ],
  [
    ['down',-4.27,-3.24,-2.5,.14], ['down',5.26,7.52,-1.96,.19],
    ['bath',2.33,4.97,-2.5,3.14], ['bedroom',7.52,11.25,-2.5,2.5]
  ]
]
export const outbuildings=[
    ['garage',-30.6,-21,-15.8,-7.3], ['workshop',-18.3,-12.1,-25,-15.5],
    ['store',-12.1,-9.1,-25,-15.5], ['yard',-8,1.4,-25,-19]
]
const lillebaeltvej=[
  [],
  [['up',-4.16,-.76,-.08,.87]],
  [['down',-4.16,-.76,-.08,.87]]
]
export function destinations(hasGrounds,level){
  return (hasGrounds?skovkobbel:lillebaeltvej)[level]??[]
}
export function hit(areas,{x,z}){
  return areas.find(([,left,right,back,front])=>x>=left&&x<=right&&z>=back&&z<=front)?.[0]
}
