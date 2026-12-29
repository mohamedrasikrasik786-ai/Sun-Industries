# Rooms behind the doors

3D pictures of the rooms seen through the open doors and windows (`src/assets/rooms/`), rendered with real light. Not part of the site build.

Copy this folder outside the repo, then `npm i three@0.170.0 three-gpu-pathtracer@0.0.23 three-mesh-bvh@0.7.8 esbuild --legacy-peer-deps` and run `node serve.mjs` (Windows, Chrome, a graphics card; it uses the first minute to warm up). Write `height samples name...` into `job.txt`, for example `1000 700 french`; the picture lands in `r/`. Then `node denoise.cjs r/french.png out.png` from a folder where `sharp` is installed, and save it as a JPG in `src/assets/rooms/`.

- `scenes.js`: each room. `open` is the opening in metres and must keep the shape of the cut-out in `src/assets/wall/pieces.json`.
- `lib.js`: furniture and materials. `main.js`: camera and light. The sun comes from the left, as on the wall outside.
