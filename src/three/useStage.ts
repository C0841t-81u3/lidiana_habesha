import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface SceneContext {
  renderer: THREE.WebGLRenderer;
  canvas: HTMLCanvasElement;
  reducedMotion: boolean;
  /** request one redraw (needed only when reducedMotion is true) */
  invalidate: () => void;
}
export interface SceneHandle {
  resize(width: number, height: number): void;
  /** t and dt are in seconds */
  frame(t: number, dt: number): void;
  dispose(): void;
}

/**
 * Owns the renderer for one canvas: sizing, pixel-ratio cap, pausing when
 * off-screen or in a background tab, reduced motion, cleanup.
 * Attach `hostRef` to a sized element; the canvas is created inside it.
 * `failed` is true when WebGL is unavailable, so show a plain fallback.
 * `create` is read once on mount; push later changes through `handleRef`.
 */
export function useStage<H extends SceneHandle>(create: (ctx: SceneContext) => H) {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<H | null>(null);
  const invalidateRef = useRef<() => void>(() => {});
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    canvas.setAttribute('aria-hidden', 'true');
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      return;
    }
    host.appendChild(canvas);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0, visible = true, last = performance.now(), elapsed = 0, dirty = true;
    const invalidate = () => { dirty = true; };
    invalidateRef.current = invalidate;
    const handle = create({ renderer, canvas, reducedMotion, invalidate });
    handleRef.current = handle;

    const resize = () => {
      const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      handle.resize(w, h);
      dirty = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; dirty = true; });
    io.observe(host);

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      if (!visible || document.hidden) return;
      // With reduced motion, time is frozen and we only redraw on demand.
      if (reducedMotion) { if (dirty) { dirty = false; handle.frame(100, 1); } return; }
      elapsed += dt;
      handle.frame(elapsed, dt);
    };
    raf = requestAnimationFrame(loop);
    // If the GPU drops the context, stop drawing and show the plain fallback.
    const onLost = () => { cancelAnimationFrame(raf); setFailed(true); };
    canvas.addEventListener('webglcontextlost', onLost);
    // Textures load asynchronously; redraw a few times so still frames are complete.
    const late = [300, 1200, 3000].map((ms) => window.setTimeout(invalidate, ms));
    setReady(true);

    return () => {
      canvas.removeEventListener('webglcontextlost', onLost);
      cancelAnimationFrame(raf);
      late.forEach(clearTimeout);
      ro.disconnect();
      io.disconnect();
      handle.dispose();
      handleRef.current = null;
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      setReady(false);
    };
  }, []);

  return { hostRef, handleRef, failed, ready, invalidate: () => invalidateRef.current() };
}
