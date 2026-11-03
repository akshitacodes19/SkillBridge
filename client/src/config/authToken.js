export function shouldUseAdminToken(url = '') {
  const path = String(url);

  return (
    path.includes('/users/all') ||
    path.includes('/users/stats') ||
    path.includes('/users/admin/') ||
    path.includes('/admin') ||
    /\/users\/[^/]+\/reviews\/export/.test(path) ||
    (path.includes('/users/') && (path.includes('/ban') || path.includes('/unban')))
  );
}

export function selectAuthToken(url, userToken, adminToken) {
  if (shouldUseAdminToken(url) && adminToken) {
    return adminToken;
  }
  return userToken || null;
}
