import { Link, useLocation } from 'react-router-dom';
import './NotFound.css';

export default function NotFound() {
  const { pathname } = useLocation();
  return (
    <div className="nf">
      <h1>This page isn't here</h1>
      <div className="nf-weave" aria-hidden="true" />
      <p>There is nothing at <code>{pathname}</code>. The link may be old or mistyped.</p>
      <div className="nf-actions">
        <Link className="btn btn--solid" to="/collection">See the collection</Link>
        <Link className="btn" to="/">Go to the home page</Link>
      </div>
    </div>
  );
}
