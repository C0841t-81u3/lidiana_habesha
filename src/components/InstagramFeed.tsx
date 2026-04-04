import React from 'react';
import { featuredCollectionItems, instagramCollectionItems } from '../data/collection';
import { siteConfig } from '../lib/site';

const feedItems = (instagramCollectionItems.length > 0 ? instagramCollectionItems : featuredCollectionItems).slice(0, 6);

export const InstagramFeed = () => {
  return (
    <section className="bg-obsidian border-y border-gold/10">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 w-full">
        {feedItems.map((item) => (
          <a
            key={item.id}
            href={item.permalink || siteConfig.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="group relative aspect-square overflow-hidden cursor-pointer"
            aria-label={`Open ${item.title} on Instagram`}
          >
            <img src={item.imageUrl} alt={item.title} loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gold/20 opacity-0 group-hover:opacity-100 flex items-center justify-center">
              <InstagramIcon />
            </div>
          </a>
        ))}
      </div>
      <div className="py-12 text-center">
        <a href={siteConfig.instagramUrl} target="_blank" rel="noreferrer" className="font-jost text-xs uppercase tracking-[0.3em] text-linen/70 hover:text-gold transition-colors">
          Follow <span className="text-gold">{siteConfig.instagramHandle}</span>
        </a>
      </div>
    </section>
  );
};

const InstagramIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-white">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);
