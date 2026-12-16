import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = path.join(root, 'public/ai-evidence');
const load = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const hash = (b) => crypto.createHash('sha256').update(b).digest('hex');
const data = load('src/data/aiEvidence.json');
const baseline = load('public/ai-evidence/downloads/TIME_METADATA_BASELINE.json');
const publicIndex = load('public/ai-evidence/downloads/EVIDENCE_INDEX_PUBLIC.json');
assert.deepEqual(data, publicIndex, 'Website and public JSON index must agree');
assert.equal(data.records.length, data.counts.publicTotal);
assert.equal(new Set(data.records.map(r => r.id)).size, data.records.length);
assert.equal(data.counts.retrievedRaspberryPi + data.counts.retrievedATmega128 - data.counts.retrievedShared, data.counts.retrievedTechnicalUnique);
assert.equal(data.counts.publicRaspberryPi + data.counts.publicATmega128 - data.counts.publicShared + data.counts.publicCommon, data.counts.publicTotal);
const counter = label => data.records.filter(r => r.groups.includes(label)).length;
assert.equal(counter('Raspberry Pi'), data.counts.publicRaspberryPi);
assert.equal(counter('ATmega128'), data.counts.publicATmega128);
assert.equal(counter('Công việc chung'), data.counts.publicCommon);
assert.deepEqual(data.records.map(r => r.createdAt), [...data.records.map(r => r.createdAt)].sort(), 'Order is createdAt, not publication/build date');

const privacyPatterns = [
  ['private address', /\b(?:192\.168(?:\.\d{1,3}){2}|10(?:\.\d{1,3}){3}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})\b/],
  ['private home path', /\/(?:home|mnt)\/(?:pi|diy-hus|[a-z]\/Users|[a-z]\/Dropbox)\//i],
  ['personal account', /\b(?:diy-hus|thaol)\b/i],
  ['Windows personal path', /[a-z]:\\+(?:Users|Dropbox)\\+/i],
  ['SSH material', /\.ssh\/|authorized_keys|BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY/i],
  ['credential', /\b(?:sk-(?:proj-)?[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|sl\.[A-Za-z0-9_-]{30,})/],
  ['email address', /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i],
  ['phone number', /(?:\+84|\b0)(?:3|5|7|8|9)\d{8}\b/],
  ['other project history', /\bChilNet\b|\bFish AI\b|\bSoilNet\b|D1_ROBOT|D1_MPU|\/genius\//i],
  ['internal memory reference', /<oai-mem-citation>|rollout_summaries\//],
];
function privacy(text, file) {
  for (const [label, pattern] of privacyPatterns) assert(!pattern.test(text), `${file}: ${label}`);
}
privacy(JSON.stringify(data), 'public dataset');
for (const record of data.records) {
  assert(/^PH-P\d{4}$/.test(record.id));
  assert.equal(record.slug, record.id.toLowerCase());
  assert.equal(record.createdAt, record.timestampUTCOriginal, `${record.id}: raw UTC must stay unchanged`);
  assert.equal(Date.parse(record.createdAt), Date.parse(record.createdAtVietnam), `${record.id}: timezone conversion`);
  assert(record.createdAtVietnam.endsWith('+07:00'));
  assert(Date.parse(record.retrievedAt) >= Date.parse(record.createdAt));
  assert(Date.parse(record.preparedAt) >= Date.parse(record.retrievedAt));
  if (data.status === 'pending-review') {
    assert.equal(record.publishedAt, null);
    assert.equal(record.publicationStatus, 'pending-review');
  } else {
    assert.equal(record.publicationStatus, 'published');
    assert(Date.parse(record.publishedAt) >= Date.parse(record.preparedAt), 'Publication must not be backdated');
    assert(Date.parse(record.publishedAt) <= Date.now() + 300000, 'Publication cannot be asserted in the future');
  }
  const locked = baseline.records.find(item => item.id === record.id);
  assert(locked, 'Missing timestamp baseline');
  assert.deepEqual(locked, {
    id: record.id, createdAt: record.createdAt, timestampUTCOriginal: record.timestampUTCOriginal,
    retrievedAt: record.retrievedAt, sessionId: record.source.sessionId,
    jsonlLine1Based: record.source.jsonlLine1Based, originalPromptSha256: record.source.originalPromptSha256,
  }, `${record.id}: source time metadata changed; require an explicit, documented source correction`);
  for (const change of record.timeMetadataHistory) {
    assert(typeof change.reason === 'string' && change.reason.trim().length > 10);
    assert(Number.isFinite(Date.parse(change.changedAt)));
    assert(change.sourceReference);
  }
  for (const part of [...record.promptSegments, ...record.responseSegments]) {
    assert.equal(hash(Buffer.from(part.text)), part.publicTextSha256);
    assert(part.sourceEnd > part.sourceStart);
    assert(/^[a-f0-9]{64}$/.test(part.originalSegmentSha256));
  }
  for (const file of record.relatedFiles) assert(!/[\\/]/.test(file.name), 'Only source basenames are public');
  const publicFile = path.join(publicRoot, `records/${record.slug}.json`);
  const bytes = fs.readFileSync(publicFile);
  assert.deepEqual(JSON.parse(bytes), record);
  assert.equal(hash(bytes), data.recordFileSha256[record.id], `${record.id}: public JSON byte hash`);
  assert(/^[a-f0-9]{64}$/.test(record.source.originalPromptSha256));
}
const listed = new Set();
const manifest = path.join(publicRoot, 'downloads/PUBLIC_SHA256_MANIFEST.txt');
for (const line of fs.readFileSync(manifest, 'utf8').trim().split('\n')) {
  const match = /^([a-f0-9]{64})  (.+)$/.exec(line);
  assert(match, 'Invalid manifest line');
  const [, expected, relative] = match;
  assert(!relative.includes('..') && !path.isAbsolute(relative), 'Unsafe manifest path');
  assert(!listed.has(relative), 'Duplicate manifest file');
  listed.add(relative);
  const file = path.join(publicRoot, relative);const bytes = fs.readFileSync(file);
  assert.equal(hash(bytes), expected, `${relative}: manifest mismatch`);
  assert(!relative.endsWith('.jsonl'), 'Private JSONL must never be published');
  if (!relative.endsWith('.pdf')) privacy(bytes.toString('utf8'), relative);
}
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(item => item.isDirectory() ? walk(path.join(dir, item.name)) : [path.join(dir, item.name)]);
}
assert.deepEqual(new Set(walk(publicRoot).filter(f => f !== manifest).map(f => path.relative(publicRoot, f))), listed, 'Manifest must cover the full public evidence tree');
console.log(JSON.stringify({ status: 'PASS', publicRecords: data.records.length, manifestFiles: listed.size, timestampMetadata: 'unchanged', publicHashes: 'verified', privacyPatterns: 'no findings', publicationStatus: data.status }, null, 2));
