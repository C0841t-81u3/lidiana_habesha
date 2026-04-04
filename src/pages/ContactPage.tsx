import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Globe, Truck } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { siteConfig } from '../lib/site';

const InstagramIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const ContactPage = () => {
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    toast.success("Message received. Lidiana Habesha will be in touch shortly.");
  };

  return (
    <div className="pt-32 pb-24 px-6 md:px-12 bg-obsidian min-h-screen">
      <div className="max-w-screen-2xl mx-auto">
        <header className="mb-20 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="font-jost text-[10px] uppercase tracking-[0.5em] text-gold mb-4 block">Get in Touch</span>
            <h1 className="font-cormorant text-5xl md:text-7xl text-cream font-light mb-6 uppercase tracking-wider">
              Lidiana <span className="italic">Habesha</span>
            </h1>
            <p className="max-w-2xl mx-auto font-jost text-sm text-linen/60 leading-relaxed">
              Reach the Lidiana Habesha atelier for bespoke orders, collection inquiries, shipping questions, and private appointments.
            </p>
            <div className="w-24 h-[1px] bg-gold mx-auto mt-6" />
          </motion.div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="bg-charcoal/50 backdrop-blur-sm p-8 md:p-12 border border-gold/10">
            <div className="flex flex-wrap gap-3 mb-8">
              {siteConfig.highlights.map((highlight) => (
                <span key={highlight} className="border border-gold/20 px-4 py-2 font-jost text-[10px] uppercase tracking-[0.2em] text-gold/90">
                  {highlight}
                </span>
              ))}
            </div>

            <h2 className="font-cormorant text-3xl text-cream mb-8 uppercase tracking-widest">Inquiry Form</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="first-name" className="font-jost text-[10px] uppercase tracking-[0.2em] text-linen/70">First Name</Label>
                  <Input id="first-name" placeholder="Abebe" className="bg-obsidian/50 border-gold/20 focus:border-gold transition-all font-jost text-cream placeholder:text-linen/20" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last-name" className="font-jost text-[10px] uppercase tracking-[0.2em] text-linen/70">Last Name</Label>
                  <Input id="last-name" placeholder="Kebede" className="bg-obsidian/50 border-gold/20 focus:border-gold transition-all font-jost text-cream placeholder:text-linen/20" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="font-jost text-[10px] uppercase tracking-[0.2em] text-linen/70">Email Address</Label>
                <Input id="email" type="email" placeholder="abebe@example.com" className="bg-obsidian/50 border-gold/20 focus:border-gold transition-all font-jost text-cream placeholder:text-linen/20" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject" className="font-jost text-[10px] uppercase tracking-[0.2em] text-linen/70">Subject</Label>
                <Input id="subject" placeholder="Bespoke Bridal Inquiry" className="bg-obsidian/50 border-gold/20 focus:border-gold transition-all font-jost text-cream placeholder:text-linen/20" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message" className="font-jost text-[10px] uppercase tracking-[0.2em] text-linen/70">Message</Label>
                <Textarea id="message" placeholder="Tell us about your vision..." rows={6} className="bg-obsidian/50 border-gold/20 focus:border-gold transition-all font-jost text-cream placeholder:text-linen/20 resize-none" required />
              </div>

              <Button type="submit" className="w-full bg-gold hover:bg-gold/80 text-obsidian font-jost uppercase tracking-[0.3em] py-6 transition-all duration-500 rounded-none shadow-[0_4px_20px_rgba(201,169,110,0.2)] hover:shadow-[0_4px_30px_rgba(201,169,110,0.4)]">
                Send Inquiry
              </Button>
            </form>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="space-y-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-gold/10 bg-charcoal/40 p-5">
                <div className="flex items-center gap-3 text-gold mb-3">
                  <Globe className="w-4 h-4" />
                  <span className="font-jost text-[10px] uppercase tracking-[0.3em]">Shipping</span>
                </div>
                <p className="font-jost text-sm text-linen/70">Worldwide shipping available for selected pieces and custom orders.</p>
              </div>
              <div className="border border-gold/10 bg-charcoal/40 p-5">
                <div className="flex items-center gap-3 text-gold mb-3">
                  <Truck className="w-4 h-4" />
                  <span className="font-jost text-[10px] uppercase tracking-[0.3em]">Delivery</span>
                </div>
                <p className="font-jost text-sm text-linen/70">Free delivery in Addis for confirmed local orders.</p>
              </div>
            </div>

            <div className="relative w-full aspect-video grayscale border border-gold/20 group overflow-hidden">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3940.7230821175076!2d38.78371871168625!3d8.997608691025238!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x164b85371032e8b5%3A0x8bad36741b2652f4!2zTWVkaGFuaWFsZW0gTWFsbCB8IEJvbGUgTWVkaGFuaWFsZW0gfCDhiJjhi7XhiIDhipLhi6vhiIjhiJ0g4Yie4YiNIHwg4Ymm4YiMIOGImOGLs-GKkuGLq-GIiOGInQ!5e0!3m2!1sen!2snl!4v1775253982247!5m2!1sen!2snl"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`${siteConfig.brandName} location`}
                className="group-hover:grayscale-0 transition-all duration-1000"
              />
              <div className="absolute inset-0 pointer-events-none border border-gold/30" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 flex items-center justify-center border border-gold/30 text-gold">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-cormorant text-xl text-cream mb-2">The Atelier</h3>
                    <div className="font-jost font-light text-linen/60 text-xs leading-relaxed uppercase tracking-wider">
                      {siteConfig.location.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 flex items-center justify-center border border-gold/30 text-gold">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-cormorant text-xl text-cream mb-2">Call Us</h3>
                    <a href={siteConfig.phoneHref} className="font-jost font-light text-linen/60 text-xs leading-relaxed uppercase tracking-wider hover:text-gold transition-colors">
                      {siteConfig.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 flex items-center justify-center border border-gold/30 text-gold">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-cormorant text-xl text-cream mb-2">Visit Hours</h3>
                    <div className="font-jost font-light text-linen/60 text-xs leading-relaxed uppercase tracking-wider space-y-1">
                      {siteConfig.visitingHours.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 flex items-center justify-center border border-gold/30 text-gold">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-cormorant text-xl text-cream mb-2">Email</h3>
                    <a href={siteConfig.emailHref} className="font-jost font-light text-linen/60 text-xs lowercase tracking-wider hover:text-gold transition-colors">
                      {siteConfig.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-gold/10 flex flex-wrap gap-6">
              <a href={siteConfig.instagramUrl} target="_blank" rel="noreferrer" className="text-linen/50 hover:text-gold transition-colors flex items-center gap-2 font-jost text-[10px] uppercase tracking-widest">
                <InstagramIcon /> Instagram
              </a>
              <a href={siteConfig.emailHref} className="text-linen/50 hover:text-gold transition-colors flex items-center gap-2 font-jost text-[10px] uppercase tracking-widest">
                <Mail className="w-4 h-4" /> Email
              </a>
              <a href={siteConfig.phoneHref} className="text-linen/50 hover:text-gold transition-colors flex items-center gap-2 font-jost text-[10px] uppercase tracking-widest">
                <Phone className="w-4 h-4" /> Call
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
