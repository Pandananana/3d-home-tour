# Interactive house tours

Open [the home selector](dist/index.html) in a browser with WebGL 2. The selector links to [Skovkobbel 2](dist/skovkobbel-2/index.html) and [Lillebæltvej 6](dist/lillebaeltvej-6/index.html). The back arrow by each address returns to the selector. For a static website, serve the selector and both address directories from the same root.

To share a single offline file, use [Skovkobbel 2.html](dist/Skovkobbel%202.html) or [The Thatched House.html](dist/The%20Thatched%20House.html). Each bundles Three.js, its own model and its photographs. The optional Nybolig link opens the live listing.

Drag to rotate, scroll or pinch to zoom, and Shift-drag or use two fingers to pan. Choose **Photos** to browse the gallery or **Start guided tour** to visit the stops. Select the photograph to enlarge it. Left and right arrow keys move through the stops. Escape closes a dialog or returns to the overview.

## Raw inputs

The private `raw/` folder uses the same address names as the tour URLs. It is ignored by Git. Keep a separate backup of the originals. The reviewed images in `photos/` are sufficient to build both tours.

| Home | Folder | Contents |
| --- | --- | --- |
| Lillebæltvej 6 | `raw/lillebaeltvej-6/` | `videos/main.MOV` and `floorplans/floorplan.pdf` |
| Skovkobbel 2 | `raw/skovkobbel-2/` | `videos/` for main, outbuildings and outside recordings, `floorplans/` for all four plans, `photos/` for 27 original photos and `maps/` for two screenshots and `land.kml` |

## Skovkobbel 2

- Exterior shows the main house and the immediate garden. Ground floor and Upper floor lower the walls to show the rooms. The model keeps fitted features and omits movable furniture.
- Outbuildings shows the workshop, garage and stores. Use **Show interior** to remove the roofs.
- Grounds follows the terrain from the north meadow past the east path and field shelter to the forest. **Walking route** toggles a yellow trace based on the KML and footage. Coast shows the adjoining fields, forest and sea. The compass follows the view and the scale measures horizontal distances on screen.
- The [listing](https://www.nybolig.dk/villa/6440/skovkobbel/n210002/n2100020000591) gives 7,294 m². The tour omits the property outline. Changes in the vegetation show the approximate garden and field margins.
- See [the reconstruction notes](reconstruction/skovkobbel.md) for sources and approximations. The tour contains 13 supplied photographs and 27 selected stills. Some equipment and belongings are visible. Review image permissions and contents before publishing.

### Private review

Open [the local review](review/skovkobbel.html) after building, with `main.MOV`, `outbuildings.MOV` and `outside.MOV` in `raw/skovkobbel-2/videos/`. Choose Main house, Outbuildings or Outside, then a chapter, or scrub the original video. The dot interpolates between visually identified locations. The outdoor track uses the owner's rough route with the turns at the steps, gates and shelter adjusted from the video. The positions are estimates, especially during turns, stairs and pauses.

## Lillebæltvej 6 · The Thatched House

The plan gives an outside footprint of 19.25 × 8.20 m. The model retains the owner’s 2.5 m eaves height. Both cutaways follow the supplied floor plan, rotated to put the courtyard at the bottom. The walkthrough identifies room uses where the drawing has generic or conflicting labels and shows two additional entrances.

The cutaways shorten walls for visibility. Furniture, roof slopes and landscaping are approximate. The site base does not mark a property boundary. The separate garage is outside the model. See the [reconstruction notes](reconstruction/README.md).

The [local review](review/index.html) uses `raw/lillebaeltvej-6/videos/main.MOV`. The Original and Floor plan buttons switch between the initial model and PDF layout. The arrow shows the phone direction. The estimated track can drift at the landing and dining table. The standalone page includes the address and 18 stills.

## Development

- Run `npm ci`, then `npm run build`. Building from the checked-in images and local geometry needs no videos or network connection after installation.
- Run `npm test` after building. Playwright uses Chromium or local Chrome on macOS. Set `CHROMIUM_PATH` for a custom executable or run `npx playwright install chromium`. Screenshots go to `checks/`.
- The shared viewer, styles and drawing helpers are in `src/app.js`, `src/style.css` and `src/drawing.js`. Skovkobbel's models, captions and viewpoints live in `src/skovkobbel/`. Lillebæltvej uses `src/model.js` and `src/lillebaeltvej.js`.
- To regenerate the selected stills locally, install FFmpeg and run `python3 reconstruction/skovkobbel.py` or `python3 extract.py` from the repository root. The Skovkobbel script also regenerates the local map coordinates from the KML. Review changed stills before rebuilding.
- Keep `raw/`, `review/` and `checks/` private. Recordings include audio, people or location metadata. Only the generated tour pages and home selector are intended for sharing.
