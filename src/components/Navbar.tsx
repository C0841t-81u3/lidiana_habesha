import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';
import { primaryNavLinks, siteConfig } from '../lib/site';

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

  const isCurrentPath = (target: string) => {
    if (target.includes('#')) {
      const [pathname, hash] = target.split('#');
      return location.pathname === pathname && location.hash === `#${hash}`;
    }

    return location.pathname === target && location.hash === '';
  };

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 w-full z-50 transition-all duration-500 ease-out px-5 sm:px-8 lg:px-14 py-5',
        isScrolled || location.pathname !== '/' ? 'bg-obsidian/90 backdrop-blur-xl border-b border-gold/15 py-3.5 shadow-[0_10px_40px_rgba(0,0,0,0.16)]' : 'bg-gradient-to-b from-obsidian/35 to-transparent',
      )}
    >
      <div className="max-w-[1500px] mx-auto flex justify-between items-center">
        <Link to="/" aria-label={`${siteConfig.brandName} home`} className="flex flex-col items-start group cursor-pointer">
          <span className="font-cormorant font-medium text-[1.35rem] tracking-[0.1em] text-cream uppercase leading-none transition-colors duration-300 group-hover:text-gold">
            {siteConfig.brandName}
          </span>
          <span className="mt-1.5 font-jost text-[7px] uppercase tracking-[0.32em] text-linen/50">Ethiopian couture · Addis Ababa</span>
        </Link>

        <div className="hidden lg:flex gap-10 items-center">
          {primaryNavLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={cn(
                'group relative font-jost text-[11px] uppercase tracking-[0.25em] transition-colors duration-500',
                isCurrentPath(link.to) ? 'text-gold' : 'text-linen hover:text-gold',
              )}
            >
              {link.label}
              <span
                className={cn(
                  'absolute left-0 bottom-[-6px] h-[0.5px] bg-gold transition-all duration-500 ease-out',
                  isCurrentPath(link.to) ? 'w-full' : 'w-0 group-hover:w-full',
                )}
              />
            </Link>
          ))}
        </div>

        <Link to="/contact" className="hidden lg:inline-flex items-center gap-3 border border-gold/40 px-5 py-3 font-jost text-[9px] uppercase tracking-[0.2em] text-gold transition-colors hover:border-gold hover:bg-gold hover:text-obsidian">
          Visit the atelier <span aria-hidden="true">↗</span>
        </Link>

        <button
          type="button"
          aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMobileMenuOpen}
          className="lg:hidden relative w-10 h-10 flex items-center justify-center text-gold focus:outline-none"
          onClick={() => setIsMobileMenuOpen((open) => !open)}
        >
          <div className="relative w-6 h-6">
            <motion.div animate={{ rotate: isMobileMenuOpen ? 45 : 0, y: isMobileMenuOpen ? 0 : -4 }} className="absolute top-1/2 left-0 w-full h-[1px] bg-gold" />
            <motion.div animate={{ opacity: isMobileMenuOpen ? 0 : 1 }} className="absolute top-1/2 left-0 w-full h-[1px] bg-gold" />
            <motion.div animate={{ rotate: isMobileMenuOpen ? -45 : 0, y: isMobileMenuOpen ? 0 : 4 }} className="absolute top-1/2 left-0 w-full h-[1px] bg-gold" />
          </div>
        </button>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 top-[70px] bg-obsidian/98 backdrop-blur-2xl z-40 lg:hidden flex flex-col items-center justify-center gap-10"
          >
            {primaryNavLinks.map((link, index) => (
              <motion.div key={link.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}>
                <Link to={link.to} className="font-jost text-sm uppercase tracking-[0.3em] text-linen hover:text-gold">
                  {link.label}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
