/* Merriment Industries — views and routing.
   Routes are plain hash tokens: #products, #products-coffee, #logistics-documents … */
import { RANGE } from '../../src/home/range.js';
import { CERTS, LAB_TESTS, INCOTERMS, INCO_COLS, DOCUMENTS, PAYMENT_TERMS, LANES, OFFICES, TIMELINE, LEADERS, INSIGHTS, FAQ, JOBS } from './data.js';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const byId = (id) => RANGE.find((p) => p.id === id);
  const fmtDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  /* ---------- Icons ---------- */
  const I = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    seal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.4 1.8 3-.2.9 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.9 2.9-3-.2L12 21l-2.4-1.8-3 .2-.9-2.9-2.4-1.8 1-2.8-1-2.8 2.4-1.8.9-2.9 3 .2z"/><path d="M9 12l2 2 4-4"/></svg>',
    lab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/><path d="M7.5 15h9"/></svg>',
    ship: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l2 4h14l2-4H3z"/><path d="M5 17V9h14v8M9 9V5h6v4"/></svg>',
    farm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V11l7-5 7 5v10"/><path d="M10 21v-6h4v6"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/><path d="M5 19l8-8"/></svg>',
    water: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/></svg>',
    people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.5c2.6.2 4.3 2 5 4.5"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/></svg>'
  };
  /* ---------- Storage (enquiry list) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  let enquiry = store.get("mi-enquiry", {}); // { productId: qtyMT }
  Object.keys(enquiry).forEach((k) => { if (!byId(k)) delete enquiry[k]; });
  const saveEnquiry = () => { store.set("mi-enquiry", enquiry); updateBasket(); };
  function updateBasket() {
    const n = Object.keys(enquiry).length;
    window.dispatchEvent(new CustomEvent("mi:enquiry-change", { detail: { count: n } }));
  }
  function toggleEnquiry(id) {
    const p = byId(id);
    if (enquiry[id] !== undefined) { delete enquiry[id]; toast(`Removed ${p.name} from your enquiry`); }
    else { enquiry[id] = ""; toast(`Added ${p.name} to your enquiry`, true); }
    saveEnquiry();
    $$(`[data-add="${id}"]`).forEach(syncAddBtn);
  }
  function syncAddBtn(b) {
    const on = enquiry[b.dataset.add] !== undefined;
    b.setAttribute("aria-pressed", on);
    b.innerHTML = on ? `${I.check} In enquiry` : `${I.plus} Add to enquiry`;
  }

  function toast(msg, withLink) {
    const t = $("#toast");
    t.innerHTML = `<span>${esc(msg)}</span>${withLink ? '<a href="#contact">View enquiry</a>' : ""}`;
    t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2800);
  }

  /* ---------- Shared fragments ---------- */
  const phero = (crumb, eyebrow, title, text, extra = "") => `
    <section class="phero"><div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span>${crumb}</nav>
      <h1>${title}</h1>
      ${text ? `<p>${text}</p>` : ""}
      ${extra}
    </div></section>`;
  const secHead = (eyebrow, title, text) => `
    <div class="sec-head"><div><span class="eyebrow">${eyebrow}</span><h2>${title}</h2></div>${text ? `<p>${text}</p>` : ""}</div>`;
  const ctaBand = (title = "Planning next season's purchases?", text = "Send us your product, quantity and destination port. The trade desk replies with an indicative offer within one working day.") => `
    <section class="cta"><div class="wrap">
      <div><h2>${title}</h2><p>${text}</p></div>
      <div class="cta-actions"><a class="btn btn-white" href="#contact">Request a quote</a><a class="btn btn-outline" href="#contact-catalogue">Request catalogue</a></div>
    </div></section>`;
  /* ---------- Views ---------- */
  const views = {};

  views.home = views.products = () => ""; // drawn by src/home/Home.jsx and src/home/Showcase.jsx

  /* --- Quality --- */
  views.quality = () => `
    ${phero("<span>Quality</span>", "", "Quality assurance and certifications", "Every lot is sampled, tested and documented before it is loaded. Our Indore laboratory works alongside NABL-accredited third-party labs and the inspection agency of your choice.",
      `<div class="phero-meta"><div><b class="num">12</b><span>certifications & registrations</span></div><div><b class="num">400+</b><span>residues screened</span></div><div><b class="num">100%</b><span>of lots tested before loading</span></div></div>`)}
    <section class="sec"><div class="wrap">
      ${secHead("Quality control", "Five checkpoints between the farm and the container.", "")}
      <div class="process">
        ${[["Supplier approval", "Farms and FPOs audited for practices, storage and traceability before the first purchase."],
           ["Intake testing", "Each arriving lot is sampled for moisture, foreign matter and grade. Lots that fail are returned."],
           ["Processing controls", "Cleaning, destoning, gravity separation, Sortex sorting and metal detection under HACCP."],
           ["Pre-shipment lab tests", "Residues, mycotoxins, ETO, microbiology and quality markers on the packed lot."],
           ["Loading supervision", "Container inspection, photo record of stuffing, seal numbers logged against the lot code."]]
          .map((s, i) => `<div class="pstep"><div class="pstep-n"><b>${String(i + 1).padStart(2, "0")}</b><i></i></div><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join("")}
      </div>
    </div></section>
    <section class="sec sec-alt"><div class="wrap split">
      <div>
        <span class="eyebrow">Laboratory</span>
        <h2>What we test, and how.</h2>
        <p class="lede">Our Indore laboratory runs physical, chemical and microbiological tests in-house. Residue and contaminant tests are confirmed by NABL-accredited laboratories, and the certificate of analysis travels with the shipping documents.</p>
        <ul class="checks">
          <li>${I.check}<span>Testing against EU Regulation 396/2005, US EPA tolerances and Codex MRLs</span></li>
          <li>${I.check}<span>Retained samples kept for 12 months for every shipped lot</span></li>
          <li>${I.check}<span>Third-party inspection by SGS, Bureau Veritas, Intertek or Cotecna on request</span></li>
        </ul>
      </div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Test group</th><th>Parameters</th></tr></thead>
        <tbody>${LAB_TESTS.map((t) => `<tr><td><b>${t[0]}</b></td><td>${t[1]}</td></tr>`).join("")}</tbody>
      </table></div>
    </div></section>
    <section class="sec"><div class="wrap">
      ${secHead("Certifications", "Certified facilities. Registered exporter.", "Certificate copies and numbers are available to buyers on request through the trade desk.")}
      <div class="cards">${CERTS.map((c) => `<div class="card cert"><span class="cert-seal">${I.seal}</span><div><h3>${c.name}</h3><p>${c.body}</p><small>${c.scope}</small></div></div>`).join("")}</div>
    </div></section>
    <section class="sec sec-alt"><div class="wrap">
      ${secHead("Traceability", "Every bag carries a lot code you can trace back to the farm cluster.", "")}
      ${lotBlock()}
    </div></section>
    ${ctaBand("Need our certificates for supplier approval?", "Our QA team sends certificate copies, the food safety policy and a completed supplier questionnaire within two working days.")}`;

  function lotBlock() {
    return `<div class="lot">
      <span class="eyebrow" style="color:var(--accent)">Lot code anatomy</span>
      <div class="lot-code" aria-label="Example lot code MI-PUL-26-1088-NSK-03"><span>MI</span><span class="sep">-</span><span>PUL</span><span class="sep">-</span><span>26</span><span class="sep">-</span><span>1088</span><span class="sep">-</span><span>NSK</span><span class="sep">-</span><span>03</span></div>
      <div class="lot-key">
        <div><b>MI</b>Merriment Industries</div>
        <div><b>PUL</b>Division (pulses)</div>
        <div><b>26</b>Crop year 2026</div>
        <div><b>1088</b>Processing batch number</div>
        <div><b>NSK</b>Origin cluster (Nashik)</div>
        <div><b>03</b>Container in the shipment</div>
      </div>
    </div>`;
  }

  /* --- Logistics --- */
  views.logistics = () => `
    ${phero("<span>Logistics &amp; trade terms</span>", "", "Logistics, Incoterms and payment terms", "We ship FCL, LCL, reefer and break-bulk from six Indian ports, and book freight, insurance and documentation in-house. Here is what to expect on every contract.",
      `<div class="phero-meta"><div><b class="num">6</b><span>loading ports</span></div><div><b class="num">4</b><span>Incoterms offered</span></div><div><b class="num">2–3 wks</b><span>contract to loading</span></div></div>`)}
    <section class="sec"><div class="wrap">
      ${secHead("Incoterms® 2020", "Who pays for what.", "S marks costs carried by Merriment as seller; B marks costs carried by the buyer. Risk transfer follows the published Incoterms rules.")}
      <div class="tbl-wrap"><table class="tbl" style="min-width:820px">
        <thead><tr><th>Term</th>${INCO_COLS.map((c) => `<th class="c">${c}</th>`).join("")}</tr></thead>
        <tbody>${INCOTERMS.map((t) => `<tr><td><b class="mono">${t.code}</b><br><span style="font-size:13.5px;color:var(--fg-muted)">${t.name}</span><p style="font-size:13px;color:var(--fg-muted);max-width:34ch;margin-top:4px">${t.note}</p></td>${t.r.map((x) => `<td class="c"><span class="resp resp-${x}" aria-label="${x === "S" ? "Seller" : "Buyer"}">${x}</span></td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>
    </div></section>
    <section class="sec sec-alt"><div class="wrap">
      ${secHead("Shipping options", "Containers, reefers and bulk.", "")}
      <div class="cards cards-4">
        ${[[I.box, "20′ dry container", "18–26 MT bagged, depending on product density. Standard for grains, pulses and spices."],
           [I.box, "40′ dry / high cube", "26–28 MT bagged. Used for lighter cargo such as chillies and tea."],
           [I.water, "40′ reefer", "Controlled atmosphere and temperature for onions, grapes, pomegranates and bananas."],
           [I.ship, "Break-bulk & vessel", "Parcels of 5,000 MT and above for parboiled rice, wheat and maize."]]
          .map((c) => `<div class="card"><span class="card-icon">${c[0]}</span><h3>${c[1]}</h3><p>${c[2]}</p></div>`).join("")}
      </div>
    </div></section>
    <section class="sec" id="sec-documents"><div class="wrap">
      ${secHead("Export documentation", "Documents that travel with every shipment.", "Originals are sent through the nominated bank under LC or CAD terms, or by courier for advance-payment contracts. Scans are shared on the day of shipment.")}
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Document</th><th>What it covers</th><th>Applies to</th></tr></thead>
        <tbody>${DOCUMENTS.map((d) => `<tr><td><b>${d[0]}</b></td><td>${d[1]}</td><td style="white-space:nowrap">${d[2]}</td></tr>`).join("")}</tbody>
      </table></div>
    </div></section>
    <section class="sec sec-alt"><div class="wrap split">
      <div>
        <span class="eyebrow">Payment terms</span>
        <h2>Secure terms for both sides.</h2>
        <p class="lede">New buyers trade on confirmed letters of credit. Terms open up as the relationship builds, backed by trade credit insurance.</p>
        <div class="cards cards-2" style="margin-top:28px">${PAYMENT_TERMS.map((t) => `<div class="card"><span class="card-icon">${I.bank}</span><h3>${t[0]}</h3><p>${t[1]}</p></div>`).join("")}</div>
      </div>
      <div>
        <span class="eyebrow">Loading ports &amp; transit</span>
        <h2>Indicative transit times.</h2>
        <div class="tbl-wrap" style="margin-top:20px"><table class="tbl">
          <thead><tr><th>From</th><th>To</th><th class="r">Days</th></tr></thead>
          <tbody>${LANES.map((l) => `<tr><td>${l[0]}</td><td><b>${l[1]}</b></td><td class="r mono">${l[2]}</td></tr>`).join("")}</tbody>
        </table></div>
        <p style="margin-top:10px;font-size:13px;color:var(--fg-muted)">Port-to-port, excluding transhipment delays. Confirmed vessel schedules are shared at booking.</p>
      </div>
    </div></section>
    <section class="sec"><div class="wrap">
      ${secHead("Contract standards", "Clear terms when something goes wrong.", "")}
      <div class="cards">
        <div class="card"><span class="card-icon">${I.doc}</span><h3>GAFTA &amp; FOSFA contracts</h3><p>Grain and oilseed contracts reference GAFTA and FOSFA standard forms, including their arbitration rules.</p></div>
        <div class="card"><span class="card-icon">${I.shield}</span><h3>Quality claims</h3><p>Claims supported by an independent survey at discharge are settled within 30 days of receipt.</p></div>
        <div class="card"><span class="card-icon">${I.clock}</span><h3>Shipment windows</h3><p>Contracts state a shipment period. We confirm vessel and ETA at booking and report any change within 24 hours.</p></div>
      </div>
    </div></section>
    ${ctaBand()}`;

  /* --- Sustainability --- */
  views.sustainability = () => `
    ${phero("<span>Sustainability</span>", "", "Responsible sourcing, measured and reported", "Our business depends on farms that stay productive and farmers who are paid fairly. We work directly with growers, audit what we buy and report progress every year.",
      `<div class="phero-meta"><div><b class="num">1,240</b><span>partner farms</span></div><div><b class="num">38</b><span>farmer producer organisations</span></div><div><b class="num">62%</b><span>of volume traceable to farm cluster</span></div></div>`)}
    <section class="sec"><div class="wrap">
      ${secHead("Our commitments", "Four areas we report against.", "Targets are set for 2030 against a 2023 baseline and reviewed by the board every year.")}
      <div class="cards cards-4">
        ${[[I.people, "Farmer livelihoods", "Price premiums for graded produce, advance payments at sowing and agronomy support from our field team.", "Target: 2,000 farms by 2030"],
           [I.leaf, "Soil & water", "Drip irrigation, residue-free and integrated pest management programmes with grape, pulse and spice growers.", "Target: 30% less water per tonne"],
           [I.globe, "Traceability", "Lot codes linked to farm clusters, and GPS mapping of supplying farms for EUDR-relevant commodities.", "Target: 90% traceable volume"],
           [I.shield, "People & safety", "SMETA-audited facilities, living wage review and zero tolerance of child or forced labour.", "Target: zero lost-time incidents"]]
          .map((c) => `<div class="card"><span class="card-icon">${c[0]}</span><h3>${c[1]}</h3><p>${c[2]}</p><span class="mono" style="margin-top:6px">${c[3]}</span></div>`).join("")}
      </div>
    </div></section>
    <section class="sec sec-alt"><div class="wrap split">
      <div>
        <span class="eyebrow">Farmer partnership programme</span>
        <h2>Buying directly from the people who grow it.</h2>
        <p class="lede">Since 2016 our sourcing team has worked with farmer producer organisations in Maharashtra, Madhya Pradesh, Gujarat, Rajasthan, Karnataka and Tamil Nadu. Farmers get a guaranteed buyer and premium prices for meeting our grade. Buyers get consistent quality and documented origin.</p>
        <ul class="checks">
          <li>${I.check}<span>Seed and input advice from 24 field agronomists</span></li>
          <li>${I.check}<span>Payment to farmer bank accounts within 7 days of delivery</span></li>
          <li>${I.check}<span>Residue-free protocols for grapes, chillies and cumin</span></li>
          <li>${I.check}<span>Women farmer groups supplying 18% of pulse volume</span></li>
        </ul>
      </div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Indicator</th><th class="r">2023</th><th class="r">2025</th></tr></thead>
        <tbody>
          ${[["Partner farms", "820", "1,240"], ["Volume sourced direct from FPOs", "34%", "51%"], ["Volume traceable to farm cluster", "41%", "62%"], ["Water use, processing (L/MT)", "410", "352"], ["Solar share of facility power", "12%", "38%"], ["Farmers trained in IPM", "2,100", "4,650"]]
            .map((r) => `<tr><td>${r[0]}</td><td class="r mono">${r[1]}</td><td class="r mono"><b>${r[2]}</b></td></tr>`).join("")}
        </tbody>
      </table></div>
    </div></section>
    <section class="sec"><div class="wrap">
      ${secHead("Traceability", "From the bag back to the farm cluster.", "")}
      ${lotBlock()}
    </div></section>
    ${ctaBand("Need sustainability data for your supplier assessment?", "We complete Sedex, EcoVadis and custom questionnaires, and share our annual sustainability report on request.")}`;

  /* --- About --- */
  views.about = () => `
    ${phero("<span>Company</span>", "", "An agricultural trading house built over eighteen years", "Merriment Industries started in 2008 as a two-person pulses desk in Mumbai. Today we source, process and export six commodity divisions to 42 countries, with our own processing plants and sales offices on three continents.",
      `<div class="phero-meta"><div><b class="num">340</b><span>employees</span></div><div><b class="num">5</b><span>offices</span></div><div><b class="num">2</b><span>processing plants</span></div><div><b class="num">42</b><span>export markets</span></div></div>`)}
    <section class="sec"><div class="wrap split">
      <div>
        <span class="eyebrow">Who we are</span>
        <h2>Trader, processor and exporter under one roof.</h2>
        <p class="lede">We control each step that affects quality: buying at origin, cleaning and sorting, testing, packing and booking freight. That keeps our specifications consistent from one container to the next, and gives buyers one company to hold accountable.</p>
        <ul class="checks">
          <li>${I.check}<span>Mission: to be the most dependable source of Indian agricultural produce for professional buyers.</span></li>
          <li>${I.check}<span>Values: accuracy in every specification, fairness to growers, and plain dealing with buyers.</span></li>
        </ul>
      </div>
      <div>
        <span class="eyebrow">History</span>
        <div class="timeline" style="margin-top:24px">${TIMELINE.map((t) => `<div class="tl"><b>${t[0]}</b><p>${t[1]}</p></div>`).join("")}</div>
      </div>
    </div></section>
    <section class="sec sec-alt"><div class="wrap">
      ${secHead("Infrastructure", "Facilities we own and operate.", "")}
      <div class="cards">
        <div class="card"><span class="card-icon">${I.farm}</span><h3>Indore processing unit</h3><p>Cleaning, destoning, gravity separation and Sortex lines for pulses and grains. 120 MT per day. 18,000 MT warehousing.</p><span class="mono">BRCGS AA · ISO 22000</span></div>
        <div class="card"><span class="card-icon">${I.farm}</span><h3>Mundra seed &amp; spice plant</h3><p>Sesame hulling, spice cleaning, grinding and steam sterilisation, 8 km from Mundra port. 60 MT per day.</p><span class="mono">FSSC 22000 · Organic</span></div>
        <div class="card"><span class="card-icon">${I.lab}</span><h3>Quality laboratory</h3><p>HPLC, moisture analysers, microbiology lab and retained-sample store. Staffed by eight food scientists.</p><span class="mono">ISO/IEC 17025 in progress</span></div>
        <div class="card"><span class="card-icon">${I.water}</span><h3>Nashik pack-house</h3><p>Pre-cooling and cold storage for 1,200 MT of fresh produce, under contract with a GlobalG.A.P. operator.</p><span class="mono">GlobalG.A.P. · APEDA</span></div>
        <div class="card"><span class="card-icon">${I.box}</span><h3>Rotterdam DAP warehouse</h3><p>Bonded storage for European buyers who prefer smaller, more frequent call-offs on DAP terms.</p><span class="mono">Third-party, bonded</span></div>
        <div class="card"><span class="card-icon">${I.globe}</span><h3>Sales offices</h3><p>Dubai, Rotterdam and Singapore teams handle contracts and after-sales in their local time zone.</p><span class="mono">MEA · EU · APAC</span></div>
      </div>
    </div></section>
    <section class="sec"><div class="wrap">
      ${secHead("Leadership", "The people accountable for your contracts.", "")}
      <div class="people">${LEADERS.map((l) => `<div class="person"><span class="avatar" aria-hidden="true">${l.name.split(" ").filter((w) => !w.endsWith(".")).map((w) => w[0]).slice(0, 2).join("")}</span><div><h3>${l.name}</h3><div class="role">${l.role}</div><p>${l.note}</p></div></div>`).join("")}</div>
    </div></section>
    <section class="sec sec-alt" id="sec-offices"><div class="wrap">
      ${secHead("Offices", "Five locations, three continents.", "")}
      ${officeCards()}
    </div></section>
    ${ctaBand()}`;

  const officeCards = () => `<div class="offices">${OFFICES.map((o) => `<div class="office"><h3>${o.city}</h3><span class="role">${o.role}</span><address>${o.addr}</address><small>${o.tz}</small></div>`).join("")}</div>`;

  /* --- Insights --- */
  views.insights = () => `
    ${phero("<span>Insights</span>", "", "Market insights", "Crop reports, logistics updates and regulatory briefings from our trade desk, for buyers planning their purchases.")}
    <section class="sec-tight"><div class="wrap">
      <div class="article-list">${INSIGHTS.map((a) => `
        <article class="article">
          <div class="article-meta"><span class="chip plain">${a.tag}</span><time datetime="${a.date}">${fmtDate(a.date)}</time><span>${a.read} read</span></div>
          <div>
            <h3>${esc(a.title)}</h3>
            <p>${esc(a.sum)}</p>
            <details><summary>Read the briefing ${I.arrow.replace("<svg", '<svg width="15" height="15"')}</summary>${a.body.map((b) => `<p>${esc(b)}</p>`).join("")}</details>
          </div>
        </article>`).join("")}
      </div>
    </div></section>
    ${ctaBand("Get briefings by email", "One short email every two weeks with crop updates and price direction for the products you buy. Subscribe in the footer.")}`;

  /* --- Careers --- */
  views.careers = () => `
    ${phero("<span>Careers</span>", "", "Careers at Merriment", "We hire traders, food scientists, agronomists and logistics specialists who take accuracy seriously. 340 people across India, the UAE, the Netherlands and Singapore.")}
    <section class="sec"><div class="wrap split">
      <div>
        <span class="eyebrow">Working here</span>
        <h2>What we offer.</h2>
        <ul class="checks">
          <li>${I.check}<span>Structured trainee programme for graduates in agriculture, food technology and international business</span></li>
          <li>${I.check}<span>Exposure to origin, processing and international markets in your first two years</span></li>
          <li>${I.check}<span>Health insurance for employees and families, and annual performance bonus</span></li>
          <li>${I.check}<span>Internal moves between our India, Dubai, Rotterdam and Singapore offices</span></li>
        </ul>
      </div>
      <div>
        <span class="eyebrow">Open positions</span>
        <div class="jobs" style="margin-top:20px">${JOBS.map((j) => `<div class="job"><b>${j.title}</b><span>${j.place}</span><span class="type">${j.type}</span></div>`).join("")}</div>
        <p style="margin-top:16px;color:var(--fg-muted);font-size:14.5px">Send your CV and the role title to <b style="user-select:all">careers@merriment-industries.com</b>.</p>
      </div>
    </div></section>`;

  /* --- Contact / RFQ --- */
  views.contact = (sub) => {
    const type = sub === "catalogue" ? "catalogue" : "quote";
    return `
    ${phero("<span>Contact</span>", "", "Request a quote", "Tell us the product, quantity, packing and destination port. The trade desk replies with an indicative offer within one working day.")}
    <section class="sec-tight"><div class="wrap split split-60">
      <div class="form-card" id="rfqCard">
        <form class="form" id="rfq" novalidate>
          <fieldset>
            <legend>Enquiry type</legend>
            <div class="radios">
              <label><input type="radio" name="type" value="quote" ${type === "quote" ? "checked" : ""}> Price quotation</label>
              <label><input type="radio" name="type" value="samples"> Samples</label>
              <label><input type="radio" name="type" value="catalogue" ${type === "catalogue" ? "checked" : ""}> Product catalogue</label>
              <label><input type="radio" name="type" value="contract"> Annual contract</label>
            </div>
          </fieldset>
          <fieldset>
            <legend>Products</legend>
            <div class="enq-list" id="enqList"></div>
            <div class="row">
              <div class="field"><label for="addProduct">Add a product</label>
                <select id="addProduct"><option value="">Select a product…</option>${[...new Set(RANGE.map((p) => p.cat))].map((cat) => `<optgroup label="${cat}">${RANGE.filter((p) => p.cat === cat).map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</optgroup>`).join("")}</select>
              </div>
              <div class="field"><label for="packing">Packing <span class="opt">(optional)</span></label><input id="packing" placeholder="e.g. 25 kg PP bags, private label"></div>
            </div>
          </fieldset>
          <fieldset>
            <legend>Shipment</legend>
            <div class="row row-3">
              <div class="field"><label for="incoterm">Incoterm</label><select id="incoterm"><option>CIF</option><option>CFR</option><option>FOB</option><option>DAP</option><option>Not sure</option></select></div>
              <div class="field"><label for="port">Destination port</label><input id="port" placeholder="e.g. Jebel Ali" required><span class="err">Enter the destination port.</span></div>
              <div class="field"><label for="window">Shipment month</label><input id="window" placeholder="e.g. Dec 2026"></div>
            </div>
          </fieldset>
          <fieldset>
            <legend>Your details</legend>
            <div class="row">
              <div class="field"><label for="name">Full name</label><input id="name" autocomplete="name" required><span class="err">Enter your name.</span></div>
              <div class="field"><label for="company">Company</label><input id="company" autocomplete="organization" required><span class="err">Enter your company name.</span></div>
            </div>
            <div class="row">
              <div class="field"><label for="email">Work email</label><input id="email" type="email" autocomplete="email" required><span class="err">Enter a valid email address.</span></div>
              <div class="field"><label for="phone">Phone / WhatsApp <span class="opt">(optional)</span></label><input id="phone" type="tel" autocomplete="tel"></div>
            </div>
            <div class="row">
              <div class="field"><label for="country">Country</label><input id="country" autocomplete="country-name" required><span class="err">Enter your country.</span></div>
              <div class="field"><label for="btype">Business type</label><select id="btype"><option>Importer / distributor</option><option>Wholesaler</option><option>Retail chain</option><option>Food manufacturer</option><option>Trader</option><option>Other</option></select></div>
            </div>
            <div class="field"><label for="msg">Specification or notes <span class="opt">(optional)</span></label><textarea id="msg" placeholder="Grade, moisture, count, certifications, payment terms, annual volume"></textarea></div>
          </fieldset>
          <label class="consent"><input type="checkbox" id="consent" required> <span>I agree that Merriment Industries may contact me about this enquiry and process my details under its privacy policy.</span></label>
          <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button class="btn btn-primary" type="submit">Send enquiry ${I.arrow}</button><span style="font-size:13px;color:var(--fg-muted)">Reply within one working day.</span></div>
        </form>
      </div>
      <aside class="contact-aside">
        <div class="desk">
          <h3>Trade desk, Mumbai</h3>
          <p>Contracts, prices and shipment updates. Monday to Saturday, 09:00–19:00 IST.</p>
          <div class="desk-row"><small>Email</small><span>trade@merriment-industries.com<button class="copy" data-copy="trade@merriment-industries.com">Copy</button></span></div>
          <div class="desk-row"><small>Phone</small><span>+91 22 4000 7100<button class="copy" data-copy="+91 22 4000 7100">Copy</button></span></div>
          <div class="desk-row"><small>WhatsApp Business</small><span>+91 98200 07100<button class="copy" data-copy="+91 98200 07100">Copy</button></span></div>
        </div>
        <div class="panel">
          <h3>Regional sales</h3>
          <dl class="kv">
            <dt>Middle East &amp; Africa</dt><dd>dubai@merriment-industries.com</dd>
            <dt>Europe &amp; UK</dt><dd>eu@merriment-industries.com</dd>
            <dt>Asia-Pacific</dt><dd>sg@merriment-industries.com</dd>
            <dt>Quality &amp; certificates</dt><dd>qa@merriment-industries.com</dd>
          </dl>
        </div>
      </aside>
    </div></section>
    <section class="sec sec-alt"><div class="wrap">
      ${secHead("Offices", "Visit us.", "Meetings by appointment. Samples can be reviewed at Mumbai, Dubai and Rotterdam.")}
      ${officeCards()}
    </div></section>
    <section class="sec"><div class="wrap split">
      <div><span class="eyebrow">FAQ</span><h2>Questions buyers ask first.</h2><p class="lede">Can't find the answer? Write to the trade desk and we'll reply the same day.</p></div>
      <div class="faq">${FAQ.map((f) => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join("")}</div>
    </div></section>`;
  };

  function renderEnqList() {
    const box = $("#enqList"); if (!box) return;
    const ids = Object.keys(enquiry);
    box.innerHTML = ids.length ? ids.map((id) => {
      const p = byId(id);
      return `<div class="enq-item"><div><b>${esc(p.name)}</b><small>${esc(p.origin)} · ${esc(p.pack)}</small></div>
        <label class="sr-only" for="qty-${id}">Quantity in MT for ${esc(p.name)}</label>
        <input id="qty-${id}" data-qty="${id}" inputmode="decimal" placeholder="Qty (MT)" value="${esc(enquiry[id])}">
        <button type="button" data-remove="${id}" aria-label="Remove ${esc(p.name)}">${I.x}</button></div>`;
    }).join("") : `<div class="empty" style="padding:22px">No products added yet. Choose from the list below or <a class="link" href="#products">browse the catalogue</a>.</div>`;
  }

  function bindContact() {
    renderEnqList();
    const form = $("#rfq");
    $("#addProduct").addEventListener("change", (e) => {
      const id = e.target.value; if (!id) return;
      if (enquiry[id] === undefined) { enquiry[id] = ""; saveEnquiry(); }
      e.target.value = ""; renderEnqList();
    });
    $("#enqList").addEventListener("click", (e) => {
      const b = e.target.closest("[data-remove]"); if (!b) return;
      delete enquiry[b.dataset.remove]; saveEnquiry(); renderEnqList();
    });
    $("#enqList").addEventListener("input", (e) => {
      const i = e.target.closest("[data-qty]"); if (!i) return;
      enquiry[i.dataset.qty] = i.value; saveEnquiry();
    });
    form.addEventListener("input", (e) => { const f = e.target.closest(".field"); if (f) f.classList.remove("invalid"); });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true, first = null;
      ["port", "name", "company", "email", "country"].forEach((id) => {
        const el = $("#" + id);
        const bad = !el.value.trim() || (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
        el.closest(".field").classList.toggle("invalid", bad);
        el.setAttribute("aria-invalid", bad);
        if (bad) { ok = false; first = first || el; }
      });
      const type = form.querySelector('input[name="type"]:checked').value;
      if (ok && type !== "catalogue" && !Object.keys(enquiry).length) { toast("Add at least one product to your enquiry"); $("#addProduct").focus(); return; }
      if (ok && !$("#consent").checked) { toast("Tick the consent box to send your enquiry"); $("#consent").focus(); return; }
      if (!ok) { first.focus(); return; }
      const ref = `RFQ-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
      const items = Object.keys(enquiry).map((id) => `<li>${esc(byId(id).name)}${enquiry[id] ? ` — ${esc(enquiry[id])} MT` : ""}</li>`).join("");
      $("#rfqCard").innerHTML = `<div class="success" role="status">
        <span class="eyebrow">Enquiry received</span>
        <h2 style="font-size:30px">Thank you, ${esc($("#name").value.trim().split(" ")[0])}.</h2>
        <p class="lede">Your reference is <span class="ref">${ref}</span>. An account manager for ${esc($("#country").value.trim())} will reply to ${esc($("#email").value.trim())} within one working day.</p>
        ${items ? `<ul class="checks">${items.replace(/<li>/g, `<li>${I.check}<span>`).replace(/<\/li>/g, "</span></li>")}</ul>` : ""}
        <p style="font-size:13px;color:var(--fg-muted)">Website preview: this form is not yet connected to the trade desk inbox, so no message has been sent.</p>
        <div><a class="btn btn-line" href="#products">Back to the catalogue</a></div>
      </div>`;
      enquiry = {}; saveEnquiry();
      window.scrollTo({ top: $("#rfqCard").getBoundingClientRect().top + window.scrollY - 120 });
    });
  }

  /* --- Legal --- */
  views.legal = () => `
    ${phero("<span>Legal</span>", "", "Privacy, terms of trade and cookies", "Summary of how we handle buyer data and the general terms that apply to our contracts.")}
    <section class="sec-tight"><div class="wrap"><div class="prose">
      <h2>Privacy</h2>
      <p>We collect the contact and company details you send through this website only to answer your enquiry and manage our trading relationship. We do not sell personal data. You may ask us to correct or delete your data by writing to privacy@merriment-industries.com.</p>
      <h2>Terms of trade</h2>
      <p>Offers on this website are indicative and subject to prior sale and written confirmation. Each sale is governed by the signed sales contract, which states the specification, quantity, price, Incoterm, shipment period, payment terms and dispute resolution. Where applicable, GAFTA or FOSFA standard contract terms apply.</p>
      <h2>Cookies</h2>
      <p>This website stores your enquiry list in your browser so it is kept between visits. It does not use advertising cookies.</p>
    </div></div></section>`;

  views.notfound = () => `
    ${phero("<span>Not found</span>", "", "This page doesn't exist", "The link may be out of date. Use the menu, or go to the product catalogue.")}
    <section class="sec-tight"><div class="wrap"><a class="btn btn-primary" href="#products">Go to the catalogue</a></div></section>`;

const TITLES = { home: "Agricultural import & export", products: "Our products", quality: "Quality & certifications", logistics: "Logistics & trade terms", sustainability: "Sustainability", about: "Company", insights: "Market insights", careers: "Careers", contact: "Request a quote", legal: "Legal" };

export function renderPage(name, sub = "") {
  const view = views[name] || views.notfound;
  return view(sub);
}

export function bindPage(name, sub = "") {
  document.title = `${TITLES[name] || "Not found"} · Merriment Industries`;
  if (name === "contact") bindContact();
  const main = $("#main");
  $$(`[data-add]`, main).forEach((button) => {
    syncAddBtn(button);
    button.onclick = () => toggleEnquiry(button.dataset.add); // not addEventListener: a second bind would toggle twice
  });
  const target = sub && document.getElementById("sec-" + sub);
  if (target) requestAnimationFrame(() => window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 90 }));
  else window.scrollTo({ top: 0 });
}

export function addToEnquiry(id) {
  if (enquiry[id] === undefined) { enquiry[id] = ""; saveEnquiry(); }
}

export function getEnquiryCount() {
  return Object.keys(enquiry).length;
}

export function showToast(message) {
  toast(message);
}

export function handleNewsletterSubmit(event) {
  event.preventDefault();
  const input = event.currentTarget.querySelector("#newsEmail");
  const value = input.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    toast("Enter a valid work email to subscribe");
    input.focus();
    return;
  }
  input.value = "";
  toast(`Subscribed ${value} to market briefings`);
}

function deskStatus() {
  const now = new Date();
  const ist = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
  const h = ist.getHours() + ist.getMinutes() / 60, d = ist.getDay();
  const open = d !== 0 && h >= 9 && h < 19;
  const hh = String(ist.getHours()).padStart(2, "0"), mm = String(ist.getMinutes()).padStart(2, "0");
  const status = $("#deskStatus");
  if (!status) return;
  status.textContent = `Trade desk ${open ? "open" : "closed"} · Mumbai ${hh}:${mm} IST`;
  const dot = $(".util .live-dot");
  if (dot) dot.style.opacity = open ? 1 : .35;
}

export function initializeLegacyBehaviors() {
  updateBasket();
  deskStatus();
  const timer = setInterval(deskStatus, 30000);
  const clickHandler = (event) => {
    const row = event.target.closest("tr[data-href]");
    if (row) { location.hash = row.dataset.href; return; }
    const copyButton = event.target.closest("[data-copy]");
    if (!copyButton) return;
    const value = copyButton.dataset.copy;
    try { navigator.clipboard.writeText(value).then(() => toast(`Copied ${value}`), () => toast(value)); }
    catch (error) { toast(value); }
  };
  const keyHandler = (event) => {
    const row = event.target.closest && event.target.closest("tr[data-href]");
    if (row && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); location.hash = row.dataset.href; }
  };
  document.addEventListener("click", clickHandler);
  document.addEventListener("keydown", keyHandler);
  return () => {
    clearInterval(timer);
    document.removeEventListener("click", clickHandler);
    document.removeEventListener("keydown", keyHandler);
  };
}

