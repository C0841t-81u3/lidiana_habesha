import { Link } from 'react-router-dom';
import { site } from '../lib/site';
import { useShopStatus } from '../pages/shopHours';
import './VisitBand.css';

export function VisitBand() {
  const shop = useShopStatus();
  return (
    <section className="vb" aria-labelledby="vb-title">
      <div className="vb-lead">
        <h2 id="vb-title">Visit the shop in Bole</h2>
        <p className="vb-now">
          <span className={`vb-state${shop.open ? ' is-open' : ''}`}>{shop.label}</span>
          <span>{shop.next} (Addis Ababa time)</span>
        </p>
        <Link className="btn btn--solid" to="/visit">Write to the shop</Link>
      </div>

      <dl className="vb-facts">
        <div>
          <dt>Address</dt>
          <dd>
            {site.address.map((line) => <span key={line}>{line}</span>)}
            <a href={site.mapUrl} target="_blank" rel="noreferrer">Open in Google Maps</a>
          </dd>
        </div>
        <div>
          <dt>Hours</dt>
          {site.hours.map((h) => <dd key={h.days}><span>{h.days}</span><span>{h.time}</span></dd>)}
        </div>
        <div>
          <dt>Contact</dt>
          <dd>
            <a href={site.phoneHref}>{site.phoneDisplay}</a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a href={site.instagramUrl} target="_blank" rel="noreferrer">Instagram {site.instagramHandle}</a>
          </dd>
        </div>
      </dl>
    </section>
  );
}
