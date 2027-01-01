import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { featuredCollectionItems } from '../data/collection';

const categories = ['All', 'Habesha Kemis', "Men's Netela", 'Bridal', "Children's"];

interface Product {
  id: number;
  title: string;
  category: string;
  image: string;
}

const products: Product[] = [
  { id: 1, title: 'The Royal Kemis', category: 'Habesha Kemis', image: featuredCollectionItems[0]?.imageUrl ?? '' },
  { id: 2, title: 'Heritage Netela', category: "Men's Netela", image: featuredCollectionItems[1]?.imageUrl ?? featuredCollectionItems[0]?.imageUrl ?? '' },
  { id: 3, title: 'Eternal Union', category: 'Bridal', image: featuredCollectionItems[2]?.imageUrl ?? featuredCollectionItems[0]?.imageUrl ?? '' },
  { id: 4, title: "The Weaver's Gift", category: 'Habesha Kemis', image: featuredCollectionItems[3]?.imageUrl ?? featuredCollectionItems[0]?.imageUrl ?? '' },
  { id: 5, title: 'Young Prince Suit', category: "Children's", image: featuredCollectionItems[4]?.imageUrl ?? featuredCollectionItems[0]?.imageUrl ?? '' },
  { id: 6, title: 'Gold Adornment', category: 'Bridal', image: featuredCollectionItems[5]?.imageUrl ?? featuredCollectionItems[0]?.imageUrl ?? '' },
];

export const VirtualGallery = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const filteredProducts = activeFilter === 'All' ? products : products.filter((product) => product.category === activeFilter);

  return (
    <section id="archive" className="relative overflow-hidden bg-charcoal px-5 py-24 sm:px-8 md:py-32 lg:px-14">
      <div className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-[#71353e]/15 blur-[110px]" />
      <div className="relative mx-auto max-w-[1500px]">
        <div className="mb-12 flex flex-col justify-between gap-8 md:mb-16 md:flex-row md:items-end">
          <div>
            <span className="mb-4 flex items-center gap-3 font-jost text-[9px] uppercase tracking-[0.35em] text-gold"><span className="h-px w-8 bg-gold/70" /> The house collection</span>
            <h2 className="mb-4 font-cormorant text-5xl font-light tracking-tight text-cream md:text-6xl">Made to be <span className="italic text-gold">remembered.</span></h2>
            <p className="max-w-md font-jost font-light leading-6 text-linen/65">A living archive of Ethiopian dress, ceremony and contemporary design.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveFilter(category)}
                className={cn(
                  'px-4 py-2.5 text-[9px] uppercase tracking-[0.17em] font-jost border transition-all duration-300',
                  activeFilter === category ? 'bg-gold border-gold text-obsidian' : 'bg-transparent border-gold/20 text-linen/70 hover:border-gold/70 hover:text-cream',
                )}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
        <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                layout
                whileHover={{ y: -5, rotateX: 2, rotateY: -1 }}
                initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.9, filter: 'blur(8px)' }}
                transition={{ duration: 0.7, delay: index * 0.1, type: 'spring', stiffness: 130, damping: 18 }}
                style={{ transformPerspective: 900, transformStyle: 'preserve-3d' }}
                className="group relative aspect-[0.83] overflow-hidden bg-obsidian shadow-[0_18px_55px_rgba(0,0,0,0.12)] sm:aspect-[0.84]"
              >
                <img src={product.image} alt={product.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.045]" />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/5 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 p-6 transition-transform duration-500 sm:p-8 sm:translate-y-2 sm:group-hover:translate-y-0">
                  <span className="mb-2 block font-jost text-[9px] uppercase tracking-[0.28em] text-gold">{product.category}</span>
                  <div className="flex items-end justify-between gap-4">
                    <h3 className="font-cormorant text-3xl text-cream">{product.title}</h3>
                    <span className="mb-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream/35 text-cream transition-all duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-obsidian" aria-hidden="true">↗</span>
                  </div>
                </div>
                <div className="pointer-events-none absolute inset-3 border border-cream/0 transition-colors duration-500 group-hover:border-cream/40 sm:inset-4" />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
