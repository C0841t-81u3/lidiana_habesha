import * as THREE from 'three';
import type { Piece } from '../data/pieces';
import type { SceneContext, SceneHandle } from './useStage';

/**
 * A photograph woven on a loom. Warp (vertical) and weft (horizontal) ribbons
 * each carry their slice of the photo and pass over and under each other. All
 * motion happens in the vertex shader; the CPU only updates a few uniforms.
 */

const W = 1;
const H = 1.25;
const WEAVE_SECONDS = 3.4;
const UNRAVEL_SECONDS = 1.3;
const HOLD_SECONDS = 5.5;

const vertex = /* glsl */ `
  attribute float aAcross;   // 0..1 across the ribbon
  attribute float aAlong;    // 0..1 along the ribbon
  attribute float aIndex;    // ribbon number
  attribute float aKind;     // 0 warp, 1 weft, 2 fringe
  uniform float uProgress, uTime, uCols, uRows, uPush, uMotion;
  uniform vec2 uPointer;
  varying vec2 vUv;
  varying float vAcross, vAlong, vDepth, vReveal, vKind, vIndex, vTension;

  const float PI = 3.14159265;

  void main() {
    float warp = step(aKind, 0.5);
    float weft = step(0.5, aKind) * step(aKind, 1.5);
    float fringe = step(1.5, aKind);
    float cols = uCols, rows = uRows;
    float count = mix(cols, rows, weft);

    // Warp threads arrive first, then weft rows are laid from the bottom up.
    float order = aIndex / count;
    float warpT = clamp((uProgress - order * 0.18) / 0.26, 0.0, 1.0);
    float weftT = clamp((uProgress - 0.20 - order * 0.50) / 0.16, 0.0, 1.0);
    float grow = mix(warpT, weftT, weft);
    float tension = smoothstep(0.72, 1.0, uProgress);
    float width = mix(0.62, 1.02, tension);
    float amp = mix(0.022, 0.0032, tension);

    vec3 p;
    float along = aAlong;
    float sgn = mod(aIndex, 2.0) < 0.5 ? 1.0 : -1.0;
    if (weft > 0.5) {
      float y = (aIndex + 0.5 + (aAcross - 0.5) * width) / rows;
      p = vec3((along - 0.5) * ${W.toFixed(3)}, (y - 0.5) * ${H.toFixed(3)}, -amp * sgn * cos(PI * (along * cols - 0.5)));
      vUv = vec2(along, (aIndex + aAcross) / rows);
      // the shuttle enters from alternating sides
      p.x += sgn * (1.0 - weftT) * 0.35;
      vReveal = sgn > 0.0 ? weftT - (1.0 - along) : weftT - along;
    } else {
      float x = (aIndex + 0.5 + (aAcross - 0.5) * width) / cols;
      p = vec3((x - 0.5) * ${W.toFixed(3)}, (along - 0.5) * ${H.toFixed(3)}, amp * sgn * cos(PI * (along * rows - 0.5)));
      vUv = vec2((aIndex + aAcross) / cols, along);
      p.y += (1.0 - warpT) * 0.25;
      vReveal = warpT - (1.0 - along);
    }

    if (fringe > 0.5) {
      // loose ends below and above the cloth; aAlong 0 is at the cloth edge
      float top = step(cols - 0.5, aIndex);
      float i = aIndex - top * cols;
      float rnd = fract(sin(aIndex * 91.7) * 4375.5);
      float len = mix(0.045, 0.11, rnd) * mix(1.0, 0.6, top);
      float x = (i + 0.5 + (aAcross - 0.5) * 0.26) / cols;
      float dir = top > 0.5 ? 1.0 : -1.0;
      p = vec3((x - 0.5) * ${W.toFixed(3)}, dir * (${(H / 2).toFixed(3)} + along * len), 0.0);
      p.x += sin(uTime * 1.4 + i * 0.7 + along * 2.0) * 0.012 * along * uMotion;
      p.z += sin(uTime * 1.1 + i * 0.45) * 0.02 * along * uMotion;
      vReveal = smoothstep(0.1, 0.4, uProgress) - along;
    }

    // cloth breathing
    float hang = 0.5 - p.y / ${H.toFixed(3)};
    p.z += (sin(p.x * 5.0 + uTime * 1.1) * 0.012 + sin(p.y * 3.5 - uTime * 0.8) * 0.01) * (0.4 + hang) * uMotion;

    // the visitor's hand: press the cloth back and part the threads
    vec2 d = p.xy - uPointer;
    float g = exp(-dot(d, d) / 0.016) * uPush;
    vec2 away = d / (length(d) + 0.02);
    p.x += away.x * g * 0.035 * (warp + fringe);
    p.y += away.y * g * 0.035 * weft;
    p.z -= g * 0.11;

    vAcross = aAcross; vAlong = aAlong; vKind = aKind; vIndex = aIndex;
    vTension = tension; vDepth = p.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uCoverScale, uCoverOffset;
  uniform vec3 uThread[3];
  varying vec2 vUv;
  varying float vAcross, vAlong, vDepth, vReveal, vKind, vIndex, vTension;

  void main() {
    if (vReveal < 0.0) discard;
    float edge = abs(vAcross * 2.0 - 1.0);
    vec3 color;
    if (vKind > 1.5) {
      int t = int(mod(vIndex, 3.0));
      color = t == 0 ? uThread[0] : (t == 1 ? uThread[1] : uThread[2]);
      color *= 1.0 - 0.45 * edge * edge;
    } else {
      color = texture2D(uMap, vUv * uCoverScale + uCoverOffset).rgb;
      // rounded thread: darker at its sides and where it dips under. Kept
      // faint once the cloth is tight so faces stay clear.
      float round_ = mix(0.45, 0.09, vTension);
      color *= 1.0 - round_ * pow(edge, 3.0);
      color *= 1.0 + clamp(vDepth * mix(14.0, 7.0, vTension), -0.3, 0.05) * (1.0 - vTension * 0.6);
      float fibre = sin((vAcross + sin(vAlong * 37.0 + vIndex) * 0.05) * 18.0);
      color *= 1.0 + fibre * mix(0.07, 0.022, vTension);
    }
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

function buildLoom(cols: number, rows: number) {
  const across: number[] = [], along: number[] = [], index: number[] = [], kind: number[] = [], idx: number[] = [];
  const ribbon = (i: number, k: number, segments: number) => {
    const base = across.length;
    for (let s = 0; s <= segments; s++) {
      for (let a = 0; a < 2; a++) {
        across.push(a); along.push(s / segments); index.push(i); kind.push(k);
      }
    }
    for (let s = 0; s < segments; s++) {
      const v = base + s * 2;
      idx.push(v, v + 1, v + 2, v + 2, v + 1, v + 3);
    }
  };
  for (let i = 0; i < cols; i++) ribbon(i, 0, rows * 4);
  for (let j = 0; j < rows; j++) ribbon(j, 1, cols * 4);
  for (let i = 0; i < cols * 2; i++) ribbon(i, 2, 8);

  const geo = new THREE.BufferGeometry();
  geo.setIndex(idx);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(across.length * 3), 3));
  geo.setAttribute('aAcross', new THREE.Float32BufferAttribute(across, 1));
  geo.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1));
  geo.setAttribute('aIndex', new THREE.Float32BufferAttribute(index, 1));
  geo.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1));
  return geo;
}

export interface LoomHandle extends SceneHandle {
  next(): void;
  setPaused(paused: boolean): void;
}

export function createLoom(
  { renderer, canvas, reducedMotion, invalidate }: SceneContext,
  { pieces, onPiece }: { pieces: Piece[]; onPiece: (index: number) => void },
): LoomHandle {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 20);
  const small = window.innerWidth < 700;
  const cols = small ? 34 : 48;
  const rows = small ? 42 : 60;

  const loader = new THREE.TextureLoader();
  const cache = new Map<number, Promise<THREE.Texture>>();
  const load = (i: number) => {
    let t = cache.get(i);
    if (!t) {
      t = loader.loadAsync(pieces[i].image).then((tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        return tex;
      });
      cache.set(i, t);
    }
    return t;
  };

  const uniforms = {
    uMap: { value: null as THREE.Texture | null },
    uCoverScale: { value: new THREE.Vector2(1, 1) },
    uCoverOffset: { value: new THREE.Vector2() },
    uThread: { value: [new THREE.Color(), new THREE.Color(), new THREE.Color()] },
    uProgress: { value: reducedMotion ? 1 : 0 },
    uTime: { value: 0 },
    uCols: { value: cols },
    uRows: { value: rows },
    uPointer: { value: new THREE.Vector2(9, 9) },
    uPush: { value: 0 },
    uMotion: { value: reducedMotion ? 0 : 1 },
  };
  const geometry = buildLoom(cols, rows);
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, side: THREE.DoubleSide });
  const cloth = new THREE.Mesh(geometry, material);
  cloth.frustumCulled = false;
  cloth.visible = false;
  scene.add(cloth);

  let current = 0, pending = -1, disposed = false, paused = false, held = 0;
  let phase: 'weave' | 'hold' | 'unravel' = reducedMotion ? 'hold' : 'weave';

  const show = (i: number) =>
    load(i).then((tex) => {
      if (disposed) return;
      current = i;
      const img = tex.image as HTMLImageElement;
      const ratio = img.width / img.height, frame = W / H;
      // object-fit: cover, keeping the top of the photo (faces) in view
      const sx = Math.min(1, frame / ratio), sy = Math.min(1, ratio / frame);
      uniforms.uCoverScale.value.set(sx, sy);
      uniforms.uCoverOffset.value.set((1 - sx) / 2, (1 - sy) * 0.8);
      uniforms.uMap.value = tex;
      pieces[i].threads.forEach((c, n) => uniforms.uThread.value[n].set(c));
      cloth.visible = true;
      onPiece(i);
      load((i + 1) % pieces.length).catch(() => {});
      invalidate();
    }).catch(() => {});
  show(0);

  // pointer, with a springy release
  const target = new THREE.Vector2(9, 9);
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  const ndc = new THREE.Vector2();
  let pressing = false, push = 0, velocity = 0;
  const move = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(plane, hit)) target.set(hit.x, hit.y);
    pressing = Math.abs(hit.x) < W * 0.6 && Math.abs(hit.y) < H * 0.6;
  };
  const release = () => { pressing = false; };
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerdown', move);
  canvas.addEventListener('pointerleave', release);
  canvas.addEventListener('pointercancel', release);

  const go = (i: number) => {
    if (reducedMotion) { show(i); return; }
    if (phase === 'unravel') return;
    pending = i;
    phase = 'unravel';
  };

  return {
    next: () => go((current + 1) % pieces.length),
    setPaused: (p) => { paused = p; },
    resize(width, height) {
      camera.aspect = width / height;
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      // leave room for the fringe
      camera.position.z = Math.max((H / 2 + 0.11) / tan, (W / 2 + 0.05) / (tan * camera.aspect));
      camera.updateProjectionMatrix();
    },
    frame(t, dt) {
      if (reducedMotion) {
        renderer.render(scene, camera);
        return;
      }
      uniforms.uTime.value = t;
      if (cloth.visible) {
        if (phase === 'weave') {
          uniforms.uProgress.value = Math.min(1, uniforms.uProgress.value + dt / WEAVE_SECONDS);
          if (uniforms.uProgress.value === 1) { phase = 'hold'; held = 0; }
        } else if (phase === 'unravel') {
          uniforms.uProgress.value = Math.max(0, uniforms.uProgress.value - dt / UNRAVEL_SECONDS);
          if (uniforms.uProgress.value === 0 && pending >= 0) {
            const i = pending;
            pending = -1;
            cloth.visible = false;
            show(i).then(() => { phase = 'weave'; cloth.visible = true; });
          }
        } else if (!paused && !pressing) {
          held += dt;
          if (held > HOLD_SECONDS) go((current + 1) % pieces.length);
        }
      }
      velocity += ((pressing ? 1 : 0) - push) * 90 * dt - velocity * 9 * dt;
      push += velocity * dt;
      uniforms.uPush.value = push;
      uniforms.uPointer.value.lerp(target, 1 - Math.exp(-14 * dt));
      cloth.rotation.y += ((pressing ? target.x * 0.12 : Math.sin(t * 0.35) * 0.045) - cloth.rotation.y) * Math.min(1, dt * 3);
      renderer.render(scene, camera);
    },
    dispose() {
      disposed = true;
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerdown', move);
      canvas.removeEventListener('pointerleave', release);
      canvas.removeEventListener('pointercancel', release);
      cache.forEach((p) => p.then((tex) => tex.dispose()).catch(() => {}));
      geometry.dispose();
      material.dispose();
    },
  };
}
