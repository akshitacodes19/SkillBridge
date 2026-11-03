import { isValidReviewCsv, messageFromExportBody } from './reviewExport';

const HEADER_ROW =
  '"Reviewer Name","Reviewer Email","Rating","Comment","Date","Helpful Votes","Not Helpful Votes","Verified","Response","Response Date"';

describe('review CSV export validation', () => {
  test('accepts a headers-only CSV for users with no reviews', () => {
    expect(isValidReviewCsv('text/csv', HEADER_ROW)).toBe(true);
    expect(messageFromExportBody(HEADER_ROW)).toBeNull();
  });

  test('accepts a CSV that includes review rows', () => {
    const csv = `${HEADER_ROW}\n"Alex","alex@example.com","5","Great swap","2026-01-01T00:00:00.000Z","0","0","No","",""`;
    expect(isValidReviewCsv('text/csv; charset=utf-8', csv)).toBe(true);
  });

  test('rejects JSON error bodies so they are not downloaded as CSV', () => {
    const body = JSON.stringify({ message: 'Not authorized to export these reviews' });
    expect(isValidReviewCsv('application/json', body)).toBe(false);
    expect(messageFromExportBody(body)).toBe('Not authorized to export these reviews');
  });

  test('rejects HTML and malformed responses', () => {
    expect(isValidReviewCsv('text/html', '<html>Unauthorized</html>')).toBe(false);
    expect(isValidReviewCsv('text/csv', 'not-a-review-export')).toBe(false);
    expect(isValidReviewCsv('application/octet-stream', '{bad')).toBe(false);
  });

  test('surfaces a server error message from a JSON blob body', () => {
    expect(messageFromExportBody(JSON.stringify({ message: 'Server error' }))).toBe('Server error');
    expect(messageFromExportBody('not-json')).toBeNull();
  });
});
