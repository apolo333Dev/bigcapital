export const App = {
  app_name: import.meta.env.VITE_APP_NAME || 'AURUM OS Financial',
  company_name: import.meta.env.VITE_COMPANY_NAME || 'Oficina do Ouro',
  default_locale: import.meta.env.VITE_DEFAULT_LOCALE || 'pt',
  app_version: '0.0.1 (build 12344)',
} as const;
