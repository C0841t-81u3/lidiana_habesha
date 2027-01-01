import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../lib/site';

export const PresentationCTA = () => {
  return (
    <section className="bg-obsidian px-5 py-20 sm:px-8 md:px-12 md:py-28">
      <div className="relative mx-auto max-w-[1500px] overflow-hidden border border-gold/20 bg-charcoal/80 p-7 sm:p-10 md:p-14 lg:p-16">
        <div className="pointer-events-none absolute -right-16 -top-32 h-96 w-96 rounded-full border border-gold/10" />
        <div className="pointer-events-none absolute -right-4 -top-20 h-72 w-72 rounded-full border border-gold/10" />
        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.3fr_0.7fr]">
          <div>
            <span className="font-jost text-[10px] uppercase tracking-[0.5em] text-gold mb-4 block">Plan Your Visit</span>
            <h2 className="mb-5 font-cormorant text-4xl font-light text-cream md:text-5xl">
              Your next celebration begins at the atelier.
            </h2>
            <p className="font-jost text-sm md:text-base text-linen/65 max-w-2xl leading-relaxed">
              Find a piece for the moment you’ll remember, or speak with our team about a design made just for you.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
            <Link to="/collection" className="inline-flex items-center justify-center border border-gold bg-gold px-6 py-4 font-jost text-[9px] uppercase tracking-[0.24em] text-obsidian transition-colors hover:bg-cream hover:border-cream">
              Shop Collection
            </Link>
            <Link to="/contact" className="inline-flex items-center justify-center border border-gold/30 px-6 py-4 font-jost text-[9px] uppercase tracking-[0.24em] text-gold transition-colors hover:border-gold hover:text-cream">
              Contact Atelier
            </Link>
            <a href={siteConfig.instagramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center border border-gold/20 px-6 py-4 font-jost text-[9px] uppercase tracking-[0.24em] text-linen/70 transition-colors hover:border-gold hover:text-gold">
              View Instagram
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
