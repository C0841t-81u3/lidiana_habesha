import { site } from '../lib/site';
import './Footer.css';

export function Footer() {
  return (
    <footer className="ftr on-ink">
      <div className="ftr-weave" aria-hidden="true" />
      <div className="ftr-body">
        <p className="ftr-name">
          {site.name}
          <span lang="am">{site.nameAmharic}</span>
        </p>

        <div>
          <h2 className="ftr-head">Shop</h2>
          <address>{site.address.map((line) => <span key={line}>{line}</span>)}</address>
          <a className="ftr-link" href={site.mapUrl} target="_blank" rel="noreferrer">Open in Google Maps</a>
        </div>

        <div>
          <h2 className="ftr-head">Hours</h2>
          {site.hours.map((h) => <p key={h.days} className="ftr-hours"><span>{h.days}</span><span>{h.time}</span></p>)}
        </div>

        <div>
          <h2 className="ftr-head">Contact</h2>
          <a className="ftr-link" href={site.phoneHref}>{site.phoneDisplay}</a>
          <a className="ftr-link" href={`mailto:${site.email}`}>{site.email}</a>
          <a className="ftr-link" href={site.instagramUrl} target="_blank" rel="noreferrer">Instagram {site.instagramHandle}</a>
        </div>

        <ul className="ftr-services">
          {site.services.map((s) => <li key={s}>{s}</li>)}
        </ul>
      </div>
    </footer>
  );
}
