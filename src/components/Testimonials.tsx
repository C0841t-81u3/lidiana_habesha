import React from 'react';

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
  return (
    <section id="ceremony" className="py-32 px-6 bg-charcoal overflow-hidden">
      <div className="max-w-screen-2xl mx-auto">
        <div className="text-center mb-20">
          <span className="font-jost text-[10px] uppercase tracking-[0.5em] text-gold mb-4 block">Client Notes</span>
          <h2 className="font-cormorant text-4xl md:text-5xl text-cream">Client Ceremonies</h2>
        </div>
        <div className="flex overflow-x-auto pb-12 gap-8 snap-x no-scrollbar" aria-label="Client testimonials">
          {testimonials.map((testimonial) => (
            <article key={testimonial.name} className="min-w-[320px] md:min-w-[450px] snap-center bg-obsidian border border-gold/10 p-10 md:p-12 flex flex-col justify-between">
              <div>
                <p className="font-cormorant italic text-2xl text-cream leading-relaxed mb-12">"{testimonial.quote}"</p>
              </div>
              <div>
                <h3 className="font-cormorant text-xl text-gold">{testimonial.name}</h3>
                <p className="font-jost text-[10px] uppercase tracking-[0.2em] text-linen/50">{testimonial.location}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
