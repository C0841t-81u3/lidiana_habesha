// The looks that walk the runway: the photos that are (nearly) full length.
// Cut-outs and close-ups are generated from the shop's own photos.
import { pieceById, type Piece } from './pieces';

const figures = import.meta.glob('../assets/runway/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const details = import.meta.glob('../assets/details/*.webp', { eager: true, import: 'default' }) as Record<string, string>;

export interface Look {
  piece: Piece;
  figure: string;
  /** height relative to a standing adult */
  scale: number;
  details: { image: string; label: string }[];
}

const look = (id: string, file: string, scale: number, labels: [string, string, string]): Look => ({
  piece: pieceById(id)!,
  figure: figures[`../assets/runway/${file}.webp`],
  scale,
  details: labels.map((label, i) => ({ label, image: details[`../assets/details/${file}-${i + 1}.webp`] })),
});

export const looks: Look[] = [
  look('ivory-gold', 'kemis-ivory-seated', 0.93, ['Neckline', 'Sleeve band', 'Hem border']),
  look('red-hem', 'couple-red-hem', 1.0, ['Bodice stitching', 'Shirt front', 'Hem border']),
  look('triangle-suit', 'suit-triangles', 1.02, ['Chest weave', 'Collar', 'Cuff']),
  look('framed-gown', 'gown-framed-bodice', 1.0, ['Framed bodice', 'Skirt', 'Green hem']),
  look('rose-dress', 'dress-rose', 0.96, ['Waist stitching', 'Skirt motif', 'Side motif']),
  look('white-pair', 'pair-white-crosses', 0.97, ['Centre band', 'Crosses', 'Sleeve and crosses']),
  look('cross-kemis', 'kemis-white-cross', 0.97, ['Neckline and cross', 'Netela border', 'Hem']),
];
