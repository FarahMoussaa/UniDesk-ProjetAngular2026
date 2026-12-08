const fs = require('node:fs');
const path = require('node:path');
const builders = require('./demo-data/builders.cjs');

function buildDemoData(referenceDate) {
  const dates = builders.createDateContext(referenceDate);
  const students = builders.buildStudents(dates);
  const services = builders.buildServices();
  const procedures = builders.buildProcedures();
  const requiredDocuments = builders.buildRequiredDocuments(procedures);
  const documentProgress = builders.buildDocumentProgress();
  const { events, registrations } = builders.buildEventData(students, dates);
  const requests = builders.buildRequests(students, procedures, services, dates);
  const lostFoundItems = builders.buildPublications(students, dates);
  const announcements = builders.buildAnnouncements(dates);
  const notifications = builders.buildNotifications(
    students,
    events,
    registrations,
    requests,
    announcements,
    dates,
  );
  return {
    students,
    services,
    procedures,
    requiredDocuments,
    documentProgress,
    requests,
    events,
    registrations,
    announcements,
    notifications,
    lostFoundItems,
  };
}

function refreshDemoData(referenceDate) {
  const root = path.resolve(__dirname, '..');
  const db = buildDemoData(referenceDate);
  const avatars = path.join(root, 'public/images/avatars');
  fs.mkdirSync(avatars, { recursive: true });
  fs.writeFileSync(
    path.join(avatars, 'amine-belhassen.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#063d60"/><circle cx="110" cy="14" r="38" fill="#9cb93f" opacity=".35"/><text x="64" y="79" font-family="Arial,sans-serif" font-size="46" font-weight="700" text-anchor="middle" fill="white">AB</text></svg>\n',
  );
  const { validateDatabase } = require('./validate-data.cjs');
  validateDatabase(db, { referenceDate, coverage: true });
  const backup = path.join(root, '.local-backups', new Date().toISOString().replaceAll(':', '-'));
  fs.mkdirSync(backup, { recursive: true });
  for (const file of ['db.json', 'db.seed.json']) {
    const target = path.join(root, file);
    if (fs.existsSync(target)) fs.copyFileSync(target, path.join(backup, file));
  }
  for (const file of ['db.json', 'db.seed.json'])
    fs.writeFileSync(path.join(root, file), `${JSON.stringify(db, null, 2)}\n`);
  fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'docs/demo-data-manifest.json'),
    JSON.stringify(
      {
        referenceDate,
        currentStudentId: 's1',
        counts: Object.fromEntries(Object.entries(db).map(([name, rows]) => [name, rows.length])),
      },
      null,
      2,
    ) + '\n',
  );
  console.log(`Demo data refreshed for ${referenceDate}. Backup: ${backup}`);
  for (const [collection, records] of Object.entries(db))
    console.log(`${collection}: ${records.length}`);
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== '--date'))
    throw new Error('Usage: node scripts/seed-data.cjs [--date YYYY-MM-DD]');
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  refreshDemoData(args[1] ?? today);
}
module.exports = { buildDemoData };
