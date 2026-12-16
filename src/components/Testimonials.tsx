import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const testimonials = [
  {
    name: 'Selamawit T.',
    location: 'Washington, D.C.',
    quote: "Wearing Lidiana Habesha isn't just about fashion. It's like wearing my mother's prayers.",
  },
  {
    name: 'Aman K.',
    location: 'London, UK',
    quote: "The craftsmanship is unparalleled. I've never felt so connected to my heritage.",
  },
  {
    name: 'Rahel B.',
    location: 'Addis Ababa, ET',
    quote: 'Finally, a brand that treats Habesha culture with the luxury it deserves.',
  },
];

export const Testimonials = () => {
  const reduceMotion = useReducedMotion();
  return (
    <section id="ceremony" className="relative overflow-hidden bg-charcoal px-5 py-24 sm:px-8 md:py-32 lg:px-14">
      <div className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-[#71353e]/15 blur-[120px]" />
      <div className="relative mx-auto max-w-[1500px]">
        <div className="mb-14 flex flex-col justify-between gap-5 md:mb-16 md:flex-row md:items-end">
          <div>
            <span className="mb-4 block font-jost text-[9px] uppercase tracking-[0.36em] text-gold">Client notes</span>
            <h2 className="font-cormorant text-5xl font-light text-cream md:text-6xl">Worn with <span className="italic text-gold">meaning.</span></h2>
          </div>
          <p className="max-w-sm font-jost text-sm font-light leading-6 text-linen/60">A few words from the people who carry these stories into their own celebrations.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3" aria-label="Client testimonials">
          {testimonials.map((testimonial, index) => (
            <motion.article key={testimonial.name} initial={{ opacity: 0, y: 28, rotateX: reduceMotion ? 0 : 5 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} whileHover={reduceMotion ? undefined : { y: -6, rotateY: index === 1 ? 1 : -1 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: reduceMotion ? 0 : 0.65, delay: index * 0.1, type: 'spring', stiffness: 110, damping: 17 }} style={{ transformPerspective: 1000, transformStyle: 'preserve-3d' }} className="flex min-h-[300px] flex-col justify-between border border-gold/15 bg-obsidian/75 p-7 sm:p-9">
              <div>
                <span aria-hidden="true" className="font-cormorant text-6xl leading-none text-gold/60">“</span>
                <p className="-mt-2 font-cormorant text-2xl font-light italic leading-relaxed text-cream">{testimonial.quote}</p>
              </div>
              <div className="mt-8 border-t border-gold/15 pt-5">
                <h3 className="font-cormorant text-xl text-gold">{testimonial.name}</h3>
                <p className="mt-1 font-jost text-[9px] uppercase tracking-[0.2em] text-linen/50">{testimonial.location}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
