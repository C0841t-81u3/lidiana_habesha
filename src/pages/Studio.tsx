import { useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { pieces } from '../data/pieces';
import { OrderLinks } from '../components/OrderLinks';
import { inquiryForTilet, type TiletDesign } from '../lib/inquiry';
import { orderMessage, tiletLines } from '../lib/order';
import { createTiletBand, drawTiletThumbnail, isPatternId, TILET_PATTERNS, type PatternId, type TiletBand } from '../three/tilet';
import { useStage } from '../three/useStage';
import './Studio.css';

type Colors = TiletDesign['colors'];

const SWATCHES: [string, string][] = [
  ['#8e1f24', 'Wine red'], ['#b4232a', 'Madder red'], ['#d9541e', 'Orange'], ['#e3a11b', 'Saffron'], ['#b8892f', 'Gold'], ['#e8d67a', 'Butter'],
  ['#14532d', 'Deep green'], ['#1e7a4a', 'Leaf green'], ['#2b5fa5', 'Blue'], ['#1c1a4a', 'Indigo'], ['#3b2a55', 'Plum'], ['#a8266b', 'Magenta'],
  ['#e79bb0', 'Rose'], ['#e8a57a', 'Peach'], ['#8a3b2e', 'Rust'], ['#6b4423', 'Brown'], ['#17151c', 'Black'], ['#f3e9da', 'Ivory'],
];

/** One entry for each distinct set of threads among the real pieces. */
const PALETTES = pieces.filter((p, i) => pieces.findIndex((q) => q.threads.join() === p.threads.join()) === i);

const THREAD_NAMES = ['Main', 'Second', 'Third'];
const DEFAULT: TiletDesign = { pattern: 'diamonds', colors: ['#b8892f', '#17151c', '#e9e4d8'] };

function readColors(raw: string | null): Colors | null {
  const parts = raw?.split('.') ?? [];
  if (parts.length !== 3 || !parts.every((x) => /^[0-9a-f]{6}$/i.test(x))) return null;
  return parts.map((x) => `#${x.toLowerCase()}`) as Colors;
}

function readDesign(params: URLSearchParams): TiletDesign {
  const pattern = params.get('pattern');
  return {
    pattern: isPatternId(pattern) ? pattern : DEFAULT.pattern,
    colors: readColors(params.get('colors')) ?? DEFAULT.colors,
  };
}

const writeDesign = (d: TiletDesign) => `pattern=${d.pattern}&colors=${d.colors.map((c) => c.slice(1)).join('.')}`;

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

export default function Studio() {
  const [params, setParams] = useSearchParams();
  const [design, setDesign] = useState(() => readDesign(params));
  const [thread, setThread] = useState(0);
  const [paused, setPaused] = useState(false);

  // Keep the design in the address, so going back or sharing the link restores it.
  const search = params.toString();
  const written = useRef(search);
  useEffect(() => {
    if (search === written.current) return;
    written.current = search;
    setDesign(readDesign(new URLSearchParams(search)));
  }, [search]);
  useEffect(() => {
    const id = window.setTimeout(() => {
      const next = writeDesign(design);
      if (next === written.current) return;
      written.current = next;
      setParams(next, { replace: true });
    }, 350);
    return () => clearTimeout(id);
  }, [design, setParams]);

  const latest = useRef(design);
  latest.current = design;
  const { hostRef, handleRef, failed, ready } = useStage<TiletBand>((ctx) => createTiletBand(ctx, { design: latest.current }));
  useEffect(() => { handleRef.current?.setDesign(design); }, [design, ready, handleRef]);
  useEffect(() => { handleRef.current?.setPaused(paused); }, [paused, ready, handleRef]);

  const colorsKey = useDeferredValue(design.colors.join());
  const thumbs = useMemo(
    () => TILET_PATTERNS.map((p) => ({ ...p, url: drawTiletThumbnail({ pattern: p.id, colors: colorsKey.split(',') as Colors }) })),
    [colorsKey],
  );
  const flat = useMemo(() => (failed ? drawTiletThumbnail(design) : ''), [failed, design]);

  const setPattern = (pattern: PatternId) => setDesign((d) => ({ ...d, pattern }));
  const setThreadColour = (colour: string) =>
    setDesign((d) => ({ ...d, colors: d.colors.map((c, i) => (i === thread ? colour : c)) as Colors }));

  const surprise = () => {
    setDesign((d) => {
      const threads = pick(PALETTES.filter((p) => p.threads.join() !== d.colors.join())).threads;
      const turn = Math.floor(Math.random() * 3);
      return {
        pattern: pick(TILET_PATTERNS.filter((p) => p.id !== d.pattern)).id,
        colors: [0, 1, 2].map((i) => threads[(i + turn) % 3]) as Colors,
      };
    });
  };

  const turnWithKeys = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key];
    if (!step || e.target !== e.currentTarget) return;
    e.preventDefault();
    handleRef.current?.nudge(step[0], step[1]);
  };

  const patternName = TILET_PATTERNS.find((p) => p.id === design.pattern)?.name ?? design.pattern;
  const source = PALETTES.find((p) => p.threads.join() === design.colors.join());

  return (
    <div className="studio">
      <header className="studio-head">
        <h1>Design your tilet</h1>
        <p>Choose a pattern and three threads, and watch the border being woven.</p>
      </header>

      <div className="studio-stage on-ink">
        <div
          ref={hostRef}
          className="studio-canvas"
          role="group"
          tabIndex={failed ? -1 : 0}
          aria-label={`Preview: ${patternName.toLowerCase()} border on white cotton.${failed ? '' : ' Arrow keys turn the cloth.'}`}
          onKeyDown={turnWithKeys}
        />
        {failed ? (
          <div className="studio-flat">
            <div className="studio-flat-cloth" style={{ backgroundImage: `url(${flat})` }} />
            <p>The 3D cloth cannot run on this device, so this is a flat view of your border.</p>
          </div>
        ) : (
          <div className="studio-stage-bar">
            <span>Drag sideways to turn</span>
            <button type="button" onClick={() => setPaused((p) => !p)}>{paused ? 'Play motion' : 'Pause motion'}</button>
          </div>
        )}
      </div>

      <div className="studio-panel">
        <fieldset className="studio-set">
          <legend>Pattern</legend>
          <div className="studio-patterns">
            {thumbs.map((p) => (
              <label key={p.id} className="studio-pattern">
                <input type="radio" name="studio-pattern" value={p.id} checked={design.pattern === p.id} onChange={() => setPattern(p.id)} />
                <span className="studio-pattern-face">
                  <img src={p.url} alt="" width={384} height={216} />
                  <span>{p.name}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="studio-set">
          <legend>Thread to change</legend>
          <div className="studio-threads">
            {design.colors.map((c, i) => (
              <label key={i} className="studio-thread">
                <input type="radio" name="studio-thread" checked={thread === i} onChange={() => setThread(i)} />
                <span>
                  <i style={{ '--thread': c } as CSSProperties} />
                  {THREAD_NAMES[i]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="studio-set">
          <legend>{THREAD_NAMES[thread]} thread colour</legend>
          <div className="studio-swatches">
            {SWATCHES.map(([hex, name]) => (
              <label key={hex} className="studio-swatch" title={name}>
                <input type="radio" name="studio-swatch" checked={design.colors[thread] === hex} onChange={() => setThreadColour(hex)} />
                <span style={{ background: hex }} />
                <span className="sr-only">{name}</span>
              </label>
            ))}
          </div>
          <label className="studio-any">
            <input type="color" value={design.colors[thread]} onChange={(e) => setThreadColour(e.target.value)} />
            <span>Any other colour</span>
          </label>
        </fieldset>

        <fieldset className="studio-set">
          <legend>Or take all three from a piece</legend>
          <div className="studio-palettes">
            {PALETTES.map((p) => (
              <label key={p.id} className="studio-palette" title={p.title}>
                <input type="radio" name="studio-palette" checked={source?.id === p.id} onChange={() => setDesign((d) => ({ ...d, colors: p.threads }))} />
                <span style={{ background: `linear-gradient(90deg, ${p.threads[0]} 0 50%, ${p.threads[1]} 0 75%, ${p.threads[2]} 0)` }} />
                <span className="sr-only">{p.title}</span>
              </label>
            ))}
          </div>
          <p className="studio-source">{source ? `Threads from: ${source.title}` : 'Your own mix of threads.'}</p>
        </fieldset>

        <p className="studio-note">
          This preview is drawn on screen. It is a starting point for a conversation with the shop, not a proof of the final fabric.
        </p>

        <div className="studio-chat">
          <OrderLinks lead="Or send this design on chat" message={orderMessage("I'd like to ask about a tilet design I made.", tiletLines(design))} />
        </div>

        <div className="studio-actions">
          <Link className="btn btn--solid" to={inquiryForTilet(design)}>Send this design to the shop</Link>
          <button type="button" className="btn" onClick={surprise}>Surprise me</button>
        </div>
      </div>
    </div>
  );
}
