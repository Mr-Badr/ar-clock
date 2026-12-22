// Card page registry: one page object per occasion (kit CONTRACT shape) + grouped greetings.
import * as birthday from './birthday.js';
import * as eidAlAdha from './eid-al-adha.js';
import * as eidAlFitr from './eid-al-fitr.js';
import * as graduation from './graduation.js';
import * as hub from './hub.js';
import * as newBaby from './new-baby.js';
import * as newYear from './new-year.js';
import * as teacher from './teacher.js';

/** slug → page. Order = hub/sitemap order (Eid flagships first). */
export const CARD_PAGES = Object.freeze({
  'eid-al-fitr': eidAlFitr.page,
  'eid-al-adha': eidAlAdha.page,
  birthday: birthday.page,
  'new-baby': newBaby.page,
  graduation: graduation.page,
  teacher: teacher.page,
  'new-year': newYear.page,
});

/** Holiday event slug linked from each card page (checked by tests/cards.test.ts). */
export const RELATED_EVENT_SLUGS = Object.freeze({
  'eid-al-fitr': 'eid-al-fitr',
  'eid-al-adha': 'eid-al-adha',
  teacher: 'world-teachers-day',
  'new-year': 'new-year',
});

export const cardsHubPage = hub.page;
export const HUB_DEFAULT_OCCASION = hub.HUB_DEFAULT_OCCASION;
export const HUB_OCCASION_IDS = hub.HUB_OCCASION_IDS;
