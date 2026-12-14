// @ts-nocheck
import * as FF from 'fp-ts/function';
import Cookies from 'js-cookie';
import { find } from 'lodash';
import moment from 'moment';
import React from 'react';
import intl from 'react-intl-universal';
import rtlDetect from 'rtl-detect';
import { setLocale } from 'yup';
import { useWatchImmediate } from '../hooks';
import { AppIntlProvider } from './AppIntlProvider';
import { withDashboardActions } from '@/containers/Dashboard/withDashboardActions';
import { useSplashLoading } from '@/hooks/state';

export const SUPPORTED_LOCALES = [
  { name: 'Português', value: 'pt' },
  { name: 'Español', value: 'es' },
  { name: 'English', value: 'en' },
  { name: 'العربية', value: 'ar' },
];

const DEFAULT_LOCALE = import.meta.env.VITE_DEFAULT_LOCALE || 'pt';

/**
 * Safely reads the persisted locale value from browser localStorage.
 */
function getStoredLocale() {
  try {
    return window.localStorage.getItem('lang');
  } catch {
    return null;
  }
}

/**
 * Retrieve the current locale from URL, cookie, or localStorage, defaulting to VITE_DEFAULT_LOCALE or 'pt'.
 */
function getCurrentLocal() {
  const urlLocale = new URLSearchParams(window.location.search).get('lang');
  const cookieLocale = Cookies.get('locale');
  const storageLocale = getStoredLocale();

  let currentLocale =
    urlLocale || cookieLocale || storageLocale
      ? intl.determineLocale({
          urlLocaleKey: 'lang',
          cookieLocaleKey: 'locale',
          localStorageLocaleKey: 'lang',
        })
      : DEFAULT_LOCALE;

  if (!find(SUPPORTED_LOCALES, { value: currentLocale })) {
    currentLocale = find(SUPPORTED_LOCALES, { value: DEFAULT_LOCALE })
      ? DEFAULT_LOCALE
      : 'pt';
  }
  return currentLocale;
}

/**
 * Loads the localization data of the given locale.
 */
async function loadLocales(currentLocale) {
  return await import(`../lang/${currentLocale}/index.json`).then(
    (module) => module.default,
  );
}

/**
 * Loads the localization data of yup validation library.
 */
async function loadYupLocales(currentLocale) {
  return await import(`../lang/${currentLocale}/locale.tsx`).then(
    (module) => module.locale,
  );
}

/**
 * Dynamically loads the moment.js ES module locale bundle for the given locale.
 */
async function loadMomentLocale(currentLocale) {
  // Use the ES module locales under moment/dist/locale so Vite loads them into the app's Moment instance.
  if (currentLocale === 'ar') {
    await import('moment/dist/locale/ar-ly');
  } else if (currentLocale === 'pt') {
    await import('moment/dist/locale/pt');
  } else if (currentLocale === 'es') {
    await import('moment/dist/locale/es');
  }
}

/**
 * Updates the html document language and direction attributes for the active locale.
 */
function useDocumentDirectionModifier(locale, isRTL) {
  React.useEffect(() => {
    const htmlDocument = document.querySelector('html');
    if (htmlDocument) {
      htmlDocument.setAttribute('lang', locale);
      htmlDocument.setAttribute('dir', isRTL ? 'rtl' : 'ltr');
    }
  }, [isRTL, locale]);
}

/**
 * Maps an application locale code to its corresponding Moment.js locale identifier.
 */
function transformMomentLocale(currentLocale) {
  return currentLocale === 'ar' ? 'ar-ly' : currentLocale;
}

/**
 * Loads application locales of the given current locale.
 * @param {string} currentLocale
 * @returns {{ isLoading: boolean }}
 */
function useAppLoadLocales(currentLocale) {
  const [startLoading, stopLoading] = useSplashLoading();
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    // Lodas the locales data file.
    loadLocales(currentLocale)
      .then((results) => {
        return intl.init({
          currentLocale,
          locales: {
            [currentLocale]: results,
          },
        });
      })
      .then(() => loadMomentLocale(currentLocale))
      .then(() => {
        moment.locale(transformMomentLocale(currentLocale));
        setIsLoading(false);
      });
  }, [currentLocale, stopLoading]);

  // Watches the value to start/stop splash screen.
  useWatchImmediate(
    (value) => (value ? startLoading() : stopLoading()),
    isLoading,
  );
  return { isLoading };
}

/**
 * Loads application yup locales based on the given current locale.
 * @param {string} currentLocale
 * @returns {{ isLoading: boolean }}
 */
function useAppYupLoadLocales(currentLocale) {
  const [startLoading, stopLoading] = useSplashLoading();
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    loadYupLocales(currentLocale)
      .then((results) => {
        setLocale(results);
        setIsLoading(false);
      })
      .then(() => {});
  }, [currentLocale, stopLoading]);

  // Watches the valiue to start/stop splash screen.
  useWatchImmediate(
    (value) => (value ? startLoading() : stopLoading()),
    isLoading,
  );
  return { isLoading };
}

/**
 * Application Intl loader.
 */
function AppIntlLoader({ children }) {
  // Retrieve the current locale.
  const currentLocale = getCurrentLocal();

  // Detarmines the document direction based on the given locale.
  const isRTL = rtlDetect.isRtlLang(currentLocale);

  // Modifies the html document direction
  useDocumentDirectionModifier(currentLocale, isRTL);

  // Loads yup localization of the given locale.
  const { isLoading: isAppYupLocalesLoading } =
    useAppYupLoadLocales(currentLocale);

  // Loads application locales of the given locale.
  const { isLoading: isAppLocalesLoading } = useAppLoadLocales(currentLocale);

  // Detarmines whether the app locales loading.
  const isLoading = isAppYupLocalesLoading || isAppLocalesLoading;

  return (
    <AppIntlProvider currentLocale={currentLocale} isRTL={isRTL}>
      {isLoading ? null : children}
    </AppIntlProvider>
  );
}

export default FF.pipe(AppIntlLoader, withDashboardActions);
