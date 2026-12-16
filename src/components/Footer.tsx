import React from 'react';
import { Link } from 'react-router-dom';
import { primaryNavLinks, siteConfig } from '../lib/site';

export const Footer = () => {
  return (
    <footer className="relative pt-24 pb-12 px-6 md:px-12 bg-obsidian border-t border-gold/10">
      <div className="max-w-screen-2xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20">
          <div className="lg:col-span-2">
            <Link to="/" className="flex flex-col items-start mb-8">
              <span className="font-cormorant font-light text-3xl tracking-[0.08em] text-gold uppercase">{siteConfig.brandName}</span>
            </Link>
            <p className="font-jost font-light text-linen/50 max-w-md text-sm leading-relaxed mb-8 uppercase tracking-wider">
              Honoring the timeless elegance of Ethiopian weaving through artisanal craftsmanship and contemporary vision.
            </p>
            <div className="flex flex-wrap gap-3 mb-8">
              {siteConfig.highlights.map((highlight) => (
                <span key={highlight} className="border border-gold/20 px-4 py-2 font-jost text-[10px] uppercase tracking-[0.2em] text-gold/90">
                  {highlight}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-6">
              <a href={siteConfig.instagramUrl} target="_blank" rel="noreferrer" className="font-jost text-[10px] uppercase tracking-[0.2em] text-gold hover:text-cream transition-colors">Instagram</a>
              <a href={siteConfig.emailHref} className="font-jost text-[10px] uppercase tracking-[0.2em] text-gold hover:text-cream transition-colors">Email</a>
              <a href={siteConfig.phoneHref} className="font-jost text-[10px] uppercase tracking-[0.2em] text-gold hover:text-cream transition-colors">Call</a>
            </div>
          </div>

          <div>
            <h4 className="font-cormorant text-xl text-cream mb-8">Navigate</h4>
            <ul className="space-y-4">
              {primaryNavLinks.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="font-jost text-[10px] uppercase tracking-[0.2em] text-linen/60 hover:text-gold transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-cormorant text-xl text-cream mb-8">Contact</h4>
            <ul className="space-y-4">
              {siteConfig.location.map((line) => (
                <li key={line} className="font-jost text-[10px] uppercase tracking-[0.2em] text-linen/60">{line}</li>
              ))}
              <li>
                <a href={siteConfig.emailHref} className="font-jost text-[10px] tracking-[0.08em] text-linen/60 hover:text-gold transition-colors">
                  {siteConfig.email}
                </a>
              </li>
              <li>
                <a href={siteConfig.phoneHref} className="font-jost text-[10px] uppercase tracking-[0.2em] text-linen/60 hover:text-gold transition-colors">
                  {siteConfig.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={siteConfig.instagramUrl} target="_blank" rel="noreferrer" className="font-jost text-[10px] uppercase tracking-[0.2em] text-gold hover:text-cream transition-colors">
                  {siteConfig.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-6 pt-8 border-t border-gold/5">
          <p className="font-jost text-[9px] uppercase tracking-[0.3em] text-linen/30">© {new Date().getFullYear()} {siteConfig.brandName}. All rights reserved.</p>
          <div className="flex flex-wrap gap-8 md:justify-end">
            <Link to="/" className="font-jost text-[9px] uppercase tracking-[0.3em] text-linen/30 hover:text-gold transition-colors">Home</Link>
            <Link to="/collection" className="font-jost text-[9px] uppercase tracking-[0.3em] text-linen/30 hover:text-gold transition-colors">Collection</Link>
            <Link to="/contact" className="font-jost text-[9px] uppercase tracking-[0.3em] text-linen/30 hover:text-gold transition-colors">Contact</Link>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
    </footer>
  );
};
