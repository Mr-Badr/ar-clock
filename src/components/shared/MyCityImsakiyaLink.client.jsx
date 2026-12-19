'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Moon } from 'lucide-react';
import { resolveMyCity } from '@/lib/my-city.client';

/**
 * One-tap link to the visitor's own imsakiya. Server HTML (and the first client render)
 * shows the generic link to /imsakiya in the same box, then the visitor's city replaces it:
 * same size either way, so no layout shift. No "change city" control: opening another
 * city's imsakiya or time page re-saves the city (RememberMyCity).
 */
export default function MyCityImsakiyaLink({ yearLabel = '', fallbackHref = '/imsakiya' }) {
  const [city, setCity] = useState(null);

  useEffect(() => {
    setCity(resolveMyCity());
  }, []);

  const year = yearLabel ? ` ${yearLabel}` : '';
  const href = city ? `/imsakiya/${city.countrySlug}/${city.citySlug}` : fallbackHref;
  const title = city
    ? `إمساكية رمضان${year} في ${city.cityAr}`
    : `إمساكية رمضان${year} لمدينتك`;

  return (
    <div className="my-city-link">
      <span className="my-city-link__icon" aria-hidden="true"><Moon size={18} /></span>
      <span className="my-city-link__body">
        <Link href={href} className="my-city-link__title">{title}</Link>
        <span className="my-city-link__meta">السحور والإفطار يوماً بيوم</span>
      </span>
    </div>
  );
}
