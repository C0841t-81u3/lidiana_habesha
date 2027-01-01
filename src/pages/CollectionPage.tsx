import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { format } from 'date-fns';
import { ArrowDown, ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { cn } from '../lib/utils';
import { collectionCategories, collectionItems } from '../data/collection';

const CollectionPage = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const reduceMotion = useReducedMotion();
  const filteredImages = useMemo(
    () => activeCategory === 'All' ? collectionItems : collectionItems.filter((image) => image.category === activeCategory),
    [activeCategory],
  );

  return (
    <main className="min-h-screen overflow-hidden bg-obsidian pb-24 pt-28 sm:pt-32">
      <header className="relative px-5 pb-14 sm:px-8 md:pb-20 lg:px-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-40 h-[34rem] w-[34rem] rounded-full bg-[#793944]/20 blur-[130px]" />
        <div className="relative mx-auto max-w-[1500px]">
          <div className="grid items-end gap-10 border-b border-gold/20 pb-10 lg:grid-cols-[1fr_0.68fr] lg:pb-14">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.8 }}>
              <span className="mb-6 flex items-center gap-3 font-jost text-[9px] uppercase tracking-[0.36em] text-gold"><span className="h-px w-8 bg-gold" /> The Lidiana archive · Addis Ababa</span>
              <h1 className="max-w-4xl font-cormorant text-[clamp(4rem,9vw,9rem)] font-light leading-[0.8] tracking-[-0.04em] text-cream">Dressed in <span className="italic text-gold">meaning.</span></h1>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.7, delay: 0.12 }} className="flex flex-col items-start gap-6 lg:pb-2">
              <p className="max-w-lg font-jost text-base font-light leading-7 text-linen/75 md:text-lg">A collected vision of Ethiopian ceremony and contemporary form. Explore the pieces, people and details that make every celebration its own.</p>
              <a href="#collection-grid" className="group inline-flex items-center gap-3 font-jost text-[9px] uppercase tracking-[0.24em] text-linen/70 transition-colors hover:text-gold">Explore the collection <ArrowDown size={14} className="transition-transform group-hover:translate-y-1" /></a>
            </motion.div>
          </div>

          <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 font-jost text-[9px] uppercase tracking-[0.18em] text-linen/45"><SlidersHorizontal size={13} /> Refine by collection</div>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter collection by category">
              {collectionCategories.map((category) => (
                <button key={category} type="button" aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)} className={cn('shrink-0 border px-4 py-2.5 font-jost text-[9px] uppercase tracking-[0.17em] transition-all duration-300', activeCategory === category ? 'border-gold bg-gold text-obsidian' : 'border-gold/20 text-linen/65 hover:border-gold/70 hover:text-cream')}>
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <section id="collection-grid" aria-label="Collection photographs" className="scroll-mt-28 px-5 sm:px-8 lg:px-14">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-5 flex items-center justify-between border-t border-gold/10 pt-4 font-jost text-[9px] uppercase tracking-[0.18em] text-linen/45">
            <span>{activeCategory === 'All' ? 'Selected pieces & moments' : activeCategory}</span>
            <span>{String(filteredImages.length).padStart(2, '0')} works</span>
          </div>

          {filteredImages.length > 0 ? (
            <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              <AnimatePresence mode="popLayout" initial={false}>
                {filteredImages.map((image, index) => (
                  <motion.article key={image.id} layout initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: reduceMotion ? 0 : 0.55, delay: Math.min(index * 0.045, 0.28) }} className={cn('group relative isolate overflow-hidden bg-charcoal', index % 7 === 0 ? 'sm:row-span-2' : '')}>
                    <div className={cn('relative h-full min-h-[420px] overflow-hidden', index % 7 === 0 ? 'sm:min-h-[640px]' : 'sm:min-h-[310px]')} style={{ perspective: 1000 }}>
                      <motion.img whileHover={reduceMotion ? undefined : { scale: 1.045, rotateY: -1.2, rotateX: 0.5 }} transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }} src={image.imageUrl} alt={image.title} loading={index < 3 ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 h-full w-full object-cover transition-[filter] duration-700 group-hover:saturate-[1.08]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/10 to-obsidian/5 opacity-75 transition-opacity duration-500 group-hover:opacity-95" />
                      <div className="absolute left-5 top-5 flex items-center gap-2 border border-cream/25 bg-obsidian/35 px-3 py-2 backdrop-blur-md">
                        <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                        <span className="font-jost text-[8px] uppercase tracking-[0.18em] text-cream/85">{image.category}</span>
                      </div>
                      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                        <div className="mb-3 flex items-center gap-3 font-jost text-[8px] uppercase tracking-[0.18em] text-cream/55">
                          <span>{image.source === 'instagram' ? 'From the journal' : 'Atelier archive'}</span>
                          {image.timestamp && !Number.isNaN(new Date(image.timestamp).getTime()) && <><span className="h-px w-5 bg-gold/50" /><time dateTime={image.timestamp}>{format(new Date(image.timestamp), 'MMM d, yyyy')}</time></>}
                        </div>
                        <div className="flex items-end justify-between gap-4">
                          <div>
                            <h2 className="font-cormorant text-3xl font-light leading-none text-cream sm:text-4xl">{image.title}</h2>
                            {image.caption && <p className="mt-3 line-clamp-2 max-w-lg font-jost text-xs font-light leading-5 text-cream/65">{image.caption}</p>}
                          </div>
                          {image.permalink ? <a href={image.permalink} target="_blank" rel="noreferrer" aria-label={`View ${image.title} on Instagram`} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cream/35 text-cream transition-all duration-300 hover:border-gold hover:bg-gold hover:text-obsidian"><ArrowUpRight size={17} /></a> : <span aria-hidden="true" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cream/20 text-cream/55"><ArrowUpRight size={17} /></span>}
                        </div>
                      </div>
                      <div aria-hidden="true" className="pointer-events-none absolute inset-3 border border-cream/0 transition-colors duration-500 group-hover:border-cream/35 sm:inset-4" />
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : <div className="border-y border-gold/15 py-32 text-center font-cormorant text-3xl italic text-linen/55">The archive is being gathered.</div>}
        </div>
      </section>
    </main>
  );
};

export default CollectionPage;
