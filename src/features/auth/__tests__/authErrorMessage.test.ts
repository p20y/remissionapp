import { authErrorMessage } from '../authErrorMessage';

describe('authErrorMessage', () => {
  it('maps a network failure to a retryable message', () => {
    expect(authErrorMessage({ code: 'auth/network-request-failed' })).toMatch(/try again/i);
  });

  it('maps rate limiting', () => {
    expect(authErrorMessage({ code: 'auth/too-many-requests' })).toMatch(/too many/i);
  });

  it('falls back for unknown errors', () => {
    expect(authErrorMessage(new Error('boom'))).toBe('Something went wrong. Try again.');
  });
});
