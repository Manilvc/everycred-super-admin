export const environment = {
  production: false,
  type: 'staging',
  encryptedKey: import.meta.env['NG_APP_ENCRYPTED_KEY'],
  token: (import.meta.env['NG_APP_TOKEN'] as string) ?? '',
  recaptchaSiteKey: import.meta.env['NG_APP_RECAPTCHA_SITE_KEY'],
  apiUrl: 'https://staging-api.everycred.com/v1',
  adminApiUrl: 'https://staging-api.everycred.com/v1/super-admin',
  logo: 'assets/icons/EveryCRED Logo.svg',
  title: 'EveryCred Super Admin (Staging)',
  email: 'superadmin@everycred.com'
};
