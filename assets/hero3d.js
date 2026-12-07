/* Живой 3D-логотип в hero: грузится ТОЛЬКО после загрузки страницы, на ПК (мышь), без «экономии трафика» и при WebGL.
 * На телефоне остаётся лёгкий рендер (webp) — так страница быстрая. Медленное вращение + реакция на мышь и прокрутку. */
const stage = document.querySelector('.stage');
const img = stage && stage.querySelector('img.logo3d');
const ok = stage && matchMedia('(pointer: fine) and (min-width: 900px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches
  && !(navigator.connection && navigator.connection.saveData) && (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (_) { return false; } })();

async function start() {
  const THREE = await import('./vendor/three/three.module.js');
  const { GLTFLoader } = await import('./vendor/three/addons/loaders/GLTFLoader.js');
  const { RoomEnvironment } = await import('./vendor/three/addons/environments/RoomEnvironment.js');
  const canvas = document.createElement('canvas'); canvas.className = 'logo3d'; canvas.setAttribute('aria-hidden', 'true');
  img.after(canvas);
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  r.setPixelRatio(Math.min(2, devicePixelRatio)); r.setClearColor(0, 0);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff5a3c, 3); rim.position.set(-4, 1, -3); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
  const m = (await new GLTFLoader().loadAsync(new URL('3d/logo.glb', import.meta.url).href)).scene;
  const box = new THREE.Box3().setFromObject(m); m.position.sub(box.getCenter(new THREE.Vector3()));
  const pivot = new THREE.Group(); pivot.add(m); scene.add(pivot);
  const R = Math.max(...box.getSize(new THREE.Vector3()).toArray());
  cam.position.set(0, 0, R * 2.15);
  const size = () => { const w = canvas.clientWidth || 400; r.setSize(w, w, false); cam.aspect = 1; cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  let mx = 0, my = 0, visible = true;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
  const t0 = performance.now();
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const t = (now - t0) / 1000;
    pivot.rotation.y += ((-0.35 + Math.sin(t * .35) * .45 + mx * .9) - pivot.rotation.y) * .05;
    pivot.rotation.x += ((-0.08 + my * .4 + Math.min(scrollY, 600) / 600 * .25) - pivot.rotation.x) * .05;
    pivot.position.y = Math.sin(t * .9) * R * .03;
    r.render(scene, cam);
  })(t0);
  requestAnimationFrame(() => stage.classList.add('live'));
}
if (ok) {
  const go = () => (window.requestIdleCallback || setTimeout)(() => start().catch(() => {}), { timeout: 2500 });
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
}
