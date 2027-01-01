import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { site } from '../lib/site';
import './Header.css';

const links = [
  { to: '/', label: 'Home' },
  { to: '/collection', label: 'Collection' },
  { to: '/studio', label: 'Studio' },
  { to: '/visit', label: 'Visit' },
];

/** Width at which the links sit in the bar. Keep in step with Header.css. */
const WIDE = '(min-width: 46rem)';

const Brand = ({ onClick }: { onClick?: () => void }) => (
  <Link to="/" className="hdr-brand" onClick={onClick}>
    <span className="hdr-name">{site.name}</span>
    <span className="hdr-amharic" lang="am">{site.nameAmharic}</span>
  </Link>
);

export function Header() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const location = useLocation();

  const show = () => { dialogRef.current?.showModal(); setOpen(true); };
  const close = () => { dialogRef.current?.close(); setOpen(false); };

  /** A link was chosen: close, then leave focus on the page rather than the Menu button. */
  const follow = () => {
    close();
    document.getElementById('main')?.focus({ preventScroll: true });
  };

  // Also covers the browser's back and forward buttons.
  useEffect(() => { close(); }, [location.key]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    const wide = window.matchMedia(WIDE);
    const onWide = () => { if (wide.matches) close(); };
    wide.addEventListener('change', onWide);
    return () => {
      root.style.overflow = before;
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  return (
    <>
      <header className="hdr">
        <Brand />
        <nav className="hdr-nav" aria-label="Main">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.to === '/'} className="hdr-link">{l.label}</NavLink>)}
        </nav>
        <button type="button" className="hdr-toggle" aria-haspopup="dialog" aria-expanded={open} onClick={show}>
          <span className="hdr-threads" aria-hidden="true" />
          Menu
        </button>
      </header>

      {/* Outside <header> on purpose, and shown in the top layer: no parent can clip or offset it. */}
      <dialog ref={dialogRef} className="hdr-menu on-ink" aria-label="Menu" onClose={() => setOpen(false)}>
        <div className="hdr-menu-top">
          <Brand onClick={follow} />
          <button type="button" className="hdr-toggle" onClick={close}>Close</button>
        </div>
        <nav className="hdr-menu-nav" aria-label="Main">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.to === '/'} className="hdr-menu-link" onClick={follow}>{l.label}</NavLink>)}
        </nav>
        <div className="hdr-menu-contact">
          <a href={site.phoneHref}>Call {site.phoneDisplay}</a>
          <a href={site.instagramUrl} target="_blank" rel="noreferrer">Instagram {site.instagramHandle}</a>
        </div>
      </dialog>
    </>
  );
}
