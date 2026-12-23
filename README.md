# Interactive house tours

Open [the home selector](dist/index.html) in a browser with WebGL 2. The selector links to [Skovkobbel 2](dist/skovkobbel-2/index.html) and [Lillebæltvej 6](dist/lillebaeltvej-6/index.html). The back arrow by each address returns to the selector. For a static website, serve the selector and both address directories from the same root.

To share a single offline file, use [Skovkobbel 2.html](dist/Skovkobbel%202.html) or [The Thatched House.html](dist/The%20Thatched%20House.html). Each bundles Three.js and its own model. Skovkobbel also includes the listing photographs. The optional Nybolig link opens the live listing.

For GitHub Pages, publish `dist/index.html`, `dist/lillebaeltvej-6/` and `dist/skovkobbel-2/` together. Each tour displays a loading bar while its `tour.js` downloads and prepares the first view. The selector uses WebP cover images. Skovkobbel loads 480-pixel WebP previews for gallery tiles and tour cards, then loads the full-size WebP when visitors enlarge a photo.

Select the house or **See inside** to open the ground floor. Choose a floor or select the stairs to move between levels. The viewing angle and scale stay the same when you switch floors. At Skovkobbel, cameras mark rooms with listing photos. Select a camera or its room to focus on it. Close the card to return to your previous view.

Drag horizontally to rotate or vertically to tilt the camera all the way overhead. Scroll or pinch to zoom at the pointer or between your fingers. Shift-drag or use two fingers to pan in 3D. Use the reset arrow to reframe the model.

Choose **Guided tour** to visit all the stops. Choose **Photos** at Skovkobbel to browse the full listing gallery. Inside or on the grounds, open **More options** to start a tour from that view. Select a photograph to enlarge it. The left and right arrow keys move through the stops or photos. Escape closes the current dialog or card, resets a moved view, or goes back one step.

## Raw inputs

The private `raw/` folder uses the same address names as the tour URLs. It is ignored by Git. Keep a separate backup of the originals. The reviewed images in `photos/` are sufficient to build both tours.

| Home | Folder | Contents |
| --- | --- | --- |
| Lillebæltvej 6 | `raw/lillebaeltvej-6/` | `videos/main.MOV` and `floorplans/floorplan.pdf` |
| Skovkobbel 2 | `raw/skovkobbel-2/` | `videos/` for main, outbuildings and outside recordings, `floorplans/` for all four plans, `photos/` for 27 original photos and `maps/` for two screenshots and `land.kml` |

## Skovkobbel 2

- The outdoor tour starts close to the main house. The house, courtyard, fields and coastline share one continuous model. Ground floor and Upper floor lower the walls to show the rooms. The model keeps fitted features and omits movable furniture.
- Zoom out or choose **Explore grounds**. Select either building label to move the camera closer. At the outbuildings, **See inside** removes the roofs in place to reveal the workshop, garage and stores.
- Grounds follows the terrain from the north meadow past the east path and field shelter to the forest. Zoom out to see the adjoining fields, forest and sea. Select the **Skovkobbel 2** label to return to the buildings. The compass follows the view and the scale measures horizontal distances on screen.
- The [listing](https://www.nybolig.dk/villa/6440/skovkobbel/n210002/n2100020000591) gives 7,294 m². The 3D model omits the property outline. Photo 26 includes the approximate outline from the listing. Changes in the vegetation show the approximate garden and field margins.
- See [the reconstruction notes](reconstruction/skovkobbel.md) for sources and approximations. The 16-stop tour and gallery use only the 27 supplied listing photos. The family room, sitting room, living room, east bedroom and upstairs bathroom have photo markers. Review image permissions and contents before publishing.

### Private review

Open [the local review](review/skovkobbel.html) after building, with `main.MOV`, `outbuildings.MOV` and `outside.MOV` in `raw/skovkobbel-2/videos/`. Choose Main house, Outbuildings or Outside, then a chapter, or scrub the original video. The dot interpolates between visually identified locations. The outdoor track uses the owner's rough route with the turns at the steps, gates and shelter adjusted from the video. The positions are estimates, especially during turns, stairs and pauses.

## Lillebæltvej 6 · The Thatched House

The plan gives an outside footprint of 19.25 × 8.20 m. The model retains the owner’s 2.5 m eaves height. Both cutaways follow the supplied floor plan, rotated to put the courtyard at the bottom. The walkthrough identifies room uses where the drawing has generic or conflicting labels and shows two additional entrances.

The cutaways shorten walls for visibility. Furniture, roof slopes and landscaping are approximate. The site base does not mark a property boundary. The separate garage is outside the model. See the [reconstruction notes](reconstruction/README.md).

The [local review](review/index.html) uses `raw/lillebaeltvej-6/videos/main.MOV`. The Original and Floor plan buttons switch between the initial model and PDF layout. The arrow shows the phone direction. The estimated track can drift at the landing and dining table. The public tour has 18 captioned stops in 3D. No listing photographs were supplied, so the selector uses a rendered model and the viewer omits the gallery.

## Development

- With Node.js 20.9 or later, run `npm ci`, then `npm run build`. The build uses Sharp to create the WebP images and embeds the source JPEGs in the standalone Skovkobbel file. Building from the checked-in images and local geometry needs no videos or network connection after installation.
- Run `npm test` after building. Playwright uses Chromium or local Chrome on macOS. Set `CHROMIUM_PATH` for a custom executable or run `npx playwright install chromium`. Screenshots go to `checks/`.
- The shared viewer, styles and drawing helpers are in `src/app.js`, `src/style.css` and `src/drawing.js`. Room and stair hit areas in `src/destinations.js` use the cutaway coordinates in metres. Skovkobbel's models, captions and viewpoints live in `src/skovkobbel/`. Lillebæltvej uses `src/model.js` and `src/lillebaeltvej.js`.
- To resize the listing photographs and regenerate the map coordinates from the KML, install FFmpeg and run `python3 reconstruction/skovkobbel.py` from the repository root. The build only includes numbered photos in `src/skovkobbel/listing.json` and the rendered cover `photos/lillebaeltvej-model.jpg`. Video frames are excluded from public builds.
- Keep `raw/`, `review/` and `checks/` private. Recordings include audio, people or location metadata. Only the generated tour pages and home selector are intended for sharing.
