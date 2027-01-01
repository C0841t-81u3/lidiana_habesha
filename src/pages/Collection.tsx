import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as THREE from 'three';
import { pieces, type Category } from '../data/pieces';
import { useStage, type SceneHandle } from '../three/useStage';
import { PIECE_PUSHED, PieceDialog, usePieceParam } from '../components/PieceDialog';
import './Collection.css';

const filters: { key: string; label: string; category?: Category }[] = [
  { key: 'all', label: 'All' },
  { key: 'women', label: 'Women', category: 'Women' },
  { key: 'men', label: 'Men', category: 'Men' },
  { key: 'together', label: 'Couples & family', category: 'Couples & family' },
];

/* ---- one shared canvas that ripples whichever photo is under the pointer ---- */

interface RippleHandle extends SceneHandle {
  over(img: HTMLImageElement, x: number, y: number): void;
  leave(): void;
}

const rippleVertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
const rippleFragment = /* glsl */ `
uniform sampler2D uMap;
uniform vec2 uAt;
uniform float uEnergy, uTime, uAspect;
varying vec2 vUv;
void main() {
  vec2 size = vec2(uAspect, 1.0);
  vec2 d = (vUv - uAt) * size;
  float r = length(d);
  // the hem of the photo stays pinned
  vec2 edge = min(vUv, 1.0 - vUv);
  float pin = smoothstep(0.0, 0.08, edge.x) * smoothstep(0.0, 0.08, edge.y);
  float ring = sin(r * 34.0 - uTime * 7.0) * exp(-r * 3.2);
  float fold = sin(vUv.x * 17.0 + sin(vUv.y * 3.0) * 1.5 - uTime * 2.4) * 0.35;
  float k = uEnergy * pin;
  vec2 shift = (d / max(r, 0.001)) / size * ring * 0.006 + vec2(fold * 0.0035, 0.0);
  vec3 col = texture2D(uMap, vUv + shift * k).rgb;
  col *= 1.0 + (ring * 0.14 + fold * 0.16) * k;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

function Ripple({ api }: { api: { current: RippleHandle | null } }) {
  const { hostRef, handleRef, failed, ready } = useStage<RippleHandle>(({ renderer }) => {
    const host = hostRef.current!;
    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    const uniforms = {
      uMap: { value: null as THREE.Texture | null }, uAt: { value: new THREE.Vector2(0.5, 0.5) },
      uEnergy: { value: 0 }, uTime: { value: 0 }, uAspect: { value: 0.8 },
    };
    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({ vertexShader: rippleVertex, fragmentShader: rippleFragment, uniforms });
    scene.add(new THREE.Mesh(geo, mat));
    const cache = new Map<string, THREE.Texture>();
    let hovering = false, active = false;

    return {
      over(img, x, y) {
        if (!img.complete || !img.naturalWidth) return;
        let tex = cache.get(img.src);
        if (!tex) {
          tex = new THREE.Texture(img);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.needsUpdate = true;
          cache.set(img.src, tex);
        }
        const r = img.getBoundingClientRect();
        const box = host.parentElement!.getBoundingClientRect();
        if (uniforms.uMap.value !== tex || !active) {
          uniforms.uMap.value = tex;
          uniforms.uEnergy.value = 0;
          host.style.opacity = '0';
          Object.assign(host.style, { left: `${r.left - box.left}px`, top: `${r.top - box.top}px`, width: `${r.width}px`, height: `${r.height}px` });
        }
        uniforms.uAspect.value = r.width / r.height;
        uniforms.uAt.value.set((x - r.left) / r.width, 1 - (y - r.top) / r.height);
        uniforms.uEnergy.value = Math.min(1, uniforms.uEnergy.value + 0.09);
        hovering = active = true;
      },
      leave() { hovering = false; },
      resize() {},
      frame(t, dt) {
        if (!active) return;
        const rest = hovering ? 0.3 : 0;
        uniforms.uEnergy.value = rest + (uniforms.uEnergy.value - rest) * Math.exp(-dt * (hovering ? 1.6 : 6));
        uniforms.uTime.value = t;
        renderer.render(scene, camera);
        host.style.opacity = '1';
        if (!hovering && uniforms.uEnergy.value < 0.02) {
          active = false;
          host.style.opacity = '0';
        }
      },
      dispose() {
        cache.forEach((t) => t.dispose());
        geo.dispose();
        mat.dispose();
      },
    };
  });

  useEffect(() => {
    api.current = handleRef.current;
    return () => { api.current = null; };
  }, [ready, api, handleRef]);

  return failed ? null : <div ref={hostRef} className="col-ripple" aria-hidden="true" />;
}

/* ---- page ---- */

export default function Collection() {
  const [params, setParams] = useSearchParams();
  const { searchWith } = usePieceParam();
  const filter = filters.find((f) => f.key === params.get('show')) ?? filters[0];
  const shown = pieces.filter((p) => !filter.category || p.category === filter.category);
  const ripple = useRef<RippleHandle | null>(null);
  // a ripple needs a real pointer; touch devices get the plain photos
  const [canRipple] = useState(
    () => window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  const choose = (key: string) => {
    ripple.current?.leave();
    setParams(key === 'all' ? {} : { show: key }, { replace: true, preventScrollReset: true });
  };
  const onPointer = (e: PointerEvent<HTMLSpanElement>) => {
    const img = e.currentTarget.querySelector('img');
    if (img && e.pointerType === 'mouse') ripple.current?.over(img, e.clientX, e.clientY);
  };

  return (
    <div className="col">
      <header className="col-head">
        <h1>Collection</h1>
        <p>Open a piece to see it large, check its thread colours and ask the shop about it.</p>
      </header>

      <div className="col-filters" role="group" aria-label="Show">
        {filters.map((f) => (
          <button key={f.key} type="button" aria-pressed={f.key === filter.key} onClick={() => choose(f.key)}>
            {f.label} <span>{pieces.filter((p) => !f.category || p.category === f.category).length}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">Showing {shown.length} {shown.length === 1 ? 'piece' : 'pieces'}</p>

      <div className="col-wall">
        <ul className="col-grid">
          {shown.map((p, i) => (
            <li key={p.id} style={{ '--c0': p.threads[0], '--c1': p.threads[1], '--c2': p.threads[2] } as CSSProperties}>
              <Link to={{ search: searchWith(p.id) }} state={PIECE_PUSHED} preventScrollReset>
                <span className="col-photo" onPointerEnter={onPointer} onPointerMove={onPointer} onPointerLeave={() => ripple.current?.leave()}>
                  <img src={p.image} alt="" width={1080} height={Math.round(1080 / p.aspect)} loading={i < 3 ? 'eager' : 'lazy'} decoding="async" />
                </span>
                <span className="col-hem" aria-hidden="true" />
                <span className="col-name">{p.title}</span>
                <span className="col-detail">{p.detail}</span>
              </Link>
            </li>
          ))}
        </ul>
        {canRipple && <Ripple api={ripple} />}
      </div>

      <PieceDialog ids={shown.map((p) => p.id)} />
    </div>
  );
}
