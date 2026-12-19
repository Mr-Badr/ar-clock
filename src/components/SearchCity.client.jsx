/**
 * SearchCity.client.jsx — WAQT Design System v4.0
 * Single Trigger → CommandDialog pattern
 *
 * Fixes applied (v3):
 *  1. ALL countries shown in chips strip and idle list (no more slice limits)
 *  2. Geo error is a floating toast anchored to the bar — zero layout shift,
 *     auto-dismisses after 5 s, user can also dismiss with ✕
 *  3. No visible "محدد:" text — selected city shown exclusively inside the trigger
 *  4. DialogTitle kept inside the modal header for Radix a11y compliance
 */

'use client';

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  useTransition,
  memo,
} from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import CountryFlag from '@/components/shared/CountryFlag';
import {
  Search,
  MapPin,
  Navigation,
  Loader2,
  X,
  Globe,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';

import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/components/ui/command';

/* DialogTitle / DialogDescription are required by Radix UI for accessible dialogs. */
import { DialogDescription, DialogTitle } from '@/components/ui/dialog';

import {
  getInitialCountries,
  getLoadedCountryCities,
  loadCitySearchIndex,
  loadCountriesDirectory,
  loadCountryCities,
} from '@/lib/location-picker.client';
import {
  getLocationSourceMessage,
  resolveCurrentUserCity,
} from '@/lib/user-location.client';

import { PRIORITY_COUNTRY_SLUGS, GLOBAL_POPULAR_COUNTRIES } from '@/lib/db/constants';

import { preparePlace, rankPlaces } from '@/lib/geo/search-engine';
import { normalizePlaceText } from '@/lib/geo/search-normalize';
import { PLACE_ALIASES } from '@/lib/geo/place-aliases';

import './SearchCity.css';

/* ── Constants ──────────────────────────────────────────────────────────── */
const LS_COUNTRY = 'waqt-preferred-country';
const DEBOUNCE_MS = 150;
const GEO_TIMEOUT_MS = 8000;
const MIN_GLOBAL_QUERY_LENGTH = 2;
const API_FALLBACK_MIN_QUERY_LENGTH = 2;

/* ── Search ranking ─────────────────────────────────────────────────────
   One engine for the picker and /api/search-city (src/lib/geo/search-engine.js): Arabic spelling
   variants, the article "ال", spaces ("ابوظبي"), aliases ("كازابلانكا"), small typos, and a
   country typed in the query ("طرابلس ليبيا") all resolve. Prepared entries are cached per list. */

const preparedListCache = new WeakMap();

function prepareCityList(cities) {
  let prepared = preparedListCache.get(cities);
  if (!prepared) {
    prepared = cities.map((city, i) => preparePlace(i, {
      names: [
        city.city_name_ar,
        city.city_name_en,
        ...(city.aliases || PLACE_ALIASES[`${city.country_code}:${city.city_slug}`] || []),
      ],
      countryCode: city.country_code,
      population: city.population,
      isCapital: city.is_capital,
    }));
    preparedListCache.set(cities, prepared);
  }
  return prepared;
}

let countryKeysCache = { source: null, keys: [] };
function countrySearchKeys(countries) {
  if (countryKeysCache.source !== countries) {
    countryKeysCache = {
      source: countries,
      keys: (countries || []).map((c) => ({
        code: String(c.country_code || c.code || '').toUpperCase(),
        keys: [c.name_ar, c.name_en].map((n) => normalizePlaceText(n || '')).filter(Boolean),
      })).filter((c) => c.code),
    };
  }
  return countryKeysCache.keys;
}

function rankCitiesLocally(cities, q, countries = []) {
  if (!Array.isArray(cities) || cities.length === 0 || !q.trim()) return [];
  return rankPlaces(prepareCityList(cities), q, { limit: 80, countries: countrySearchKeys(countries) })
    .map(({ ref, typo }) => ({ city: cities[ref], typo }));
}

function filterCitiesLocally(cities, q, countries = []) {
  if (!Array.isArray(cities) || cities.length === 0) return [];
  if (!q.trim()) return cities.slice(0, 80); // Show more when idle
  return rankCitiesLocally(cities, q, countries).map(({ city }) => city);
}

function filterCountriesLocally(countries, q) {
  if (!q.trim() || !Array.isArray(countries)) return [];
  const prepared = countries.map((c, i) => preparePlace(i, { names: [c.name_ar, c.name_en] }));
  return rankPlaces(prepared, q, { limit: 5 }).map(({ ref }) => countries[ref]);
}

// Published cities ranked together; catalog cities from the API (not published yet) follow them.
function mergeCityResults(query, countries, ...resultSets) {
  const merged = new Map();

  for (const resultSet of resultSets) {
    for (const city of resultSet || []) {
      if (!city?.city_slug) continue;
      const dedupeKey = `${city.country_slug || ''}:${city.city_slug}`;
      if (!merged.has(dedupeKey)) merged.set(dedupeKey, city);
    }
  }

  const all = Array.from(merged.values());
  const published = all.filter((city) => city.is_published !== false && !city.via_name_ar && !city.match_typo);
  const extra = all.filter((city) => city.is_published === false || city.via_name_ar);
  const ranked = rankCitiesLocally(published, query, countries);
  // Real name matches, then catalog/district matches from the server, then typo-only matches.
  return [
    ...ranked.filter((hit) => !hit.typo).map((hit) => hit.city),
    ...extra,
    ...ranked.filter((hit) => hit.typo).map((hit) => hit.city),
  ].slice(0, 80);
}

/* ── Helpers ────────────────────────────────────────────────────────────── */
function stripDiacritics(s = '') {
  return s.replace(/[\u064B-\u065F\u0670]/g, '');
}

function highlight(text, query) {
  if (!query || !text) return text;
  const nt = stripDiacritics(text);
  const nq = stripDiacritics(query);
  const idx = nt.indexOf(nq);
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="sc-highlight" aria-hidden="true">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

function cityHref(city) {
  return `/time-now/${city.country_slug}/${city.city_slug}`;
}

/* ── Sub-components ─────────────────────────────────────────────────────── */

const SkeletonRows = memo(function SkeletonRows() {
  return (
    <>
      {[75, 60, 85, 50].map((w, i) => (
        <div
          key={i}
          className="sc-skeleton"
          style={{ width: `${w}%` }}
          aria-hidden="true"
        />
      ))}
    </>
  );
});

// Demand signal for cities that are not published yet (catalog) or reached through a district
// name: logged server-side by /api/geo-demand, read by scripts/geo/geo-demand-report.mjs.
let lastGeoDemand = { key: '', at: 0 };
function reportGeoDemand(city, query) {
  if (!city || (city.is_published !== false && !city.via_name_ar)) return;
  // cmdk's onSelect and the link click can both fire for one tap.
  const key = `${city.country_code}:${city.city_slug}`;
  const now = Date.now();
  if (lastGeoDemand.key === key && now - lastGeoDemand.at < 2000) return;
  lastGeoDemand = { key, at: now };
  try {
    const body = JSON.stringify({
      countryCode: city.country_code,
      citySlug: city.city_slug,
      via: city.via_name_ar || null,
      query: String(query || '').slice(0, 80),
    });
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      navigator.sendBeacon('/api/geo-demand', new Blob([body], { type: 'application/json' }));
    } else {
      void fetch('/api/geo-demand', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true });
    }
  } catch {
    // Never block navigation on analytics.
  }
}

const CityRow = memo(function CityRow({ city, query, showCountry, onSelect }) {
  const href = cityHref(city);
  const handleClick = useCallback(
    (e) => {
      reportGeoDemand(city, query);
      if (onSelect) { e.preventDefault(); onSelect(city); }
    },
    [city, onSelect, query]
  );
  // A district hit ("مدينة نصر") opens its city (القاهرة): show what was typed, then the city.
  const displayName = city.via_name_ar || city.city_name_ar;
  const metaLabel = city.via_name_ar
    ? `${city.city_name_ar}${city.country_name_ar ? `، ${city.country_name_ar}` : ''}`
    : city.country_name_ar;
  return (
    <CommandItem
      value={`${city.city_name_ar} ${city.city_name_en ?? ''} ${city.country_name_ar ?? ''} ${city.city_slug} ${city.country_slug}`}
      onSelect={() => { reportGeoDemand(city, query); onSelect?.(city); }}
      asChild
      className="sc-item"
      aria-label={`${city.city_name_ar}${city.country_name_ar ? `، ${city.country_name_ar}` : ''}`}
    >
      <Link
        href={href}
        onClick={handleClick}
        lang="ar"
        title={`${city.city_name_ar}${city.country_name_ar ? `، ${city.country_name_ar}` : ''}`}
      >
        <span className="sc-item__icon" aria-hidden="true"><MapPin size={13} /></span>

        <span className="sc-item__body">
          <span className="sc-item__name">
            {city.country_code && (
              <span className="sc-item__flag" style={{ marginLeft: '0.4rem', fontSize: '1.2em' }}>
                <CountryFlag code={city.country_code} />
              </span>
            )}
            {highlight(displayName, query)}
          </span>
          {/* We don't care if user searches in English, we only show Arabic names now */}
        </span>

        <span className="sc-item__meta">
          {(showCountry || city.via_name_ar) && metaLabel && (
            <span className="sc-item__country">{metaLabel}</span>
          )}
        </span>
      </Link>
    </CommandItem>
  );
});

/* ── Main Component ─────────────────────────────────────────────────────── */
export default function SearchCity({
  onSelectCity = null,
  initialCity = null,
  mode = 'time-now',
  preloadedCountries = null
}) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [countries, setCountries] = useState(() => getInitialCountries(preloadedCountries));
  const [showAllCountries, setShowAllCountries] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedCity, setSelectedCity] = useState(initialCity ?? null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [countryMatches, setCountryMatches] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchEverywhere, setSearchEverywhere] = useState(false);

  /* Geo state — toast type is 'error' | 'success' | null */
  const [geoLoading, setGeoLoading] = useState(false);

  const [isPending, startTransition] = useTransition();

  const abortRef = useRef(null);
  const debounceRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  /* ── Derived Lists ───────────────────────────────────────────────────── */
  const mainCountriesSlugs = useMemo(() => [
    ...PRIORITY_COUNTRY_SLUGS,
    ...GLOBAL_POPULAR_COUNTRIES,
  ], []);

  const visibleCountries = useMemo(() => {
    if (showAllCountries) return countries;
    return countries.filter(c => mainCountriesSlugs.includes(c.slug));
  }, [countries, showAllCountries, mainCountriesSlugs]);

  /* ── Countries ───────────────────────────────────────────────────────── */
  useEffect(() => {
    let active = true;

    async function initCountries() {
      const seededCountries = getInitialCountries(preloadedCountries);
      if (active) setCountries(seededCountries);

      const data = await loadCountriesDirectory(preloadedCountries);
      if (!active) return;

      startTransition(() => {
        setCountries(data);
      });

      // Check initial city or localStorage preferences
      if (initialCity?.country_slug) {
        const m = data.find(c => c.slug === initialCity.country_slug);
        if (m) setSelectedCountry(m);
        return;
      }
      try {
        const saved = localStorage.getItem(LS_COUNTRY);
        if (saved) {
          const f = data.find(c => c.slug === saved);
          if (f) setSelectedCountry(f);
        }
      } catch { /* private browsing */ }
    }
    initCountries();

    return () => {
      active = false;
    };
  }, [initialCity, preloadedCountries]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (connection?.saveData) return undefined;

    const warmGlobalSearch = () => {
      void loadCitySearchIndex();
    };

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(warmGlobalSearch, { timeout: 1800 });
      return () => window.cancelIdleCallback?.(idleId);
    }

    const timeoutId = window.setTimeout(warmGlobalSearch, 900);
    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const rafId = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const rafId = window.requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      inputRef.current?.focus();
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [open, selectedCountry?.slug]);

  /* ── Search ──────────────────────────────────────────────────────────── */
  const performSearch = useCallback(async (q, countrySlug, forceGlobal = false) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const { signal } = controller;
    const trimmedQuery = q.trim();

    if (!trimmedQuery && !countrySlug && !forceGlobal) {
      startTransition(() => {
        setResults([]);
        setCountryMatches([]);
      });
      setIsSearching(false);
      setSearchEverywhere(false);
      return;
    }

    if (!countrySlug && !forceGlobal && trimmedQuery.length < MIN_GLOBAL_QUERY_LENGTH) {
      startTransition(() => {
        setResults([]);
        setCountryMatches(filterCountriesLocally(countries, q));
      });
      setIsSearching(false);
      setSearchEverywhere(false);
      return;
    }

    setIsSearching(true);
    setSearchEverywhere(forceGlobal);

    // Filter countries if no specific country is selected
    if (!countrySlug && !forceGlobal) {
      startTransition(() => {
        setCountryMatches(filterCountriesLocally(countries, q));
      });
    } else {
      startTransition(() => {
        setCountryMatches([]);
      });
    }
    try {
      // MODE: Country selected -> Use local cache
      if (countrySlug && !forceGlobal) {
        const allCities = await loadCountryCities(countrySlug);
        if (signal.aborted) return;
        const filtered = filterCitiesLocally(allCities, q, countries);
        startTransition(() => setResults(filtered));
        setIsSearching(false);
        return;
      }

      // MODE: Global search -> Hit API & Local Caches (Multi-Layer)

      // Layer 1: Search local caches immediately
      let localMatches = [];
      const allCachedCities = getLoadedCountryCities();
      if (allCachedCities.length > 0) {
        localMatches = filterCitiesLocally(allCachedCities, q, countries);
        // Show local matches immediately while API is fetching
        if (localMatches.length > 0) {
          startTransition(() => setResults(localMatches));
        }
      }

      // Layer 2: Global static index
      const indexMatches = filterCitiesLocally(await loadCitySearchIndex(), q, countries);
      if (signal.aborted) return;

      const mergedLocalResults = mergeCityResults(q, countries, localMatches, indexMatches);
      startTransition(() => setResults(mergedLocalResults));

      const shouldSkipApiFallback = (
        !forceGlobal
        && q.trim().length < API_FALLBACK_MIN_QUERY_LENGTH
      );

      // Layer 3: API fallback only when we still need long-tail coverage
      if (shouldSkipApiFallback) {
        return;
      }

      const apiData = await fetch(`/api/search-city?q=${encodeURIComponent(q)}`, {
        signal,
      })
        .then((res) => {
          if (!res.ok) throw new Error('Search failed');
          return res.json();
        })
        .catch((err) => {
          if (err.name !== 'AbortError') console.error('Search error', err);
          return [];
        });

      if (signal.aborted) return;

      startTransition(() => {
        setResults(mergeCityResults(q, countries, mergedLocalResults, apiData));
      });
    } catch (err) {
      if (err.name !== 'AbortError') console.error('Search error', err);
    } finally {
      if (!signal.aborted) {
        setIsSearching(false);
      }
    }
  }, [countries]);

  const onQueryChange = useCallback((val) => {
    setQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      performSearch(val, selectedCountry?.slug);
    }, DEBOUNCE_MS);
  }, [performSearch, selectedCountry]);

  const applyDetectedCity = useCallback((city, message) => {
    if (!city) return false;

    setSelectedCity(city);
    if (message) toast.success(message);

    if (onSelectCity) onSelectCity(city);
    else router.push(cityHref(city));

    return true;
  }, [onSelectCity, router]);

  /* ── Geolocation ─────────────────────────────────────────────────────── */
  const handleGeoLocation = useCallback(() => {
    setGeoLoading(true);
    setOpen(false); /* close dialog first so user sees the trigger update */

    const detectWithFallbacks = async () => {
      const detection = await resolveCurrentUserCity({
        geolocation: 'always',
        gpsTimeoutMs: GEO_TIMEOUT_MS,
        preferFresh: true,
      });

      if (applyDetectedCity(detection.city, getLocationSourceMessage(detection.source))) {
        return;
      }

      toast.error('تعذّر تحديد الموقع، تأكد من منح إذن الوصول أو ابحث يدوياً');
    };

    detectWithFallbacks().finally(() => {
      setGeoLoading(false);
    });
  }, [applyDetectedCity]);

  /* ── Handlers ─────────────────────────────────────────────────────────── */
  const handleOpenDialog = useCallback(() => {
    void loadCitySearchIndex();
    setOpen(true);
    setQuery('');
    startTransition(() => {
      setResults([]);
      setSearchEverywhere(false);
    });
  }, []);

  const handleSelectCountry = useCallback(async (country) => {
    setSelectedCountry(country);
    try {
      country
        ? localStorage.setItem(LS_COUNTRY, country.slug)
        : localStorage.removeItem(LS_COUNTRY);
    } catch { /* ignore */ }

    // Trigger load and search
    performSearch(query, country?.slug);
  }, [performSearch, query]);

  const handleSelectCity = useCallback((city) => {
    setSelectedCity(city);
    setOpen(false);
    setQuery('');
    startTransition(() => setResults([]));
    if (onSelectCity) onSelectCity(city);
    else router.push(cityHref(city));
  }, [onSelectCity, router]);

  const handleClearSelection = useCallback((e) => {
    e.stopPropagation();
    setSelectedCity(null);
    setSelectedCountry(null);
  }, []);

  /* ── Cleanup ─────────────────────────────────────────────────────────── */
  useEffect(() => () => {
    clearTimeout(debounceRef.current);
    abortRef.current?.abort();
  }, []);

  /* ── Derived ─────────────────────────────────────────────────────────── */
  const showSkeleton = isSearching || isPending;
  const hasResults = results.length > 0;
  const showEmpty = !showSkeleton && !hasResults && query.trim().length >= MIN_GLOBAL_QUERY_LENGTH && !searchEverywhere;

  const cityRows = useMemo(() =>
    results.map(city => (
      <CityRow
        key={`${city.country_slug}-${city.city_slug}`}
        city={city}
        query={query}
        showCountry={!selectedCountry}
        onSelect={handleSelectCity}
      />
    )),
    [results, query, selectedCountry, handleSelectCity]
  );

  const triggerLabel = selectedCity
    ? selectedCity.city_name_ar
    : 'ابحث عن مدينة أو دولة لمعرفة الوقت…';

  /* ── Render ──────────────────────────────────────────────────────────── */
  return (
    <search
      className="sc-root"
      dir="rtl"
      lang="ar"
      role="search"
      aria-label="البحث عن مدينة لمعرفة الوقت الحالي"
    >

      {/* ── Trigger bar — position:relative so toast anchors to it ─── */}
      <div className="sc-bar">

        {/* Single trigger button */}
        <button
          type="button"
          className={`sc-trigger${selectedCity ? ' sc-trigger--selected' : ''}`}
          onClick={handleOpenDialog}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={
            selectedCity
              ? `المدينة المختارة: ${selectedCity.city_name_ar}. اضغط للتغيير`
              : 'اضغط للبحث عن مدينة'
          }
        >
          {/* Icon: search or map-pin when selected */}
          {selectedCity
            ? <MapPin size={17} className="sc-trigger__icon sc-trigger__icon--selected" aria-hidden="true" />
            : <Search size={17} className="sc-trigger__icon" aria-hidden="true" />
          }

          <span className="sc-trigger__label">{triggerLabel}</span>

          {/* Country badge */}
          {selectedCity?.country_name_ar && (
            <span className="sc-trigger__badge">
              {selectedCity.country_name_ar}
            </span>
          )}

          {/* Clear selection */}
          {selectedCity && (
            <span
              role="button"
              tabIndex={0}
              className="sc-trigger__clear"
              onClick={handleClearSelection}
              onKeyDown={e => e.key === 'Enter' && handleClearSelection(e)}
              aria-label="مسح الاختيار"
            >
              <X size={11} aria-hidden="true" />
            </span>
          )}
        </button>

        {/* Geo button */}
        <button
          type="button"
          onClick={handleGeoLocation}
          disabled={geoLoading}
          className={`sc-geo-btn${geoLoading ? ' sc-geo-btn--loading' : ''}`}
          aria-label={geoLoading ? 'جارٍ تحديد موقعك…' : 'استخدم موقعي الحالي'}
          title="استخدم موقعي"
        >
          {geoLoading
            ? <Loader2 size={16} className="sc-geo-spinner" aria-hidden="true" />
            : <Navigation size={16} aria-hidden="true" />
          }
          <span className="sc-geo-btn__label">موقعي</span>
        </button>
      </div>


      {/* ── Command Dialog ───────────────────────────────────────────── */}
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        modal
        shouldFilter={false}
        className="sc-dialog"
        overlayClassName="sc-dialog-overlay"
        showCloseButton
      >
        {/* ── Dialog header: input + country chips ──────────────────── */}
        <div className="sc-dialog-header">
          <div className="sc-dialog-intro">
            <div className="sc-dialog-copy">
              <DialogTitle className="sc-dialog-title">
                ابحث عن مدينة لمعرفة الوقت الحالي
              </DialogTitle>
              <DialogDescription className="sc-dialog-subtitle">
                {selectedCountry
                  ? `تظهر النتائج الآن داخل ${selectedCountry.name_ar}. يمكنك تغيير الدولة أو كتابة اسم المدينة مباشرة.`
                  : 'اختر مدينة أو دولة، أو استخدم موقعك الحالي للوصول السريع إلى الوقت المحلي.'}
              </DialogDescription>
            </div>

            <div className="sc-dialog-meta" aria-hidden="true">
              <kbd className="sc-dialog-kbd">Esc</kbd>
            </div>
          </div>

          {/* Single search input row */}
          <div className="sc-dialog-input-shell">
            <Search size={18} className="sc-dialog-search-icon" aria-hidden="true" />

            <CommandInput
              ref={inputRef}
              value={query}
              onValueChange={onQueryChange}
              placeholder={
                selectedCountry
                  ? `ابحث في ${selectedCountry.name_ar}…`
                  : 'ابحث عن مدينة أو دولة…'
              }
              wrapperClassName="sc-dialog-input-control"
              showIcon={false}
              className="sc-dialog-input"
              aria-label="ابحث عن مدينة"
              aria-autocomplete="list"
            />

            {query ? (
              <button
                type="button"
                className="sc-dialog-clear"
                onClick={() => onQueryChange('')}
                aria-label="مسح البحث"
              >
                <X size={13} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {/* Country filter chips — horizontal strip */}
          {visibleCountries.length > 0 && (
            <div className="sc-dialog-filters">
              <span className="sc-dialog-filters__label">
                {selectedCountry ? 'تصفية حسب الدولة' : 'اختيارات سريعة'}
              </span>

              <div
                className="sc-chips-row"
                role="group"
                aria-label="تصفية حسب الدولة"
              >
                {/* "All" chip — visible only when a country is active or showAllCountries is false */}
                {(selectedCountry || showAllCountries) && (
                  <button
                    type="button"
                    className="sc-chip sc-chip--all"
                    onClick={() => {
                      handleSelectCountry(null);
                      setShowAllCountries(false);
                    }}
                    aria-pressed={false}
                    aria-label="عرض جميع الدول"
                  >
                    <Globe size={10} aria-hidden="true" />
                    {showAllCountries ? 'الرئيسية' : 'جميع الدول'}
                  </button>
                )}

                {/* Every visible country as a chip */}
                {visibleCountries.map(c => (
                  <button
                    key={c.slug}
                    type="button"
                    className={`sc-chip${selectedCountry?.slug === c.slug ? ' sc-chip--active' : ''}`}
                    onClick={() => handleSelectCountry(
                      selectedCountry?.slug === c.slug ? null : c
                    )}
                    aria-pressed={selectedCountry?.slug === c.slug}
                    aria-label={`تصفية بدولة ${c.name_ar}`}
                  >
                    <span style={{ marginLeft: '0.4rem' }}><CountryFlag code={c.country_code} /></span>
                    {c.name_ar}
                  </button>
                ))}

                {!showAllCountries && (
                  <button
                    type="button"
                    className="sc-chip sc-chip--more"
                    onClick={() => setShowAllCountries(true)}
                    aria-label="عرض كل الدول المتاحة"
                  >
                    كل الدول
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Results list ────────────────────────────────────────────── */}
        <CommandList
          ref={listRef}
          className="sc-dialog-list"
          aria-label="نتائج البحث"
          aria-busy={showSkeleton}
        >

          {/* GPS — first item when no query is typed */}
          {!query && (
            <CommandGroup>
              <CommandItem
                value="__gps__"
                onSelect={handleGeoLocation}
                className="sc-gps-item"
                aria-label="استخدم موقعي الحالي"
              >
                <span className="sc-gps-item__icon" aria-hidden="true">
                  {geoLoading
                    ? <Loader2 size={14} className="sc-geo-spinner" />
                    : <Navigation size={14} />
                  }
                </span>
                <span className="sc-gps-item__text">
                  استخدم موقعي الحالي
                  <span className="sc-gps-item__sub">تحديد الموقع تلقائياً</span>
                </span>
              </CommandItem>
            </CommandGroup>
          )}

          {/* Loading */}
          {showSkeleton && <SkeletonRows />}

          {/* Empty state with "Search Database" button */}
          {showEmpty && (
            <CommandEmpty>
              <div className="sc-empty" role="status" aria-live="polite">
                <MapPin className="sc-empty__icon" size={32} strokeWidth={1.6} aria-hidden="true" />
                <p className="sc-empty__text">
                  {selectedCountry
                    ? `عذراً، لم نجد نتائج في ${selectedCountry.name_ar}.`
                    : `عذراً، لم نجد نتائج تطابق «${query}»`
                  }
                </p>
                <p className="sc-empty__sub">
                  تأكد من كتابة الاسم بشكل صحيح أو ابحث في قاعدة البيانات الشاملة.
                </p>
                <button
                  type="button"
                  className="sc-search-global-btn"
                  onClick={() => performSearch(query, null, true)}
                >
                  البحث في قاعدة البيانات الشاملة
                </button>
              </div>
            </CommandEmpty>
          )}

          {/* Country Matches */}
          {!showSkeleton && countryMatches.length > 0 && (
            <CommandGroup heading="دول مطابقة" className="sc-group-heading">
              {countryMatches.map(c => (
                <CommandItem
                  key={`match-${c.slug}`}
                  value={c.name_ar}
                  onSelect={() => handleSelectCountry(c)}
                  className="sc-item"
                  aria-label={`تحديد دولة ${c.name_ar}`}
                >
                  <span className="sc-item__icon">
                    <CountryFlag code={c.country_code} />
                  </span>
                  <span className="sc-item__body">
                    <span className="sc-item__name">{highlight(c.name_ar, query)}</span>
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {/* Search results */}
          {!showSkeleton && hasResults && (
            <CommandGroup
              heading={selectedCountry ? selectedCountry.name_ar : 'النتائج'}
              className="sc-group-heading"
            >
              {cityRows}
            </CommandGroup>
          )}


          {/* Idle state: prioritized list of countries */}
          {!query && !showSkeleton && visibleCountries.length > 0 && (
            <CommandGroup heading={showAllCountries ? "جميع الدول" : "الدول والأماكن الأكثر بحثاً"} className="sc-group-heading">
              {visibleCountries.map(c => (
                <CommandItem
                  key={c.slug}
                  value={c.name_ar}
                  onSelect={() => handleSelectCountry(
                    selectedCountry?.slug === c.slug ? null : c
                  )}
                  className="sc-item"
                  aria-label={`بحث في دولة ${c.name_ar}`}
                  aria-selected={selectedCountry?.slug === c.slug}
                >
                  <span className="sc-item__icon">
                    <CountryFlag code={c.country_code} />
                  </span>
                  <span className="sc-item__body">
                    <span className="sc-item__name">{c.name_ar}</span>
                    <span className="sc-item__sub" lang="en" style={{ fontSize: '0.75rem', opacity: 0.6 }}>
                      {mainCountriesSlugs.includes(c.slug) ? 'وصول سريع' : ''}
                    </span>
                  </span>
                  {selectedCountry?.slug === c.slug && (
                    <span className="sc-item__meta">
                      <CheckCircle2 size={13} className="sc-item__check" aria-hidden="true" />
                    </span>
                  )}
                </CommandItem>
              ))}
              {!showAllCountries && (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setShowAllCountries(true)}
                  onKeyDown={(e) => e.key === 'Enter' && setShowAllCountries(true)}
                  className="sc-browse-all-btn"
                  aria-label="عرض جميع دول العالم"
                >
                  <Globe size={15} style={{ marginLeft: '0.4rem', flexShrink: 0 }} />
                  <span>عرض جميع دول العالم ({countries.length})</span>
                </div>
              )}
            </CommandGroup>
          )}
        </CommandList>

        {/* Footer — keyboard hints */}
        <div className="sc-dialog-footer" aria-hidden="true">
          <span className="sc-dialog-footer__hint">
            <kbd className="sc-dialog-footer__kbd">↑↓</kbd> للتنقل
          </span>
          <span className="sc-dialog-footer__hint">
            <kbd className="sc-dialog-footer__kbd">↵</kbd> للاختيار
          </span>
          <span className="sc-dialog-footer__hint">
            <kbd className="sc-dialog-footer__kbd">Esc</kbd> للإغلاق
          </span>
        </div>
      </CommandDialog>

      {/* No-JS fallback */}
      <noscript>
        <form
          method="get"
          action="/search"
          style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}
          aria-label="بحث بدون جافاسكريبت"
        >
          <input type="search" name="q" placeholder="ابحث عن مدينة…" dir="rtl" lang="ar"
            style={{
              flex: 1, padding: '0.75rem 1rem', borderRadius: '0.75rem',
              border: '1px solid var(--border-default)', background: 'var(--bg-surface-1)', color: 'var(--text-primary)',
              fontFamily: 'var(--font-base)', direction: 'rtl', fontSize: '1rem'
            }}
          />
          <button type="submit"
            style={{
              padding: '0.75rem 1.5rem', borderRadius: 'var(--radius-md)', background: 'var(--blue)',
              color: 'var(--text-on-accent)', border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-base)', fontWeight: 600
            }}
          >بحث</button>
        </form>
      </noscript>
    </search>
  );
}
