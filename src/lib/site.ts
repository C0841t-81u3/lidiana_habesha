export const siteConfig = {
  brandName: "Lidiana Habesha",
  email: "lidianahabesha@gmail.com",
  phoneDisplay: "0945445386",
  phoneHref: "tel:0945445386",
  emailHref: "mailto:lidianahabesha@gmail.com",
  instagramHandle: "@lidiana_habesha",
  instagramUrl: "https://www.instagram.com/lidiana_habesha/",
  location: ["Medhanialem Mall, Bole", "Addis Ababa, Ethiopia"],
  visitingHours: [
    "Monday - Saturday: 9:00 AM - 6:30 PM",
    "Sunday: 11:00 AM - 4:00 PM",
  ],
  highlights: ["Worldwide shipping", "Free delivery in Addis"],
} as const;

export const primaryNavLinks = [
  { label: "Home", to: "/" },
  { label: "Collection", to: "/collection" },
  { label: "The Craft", to: "/#craft" },
  { label: "Contact", to: "/contact" },
] as const;
