import intl from 'react-intl-universal';
import { App } from '@/constants/app';

/**
 * Returns the white-label footer links configured via environment variables.
 */
export const getFooterLinks = (): Array<{ title: string; link: string }> => {
  const links: Array<{ title: string; link: string }> = [];

  if (import.meta.env.VITE_DOCS_URL) {
    links.push({
      title: intl.get('docs'),
      link: import.meta.env.VITE_DOCS_URL,
    });
  }

  if (import.meta.env.VITE_SUPPORT_URL) {
    links.push({
      title: intl.get('support'),
      link: import.meta.env.VITE_SUPPORT_URL,
    });
  }

  links.push({
    title: App.app_name,
    link: import.meta.env.VITE_APP_URL || '/',
  });

  return links;
};
