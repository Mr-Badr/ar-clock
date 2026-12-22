import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DE_MINIJOB_LIMIT,
  DE_MIN_WAGE,
  TR_MIN_WAGE,
  germanJobType,
  minijobMaxWeeklyHours,
  monthlyFromHourly,
  pickByDate,
  turkeyNetFromGross,
} from '../src/lib/calculators/minimum-wage-data.js';

const at = (iso: string) => Date.parse(`${iso}T12:00:00Z`);

test('Germany: 2027 figure is MiLoV5 €14.60, current switches on 1 January', () => {
  const dec = pickByDate(DE_MIN_WAGE, at('2026-12-20'));
  assert.equal(dec.current?.hourly, 13.9);
  assert.equal(dec.next?.hourly, 14.6);
  const jan = pickByDate(DE_MIN_WAGE, at('2027-01-01'));
  assert.equal(jan.current?.hourly, 14.6);
  assert.equal(jan.next, null);
});

test('Germany: Minijob limit = hourly × 130 / 3 rounded up (SGB IV §8 1a)', () => {
  for (const limit of DE_MINIJOB_LIMIT.filter((l) => l.from >= '2024-01-01')) {
    const wage = pickByDate(DE_MIN_WAGE, at(limit.from)).current!;
    assert.equal(Math.ceil((wage.hourly * 130) / 3), limit.monthly, limit.from);
  }
});

test('Germany: monthly gross and job type', () => {
  assert.equal(monthlyFromHourly(14.6, 40), 2530.67);
  assert.equal(monthlyFromHourly(13.9, 40), 2409.33);
  assert.equal(minijobMaxWeeklyHours(14.6, 633), 10);
  assert.equal(germanJobType(monthlyFromHourly(14.6, 10), 633), 'minijob');
  assert.equal(germanJobType(monthlyFromHourly(14.6, 20), 633), 'midijob');
  assert.equal(germanJobType(monthlyFromHourly(14.6, 40), 633), 'regular');
});

test('Turkey: every official net = gross − 15% (SGK 14% + unemployment 1%), truncated to kuruş', () => {
  for (const entry of TR_MIN_WAGE) {
    assert.equal(turkeyNetFromGross(entry.gross), entry.net, entry.from);
  }
});

test('Turkey: 2026 official figure', () => {
  const now = pickByDate(TR_MIN_WAGE, at('2026-12-20'));
  assert.equal(now.current?.gross, 33030);
  assert.equal(now.current?.net, 28075.5);
});

test('Netherlands: 2027 youth rates = 87.5 / 75 / 62.5 % of the 21+ rate (rijksoverheid table)', async () => {
  const { NL_MIN_WAGE } = await import('../src/lib/calculators/minimum-wage-data.js');
  const y27 = NL_MIN_WAGE[NL_MIN_WAGE.length - 1];
  assert.equal(y27.from, '2027-01-01');
  assert.equal(y27.bands['21+'], 15.29);
  const share = (k: string) => Math.round((y27.bands[k] / y27.bands['21+']) * 1000) / 10;
  assert.equal(share('20'), 87.5);
  assert.equal(share('19'), 75);
  assert.equal(share('18'), 62.5);
  assert.equal(pickByDate(NL_MIN_WAGE, at('2026-12-20')).current?.bands['21+'], 14.99);
});

test('UK: April 2027 rates (gov.uk) and the switch date', async () => {
  const { UK_MIN_WAGE } = await import('../src/lib/calculators/minimum-wage-data.js');
  const mar = pickByDate(UK_MIN_WAGE, at('2027-03-31'));
  assert.equal(mar.current?.bands['21+'], 12.71);
  assert.deepEqual(mar.next?.bands, { '21+': 13.21, '18-20': 11.27, '16-17': 8.31, apprentice: 8.31 });
  assert.equal(pickByDate(UK_MIN_WAGE, at('2027-04-01')).current?.bands['21+'], 13.21);
  assert.equal(monthlyFromHourly(13.21, 37.5), 2146.63);
});

test('Every country config builds copy for every dated entry that has all bands', async () => {
  const { MINIMUM_WAGE_COUNTRIES } = await import('../src/lib/calculators/minimum-wage-countries.js');
  for (const [slug, country] of Object.entries(MINIMUM_WAGE_COUNTRIES) as [string, any][]) {
    const full = country.table.filter((e: any) => Object.keys(e.bands).length === country.bands.length);
    assert.ok(full.length > 0, slug);
    for (const entry of full) {
      const content = country.build({ headline: entry, previous: null });
      assert.ok(content.faqItems.length >= 5, slug);
      for (const item of content.faqItems) assert.ok(!/undefined|NaN/.test(item.question + item.answer), `${slug} ${entry.from}`);
    }
  }
});
