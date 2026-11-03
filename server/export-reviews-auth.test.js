const { test } = require('node:test');
const assert = require('node:assert/strict');
const { shouldAllowReviewExport } = require('./export-reviews-auth');

const userId = '64a1b2c3d4e5f67890123456';
const otherId = '64a1b2c3d4e5f67890123457';

test('allows an admin to export any user report', () => {
  assert.equal(shouldAllowReviewExport({ _id: 'admin', isAdmin: true }, userId), true);
});

test('allows a user to export their own reviews', () => {
  assert.equal(shouldAllowReviewExport({ _id: userId, isAdmin: false }, userId), true);
});

test('rejects a normal user exporting another user report', () => {
  assert.equal(shouldAllowReviewExport({ _id: otherId, isAdmin: false }, userId), false);
  assert.equal(shouldAllowReviewExport({ _id: otherId }, userId), false);
});
