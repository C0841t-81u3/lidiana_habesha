import React, { useRef } from 'react';
import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { featuredCollectionItems } from '../data/collection';
import { siteConfig } from '../lib/site';

export const Hero = () => {
  const containerRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const mouseX = useSpring(0, { damping: 40, stiffness: 180 });
  const mouseY = useSpring(0, { damping: 40, stiffness: 180 });
  const rotateX = useTransform(mouseY, [-1, 1], [2, -2]);
  const rotateY = useTransform(mouseX, [-1, 1], [-3, 3]);
  const heroImage = featuredCollectionItems[0]?.imageUrl ?? '';
  const detailImage = featuredCollectionItems[2]?.imageUrl ?? featuredCollectionItems[1]?.imageUrl ?? heroImage;
  const portraitImage = featuredCollectionItems[5]?.imageUrl ?? featuredCollectionItems[3]?.imageUrl ?? heroImage;

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left - rect.width / 2) / (rect.width / 2));
    mouseY.set((event.clientY - rect.top - rect.height / 2) / (rect.height / 2));
  };

  return (
    <section ref={containerRef} onMouseMove={handleMouseMove} className="relative min-h-[92svh] overflow-hidden px-5 pb-14 pt-28 sm:px-8 lg:min-h-screen lg:px-14 lg:pb-12 lg:pt-24">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -right-36 top-20 h-[34rem] w-[34rem] rounded-full bg-[#6d3139]/20 blur-[120px]" />
        <div className="absolute left-[43%] top-0 hidden h-full w-px bg-gradient-to-b from-transparent via-gold/10 to-transparent lg:block" />
        <span className="absolute -left-20 top-1/3 font-cormorant text-[35rem] leading-none text-cream/[0.018]">L</span>
      </div>

      <div className="relative mx-auto grid min-h-[calc(92svh-8rem)] max-w-[1500px] items-center gap-12 lg:min-h-[calc(100svh-9rem)] lg:grid-cols-[0.92fr_1.08fr] lg:gap-8">
        <div className="relative z-10 order-1 pb-4 lg:pb-0">
          <motion.div initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.8 }} className="mb-7 flex items-center gap-4">
            <span className="h-px w-10 bg-gold/80" />
            <span className="font-jost text-[10px] uppercase tracking-[0.34em] text-gold">{siteConfig.brandName} <span className="px-1 text-linen/40">/</span> Addis Ababa</span>
          </motion.div>

          <motion.h1 initial={reduceMotion ? false : { opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.9, delay: reduceMotion ? 0 : 0.1 }} className="max-w-[680px] font-cormorant text-[clamp(3.5rem,5.4vw,6.35rem)] font-light leading-[0.9] tracking-[-0.045em] text-cream">
            Woven in <span className="italic text-gold">heritage.</span><br />
            Made for <span className="italic">your moment.</span>
          </motion.h1>

          <motion.p initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : 0.24 }} className="mt-8 max-w-[440px] font-jost text-base font-light leading-7 text-linen/75 md:text-lg">
            Ethiopian artistry, carried forward. Discover hand-finished pieces made to bring generations together in celebration.
          </motion.p>

          <motion.div initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : 0.34 }} className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Link to="/collection" className="group inline-flex items-center gap-5 border border-gold bg-gold px-6 py-4 font-jost text-[10px] uppercase tracking-[0.22em] text-obsidian transition-all duration-300 hover:bg-cream hover:border-cream">
              Explore the collection <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <Link to="/#craft" className="group inline-flex items-center gap-3 font-jost text-[10px] uppercase tracking-[0.24em] text-linen/80 transition-colors hover:text-gold">
              The art of making <span className="h-px w-8 bg-gold/50 transition-all group-hover:w-12 group-hover:bg-gold" />
            </Link>
          </motion.div>

          <motion.div initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduceMotion ? 0 : 1, delay: reduceMotion ? 0 : 0.7 }} className="mt-14 flex items-center gap-5 border-t border-gold/15 pt-5 lg:mt-20">
            <span className="font-cormorant text-3xl text-cream">01</span>
            <span className="font-jost text-[9px] uppercase leading-5 tracking-[0.2em] text-linen/50">Handcrafted in Ethiopia<br />Worn around the world</span>
            <span className="ml-auto hidden h-px w-20 bg-gold/25 sm:block" />
            <span className="font-jost text-[9px] uppercase tracking-[0.2em] text-linen/45">Est. Addis Ababa</span>
          </motion.div>
        </div>

        <div className="relative order-2 mx-auto w-full max-w-[620px] lg:ml-auto lg:mr-0">
          <motion.div style={{ perspective: 1200, rotateX, rotateY, transformStyle: 'preserve-3d' }} className="relative aspect-[0.93] w-full">
            <motion.div initial={reduceMotion ? false : { opacity: 0, y: 22, rotateY: 11, scale: 0.96 }} animate={{ opacity: 1, y: 0, rotateY: 0, scale: 1 }} transition={{ duration: reduceMotion ? 0 : 1.15, ease: [0.2, 0.75, 0.2, 1], delay: reduceMotion ? 0 : 0.12 }} className="absolute inset-[3%_5%_7%_8%] overflow-hidden bg-charcoal shadow-[0_40px_100px_rgba(0,0,0,0.28)]">
              <motion.img initial={reduceMotion ? false : { scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: reduceMotion ? 0 : 1.8, ease: 'easeOut', delay: reduceMotion ? 0 : 0.1 }} src={heroImage} alt={`${siteConfig.brandName} hand-finished Habesha design`} loading="eager" decoding="async" className="h-full w-full object-cover object-center" />
              <div className="image-wash absolute inset-0" />
            </motion.div>
            <div className="pointer-events-none absolute inset-[1%_3%_5%_6%] border border-gold/35" />
            <motion.div initial={reduceMotion ? false : { opacity: 0, x: 28, rotateY: -18, rotateZ: 7 }} animate={{ opacity: 1, x: 0, rotateY: reduceMotion ? 0 : -7, rotateZ: reduceMotion ? 0 : 4 }} transition={{ duration: reduceMotion ? 0 : 1, delay: reduceMotion ? 0 : 0.8, ease: 'easeOut' }} style={{ transformStyle: 'preserve-3d', translateZ: reduceMotion ? 0 : 38 }} className="absolute -right-1 top-[23%] hidden aspect-[0.72] w-[24%] overflow-hidden border-[5px] border-obsidian shadow-2xl sm:block lg:-right-[3%]">
              <img src={detailImage} alt="Detail from the Lidiana Habesha collection" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </motion.div>
            <motion.div initial={reduceMotion ? false : { opacity: 0, x: -20, rotateY: 14 }} animate={{ opacity: 1, x: 0, rotateY: reduceMotion ? 0 : 8 }} transition={{ duration: reduceMotion ? 0 : 1.1, delay: reduceMotion ? 0 : 0.95, ease: 'easeOut' }} style={{ transformStyle: 'preserve-3d', translateZ: reduceMotion ? 0 : 26 }} className="absolute -bottom-[2%] left-[1%] hidden aspect-[0.8] w-[20%] overflow-hidden border-[5px] border-obsidian shadow-2xl md:block">
              <img src={portraitImage} alt="A second look from the atelier archive" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </motion.div>
            <div className="absolute bottom-[3%] left-0 flex items-center gap-3 bg-obsidian/90 px-4 py-3 backdrop-blur-sm sm:bottom-[6%] sm:px-5">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              <span className="font-jost text-[9px] uppercase tracking-[0.23em] text-linen">The celebration edit</span>
            </div>
            <div className="absolute right-0 top-[9%] hidden max-w-[165px] border-l border-gold/50 bg-obsidian/75 px-4 py-3 backdrop-blur-md sm:block">
              <span className="font-cormorant text-xl italic text-cream">A story in every thread</span>
              <span className="mt-1 block font-jost text-[8px] uppercase tracking-[0.2em] text-linen/50">Crafted to be remembered</span>
            </div>
            <div className="absolute -right-1 bottom-[14%] hidden h-24 w-px bg-gradient-to-b from-transparent via-gold/70 to-transparent lg:block" />
          </motion.div>
        </div>
      </div>

      <a href="#archive" aria-label="Scroll to the collection archive" className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-linen/50 transition-colors hover:text-gold lg:flex">
        <span className="font-jost text-[8px] uppercase tracking-[0.25em]">Scroll to discover</span>
        <ArrowDown size={14} className="animate-bounce" />
      </a>
    </section>
  );
};
