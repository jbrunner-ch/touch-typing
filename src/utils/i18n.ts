import React, { createContext, useContext } from 'react';
import type { FingerId, Language, LanguagePreference } from '../types';

const GEO_CACHE_KEY = 'keycraft_geo_country_v1';
const GERMAN_SPEAKING_COUNTRIES = new Set(['CH', 'DE', 'AT', 'LI']);

export function getBrowserFallbackLanguage(): Language {
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en';
  }
  return 'en';
}

export function getCachedGeoCountry(): string | null {
  try {
    const val = localStorage.getItem(GEO_CACHE_KEY);
    return val && /^[A-Z]{2}$/.test(val) ? val : null;
  } catch {
    return null;
  }
}

export function countryToLanguage(countryCode: string | null): Language {
  if (!countryCode) return getBrowserFallbackLanguage();
  return GERMAN_SPEAKING_COUNTRIES.has(countryCode.toUpperCase()) ? 'de' : 'en';
}

/**
 * Privacy-friendly, one-time IP-based country lookup to auto-select EN or DE.
 * Never stores the user's IP address — only caches the 2-letter country code locally.
 */
export async function detectCountryByIP(): Promise<string | null> {
  const cached = getCachedGeoCountry();
  if (cached) return cached;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 2500);

  try {
    const res = await fetch('https://get.geojs.io/v1/ip/country.json', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = (await res.json()) as { country?: unknown };
      if (typeof data.country === 'string' && /^[A-Z]{2}$/.test(data.country.toUpperCase())) {
        const code = data.country.toUpperCase();
        try {
          localStorage.setItem(GEO_CACHE_KEY, code);
        } catch {
          // ignore storage quota errors
        }
        return code;
      }
    }
  } catch {
    // Graceful fallback if offline or blocked by privacy extension
  } finally {
    window.clearTimeout(timeout);
  }

  return null;
}

export const FINGER_NAMES: Record<Language, Record<FingerId, string>> = {
  en: {
    L_PINKY: 'Left Pinky',
    L_RING: 'Left Ring',
    L_MIDDLE: 'Left Middle',
    L_INDEX: 'Left Index',
    THUMB: 'Either Thumb',
    R_INDEX: 'Right Index',
    R_MIDDLE: 'Right Middle',
    R_RING: 'Right Ring',
    R_PINKY: 'Right Pinky',
  },
  de: {
    L_PINKY: 'Linker Kleinfinger',
    L_RING: 'Linker Ringfinger',
    L_MIDDLE: 'Linker Mittelfinger',
    L_INDEX: 'Linker Zeigefinger',
    THUMB: 'Daumen',
    R_INDEX: 'Rechter Zeigefinger',
    R_MIDDLE: 'Rechter Mittelfinger',
    R_RING: 'Rechter Ringfinger',
    R_PINKY: 'Rechter Kleinfinger',
  },
};

export interface I18nContextValue {
  lang: Language;
  preference: LanguagePreference;
  detectedCountry: string | null;
  setLanguagePreference: (pref: LanguagePreference) => void;
}

export const LanguageContext = createContext<I18nContextValue>({
  lang: 'en',
  preference: 'auto',
  detectedCountry: null,
  setLanguagePreference: () => {},
});

export const LanguageProvider: React.FC<{
  value: I18nContextValue;
  children: React.ReactNode;
}> = ({ value, children }) =>
  React.createElement(LanguageContext.Provider, { value }, children);

export function useI18n(): I18nContextValue {
  return useContext(LanguageContext);
}

/**
 * Helper to pick English or German string cleanly inline.
 */
export function pickText(lang: Language, en: string, de: string): string {
  return lang === 'de' ? de : en;
}
