import React from 'react';
import { motion } from 'framer-motion';

export const BrandManifesto = () => {
  return (
    <section className="relative flex flex-col items-center justify-center overflow-hidden bg-obsidian px-6 py-28 text-center md:py-36">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px editorial-rule" />
      <div className="relative z-10 mx-auto max-w-5xl">
        <span className="mb-8 block font-jost text-[9px] uppercase tracking-[0.38em] text-gold">A thread through generations</span>
        <motion.div initial={{ opacity: 0, scaleX: 0 }} whileInView={{ opacity: 0.45, scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.5 }} className="mx-auto mb-12 h-px w-24 bg-gold" />
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-100px' }} transition={{ duration: 1.2 }} className="relative">
          <span className="absolute -top-16 -left-12 font-cormorant text-[120px] text-gold/10 pointer-events-none select-none">&laquo;</span>
          <span className="absolute -bottom-16 -right-12 font-cormorant text-[120px] text-gold/10 pointer-events-none select-none">&raquo;</span>
          <p className="px-4 font-cormorant text-3xl font-light italic leading-[1.3] text-cream md:px-0 md:text-5xl lg:text-6xl">
            We carry the beauty of our past into the light of the present, weaving a living connection between <span className="not-italic text-gold">generations.</span>
          </p>
        </motion.div>
        <motion.div initial={{ opacity: 0, scaleX: 0 }} whileInView={{ opacity: 0.45, scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.5, delay: 0.5 }} className="mx-auto mt-12 h-px w-24 bg-gold" />
      </div>
    </section>
  );
};
