export function isValidReviewCsv(contentType, text) {
  const type = (contentType || '').toLowerCase();
  const firstLine = (text || '').split(/\r?\n/)[0] || '';
  const looksLikeCsv = firstLine.includes('Reviewer Name');

  if (type.includes('application/json') || type.includes('text/html')) {
    return false;
  }
  if (type.includes('text/csv') || type.includes('application/csv')) {
    return looksLikeCsv || firstLine.startsWith('"Reviewer Name"');
  }
  return looksLikeCsv;
}

export function messageFromExportBody(text) {
  try {
    const parsed = JSON.parse(text);
    if (parsed && typeof parsed === 'object' && parsed.message) {
      return parsed.message;
    }
  } catch {
    return null;
  }
  return null;
}
