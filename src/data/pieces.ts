// Titles describe only what is visible in each photo. The owner should replace
// them with real product names. No prices or fabric claims have been invented.
import a from '../assets/photos/kemis-ivory-seated.jpg';
import b from '../assets/photos/kemis-ivory-turned.jpg';
import c from '../assets/photos/family-buttercup.jpg';
import d from '../assets/photos/dress-rose.jpg';
import e from '../assets/photos/kemis-red-sash.jpg';
import f from '../assets/photos/kemis-white-cross.jpg';
import g from '../assets/photos/suit-triangles.jpg';
import h from '../assets/photos/pair-white-crosses.jpg';
import i from '../assets/photos/couple-bright-tilet.jpg';
import j from '../assets/photos/couple-red-hem.jpg';
import k from '../assets/photos/gown-framed-bodice.jpg';
import l from '../assets/photos/couple-zigzag.jpg';
import m from '../assets/photos/cape-peach.jpg';

export type Category = 'Women' | 'Men' | 'Couples & family';

export interface Piece {
  id: string;
  title: string;
  detail: string;
  category: Category;
  image: string;
  /** width / height of the photo */
  aspect: number;
  /** thread colours picked from the garment, main colour first */
  threads: [string, string, string];
}

const p = (id: string, title: string, detail: string, category: Category, image: string, aspect: number, threads: Piece['threads']): Piece =>
  ({ id, title, detail, category, image, aspect, threads });

export const pieces: Piece[] = [
  p('ivory-gold', 'Ivory kemis with gold border', 'Black and gold woven band at neckline, sleeves and hem.', 'Women', a, 0.75, ['#b8892f', '#17151c', '#e9e4d8']),
  p('rose-dress', 'Rose dress with stitched motifs', 'Off-shoulder cut with a full skirt and scattered embroidery.', 'Women', d, 0.8, ['#e79bb0', '#7d5a78', '#f4ead9']),
  p('bright-pair', 'Matching pair with bright tilet', 'A shirt and a dress sharing one multicolour weave.', 'Couples & family', i, 0.8, ['#c8432b', '#e3a11b', '#2b5fa5']),
  p('triangle-suit', 'White suit with triangle weave', 'High collar, with green, gold and brown triangles.', 'Men', g, 0.8017, ['#1e7a4a', '#b8892f', '#6b4423']),
  p('red-hem', 'Red bodice and deep red hem', 'Shown with a matching white and red shirt.', 'Couples & family', j, 0.806, ['#b4232a', '#e3a11b', '#efe6d2']),
  p('buttercup', 'Family set in butter yellow', 'Coordinated outfits for two adults and a baby.', 'Couples & family', c, 0.8, ['#e8d67a', '#c9b458', '#fbf6dc']),
  p('red-sash', 'White kemis with red and gold sash', 'Full sleeves with a woven trim.', 'Women', e, 0.8, ['#c1121f', '#f2b705', '#14532d']),
  p('cross-kemis', 'White kemis with cross embroidery', 'Deep woven hem and a matching netela.', 'Women', f, 0.8144, ['#8a3b2e', '#c99a2e', '#3b2a55']),
  p('zigzag-pair', 'Zigzag bodice and striped placket', 'A couple set in red, gold and magenta.', 'Couples & family', l, 0.8108, ['#a8266b', '#d9541e', '#d8a21b']),
  p('white-pair', 'Short white dresses with crosses', 'Long sleeves with a woven centre band.', 'Women', h, 0.806, ['#8e1f24', '#b8892f', '#2f5d50']),
  p('framed-gown', 'Butter gown with framed bodice', 'Embroidered crosses and a green hem.', 'Women', k, 0.75, ['#3a8f3a', '#b4232a', '#e9d9a0']),
  p('peach-cape', 'Ivory dress with peach cape', 'Gold trim and a woven gold belt.', 'Women', m, 0.8, ['#e8a57a', '#b8892f', '#f3e9da']),
  p('ivory-gold-2', 'Ivory and gold kemis, seated', 'A second view of the black and gold border.', 'Women', b, 0.75, ['#b8892f', '#17151c', '#e9e4d8']),
];

export const pieceById = (id: string | null | undefined) => pieces.find((x) => x.id === id);
