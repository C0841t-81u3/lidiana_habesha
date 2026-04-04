import React from 'react';
import { motion } from 'framer-motion';
import { featuredCollectionItems } from '../data/collection';

const steps = [
  {
    number: '01',
    title: 'The Raw Fiber',
    description: 'We source the finest hand-spun cotton from the Gamo highlands.',
    image: featuredCollectionItems[1]?.imageUrl ?? featuredCollectionItems[0]?.imageUrl ?? '',
  },
  {
    number: '02',
    title: 'The Ancestral Loom',
    description: 'Each Tibeb pattern is hand-woven by master weavers.',
    image: featuredCollectionItems[2]?.imageUrl ?? featuredCollectionItems[0]?.imageUrl ?? '',
  },
  {
    number: '03',
    title: 'Modern Silhouette',
    description: 'Our tailors bridge centuries by draping ancient fabrics into contemporary shapes.',
    image: featuredCollectionItems[3]?.imageUrl ?? featuredCollectionItems[0]?.imageUrl ?? '',
  },
];

export const CraftProcess = () => {
  return (
    <section id="craft" className="py-24 bg-obsidian">
      <div className="max-w-screen-2xl mx-auto px-6">
        <div className="mb-24 text-center">
          <span className="font-jost text-[10px] uppercase tracking-[0.5em] text-gold mb-4 block">Our Process</span>
          <h2 className="font-cormorant text-5xl md:text-6xl text-cream">The Rhythm of Ritual</h2>
        </div>
        <div className="flex flex-col gap-32 md:gap-48">
          {steps.map((step, index) => (
            <div
              key={step.number}
              className={`flex flex-col ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} items-center gap-12 lg:gap-24`}
            >
              <div className="w-full md:w-1/2 md:sticky md:top-32 h-[50vh] md:h-[70vh] overflow-hidden">
                <motion.div
                  initial={{ opacity: 0, scale: 1.1 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.2 }}
                  viewport={{ once: true }}
                  className="w-full h-full"
                >
                  <img src={step.image} alt={step.title} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                </motion.div>
              </div>
              <div className="w-full md:w-1/2 relative py-12">
                <span className="absolute -top-12 -left-8 md:-top-24 md:-left-16 font-cormorant text-[120px] md:text-[200px] text-gold/10 pointer-events-none select-none">
                  {step.number}
                </span>
                <div className="relative z-10">
                  <h3 className="font-cormorant text-4xl md:text-5xl text-cream mb-8">{step.title}</h3>
                  <p className="font-jost font-light text-linen/70 text-lg leading-relaxed max-w-md">
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
