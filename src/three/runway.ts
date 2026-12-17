import * as THREE from 'three';
import type { Look } from '../data/runway';
import type { SceneContext, SceneHandle } from './useStage';

/**
 * The runway. Every look stands on a path that recedes into the room. Changing
 * look walks the whole line forward one place: the front figure leaves past the
 * camera, the next one comes into focus, and the woven path on the floor takes
 * that garment's thread colours.
 */

/** x = centre and foot = floor line (fractions of the view), h = height, blur, alpha */
type Slot = [x: number, foot: number, h: number, blur: number, alpha: number];
// index 0 is d = -1 (just walked off), index 1 is the front figure, and so on
const WIDE: Slot[] = [
  [1.14, 1.12, 1.08, 0.5, 0],
  [0.66, 0.915, 0.77, 0, 1],
  [0.42, 0.85, 0.6, 0, 1],
  [0.285, 0.805, 0.45, 0.35, 1],
  [0.185, 0.772, 0.39, 0.7, 0.85],
  [0.11, 0.75, 0.33, 1, 0.45],
  [0.06, 0.735, 0.3, 1, 0],
];
const TALL: Slot[] = [
  [1.4, 0.8, 0.66, 0.4, 0],
  [0.58, 0.69, 0.5, 0, 1],
  [0.2, 0.645, 0.37, 0.25, 0.9],
  [0.08, 0.61, 0.28, 0.75, 0.6],
  [0.02, 0.59, 0.24, 1, 0],
  [0.0, 0.585, 0.22, 1, 0],
  [0.0, 0.585, 0.22, 1, 0],
];

/** extra transparent room around each figure so its blur is not clipped */
const PAD = 1.14;

const FOV = 30;
const CAMERA = 10;

const figureVertex = /* glsl */ `
  uniform float uTime, uWind, uSeed;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    // skirts and hems move; heads and shoulders stay still
    float low = pow(1.0 - uv.y, 2.0);
    p.x += (sin(uTime * 1.6 + uv.y * 5.0 + uSeed) * 0.004 + sin(uTime * 7.0 + uv.y * 9.0 + uv.x * 4.0) * 0.022 * uWind) * low;
    p.z += sin(uTime * 2.0 + uv.x * 9.0 + uSeed) * 0.03 * low * (0.3 + uWind);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const figureFragment = /* glsl */ `
  #define PAD ${PAD.toFixed(3)}
  uniform sampler2D uMap;
  uniform float uBlur, uAlpha, uAspect;
  uniform vec3 uHaze;
  varying vec2 vUv;
  vec4 tap(vec2 uv) {
    vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
    return texture2D(uMap, uv, uBlur * 2.0) * inside.x * inside.y;
  }
  void main() {
    // the texture is premultiplied, so samples can simply be averaged
    vec2 uv = (vUv - 0.5) * PAD + 0.5;
    vec4 sum = tap(uv);
    float n = 1.0;
    if (uBlur > 0.01) {
      vec2 r = vec2(0.035 / uAspect, 0.035) * uBlur;
      for (int i = 0; i < 16; i++) {
        float a = float(i) * 2.39996;
        float d = sqrt((float(i) + 0.5) / 16.0);
        sum += tap(uv + vec2(cos(a), sin(a)) * d * r);
        n += 1.0;
      }
    }
    sum /= n;
    if (sum.a < 0.004) discard;
    vec3 color = mix(sum.rgb / sum.a, uHaze, uBlur * 0.28);
    gl_FragColor = vec4(color, sum.a * uAlpha);
    #include <colorspace_fragment>
  }
`;

const pathVertex = /* glsl */ `
  attribute float aFade;
  varying vec2 vUv;
  varying float vFade;
  void main() { vUv = uv; vFade = aFade; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const pathFragment = /* glsl */ `
  uniform sampler2D uMask;
  uniform vec3 uA, uB, uC;
  uniform float uOffset;
  varying vec2 vUv;
  varying float vFade;
  void main() {
    vec3 m = texture2D(uMask, vec2(vUv.x - uOffset, vUv.y)).rgb;
    float k = m.r + m.g + m.b;
    if (k < 0.02) discard;
    vec3 color = (uA * m.r + uB * m.g + uC * m.b) / k;
    gl_FragColor = vec4(color, min(k, 1.0) * vFade * 0.9);
    #include <colorspace_fragment>
  }
`;

/** A tilet repeat stored as a mask: red, green and blue mark the three threads. */
function tiletMask() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, 128, 64);
  g.fillStyle = '#0f0';
  g.fillRect(0, 2, 128, 6);
  g.fillRect(0, 56, 128, 6);
  const diamond = (x: number, r: number, color: string) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(x, 32 - r); g.lineTo(x + r, 32); g.lineTo(x, 32 + r); g.lineTo(x - r, 32);
    g.fill();
  };
  for (const x of [0, 64, 128]) { diamond(x, 20, '#f00'); diamond(x, 9, '#00f'); }
  diamond(32, 8, '#00f'); diamond(96, 8, '#00f');
  // weft texture: fine gaps across the band
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = 'rgba(0,0,0,.35)';
  for (let y = 0; y < 64; y += 4) g.fillRect(0, y, 128, 1);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(28,26,74,.34)');
  grad.addColorStop(1, 'rgba(28,26,74,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export interface ScreenBox { index: number; d: number; left: number; right: number; top: number; bottom: number }
export interface RunwayHandle extends SceneHandle {
  /** unbounded position: 0 is the first look, 7.0 is the first look again */
  setTarget(position: number): void;
  pick(x: number, y: number): ScreenBox | null;
}

export function createRunway(
  { renderer, reducedMotion, invalidate }: SceneContext,
  { looks, onFirstFrame }: { looks: Look[]; onFirstFrame: () => void },
): RunwayHandle {
  const n = looks.length;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = CAMERA;
  let width = 1, height = 1, slots = WIDE;

  const loader = new THREE.TextureLoader();
  const haze = new THREE.Color('#eeede9');
  const plane = new THREE.PlaneGeometry(1, 1, 12, 40).translate(0, 0.5, 0);
  const flat = new THREE.PlaneGeometry(1, 1);
  const shadowMap = shadowTexture();
  const textures: THREE.Texture[] = [];
  let loaded = 0, announced = false;

  const figures = looks.map((look, i) => {
    const uniforms = {
      uMap: { value: null as THREE.Texture | null },
      uBlur: { value: 0 }, uAlpha: { value: 0 }, uAspect: { value: 0.5 },
      uTime: { value: 0 }, uWind: { value: 0 }, uSeed: { value: i * 2.3 },
      uHaze: { value: haze },
    };
    const mesh = new THREE.Mesh(plane, new THREE.ShaderMaterial({
      uniforms, vertexShader: figureVertex, fragmentShader: figureFragment,
      transparent: true, depthWrite: false, depthTest: false,
    }));
    const shadow = new THREE.Mesh(flat, new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false, depthTest: false }));
    mesh.visible = false;
    mesh.frustumCulled = false;
    scene.add(shadow, mesh);
    loader.load(look.figure, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.premultiplyAlpha = true;
      tex.anisotropy = 4;
      textures.push(tex);
      uniforms.uMap.value = tex;
      uniforms.uAspect.value = tex.image.width / tex.image.height;
      loaded++;
      invalidate();
    });
    return { mesh, shadow, uniforms, box: { index: i, d: 0, left: 0, right: 0, top: 0, bottom: 0 } };
  });

  // the woven path on the floor
  const SEGMENTS = 90;
  const pathGeo = new THREE.BufferGeometry();
  const pathPos = new Float32Array((SEGMENTS + 1) * 6);
  const pathUv = new Float32Array((SEGMENTS + 1) * 4);
  const pathFade = new Float32Array((SEGMENTS + 1) * 2);
  const pathIndex: number[] = [];
  for (let s = 0; s < SEGMENTS; s++) pathIndex.push(s * 2, s * 2 + 1, s * 2 + 2, s * 2 + 2, s * 2 + 1, s * 2 + 3);
  pathGeo.setIndex(pathIndex);
  pathGeo.setAttribute('position', new THREE.BufferAttribute(pathPos, 3));
  pathGeo.setAttribute('uv', new THREE.BufferAttribute(pathUv, 2));
  pathGeo.setAttribute('aFade', new THREE.BufferAttribute(pathFade, 1));
  const mask = tiletMask();
  const pathUniforms = {
    uMask: { value: mask }, uOffset: { value: 0 },
    uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uC: { value: new THREE.Color() },
  };
  const path = new THREE.Mesh(pathGeo, new THREE.ShaderMaterial({
    uniforms: pathUniforms, vertexShader: pathVertex, fragmentShader: pathFragment,
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
  }));
  path.frustumCulled = false;
  path.renderOrder = -10;
  scene.add(path);

  const slotAt = (d: number): Slot => {
    const t = THREE.MathUtils.clamp(d + 1, 0, slots.length - 1);
    const i = Math.min(Math.floor(t), slots.length - 2);
    const f = t - i;
    return slots[i].map((v, k) => v + (slots[i + 1][k] - v) * f) as Slot;
  };
  // place a point given in view fractions at depth z
  const toWorld = (x: number, y: number, z: number) => {
    const viewH = 2 * CAMERA * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const k = (CAMERA - z) / CAMERA;
    return { x: (x - 0.5) * viewH * camera.aspect * k, y: (0.5 - y) * viewH * k, unit: viewH * k };
  };

  const buildPath = () => {
    for (let s = 0; s <= SEGMENTS; s++) {
      const d = -0.9 + (s / SEGMENTS) * 5.6;
      const [x, foot, h] = slotAt(d);
      const z = -Math.max(d, -0.5) * 1.5;
      const half = h * 0.026;
      for (let side = 0; side < 2; side++) {
        const w = toWorld(x, foot + (side ? half : -half), z);
        pathPos.set([w.x, w.y, z], (s * 2 + side) * 3);
        pathUv.set([d * 4.5, side ? 0 : 1], (s * 2 + side) * 2);
        pathFade[s * 2 + side] = THREE.MathUtils.clamp(1 - (d - 1.5) / 3, 0, 1);
      }
    }
    for (const name of ['position', 'uv', 'aFade']) pathGeo.getAttribute(name).needsUpdate = true;
  };

  let position = 0, target = 0, velocity = 0;
  const pointer = new THREE.Vector2(), eased = new THREE.Vector2();
  const onPointer = (e: PointerEvent) => {
    pointer.set(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
  };
  window.addEventListener('pointermove', onPointer, { passive: true });
  const colors = [pathUniforms.uA, pathUniforms.uB, pathUniforms.uC];
  looks[0].piece.threads.forEach((c, k) => colors[k].value.set(c));
  const wanted = new THREE.Color();

  const layout = (time: number) => {
    const walk = Math.min(Math.abs(velocity) * 0.55, 1);
    figures.forEach((fig, i) => {
      // place in the queue: -1 is leaving, 0 is in front
      const d = ((((i - position + 1) % n) + n) % n) - 1;
      const [x, foot, h, blur, alpha] = slotAt(d);
      const z = -Math.max(d, -0.5) * 1.5;
      const at = toWorld(x, foot, z);
      const tall = h * looks[i].scale * at.unit;
      const wide = tall * fig.uniforms.uAspect.value;
      const bob = Math.abs(Math.sin(position * Math.PI * 3 + d)) * 0.012 * walk * at.unit;
      fig.mesh.position.set(at.x, at.y + bob - (tall * (PAD - 1)) / 2, z);
      fig.mesh.scale.set(wide * PAD, tall * PAD, 1);
      fig.mesh.visible = alpha > 0.01 && fig.uniforms.uMap.value !== null;
      // far figures first, so nearer ones are painted over them
      fig.mesh.renderOrder = 100 - d * 10;
      fig.shadow.renderOrder = fig.mesh.renderOrder - 1;
      fig.shadow.visible = fig.mesh.visible;
      fig.shadow.position.set(at.x, at.y + tall * 0.012, z);
      fig.shadow.scale.set(wide * 0.95, tall * 0.07, 1);
      (fig.shadow.material as THREE.MeshBasicMaterial).opacity = alpha * (1 - blur * 0.5);
      fig.uniforms.uBlur.value = blur;
      fig.uniforms.uAlpha.value = alpha;
      fig.uniforms.uTime.value = time;
      fig.uniforms.uWind.value = reducedMotion ? 0 : walk;
      const pxH = h * looks[i].scale * height, pxW = pxH * fig.uniforms.uAspect.value;
      fig.box.d = d;
      fig.box.left = x * width - pxW / 2;
      fig.box.right = x * width + pxW / 2;
      fig.box.top = foot * height - pxH;
      fig.box.bottom = foot * height;
    });
    pathUniforms.uOffset.value = position * 4.5;
  };

  return {
    setTarget(p) {
      target = p;
      if (reducedMotion) position = p;
      invalidate();
    },
    pick(x, y) {
      const hits = figures
        .filter((f) => f.mesh.visible && f.box.d > -0.5 && x > f.box.left && x < f.box.right && y > f.box.top && y < f.box.bottom)
        .sort((a, b) => a.box.d - b.box.d);
      return hits[0]?.box ?? null;
    },
    resize(w, h) {
      width = w;
      height = h;
      slots = w / h < 0.9 ? TALL : WIDE;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      buildPath();
    },
    frame(time, dt) {
      if (reducedMotion) { position = target; velocity = 0; }
      else {
        // critically damped spring: eases in and out, and can be retargeted mid-walk
        const stiffness = 5.2;
        for (let k = 0; k < 2; k++) {
          const step = dt / 2;
          velocity += (stiffness * stiffness * (target - position) - 2 * stiffness * velocity) * step;
          position += velocity * step;
        }
        eased.lerp(pointer, 1 - Math.exp(-3 * dt));
        camera.position.x = eased.x * 0.35;
        camera.position.y = -eased.y * 0.18;
      }
      const front = looks[(((Math.round(position) % n) + n) % n)].piece.threads;
      colors.forEach((c, k) => {
        wanted.set(front[k]);
        c.value.lerp(wanted, reducedMotion ? 1 : 1 - Math.exp(-4 * dt));
      });
      layout(time);
      renderer.render(scene, camera);
      if (!announced && loaded === n) { announced = true; onFirstFrame(); }
    },
    dispose() {
      window.removeEventListener('pointermove', onPointer);
      textures.forEach((t) => t.dispose());
      figures.forEach((f) => { (f.mesh.material as THREE.Material).dispose(); (f.shadow.material as THREE.Material).dispose(); });
      plane.dispose(); flat.dispose(); pathGeo.dispose(); (path.material as THREE.Material).dispose();
      mask.dispose(); shadowMap.dispose();
    },
  };
}
