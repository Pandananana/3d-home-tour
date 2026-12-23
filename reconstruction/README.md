# Reconstruction notes

The original phone file at `raw/lillebaeltvej-6/videos/main.MOV` reports 2.22 mm, f/2.2 and 14 mm equivalent in its QuickTime lens metadata. OpenCV decoded 6,252 frames over 208.87 seconds. Pyramidal Lucas–Kanade optical flow tracked corners frame to frame at 960 × 540. A sharpness score selected 836 keyframes at roughly four per second. A preliminary COLMAP reconstruction estimated focal lengths near 437–441 pixels for several stable segments. Interior reconstruction used a shared 438 px focal length at working resolution and added SIFT correspondences and geometric verification.

The private review uses 758 registered camera poses from seven overlapping sections, with duplicate time ranges removed. The pose estimates were aligned by hand using the exterior footprint, gables, windows, doorways and landings. Both views put the courtyard at the bottom. The early rendering uses 73.5 pixels per metre and the new one uses about 70 to fit the extra depth. The review maps the earlier track to the floor plan using the gables, stair ends and partitions. The exterior review uses a schematic outline.

## Floor plan registration

The 1875 × 1463 image in `raw/lillebaeltvej-6/floorplans/floorplan.pdf` was rotated 180° for comparison with the model. The 19.25 m and 8.20 m dimension lines give 80 pixels per metre. In the rotated image, subtract (795.5, 1108.5) for the ground floor or (795.5, 382) for the upper floor, then divide both coordinates by 80 to get model X and Z. Wall positions follow stroke centres. Small drawing irregularities are squared up. The stair and gallery share one opening between floors.

The recording identifies the dining area and upper bedroom despite bathroom labels in the PDF. It also identifies the two bathrooms, study and sitting room. The sitting room and wardrobe openings are estimated from the walkthrough. Furniture and finishes follow the recording.

There is no continuous metric scan. The marker is interpolated between nearby views and can overlap objects, particularly when the phone turns or the view has little parallax. The plan and route share alignment landmarks. Their agreement is a visual consistency check.

For the garden terrace, I projected the visible paving corners onto an estimated ground plane using camera positions from around 00:29–00:31. The original 6.4 × 3.2 m rectangle and 0.95 m path scale with the revised footprint to about 6.16 × 3.28 m and 0.97 m at the rear. These are approximate. The owner confirmed the matching rear dormers and the open sloping lawn at the left end. The amount of fall and the outer edges of the lawn are illustrative.

## Places to compare

| Time | Evidence used |
| --- | --- |
| 00:06–00:15 | Perspective-corrected front window spacing, using the outer corners as anchors |
| 00:26–00:31 | Rear corner, cobbled path, paving pattern and planting around the terrace |
| 00:52–01:01 | Pantry and cupboards just past the utility door |
| 01:33–01:50 | Short passage with neighbouring study and bedroom thresholds |
| 01:55–02:12 | Hall entrance at the foot of the stairs and shower room on the study side |
| 02:12–02:24 | Sitting room opens from the dining area beside the clock |
| 02:30–02:56 | Stair head, gallery rail, gable lounge and door across the landing |
| 02:57–03:29 | Lengthwise bath, glazed door to bedroom and return toward the dressing area |

## Rebuilding

The buyer build only uses the geometry in src/model.js and reviewed stills. To refresh the revised overhead views after edits, run `npm run build` then `node reconstruction/render.mjs`. Run `node reconstruction/check-review.mjs` with Google Chrome installed to test local MOV playback and plan switching.

For a new reconstruction of this specific recording, use a private, empty work directory with subdirectories `frames` and `lines`. Link `input.mov` in that directory to the original recording at `raw/lillebaeltvej-6/videos/main.MOV` in the repository. Scripts use Python 3.12, numpy 2.5.5, opencv-python-headless 5.1.0.95, pycolmap 4.2.1 and matplotlib 3.11.0 or later. Run these scripts from that working directory, pointing SRC at this reconstruction directory. Intermediate frames contain private material.

```sh
python "$SRC/track.py"
python "$SRC/solve.py" db
python "$SRC/solve.py" outside 0 41 2
python "$SRC/enrich.py"
python "$SRC/refine.py" down 33 154 1
python "$SRC/refine.py" up 138 210 1
python "$SRC/refine.py" loft 150 177 1
```

COLMAP can number and scale its reconstructions differently on each run. Check the registered timestamps before using these original segment numbers. The two angular arguments to analyze.py are the reference time in seconds and a heading in degrees from the long axis. Check the generated plan images, then refit the registration constants in align.py if the results changed. Running align.py replaces the review track.

```sh
python "$SRC/analyze.py" outside/0 7 -90 1
python "$SRC/analyze.py" outside/1 37 180
python "$SRC/analyze.py" down/2 42 180
python "$SRC/analyze.py" down/0 81 180
python "$SRC/analyze.py" down/1 137 90
python "$SRC/analyze.py" loft/0 158 0
python "$SRC/analyze.py" up/0 195 0
python "$SRC/sample.py"
python "$SRC/align.py"
```
