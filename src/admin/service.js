import { makeFixtures, productIssues } from './fixtures.js';

export const STORAGE_KEY = 'merriment.admin.demo.v1';
const copy = value => JSON.parse(JSON.stringify(value));
const collections = ['enquiries', 'products', 'offers', 'content', 'media'];

export function createMockService({ storage, clock = () => new Date().toISOString() } = {}) {
  let memory;
  const read = () => {
    if (memory) return copy(memory);
    let raw;
    try { raw = storage?.getItem(STORAGE_KEY); } catch { throw new Error('Browser storage is unavailable. Allow local storage, or use a browser profile that supports it.'); }
    if (!raw) return makeFixtures();
    try {
      const value = JSON.parse(raw);
      if (value.version !== 1 || !collections.every(k => Array.isArray(value[k])) || !value.settings) throw new Error();
      return value;
    } catch { throw new Error('The saved demo data could not be read. Reset demo data to restore the original fictional records.'); }
  };
  const write = db => {
    if (storage) {
      try { storage.setItem(STORAGE_KEY, JSON.stringify(db)); }
      catch { throw new Error('Could not save in this browser. Storage may be full or blocked. Your editor is still open; free some space and try again.'); }
    } else memory = copy(db);
  };
  const run = async fn => fn();
  const requireRecord = (db, collection, id) => {
    const record = db[collection]?.find(r => r.id === id);
    if (!record) throw new Error('This record no longer exists. Return to the list and refresh.');
    return record;
  };
  const saveRevision = (record, value) => {
    if (record.published) record.revisions.unshift({ at: clock(), value: copy(record.published) });
    record.revisions = record.revisions.slice(0, 20);
    record.published = copy(value);
    record.updatedAt = clock();
  };
  return {
    snapshot: () => run(() => copy(read())),
    list: collection => run(() => { if (!collections.includes(collection)) throw new Error('Unknown collection'); return copy(read()[collection]); }),
    get: (collection, id) => run(() => copy(requireRecord(read(), collection, id))),
    reset: () => run(() => { const db = makeFixtures(); write(db); return copy(db); }),
    updateEnquiry: (id, changes) => run(() => {
      const db = read(), record = requireRecord(db, 'enquiries', id);
      for (const key of ['status', 'assignee', 'followUp', 'sampleStage', 'courier', 'tracking', 'outcome']) {
        if (Object.hasOwn(changes, key)) record[key] = changes[key];
      }
      if (changes.note?.trim()) record.notes.push({ at: clock(), text: changes.note.trim(), author: 'Demo owner' });
      record.activity.unshift({ at: clock(), text: changes.note?.trim() ? 'Internal note added; handling details saved.' : 'Handling details updated.' });
      write(db); return copy(record);
    }),
    saveProduct: (id, draft, visibility) => run(() => {
      const db = read();
      let record = db.products.find(p => p.id === id);
      if (!record) { record = { id: id || `product-${crypto.randomUUID()}`, draft: copy(draft), published: null, visibility: 'Draft', revisions: [] }; db.products.push(record); }
      record.draft = copy(draft);
      if (visibility) record.visibility = visibility;
      record.updatedAt = clock(); write(db); return copy(record);
    }),
    publish: (collection, id) => run(() => {
      if (!['products', 'content'].includes(collection)) throw new Error('This record cannot be published.');
      const db = read(), record = requireRecord(db, collection, id);
      if (collection === 'products' && productIssues(record.draft).length) throw new Error('Complete the listed product information before publishing.');
      if (collection === 'content' && !record.draft.title?.trim()) throw new Error('Add a page title before publishing.');
      saveRevision(record, record.draft);
      if (collection === 'products') record.visibility = 'Published';
      write(db); return copy(record);
    }),
    restore: (collection, id, index) => run(() => {
      if (!['products', 'content'].includes(collection)) throw new Error('Invalid collection');
      const db = read(), record = requireRecord(db, collection, id);
      if (!record.revisions[index]) throw new Error('That revision is no longer available.');
      record.draft = copy(record.revisions[index].value); record.updatedAt = clock(); write(db); return copy(record);
    }),
    saveContent: (id, draft) => run(() => { const db = read(), record = requireRecord(db, 'content', id); record.draft = copy(draft); record.updatedAt = clock(); write(db); return copy(record); }),
    saveOffer: offer => run(() => {
      if (!offer.productId || !offer.lot?.trim() || !(Number(offer.quantity) > 0) || !offer.expiry) throw new Error('Choose a product and enter a lot, positive quantity and expiry date.');
      const db = read(), value = { ...copy(offer), quantity: Number(offer.quantity), id: offer.id || `offer-${crypto.randomUUID()}` };
      const index = db.offers.findIndex(o => o.id === value.id);
      if (index < 0) db.offers.push(value); else db.offers[index] = value;
      write(db); return copy(value);
    }),
    saveMedia: media => run(() => {
      if (!media.title?.trim()) throw new Error('Add a title for the file.');
      const db = read(), value = copy({ ...media, id: media.id || `media-${crypto.randomUUID()}` });
      // Object URLs are session-only; never persist them as working uploads.
      if (value.source === 'Local selection') value.url = '';
      const index = db.media.findIndex(m => m.id === value.id);
      if (index < 0) db.media.push(value); else db.media[index] = value;
      write(db); return copy(value);
    }),
    saveSettings: settings => run(() => { if (!settings.company?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email)) throw new Error('Enter a company name and valid contact email.'); const db = read(); db.settings = copy(settings); write(db); return copy(settings); }),
  };
}

let browserStorage;
try { browserStorage = globalThis.localStorage; } catch { /* Adapter falls back to session memory. */ }
export const adminService = createMockService({ storage: browserStorage });
export const persistenceLabel = browserStorage ? 'Saved on this browser only' : 'Browser storage unavailable · session memory only';
export const hasChanges = record => JSON.stringify(record.draft) !== JSON.stringify(record.published);
