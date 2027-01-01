// Pre-filled chat messages for ordering on WhatsApp or Telegram.
import type { Piece } from '../data/pieces';
import type { TiletDesign } from './inquiry';
import { site } from './site';

const HELLO = 'Hello Lidiana Habesha,';

export const whatsappLink = (text: string) => `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;
export const telegramLink = (text: string) => `${site.telegramUrl}?text=${encodeURIComponent(text)}`;

export const pieceLines = (piece: Piece) =>
  `Piece: ${piece.title}\n${site.url}#/collection?piece=${piece.id}`;

export const tiletLines = (d: TiletDesign) =>
  `Tilet design: ${d.pattern}, colours ${d.colors.join(', ')}\n${site.url}#/studio?pattern=${d.pattern}&colors=${d.colors.map((c) => c.slice(1)).join('.')}`;

export const orderMessage = (...parts: (string | false | null | undefined)[]) =>
  [HELLO, ...parts].filter(Boolean).join('\n\n');
