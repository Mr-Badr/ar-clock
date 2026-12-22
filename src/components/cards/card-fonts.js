// Display fonts for the card canvas (all SIL OFL 1.1, see src/lib/cards/LICENSES.md).
// preload:false: they are only needed once the card maker draws, not for the page's first paint.
import { Amiri, Aref_Ruqaa, El_Messiri, Reem_Kufi } from 'next/font/google';

const reemKufi = Reem_Kufi({ subsets: ['arabic'], weight: ['500', '700'], display: 'swap', preload: false });
const arefRuqaa = Aref_Ruqaa({ subsets: ['arabic'], weight: ['400', '700'], display: 'swap', preload: false });
const elMessiri = El_Messiri({ subsets: ['arabic'], weight: ['500', '700'], display: 'swap', preload: false });
const amiri = Amiri({ subsets: ['arabic'], weight: ['400', '700'], display: 'swap', preload: false });

/** Family strings for canvas `ctx.font`, keyed like designs' type roles. */
export const CARD_FONT_FAMILIES = Object.freeze({
  kufi: reemKufi.style.fontFamily,
  ruqaa: arefRuqaa.style.fontFamily,
  messiri: elMessiri.style.fontFamily,
  amiri: amiri.style.fontFamily,
});

/** Class names that register the @font-face rules on the page (applied to a hidden node). */
export const CARD_FONT_CLASSNAMES = [reemKufi.className, arefRuqaa.className, elMessiri.className, amiri.className];
