export const environment = {
  production: false,
  type: 'development',
  encryptedKey: import.meta.env['NG_APP_ENCRYPTED_KEY'],
  token: (import.meta.env['NG_APP_TOKEN'] as string) ?? '',
  recaptchaSiteKey: import.meta.env['NG_APP_RECAPTCHA_SITE_KEY'],
  apiUrl: 'https://api-evrc.viitorcloud.in/v1',
  adminApiUrl: 'https://api-evrc.viitorcloud.in/v1',
  logo: 'assets/icons/EveryCRED Logo.svg',
  title: 'EveryCred Super Admin',
  email: 'superadmin@everycred.com'
};
