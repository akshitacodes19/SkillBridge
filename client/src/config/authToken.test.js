import { selectAuthToken, shouldUseAdminToken } from './authToken';

const EXPORT_URL = '/users/64a1b2c3d4e5f67890123456/reviews/export';

describe('admin export token selection', () => {
  test('treats review export URLs as admin-token routes', () => {
    expect(shouldUseAdminToken(EXPORT_URL)).toBe(true);
    expect(shouldUseAdminToken('/users/all')).toBe(true);
    expect(shouldUseAdminToken('/users/browse')).toBe(false);
    expect(shouldUseAdminToken('/users/64a1b2c3d4e5f67890123456')).toBe(false);
  });

  test('uses the admin JWT for export even when a normal user is also logged in', () => {
    expect(selectAuthToken(EXPORT_URL, 'user-jwt', 'admin-jwt')).toBe('admin-jwt');
  });

  test('uses the admin JWT for export when only an admin session exists', () => {
    expect(selectAuthToken(EXPORT_URL, null, 'admin-jwt')).toBe('admin-jwt');
  });

  test('falls back to the user JWT for export if no admin session exists', () => {
    expect(selectAuthToken(EXPORT_URL, 'user-jwt', null)).toBe('user-jwt');
  });

  test('keeps the user JWT for non-admin requests when both sessions exist', () => {
    expect(selectAuthToken('/users/profile', 'user-jwt', 'admin-jwt')).toBe('user-jwt');
  });

  test('does not attach an admin JWT to ordinary user requests', () => {
    expect(selectAuthToken('/users/browse', null, 'admin-jwt')).toBeNull();
  });
});
