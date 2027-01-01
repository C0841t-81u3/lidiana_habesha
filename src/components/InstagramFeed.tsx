import React from 'react';
import { featuredCollectionItems, instagramCollectionItems } from '../data/collection';
import { siteConfig } from '../lib/site';

const feedItems = (instagramCollectionItems.length > 0 ? instagramCollectionItems : featuredCollectionItems).slice(0, 6);

export const InstagramFeed = () => {
  return (
    <section className="border-y border-gold/10 bg-obsidian">
      <div className="mx-auto flex max-w-[1500px] items-end justify-between gap-6 px-5 py-10 sm:px-8 lg:px-14 lg:py-12">
        <div>
          <span className="mb-3 block font-jost text-[9px] uppercase tracking-[0.34em] text-gold">Atelier journal</span>
          <h2 className="font-cormorant text-4xl font-light text-cream sm:text-5xl">Life in the <span className="italic text-gold">making.</span></h2>
        </div>
        <a href={siteConfig.instagramUrl} target="_blank" rel="noreferrer" className="hidden items-center gap-2 border-b border-gold/35 pb-2 font-jost text-[9px] uppercase tracking-[0.2em] text-linen/70 transition-colors hover:text-gold sm:inline-flex">Follow the journal <span aria-hidden="true">↗</span></a>
      </div>
      <div className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {feedItems.map((item) => (
          <a
            key={item.id}
            href={item.permalink || siteConfig.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="group relative aspect-square cursor-pointer overflow-hidden"
            aria-label={`Open ${item.title} on Instagram`}
          >
            <img src={item.imageUrl} alt={item.title} loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 flex items-center justify-center bg-obsidian/35 opacity-0 transition-opacity duration-500 group-hover:bg-obsidian/55 group-hover:opacity-100">
              <InstagramIcon />
            </div>
          </a>
        ))}
      </div>
      <div className="py-8 text-center sm:py-10">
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
