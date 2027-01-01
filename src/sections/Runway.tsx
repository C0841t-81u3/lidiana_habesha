import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { PieceDialog, usePieceParam } from '../components/PieceDialog';
import { looks } from '../data/runway';
import { inquiryForPiece } from '../lib/inquiry';
import { site } from '../lib/site';
import { createRunway, type RunwayHandle } from '../three/runway';
import { useStage } from '../three/useStage';
import './Runway.css';

const n = looks.length;
const mod = (i: number) => ((i % n) + n) % n;

export function Runway() {
  const sectionRef = useRef<HTMLElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const { open, searchWith } = usePieceParam();
  const { hostRef, handleRef, failed, ready } = useStage<RunwayHandle>((ctx) =>
    createRunway(ctx, { looks, onFirstFrame: () => setLoading(false) }),
  );
  const index = mod(step);
  const look = looks[index];

  // Page scroll drives the runway: each stretch of scroll is one look.
  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const travel = el.offsetHeight - window.innerHeight;
      const t = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / travel));
      setStep(Math.round(t * (n - 1)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  useEffect(() => { handleRef.current?.setTarget(step); }, [step, ready, handleRef]);

  const goTo = useCallback((i: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const travel = el.offsetHeight - window.innerHeight;
    const clamped = Math.min(n - 1, Math.max(0, i));
    window.scrollTo({ top: el.offsetTop + (travel * clamped) / (n - 1), behavior: 'smooth' });
  }, []);

  // swipe sideways, or tap a figure
  const press = useRef<{ x: number; y: number } | null>(null);
  const at = (e: PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return handleRef.current?.pick(e.clientX - r.left, e.clientY - r.top) ?? null;
  };
  const onDown = (e: PointerEvent) => { press.current = { x: e.clientX, y: e.clientY }; };
  const onUp = (e: PointerEvent) => {
    const from = press.current;
    press.current = null;
    if (!from) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { goTo(step + (dx < 0 ? 1 : -1)); return; }
    if (Math.hypot(dx, dy) > 8) return;
    const hit = at(e);
    if (!hit) return;
    if (hit.index === index) open(look.piece.id);
    else goTo(step + Math.round(hit.d));
  };
  const onMove = (e: PointerEvent) => {
    const ring = ringRef.current;
    if (!ring || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    ring.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`;
    const hit = at(e);
    ring.dataset.over = hit ? 'true' : 'false';
    (e.currentTarget as HTMLElement).style.cursor = hit ? 'pointer' : 'default';
  };

  const skip = () => {
    const el = sectionRef.current;
    if (el) window.scrollTo({ top: el.offsetTop + el.offsetHeight - 72, behavior: 'smooth' });
  };

  return (
    <section ref={sectionRef} className="runway" style={{ height: `calc(${(n - 1) * 70}svh + 100svh)` }} aria-labelledby="runway-title">
      <div className="runway-view">
        <div className="runway-stage" onPointerDown={onDown} onPointerUp={onUp} onPointerMove={onMove} onPointerCancel={() => { press.current = null; }}>
          {failed
            ? <img className="runway-fallback" src={look.figure} alt={look.piece.title} />
            : <div ref={hostRef} className="runway-canvas" />}
          <span ref={ringRef} className="runway-ring" aria-hidden="true" />
        </div>
        {loading && !failed && <p className="runway-loading" role="status">Bringing out the looks</p>}

        <header className="runway-title">
          <p className="runway-geez" lang="am">{site.nameAmharic}</p>
          <h1 id="runway-title">Habesha clothes, ready or made for you</h1>
          <p className="runway-lead">Kemis, matching couple and family outfits and custom orders, at {site.address[0]}.</p>
        </header>

        <aside className="runway-details" aria-label="Close-ups of this look">
          <div className="runway-track" style={{ '--i': index } as React.CSSProperties}>
            {looks.map((l, i) => (
              <ul key={l.piece.id} inert={i !== index}>
                {l.details.map((d) => (
                  <li key={d.label}>
                    <button type="button" onClick={() => open(l.piece.id)}>
                      <img src={d.image} alt="" loading="lazy" decoding="async" />
                      <span>{d.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </aside>

        <div className="runway-now">
          <p className="runway-number" aria-hidden="true">
            Look
            <span className="runway-roll">
              <span style={{ transform: `translateY(${-index}em)` }}>{looks.map((l, i) => <b key={l.piece.id}>{i + 1}</b>)}</span>
            </span>
            <small>of {n}</small>
          </p>
          <p className="runway-name" aria-live="polite"><span className="sr-only">Look {index + 1}: </span>{look.piece.title}</p>
          <div className="runway-actions">
            <Link className="btn btn--solid" to={inquiryForPiece(look.piece.id)}>Ask about this look</Link>
            <Link className="runway-photo" to={{ search: searchWith(look.piece.id) }}>See the photo</Link>
          </div>
        </div>

        <div className="runway-controls">
          <button type="button" onClick={() => goTo(step - 1)} disabled={step === 0} aria-label="Previous look">‹</button>
          <button type="button" onClick={() => goTo(step + 1)} disabled={step === n - 1} aria-label="Next look">›</button>
          <button type="button" className="runway-skip" onClick={skip}>Skip the runway</button>
        </div>
      </div>
      <PieceDialog />
    </section>
  );
}
