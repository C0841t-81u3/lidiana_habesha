import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { pieceById } from '../data/pieces';
import type { TiletDesign } from '../lib/inquiry';
import { createTiletBand, drawTiletThumbnail, type PatternId, type TiletBand } from '../three/tilet';
import { useStage } from '../three/useStage';
import './StudioTeaser.css';

const design = (pattern: PatternId, pieceId: string): TiletDesign => ({ pattern, colors: pieceById(pieceId)!.threads });

const FIRST = design('diamonds', 'ivory-gold');
const CYCLE = [
  design('arrows', 'bright-pair'),
  design('zigzag', 'zigzag-pair'),
  design('triangles', 'triangle-suit'),
  design('cross', 'white-pair'),
  design('stripes', 'red-sash'),
  FIRST,
];

export function StudioTeaser() {
  const [shown, setShown] = useState(FIRST);
  const [paused, setPaused] = useState(false);
  const { hostRef, handleRef, failed, ready } = useStage<TiletBand>((ctx) =>
    createTiletBand(ctx, { design: FIRST, cycle: CYCLE, onDesign: setShown }),
  );
  useEffect(() => { handleRef.current?.setPaused(paused); }, [paused, ready, handleRef]);
  const flat = useMemo(() => (failed ? drawTiletThumbnail(FIRST) : ''), [failed]);
  const studioLink = `/studio?pattern=${shown.pattern}&colors=${shown.colors.map((c) => c.slice(1)).join('.')}`;

  return (
    <section className="teaser on-ink" aria-labelledby="teaser-title">
      <div className="teaser-text">
        <h2 id="teaser-title">Design your own tilet</h2>
        <p>Pick a pattern and three thread colours, then send it to the shop to talk it through.</p>
        <Link className="btn" to={studioLink}>Open the design studio</Link>
      </div>
      {failed ? (
        <div className="teaser-flat" style={{ backgroundImage: `url(${flat})` }} />
      ) : (
        <div className="teaser-stage">
          <div ref={hostRef} className="teaser-canvas" />
          <button type="button" className="teaser-pause" onClick={() => setPaused((p) => !p)}>
            {paused ? 'Play motion' : 'Pause motion'}
          </button>
        </div>
      )}
    </section>
  );
}
