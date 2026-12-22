# Affiliate & Sponsor Links — fill this in, one section at a time

**How this works:** for each program below, sign up at the exact URL given, wait for approval, then paste
your generated affiliate/referral link (or promo code, where that's the mechanism) into the blank field.
Nothing tied to a program gets published until its link here is filled in — see
`docs/high-value-tools-tracker.md` for what each program unlocks and its current build status.

Leave a field blank if you haven't signed up yet. Delete a row only if you've decided not to pursue it
(note why in the tracker doc instead of just deleting silently).

---

## Confirmed self-serve programs (you can sign up today, no outreach needed)

### ArabClicks
- **What it unlocks:** general retail/fashion affiliate links (Noon, Namshi, 6thStreet, Mumzworld, Faces,
  Sivvi, Sprii) — GCC-wide, 5–20% commission, single-tier, $100 minimum payout.
- **Sign up here:** https://www.arabclicks.com/publishers/
- **Your affiliate link/ID once approved:**
  `` (paste here)

### Admitad — Noon (UAE/Saudi/Egypt)
- **What it unlocks:** Noon promo-code based cashback links — 10% + up to 50 AED/SAR for new customers,
  5% for repeat. Works via a personal promo code, not a standard tracked URL.
- **Sign up here:** https://www.admitad.com/en-ae/store/offers/noon-ae-sa-offline-codes/
- **Your promo code once approved:**
  `` (paste here)

### Wego (travel — only relevant if a travel-angle tool is ever built, see Track B in the tracker)
- **What it unlocks:** 3% commission on completed hotel bookings, 30-day cookie window.
- **Sign up here:** https://company.wego.com/affiliate-program
- **Your affiliate link once approved:**
  `` (paste here)

---

## For the newborn-essentials-guide (`/blog/newborn-essentials-guide`, currently hidden)

### Amazon Associates — multi-marketplace, one button per marketplace (not OneLink redirect)
**2026-12-22: owner re-confirmed these IDs** (FR miqatona-21 + miqatona09-21, UK miqatona04-21, US miqatona-20, SA miqatona0e-21).
**2026-12-21 status:** live tags in `AMAZON_ASSOCIATE_TAGS` — FR `miqatona-21` (spare ID `miqatona09-21`),
SA `miqatona0e-21`, UK `miqatona04-21`, US `miqatona-20`. Still empty (send the tag to switch them on, no
other code change): **DE, NL, SE, CA, AE**. Used by the Mother's Day gift block
(`src/lib/holidays/gift-picks.js` → `GiftPicks` in `HolidayDetailsSections.jsx`): `mothers-day` → amazon.sa,
`mothers-day-uk` / `-france` / `-usa` → their store; `-germany` / `-netherlands` / `-sweden` / `-canada`
appear automatically once their tag is filled in.

**France: DONE, live in code (2026-07-17).** Tag `miqatona-21` is set in `src/lib/affiliate-config.js`
(`AMAZON_ASSOCIATE_TAGS.fr`), and every product category on the guide links to a category-specific
amazon.fr search (e.g. car seat → "siège auto bébé groupe 0+") carrying that tag.

**Design decision, 2026-07-17**: rather than rely on Amazon's OneLink to auto-redirect a Gulf visitor from
a single "smart" link, each category shows a SEPARATE, clearly-labeled button per marketplace that has an
approved tag ("تسوقي من Amazon.fr" / "Amazon.sa" / "Amazon.ae") — the reader picks the Amazon site they
actually use. This was a deliberate choice after checking OneLink directly: Saudi Arabia is *listed* as a
supported OneLink country, but multiple sources say amazon.sa doesn't actually redirect in practice (it's
on different platform infrastructure post the Souq.com acquisition), and amazon.ae isn't in the supported
list at all — depending on it would risk silently losing exactly the Gulf traffic this matters most for.
Verified via Puppeteer with test tags that all 3 buttons render correctly, independently, before reverting
to the real (France-only) state.

**Still open — sign up for these two to make their buttons appear (each is self-serve, no code changes
needed once a tag exists — just fill in `AMAZON_ASSOCIATE_TAGS.sa` / `.ae` in `src/lib/affiliate-config.js`):**
- **Saudi Arabia:** https://affiliate-program.amazon.sa/ — needs a Saudi bank account for payout.
- **UAE:** https://affiliate-program.amazon.ae/ — needs a UAE bank account for payout.
- Arabic search queries per category are already written and ready in
  `src/lib/guides/pregnancy-guides.js` (`amazonQueries.sa`/`.ae` on each `productPicks` entry) — filling
  in a tag is the only step left for either marketplace.

### Mumzworld — via Admitad (publisher ID 2552902, approved 2026-07-17)
- **What it unlocks:** "تسوقي من Mumzworld" buttons on the same guide (currently absent since this isn't
  filled in yet — Amazon-only right now).
- **Action needed from you:** you're already approved and in Admitad's store — search the offer catalog
  specifically for "Mumzworld" (it was mentioned as an Admitad-network advertiser in earlier research),
  open that program's page, and apply/request approval for it specifically — being an approved Admitad
  publisher overall doesn't automatically grant every merchant's program, each one needs its own
  approval. Once approved, Admitad gives you a Mumzworld-specific tracked link (or the tools to generate
  one from your publisher ID).
- **Your affiliate link once approved:**
  `` (paste directly into `src/lib/affiliate-config.js`, the `mumzworld` key — same empty-check gate,
  activates automatically)

---

## For the car-maintenance hub (`/tools/car-maintenance`) — flagged 2026-08-02, not actioned yet

### AliExpress Affiliate Program (global, no per-country bank account needed unlike Amazon)
- **What it unlocks:** physical-product links for exactly the tools people need after using this hub's
  content — tire pressure gauges (digital PSI/bar gauges), OBD2 code readers (the actual device you'd
  plug in after reading the `warning-lights` guide's "check engine" section — a real Wave-2 VIN/OBD
  content angle would pair naturally with this), and portable jump-starter power packs (pairs with a
  future battery/jump-start guide). Unlike Amazon Associates (needs a bank account per marketplace
  country — see the newborn-guide section above), AliExpress's affiliate network works from a single
  account regardless of the seller's or buyer's country, which matters here since car-maintenance
  audience spans Gulf + wider Arab world and the owner's own banking is Morocco-based.
- **Action needed from you:** sign up at AliExpress's official affiliate portal
  (https://portals.aliexpress.com/) or via a network that carries it (Admitad — already has an
  approved account per the Mumzworld section above, worth checking if AliExpress is in that same
  network's catalog first before a separate signup).
- **Your affiliate link once approved:**
  `` (paste here — likely activates via `src/lib/affiliate-config.js` once wired into the relevant
  tool pages, same pattern as the other entries in this file)

### Needs its own research pass before deciding
- Gulf-specific auto-parts retailers (e.g. a Saudi/UAE parts e-commerce site) that ship or have an
  affiliate program reachable from outside their home country — not checked yet.

---

## Needs direct outreach — no confirmed self-serve signup found

### Tameeni (Saudi car/health insurance aggregator)
- **What it could unlock:** monetizing the existing `/calculators/car-insurance-saudi` and
  `/calculators/health-insurance-saudi` pages — insurance-lead CPA reportedly SAR 50–200/qualified lead
  (public commentary, not a confirmed rate card).
- **Action needed from you:** contact Tameeni directly (no public self-serve affiliate page was found) —
  try https://www.tameeni.com/en and ask for their partner/affiliate program.
- **Your link/partner ID once confirmed:**
  `` (paste here)

### Najm (Saudi insurance, motor claims)
- **Action needed from you:** contact directly via https://www.najm.sa/en — same as Tameeni, no public
  self-serve program found.
- **Your link/partner ID once confirmed:**
  `` (paste here)

### A remittance/money-transfer service (Wise, Remitly, or a Gulf exchange house like Al Ansari)
- **What it unlocks:** the "وصل راتبك؟" callout is **already built and live in code**, showing on all 8
  `salary-day-*` pages (bahrain/egypt/jordan/kuwait/oman/qatar/saudi/uae) — but hidden until this link is
  filled in. **Paste your link directly into `src/lib/affiliate-config.js` (the `remittance` key) — that
  single edit activates it everywhere, no other file needs to change.**
- **Action needed from you:** check whether Wise (wise.com — has a known individual referral program,
  unclear if it extends to a content-site affiliate deal), Remitly, or a named Gulf exchange house
  (Al Ansari Exchange, Enjaz) has a real partner program — none confirmed from public search this pass.
- **Your link/partner ID once confirmed:**
  `` (paste directly into `src/lib/affiliate-config.js` instead of here — this row is just tracking status)

---

## Direct sponsorship (not an affiliate network — see `docs/high-value-tools-tracker.md` §Track A pages
## and the sponsorship one-pager artifact from 2026-07-16)

These aren't "sign up" links — they're brands to contact directly. Fill in once you have a deal.

### [Sponsor name — fill in once you've made contact]
- **Page(s) it sponsors:**
- **Deal terms:**
- **Tracked link/code they gave you:**
  `` (paste here)

---

## Affiliate fill-in (round 2, growth-strategist 2026-12-22)

**Status: pages are planned, not built.** Each page will ship with plain official links. When you have an approved
link or code, paste it in the empty field below; the builder then adds it to `src/lib/affiliate-config.js` under the
**proposed key** shown (empty value = nothing renders, same rule as `remittance`). Sign-up pages were found on
2026-12-22 (detail and what each pays: `D:/MiqatonaDev/research/opportunities-2027-v2/REPORT.md` §R2.3). No
commission rate or tag here is invented; read the terms when you join.
Every block with a partner link also gets one disclosure line ("قد نحصل على عمولة إذا حجزت عبر هذا الرابط، دون تكلفة إضافية عليك")
and never sits next to an AdSense unit.

### Programs to join (once each, used on several pages)
| Program | Sign up | Note | Proposed key | Your link / ID |
|---|---|---|---|---|
| Travelpayouts (WayAway/Aviasales, Kiwi.com, Trip.com, Booking.com, insurers, car rental) | https://www.travelpayouts.com (programs: https://support.travelpayouts.com/hc/en-us/articles/203955763) | Connect each brand inside the dashboard; process changed 27 Apr 2026 | `travelpayoutsMarker` + one link per brand | `` |
| Wego | https://company.wego.com/affiliate-program → Admitad offer 27500 | You already have an approved Admitad publisher account (ID 2552902): apply to Wego inside it | `wego` | `` |
| Airalo (Impact) | https://partners.airalo.com/solutions/affiliates | No brand-name bidding in search ads | `airalo` | `` |
| Holafly | https://esim.holafly.com/ar/affiliate-program/ | Works with a personal discount coupon | `holaflyCode` | `` |
| SafetyWing Ambassador | https://safetywing.com/ambassador | Call it "تأمين طبي للسفر" (travel medical insurance), never "health insurance" | `safetywing` | `` |
| Wise (Partnerize) | https://wise.com/gb/affiliate-program | Also fills the existing `remittance` key (salary-day pages) | `wise` | `` |
| Remitly | https://www.remitly.com/gb/en/landing/partner-program | Network differs by region | `remitly` | `` |
| Coursera | https://www.coursera.org/about/affiliates (Impact) or Coursera on Admitad | Check Admitad first (account exists) | `coursera` | `` |
| Udemy (Impact) | https://www.udemy.com/affiliate | Not for Udemy-only sites | `udemy` | `` |
| Preply | Awin UK profile https://ui.awin.com/merchant-profile/21098 (or Impact) | Pick Preply or italki first | `preply` | `` |
| italki | https://www.italki.com/en/affiliate-program | — | `italki` | `` |
| Hostinger | https://www.hostinger.com/affiliates | Review within 5 business days | `hostinger` | `` |
| Fiverr Affiliates | https://www.fiverr.com/partnerships/affiliates | Pays for first-time buyers only | `fiverr` | `` |
| Payoneer refer-a-friend | inside your Payoneer account (terms: https://www.payoneer.com/raf-terms-of-use/) | Customers in Turkey and the UAE are excluded | `payoneerReferral` | `` |
| Amazon US/SA/UK/FR | live tags in `AMAZON_ASSOCIATE_TAGS` | Needs your go-ahead per page (north-star rule) | existing | done |

### Per planned page: where each link goes
| Page (ID) | Spot on the page | Program(s) | Key |
|---|---|---|---|
| `/tools/travel/cheap-flights` hub (O-76) | "ابحث عن رحلتك" button under the 7-step checklist | Travelpayouts (WayAway/Aviasales) or Wego | `travelpayoutsMarker` / `wego` |
| `/tools/travel/cheap-flights` booking sites compared (O-76) | one "زيارة الموقع" link per row of the comparison table (only rows with a program) | Kiwi.com, Trip.com via Travelpayouts; Wego | per brand |
| Low-cost airlines page (O-76) | none (airline official links only) | — | — |
| `/abroad/umrah` hotel zones (O-59) | "اعرض الفنادق في هذه المنطقة" link under each zone card | Booking.com (via Travelpayouts) or Wego hotels | `wego` / per brand |
| `/abroad/umrah` phone and internet (O-59) | "eSIM للسعودية" link in the internet card | Airalo or Holafly | `airalo` / `holaflyCode` |
| `/abroad/umrah` checklist (O-59) | "مستلزمات العمرة" Amazon.sa block (ihram, unscented toiletries) after the printable list | Amazon SA (+US/UK/FR) | existing tags |
| `/tools/travel/travel-insurance` (O-78) | "احصل على عرض سعر" under the Schengen requirement checker result | SafetyWing; an insurer via Travelpayouts | `safetywing` |
| Schengen cost calculator (existing, O-47) | one line "تأمين السفر" under the cost result linking to the insurance page (internal link, no partner link) | — | — |
| `/tools/travel/esim/*` (O-79) | per-destination "اشترِ eSIM" button below the install steps | Airalo / Holafly | `airalo` / `holaflyCode` |
| `/tools/travel/plugs/[country]` (O-82) | "المحوّل المناسب" Amazon block under the plug result | Amazon (4 stores) | existing tags |
| `/tools/travel/baggage/[airline]` (O-77) | "ميزان حقائب / حقيبة مقصورة بالمقاس" Amazon block under the checker | Amazon | existing tags |
| `/time-difference/jet-lag` (O-83) | small "للنوم في الطائرة" Amazon block at the end | Amazon | existing tags |
| `/abroad/money-transfer/*` (O-80) | "قارن قبل أن ترسل" box after the "what drives cost" section | Wise, Remitly | `wise` / `remitly` (+ `remittance`) |
| `/work-online` path "website/blog" (O-70) | "ابدأ موقعك" step 2 link | Hostinger | `hostinger` |
| `/work-online` paths (learn the skill step) (O-70) | "تعلّم المهارة" link per path | Coursera / Udemy | `coursera` / `udemy` |
| `/work-online/get-paid/[country]` (O-70) | Payoneer row "افتح حساباً" (hidden for Turkey/UAE pages) | Payoneer referral | `payoneerReferral` |
| `/work-online` "hire a freelancer" block (O-70) | one link on the platforms-compared page | Fiverr | `fiverr` |
| `/learn/courses/*` (O-75) | "ابدأ الدورة" link on each listed paid/certificate course from that provider | Coursera / Udemy | `coursera` / `udemy` |
| `/learn/exams/*` and `/learn/which-language` (O-81, O-74) | "درّس مع معلّم" block after "how to prepare" | Preply or italki | `preply` / `italki` |
| `/learn/exams/*` (O-81) | "كتب التحضير" Amazon block | Amazon | existing tags |
| `/learn/reading/*` reading lists (O-71) | "النسخة الرسمية" Amazon/Kindle link per book | Amazon (4 stores) | existing tags |
