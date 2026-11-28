import assert from 'node:assert/strict';
import { test } from 'node:test';
import { certNameSize, certRef, cleanName, decodeCertificate, encodeCertificate } from '../src/lib/course-certificate';

test('a certificate link round-trips its name, date, chapters and score', () => {
  const cert = { name: 'Camille Durand-Lefèvre', date: '2026-11-28', chapters: 54, score: 96 };
  const id = encodeCertificate(cert);
  assert.match(id, /^[A-Za-z0-9_-]+\.[0-9a-z]{7}$/);
  assert.deepEqual(decodeCertificate(id), cert);
  assert.match(certRef(id), /^SAUCE-[0-9A-Z]{7}$/);
});

test('an edited or cut link is refused', () => {
  const id = encodeCertificate({ name: 'Sam', date: '2026-11-28', chapters: 54, score: 90 });
  const [payload, sum] = id.split('.');
  assert.equal(decodeCertificate(payload.slice(0, -2) + 'AA.' + sum), null);
  assert.equal(decodeCertificate(payload), null);
  assert.equal(decodeCertificate('nonsense'), null);
});

test('names are cleaned and long names shrink to fit beside the seal', () => {
  assert.equal(cleanName('  <b>Ada</b>\n  Lovelace '), 'bAda/b Lovelace');
  assert.equal(cleanName('x'.repeat(80)).length, 48);
  assert.equal(certNameSize('Sam'), 88);
  assert.ok(certNameSize('Maximilian Alexander Featherstonehaugh') < 60);
});
