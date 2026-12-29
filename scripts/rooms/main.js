import * as THREE from "three";
import { WebGLPathTracer, GradientEquirectTexture } from "three-gpu-pathtracer";
window.THREE = THREE; let renderer, pt;
window.go = async (name, H, samples, crop = 1) => {
  const S = window.SCENES[name], [w, h] = S.open, sill = S.sill, W = Math.round(H * w / h);
  if (!renderer) { renderer = new THREE.WebGLRenderer({ preserveDrawingBuffer: true, antialias: false }); renderer.setPixelRatio(1); renderer.toneMapping = THREE.NeutralToneMapping; document.body.replaceChildren(renderer.domElement); pt = new WebGLPathTracer(renderer); Object.assign(pt, { bounces: 8, filterGlossyFactor: 0.6, renderDelay: 0, fadeDuration: 0, minSamples: 0, dynamicLowRes: false, rasterizeScene: false, renderScale: 1, multipleImportanceSampling: true }); pt.tiles.set(1, 1); }
  renderer.setSize(W, H); renderer.toneMappingExposure = S.exposure ?? 1;
  const scene = new THREE.Scene(); const sky = new GradientEquirectTexture(); sky.topColor.set(0x9cc8ee); sky.bottomColor.set(0xe9dfce); sky.update(); scene.environment = sky; scene.background = sky; scene.environmentIntensity = S.env ?? 0.9;
  S.build(scene);
  const cam = new THREE.PerspectiveCamera(), d = S.dist ?? 3.2, cy = S.eye ?? 1.5, cx = S.camx ?? 0, near = 0.05, k = near / d;
  cam.position.set(cx, cy, d); cam.near = near; cam.projectionMatrix.makePerspective((-w / 2 - cx) * k, (w / 2 - cx) * k, (sill + h - cy) * k, (sill - cy) * k, near, 100, cam.coordinateSystem); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateProjectionMatrix = () => {}; cam.updateMatrixWorld(true);
  pt.setScene(scene, cam); pt.reset(); const t = performance.now();
  while (pt.samples < samples && performance.now() - t < 170000) { pt.renderSample(); const gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); if (gl.isContextLost()) throw Error("context lost"); await new Promise((r) => setTimeout(r, 0)); }
  window.info = { W, H, samples: pt.samples, ms: Math.round(performance.now() - t) }; return renderer.domElement.toDataURL("image/png");
};
window.ready = true;
