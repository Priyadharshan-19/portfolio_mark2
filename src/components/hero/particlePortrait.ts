import * as THREE from 'three';

export interface PortraitData {
  readonly w: number;
  readonly h: number;
  readonly cols: string;
  readonly dep: string;
}

export interface PortraitOptions {
  keep?: number;
  mouseRadius?: number;
  mouseStrength?: number;
  spring?: number;
  damping?: number;
  tilt?: number;
  pointScale?: number;
  maxDpr?: number;
}

const WORLD_WIDTH = 85;

/**
 * Mounts the Three.js interactive particle portrait into `el`
 * and returns a full WebGL + DOM cleanup function.
 */
export function mountParticlePortrait(
  el: HTMLElement,
  data: PortraitData,
  opts: PortraitOptions = {}
): () => void {
  const { w: W, h: H, cols, dep } = data;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const keep = opts.keep ?? (coarse ? 0.5 : 1);
  const R = opts.mouseRadius ?? 12;
  const F = opts.mouseStrength ?? 2.2;
  const SPRING = opts.spring ?? 0.012;
  const DAMP = opts.damping ?? 0.9;
  const TILT = opts.tilt ?? 0.35;
  const maxDpr = opts.maxDpr ?? 1.75;
  const S = WORLD_WIDTH / W;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'pan-y';
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 600);
  const group = new THREE.Group();
  scene.add(group);

  // One particle per non-background cell (optionally thinned on coarse pointers)
  const pairs: number[] = [];
  let k = 0;
  for (let i = 0; i < W * H; i++) {
    if (dep[i] !== '0') {
      if (Math.random() < keep) {
        pairs.push(i, k);
      }
      k++;
    }
  }

  const N = pairs.length / 2;
  const home = new Float32Array(N * 3);
  const pos = new Float32Array(N * 3);
  const vel = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const delay = new Float32Array(N);
  const maxR = Math.hypot((W * S) / 2, (H * S) / 2);

  for (let n = 0; n < N; n++) {
    const i = pairs[2 * n];
    const kk = pairs[2 * n + 1];
    const x = i % W;
    const y = (i / W) | 0;
    const j = n * 3;

    home[j] = (x - W / 2 + Math.random() - 0.5) * S;
    home[j + 1] = -(y - H / 2 + Math.random() - 0.5) * S;
    home[j + 2] = (Number(dep[i]) - 4) * S * 1.2 + (Math.random() - 0.5) * S;

    if (reduced) {
      pos[j] = home[j];
      pos[j + 1] = home[j + 1];
      pos[j + 2] = home[j + 2];
    } else {
      const r = 90 + Math.random() * 120;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[j] = r * Math.sin(ph) * Math.cos(th);
      pos[j + 1] = r * Math.sin(ph) * Math.sin(th);
      pos[j + 2] = r * Math.cos(ph);
    }

    delay[n] = (Math.hypot(home[j], home[j + 1]) / maxR) * 0.9 + Math.random() * 0.35;

    const hexOffset = kk * 6;
    col[j] = parseInt(cols.slice(hexOffset, hexOffset + 2), 16) / 255;
    col[j + 1] = parseInt(cols.slice(hexOffset + 2, hexOffset + 4), 16) / 255;
    col[j + 2] = parseInt(cols.slice(hexOffset + 4, hexOffset + 6), 16) / 255;
  }

  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(pos, 3);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uSize: { value: (S * (opts.pointScale ?? 0.95)) / Math.sqrt(keep) },
      uScale: { value: 500 },
    },
    vertexShader: /* glsl */ `
      attribute vec3 color;
      varying vec3 vC;
      uniform float uSize;
      uniform float uScale;
      void main() {
        vC = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = max(uSize * uScale / -mv.z, 2.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vC;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        if (dot(p, p) > 0.25) discard;
        gl_FragColor = vec4(vC, 1.0);
      }
    `,
  });

  group.add(new THREE.Points(geo, mat));

  const render = () => renderer.render(scene, cam);

  const resize = () => {
    const w = el.clientWidth || 1;
    const h = el.clientHeight || 1;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    const t = Math.tan((cam.fov * Math.PI) / 360);
    cam.position.set(
      0,
      0,
      Math.max((H * S) / 2 / t, (W * S) / 2 / (t * cam.aspect)) * 1.08
    );
    cam.updateProjectionMatrix();
    mat.uniforms.uScale.value = (h * renderer.getPixelRatio()) / (2 * t);
    if (reduced) render();
  };

  const ro = new ResizeObserver(resize);
  ro.observe(el);
  resize();

  const mouse = new THREE.Vector2(9, 9);
  const hit = new THREE.Vector3(1e4, 1e4, 0);
  const ray = new THREE.Raycaster();
  let active = false;
  let burst = 0;
  let tx = 0;
  let ty = 0;
  let visible = true;

  const onMove = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    mouse.set(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1
    );
    active = true;
    tx = mouse.x * TILT;
    ty = -mouse.y * TILT * 0.6;
  };

  const onLeave = () => {
    active = false;
    tx = 0;
    ty = 0;
  };

  const onDown = () => {
    burst = 1;
  };

  const io = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
  });
  io.observe(el);

  let raf = 0;
  if (!reduced) {
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });
    el.addEventListener('pointerdown', onDown, { passive: true });

    const t0 = performance.now();
    let last = t0;

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) {
        last = t;
        return;
      }

      const dt = Math.min((t - last) / 16.7, 2);
      last = t;
      const elapsed = (t - t0) / 1000;

      group.rotation.y += (tx - group.rotation.y) * 0.06;
      group.rotation.x += (ty - group.rotation.x) * 0.06;
      group.updateMatrixWorld();

      if (active) {
        ray.setFromCamera(mouse, cam);
        const o = ray.ray.origin;
        const d = ray.ray.direction;
        const s = -o.z / d.z;
        hit.set(o.x + d.x * s, o.y + d.y * s, 0);
        group.worldToLocal(hit);
      }

      for (let n = 0; n < N; n++) {
        if (elapsed < delay[n]) continue;
        const j = n * 3;
        let ax = (home[j] - pos[j]) * SPRING;
        let ay = (home[j + 1] - pos[j + 1]) * SPRING;
        let az = (home[j + 2] - pos[j + 2]) * SPRING;

        if (active) {
          const dx = pos[j] - hit.x;
          const dy = pos[j + 1] - hit.y;
          const d2 = dx * dx + dy * dy;
          const rr = R * (1 + burst * 1.8);
          if (d2 < rr * rr) {
            const dist = Math.sqrt(d2) + 0.001;
            const f = (1 - dist / rr) ** 2 * F * (1 + burst * 2.5);
            ax += (dx / dist) * f;
            ay += (dy / dist) * f;
            az += f * (0.5 + Math.random());
          }
        }

        vel[j] = (vel[j] + ax * dt) * DAMP;
        vel[j + 1] = (vel[j + 1] + ay * dt) * DAMP;
        vel[j + 2] = (vel[j + 2] + az * dt) * DAMP;
        pos[j] += vel[j] * dt;
        pos[j + 1] += vel[j + 1] * dt;
        pos[j + 2] += vel[j + 2] * dt;
      }

      burst *= 0.9;
      posAttr.needsUpdate = true;
      render();
    };

    raf = requestAnimationFrame(loop);
  }

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerleave', onLeave);
    el.removeEventListener('pointerdown', onDown);
    geo.dispose();
    mat.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === el) {
      el.removeChild(renderer.domElement);
    }
  };
}