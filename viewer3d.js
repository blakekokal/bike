// 3D emblem viewer for the Shop section. Loaded only when someone taps "3D".
// Listens for `emblem:color` ({hex}) and `emblem:size` ({widthMm, heightMm}) events on document.
import * as THREE from './vendor/three/three.module.min.js';
import { STLLoader } from './vendor/three/STLLoader.js';
import { OrbitControls } from './vendor/three/OrbitControls.js';

const BG = '#c9cbc6';
const THICKNESS_MM = 4;

// Load and prepare the STL: centered, back face on z=0, mirrored so the rider faces left like the real emblem.
// Cached, so the 3D view and AR share one download.
const cache = new Map();
export function loadEmblem(stl) {
  if (!cache.has(stl)) cache.set(stl, new STLLoader().loadAsync(stl).then((geo) => {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setX(i, -pos.getX(i));
    for (let i = 0; i < pos.count; i += 3) {           // mirroring flips the winding; swap two corners back
      const x = pos.getX(i + 1), y = pos.getY(i + 1), z = pos.getZ(i + 1);
      pos.setXYZ(i + 1, pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2));
      pos.setXYZ(i + 2, x, y, z);
    }
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    const bb = geo.boundingBox, size = new THREE.Vector3(); bb.getSize(size);
    geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -bb.min.z);
    return { geo, size };
  }));
  return cache.get(stl);
}

export async function mount(container, { stl, color, bg = BG, widthMm, heightMm, unit = 'in' }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 5000);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f88, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(-1.2, 1.6, 2.2); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.6); rim.position.set(1.5, -0.6, 1.0); scene.add(rim);

  // grid behind the emblem, for scale: 1 inch squares (or 1 cm in mm mode); lines are a shade off the background
  let grid = null, gridUnit = unit;
  const gridColors = () => {
    const b = scene.background, lum = 0.2126 * b.r + 0.7152 * b.g + 0.0722 * b.b;
    const dark = lum <= 0.2, toward = new THREE.Color(dark ? 0xffffff : 0x000000);
    const k = dark ? 0.09 : 1;                           // colors mix in linear light, so a little white goes a long way
    return [b.clone().lerp(toward, 0.2 * k), b.clone().lerp(toward, (gridUnit === 'in' ? 0.11 : 0.08) * k)];
  };
  function setGrid(u) {
    gridUnit = u;
    if (grid) { scene.remove(grid); grid.geometry.dispose(); grid.material.dispose(); }
    const [c1, c2] = gridColors();
    grid = u === 'in' ? new THREE.GridHelper(40 * 25.4, 40, c1, c2) : new THREE.GridHelper(1000, 100, c1, c2);
    grid.rotation.x = Math.PI / 2; grid.position.z = -0.6;
    scene.add(grid);
  }
  setGrid(unit);

  const { geo, size } = await loadEmblem(stl);
  const modelW = size.x, modelT = size.z || THICKNESS_MM;

  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.78, metalness: 0.0 });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.autoRotate = true; controls.autoRotateSpeed = 1.4;
  controls.minAzimuthAngle = -Math.PI * 0.42; controls.maxAzimuthAngle = Math.PI * 0.42;   // keep the front in view
  controls.minPolarAngle = Math.PI * 0.18; controls.maxPolarAngle = Math.PI * 0.82;
  controls.addEventListener('start', () => { controls.autoRotate = false; });
  let swing = 1;
  controls.addEventListener('change', () => {                       // ping-pong the idle rotation inside the limits
    if (!controls.autoRotate) return;
    const a = controls.getAzimuthalAngle(), IDLE = 0.55;               // idle swing stays near the front
    if (a > IDLE && swing > 0) { swing = -1; controls.autoRotateSpeed = -1.4; }
    if (a < -IDLE && swing < 0) { swing = 1; controls.autoRotateSpeed = 1.4; }
  });

  let shownW = widthMm;
  function frame() {
    const s = shownW / modelW;
    mesh.scale.set(s, s, THICKNESS_MM / modelT);
    const span = Math.max(shownW, shownW * size.y / size.x) * 1.35;
    const dist = span / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    controls.minDistance = dist * 0.45; controls.maxDistance = dist * 1.8;
    return dist;
  }
  const d0 = frame();
  camera.position.set(-d0 * 0.42, d0 * 0.22, d0 * 0.88);
  controls.target.set(0, 0, THICKNESS_MM / 2);
  controls.update();

  function resize() {
    const w = container.clientWidth, h = container.clientHeight || w;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container); resize();

  document.addEventListener('emblem:color', (e) => mat.color.set(e.detail.hex));
  document.addEventListener('emblem:units', (e) => setGrid(e.detail.unit));
  document.addEventListener('emblem:bg', (e) => { scene.background.set(e.detail.hex); setGrid(gridUnit); });
  document.addEventListener('emblem:size', (e) => {
    const before = camera.position.length();
    shownW = e.detail.widthMm;
    const d = frame();
    camera.position.multiplyScalar(d / before);                       // keep the emblem the same size on screen
  });

  let running = true;
  const io = new IntersectionObserver(([en]) => { running = en.isIntersecting; });
  io.observe(container);
  renderer.setAnimationLoop(() => { if (!running || container.hidden) return; controls.update(); renderer.render(scene, camera); });
  return { renderer };
}
