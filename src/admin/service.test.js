import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createMockService, STORAGE_KEY } from './service.js';
import { makeFixtures } from './fixtures.js';

function setup() {
  const saved = new Map();
  const storage = { getItem: key => saved.get(key) || null, setItem: (key, value) => saved.set(key, value) };
  return { service: createMockService({ storage, clock: () => '2026-11-17T12:00:00.000Z' }), storage, saved };
}

test('fixtures are deterministic, fictional and refer to real bundled product images', () => {
  assert.deepEqual(makeFixtures(), makeFixtures());
  const db = makeFixtures();
  assert.equal(db.products.length, 28);
  for (const product of db.products) assert.ok(existsSync(`public${product.draft.image}`), product.draft.image);
  for (const enquiry of db.enquiries) {
    assert.match(enquiry.submission.email, /@example\.com$/);
    assert.match(enquiry.submission.company, /fictional/);
    assert.ok(db.products.some(p => p.id === enquiry.submission.products[0].productId));
  }
});

test('handling updates preserve original submission and persist across adapter instances', async () => {
  const { service, storage } = setup();
  const original = (await service.list('enquiries'))[0];
  await service.updateEnquiry(original.id, { status: 'In progress', assignee: 'Demo owner', followUp: '2026-11-20', note: 'Confirm packing.', submission: { company: 'Changed' } });
  const saved = await createMockService({ storage }).get('enquiries', original.id);
  assert.deepEqual(saved.submission, original.submission);
  assert.equal(saved.notes[0].text, 'Confirm packing.');
  assert.equal(saved.status, 'In progress');
  assert.equal(saved.activity.length, 2);
});

test('returned records cannot mutate saved data', async () => {
  const { service } = setup();
  const db = await service.snapshot();
  db.enquiries[0].submission.company = 'Mutated';
  assert.notEqual((await service.snapshot()).enquiries[0].submission.company, 'Mutated');
});

test('product draft, publication, visibility and restoration remain independent', async () => {
  const { service } = setup();
  const original = (await service.list('products'))[0];
  const changed = { ...original.draft, name: 'Changed rice' };
  const saved = await service.saveProduct(original.id, changed, 'Hidden');
  assert.deepEqual(saved.published, original.published);
  assert.equal(saved.visibility, 'Hidden');
  const published = await service.publish('products', original.id);
  assert.equal(published.published.name, 'Changed rice');
  assert.equal(published.visibility, 'Published');
  const restored = await service.restore('products', original.id, 0);
  assert.equal(restored.draft.name, original.draft.name);
  assert.equal(restored.published.name, 'Changed rice');
});

test('incomplete products cannot publish; duplicate drafts have independent IDs', async () => {
  const { service } = setup();
  const original = (await service.list('products'))[0];
  const duplicate = await service.saveProduct(null, { ...original.draft, name: 'New rice draft', desc: '' });
  assert.notEqual(duplicate.id, original.id);
  assert.equal(duplicate.published, null);
  await assert.rejects(service.publish('products', duplicate.id), /Complete/);
});

test('content drafts and restored revisions do not silently change publication', async () => {
  const { service } = setup();
  const original = await service.get('content', 'home');
  await service.saveContent('home', { ...original.draft, title: 'Revised headline' });
  assert.deepEqual((await service.get('content', 'home')).published, original.published);
  await service.publish('content', 'home');
  const restored = await service.restore('content', 'home', 0);
  assert.equal(restored.draft.title, original.published.title);
  assert.equal(restored.published.title, 'Revised headline');
});

test('local object URLs never persist as uploaded media', async () => {
  const { service, saved } = setup();
  const media = await service.saveMedia({ title: 'Local image', kind: 'Image', url: 'blob:temporary', source: 'Local selection', visibility: 'Internal' });
  assert.equal(media.url, '');
  assert.ok(!saved.get(STORAGE_KEY).includes('blob:temporary'));
});

test('invalid offers reject and valid offers can be withdrawn without deletion', async () => {
  const { service } = setup();
  await assert.rejects(service.saveOffer({ productId: '', quantity: -1 }), /Choose/);
  const offer = (await service.list('offers'))[0];
  await service.saveOffer({ ...offer, state: 'Withdrawn' });
  assert.equal((await service.get('offers', offer.id)).state, 'Withdrawn');
  assert.equal((await service.list('offers')).length, 5);
});

test('storage errors are explicit and reset recovers corrupt data', async () => {
  const { service, saved } = setup();
  saved.set(STORAGE_KEY, '{broken');
  await assert.rejects(service.snapshot(), /could not be read/);
  await service.reset();
  assert.equal((await service.snapshot()).enquiries.length, 12);
  const blocked = createMockService({ storage: { getItem: () => null, setItem: () => { throw new Error('Full'); } } });
  await assert.rejects(blocked.saveSettings(makeFixtures().settings), /Could not save/);
});

test('reset restores fictional records and preserves unrelated storage', async () => {
  const { service, saved } = setup();
  saved.set('mi-public-enquiry', 'public list');
  await service.updateEnquiry('DEMO-RFQ-2026-1101', { note: 'Temporary note' });
  await service.reset();
  assert.deepEqual(await service.snapshot(), makeFixtures());
  assert.equal(saved.get('mi-public-enquiry'), 'public list');
});
