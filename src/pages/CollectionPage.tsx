import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { collectionCategories, collectionItems } from '../data/collection';

const CollectionPage = () => {
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredImages =
    activeCategory === 'All'
      ? collectionItems
      : collectionItems.filter((image) => image.category === activeCategory);

  return (
    <div className="pt-32 pb-24 px-6 md:px-12 bg-obsidian min-h-screen">
      <div className="max-w-screen-2xl mx-auto">
        <header className="mb-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-8"
          >
            <div>
              <span className="font-jost text-[10px] uppercase tracking-[0.5em] text-gold mb-4 block">
                Curated Heritage
              </span>
              <h1 className="font-cormorant text-5xl md:text-7xl lg:text-8xl text-cream font-light leading-none">
                The Virtual <br /> <span className="italic">Archive</span>
              </h1>
            </div>

            <div className="max-w-md">
              <p className="font-jost font-light text-linen/60 text-sm leading-relaxed mb-8">
                Local atelier photography now powers the archive by default, and synced Instagram image posts are
                appended automatically whenever a new image-based post is detected.
              </p>

              <div className="flex flex-wrap gap-2">
                {collectionCategories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={cn(
                      'px-4 py-2 text-[10px] uppercase tracking-[0.2em] font-jost transition-all duration-300 border',
                      activeCategory === category
                        ? 'bg-gold border-gold text-obsidian shadow-[0_0_15px_rgba(201,169,110,0.3)]'
                        : 'bg-transparent border-gold/20 text-linen/70 hover:border-gold/50',
                    )}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </header>

        <motion.div layout className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
          <AnimatePresence mode="popLayout">
            {filteredImages.map((image, index) => (
              <motion.article
                key={image.id}
                layout
                initial={{ opacity: 0, scale: 0.96, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 20 }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.05,
                  type: 'spring',
                  stiffness: 100,
                }}
                className="relative group overflow-hidden break-inside-avoid bg-charcoal"
              >
                <motion.img
                  whileHover={{ scale: 1.03 }}
                  transition={{ duration: 1.2, ease: [0.33, 1, 0.68, 1] }}
                  src={image.imageUrl}
                  alt={image.title}
                  loading={index < 3 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="w-full h-auto object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-x-0 bottom-0 p-8">
                    <span className="font-jost text-[9px] uppercase tracking-[0.4em] text-gold mb-2 block">
                      {image.category}
                    </span>
                    {image.timestamp && (
                      <p className="font-jost text-[10px] uppercase tracking-[0.2em] text-linen/60 mb-3">
                        {format(new Date(image.timestamp), 'MMM d, yyyy')}
                      </p>
                    )}
                    <div className="flex justify-between items-end gap-4">
                      <div>
                        <h3 className="font-cormorant text-2xl text-cream">{image.title}</h3>
                        {image.caption && (
                          <p className="mt-2 font-jost text-xs leading-relaxed text-linen/70 max-w-md">
                            {image.caption}
                          </p>
                        )}
                      </div>
                      {image.permalink ? (
                        <motion.a
                          whileHover={{ x: 5, y: -2 }}
                          href={image.permalink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-gold shrink-0"
                          aria-label={`Open ${image.title} on Instagram`}
                        >
                          <ArrowUpRight className="w-5 h-5" />
                        </motion.a>
                      ) : (
                        <span className="text-gold/40 shrink-0">
                          <ArrowUpRight className="w-5 h-5" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="absolute inset-0 border border-gold/0 group-hover:border-gold/20 transition-all duration-700 pointer-events-none" />
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredImages.length === 0 && (
          <div className="py-40 text-center">
            <p className="font-jost font-light text-linen/40 uppercase tracking-widest italic">
              No archive images found in this category.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CollectionPage;
