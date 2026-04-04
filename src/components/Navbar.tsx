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
        'fixed top-0 left-0 w-full z-50 transition-all duration-700 ease-in-out px-6 lg:px-12 py-6',
        isScrolled || location.pathname !== '/' ? 'bg-obsidian/88 backdrop-blur-xl border-b border-gold/10 py-4' : 'bg-transparent',
      )}
    >
      <div className="max-w-screen-2xl mx-auto flex justify-between items-center">
        <Link to="/" aria-label={`${siteConfig.brandName} home`} className="flex flex-col items-start group cursor-pointer">
          <span className="font-cormorant font-light text-2xl tracking-[0.08em] text-gold uppercase leading-none group-hover:tracking-[0.12em] transition-all duration-500">
            {siteConfig.brandName}
          </span>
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
            className="fixed inset-0 top-[70px] bg-obsidian/95 backdrop-blur-2xl z-40 lg:hidden flex flex-col items-center justify-center gap-10"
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
