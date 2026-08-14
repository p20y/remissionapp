function errorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code: unknown }).code;
    return typeof code === 'string' ? code : '';
  }
  return '';
}

export function authErrorMessage(error: unknown): string {
  const code = errorCode(error);
  if (code === 'auth/network-request-failed') {
    return __DEV__
      ? "Can't reach Firebase. Start the emulators (`npm run emulators`) and try again."
      : "Can't reach the server. Check your connection and try again.";
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Wait a moment and try again.';
  }
  return 'Something went wrong. Try again.';
}
