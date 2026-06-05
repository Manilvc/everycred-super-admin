export const environment = {
  production: false,
  type: 'viitorcloud',
  encryptedKey: import.meta.env['NG_APP_ENCRYPTED_KEY'],
  token: (import.meta.env['NG_APP_TOKEN'] as string) ?? '',
  recaptchaSiteKey: import.meta.env['NG_APP_RECAPTCHA_SITE_KEY'],
  apiUrl: 'https://vc-api.everycred.com/v1',
  adminApiUrl: 'https://vc-api.everycred.com/v1/super-admin',
  logo: 'assets/icons/EveryCRED Logo.svg',
  title: 'EveryCred Super Admin',
  email: 'superadmin@everycred.com'
};
