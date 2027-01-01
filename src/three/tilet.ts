// Procedural tilet: the woven border patterns, drawn thread by thread on a 2D
// canvas, and the 3D band of cotton that carries them.
import * as THREE from 'three';
import type { TiletDesign } from '../lib/inquiry';
import type { SceneContext, SceneHandle } from './useStage';

export const TILET_PATTERNS = [
  { id: 'zigzag', name: 'Zigzag' },
  { id: 'diamonds', name: 'Diamonds' },
  { id: 'triangles', name: 'Triangles' },
  { id: 'cross', name: 'Cross' },
  { id: 'arrows', name: 'Arrows' },
  { id: 'stripes', name: 'Stripes' },
] as const;

export type PatternId = (typeof TILET_PATTERNS)[number]['id'];

export const isPatternId = (x: string | null | undefined): x is PatternId => TILET_PATTERNS.some((p) => p.id === x);

/* ---------------------------------------------------------------- patterns */

/** Thread index 0..2 picks a design colour; WHITE is undyed cotton thread. */
const WHITE = -1;
/** Height of the patterned band, in threads. */
const MAIN = 32;
/** Width of one texture tile, in threads. Every pattern period divides it. */
const COLS = 96;

type Motif = (x: number, y: number) => number;

const MOTIFS: Record<PatternId, Motif> = {
  zigzag(x, y) {
    const tooth = Math.abs((x % 16) - 7.5) - 0.5; // 0..7
    const k = (y + tooth) % 12;
    return [0, 0, 0, WHITE, 1, 1, WHITE, 2, 2, 2, WHITE, 1][k];
  },
  diamonds(x, y) {
    const dx = Math.abs((x % 32) - 15.5);
    const dy = Math.abs(y - 15.5);
    const d = dx + dy; // 1 .. 31
    if (d > 16) {
      // the triangles left between two diamonds
      const e = 16 - dx + (16 - dy); // distance from the triangle's base corner
      if (d <= 18) return 0;
      if (e <= 4) return 0;
      if (e <= 6) return 2;
      return 1;
    }
    if (d > 13) return 1;
    // four small lozenges around a centre
    const petal = Math.min(Math.abs(dx - 5) + dy, dx + Math.abs(dy - 5));
    if (d <= 2) return 1;
    if (petal <= 1) return 1;
    if (petal <= 3) return 0;
    return 2;
  },
  triangles(x, y) {
    const row = y < 16 ? 0 : 1;
    const h = y - row * 16; // 0..15
    if (h === 15) return WHITE;
    const shifted = x + row * 8;
    const slot = Math.floor(shifted / 16) % 3;
    const dx = Math.abs((shifted % 16) - 7.5);
    const half = (h + 1) / 2;
    if (dx <= half - 1.5) {
      // upright triangle with a small one woven inside
      if (dx <= half - 5 && h < 13) return WHITE;
      return (slot + row) % 3;
    }
    if (dx < half + 0.5) return WHITE;
    return dx > half + 3.5 && h < 8 ? WHITE : (slot + row + 1) % 3;
  },
  cross(x, y) {
    const dx = Math.abs((x % 32) - 15.5);
    const dy = Math.abs(y - 15.5);
    // nine lozenges set in a cross, each with a darker edge
    const spots: [number, number, number][] = [[0, 0, 2], [5, 5, 0], [10, 0, 0], [0, 10, 0]];
    for (const [sx, sy, colour] of spots) {
      const d = Math.abs(dx - sx) + Math.abs(dy - sy);
      if (d <= 3) return colour;
      if (d <= 5) return 1;
    }
    // small lozenges between neighbouring crosses
    const gap = 16 - dx + Math.abs(dy - 9);
    if (gap <= 2) return 2;
    if (gap <= 4) return 0;
    const mid = 16 - dx + dy;
    if (mid <= 3) return mid <= 1 ? 1 : 0;
    return WHITE;
  },
  arrows(x, y) {
    if (y === 15 || y === 16) return 1;
    if (y === 0 || y === 31 || y === 14 || y === 17) return x % 4 < 2 ? 1 : WHITE;
    const top = y < 16;
    const off = Math.abs(y - (top ? 7.5 : 23.5)) - 0.5; // 0..6
    const k = ((top ? x + off : COLS - 1 - x + off) + COLS) % 24;
    if (k % 8 === 7) return WHITE;
    if (k % 8 === 6) return 1;
    return Math.floor(k / 8) === 1 ? 2 : Math.floor(k / 8) === 2 ? (top ? 1 : 0) : 0;
  },
  stripes(x, y) {
    const m = y < 16 ? y : 31 - y; // mirrored: 0 at both edges, 15 in the middle
    if (m < 3) return 1;
    if (m === 3) return WHITE;
    if (m < 8) return 0;
    if (m === 8) return WHITE;
    if (m < 10) return 2;
    if (m === 10) return WHITE;
    if (m === 11) return 1;
    // dotted centre stripe
    return (Math.floor(x / 4) + Math.floor((y - 12) / 4)) % 2 === 0 ? 0 : 2;
  },
};

/** Narrow lines framing the pattern, top to bottom. null is bare cloth. */
type Line = null | { c: number; dash?: number };
const gap: Line = null;
const solid = (c: number): Line => ({ c });
const dash = (c: number, n: number): Line => ({ c, dash: n });
const HEAD: Line[] = [solid(0), solid(0), dash(1, 2), gap, gap, gap, dash(1, 1), solid(0), solid(0), gap];
const FOOT: Line[] = [gap, solid(0), solid(0), dash(1, 1), gap, gap, solid(1), solid(1)];
const ROWS = HEAD.length + MAIN + FOOT.length;

function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s: number) => {
    const v = (n >> s) & 255;
    return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f);
  };
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Weaves one tile. Bare cloth stays transparent. */
function weave(design: TiletDesign, cell: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = COLS * cell;
  canvas.height = ROWS * cell;
  const g = canvas.getContext('2d')!;
  const motif = MOTIFS[isPatternId(design.pattern) ? design.pattern : 'zigzag'];
  const colour = (i: number) => (i === WHITE ? '#f3efe4' : design.colors[i]);

  const threadAt = (x: number, row: number): number | null => {
    if (row >= HEAD.length && row < HEAD.length + MAIN) return motif(x, row - HEAD.length);
    const line = row < HEAD.length ? HEAD[row] : FOOT[row - HEAD.length - MAIN];
    if (!line) return null;
    return line.dash && Math.floor(x / line.dash) % 2 ? null : line.c;
  };

  for (let row = 0; row < ROWS; row++) {
    const y = row * cell;
    let x = 0;
    while (x < COLS) {
      const c = threadAt(x, row);
      // a float runs until the colour changes or a warp thread ties it down
      let end = x + 1;
      while (end < COLS && threadAt(end, row) === c && (end + row * 2) % 4 !== 0) end++;
      if (c !== null) {
        const base = colour(c);
        const x0 = x * cell, w = (end - x) * cell;
        const jitter = (hash(x, row) - 0.5) * 0.16;
        g.fillStyle = shade(base, -0.38);
        g.fillRect(x0, y, w, cell);
        g.fillStyle = shade(base, jitter);
        g.beginPath();
        g.roundRect(x0 + cell * 0.04, y + cell * 0.08, w - cell * 0.08, cell * 0.84, cell * 0.38);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.3)';
        g.fillRect(x0 + cell * 0.3, y + cell * 0.2, w - cell * 0.6, cell * 0.18);
        g.fillStyle = 'rgba(0,0,0,0.2)';
        g.fillRect(x0 + cell * 0.2, y + cell * 0.68, w - cell * 0.4, cell * 0.2);
      }
      x = end;
    }
  }
  return canvas;
}

/** Undyed, slightly slubby handloom cotton. Tiles in both directions. */
function weaveCotton(): HTMLCanvasElement {
  const size = 256, t = 4;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#f2f0e9';
  g.fillRect(0, 0, size, size);
  const n = size / t;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      g.fillStyle = (i + j) % 2 ? `rgba(255,255,255,${0.35 + hash(i, j) * 0.3})` : `rgba(120,108,88,${hash(j, i) * 0.11})`;
      g.fillRect(i * t, j * t + 0.5, t, t - 1);
    }
  }
  for (let k = 0; k < 46; k++) {
    g.fillStyle = hash(k, 1) > 0.5 ? 'rgba(140,128,104,0.13)' : 'rgba(255,255,255,0.75)';
    g.fillRect(hash(k, 2) * (size - 60), Math.floor(hash(k, 3) * n) * t, 12 + hash(k, 4) * 48, t - 1);
  }
  return canvas;
}

const thumbs = new Map<string, string>();

/** A flat picture of a design on cotton, as a data URL. Repeats seamlessly sideways. */
export function drawTiletThumbnail(design: TiletDesign): string {
  const key = [design.pattern, ...design.colors].join('.');
  const hit = thumbs.get(key);
  if (hit) return hit;
  const band = weave(design, 4);
  const canvas = document.createElement('canvas');
  canvas.width = band.width;
  canvas.height = band.height + 16;
  const g = canvas.getContext('2d');
  if (!g) return '';
  g.fillStyle = '#f2f0e9';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.drawImage(band, 0, 8);
  const url = canvas.toDataURL('image/png');
  if (thumbs.size > 80) thumbs.clear();
  thumbs.set(key, url);
  return url;
}

/* ------------------------------------------------------------- the 3D band */

const CLOTH_H = 3;
const THREAD = 0.028;
const TILE_W = COLS * THREAD;
const BAND_H = ROWS * THREAD;
const HEM = 0.09;
const SWEEP_SECONDS = 1.5;

// The shape of the cloth. surface() below must stay identical to surf() here.
const VERT = /* glsl */ `
uniform float uTime, uLen;
varying vec2 vUv;
varying vec3 vNormalV, vViewPos;
varying float vFold;
vec3 surf(vec2 q) {
  float x = (q.x - 0.5) * uLen;
  float y = (q.y - 0.5) * ${CLOTH_H.toFixed(1)};
  float hang = 1.0 - q.y;
  float z = 0.5 * sin(x * 0.62 + uTime * 0.5)
          + 0.15 * sin(x * 1.9 - uTime * 0.95 + y * 0.9) * (0.35 + hang)
          + 0.085 * sin(x * 4.3 + 1.7 * sin(x * 1.1) + uTime * 0.6) * hang * hang;
  float a = 0.26 * sin(x * 0.45 - uTime * 0.3);
  float yy = y * cos(a) + 0.24 * sin(x * 0.5 - uTime * 0.4) + 0.05 * sin(x * 2.3 - uTime * 1.1) * hang;
  return vec3(x, yy, z + y * sin(a));
}
void main() {
  vUv = uv;
  vec3 p = surf(uv);
  vec3 du = surf(uv + vec2(0.02 / uLen, 0.0)) - p;
  vec3 dv = surf(uv + vec2(0.0, 0.006)) - p;
  vNormalV = normalize(normalMatrix * cross(du, dv));
  vFold = p.z;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vViewPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

function surface(u: number, v: number, t: number, len: number, out: THREE.Vector3): THREE.Vector3 {
  const x = (u - 0.5) * len;
  const y = (v - 0.5) * CLOTH_H;
  const hang = 1 - v;
  const z = 0.5 * Math.sin(x * 0.62 + t * 0.5)
    + 0.15 * Math.sin(x * 1.9 - t * 0.95 + y * 0.9) * (0.35 + hang)
    + 0.085 * Math.sin(x * 4.3 + 1.7 * Math.sin(x * 1.1) + t * 0.6) * hang * hang;
  const a = 0.26 * Math.sin(x * 0.45 - t * 0.3);
  const yy = y * Math.cos(a) + 0.24 * Math.sin(x * 0.5 - t * 0.4) + 0.05 * Math.sin(x * 2.3 - t * 1.1) * hang;
  return out.set(x, yy, z + y * Math.sin(a));
}

const FRAG = /* glsl */ `
uniform sampler2D uCotton, uPrev, uNext;
uniform float uLen, uFront, uSweeping;
varying vec2 vUv;
varying vec3 vNormalV, vViewPos;
varying float vFold;
float rnd(float n) { return fract(sin(n * 91.7) * 43758.5453); }
void main() {
  float x = (vUv.x - 0.5) * uLen;
  float y = vUv.y * ${CLOTH_H.toFixed(1)};

  // fringed ends
  float end = min(vUv.x, 1.0 - vUv.x) * uLen;
  if (end < 0.26 && fract(y * 17.0 + 0.3 * sin(end * 30.0 + floor(y * 17.0))) > 0.5) discard;

  vec3 col = texture2D(uCotton, vec2(x, y) / 1.15).rgb;

  float tv = (y - ${HEM.toFixed(3)}) / ${BAND_H.toFixed(3)};
  vec2 st = vec2(x / ${TILE_W.toFixed(3)}, tv);
  vec4 before = texture2D(uPrev, st);
  vec4 after = texture2D(uNext, st);
  float inBand = step(0.0, tv) * step(tv, 1.0);

  // the weft is laid row by row, so the leading edge is ragged
  float row = floor(tv * ${ROWS.toFixed(1)});
  float behind = (uFront - vUv.x) * uLen + (rnd(row) - 0.5) * 0.3;
  float laid = mix(1.0, step(0.0, behind), uSweeping);
  vec4 band = mix(before, after, laid) * inBand;
  float fresh = uSweeping * laid * inBand * exp(-max(behind, 0.0) * 3.5);

  // the band sits proud of the cloth and casts a thin shadow below itself
  col *= 1.0 - 0.14 * smoothstep(-0.05, 0.0, tv) * step(tv, 0.0);
  col = col * (1.0 - band.a) + band.rgb;
  col += fresh * 0.3 * band.a;

  // selvedge along the top
  col *= 1.0 - 0.09 * smoothstep(2.93, 2.94, y) * (0.5 + 0.5 * step(0.5, fract(x * 14.0)));

  vec3 n = normalize(vNormalV) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 l = normalize(vec3(-0.55, 0.5, 0.62));
  vec3 v = normalize(-vViewPos);
  float diff = clamp(dot(n, l) * 0.62 + 0.38, 0.0, 1.0);
  vec3 light = mix(vec3(0.50, 0.50, 0.68), vec3(1.07, 1.05, 1.0), smoothstep(0.0, 0.95, diff));
  light *= 0.93 + 0.07 * smoothstep(-0.6, 0.4, vFold);
  col *= light;
  float spec = pow(max(dot(reflect(-l, n), v), 0.0), 9.0);
  col += spec * (0.05 + 0.24 * band.a) * (col + 0.15);
  if (!gl_FrontFacing) col *= 0.88;
  gl_FragColor = vec4(col, 1.0);
}`;

export interface TiletBandOptions {
  design: TiletDesign;
  /** designs to weave in turn, for an unattended display */
  cycle?: TiletDesign[];
  onDesign?: (design: TiletDesign) => void;
}

export interface TiletBand extends SceneHandle {
  setDesign(design: TiletDesign): void;
  setPaused(paused: boolean): void;
  /** turn the cloth by an amount in radians */
  nudge(yaw: number, pitch?: number): void;
}

const CYCLE_SECONDS = 4.5;
const keyOf = (d: TiletDesign) => [d.pattern, ...d.colors].join('.');
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function createTiletBand(ctx: SceneContext, opts: TiletBandOptions): TiletBand {
  const { renderer, canvas, reducedMotion, invalidate } = ctx;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);
  const group = new THREE.Group();
  scene.add(group);

  const texture = (source: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(source);
    t.wrapS = THREE.RepeatWrapping;
    t.premultiplyAlpha = true;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
  };
  const blank = document.createElement('canvas');
  blank.width = blank.height = 2;
  const cotton = texture(weaveCotton());
  cotton.wrapT = THREE.RepeatWrapping;

  const uniforms = {
    uTime: { value: 0 },
    uLen: { value: 12 },
    uFront: { value: 0 },
    uSweeping: { value: 0 },
    uCotton: { value: cotton as THREE.Texture },
    uPrev: { value: texture(blank) as THREE.Texture },
    uNext: { value: null as unknown as THREE.Texture },
  };
  uniforms.uNext.value = uniforms.uPrev.value;

  const geometry = new THREE.PlaneGeometry(1, 1, 420, 44);
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide });
  const cloth = new THREE.Mesh(geometry, material);
  cloth.frustumCulled = false; // the vertex shader moves everything
  group.add(cloth);

  // The shuttle that carries the thread across during a re-weave.
  const shuttle = new THREE.Group();
  const boat = new THREE.Shape();
  boat.moveTo(-0.55, 0);
  boat.quadraticCurveTo(-0.22, 0.17, 0, 0.17);
  boat.quadraticCurveTo(0.22, 0.17, 0.55, 0);
  boat.quadraticCurveTo(0.22, -0.17, 0, -0.17);
  boat.quadraticCurveTo(-0.22, -0.17, -0.55, 0);
  const hole = new THREE.Path();
  hole.absellipse(0, 0, 0.24, 0.085, 0, Math.PI * 2, true, 0);
  boat.holes.push(hole);
  const boatGeo = new THREE.ExtrudeGeometry(boat, { depth: 0.08, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
  const wood = new THREE.MeshStandardMaterial({ color: '#a8713d', roughness: 0.45 });
  const spoolGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.4, 20);
  const spool = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const bobbin = new THREE.Mesh(spoolGeo, spool);
  bobbin.rotation.z = Math.PI / 2;
  bobbin.position.z = 0.05;
  shuttle.add(new THREE.Mesh(boatGeo, wood), bobbin);
  shuttle.visible = false;
  group.add(shuttle);
  const sun = new THREE.DirectionalLight('#fff4e0', 2.2);
  sun.position.set(-3, 3, 5);
  scene.add(sun, new THREE.HemisphereLight('#ffffff', '#4a466e', 1.6));

  let progress = 1;
  let sweepFrom = 0, sweepTo = 1;
  let current = '';
  let paused = false;
  let clock = 2;
  let sinceChange = 0;
  let cycleAt = 0;
  let yaw = -0.24, pitch = 0.1, spin = 0;

  const retire = (t: THREE.Texture) => {
    if (t !== uniforms.uPrev.value && t !== uniforms.uNext.value) t.dispose();
  };

  function setDesign(design: TiletDesign) {
    const key = keyOf(design);
    if (key === current) return;
    current = key;
    sinceChange = 0;
    const oldPrev = uniforms.uPrev.value;
    const oldNext = uniforms.uNext.value;
    const next = texture(weave(design, 10));
    // A change made while the shuttle is still early in its pass just takes over that pass.
    if (progress >= 1 || progress > 0.65 || reducedMotion) {
      uniforms.uPrev.value = oldNext;
      progress = reducedMotion ? 1 : 0;
    }
    uniforms.uNext.value = next;
    if (reducedMotion) uniforms.uPrev.value = next;
    retire(oldPrev);
    retire(oldNext);
    spool.color.set(design.colors[0]);
    invalidate();
  }
  setDesign(opts.design);

  // drag to turn; vertical swipes are left to the page
  canvas.style.touchAction = 'pan-y';
  canvas.style.cursor = 'grab';
  let drag: { id: number; x: number; y: number } | null = null;
  const nudge = (dy: number, dp = 0) => {
    yaw = clamp(yaw + dy, -0.95, 0.95);
    pitch = clamp(pitch + dp, -0.45, 0.6);
    invalidate();
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    spin = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  };
  const move = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = (e.clientX - drag.x) * 0.006;
    nudge(dx, e.pointerType === 'mouse' ? (e.clientY - drag.y) * 0.004 : 0);
    spin = dx;
    drag.x = e.clientX;
    drag.y = e.clientY;
  };
  const up = () => {
    drag = null;
    canvas.style.cursor = 'grab';
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('lostpointercapture', up);

  const at = new THREE.Vector3(), along = new THREE.Vector3(), across = new THREE.Vector3(), normal = new THREE.Vector3();
  const basis = new THREE.Matrix4();

  return {
    setDesign,
    setPaused(p) {
      paused = p;
      invalidate();
    },
    nudge,
    resize(width, height) {
      camera.aspect = width / height;
      const viewH = 4.3;
      const distance = viewH / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      camera.position.set(0, 0, distance);
      camera.updateProjectionMatrix();
      const viewW = viewH * camera.aspect;
      const len = Math.max(10.5, viewW * 1.4);
      uniforms.uLen.value = len;
      sweepFrom = Math.max(-0.02, 0.5 - (viewW * 0.6) / len);
      sweepTo = Math.min(1.02, 0.5 + (viewW * 0.6) / len);
    },
    frame(_t, dt) {
      const moving = !reducedMotion && !paused;
      if (moving) {
        clock += dt;
        sinceChange += dt;
        if (opts.cycle?.length && sinceChange > CYCLE_SECONDS && !drag) {
          const design = opts.cycle[cycleAt++ % opts.cycle.length];
          setDesign(design);
          opts.onDesign?.(design);
        }
      }
      if (progress < 1) progress = Math.min(1, progress + dt / SWEEP_SECONDS);
      const sweeping = progress < 1;
      if (!sweeping && uniforms.uPrev.value !== uniforms.uNext.value) {
        const old = uniforms.uPrev.value;
        uniforms.uPrev.value = uniforms.uNext.value;
        retire(old);
      }
      const eased = progress * progress * (3 - 2 * progress);
      const front = THREE.MathUtils.lerp(sweepFrom, sweepTo, eased);
      uniforms.uTime.value = clock;
      uniforms.uFront.value = front;
      uniforms.uSweeping.value = sweeping ? 1 : 0;

      shuttle.visible = sweeping;
      if (sweeping) {
        const len = uniforms.uLen.value;
        const v = (HEM + BAND_H * 0.5) / CLOTH_H;
        surface(front, v, clock, len, at);
        surface(front + 0.02 / len, v, clock, len, along).sub(at).normalize();
        surface(front, v + 0.01, clock, len, across).sub(at).normalize();
        normal.crossVectors(along, across).normalize();
        across.crossVectors(normal, along);
        shuttle.quaternion.setFromRotationMatrix(basis.makeBasis(along, across, normal));
        shuttle.position.copy(at).addScaledVector(normal, 0.14);
      }

      if (!drag && Math.abs(spin) > 0.0005) {
        nudge(spin);
        spin *= Math.pow(0.9, dt * 60);
      }
      const sway = reducedMotion ? 0 : Math.sin(clock * 0.23) * 0.05;
      group.rotation.set(pitch, yaw + sway, -0.055);
      renderer.render(scene, camera);
    },
    dispose() {
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('lostpointercapture', up);
      geometry.dispose();
      material.dispose();
      boatGeo.dispose();
      wood.dispose();
      spoolGeo.dispose();
      spool.dispose();
      cotton.dispose();
      uniforms.uPrev.value.dispose();
      uniforms.uNext.value.dispose();
    },
  };
}
