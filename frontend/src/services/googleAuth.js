const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

export function getGoogleAuthStatus() {
  return {
    available: false,
    clientIdConfigured: Boolean(clientId),
    message: clientId
      ? 'Google sign-in still requires backend OAuth credentials, a redirect URI, and a callback that establishes the Proof session.'
      : 'Google sign-in is not configured. The backend needs Google OAuth client credentials, a redirect URI, and a callback that establishes the Proof session.',
  };
}
