const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const jsonServer = require('json-server');
const db = JSON.parse(fs.readFileSync(path.join(__dirname, '../db.json'), 'utf8'));
const collections = [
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
for (const name of collections) {
  assert(Array.isArray(db[name]), name + ' missing');
  assert.equal(
    new Set(db[name].map((r) => String(r.id))).size,
    db[name].length,
    name + ' duplicate ids',
  );
}
assert(!db.eventRegistrations && !db.notificationReads, 'Old dashboard collections remain');
for (const r of db.requests) {
  assert(db.students.some((s) => s.id === r.studentId));
  assert(db.procedures.some((p) => p.id === r.procedureId));
  assert(['Submitted', 'In review', 'Approved', 'Rejected', 'Completed'].includes(r.status));
}
for (const r of db.registrations) {
  assert(db.students.some((s) => s.id === r.userId));
  assert(db.events.some((e) => e.id === r.eventId));
}
for (const p of db.procedures) assert(db.services.some((s) => s.id === p.serviceId));
for (const d of db.requiredDocuments) assert(db.procedures.some((p) => p.id === d.procedureId));
for (const p of db.documentProgress) {
  assert(db.procedures.some((r) => r.id === p.procedureId));
  assert(
    p.checkedDocumentIds.every((id) =>
      db.requiredDocuments.some((d) => d.id === id && d.procedureId === p.procedureId),
    ),
  );
}
for (const i of db.lostFoundItems) {
  assert(db.students.some((s) => s.id === i.studentId));
  if (i.imageUrl?.startsWith('/images/'))
    assert(fs.existsSync(path.join(__dirname, '../public', i.imageUrl)));
}
const app = jsonServer.create();
app.use(jsonServer.defaults({ logger: false, static: path.join(__dirname, '../public') }));
app.use(jsonServer.bodyParser);
app.use(jsonServer.router(structuredClone(db)));
const server = app.listen(0, '127.0.0.1', async () => {
  const base = 'http://127.0.0.1:' + server.address().port;
  async function call(url, method = 'GET', body) {
    const res = await fetch(base + url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    assert(res.ok, method + ' ' + url + ': ' + res.status);
    return res.json();
  }
  try {
    for (const name of collections) assert(Array.isArray(await call('/' + name)));
    const procedures = await call('/procedures?_expand=service');
    assert(procedures.every((p) => p.service?.id === p.serviceId));
    const regs = await call('/registrations?userId=s1&_expand=event');
    assert(regs.length > 0 && regs.every((r) => r.event?.id === r.eventId));
    const requests = await call('/requests?studentId=s1');
    assert(requests.length > 0 && requests.every((r) => r.studentId === 's1'));
    const pub = await call('/lostFoundItems', 'POST', {
      ...db.lostFoundItems[0],
      id: 'integration-test',
      title: 'Integration smoke test',
    });
    assert.equal(
      (await call('/lostFoundItems/' + pub.id, 'PATCH', { status: 'recovered' })).status,
      'recovered',
    );
    await call('/lostFoundItems/' + pub.id, 'DELETE');
    const req = await call('/requests', 'POST', {
      ...db.requests[0],
      id: 90001,
      status: 'Submitted',
    });
    assert.equal(
      (await call('/requests/' + req.id, 'PATCH', { status: 'In review' })).status,
      'In review',
    );
    await call('/requests/' + req.id, 'DELETE');
    for (const item of db.lostFoundItems.filter((i) => i.imageUrl?.startsWith('/images/'))) {
      assert((await fetch(base + item.imageUrl)).ok);
    }
    console.log(
      'Integration OK: ' +
        collections.length +
        ' collections, relationships, student ownership, CRUD, and local images. Original db.json unchanged.',
    );
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});
