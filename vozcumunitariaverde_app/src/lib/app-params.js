// Simplified app params for local development.
export const appParams = {
  appId: import.meta.env.VITE_APP_ID || 'dev-app',
  token: typeof window !== 'undefined' ? (localStorage.getItem('dev_access_token') || null) : null,
  fromUrl: typeof window !== 'undefined' ? window.location.href : '',
  functionsVersion: import.meta.env.VITE_FUNCTIONS_VERSION || 'dev',
  appBaseUrl: import.meta.env.VITE_APP_BASE_URL || ''
};
