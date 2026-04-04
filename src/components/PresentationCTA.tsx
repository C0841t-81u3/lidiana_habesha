import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../lib/site';

export const PresentationCTA = () => {
  return (
    <section className="px-6 md:px-12 py-24 bg-obsidian">
      <div className="max-w-screen-2xl mx-auto border border-gold/10 bg-charcoal/60 backdrop-blur-sm p-8 md:p-12 lg:p-16">
        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.7fr] gap-10 items-center">
          <div>
            <span className="font-jost text-[10px] uppercase tracking-[0.5em] text-gold mb-4 block">Plan Your Visit</span>
            <h2 className="font-cormorant text-4xl md:text-5xl text-cream mb-5">
              Discover the latest Lidiana Habesha pieces and book your atelier conversation.
            </h2>
            <p className="font-jost text-sm md:text-base text-linen/65 max-w-2xl leading-relaxed">
              Explore the collection, reach the atelier directly, or follow the latest image posts from Instagram. Every touchpoint now leads somewhere real and presentation-ready.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col gap-4 lg:items-end">
            <Link to="/collection" className="inline-flex items-center justify-center border border-gold bg-gold px-6 py-4 font-jost text-[10px] uppercase tracking-[0.3em] text-obsidian transition-colors hover:bg-gold/85">
              Shop Collection
            </Link>
            <Link to="/contact" className="inline-flex items-center justify-center border border-gold/30 px-6 py-4 font-jost text-[10px] uppercase tracking-[0.3em] text-gold transition-colors hover:border-gold hover:text-cream">
              Contact Atelier
            </Link>
            <a href={siteConfig.instagramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center border border-gold/20 px-6 py-4 font-jost text-[10px] uppercase tracking-[0.3em] text-linen/70 transition-colors hover:border-gold hover:text-gold">
              View Instagram
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
