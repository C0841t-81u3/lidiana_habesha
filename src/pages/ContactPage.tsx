import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Clock3, Globe2, Mail, MapPin, Phone, Truck } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { siteConfig } from '../lib/site';

const ContactPage = () => {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast.success('Message received. Lidiana Habesha will be in touch shortly.');
  };

  return (
    <main className="min-h-screen overflow-hidden bg-obsidian px-5 pb-24 pt-32 sm:px-8 md:px-12 md:pt-40">
      <div className="pointer-events-none absolute right-0 top-20 h-[36rem] w-[36rem] rounded-full bg-[#71353e]/15 blur-[130px]" />
      <div className="relative mx-auto max-w-[1400px]">
        <header className="mb-16 grid gap-8 border-b border-gold/15 pb-10 md:mb-20 md:grid-cols-[1fr_0.55fr] md:items-end">
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75 }}>
            <span className="mb-5 flex items-center gap-3 font-jost text-[9px] uppercase tracking-[0.35em] text-gold"><span className="h-px w-8 bg-gold/70" /> The atelier is always open</span>
            <h1 className="max-w-4xl font-cormorant text-6xl font-light leading-[0.92] tracking-tight text-cream md:text-8xl">Let’s make a<br /><span className="italic text-gold">moment yours.</span></h1>
          </motion.div>
          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.12 }} className="max-w-md font-jost text-sm font-light leading-7 text-linen/70 md:justify-self-end md:text-base">
            For a bespoke design, a piece from the collection, or a visit to our Addis Ababa atelier, we’d love to hear from you.
          </motion.p>
        </header>

        <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.18 }} aria-labelledby="inquiry-heading" className="border border-gold/20 bg-charcoal/70 p-6 sm:p-9 md:p-11">
            <div className="mb-8 flex flex-wrap gap-2">
              {siteConfig.highlights.map((highlight) => <span key={highlight} className="border border-gold/20 px-3 py-2 font-jost text-[8px] uppercase tracking-[0.2em] text-gold">{highlight}</span>)}
            </div>
            <div className="mb-8 flex items-end justify-between gap-4">
              <div><span className="font-jost text-[9px] uppercase tracking-[0.3em] text-linen/45">01 / Tell us what you have in mind</span><h2 id="inquiry-heading" className="mt-2 font-cormorant text-4xl font-light text-cream">Send an inquiry</h2></div>
              <span className="hidden font-cormorant text-5xl italic text-gold/40 sm:block">LH</span>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="first-name" className="font-jost text-[9px] uppercase tracking-[0.2em] text-linen/65">First name</Label><Input id="first-name" autoComplete="given-name" placeholder="Your name" className="h-12 rounded-none border-gold/20 bg-obsidian/70 font-jost text-sm text-cream placeholder:text-linen/30 focus-visible:ring-gold" required /></div>
                <div className="space-y-2"><Label htmlFor="last-name" className="font-jost text-[9px] uppercase tracking-[0.2em] text-linen/65">Last name</Label><Input id="last-name" autoComplete="family-name" placeholder="Your surname" className="h-12 rounded-none border-gold/20 bg-obsidian/70 font-jost text-sm text-cream placeholder:text-linen/30 focus-visible:ring-gold" /></div>
              </div>
              <div className="space-y-2"><Label htmlFor="email" className="font-jost text-[9px] uppercase tracking-[0.2em] text-linen/65">Email address</Label><Input id="email" type="email" autoComplete="email" placeholder="you@example.com" className="h-12 rounded-none border-gold/20 bg-obsidian/70 font-jost text-sm text-cream placeholder:text-linen/30 focus-visible:ring-gold" required /></div>
              <div className="space-y-2"><Label htmlFor="subject" className="font-jost text-[9px] uppercase tracking-[0.2em] text-linen/65">How can we help?</Label><Input id="subject" placeholder="Bespoke, collection, visit…" className="h-12 rounded-none border-gold/20 bg-obsidian/70 font-jost text-sm text-cream placeholder:text-linen/30 focus-visible:ring-gold" /></div>
              <div className="space-y-2"><Label htmlFor="message" className="font-jost text-[9px] uppercase tracking-[0.2em] text-linen/65">Your message</Label><Textarea id="message" placeholder="Share a little about the occasion or piece you have in mind…" rows={5} className="resize-y rounded-none border-gold/20 bg-obsidian/70 font-jost text-sm leading-6 text-cream placeholder:text-linen/30 focus-visible:ring-gold" required /></div>
              <Button type="submit" className="group h-14 w-full justify-between rounded-none bg-gold px-5 font-jost text-[9px] uppercase tracking-[0.23em] text-obsidian transition-colors hover:bg-cream"><span>Send your inquiry</span><ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Button>
            </form>
          </motion.section>

          <motion.aside initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.28 }} className="space-y-8">
            <div className="grid gap-px border border-gold/15 bg-gold/15 sm:grid-cols-2">
              <div className="bg-obsidian p-5"><Globe2 size={17} className="mb-5 text-gold" /><h2 className="mb-2 font-cormorant text-2xl text-cream">Worldwide shipping</h2><p className="font-jost text-xs font-light leading-5 text-linen/60">Available for selected pieces and custom orders.</p></div>
              <div className="bg-obsidian p-5"><Truck size={17} className="mb-5 text-gold" /><h2 className="mb-2 font-cormorant text-2xl text-cream">Addis delivery</h2><p className="font-jost text-xs font-light leading-5 text-linen/60">Free delivery in Addis for confirmed local orders.</p></div>
            </div>

            <div className="grid gap-x-8 gap-y-7 border-y border-gold/15 py-7 sm:grid-cols-2">
              <div className="flex gap-4"><MapPin size={16} className="mt-1 shrink-0 text-gold" /><div><h2 className="mb-2 font-cormorant text-2xl text-cream">Find the atelier</h2><address className="not-italic font-jost text-[10px] uppercase leading-5 tracking-[0.12em] text-linen/65">{siteConfig.location.map((line) => <span key={line} className="block">{line}</span>)}</address></div></div>
              <div className="flex gap-4"><Clock3 size={16} className="mt-1 shrink-0 text-gold" /><div><h2 className="mb-2 font-cormorant text-2xl text-cream">Visiting hours</h2><div className="font-jost text-[10px] leading-5 text-linen/65">{siteConfig.visitingHours.map((line) => <p key={line}>{line}</p>)}</div></div></div>
              <div className="flex gap-4"><Phone size={16} className="mt-1 shrink-0 text-gold" /><div><h2 className="mb-2 font-cormorant text-2xl text-cream">Call the atelier</h2><a href={siteConfig.phoneHref} className="font-jost text-xs text-linen/65 transition-colors hover:text-gold">{siteConfig.phoneDisplay}</a></div></div>
              <div className="flex gap-4"><Mail size={16} className="mt-1 shrink-0 text-gold" /><div><h2 className="mb-2 font-cormorant text-2xl text-cream">Write to us</h2><a href={siteConfig.emailHref} className="break-all font-jost text-xs text-linen/65 transition-colors hover:text-gold">{siteConfig.email}</a></div></div>
            </div>

            <div className="relative aspect-[1.8] overflow-hidden border border-gold/20 bg-charcoal">
              <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3940.7230821175076!2d38.78371871168625!3d8.997608691025238!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x164b85371032e8b5%3A0x8bad36741b2652f4!2zTWVkaGFuaWFsZW0gTWFsbCB8IEJvbGUgTWVkaGFuaWFsZW0gfCDhiJjhi7XhiIDhipLhi6vhiIjhiJ0g4Yie4YiNIHwg4Ymm4YiMIOGImOGLs-GKkuGLq-GIiOGInQ!5e0!3m2!1sen!2snl!4v1775253982247!5m2!1sen!2snl" className="absolute inset-0 h-full w-full grayscale transition-all duration-700 hover:grayscale-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" title={`${siteConfig.brandName} location`} />
              <a href="https://maps.google.com/?q=Medhanialem+Mall,+Bole,+Addis+Ababa" target="_blank" rel="noreferrer" className="absolute bottom-3 left-3 inline-flex items-center gap-2 border border-gold/30 bg-obsidian/90 px-4 py-3 font-jost text-[8px] uppercase tracking-[0.2em] text-cream backdrop-blur-sm transition-colors hover:text-gold">Open map <ArrowUpRight size={13} /></a>
            </div>
          </motion.aside>
        </div>
      </div>
    </main>
  );
};

export default ContactPage;
