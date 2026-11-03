const { test } = require('node:test');
const assert = require('node:assert/strict');
const { formatReviewDate } = require('./reviewDate');

test('preserves valid review dates as ISO strings', () => {
  assert.equal(
    formatReviewDate('2024-06-15T12:30:00.000Z'),
    '2024-06-15T12:30:00.000Z'
  );
  assert.equal(
    formatReviewDate(new Date('2024-06-15T12:30:00.000Z')),
    '2024-06-15T12:30:00.000Z'
  );
});

test('returns an empty field for missing or invalid review dates', () => {
  for (const value of [null, undefined, '', 'not-a-date', new Date(NaN), Symbol('invalid')]) {
    assert.equal(formatReviewDate(value), '');
  }
});
