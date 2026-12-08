const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildDemoData } = require('./seed-data.cjs');
const { validateDatabase } = require('./validate-data.cjs');

for (const referenceDate of ['2026-12-06', '2026-12-31', '2027-01-01', '2028-03-01']) {
  test(`relationships and visual scenarios remain valid on ${referenceDate}`, () => {
    const db = buildDemoData(referenceDate);
    validateDatabase(db, { referenceDate, coverage: true });
    assert.deepEqual(buildDemoData(referenceDate), db, 'Generation must be deterministic.');
  });
}
test('rejects an invalid reference date before generating records', () => {
  assert.throws(() => buildDemoData('2026-02-31'), /valid YYYY-MM-DD/);
});
test('detects event counters that disagree with actual registrations', () => {
  const db = buildDemoData('2026-12-06');
  db.events[0].registeredCount++;
  assert.throws(() => validateDatabase(db), /registeredCount does not match/);
});
test('detects duplicate registrations instead of hiding overbooking in a counter', () => {
  const db = buildDemoData('2026-12-06');
  db.registrations.push({ ...db.registrations[0], id: 999 });
  assert.throws(() => validateDatabase(db), /Duplicate registration/);
});
test('detects broken ownership and request notification links', () => {
  const db = buildDemoData('2026-12-06');
  db.notifications.find((notification) => notification.type === 'request').studentId = 's2';
  assert.throws(() => validateDatabase(db), /another student request/);
});
test('detects request status and history disagreements', () => {
  const db = buildDemoData('2026-12-06');
  db.requests[0].history.at(-1).status = 'Approved';
  assert.throws(() => validateDatabase(db), /Expected values to be strictly equal/);
});
test('detects checklist documents belonging to the wrong procedure', () => {
  const db = buildDemoData('2026-12-06');
  db.documentProgress[0].checkedDocumentIds = [4];
  assert.throws(() => validateDatabase(db), /different procedure/);
});
test('detects references to students that do not exist', () => {
  const db = buildDemoData('2026-12-06');
  db.lostFoundItems[0].studentId = 'missing-student';
  assert.throws(() => validateDatabase(db), /dangling reference/);
});
