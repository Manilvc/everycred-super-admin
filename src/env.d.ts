interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface ImportMetaEnv {
  readonly NG_APP_ENCRYPTED_KEY: string;
  readonly NG_APP_RECAPTCHA_SITE_KEY: string;
  readonly NG_APP_TOKEN: string;
}
