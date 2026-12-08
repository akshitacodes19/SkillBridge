import { selectAuthToken } from './authToken';

describe('shared auth token selection', () => {
  test('uses the same JWT for regular and admin API requests', () => {
    expect(selectAuthToken('shared-jwt')).toBe('shared-jwt');
  });

  test('does not attach a token when unauthenticated', () => {
    expect(selectAuthToken(null)).toBeNull();
  });
});
