# Skovkobbel 2 reconstruction

## Dimensions and orientation

The two drawings in `raw/skovkobbel-2/floorplans/plantegning.jpg` have different scales. Each storey uses the room dimensions and opening positions on its own drawing. The model uses metres. Positive X follows the ridge toward the water, about 20.5° north of east. Positive Z faces the garden. The courtyard is above the house in a desktop overhead floor view.

The ground plan's clear room widths total 21.49 m along the garden. Three partitions of about 12 cm and exterior walls of about 45 cm give a length close to 22.8 m. The 6.64 m interior depth plus the exterior walls gives roughly 7.5 m. These dimensions agree with the 171 m² footprint in [the BBR data shown by Boligsiden](https://www.boligsiden.dk/adresse/skovkobbel-2-6440-augustenborg). The [Nybolig listing](https://www.nybolig.dk/villa/6440/skovkobbel/n210002/n2100020000591) gives 276 m² of living area across both floors. Roof heights, thicknesses and stair rises are estimates.

## Walkthrough evidence

The review covered about 15 minutes of recordings. FFmpeg decoded 9,880 main-house frames, 2,624 outbuilding frames and 14,069 outdoor frames. Frame-to-frame brightness differences were used to select steadier views within half-second windows. The visual pass used continuous one-second contact sheets together with closer inspection of doors, windows, room transitions, landscape features and candidate stills. The [private playback page](../review/skovkobbel.html) uses the chapter times and interpolated camera tracks in `review/skovkobbel.js`.

| Recording | Seconds | Features used |
| --- | --- | --- |
| Main | 0–46 | Utility door, pantry shelving, kitchen worktops, hob and brick serving opening |
| Main | 46–98 | West room cupboards, garden exit, stove, glazed double doors |
| Main | 98–144 | Sea-facing glazing and the brick staircase turning behind the chimney |
| Main | 144–205 | Landing, bedroom, French doors, dormer, bath and shower |
| Main | 205–288 | Service passage, central room and the west rooms reached from the second landing |
| Main | 288–345 | Straight timber staircase, entrance, downstairs bathroom and return to the family room |
| Supporting | 0–26 | Two wide garage doors opening onto a shared floor |
| Supporting | 26–66 | Workshop, side windows, long bench and plant equipment |
| Supporting | 66–88 | Timber store under the adjoining slope |
| Outside | 0–69 | Solar arrays, older greenhouse, orchard, steps beside garage |
| Outside | 69–134 | Yard, workshop doors, open storage, gate and wood shelter |
| Outside | 134–224 | Courtyard façade, east terrace, retaining stones and gable glazing |
| Outside | 224–353 | Meadow, fenced strip, pens, separate metal store and passage back to lawn |
| Outside | 353–471 | Flagpole, dormers, roof collectors, white greenhouse and curved approach |

## Upper floor

The plan marked 1. SAL places the 2.63 m landing beside the 3.93 m central room. The east stairwell wall continues past the chimney to the central room door. The walkthrough at 4∶01–4∶28 and 4∶45–5∶02 shows the three doorways, paired timber rails and straight descent to the hall. The two cutaways use the same stair centreline. Wall thicknesses and the fit between the two drawings are approximate.

The 2.52 m bathroom connects the east landing to the 1.40 m service room. The walkthrough at 3∶08–3∶25 and photo 14 show the dormer radiator, basin and round mirror, corner spa below the courtyard roof light, WC facing the bath and two translucent shower panels. The shower opens toward the basin. The fixture sizes, tap positions and number of jets are estimated. The cutaway shortens the screens and retains the mirror above the cut.

## Grounds

The owner’s KML and map screenshots are in `raw/skovkobbel-2/maps/`. The projection in `skovkobbel.py` uses a local origin near the ridge at 54.957195° N, 10.01305° E. Fitting the 36 KML waypoints to the supplied route image placed this origin at about pixel (641, 510) with about 7.38 pixels per metre. The KML coordinates remain in the source file. The model leaves the property outline hidden. The walking route and position marker are confined to the private video review in `review/outdoor-track.js`. The footage supplies intermediate waypoints around the steps, gates, east field path and return passage between the sheds.

The owner's images and route were compared with [Esri World Imagery around the house](https://www.arcgis.com/home/webmap/viewer.html?center=10.01305,54.957195&level=19&basemap=satellite) and [the wider coastline](https://www.arcgis.com/home/webmap/viewer.html?center=10.015,54.957195&level=17&basemap=satellite). Imagery differs between zoom levels and dates. The current walkthrough takes precedence for structures and equipment. The model uses the maps to estimate the drive bend, field margins, shelter position, tree belts and irregular forest edge. No map tiles are embedded.

### Terrain

[Esri Terrain3D](https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer) supplies ground heights above sea level. [Esri lists the Danish Agency for Climate Data (KDS)](https://doc.arcgis.com/en/data-appliance/2025/maps/terrain.htm) as a source for Denmark. The 257 × 257 elevation tiles at zoom 16 have a shared edge and about 1.37 m between samples at this latitude. This spacing describes the tile grid. The source resolution and vertical accuracy at a given point may differ.

`reconstruction/terrain.cjs` rotates and interpolates the data into the house coordinates, sampling at 2 m around the property and 8 m over the wider coast. It stores 5 cm units in `src/skovkobbel/heights.json`. The model sets the house pad at 20.45 m and uses the same scale vertically and horizontally. The north meadow falls to roughly 15 m, and the nearer south meadow dips to about 18.4 m before rising towards the forest. The terrace, steps, foundations and retaining wall use local adjustments from the footage. The model omits neighbouring houses and some minor paths.

The included height grid supports offline builds. To regenerate it from the project root with Node 20 or later, run the following commands. The script caches the source tiles in the ignored checks folder.

```sh
npm install --prefix checks/sk lerc@4.3.2
NODE_PATH=checks/sk/node_modules node reconstruction/terrain.cjs
```

### Close review of the outside walk

- At 0∶45–1∶18 the camera comes down from the higher western ground beside the workshop. The view through the garage doors at 0∶26 in the supporting recording helps place the workshop corner across the gap. The garage and workshop corners are nearly level in plan, with roughly three metres clear between the side of the workshop and the garage front.
- At 1∶22–2∶06 the closed timber store leads into open bays beneath the workshop roof. Across the paving, the freestanding rack has red slatted ends, braces and a screened wood stack. Its long side follows the oblique roof on the aerial at about 23° to the house ridge.
- At 2∶41–3∶44 the east gate, birches, pickets, stone retaining bank and bushes separate the raised terrace and mown lawn from the grassy strip. The field hedge runs along its outer side. Samples near the middle of the gable give a drop of roughly 0.95 m to the strip.
- At 3∶56–4∶05 and again at 4∶52–5∶54 the camera shows the white shed from opposite sides. The red door opens beside the recessed pens. A paved passage leads past the sliding metal door to the lawn. The open part of the metal shed faces the meadow behind a rail.

Roof dimensions, offsets, pen divisions, planting and fence lines are visual estimates. The model does not establish property boundaries.

### Details of the approaches and enclosures

The opening shot looks down the short flight beside the south wall of the garage towards the gravel. At 1∶03–1∶09 the camera looks down the paved passage beside the workshop. The other flight climbs west beside the garage wall, perpendicular to the passage. The small box with a sloping lid is against the workshop. Riser counts and widths are estimates.

At 1∶41–1∶44 a narrow wooden gate meets an independent post with wire continuing to the red wood store. The fence behind the store follows its diagonal. At 2∶41–3∶20 the panel at the end of the gravel, the short picket gate, the lower gate between trees and the field rail appear from different directions. At 7∶21–7∶32 the drive passes the curved hedge on the solar side and planting beyond the opposite verge.

The mesh beside the pens runs along the rough orchard to the corner visible at 4∶24–4∶51. The model uses the west part of this orchard as the chicken run. Its return to the shelter and the stretches of the north enclosure hidden under trees are inferred from the green areas in the aerial imagery. The coordinates in `src/skovkobbel/layout.js` drive both the ground colours and the fence runs.
