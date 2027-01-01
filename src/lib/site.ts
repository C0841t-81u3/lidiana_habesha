export const site = {
  name: 'Lidiana Habesha',
  nameAmharic: 'ሊዲያና ሐበሻ',
  url: 'https://lidiana-habesha.vercel.app/',
  // Where the order buttons send people. Change these two to move orders elsewhere.
  whatsappNumber: '251777331622',
  telegramUrl: 'https://t.me/C0841t81u3',
  email: 'lidianahabesha@gmail.com',
  phoneDisplay: '094 544 5386',
  phoneHref: 'tel:+251945445386',
  instagramHandle: '@lidiana_habesha',
  instagramUrl: 'https://www.instagram.com/lidiana_habesha/',
  address: ['Medhanialem Mall, Bole', 'Addis Ababa, Ethiopia'],
  mapUrl: 'https://maps.google.com/?q=Medhanialem+Mall,+Bole,+Addis+Ababa',
  hours: [
    { days: 'Monday to Saturday', time: '9:00 AM to 6:30 PM', open: 9 * 60, close: 18 * 60 + 30, weekdays: [1, 2, 3, 4, 5, 6] },
    { days: 'Sunday', time: '11:00 AM to 4:00 PM', open: 11 * 60, close: 16 * 60, weekdays: [0] },
  ],
  services: ['Worldwide shipping', 'Free delivery in Addis'],
} as const;
