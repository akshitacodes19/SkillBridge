function formatReviewDate(value) {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  try {
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toISOString();
  } catch {
    return '';
  }
}

module.exports = { formatReviewDate };
