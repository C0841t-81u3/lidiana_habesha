import { useCallback, useEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { pieceById, pieces } from '../data/pieces';
import { inquiryForPiece } from '../lib/inquiry';
import { orderMessage, pieceLines } from '../lib/order';
import { OrderLinks } from './OrderLinks';
import './PieceDialog.css';

/** History state marking an entry we pushed, so closing can simply go back. */
export const PIECE_PUSHED = { pieceDialog: true };

/** The open piece lives in `?piece=id`, so it can be shared and Back closes it. */
export function usePieceParam() {
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const piece = pieceById(params.get('piece'));
  const pushed = Boolean((location.state as { pieceDialog?: boolean } | null)?.pieceDialog);

  const searchWith = useCallback((id: string | null) => {
    const next = new URLSearchParams(location.search);
    if (id) next.set('piece', id); else next.delete('piece');
    const s = next.toString();
    return s ? `?${s}` : '';
  }, [location.search]);

  const open = useCallback((id: string) => {
    navigate({ search: searchWith(id) }, { state: PIECE_PUSHED, preventScrollReset: true });
  }, [navigate, searchWith]);
  const show = useCallback((id: string) => {
    navigate({ search: searchWith(id) }, { replace: true, state: location.state, preventScrollReset: true });
  }, [navigate, searchWith, location.state]);
  const close = useCallback(() => {
    if (pushed) navigate(-1);
    else navigate({ search: searchWith(null) }, { replace: true, preventScrollReset: true });
  }, [pushed, navigate, searchWith]);

  return { piece, open, show, close, searchWith };
}

/** A plain word for a thread colour, for people who cannot see the swatch. */
function colourName(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  if (l < 0.13) return 'black';
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (l > 0.82) return s > 0.25 ? 'cream' : 'white';
  if (s < 0.15) return 'grey';
  const h = (60 * (max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4) + 360) % 360;
  if (h < 14 || h >= 345) return l > 0.65 ? 'pink' : 'red';
  if (h < 45) return l < 0.34 ? 'brown' : 'orange';
  if (h < 65) return l < 0.55 ? 'gold' : 'yellow';
  if (h < 170) return 'green';
  if (h < 255) return 'blue';
  if (h < 310) return 'purple';
  return l > 0.6 ? 'pink' : 'magenta';
}

export function PieceDialog({ ids }: { /** order for previous and next */ ids?: string[] }) {
  const { piece, show, close } = usePieceParam();
  const ref = useRef<HTMLDialogElement>(null);
  const openRef = useRef(false);
  const closing = useRef(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  openRef.current = Boolean(piece);

  const order = piece && ids?.includes(piece.id) ? ids : pieces.map((p) => p.id);
  const at = piece ? order.indexOf(piece.id) : -1;
  const step = (by: number) => { if (order.length > 1) show(order[(at + by + order.length) % order.length]); };

  const requestClose = () => {
    if (closing.current) return; // never go back twice
    closing.current = true;
    close();
  };

  const isOpen = Boolean(piece);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !isOpen) return;
    closing.current = false;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      root.style.overflow = overflow;
    };
  }, [isOpen]);

  useEffect(() => { ref.current?.querySelector('.pd-scroll')?.scrollTo(0, 0); }, [piece?.id]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return; // leave browser Back alone
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  };
  const onPointerDown = (e: PointerEvent) => { swipe.current = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY }; };
  const onPointerUp = (e: PointerEvent) => {
    const from = swipe.current;
    swipe.current = null;
    if (!from) return;
    const dx = e.clientX - from.x;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - from.y) * 1.4) step(dx < 0 ? 1 : -1);
  };

  return (
    <dialog
      ref={ref}
      className="pd"
      aria-labelledby="pd-title"
      onKeyDown={onKeyDown}
      onCancel={(e) => { e.preventDefault(); requestClose(); }}
      onClose={() => { if (!ref.current?.open && openRef.current) requestClose(); }}
      onClick={(e) => { if (e.target === ref.current) requestClose(); }}
    >
      {piece && (
        <div className="pd-scroll">
          <div className="pd-body">
            <div
              className="pd-photo"
              style={{ '--pd-aspect': piece.aspect } as CSSProperties}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={() => { swipe.current = null; }}
            >
              <img key={piece.id} src={piece.image} alt={`${piece.title}. ${piece.detail}`} width={1080} height={Math.round(1080 / piece.aspect)} draggable={false} />
            </div>
            <div className="pd-info">
              <div className="pd-text" aria-live="polite">
                <h2 id="pd-title" className="pd-title">{piece.title}</h2>
                <p>{piece.detail}</p>
              </div>
              <ul className="pd-threads" aria-label="Thread colours">
                {piece.threads.map((c, i) => (
                  <li key={i} style={{ '--pd-thread': c } as CSSProperties}>
                    <span className="sr-only">{colourName(c)}</span>
                  </li>
                ))}
              </ul>
              <div className="pd-actions">
                <Link className="btn btn--solid" to={inquiryForPiece(piece.id)}>Ask about this piece</Link>
                <Link className="btn" to={`/studio?colors=${piece.threads.map((c) => c.slice(1)).join('.')}`}>
                  Use these colours in the tilet studio
                </Link>
              </div>
              <OrderLinks lead="Or order on chat" message={orderMessage("I'd like to ask about this piece.", pieceLines(piece))} />
              {order.length > 1 && (
                <div className="pd-nav">
                  <button type="button" className="pd-step" onClick={() => step(-1)}>Previous</button>
                  <span className="pd-count">{at + 1} of {order.length}</span>
                  <button type="button" className="pd-step" onClick={() => step(1)}>Next</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <button type="button" className="pd-close" onClick={requestClose}>Close</button>
    </dialog>
  );
}
