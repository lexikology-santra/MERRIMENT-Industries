import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import './three.css';

const CAPTIONS = [
  ['Picked in the morning', 'Fruit and vegetables come straight from grower groups.'],
  ['Loaded by grade', 'Each crate is graded, cooled and coded before it boards.'],
  ['Cold chain closed', 'The doors shut and the temperature is held from farm to packhouse.'],
  ['On the road to the world', 'UAE, Oman, Vietnam, Tanzania and the UK.'],
];
const clamp = THREE.MathUtils.clamp;
const ease = (t) => t * t * (3 - 2 * t);
const span = (p, a, b) => ease(clamp((p - a) / (b - a), 0, 1));

function build(canvas, progress) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.6;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xc9a27e, 30, 120);
  scene.environmentIntensity = 0.75;
  scene.backgroundIntensity = 0.75;
  scene.backgroundRotation.y = scene.environmentRotation.y = 2.2; // turn the low sun into frame
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 500);

  new HDRLoader().load('/3d/sky.hdr', (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = hdr;
    scene.background = hdr;
  });

  const sun = new THREE.DirectionalLight(0xffb066, 3.6);
  sun.position.set(-11, 6, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 10, bottom: -6 });
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const loader = new THREE.TextureLoader();
  const tex = (url, rx, ry, color = true) => {
    const t = loader.load(url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const roadMap = tex('/3d/road.jpg', 60, 2);
  const roadNormal = tex('/3d/road_n.jpg', 60, 2, false);
  const soilMap = tex('/3d/soil.jpg', 70, 40);
  const woodMap = tex('/3d/wood.jpg', 1, 1);

  const flat = (geo, mat, y, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, y, z);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  flat(new THREE.PlaneGeometry(400, 260), new THREE.MeshStandardMaterial({ map: soilMap, color: 0xb99a76, roughness: 1 }), -0.03);
  flat(new THREE.PlaneGeometry(400, 7), new THREE.MeshStandardMaterial({ map: roadMap, normalMap: roadNormal, roughness: 0.55, metalness: 0.05 }), 0);
  const paint = new THREE.MeshStandardMaterial({ color: 0xf3ead2, roughness: 0.7 });
  [3.2, -3.2].forEach((z) => flat(new THREE.PlaneGeometry(400, 0.14), paint, 0.006, z));
  const dashes = new THREE.Group();
  for (let x = -100; x < 100; x += 6) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.12), paint);
    d.rotation.x = -Math.PI / 2;
    d.position.set(x, 0.007, 2.1);
    dashes.add(d);
  }
  scene.add(dashes);

  // Crop: thousands of bent leaves, swayed by the slipstream.
  const blade = new THREE.PlaneGeometry(0.09, 0.62, 1, 4);
  blade.translate(0, 0.31, 0);
  const bp = blade.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const h = bp.getY(i) / 0.62;
    bp.setX(i, bp.getX(i) * (1 - h * 0.85));
    bp.setZ(i, h * h * 0.22);
  }
  blade.computeVertexNormals();
  const leaves = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), 90000);
  const dummy = new THREE.Object3D();
  const colour = new THREE.Color();
  for (let i = 0; i < leaves.count; i++) {
    const far = i % 3 === 0; // a third in front of the road, the rest behind
    const row = Math.floor(Math.random() * (far ? 5 : 30));
    dummy.position.set(THREE.MathUtils.randFloatSpread(110), 0, far ? 5.5 + row * 0.9 : -4.6 - row * 0.9);
    dummy.position.z += THREE.MathUtils.randFloatSpread(0.3);
    dummy.rotation.set(0, Math.random() * Math.PI * 2, THREE.MathUtils.randFloatSpread(0.5));
    dummy.scale.setScalar(0.5 + Math.random() * (far ? 0.35 : 0.7));
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
    leaves.setColorAt(i, colour.setHSL(0.2 + Math.random() * 0.09, 0.6, 0.14 + Math.random() * 0.2));
  }
  scene.add(leaves);

  // Tree line on the horizon: clumped, roughened crowns softened by the haze.
  const raw = new THREE.IcosahedronGeometry(1, 5);
  raw.deleteAttribute('normal');
  raw.deleteAttribute('uv');
  const crown = mergeVertices(raw); // shared vertices give smooth shading, not facets
  const cp = crown.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < cp.count; i++) {
    v.fromBufferAttribute(cp, i);
    v.multiplyScalar(1 + Math.sin(v.x * 7) * Math.sin(v.y * 9) * Math.sin(v.z * 6) * 0.18);
    cp.setXYZ(i, v.x, v.y, v.z);
  }
  crown.computeVertexNormals();
  const trees = new THREE.InstancedMesh(crown, new THREE.MeshStandardMaterial({ roughness: 1 }), 700);
  for (let i = 0; i < trees.count; i++) {
    dummy.position.set(THREE.MathUtils.randFloatSpread(230), 0.8 + Math.random() * 1.4, -38 - Math.random() * 16);
    dummy.rotation.set(0, Math.random() * 6, 0);
    dummy.scale.set(1 + Math.random() * 1.6, 0.8 + Math.random() * 1.5, 1 + Math.random());
    dummy.updateMatrix();
    trees.setMatrixAt(i, dummy.matrix);
    trees.setColorAt(i, colour.setHSL(0.22 + Math.random() * 0.07, 0.4, 0.07 + Math.random() * 0.07));
  }
  scene.add(trees);

  // ---- Truck (nose towards +x) ----
  const mat = (o) => new THREE.MeshPhysicalMaterial(o);
  const white = mat({ color: 0xf4f6f2, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
  const green = mat({ color: 0x0a5a22, roughness: 0.3, metalness: 0.45, clearcoat: 1, clearcoatRoughness: 0.05 });
  const black = mat({ color: 0x111312, roughness: 0.65 });
  const rubber = mat({ color: 0x161616, roughness: 0.92 });
  const chrome = mat({ color: 0xd7dade, roughness: 0.18, metalness: 1 });
  const glass = mat({ color: 0x0c1a20, roughness: 0.03, metalness: 0.9, envMapIntensity: 1.8 });

  const arch = mat({ color: 0x111312, roughness: 0.65, side: THREE.DoubleSide });
  const truck = new THREE.Group();
  const body = new THREE.Group(); // sprung mass
  truck.add(body);
  scene.add(truck);
  const add = (parent, geo, material, x, y, z) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 4, r);

  // Cargo body, open on the camera side.
  add(body, box(4.6, 0.14, 2.3), white, -1.2, 1.18, 0);
  add(body, box(4.6, 0.14, 2.3), white, -1.2, 3.5, 0);
  add(body, box(4.6, 2.3, 0.1), white, -1.2, 2.34, -1.1);
  add(body, box(0.14, 2.3, 2.3), white, -3.43, 2.34, 0);
  add(body, box(0.14, 2.3, 2.3), white, 1.03, 2.34, 0);
  add(body, box(4.6, 0.1, 0.08), green, -1.2, 1.3, 1.14);

  const side = document.createElement('canvas');
  side.width = 1024; side.height = 512;
  const g = side.getContext('2d');
  const sideTex = new THREE.CanvasTexture(side);
  sideTex.colorSpace = THREE.SRGBColorSpace;
  const drawSide = (logo) => {
    g.fillStyle = '#f4f6f2'; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = '#e1e5de';
    for (let y = 0; y < 512; y += 32) g.fillRect(0, y, 1024, 2);
    if (logo) {
      g.globalCompositeOperation = 'multiply'; // the logo file has a white backing
      g.drawImage(logo, 70, 120, 270, 270 * (logo.height / logo.width));
      g.globalCompositeOperation = 'source-over';
    }
    g.fillStyle = '#0a5a22'; g.font = '700 92px "Source Serif 4", Georgia, serif';
    g.fillText('Merriment', 390, 245);
    g.font = '500 34px "IBM Plex Sans", sans-serif';
    g.fillText('From Indian farms to global markets', 392, 310);
    sideTex.needsUpdate = true;
  };
  drawSide();
  const logo = new Image();
  logo.onload = () => drawSide(logo);
  logo.src = '/images/company/logo.webp';
  // Roll-down side curtain: scales from the roof.
  const curtain = new THREE.Group();
  curtain.position.set(-1.2, 3.45, 1.16);
  body.add(curtain);
  add(curtain, new THREE.PlaneGeometry(4.46, 2.22), mat({ map: sideTex, roughness: 0.35, clearcoat: 0.8 }), 0, -1.11, 0);

  // Cab from a side profile with rounded edges.
  const profile = new THREE.Shape();
  profile.moveTo(0, 0);
  profile.lineTo(1.95, 0);
  profile.quadraticCurveTo(2.2, 0.02, 2.2, 0.4);
  profile.lineTo(2.14, 1.05);
  profile.quadraticCurveTo(2.08, 1.25, 1.9, 1.35);
  profile.lineTo(1.42, 2.05);
  profile.quadraticCurveTo(1.3, 2.2, 1.05, 2.2);
  profile.lineTo(0.12, 2.2);
  profile.quadraticCurveTo(0, 2.2, 0, 2.05);
  profile.closePath();
  const cabGeo = new THREE.ExtrudeGeometry(profile, { depth: 2.02, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 6, curveSegments: 16 });
  add(body, cabGeo, green, 1.22, 0.92, -1.01);
  const win = new THREE.Shape();
  win.moveTo(0.35, 1.28); win.lineTo(1.72, 1.28); win.lineTo(1.32, 1.95); win.quadraticCurveTo(1.24, 2.03, 1.1, 2.03); win.lineTo(0.35, 2.03); win.closePath();
  [1.125, -1.125].forEach((z) => add(body, new THREE.ShapeGeometry(win), glass, 1.22, 0.92, z).material.side = THREE.DoubleSide);
  const screen = add(body, box(0.04, 0.8, 1.86, 0.02), glass, 3.04, 2.64, 0);
  screen.rotation.z = 0.6;
  add(body, box(0.22, 0.34, 2.24, 0.08), black, 3.42, 1.02, 0);
  add(body, box(0.05, 0.3, 1.2), chrome, 3.5, 1.48, 0);
  const lamp = mat({ color: 0xffffff, emissive: 0xffe2ab, emissiveIntensity: 2.2 });
  [0.82, -0.82].forEach((z) => add(body, box(0.08, 0.2, 0.34), lamp, 3.49, 1.5, z));
  [1.3, -1.3].forEach((z) => add(body, box(0.12, 0.45, 0.2), black, 2.9, 2.35, z));
  add(body, box(6.7, 0.2, 1.3), black, -0.1, 1.0, 0); // chassis
  add(body, new THREE.CylinderGeometry(0.34, 0.34, 1.1, 24), chrome, -0.15, 0.82, 0.78).rotation.z = Math.PI / 2;

  // Wheels: a lathed tyre profile and a spoked rim.
  const tyreGeo = new THREE.LatheGeometry([[0.34, -0.19], [0.52, -0.2], [0.6, -0.15], [0.62, -0.08], [0.6, -0.06], [0.62, -0.03], [0.62, 0.03], [0.6, 0.06], [0.62, 0.08], [0.6, 0.15], [0.52, 0.2], [0.34, 0.19]].map(([r, y]) => new THREE.Vector2(r, y)), 56);
  const wheels = [];
  [-2.75, -1.45, 2.45].forEach((x) => [1.04, -1.04].forEach((z) => {
    const hub = new THREE.Group();
    hub.position.set(x, 0.62, z);
    const spin = new THREE.Group();
    hub.add(spin);
    add(spin, tyreGeo, rubber, 0, 0, 0).rotation.x = Math.PI / 2;
    add(spin, new THREE.CylinderGeometry(0.36, 0.36, 0.3, 40), chrome, 0, 0, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      add(spin, new THREE.CylinderGeometry(0.055, 0.055, 0.34, 16), black, Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0).rotation.x = Math.PI / 2;
    }
    add(body, new THREE.CylinderGeometry(0.74, 0.74, 0.46, 32, 1, true, Math.PI / 2, Math.PI), arch, x, 0.64, z).rotation.x = Math.PI / 2;
    truck.add(hub);
    wheels.push({ hub, spin, x, z });
  }));

  // Crates of produce.
  const wood = mat({ map: woodMap, roughness: 0.75 });
  const produce = [0xf0a11c, 0xb8173a, 0x5f9e1f, 0x8e2a5b, 0xe8c21a].map((c) => mat({ color: c, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25 }));
  const ball = new THREE.SphereGeometry(0.13, 24, 18);
  const crates = [];
  [[-2.75, 0], [-1.65, 0], [-0.55, 0], [0.45, 0], [-2.2, 1], [-1.1, 1], [0, 1]].forEach(([x, level], i) => {
    const c = new THREE.Group();
    [0.06, 0.24, 0.42].forEach((y) => {
      [0.62, -0.62].forEach((z) => add(c, box(0.94, 0.13, 0.05, 0.015), wood, 0, y, z));
      [0.45, -0.45].forEach((px) => add(c, box(0.05, 0.13, 1.24, 0.015), wood, px, y, 0));
    });
    add(c, box(0.9, 0.04, 1.2, 0.01), wood, 0, 0.02, 0);
    for (let k = 0; k < 26; k++) {
      const s = add(c, ball, produce[i % produce.length], THREE.MathUtils.randFloatSpread(0.66), 0.36 + Math.random() * 0.16, THREE.MathUtils.randFloatSpread(0.94));
      s.scale.set(1, 0.85 + Math.random() * 0.3, 1.1);
      s.rotation.set(Math.random(), Math.random(), Math.random());
    }
    body.add(c);
    crates.push({ c, x, y: 1.26 + level * 0.56, at: 0.04 + i * 0.05 });
  });

  // Dust: soft sprites thrown up by the rear axle.
  const dot = document.createElement('canvas');
  dot.width = dot.height = 64;
  const d2 = dot.getContext('2d');
  const grad = d2.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,.8)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  d2.fillStyle = grad; d2.fillRect(0, 0, 64, 64);
  const dustTex = new THREE.CanvasTexture(dot);
  const dust = Array.from({ length: 90 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, color: 0xcfae86, transparent: true, opacity: 0, depthWrite: false }));
    s.userData.life = Math.random();
    scene.add(s);
    return s;
  });

  // ---- Suspension: heave, pitch and roll on damped springs ----
  const state = { y: 0, vy: 0, pitch: 0, vp: 0, roll: 0, vr: 0, speed: 0, dist: 0 };
  const bump = (x) => Math.sin(x * 0.9) * 0.018 + Math.sin(x * 2.3 + 1.7) * 0.012 + (Math.sin(x * 0.17) > 0.985 ? 0.07 : 0);
  let seen = progress.current;
  const step = (dt, p) => {
    const target = span(p, 0.52, 0.72) * 14;
    const accel = (target - state.speed) * 1.6;
    state.speed += accel * dt;
    state.dist += state.speed * dt;
    const load = crates.reduce((n, k) => n + span(p, k.at + 0.04, k.at + 0.055), 0);
    const hs = wheels.map((w) => (state.speed > 0.05 ? bump(state.dist + w.x) + (w.z > 0 ? 0 : bump(state.dist * 1.13 + w.x) * 0.4) : 0));
    const avg = hs.reduce((a, b) => a + b, 0) / hs.length;
    const k = 70, c = 6.5;
    state.vy += (k * (avg - load * 0.017 - state.y) - c * state.vy) * dt;
    const pitchRoad = (hs[4] + hs[5] - hs[0] - hs[1]) / 10;
    state.vp += (k * (pitchRoad + accel * 0.004 - load * 0.0012 - state.pitch) - c * state.vp) * dt;
    const rollRoad = (hs[1] + hs[3] + hs[5] - hs[0] - hs[2] - hs[4]) / 6;
    state.vr += (k * (rollRoad - state.roll) - c * state.vr) * dt;
    state.y += state.vy * dt; state.pitch += state.vp * dt; state.roll += state.vr * dt;
    wheels.forEach((w, i) => { w.hub.position.y = 0.62 + hs[i]; w.spin.rotation.z = -state.dist / 0.62; });
  };

  const size = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 62 : 34;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  size();

  const clock = new THREE.Clock();
  const look = new THREE.Vector3();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = () => {
    const dt = Math.min(clock.getDelta(), 0.033);
    seen += (progress.current - seen) * Math.min(1, dt * 7);
    const p = still ? 0.45 : seen;
    step(dt, p);
    body.position.y = state.y;
    body.rotation.set(state.roll, 0, state.pitch);
    crates.forEach(({ c, x, y, at }) => {
      const t = span(p, at, at + 0.05);
      c.visible = t > 0;
      c.position.set(x, y + Math.sin(t * Math.PI) * 0.5, THREE.MathUtils.lerp(3.6, 0, t));
    });
    curtain.scale.y = Math.max(0.03, span(p, 0.42, 0.52));
    // The world moves past a truck that stays put.
    roadMap.offset.x = roadNormal.offset.x = (state.dist * 60 / 400) % 1;
    soilMap.offset.x = (state.dist * 70 / 400) % 1;
    dashes.position.x = -(state.dist % 6);
    leaves.position.x = -(state.dist % 10);
    leaves.rotation.x = Math.sin(clock.elapsedTime * 1.4) * 0.004;

    dust.forEach((s, i) => {
      s.userData.life = (s.userData.life + dt * 0.9) % 1;
      const l = s.userData.life;
      s.position.set(-3.3 - l * 6, 0.15 + l * (0.8 + (i % 5) * 0.2), (i % 2 ? 1 : -1) * (1 + l * (i % 7) * 0.12));
      s.scale.setScalar(0.4 + l * 2.2);
      s.material.opacity = (1 - l) * 0.22 * clamp(state.speed / 9, 0, 1);
    });

    // Camera: loading view, low hero angle, then a chase shot.
    const a = span(p, 0.45, 0.65), b = span(p, 0.78, 1);
    camera.position.set(1.5 + a * 7.5 - b * 17, 3.4 - a * 1.9 + b * 2.6, 13 - a * 3.5 + b * 1.5);
    if (camera.aspect < 1) camera.position.multiplyScalar(1.25);
    look.set(-0.4 + b * 1.5, 1.9, 0);
    camera.lookAt(look);
    renderer.render(scene, camera);
  };
  const io = new IntersectionObserver(([e]) => renderer.setAnimationLoop(e.isIntersecting ? frame : null));
  io.observe(canvas);

  return () => {
    io.disconnect(); ro.disconnect();
    renderer.setAnimationLoop(null);
    scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose(); }); });
    scene.environment?.dispose();
    renderer.dispose();
  };
}

export default function Drive3D() {
  const root = useRef(null);
  const canvas = useRef(null);
  const progress = useRef(0);
  const [step, setStep] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const r = root.current.getBoundingClientRect();
      progress.current = clamp(-r.top / (r.height - innerHeight), 0, 1);
      const p = progress.current;
      setStep(p < 0.15 ? 0 : p < 0.42 ? 1 : p < 0.62 ? 2 : 3);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    let dispose;
    try { dispose = build(canvas.current, progress); } catch { setFailed(true); }
    return () => { removeEventListener('scroll', onScroll); dispose?.(); };
  }, []);

  return (
    <section className="d3" ref={root} aria-label="A Merriment truck is loaded at the farm and drives to market">
      <div className="d3-stage">
        <canvas ref={canvas} />
        {failed && <img src="/images/company/field.webp" alt="" />}
        <div className="d3-cap" key={step}>
          <h2>{CAPTIONS[step][0]}</h2>
          <p>{CAPTIONS[step][1]}</p>
        </div>
      </div>
    </section>
  );
}
