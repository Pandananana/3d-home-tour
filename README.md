# The Thatched House

Open [the standalone tour](dist/The%20Thatched%20House.html) in a modern browser with WebGL 2 enabled. The file includes Three.js, the model and 18 photographs. It works offline. Only this HTML file needs to be shared. For web hosting, it can also be served as a static index.html.

Choose an exterior or floor view, then drag to rotate, scroll or pinch to zoom, and Shift-drag or use two fingers to pan. Select a camera to visit that space. Select the photograph to enlarge it. Left and right arrow keys move through the stops. Escape closes a dialog or returns to the floor overview.

## Compare with the original recording

Open [the private walkthrough review](review/index.html) locally in Chrome with the original IMG_8060.MOV in the project root. Use the chapters or the video timeline to revisit a doorway. The Original and Revised buttons show the same estimated camera track over the two model versions. The arrow shows where the phone was pointing. Do not publish this review or the original video.

## Accuracy and privacy

The main structure uses the supplied 20 × 8 m footprint and 2.5 m eaves. The model is an interpretation of the walkthrough. The revised layout uses an estimated camera path from the full recording. Seven separately reconstructed sections were manually aligned to the building. The estimated path can drift, particularly at the landing and beside the dining table. This visual check does not certify dimensions. See [reconstruction notes](reconstruction/README.md). Internal dimensions, door positions, the extent of the gallery, roof height, unseen elevations and outdoor features are estimates. The cutaways shorten walls for visibility. The site base is decorative and does not mark a property boundary. The separate garage is outside the model.

Only selected, cropped or colour-adjusted stills from the video are included. The original MOV contains GPS metadata and audio. Keep it private. Review the rooms and personal belongings visible in the photographs before publishing.

## Development

- Run `npm ci` and `npm run build` to regenerate the standalone file from `src/` and `photos/`. No video or network connection is needed to build once the packages are installed.
- Edit `src/model.js` for geometry. X follows the long side, positive Z points toward the front entrance, and each level uses a local Y datum. The camera locations and captions are in `src/app.js`.
- To re-extract the reviewed stills, run `python3 extract.py` with FFmpeg installed and the original IMG_8060.MOV in the project root. Review any changed frames, including reflections, before rebuilding.
- Run `npm test` after building. Playwright uses Chromium or local Chrome on macOS. Set `CHROMIUM_PATH` for a custom executable or run `npx playwright install chromium`. Test screenshots go to `checks/`.
