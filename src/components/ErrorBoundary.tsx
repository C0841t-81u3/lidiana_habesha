import { Component, type ReactNode } from 'react';
import { site } from '../lib/site';

/** Keeps a crash on one page from blanking the whole site. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div style={{ padding: 'calc(var(--header-h) + 3rem) var(--gutter) 4rem', display: 'grid', gap: '1rem', justifyItems: 'start' }} role="alert">
        <h1>This page did not load</h1>
        <p>Reload to try again, or call the shop on <a href={site.phoneHref}>{site.phoneDisplay}</a>.</p>
        <button type="button" className="btn btn--solid" onClick={() => window.location.reload()}>Reload the page</button>
      </div>
    );
  }
}
