'use client';

import { useEffect } from 'react';
import { saveMyCity } from '@/lib/my-city.client';

/** Saves the city of the page being viewed as the visitor's city ("مدينتي"). Renders nothing. */
export default function RememberMyCity({ countrySlug, citySlug, cityAr }) {
  useEffect(() => {
    saveMyCity({ countrySlug, citySlug, cityAr });
  }, [countrySlug, citySlug, cityAr]);
  return null;
}
