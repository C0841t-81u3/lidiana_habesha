import React from 'react';
import { Hero } from '../components/Hero';
import { BrandManifesto } from '../components/BrandManifesto';
import { VirtualGallery } from '../components/VirtualGallery';
import { CraftProcess } from '../components/CraftProcess';
import { Testimonials } from '../components/Testimonials';
import { InstagramFeed } from '../components/InstagramFeed';
import { PresentationCTA } from '../components/PresentationCTA';

const HomePage = () => {
  return (
    <main>
      <Hero />
      <BrandManifesto />
      <VirtualGallery />
      <CraftProcess />
      <Testimonials />
      <InstagramFeed />
      <PresentationCTA />
    </main>
  );
};

export default HomePage;
