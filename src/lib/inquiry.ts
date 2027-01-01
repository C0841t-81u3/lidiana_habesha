// Shared contract for "ask about this" links. Every page builds inquiry links
// with these helpers; the Visit page reads them back.
import { isPatternId } from '../three/tilet';

export type TiletDesign = { pattern: string; colors: [string, string, string] };

export const inquiryForPiece = (id: string) => `/visit?piece=${encodeURIComponent(id)}`;

export const inquiryForTilet = (d: TiletDesign) =>
  `/visit?tilet=${encodeURIComponent([d.pattern, ...d.colors.map((c) => c.replace('#', ''))].join('.'))}`;

export function parseTilet(raw: string | null): TiletDesign | null {
  if (!raw) return null;
  const [pattern, a, b, c] = raw.split('.');
  if (!isPatternId(pattern) || ![a, b, c].every((x) => /^[0-9a-fA-F]{6}$/.test(x ?? ''))) return null;
  return { pattern, colors: [`#${a}`, `#${b}`, `#${c}`] };
}
