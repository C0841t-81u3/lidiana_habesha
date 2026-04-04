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
    <section id="archive" className="py-24 px-6 md:px-12 bg-charcoal">
      <div className="max-w-screen-2xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
          <div>
            <h2 className="font-cormorant text-4xl md:text-5xl text-cream mb-4">The Virtual Archive</h2>
            <p className="font-jost font-light text-linen/60 max-w-md">Browse our collection of hand-crafted masterpieces.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveFilter(category)}
                className={cn(
                  'px-5 py-2 text-[10px] uppercase tracking-[0.2em] font-jost border transition-all duration-300',
                  activeFilter === category ? 'bg-gold border-gold text-obsidian' : 'bg-transparent border-gold/30 text-linen hover:border-gold',
                )}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.9, filter: 'blur(8px)' }}
                transition={{ duration: 0.7, delay: index * 0.1 }}
                className="group relative aspect-[4/5] overflow-hidden bg-obsidian"
              >
                <img src={product.image} alt={product.title} loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                <div className="absolute inset-x-0 bottom-0 p-8 translate-y-8 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500 backdrop-blur-[2px]">
                  <span className="font-jost text-[10px] uppercase tracking-[0.3em] text-gold block mb-2">{product.category}</span>
                  <h3 className="font-cormorant text-2xl text-cream">{product.title}</h3>
                </div>
                <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gold scale-x-0 group-hover:scale-x-100 transition-transform duration-700 origin-left" />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
