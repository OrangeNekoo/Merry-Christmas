[简体中文](README.md) · **English**

# Merry Christmas · A gesture-controlled photo album

[Open the live demo](https://orangenekoo.github.io/Merry-Christmas/) · [Download the offline HTML](https://github.com/OrangeNekoo/Merry-Christmas/raw/refs/heads/main/docs/Merry-Christmas.html) · [Browse the source](src/)

Open your palm and the fir branches part to reveal a floating photo album. Move your palm to the right to browse, bring it back to the center to stop, then pinch to enlarge the photo under the white dot.

![Tree view with a lit fir, a gold star, wrapped presents and the controls](media/tree.png)

## Try your own photos

1. [Open the album](https://orangenekoo.github.io/Merry-Christmas/) in a browser. A four-step guide appears on your first visit. Use **?** to replay it. Camera access is optional: the buttons, keyboard and touch controls also work without it.
2. Choose **Upload photos** and select one or more images. Your selection replaces the four demos rather than mixing with them. Choose again to replace the current set. Use the restore arrow or reload the page to return to the demos.
3. Use **language** (a globe on smaller screens) to switch between English and Simplified Chinese. The guide has its own language switch. Your selection stays in place when you switch languages.

**“Upload” opens the device’s file picker.** Images are decoded in the current tab and never sent to GitHub or another server. Sharing the URL does not share your photos. Choose up to 60 files at a time, up to 30 MiB each. JPEG, PNG, WebP, AVIF and GIF support depends on your browser. Animated images become still previews. Unreadable files are skipped; if none load, the previous album stays in place.

| Action | Camera gesture | Manual controls |
| --- | --- | --- |
| Gather the tree | Hold a fist briefly | Choose Tree or press `1`. Drag horizontally to rotate. |
| Open the album | Show one open palm to the camera | Choose Album or press `2`. |
| Browse continuously | Hold the palm dot on the left for previous photos or right for next. Return to center to stop without reversing. | Drag, swipe, tap the arrows or use `←` and `→`. |
| Enlarge a photo | Pinch thumb and index finger | Tap a photo or press `3`. |
| Return to the album | Open your palm again | Tap the enlarged photo or press `Esc`. |
| Music and snowfall | — | Toggle music with the note button or `M`. Use the snowflake to toggle snow. |

![Album view with a golden highlight and a white targeting dot](media/album.png)

![A selected image and the photo navigation controls](media/focus.png)

## How it works

![Browser architecture: inputs, gesture recognition, state, rendering and independent audio synthesis](media/architecture-en.svg)

- **Fir and decorations.** [fir.js](src/fir.js) generates layered branches from a seeded sequence. It stores the base, direction, width, color and branch group of each needle in buffers. The outer foliage receives more light. [shaders.js](src/shaders.js) uses Three.js instancing and GLSL for needles, glass ornaments, metal caps and glowing lights. [gifts.js](src/gifts.js) sweeps ribbon strips along curves to form bows.
- **On-demand rendering.** [app.js](src/app.js) routes gestures, pointer events and keys into one controller. Damped transitions can reverse mid-motion. Once the scene settles, the tree stops requesting frames. Snow uses a separate CSS layer. Canvas 2D projection provides a fallback for browsers without WebGL 2.
- **Hand tracking.** [camera.js](src/camera.js) requests video, not audio. MediaPipe Gesture Recognizer produces gesture categories, 21 hand landmarks and 3D positions on the device, preferably in a worker. [core.mjs](src/core.mjs) checks finger curl, fingertip separation and agreement across frames. Paging depends on **position** in the mirrored preview and dwell time, not motion direction. Centering the hand or losing tracking cancels repeat paging. Minimizing the preview keeps tracking active; the camera button stops the video tracks.
- **Photos and language.** [photos.js](src/photos.js) makes temporary previews one file at a time and releases obsolete Blob URLs. [album.js](src/album.js) spaces cards according to the current image count. [i18n.js](src/i18n.js) supplies the UI translations. The browser remembers language, guide and music preferences, not personal photos.
- **Original score.** [score.js](src/score.js) contains 64 bars and 15 parts of *Snowlights in the Fir*. [orchestra.js](src/orchestra.js) synthesizes the instruments, ensemble and stereo reverb in a separate worker. Web Audio joins the opening to the full 103-second loop. Playback starts after user interaction. No audio recordings are needed.

## Build and publish

Use Node.js 20 or later and npm. The repository includes editable sources, the lockfile, the four original demo images and the gesture model. No additional photo directory, API keys or backend are needed.

```sh
git clone https://github.com/OrangeNekoo/Merry-Christmas.git
cd Merry-Christmas
npm ci
npm run build
npm test
npm start
```

Visit [http://127.0.0.1:4173/](http://127.0.0.1:4173/). After editing the source, run `npm run build` again and refresh the page.

| Entry point | Purpose |
| --- | --- |
| [docs/index.html](docs/index.html) | GitHub Pages entry. Images and recognition components load on demand from the same site's `assets/` directory. Serve over HTTP(S); do not download just this file. |
| [docs/Merry-Christmas.html](docs/Merry-Christmas.html) | Standalone download with web-optimized demo previews, fonts, scripts, WASM, the model and music code. Open it in a browser without a network connection. The original 4K demo images remain in `docs/assets/demo/`. |
| [build.mjs](build.mjs) | Bundles both versions using esbuild. Build before running the tests. |

GitHub Pages uses **Settings → Pages → Deploy from a branch → `main` / `/docs`**. Include rebuilt `docs/` files when committing source changes. Camera access depends on browser and system permissions. If a local file cannot request camera access, use the HTTPS demo or the localhost preview. Visiting the hosted version requests static files from the hosting provider. Personal photos and video frames are not included in those requests.

## Assets and licensing

The four demo images were generated with MiniMax-H3-Image using Christmas scenes without people: a snowy cabin, fireside gifts, a glass ornament and a gingerbread cottage. The project uses [Apache-2.0](LICENSE). Three.js, MediaPipe, Great Vibes and Cormorant Garamond retain their own licenses. Notices are included in the generated HTML. Use photos you have permission to use.
