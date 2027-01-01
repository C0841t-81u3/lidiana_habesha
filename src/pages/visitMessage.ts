import type { Piece } from '../data/pieces';
import type { TiletDesign } from '../lib/inquiry';
import { site } from '../lib/site';

export const TOPICS = ['A piece in the collection', 'A custom order', 'A tilet design', 'Outfits for a couple or family', 'Something else'] as const;

export interface Draft {
  name: string;
  email: string;
  phone: string;
  topic: string;
  date: string;
  message: string;
}

export const patternName = (raw: string) => {
  const s = raw.replace(/[-_]+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const longDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(d);
};

/** A web link to the photo, so the shop can see exactly which piece is meant. */
export const photoUrl = (piece: Piece) => {
  const url = new URL(piece.image, window.location.href);
  return url.protocol.startsWith('http') ? url.href : '';
};

/** What the visitor typed, followed by whatever they attached. */
export function messageWithAttachments(d: Draft, piece?: Piece, tilet?: TiletDesign | null) {
  const attached: string[] = [];
  if (piece) {
    attached.push(`Piece: ${piece.title} (${piece.id})`);
    const url = photoUrl(piece);
    if (url) attached.push(`Photo: ${url}`);
  }
  if (tilet) attached.push(`Tilet design: ${patternName(tilet.pattern)} pattern, colours ${tilet.colors.join(', ')}`);
  return [d.message.trim(), attached.join('\n')].filter(Boolean).join('\n\n');
}

export const subjectFor = (d: Draft, piece?: Piece) => `Inquiry from ${d.name.trim()}: ${piece ? piece.title : d.topic.toLowerCase()}`;

/** The whole message as it goes into an email or onto the clipboard. */
export function emailBody(d: Draft, piece?: Piece, tilet?: TiletDesign | null) {
  const facts = [
    `About: ${d.topic}`,
    d.date && `Occasion date: ${longDate(d.date)}`,
    `Name: ${d.name.trim()}`,
    d.email.trim() && `Email: ${d.email.trim()}`,
    d.phone.trim() && `Phone: ${d.phone.trim()}`,
  ].filter(Boolean).join('\n');
  return ['Hello Lidiana Habesha,', messageWithAttachments(d, piece, tilet), facts].filter(Boolean).join('\n\n');
}

export const mailtoFor = (subject: string, body: string) =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`;
