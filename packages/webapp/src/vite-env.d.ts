/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
  readonly VITE_COMPANY_NAME?: string;
  readonly VITE_DEFAULT_LOCALE?: string;
  readonly VITE_APP_URL?: string;
  readonly VITE_DOCS_URL?: string;
  readonly VITE_SUPPORT_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
