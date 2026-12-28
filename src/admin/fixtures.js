import { PRODUCTS, CATEGORIES, OFFERS, CERTS, LAB_TESTS, INCOTERMS, DOCUMENTS, PAYMENT_TERMS, LANES, OFFICES, TIMELINE, INSIGHTS, FAQ, JOBS } from '../../assets/js/data.js';

export { CATEGORIES };
export const DEMO_DATE = '2026-11-17';
export const STAFF = ['Unassigned', 'Demo owner', 'Demo sales desk', 'Demo product editor'];
export const TYPES = ['Quotation', 'Samples', 'Catalogue', 'Documents', 'Technical', 'Annual supply'];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const clone = value => JSON.parse(JSON.stringify(value));
const imageFiles = ['1121-basmati-rice', '1509-basmati-rice', 'ir64-parboiled-rice', 'milling-wheat', 'yellow-maize', 'kabuli-chickpeas', 'red-lentils', 'toor-dal-pigeon-peas', 'green-mung-beans', 'turmeric-fingers', 'cumin-seed', 'red-chilli-teja-s17', 'black-pepper', 'green-cardamom', 'coriander-seed', 'hulled-sesame-seed', 'natural-sesame-seed', 'groundnut-kernels', 'mustard-seed', 'red-onion', 'thompson-seedless-grapes', 'pomegranate-bhagwa', 'cavendish-banana', 'alphonso-mango', 'assam-ctc-tea', 'darjeeling-orthodox-tea', 'robusta-cherry-ab-green-coffee', 'arabica-plantation-a-washed'];

export const SPEC_TEMPLATES = {
  grains: ['Variety / grade', 'Moisture', 'Broken', 'Grain length', 'Crop'],
  pulses: ['Size / count', 'Moisture', 'Purity', 'Processing form'],
  spices: ['Form / grade', 'Moisture', 'Quality marker', 'Purity'],
  oilseeds: ['Grade', 'Moisture', 'Purity', 'Oil content'],
  fresh: ['Variety', 'Size', 'Handling temperature', 'Season'],
  beverage: ['Grade', 'Origin', 'Processing method', 'Crop'],
};

export function blankProduct() {
  return { name: '', cat: 'grains', variant: '', origin: '', hs: '', desc: '', image: '', imageAlt: '', specs: SPEC_TEMPLATES.grains.map(key => [key, '']), packing: [''], moq: '', fcl: '', ports: [], certs: [], status: 'available', avail: Array(12).fill(0) };
}

export function productIssues(p) {
  return [!p.name?.trim() && 'Product name', !p.cat && 'Category', !p.desc?.trim() && 'Description', !p.origin?.trim() && 'Origin', !p.image && 'Product image', !p.imageAlt?.trim() && 'Image description', !p.moq?.trim() && 'Minimum order', !p.packing?.some(x => x.trim()) && 'Packing options', (!p.specs?.length || p.specs.some(row => !row[0]?.trim() || !row[1]?.trim())) && 'Complete specification rows'].filter(Boolean);
}

function content(id, name, section, title, intro, items = [], columns = []) {
  const draft = { title, intro, items, seoTitle: title, seoDescription: intro.slice(0, 155) };
  return { id, name, section, columns, draft: clone(draft), published: clone(draft), revisions: [], updatedAt: '2026-11-16T09:00:00.000Z' };
}

export function makeFixtures() {
  const products = PRODUCTS.map((p, i) => {
    const draft = { ...clone(p), image: `/images/products/${imageFiles[i]}.webp`, imageAlt: `${p.name}, product photograph` };
    return { id: p.id, visibility: i === 27 ? 'Draft' : 'Published', draft, published: i === 27 ? null : clone(draft), revisions: [], updatedAt: '2026-11-16T09:00:00.000Z' };
  });
  const enquiries = Array.from({ length: 12 }, (_, i) => {
    const type = TYPES[i % 6];
    const submission = {
      company: ['Harbour Pantry Trading', 'Northfield Ingredients', 'Cedar Foods', 'Orchard Lane Supply', 'Juniper Imports', 'Meridian Foodworks'][i % 6] + ' (fictional)',
      contact: `Demo buyer ${String(i + 1).padStart(2, '0')}`, email: `buyer${i + 1}@example.com`, phone: '',
      country: ['United Arab Emirates', 'United Kingdom', 'Netherlands', 'Singapore', 'Malaysia', 'Canada'][i % 6],
      products: [{ productId: products[i % products.length].id, name: products[i % products.length].draft.name, quantity: [25, 50, 100, 0][i % 4], unit: 'MT' }],
      packing: i % 3 ? '25 kg bags; private-label options requested' : '',
      destination: ['Jebel Ali', 'Felixstowe', 'Rotterdam', 'Singapore', 'Port Klang', 'Montreal'][i % 6],
      shipment: 'December 2026', incoterm: ['CIF', 'FOB', 'CFR'][i % 3],
      message: i === 0 ? 'We are reviewing suppliers for our next seasonal programme. Please confirm the grade, moisture limits, packing options, shipment window and documents available. We may split the volume across two deliveries and would appreciate an explanation of any differences in specification between crops.' : `${type} request for our purchasing review. Please confirm suitable products and the next steps. This is fictional demonstration data.`,
      requestedDocument: type === 'Documents' ? 'General product specification and current facility certificate' : '',
      technicalQuestion: type === 'Technical' ? 'Can you provide the typical moisture range and explain the testing method?' : '',
      annualVolume: type === 'Annual supply' ? '300 MT across quarterly deliveries' : '',
      receivedAt: `2026-11-${String(17 - i).padStart(2, '0')}T09:30:00.000Z`,
    };
    return { id: `DEMO-RFQ-2026-${1101 + i}`, type, submission, status: i < 3 ? 'New' : i === 7 ? 'Completed' : 'In progress', assignee: i < 3 ? 'Unassigned' : STAFF[1 + i % 3], followUp: i % 3 === 0 ? '2026-11-16' : '2026-11-20', sampleStage: 'Needs review', courier: '', tracking: '', outcome: 'Not recorded', notes: [], activity: [{ at: submission.receivedAt, text: 'Fictional enquiry added to demo inbox.' }] };
  });
  const contents = [
    content('home', 'Homepage', 'Main pages', 'Agricultural commodities, contracted and shipped to specification.', 'Source, process and export agricultural products through one trade desk.', [{ label: 'Export markets', value: '42' }, { label: 'Trading since', value: '2008' }], ['label', 'value']),
    content('company', 'Company story & timeline', 'Main pages', 'An agricultural trading house', 'Our story, facilities and approach to working with buyers.', TIMELINE.map(([year, description]) => ({ year, description })), ['year', 'description']),
    content('offices', 'Offices', 'Company', 'Our offices', 'Contact the appropriate regional desk.', OFFICES.map(o => ({ city: o.city, role: o.role, address: 'Demo office address — replace with verified business information', timezone: o.tz })), ['city', 'role', 'address', 'timezone']),
    content('quality', 'Quality & certifications', 'Main pages', 'Quality assurance and certifications', 'Review certificate scope and supporting evidence before publishing claims.', CERTS.map(c => ({ name: c.name, description: c.body, scope: c.scope })), ['name', 'description', 'scope']),
    content('testing', 'Laboratory & testing', 'Quality', 'What we test, and how', 'Testing information shown to prospective buyers.', LAB_TESTS.map(([name, description]) => ({ name, description })), ['name', 'description']),
    content('logistics', 'Logistics & trade terms', 'Main pages', 'Logistics, Incoterms and payment terms', 'Explain the shipping arrangements available to buyers.', INCOTERMS.map(t => ({ name: t.code, description: t.note })), ['name', 'description']),
    content('lanes', 'Transit estimates', 'Logistics', 'Indicative transit times', 'Estimates are not confirmed vessel schedules.', LANES.map(([origin, destination, days]) => ({ origin, destination, days })), ['origin', 'destination', 'days']),
    content('export-documents', 'Export document guidance', 'Logistics', 'Documents supplied', 'General guidance; individual shipment requirements must be confirmed.', DOCUMENTS.map(([name, description, scope]) => ({ name, description, scope })), ['name', 'description', 'scope']),
    content('payment-terms', 'Payment information', 'Logistics', 'Payment terms', 'Explain the published commercial arrangements.', PAYMENT_TERMS.map(([name, description]) => ({ name, description })), ['name', 'description']),
    content('sustainability', 'Sustainability', 'Main pages', 'Responsible sourcing, measured and reported', 'Use verified figures and identify the reporting period.', [{ indicator: 'Volume traceable to farm cluster', year: '2025', value: '62%' }, { indicator: 'Partner farms', year: '2025', value: '1,240' }], ['indicator', 'year', 'value']),
    content('insights', 'Market insights', 'Publishing', 'Market insights', 'Crop reports, market updates and company briefings.', INSIGHTS.map(a => ({ title: a.title, category: a.tag, date: a.date, summary: a.sum, body: a.body.join('\n\n') })), ['title', 'category', 'date', 'summary', 'body']),
    content('careers', 'Careers', 'Publishing', 'Careers at Merriment', 'Manage the roles displayed on the careers page.', JOBS.map(j => ({ title: j.title, location: j.place, type: j.type, status: 'Open', applicationEmail: 'careers@example.com' })), ['title', 'location', 'type', 'status', 'applicationEmail']),
    content('faqs', 'Frequently asked questions', 'Support', 'Questions buyers ask first', 'Keep answers consistent with the trade desk.', FAQ.map(([question, answer]) => ({ question, answer })), ['question', 'answer']),
  ];
  contents[10].draft.intro = 'Draft: crop reports, market updates and company briefings for our buyers.';
  return {
    version: 1, enquiries, products,
    offers: OFFERS.map((o, i) => ({ id: `offer-${i + 1}`, productId: o.p, lot: o.lot, quantity: o.qty, shipment: o.ship, terms: o.inc, reviewDate: '2026-11-17', expiry: i === 4 ? '2026-11-10' : '2026-11-20', state: 'Active', owner: 'Demo sales desk' })),
    content: contents,
    media: [...products.map((p, i) => ({ id: `image-${i + 1}`, title: p.draft.name, kind: 'Image', url: p.draft.image, filename: imageFiles[i] + '.webp', alt: p.draft.imageAlt, related: p.id, version: '1', visibility: 'Public', reviewDate: '', source: 'Bundled demo asset' })),
      { id: 'document-1', title: 'Product catalogue — demo record', kind: 'Document', filename: 'catalogue-demo.pdf', url: '', related: 'Homepage / catalogue requests', version: '1', visibility: 'Public', reviewDate: '2026-12-01', source: 'Metadata only — no file attached' },
      { id: 'document-2', title: 'Facility certificate — demo record', kind: 'Document', filename: 'certificate-demo.pdf', url: '', related: 'Quality & certifications', version: '2', visibility: 'Restricted', reviewDate: '2026-11-15', source: 'Metadata only — no file attached' }],
    settings: { company: 'Merriment Industries', email: 'trade@example.com', phone: '', hours: 'Monday–Saturday, 09:00–19:00', timezone: 'Asia/Kolkata', notifications: { newEnquiry: true, followUps: true, expiringOffers: true, documentReview: true } },
  };
}
