import { SUPPORTED_LOCALES } from '@/components/AppIntlLoader';

/**
 * Returns the supported organization languages for selection in setup and preferences.
 */
export const getLanguages = (): Array<{ name: string; value: string }> =>
  SUPPORTED_LOCALES;
