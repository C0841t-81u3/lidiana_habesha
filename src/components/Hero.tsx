import React, { useRef } from 'react';
import { motion, useTransform, useSpring } from 'framer-motion';
import { Link } from 'react-router-dom';
import { featuredCollectionItems } from '../data/collection';
import { siteConfig } from '../lib/site';

export const Hero = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseX = useSpring(0, { damping: 50, stiffness: 400 });
  const mouseY = useSpring(0, { damping: 50, stiffness: 400 });
  const heroImage = featuredCollectionItems[0]?.imageUrl ?? '';

  const handleMouseMove = (event: React.MouseEvent) => {
    const { clientX, clientY } = event;
    const { innerWidth, innerHeight } = window;
    const x = (clientX - innerWidth / 2) / (innerWidth / 2);
    const y = (clientY - innerHeight / 2) / (innerHeight / 2);
    mouseX.set(x);
    mouseY.set(y);
  };

  const rotateX = useTransform(mouseY, [-1, 1], [5, -5]);
  const rotateY = useTransform(mouseX, [-1, 1], [-8, 8]);

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-screen w-full flex flex-col lg:flex-row items-center overflow-hidden pt-20 lg:pt-0"
    >
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(5)].map((_, index) => (
          <motion.div
            key={index}
            className="absolute text-gold/5"
            style={{
              top: `${20 + index * 15}%`,
              left: `${10 + (index % 2) * 70}%`,
              scale: 1 + index * 0.2,
            }}
            animate={{ y: [0, -20, 0], opacity: [0.04, 0.07, 0.04] }}
            transition={{ duration: 8 + index * 2, repeat: Infinity, ease: 'easeInOut', delay: index }}
          >
            <MeskelCross size={80 + index * 40} />
          </motion.div>
        ))}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(14,13,12,0.8)_100%)]" />
        <div className="absolute bottom-0 left-0 w-full h-[30vh] bg-charcoal/30" style={{ clipPath: 'polygon(0 100%, 100% 100%, 100% 0, 0 40%)' }} />
      </div>

      <div className="relative z-10 w-full lg:w-[55%] px-8 lg:px-24 flex flex-col items-start text-left order-2 lg:order-1 mt-12 lg:mt-0">
        <motion.span initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="font-jost text-[10px] tracking-[0.4em] text-gold uppercase mb-6">
          {siteConfig.brandName} • Addis Ababa
        </motion.span>

        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="font-cormorant text-5xl md:text-7xl lg:text-8xl text-cream leading-tight mb-8">
          Where Heritage <br />
          Becomes <span className="italic font-light">Ceremony</span>
        </motion.h1>

        <p className="font-jost font-light text-linen/70 text-lg md:text-xl max-w-lg mb-12 leading-relaxed">
          A dialogue between ancestral craft and contemporary luxury. Hand-woven stories meant for the modern movement.
        </p>

        <div className="flex flex-wrap gap-8 items-center">
          <Link to="/collection" className="group relative px-10 py-4 border border-gold text-gold font-jost text-xs uppercase tracking-[0.2em] overflow-hidden transition-all duration-300 hover:text-obsidian">
            <div className="absolute inset-0 bg-gold translate-y-full transition-transform duration-300 group-hover:translate-y-0 -z-10" />
            Discover Collection
          </Link>
          <Link to="/#craft" className="relative font-jost text-xs uppercase tracking-[0.2em] text-linen/80 group">
            Our Legacy
            <span className="absolute bottom-[-6px] left-0 w-full h-[1px] bg-gold/50 transition-all duration-300 group-hover:bg-gold" />
          </Link>
          <Link to="/contact" className="relative font-jost text-xs uppercase tracking-[0.2em] text-linen/80 group">
            Contact Atelier
            <span className="absolute bottom-[-6px] left-0 w-full h-[1px] bg-gold/50 transition-all duration-300 group-hover:bg-gold" />
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          {siteConfig.highlights.map((highlight) => (
            <span key={highlight} className="border border-gold/20 px-4 py-2 font-jost text-[10px] uppercase tracking-[0.2em] text-linen/70">
              {highlight}
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 w-full lg:w-[45%] h-[60vh] lg:h-screen flex items-center justify-center order-1 lg:order-2">
        <motion.div style={{ perspective: '1200px', rotateX, rotateY }} className="relative w-full h-full flex items-center justify-center">
          <div className="absolute bottom-[20%] w-[60%] h-[10%] bg-gold/10 blur-[60px] rounded-full" />
          <motion.div className="relative w-[80%] aspect-[3/4] max-h-[70vh] group overflow-hidden">
            <img src={heroImage} alt={`${siteConfig.brandName} atelier highlight`} loading="eager" decoding="async" className="w-full h-full object-cover" />
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gold/10 to-transparent -translate-x-full group-hover:animate-shimmer-sweep" />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

const MeskelCross = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 0V100M0 50H100" stroke="currentColor" strokeWidth="2" />
    <path d="M35 15L65 85M15 35L85 65" stroke="currentColor" strokeWidth="1" />
    <path d="M65 15L35 85M85 35L15 65" stroke="currentColor" strokeWidth="1" />
  </svg>
);
