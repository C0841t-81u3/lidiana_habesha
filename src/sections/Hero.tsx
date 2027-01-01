import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { pieceById, type Piece } from '../data/pieces';
import { inquiryForPiece } from '../lib/inquiry';
import { site } from '../lib/site';
import { createLoom, type LoomHandle } from '../three/weave';
import { useStage } from '../three/useStage';
import './Hero.css';

const woven: Piece[] = ['ivory-gold', 'red-hem', 'zigzag-pair', 'rose-dress'].map((id) => pieceById(id)!);

export function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { hostRef, handleRef, failed, ready, invalidate } = useStage<LoomHandle>((ctx) =>
    createLoom(ctx, { pieces: woven, onPiece: setIndex }),
  );
  useEffect(() => { handleRef.current?.setPaused(paused); }, [paused, ready, handleRef]);
  const piece = woven[index];
  const next = () => {
    if (failed) setIndex((i) => (i + 1) % woven.length);
    else { handleRef.current?.next(); invalidate(); }
  };

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-text">
        <h2 id="hero-title">Woven while you watch</h2>
        <p className="hero-lead">Touch the cloth to part the threads. Each photo takes its fringe colours from the garment in it.</p>
        <div className="hero-actions">
          <Link className="btn btn--solid" to="/collection">See the whole collection</Link>
        </div>
        <p className="hero-services">{site.services.join(' and ').replace('Free', 'free')}.</p>
      </div>

      <figure className="hero-figure">
        <div className="hero-stage" role="img" aria-label={`${piece.title}, woven from moving threads`}>
          {failed
            ? <img className="hero-fallback" src={piece.image} alt="" />
            : <div ref={hostRef} className="hero-canvas" />}
        </div>
        <figcaption className="hero-caption">
          <span className="hero-swatches" aria-hidden="true">{piece.threads.map((c) => <i key={c} style={{ background: c }} />)}</span>
          <Link className="hero-piece" to={inquiryForPiece(piece.id)}>Ask about: {piece.title}</Link>
          <span className="hero-controls">
            {!failed && <button type="button" onClick={() => setPaused((p) => !p)}>{paused ? 'Play' : 'Pause'}</button>}
            <button type="button" onClick={next}>Weave next</button>
          </span>
        </figcaption>
      </figure>
    </section>
  );
}
