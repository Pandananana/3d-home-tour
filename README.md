# The Thatched House

Open [the standalone tour](dist/The%20Thatched%20House.html) in a modern browser with WebGL 2 enabled. The file includes Three.js, the model and 18 photographs. It works offline. Only this HTML file needs to be shared. For web hosting, it can also be served as a static index.html.

Choose an exterior or floor view, then drag to rotate, scroll or pinch to zoom, and Shift-drag or use two fingers to pan. Select a camera to visit that space. Select the photograph to enlarge it. Left and right arrow keys move through the stops. Escape closes a dialog or returns to the floor overview.

## Compare with the original recording

Open [the private walkthrough review](review/index.html) locally in Chrome with the original IMG_8060.MOV in the project root. Use the chapters or the video timeline to revisit a doorway. The Original and Floor plan buttons switch between the initial model and the PDF-based layout. The review aligns the estimated camera track to each view. The arrow shows where the phone was pointing. Do not publish this review or the original video.

## Accuracy and privacy

The plan gives an outside footprint of 19.25 × 8.20 m. The model retains the owner’s 2.5 m eaves height. Both cutaways follow the supplied floor plan, rotated to put the courtyard at the bottom. The walkthrough identifies room uses where the drawing has generic or conflicting labels. It also shows the sitting room and wardrobe entrances missing from the drawing. The PDF marks measurements as indicative.

The cutaways shorten walls for visibility. Furniture, roof slopes and landscaping are approximate. The site base does not mark a property boundary. The separate garage is outside the model. The estimated camera path in the private review can drift at the landing and dining table. See the [reconstruction notes](reconstruction/README.md).

The standalone tour omits the source PDF and its address. Only selected, cropped or colour-adjusted stills from the video are included. The original MOV contains GPS metadata and audio. Keep it private. Review the rooms and personal belongings visible in the photographs before publishing.

## Development

- Run `npm ci` and `npm run build` to regenerate the standalone file from `src/` and `photos/`. No video or network connection is needed to build once the packages are installed.
- Edit `src/model.js` for geometry. X follows the long side, positive Z points toward the front entrance, and each level uses a local Y datum. The camera locations and captions are in `src/app.js`.
- To re-extract the reviewed stills, run `python3 extract.py` with FFmpeg installed and the original IMG_8060.MOV in the project root. Review any changed frames, including reflections, before rebuilding.
- Run `npm test` after building. Playwright uses Chromium or local Chrome on macOS. Set `CHROMIUM_PATH` for a custom executable or run `npx playwright install chromium`. Test screenshots go to `checks/`.
