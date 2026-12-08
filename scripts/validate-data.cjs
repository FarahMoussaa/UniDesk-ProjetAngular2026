const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const COLLECTIONS = [
  'students',
  'services',
  'procedures',
  'requiredDocuments',
  'documentProgress',
  'requests',
  'events',
  'registrations',
  'announcements',
  'notifications',
  'lostFoundItems',
];
const STATUSES = ['Submitted', 'In review', 'Approved', 'Rejected', 'Completed'];
const CATEGORIES = ['electronics', 'documents', 'accessories', 'clothing', 'books', 'other'];
const isDate = (value) => typeof value === 'string' && Number.isFinite(Date.parse(value));
function validateDatabase(db, { referenceDate, coverage = false } = {}) {
  assert.deepEqual(
    Object.keys(db).sort(),
    [...COLLECTIONS].sort(),
    'Only canonical collections are allowed.',
  );
  for (const name of COLLECTIONS) {
    assert(Array.isArray(db[name]), `${name}: expected an array.`);
    assert.equal(
      new Set(db[name].map((row) => String(row.id))).size,
      db[name].length,
      `${name}: duplicate IDs.`,
    );
    assert(
      db[name].every((row) => row.id !== undefined && row.id !== ''),
      `${name}: missing ID.`,
    );
  }
  const find = (collection, id) => {
    const row = db[collection].find((entry) => entry.id === id);
    assert(row, `${collection}: dangling reference ${id}.`);
    return row;
  };
  const text = (value, label) =>
    assert(typeof value === 'string' && value.trim(), `${label}: missing text.`);
  const localAsset = (url) => {
    if (!url?.startsWith('/')) return;
    const file = path.resolve(ROOT, 'public', url.slice(1));
    assert(file.startsWith(path.join(ROOT, 'public') + path.sep), `Unsafe asset path: ${url}`);
    assert(fs.existsSync(file), `Missing local asset: ${url}`);
  };
  const latest = referenceDate ? Date.parse(`${referenceDate}T23:59:59.999Z`) : Date.now();
  for (const student of db.students) {
    text(student.firstName, 'Student first name');
    text(student.lastName, 'Student last name');
    assert(/^[^\s@]+@etu\.univ\.tn$/.test(student.email), 'Invalid university email.');
    assert(
      ['L1', 'L2', 'L3', 'M1', 'M2', 'PhD'].includes(student.studyLevel),
      'Invalid study level.',
    );
    localAsset(student.avatarUrl);
  }
  assert.equal(
    new Set(db.students.map((student) => student.email)).size,
    db.students.length,
    'Duplicate student emails.',
  );
  assert.equal(
    new Set(db.students.map((student) => student.studentId)).size,
    db.students.length,
    'Duplicate student numbers.',
  );
  for (const service of db.services) {
    assert(
      ['Registrar', 'Library', 'Scholarships', 'Internships', 'Student Life'].includes(
        service.category,
      ),
    );
    text(service.name, 'Service name');
    for (const schedule of service.openingHours) {
      assert(
        /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)( - (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday))?$/.test(
          schedule.day,
        ),
        'Invalid opening day.',
      );
      assert(
        /^([01]\d|2[0-3]):[0-5]\d - ([01]\d|2[0-3]):[0-5]\d$/.test(schedule.hours),
        'Invalid opening hours.',
      );
      assert(
        schedule.hours.slice(0, 5) < schedule.hours.slice(-5),
        'Opening hours must be chronological.',
      );
    }
  }
  for (const procedure of db.procedures) {
    find('services', procedure.serviceId);
    assert(Number.isInteger(procedure.estimatedDays) && procedure.estimatedDays >= 0);
  }
  for (const document of db.requiredDocuments) {
    find('procedures', document.procedureId);
    assert.equal(typeof document.required, 'boolean');
    if (document.template) {
      assert(document.template.fileName.endsWith('.txt'), 'Expected a downloadable text template.');
      text(document.template.content, 'Document template');
    }
  }
  for (const progress of db.documentProgress) {
    find('students', progress.studentId);
    find('procedures', progress.procedureId);
    assert.equal(
      progress.id,
      `${progress.studentId}-${progress.procedureId}`,
      'Invalid checklist upsert ID.',
    );
    assert.equal(new Set(progress.checkedDocumentIds).size, progress.checkedDocumentIds.length);
    for (const id of progress.checkedDocumentIds)
      assert.equal(
        find('requiredDocuments', id).procedureId,
        progress.procedureId,
        'Document belongs to a different procedure.',
      );
  }
  for (const request of db.requests) {
    const student = find('students', request.studentId);
    const procedure = find('procedures', request.procedureId);
    assert.equal(request.procedureTitle, procedure.title);
    assert.equal(request.serviceName, find('services', procedure.serviceId).name);
    assert.equal(
      request.contactEmail,
      student.email,
      'Request contact does not match the student.',
    );
    assert(STATUSES.includes(request.status), 'Invalid request status.');
    assert(
      ['Pick up at the office', 'Email (PDF)', 'Postal mail'].includes(request.deliveryMethod),
    );
    if (request.deliveryMethod === 'Postal mail')
      text(request.deliveryAddress, 'Postal delivery address');
    if (request.status === 'Rejected') text(request.rejectionReason, 'Rejection reason');
    else assert(!request.rejectionReason, 'An accepted request has a rejection reason.');
    assert(isDate(request.createdAt) && isDate(request.updatedAt));
    assert(
      Date.parse(request.createdAt) <= Date.parse(request.updatedAt) &&
        Date.parse(request.updatedAt) <= latest,
      'Request dates are inconsistent.',
    );
    assert.equal(request.history[0]?.status, 'Submitted');
    assert.equal(request.history[0]?.date, request.createdAt);
    assert.equal(request.history.at(-1)?.status, request.status);
    assert.equal(request.history.at(-1)?.date, request.updatedAt);
    const expected =
      request.status === 'Rejected'
        ? ['Submitted', 'In review', 'Rejected']
        : STATUSES.filter((status) => status !== 'Rejected').slice(
            0,
            STATUSES.filter((status) => status !== 'Rejected').indexOf(request.status) + 1,
          );
    assert.deepEqual(
      request.history.map((entry) => entry.status),
      expected,
      'Invalid request history transitions.',
    );
    request.history.forEach((entry, index) => {
      assert(isDate(entry.date));
      text(entry.note, 'History note');
      if (index) assert(Date.parse(entry.date) >= Date.parse(request.history[index - 1].date));
    });
    for (const comment of request.comments)
      assert(
        isDate(comment.date) &&
          Date.parse(comment.date) >= Date.parse(request.createdAt) &&
          Date.parse(comment.date) <= Date.parse(request.updatedAt),
      );
  }
  assert.equal(
    new Set(db.requests.map((request) => request.reference)).size,
    db.requests.length,
    'Duplicate request references.',
  );
  const pairs = new Set();
  for (const registration of db.registrations) {
    const student = find('students', registration.userId);
    const event = find('events', registration.eventId);
    const pair = `${registration.userId}:${registration.eventId}`;
    assert(!pairs.has(pair), 'Duplicate registration for the same student and event.');
    pairs.add(pair);
    assert.equal(registration.fullName, `${student.firstName} ${student.lastName}`);
    assert.equal(registration.email, student.email);
    assert.equal(registration.studentNumber, student.studentId);
    assert.equal(registration.level, student.studyLevel);
    assert(/^[2-9]\d{7}$/.test(registration.phone));
    assert(
      isDate(registration.createdAt) &&
        Date.parse(registration.createdAt) <= Math.min(latest, Date.parse(event.startDate)),
      'Registration is dated after the event starts.',
    );
  }
  for (const event of db.events) {
    assert(
      ['Technology', 'Sport', 'Culture', 'Conference', 'Workshop', 'Club', 'Charity'].includes(
        event.category,
      ),
    );
    assert(
      isDate(event.startDate) &&
        isDate(event.endDate) &&
        Date.parse(event.startDate) < Date.parse(event.endDate),
    );
    assert(Number.isInteger(event.capacity) && event.capacity > 0);
    assert.equal(typeof event.isFavorite, 'boolean');
    const count = db.registrations.filter(
      (registration) => registration.eventId === event.id,
    ).length;
    assert.equal(
      event.registeredCount,
      count,
      `Event ${event.id}: registeredCount does not match registrations.`,
    );
    assert(count <= event.capacity, 'Event is overbooked.');
  }
  for (const item of db.lostFoundItems) {
    find('students', item.studentId);
    assert(
      ['lost', 'found'].includes(item.type) &&
        ['active', 'recovered', 'closed'].includes(item.status) &&
        CATEGORIES.includes(item.category),
    );
    text(item.title, 'Publication title');
    assert(isDate(item.date) && isDate(item.createdAt) && isDate(item.updatedAt));
    assert(
      Date.parse(item.date) <= Date.parse(item.createdAt) &&
        Date.parse(item.createdAt) <= Date.parse(item.updatedAt) &&
        Date.parse(item.updatedAt) <= latest,
      'Publication dates are inconsistent.',
    );
    assert(!Object.hasOwn(item, 'imageUrl') || typeof item.imageUrl === 'string');
    assert(!Object.hasOwn(item, 'contactInfo') || typeof item.contactInfo === 'string');
    localAsset(item.imageUrl);
  }
  for (const announcement of db.announcements) {
    assert(['high', 'medium', 'low'].includes(announcement.priority));
    assert.equal(typeof announcement.isPinned, 'boolean');
    assert.equal(typeof announcement.isRead, 'boolean');
    assert(isDate(announcement.publishedAt) && Date.parse(announcement.publishedAt) <= latest);
  }
  for (const notification of db.notifications) {
    find('students', notification.studentId);
    assert(['event', 'request', 'announcement'].includes(notification.type));
    assert.equal(typeof notification.isRead, 'boolean');
    assert(isDate(notification.createdAt) && Date.parse(notification.createdAt) <= latest);
    if (notification.link === null) continue;
    const match = /^\/(requests|campus-life\/events|services)\/(\d+)$/.exec(notification.link);
    if (match) {
      const collection = match[1] === 'campus-life/events' ? 'events' : match[1];
      const target = find(collection, Number(match[2]));
      if (collection === 'requests')
        assert.equal(
          target.studentId,
          notification.studentId,
          'Notification links to another student request.',
        );
    } else assert.equal(notification.link, '/announcements', 'Unknown notification route.');
  }
  if (coverage) validateCoverage(db, referenceDate);
  return Object.fromEntries(COLLECTIONS.map((name) => [name, db[name].length]));
}

function validateCoverage(db, referenceDate) {
  assert(referenceDate, 'A reference date is required to validate demo scenarios.');
  const now = Date.parse(`${referenceDate}T12:00:00.000Z`);
  const ownRequests = db.requests.filter((request) => request.studentId === 's1');
  assert(ownRequests.length > 12, 'Seed must demonstrate at least three requests pages.');
  for (const status of STATUSES)
    assert(
      ownRequests.some((request) => request.status === status),
      `Missing request state: ${status}`,
    );
  for (const delivery of ['Pick up at the office', 'Email (PDF)', 'Postal mail'])
    assert(ownRequests.some((request) => request.deliveryMethod === delivery));
  const registered = (id) =>
    db.registrations.some(
      (registration) => registration.userId === 's1' && registration.eventId === id,
    );
  const future = db.events.filter((event) => Date.parse(event.startDate) > now);
  assert(
    future.some((event) => registered(event.id)),
    'Missing upcoming registration.',
  );
  assert(
    future.some((event) => !registered(event.id) && event.registeredCount < event.capacity),
    'Missing event open for registration.',
  );
  assert(
    future.some((event) => !registered(event.id) && event.registeredCount === event.capacity),
    'Missing full event.',
  );
  assert(
    future.some((event) => event.capacity - event.registeredCount === 1),
    'Missing last-seat scenario.',
  );
  assert(
    future.some((event) => event.registeredCount === 0),
    'Missing event without registrations.',
  );
  assert(
    db.events.some(
      (event) => Date.parse(event.startDate) <= now && Date.parse(event.endDate) > now,
    ),
    'Missing ongoing event.',
  );
  assert(
    db.events.some((event) => Date.parse(event.endDate) < now && registered(event.id)),
    'Missing past registration.',
  );
  for (const category of [
    'Technology',
    'Sport',
    'Culture',
    'Conference',
    'Workshop',
    'Club',
    'Charity',
  ])
    assert(db.events.some((event) => event.category === category));
  for (const type of ['lost', 'found'])
    for (const status of ['active', 'recovered', 'closed'])
      assert(
        db.lostFoundItems.some(
          (item) => item.studentId === 's1' && item.type === type && item.status === status,
        ),
        `Missing own publication: ${type}/${status}`,
      );
  for (const category of CATEGORIES)
    assert(db.lostFoundItems.some((item) => item.category === category));
  assert(
    db.lostFoundItems.some((item) => !item.imageUrl) &&
      db.lostFoundItems.some((item) => item.imageUrl),
  );
  assert(db.lostFoundItems.some((item) => !item.contactInfo));
  assert(db.announcements.length > 10, 'Seed must demonstrate at least three announcements pages.');
  for (const priority of ['high', 'medium', 'low'])
    for (const isRead of [true, false])
      assert(
        db.announcements.some(
          (announcement) => announcement.priority === priority && announcement.isRead === isRead,
        ),
      );
  for (const isPinned of [true, false])
    for (const isRead of [true, false])
      assert(
        db.announcements.some(
          (announcement) => announcement.isPinned === isPinned && announcement.isRead === isRead,
        ),
      );
  for (const type of ['event', 'request', 'announcement'])
    for (const isRead of [true, false])
      assert(
        db.notifications.some(
          (notification) =>
            notification.studentId === 's1' &&
            notification.type === type &&
            notification.isRead === isRead,
        ),
        `Missing notification: ${type}/${isRead}`,
      );
  assert(db.notifications.some((notification) => notification.link === null));
  assert(
    db.services.some(
      (service) => !db.procedures.some((procedure) => procedure.serviceId === service.id),
    ),
    'Missing service without procedures.',
  );
  assert(
    db.procedures.some(
      (procedure) =>
        !db.requiredDocuments.some((document) => document.procedureId === procedure.id),
    ),
    'Missing procedure without documents.',
  );
  const ownProgress = db.documentProgress.filter((progress) => progress.studentId === 's1');
  assert(ownProgress.some((progress) => progress.checkedDocumentIds.length === 0));
  assert(
    ownProgress.some((progress) => {
      const required = db.requiredDocuments.filter(
        (document) => document.procedureId === progress.procedureId && document.required,
      );
      const done = required.filter((document) =>
        progress.checkedDocumentIds.includes(document.id),
      ).length;
      return done > 0 && done < required.length;
    }),
    'Missing partial checklist.',
  );
  assert(
    ownProgress.some((progress) => {
      const required = db.requiredDocuments.filter(
        (document) => document.procedureId === progress.procedureId && document.required,
      );
      return (
        required.length > 0 &&
        required.every((document) => progress.checkedDocumentIds.includes(document.id))
      );
    }),
    'Missing completed checklist.',
  );
  for (let monthsAgo = 0; monthsAgo < 6; monthsAgo++) {
    const month = new Date(now);
    month.setUTCDate(1);
    month.setUTCMonth(month.getUTCMonth() - monthsAgo);
    const prefix = month.toISOString().slice(0, 7);
    for (const [collection, owner] of [
      ['requests', 'studentId'],
      ['registrations', 'userId'],
      ['lostFoundItems', 'studentId'],
    ])
      assert(
        db[collection].some((row) => row[owner] === 's1' && row.createdAt.startsWith(prefix)),
        `Missing ${collection} chart data for ${prefix}.`,
      );
  }
}

if (require.main === module) {
  const db = JSON.parse(fs.readFileSync(path.join(ROOT, 'db.json'), 'utf8'));
  const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'db.seed.json'), 'utf8'));
  const referenceDate = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'docs/demo-data-manifest.json'), 'utf8'),
  ).referenceDate;
  const counts = validateDatabase(db);
  validateDatabase(seed, { referenceDate, coverage: true });
  console.log('Data OK: live database relationships and invariants; seed scenario coverage.');
  console.log(JSON.stringify(counts));
}
module.exports = { validateDatabase };
