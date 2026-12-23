// The same lines set the grass textures and the positions of the fences.
// Coordinates are metres along the ridge (x) and towards the forest (z).
export const drive=[[-134,4],[-103,10],[-75,14],[-44,13],[-30,12.64],[-24,12.39],[-21,12.09],[-19,11.49],[-17,10.32],[-15.5,8.86],[-14.6,7.24],[-14.14,5.34],[-14,-7]]

// The back wall and the short side of the red rack form part of the enclosure.
export const rackEnd=[-7.52+1.76*Math.sin(.408),-23.27-1.76*Math.cos(.408)]
export const rackBack=[rackEnd[0]+9.12*Math.cos(.408),rackEnd[1]+9.12*Math.sin(.408)]
export const yardGate=[[-9.44,-24.85],[-8.21,-24.85]]
export const birchGate=[[15.02,-9.51],[16.3,-9.51]]
export const eastCorner=[20.68,-9.51]
export const northPerimeter=[
  [-18.2,-24.92],[-20.54,-24.92],[-19.55,-31.4],[-20.9,-46.6],[-20.96,-56.8],
  [-8,-57.3],[8.5,-56.8],[22.12,-57],[22.16,-32],[22.12,-12.3],
  eastCorner
]
export const treeLine=[birchGate[0],[10,-12.86],[5.9,-17.72],rackBack]
export const northMeadow=[...northPerimeter,birchGate[1],...treeLine]
export const terraceGate=[[13.3,-5.5],[14.49,-5.5]]
export const eastSteps={depth:.357,rise:.185,count:4}
// The mesh at the west end of the pens returns to the shelter, enclosing
// the rough orchard. Its southern turn is visible at 4:42 in the walk.
export const southReturn=[-9.61,71.83]
export const chickenRun=[
  [-5.64,38.44],[-5.29,38.44],[-5.29,38.8],[-5.01,45.8],[-3.68,52.6],[-3.77,60.5],[-2.72,68.8],
  [-3.32,71.46],southReturn,[-16.9,71.25],[-19.34,67.6],[-19.85,50.1],
  [-20.11,35.3],[-17.93,31.35],[-12.57,31.5],[-10.23,34.6]
]
export const drivewayHedges=[
  [[-38.38,-27.81],[-38.38,9.39],[-30,9.43],[-24.72,9.26],[-22.43,9.01],[-20.91,8.57],[-19.73,7.61]],
  [[-14.25,12.94],[-15.87,14.09],[-18.54,15.02],[-21.16,15.4]]
]
export const fieldRail=[[20.68,-5.53],[20.68,-1.13]]
export const eastHedge=[[21.38,-1.13],[21,18],[18.5,45],[16.3,86],[15,103]]
// Foot of flight, centre line, width, tread depth, riser, count.
// Both flights climb west. The paving between them stays at courtyard level.
export const garageSteps=[
  {x:-21.04,z:-16.74,width:1.95,depth:.37,rise:.174,count:5},
  {x:-20.12,z:-5.83,width:1.18,depth:.355,rise:.168,count:7}
]
