// "See it on your car" AR for the Shop section. Loaded only when someone taps "AR".
// Builds a real-size GLB of the emblem (current color + size) from the STL, then hands it to
// <model-viewer> (vendored), which opens iPhone/iPad AR Quick Look or Android WebXR AR.
import * as THREE from './vendor/three/three.module.min.js';
import { GLTFExporter } from './vendor/three/GLTFExporter.js';

const THICKNESS_MM = 4;

// iOS Safari (and iOS browsers built on it) open .usdz in AR Quick Look; Android Chrome has WebXR AR.
async function arSupport() {
  if (document.createElement('a').relList?.supports?.('ar')) return 'ios';
  try { if (navigator.xr && await navigator.xr.isSessionSupported('immersive-ar')) return 'android'; } catch (e) { /* no WebXR */ }
  return null;
}

let sheet = null, mv = null, glbKey = '', glbUrl = '';

function buildSheet() {
  sheet = document.createElement('div');
  sheet.className = 'arsheet';
  sheet.hidden = true;
  sheet.innerHTML = `
    <div class="arbox" role="dialog" aria-modal="true" aria-labelledby="ar-title">
      <button type="button" class="arx" aria-label="Close">×</button>
      <span class="tag"><span>Augmented reality</span></span>
      <h3 id="ar-title">See it on your car</h3>
      <p class="ar-what" id="ar-what"></p>
      <div class="ar-prev" id="ar-prev"><p class="ar-status" id="ar-status">Preparing your emblem…</p></div>
      <ol class="ar-steps" id="ar-steps">
        <li>Stand 2 to 3 ft (about 1 m) from your tailgate or door.</li>
        <li>Point the camera at the panel and move the phone slowly side to side until the emblem appears on it.</li>
        <li>Drag to slide it into place. It stays at real size, so what you see is what you'll get.</li>
      </ol>
      <p class="ar-tip">Shiny paint can be hard for phones to lock onto. If it won't stick, a garage door or wall works for judging the size.</p>
      <button type="button" class="btn ar-go" id="ar-go" disabled><span>Open camera</span></button>
    </div>`;
  document.body.appendChild(sheet);
  const close = () => { sheet.hidden = true; document.body.classList.remove('arlock'); };
  sheet.querySelector('.arx').addEventListener('click', close);
  sheet.addEventListener('click', (e) => { if (e.target === sheet) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) close(); });
  sheet.querySelector('#ar-go').addEventListener('click', () => mv && mv.activateAR());
}

// A real-size model in meters (glTF units): face toward +Z, back on z=0, so it sits flat on a wall.
async function makeGlb({ viewerModule, stl, color, widthMm }) {
  const { loadEmblem } = await import(viewerModule);
  const { geo, size } = await loadEmblem(stl);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.78, metalness: 0 });
  const mesh = new THREE.Mesh(geo, mat);
  const s = widthMm / size.x / 1000;
  mesh.scale.set(s, s, THICKNESS_MM / (size.z || THICKNESS_MM) / 1000);
  const scene = new THREE.Scene(); scene.add(mesh);
  const glb = await new GLTFExporter().parseAsync(scene, { binary: true });
  mat.dispose();
  return URL.createObjectURL(new Blob([glb], { type: 'model/gltf-binary' }));
}

export async function open(opts) {
  if (!sheet) buildSheet();
  const status = sheet.querySelector('#ar-status');
  const go = sheet.querySelector('#ar-go');
  const what = sheet.querySelector('#ar-what');
  const steps = sheet.querySelector('#ar-steps');
  const tip = sheet.querySelector('.ar-tip');
  what.innerHTML = `${opts.colorName} · ${opts.label} <small>(${Math.round(opts.widthMm)} × ${Math.round(opts.heightMm)} mm)</small>`;
  sheet.hidden = false; document.body.classList.add('arlock');
  go.focus({ preventScroll: true });

  const support = await arSupport();
  if (!support) {
    status.hidden = false;
    status.textContent = 'AR works on iPhone, iPad and most Android phones. Open bikeemblem.com on your phone and tap AR.';
    steps.hidden = true; tip.hidden = true; go.hidden = true; if (mv) mv.hidden = true;
    return;
  }
  steps.hidden = false; tip.hidden = false; go.hidden = false;

  const key = `${opts.color}|${opts.widthMm.toFixed(2)}`;
  if (key === glbKey && mv) { go.disabled = false; return; }
  go.disabled = true; status.hidden = false; status.textContent = 'Preparing your emblem…';
  try {
    const [, url] = await Promise.all([import('./vendor/model-viewer/model-viewer.min.js'), makeGlb(opts)]);
    if (!mv) {
      mv = document.createElement('model-viewer');
      mv.setAttribute('ar', '');
      mv.setAttribute('ar-modes', 'webxr quick-look');
      mv.setAttribute('ar-placement', 'wall');      // stick it on a vertical surface, back flat against it
      mv.setAttribute('ar-scale', 'fixed');          // true size: no pinch-to-resize in AR
      mv.setAttribute('camera-controls', '');
      mv.setAttribute('auto-rotate', '');
      mv.setAttribute('camera-orbit', '-20deg 80deg auto');
      mv.setAttribute('shadow-intensity', '0.6');
      mv.setAttribute('interaction-prompt', 'none');
      mv.setAttribute('alt', 'BikeEmblem 3D model');
      const hide = document.createElement('span'); hide.slot = 'ar-button'; hide.hidden = true; mv.appendChild(hide);
      mv.addEventListener('ar-status', (e) => {
        if (e.detail.status === 'failed') { status.hidden = false; status.textContent = "Couldn't start AR on this phone. Try Chrome (Android) or Safari (iPhone)."; }
      });
      sheet.querySelector('#ar-prev').appendChild(mv);
    }
    mv.hidden = false;
    await new Promise((res, rej) => {
      const ok = () => { mv.removeEventListener('error', bad); res(); };
      const bad = (e) => { mv.removeEventListener('load', ok); rej(e); };
      mv.addEventListener('load', ok, { once: true }); mv.addEventListener('error', bad, { once: true });
      mv.src = url;
    });
    if (glbUrl) URL.revokeObjectURL(glbUrl);
    glbUrl = url; glbKey = key;
    status.hidden = true;
    go.disabled = false;
  } catch (err) {
    console.error(err);
    status.hidden = false; status.textContent = "AR isn't available right now. The 3D view and photos show the real emblem.";
  }
}
