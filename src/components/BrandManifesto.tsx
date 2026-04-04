import React from 'react';
import { motion } from 'framer-motion';

export const BrandManifesto = () => {
  return (
    <section className="py-32 px-6 flex flex-col items-center justify-center text-center bg-obsidian relative overflow-hidden">
      <div className="max-w-4xl mx-auto relative z-10">
        <motion.div initial={{ opacity: 0, scaleX: 0 }} whileInView={{ opacity: 0.4, scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.5 }} className="w-40 h-[1px] bg-gold mx-auto mb-16" />
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-100px' }} transition={{ duration: 1.2 }} className="relative">
          <span className="absolute -top-16 -left-12 font-cormorant text-[120px] text-gold/10 pointer-events-none select-none">&laquo;</span>
          <span className="absolute -bottom-16 -right-12 font-cormorant text-[120px] text-gold/10 pointer-events-none select-none">&raquo;</span>
          <p className="font-cormorant italic text-3xl md:text-5xl lg:text-6xl text-cream leading-[1.3] px-4 md:px-0">
            We weave the weight of history into the lightness of the present, creating a sartorial bridge between <span className="text-gold not-italic">generations</span>.
          </p>
        </motion.div>
        <motion.div initial={{ opacity: 0, scaleX: 0 }} whileInView={{ opacity: 0.4, scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.5, delay: 0.5 }} className="w-40 h-[1px] bg-gold mx-auto mt-16" />
      </div>
    </section>
  );
};
