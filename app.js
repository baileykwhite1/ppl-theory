/* UK PPL(A) theory — study app.
   Regulatory content is quoted from the primary sources listed in SOURCES.
   Learning objectives in data/syllabus.js are parsed verbatim from the CAA CAP2090 PDFs. */
'use strict';

/* ============================ configuration ============================ */

const META = {
  '010': { c: 'blue',   book: 'APM 2' },
  '090': { c: 'teal',   book: 'APM 7' },
  '040': { c: 'pink',   book: 'APM 6' },
  '050': { c: 'indigo', book: 'APM 2' },
  '081': { c: 'purple', book: 'APM 4' },
  '020': { c: 'brown',  book: 'APM 4' },
  '060': { c: 'green',  book: 'APM 3' },
  '030': { c: 'orange', book: 'APM 3 + 4' },
  '070': { c: 'red',    book: 'APM 6' }
};

/* Exam orderings. There is no CAA-mandated order, and no sittings limit for a PPL, so this
   is purely about how you want to study. Each plan is a full ordering of the nine subjects
   plus a suggested grouping into study blocks. */
const PLANS = [
  { id: 'blocks', name: 'Study-efficient blocks', tag: 'Recommended',
    desc: 'Pairs subjects that share a book or overlap heavily, so each block is cheaper than the sum of its parts.',
    order: ['010', '090', '040', '050', '081', '020', '060', '030', '070'],
    split: [2, 2, 2, 3],
    titles: ['Ground school foundation', 'The pilot and the sky', 'The aeroplane', 'Cross-country and consolidation'],
    notes: [
      'Schools commonly want Air Law passed before first solo — check what yours requires. Communications is the same paper (subject 090) FRTOL examiners use, so a pass counts both ways.',
      'Human Performance is short and self-contained. Meteorology is long — start it early and sit it once you can read a TAF, METAR and Form 214 cold.',
      'Principles of Flight and Aircraft General Knowledge share a book and overlap heavily. The cheapest pairing in the set.',
      'Navigation and Flight Performance & Planning are what the qualifying cross-country actually tests. Operational Procedures draws on all eight others, so it goes last.'
    ] },
  { id: 'training', name: 'Follow your flight training',
    desc: 'Ordered against the milestones, so each exam lands just before the flying that needs it.',
    order: ['010', '090', '040', '050', '060', '030', '081', '020', '070'],
    split: [2, 2, 2, 2, 1],
    titles: ['Before first solo', 'Before solo navigation', 'Before the qualifying cross-country', 'Consolidation', 'Last'],
    notes: [
      'The two most schools want signed off before they send you solo.',
      'You cannot judge whether to launch without Meteorology, and Human Performance is the shortest paper in the set.',
      'Navigation and Flight Performance & Planning are exactly what the 150 NM qualifying flight tests.',
      'The technical pair, once you have the handling experience to make it concrete.',
      'Operational Procedures draws on all eight others.'
    ] },
  { id: 'quick', name: 'Quick wins first',
    desc: 'Smallest syllabus first. Three passes on the board early is worth a lot when motivation is the constraint.',
    order: ['090', '040', '070', '010', '030', '081', '050', '060', '020'],
    split: [3, 3, 3],
    titles: ['Short papers', 'Middleweight', 'The big three'],
    notes: ['The three smallest learning-objective counts in the set.',
      'Manageable, and Flight Performance & Planning starts paying off in your flight planning.',
      'The heaviest syllabuses, tackled once you have momentum and a working study habit.'] },
  { id: 'heavy', name: 'Heaviest first',
    desc: 'Biggest subjects while enthusiasm is highest, leaving short papers for when you are tired of studying.',
    order: ['020', '060', '050', '081', '030', '010', '070', '040', '090'],
    split: [3, 3, 3],
    titles: ['The big three', 'Middleweight', 'Short papers'],
    notes: ['Aircraft General Knowledge, Navigation and Meteorology are the three largest.',
      'Substantial but not enormous.',
      'Short papers to finish on, when study fatigue has set in.'] },
  { id: 'custom', name: 'My own order',
    desc: 'Arrange the nine however you like. Useful if your school runs ground school in a fixed sequence.',
    order: ['010', '090', '040', '050', '081', '020', '060', '030', '070'],
    split: [3, 3, 3],
    titles: ['First three', 'Next three', 'Last three'],
    notes: ['', '', ''] }
];

const planById = id => PLANS.find(p => p.id === id) || PLANS[0];
function activePlan() { return planById(S.planId || 'blocks'); }
/** The nine subject codes in the order this profile has chosen. */
function planOrder() {
  const p = activePlan();
  if (p.id === 'custom' && Array.isArray(S.customOrder) && S.customOrder.length === 9) return S.customOrder.slice();
  return p.order.slice();
}
/** Chunk the ordering into the plan's study blocks. */
function planBlocks() {
  const p = activePlan(), order = planOrder(), out = [];
  let i = 0;
  p.split.forEach((n, gi) => {
    out.push({ no: gi + 1, title: p.titles[gi], why: p.notes[gi], subs: order.slice(i, i + n) });
    i += n;
  });
  if (i < order.length) out.push({ no: out.length + 1, title: 'Remaining', why: '', subs: order.slice(i) });
  return out;
}
const blockOf = code => {
  const b = planBlocks().find(x => x.subs.indexOf(code) >= 0);
  return b ? b.no : 1;
};
const posOf = code => planOrder().indexOf(code) + 1;

const BOOKS = {
  '010': ['APM 2', 'Aviation Law &amp; Meteorology', '17th revised ed., Feb 2025'],
  '050': ['APM 2', 'Aviation Law &amp; Meteorology', '17th revised ed., Feb 2025'],
  '060': ['APM 3', 'Air Navigation', '9th ed., revised Jun 2025'],
  '030': ['APM 3 + 4', 'Air Navigation (flight planning); The Aeroplane Technical (mass &amp; balance, performance)', 'APM 3 9th ed. 2025; APM 4 reprint Jan 2025'],
  '020': ['APM 4', 'The Aeroplane Technical — airframe, engines, systems, airworthiness', 'Reprint Jan 2025'],
  '081': ['APM 4', 'The Aeroplane Technical — Principles of Flight', 'Reprint Jan 2025'],
  '040': ['APM 6', 'Human Performance &amp; Operational Procedures', '6th ed., Nov 2022 (reprint 2024)'],
  '070': ['APM 6', 'Human Performance &amp; Operational Procedures', '6th ed., Nov 2022 (reprint 2024)'],
  '090': ['APM 7', 'Communications', 'Current edition — check Pooleys before buying']
};

const RULES = [
  { h: 'Nine subjects', cite: 'FCL.215',
    b: 'Five common — Air Law, Human Performance, Meteorology, Communications, Navigation — plus four specific to aeroplanes: Principles of Flight, Operational Procedures, Flight Performance and Planning, Aircraft General Knowledge.' },
  { h: '75% to pass, no negative marking', cite: 'FCL.025(b)(1)',
    b: 'Wrong answers cost nothing beyond the mark. Never leave a question blank.',
    q: '“A pass in a theoretical knowledge examination paper will be awarded to an applicant achieving at least 75 % of the marks allocated to that paper. No penalty marking shall be applied.”' },
  { h: 'All nine within 18 months of your first attempt', cite: 'FCL.025(b)(2)',
    b: 'The clock starts at the <b>end of the calendar month</b> in which you first attempt any exam. Sit exam one on 20 March and you have until 30 September the following year. This is the deadline that catches people out, because it starts the moment you sit your first paper, however casually.',
    q: '“…if he or she has passed all the required theoretical knowledge examination papers within a period of 18 months counted from the end of the calendar month when the applicant first attempted an examination.”' },
  { h: 'No limit on sittings for a PPL', cite: 'FCL.025(b)(3) and (b)(4)',
    b: 'The six-sittings rule in (b)(3) is written to apply to <b>ATPL theory, CPL and IR</b> applicants only. Point (b)(4), the LAPL/PPL rule, mentions attempts and the 18-month period but <b>no sittings</b>. The CAA also removed the sittings cap from its GA exam procedures in Standards Document 11 version 14, December 2020.',
    q: '“(4) If an applicant for the issue of a light aircraft pilot licence (LAPL) or a private pilot licence (PPL) has failed to pass one of the theoretical knowledge examination papers within four attempts or has failed to pass all papers within the period mentioned in point (b)(2), he or she shall retake the complete set…”' },
  { h: 'Four attempts per paper — a fourth failure wipes everything', cite: 'FCL.025(b)(4) · Standards Doc 11 §11.1.22–36',
    b: 'This, not sittings, is the constraint worth planning around. Before a fourth attempt you must do further training as your school determines. Fail the fourth and the e-Exams system puts you in automatic stand-down, <b>every pass in every subject is void</b>, and you need fresh training plus a CAA release before starting again.',
    q: '“ALL previous examination passes, in ALL subjects currently being sat are rendered null and void by a fourth attempt failure.”' },
  { h: 'One attempt at a given paper per sitting', cite: 'GM1 FCL.025',
    b: 'A sitting is a window of up to ten consecutive days, and each paper may be attempted only once inside it. A resit of the <i>same</i> subject cannot be same-day; different subjects on the same day are fine.',
    q: '“‘Sitting’: a period of time established by the competent authority within which a candidate can take an examination. This period should not exceed 10 consecutive days. Only one attempt at each examination paper is allowed in one sitting.”' },
  { h: 'A completed set is valid for 24 months', cite: 'FCL.025(c)(1)(i)',
    b: 'Counted from the day you complete the last exam. Finishing all nine long before you have the hours is a real risk, not a head start.',
    q: '“The successful completion of the theoretical knowledge examinations will be valid: (i) for the issue of a light aircraft pilot licence or a private pilot licence, for a period of 24 months.”' },
  { h: 'Your school’s recommendation lasts 12 months', cite: 'FCL.025(a)(3)',
    b: 'You may only sit an exam when recommended by your ATO or DTO. Attempt no paper within 12 months of that recommendation and they decide what further training you need.' },
  { h: 'About 120 questions across the whole set', cite: 'AMC1 FCL.215; FCL.235',
    b: 'That is the total across all nine papers, so the papers are short — an average of about thirteen questions each.',
    q: '“The examinations should comprise a total of 120 multiple-choice questions covering all the subjects.”' },
  { h: 'Cheating means a 12-month ban', cite: 'ARA.FCL.300 · Standards Doc 11 §12',
    b: 'A confirmed case is a minimum twelve-month ban from all examinations, and all previously attempted exams are void.' }
];

const PENDING = [
  { h: 'Exam validity 24 → 36 months', cite: 'CAP3212, Jan 2026 — Decision no. 3',
    b: 'The CAA has decided to proceed but it is <b>not in force</b>. The July 2026 Part-FCL rulebook still says 24 months, and implementation needs a legislative change via the DfT plus funding to modify the e-Exam platform.',
    q: '“We will progress with the single period of 36 months for exam validity for the PPL. The timescale is subject to appropriate funding.”' },
  { h: 'A rolling 18-month window, and dropping the four-failures rule', cite: 'CAP3212 §2.1–2.2',
    b: 'Both were floated in the 2024 consultation, but the CAA judged a rolling window too complex and replaced the package with the single 36-month validity. Treat the fixed 18-month window and the four-attempt limit as fully live.' },
  { h: 'Fewer exams — for the instrument rating, not the PPL', cite: 'CAP3212 §5.1–5.7',
    b: 'The consultation talk of consolidating subjects concerns the Competency Based Instrument Rating. There is no CAA decision to reduce the PPL from nine subjects.' }
];

const UNKNOWNS = [
  { h: 'Per-subject question counts and time limits',
    b: 'The CAA does not publish these. Part-FCL gives only the ~120-question total, and Standards Document 11 tells the Ground Examiner to confirm “the time limits and number of questions” to you verbally before each paper. Figures circulating on study sites are <b>not CAA-published</b> and are deliberately omitted here. Ask your Ground Examiner.' },
  { h: 'CAP2090 learning objectives date from January 2020',
    b: 'All nine are version 1, January 2020 (Principles of Flight carries no version line). They remain the current published objectives but are six years old — where one conflicts with current law, the law wins.' },
  { h: 'This app’s articles and questions are mine, not the CAA’s',
    b: 'The learning objectives are verbatim CAA. The articles, quiz questions and flashcards were written for this app and are a study aid, not an official question bank. Regulatory figures in them were checked against the primary sources on the Reference tab.' }
];

const SOURCES = [
  { t: 'UK Regulation (EU) No. 1178/2011 Annex I Part-FCL', m: 'CAA Aviation Regulation Library · page footers dated July 2026 · FCL.025 pp. 80–82, FCL.215 p. 144, FCL.205.A/FCL.210.A p. 218, FCL.740.A pp. 963–964, MED.A.045 p. 1581', u: 'https://regulatorylibrary.caa.co.uk/1178-2011-PDF/PDF.pdf' },
  { t: 'UK Regulation (EU) No. 923/2012 — Rules of the Air (SERA)', m: 'CAA Aviation Regulation Library · page footers dated August 2024 · SERA.5001 Table S5-1, SERA.5005, SERA.13001, Appendices III and IV', u: 'https://regulatorylibrary.caa.co.uk/923-2012-PDF/PDF.pdf' },
  { t: 'CAA Standards Document 11, Revision 15 (May 2022)', m: 'Procedures and conduct for all GA Theoretical Knowledge Examinations — source for the 75% briefing, the four-attempt consequences and the Dec 2020 removal of the sittings cap', u: 'https://www.caa.co.uk/publication/download/12697' },
  { t: 'Private pilot licence for aeroplanes — CAA guidance', m: 'Lists the nine subjects and confirms the 24-month validity is still current', u: 'https://www.caa.co.uk/general-aviation/pilot-licences/aeroplanes/private-pilot-licence-for-aeroplanes/' },
  { t: 'GA Theoretical Knowledge e-Exams — CAA', m: 'Index of the nine CAP2090 learning-objective documents', u: 'https://www.caa.co.uk/general-aviation/pilot-training-organisations/ga-theoretical-knowledge-e-exams/' },
  { t: 'CAP3212 — GA Pilot Licensing Review “Wave 2” Consultation Response', m: 'Published January 2026 · 560 responses · Decision no. 3 covers exam validity', u: 'https://www.caa.co.uk/publication/download/26763' },
  { t: 'Pooleys Air Pilot’s Manual product pages', m: 'Volume and edition dates read from the publisher’s own pages, September 2026', u: 'https://www.pooleys.com/shop/pooleys-air-pilot-publishing/air-pilots-manual-volumes-1-4-6-7-for-ppl-a-books/' }
];

const STATUSES = [['none', 'Not started'], ['studying', 'Studying'], ['ready', 'Ready to sit'], ['passed', 'Passed']];
const PASS_MARK = 75;
/* AMC1 FCL.215 puts about 120 questions across all nine papers, so a paper is
   roughly a dozen questions. The exact count varies by subject and is not published
   as a single table, so this is labelled as typical wherever it is shown. */
const TYPICAL_PAPER = 12;
const SECS_PER_Q = 90;
/** How many you must get right, and how many you can afford to drop. */
function margin(n) {
  const need = Math.ceil(n * PASS_MARK / 100);
  return { need: need, spare: n - need };
}
const NEW_CARDS_PER_DAY = 20;

/* ============================ state ============================ */

/* Progress is per-profile and stored only in this browser. GitHub Pages serves the app;
   it never receives anything back. Two people on the same device get separate profiles;
   the same person on two devices gets two independent sets unless they export and import. */

const PKEY = 'ppl-profiles';
const dataKey = id => 'ppl-v2:' + id;
const blank = () => ({ lo: {}, subj: {}, read: {}, srs: {}, hist: [], d1: '', d2: '',
  newToday: {}, best: {}, stage: '', field: '', wx: '', planId: 'blocks', customOrder: null,
  wrong: {}, seen: {}, flights: [],
  /* progress layer — see POINTS below. pts is per-day so the week chart and the
     leaderboard-free streak can both be read off it; days is kept separately because
     a day you studied but earned nothing is still a day you studied. */
  pts: {}, days: {}, qbest: {}, badges: {}, passBonus: {}, fast: 0,
  /* Scheduling for QUESTIONS, separate from srs because a card key and a question
     key are both "code:index" and would collide. */
  qsrs: {} });

let P;   // { list: [{id, name}], active: id, theme }
let S;   // the active profile's progress

function readJSON(k, dflt) {
  try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? dflt : v; }
  catch (e) { return dflt; }
}
function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
const newId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

let LEGACY = null;   // progress found from the single-user version, offered on the setup screen

function loadProfiles() {
  P = readJSON(PKEY, null);
  if (!P || !Array.isArray(P.list)) P = { list: [], active: '', theme: '' };
  if (!P.list.length) {
    const l = readJSON('ppl-v2', null) || readJSON('ppl-theory-v1', null);
    LEGACY = (l && typeof l === 'object' && (l.lo || l.subj || l.srs || l.read)) ? l : null;
    if (LEGACY && LEGACY.theme) P.theme = LEGACY.theme;
  }
  if (P.list.length && !P.list.some(p => p.id === P.active)) P.active = P.list[0].id;
}
/** True until at least one profile exists. */
const needsSetup = () => !P.list.length;
/** Accept either app version's shape. */
function migrate(old) {
  const s = blank();
  Object.assign(s.lo, old.lo || {});
  Object.entries(old.subj || {}).forEach(([k, v]) => s.subj[k] = Object.assign({}, v));
  Object.assign(s.read, old.read || {}); Object.assign(s.srs, old.srs || {});
  Object.assign(s.newToday, old.newToday || {}); Object.assign(s.best, old.best || {});
  Object.assign(s.wrong, old.wrong || {}); Object.assign(s.seen, old.seen || {});
  /* The progress layer. These have to be named here: the catch-all below only
     copies keys blank() does NOT already define, so anything added to blank()
     and not copied here is silently dropped on import — which is the exact bug
     the comment under that loop is about. */
  Object.assign(s.pts, old.pts || {}); Object.assign(s.days, old.days || {});
  Object.assign(s.qbest, old.qbest || {}); Object.assign(s.badges, old.badges || {});
  Object.assign(s.passBonus, old.passBonus || {});
  Object.assign(s.qsrs, old.qsrs || {});
  if (typeof old.fast === 'number') s.fast = old.fast;
  if (Array.isArray(old.flights)) s.flights = old.flights.slice();
  s.hist = old.hist || []; s.d1 = old.d1 || ''; s.d2 = old.d2 || '';
  // profile settings — these were silently dropped once, which lost the whole setup
  ['stage', 'field', 'wx', 'planId', 'learnSort', 'medical', 'medClass'].forEach(k => {
    if (old[k]) s[k] = old[k];
  });
  if (Array.isArray(old.customOrder) && old.customOrder.length === 9) s.customOrder = old.customOrder.slice();
  if (Array.isArray(old.cardSubs)) s.cardSubs = old.cardSubs.slice();
  // Anything else the file carries is copied verbatim. A whitelist silently drops new
  // fields the day they are added, which is exactly how the setup got lost before.
  Object.keys(old).forEach(k => {
    if (k in s) return;
    const v = old[k];
    if (v == null || typeof v === 'function') return;
    s[k] = (typeof v === 'object') ? JSON.parse(JSON.stringify(v)) : v;
  });
  return s;
}
function loadState() { S = P.active ? Object.assign(blank(), readJSON(dataKey(P.active), {})) : blank(); }

const activeName = () => (P.list.find(p => p.id === P.active) || { name: '?' }).name;
const initials = n => n.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';

let saveTimer = null;
let QCLK = null;          // exam-mode clock interval
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 120);
  if (typeof syncSoon === 'function') syncSoon();   // defined later in the file
}
function flush() { clearTimeout(saveTimer); if (P.active) writeJSON(dataKey(P.active), S); }
function saveProfiles() { writeJSON(PKEY, P); }

function switchProfile(id) {
  flush();
  P.active = id; saveProfiles();
  loadState();
  tab('home');
}
function uniqueName(name) {
  let n = name.trim().slice(0, 24) || 'Imported';
  if (!P.list.some(p => p.name.toLowerCase() === n.toLowerCase())) return n;
  for (let i = 2; ; i++) {
    const c = n + ' ' + i;
    if (!P.list.some(p => p.name.toLowerCase() === c.toLowerCase())) return c;
  }
}
function addProfile(name, data) {
  const first = !P.list.length;
  const id = newId();
  P.list.push({ id: id, name: uniqueName(name) });
  saveProfiles();
  writeJSON(dataKey(id), data ? migrate(data) : blank());
  if (first) LEGACY = null;
  switchProfile(id);            // flushes the outgoing profile, then loads this one
  return id;
}
function deleteProfile(id) {
  P.list = P.list.filter(p => p.id !== id);
  try { localStorage.removeItem(dataKey(id)); } catch (e) {}
  // deleting the last profile is allowed: it drops you back to first-run setup
  P.active = P.list.length ? (P.active === id ? P.list[0].id : P.active) : '';
  saveProfiles(); loadState();
}

loadProfiles();
loadState();

const sub = c => (S.subj[c] = Object.assign({ st: 'none', att: 0, score: '', date: '', booked: '' }, S.subj[c]));

/* The 18- and 24-month clocks used to depend on two dates typed by hand, which meant the
   app's most important safety feature stayed silent for anyone who recorded pass dates
   per subject instead. Both are now derived from the exam record unless overridden. */

/** Exams with a future booking, soonest first. */
function upcoming() {
  const t = today();
  return SUBJECTS.map(x => ({ s: x, b: sub(x.code).booked }))
    .filter(o => o.b && sub(o.s.code).st !== 'passed' &&
                 new Date(o.b + 'T00:00:00').getTime() >= t)
    .sort((a, b) => a.b.localeCompare(b.b));
}
const daysUntil = iso => daysTo(new Date(iso + 'T00:00:00'));

/** Every pass date recorded against a subject, sorted. */
function recordedDates() {
  return SUBJECTS.map(x => sub(x.code).date).filter(Boolean).sort();
}
/** Earliest recorded pass — a lower bound on when the clock really started. */
function autoD1() { const d = recordedDates(); return d.length ? d[0] : ''; }
/** Latest recorded pass, but only once all nine are actually passed. */
function autoD2() {
  if (passed() < 9) return '';
  const d = SUBJECTS.filter(x => sub(x.code).st === 'passed').map(x => sub(x.code).date).filter(Boolean).sort();
  return d.length === 9 ? d[8] : '';
}
const getD1 = () => S.d1 || autoD1();
const getD2 = () => S.d2 || autoD2();
const d1IsDerived = () => !S.d1 && !!autoD1();
const d2IsDerived = () => !S.d2 && !!autoD2();

/* ============================ helpers ============================ */

const $ = s => document.querySelector(s);
const APP = $('#app');
const SUBJECTS = window.SYLLABUS.slice().sort((a, b) => a.code.localeCompare(b.code));
const SC = window.SC;
const byCode = {}; SUBJECTS.forEach(s => byCode[s.code] = s);

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const allLO = s => s.groups.reduce((a, g) => a + g.items.length, 0);
/**
 * Questions you have answered and are not currently getting wrong. S.wrong is
 * decremented when you later get one right, so this tracks what you can actually
 * do now rather than what you have merely been shown.
 */
function mastery(codes) {
  const all = bank(codes || SUBJECTS.map(x => x.code));
  let done = 0;
  all.forEach(q => { const k = qKey(q); if (S.seen[k] && !S.wrong[k]) done++; });
  return { done: done, total: all.length };
}
const doneLO = s => s.groups.reduce((a, g) => a + g.items.filter(i => S.lo[i.c]).length, 0);
const pctLO = s => Math.round(doneLO(s) / Math.max(1, allLO(s)) * 100);
/* Which articles claim to cover a given syllabus group. The tags are hand-assigned on
   each article, and they are group-level: a tag says "this article covers part of that
   group", not that every objective under it is taught. Used to link the checklist to
   the reading, which is the only thing the tags are good enough to do. */
const artsForLO = (() => {
  const map = {};
  SUBJECTS.forEach(s => (SC[s.code] ? SC[s.code].articles : []).forEach(a => {
    (a.tags || []).forEach(t => (map[t] = map[t] || []).push({ code: s.code, id: a.id, title: a.title }));
  }));
  return g => map[g] || [];
})();

const arts = c => (SC[c] && SC[c].articles) || [];
const readCount = c => arts(c).filter(a => S.read[a.id]).length;
const passed = () => SUBJECTS.filter(s => sub(s.code).st === 'passed').length;

const DAY = 864e5;
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
const fmt = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const daysTo = d => Math.ceil((d - today()) / DAY);
/* Local calendar date, not the UTC one. toISOString() would key a BST evening to
   the next day and, worse, disagree with a key taken from local midnight — which
   is how the streak and the week chart are counted. One function for both. */
const dayKey = t => {
  const d = new Date(t);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')
    + '-' + String(d.getDate()).padStart(2, '0');
};
const todayKey = () => dayKey(Date.now());

/** 18 months counted from the END of the calendar month of the first attempt. */
function deadline18(iso) {
  if (!iso) return null;
  const d = new Date(iso + 'T00:00:00');
  return isNaN(d) ? null : new Date(d.getFullYear(), d.getMonth() + 19, 0);
}
/** 24 months from the day the last exam was passed. */
function deadline24(iso) {
  if (!iso) return null;
  const d = new Date(iso + 'T00:00:00');
  return isNaN(d) ? null : new Date(d.getFullYear(), d.getMonth() + 24, d.getDate());
}

function ring(pct, size, col, w) {
  const r = (size - (w || 5)) / 2, c = 2 * Math.PI * r;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="var(--fill)" stroke-width="${w || 5}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="var(--${col || 'blue'})"
      stroke-width="${w || 5}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/>
  </svg>`;
}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ======================= points, levels, streak =======================
   A progress layer that sits BESIDE the course-progress ring, never inside it.
   The ring is weighted on evidence — articles read, questions currently answered
   right. Points reward activity, and activity is not knowledge, so the two are
   kept apart on purpose.

   The anti-farming rule is the whole design. Questions are drawn at random from a
   bank of 486, so "first attempt only" (which is what a fixed-quiz app can say)
   would make a ten-question quiz an infinite tap. Instead every question remembers
   the best it has ever paid, and a re-answer banks only the improvement. */

const POINTS = { perCorrect: 10, speedMax: 10, speedGrace: 5, speedWindow: 0.5,
                 passBonus: 50, passMinQ: 12, perCard: 3 };

const LEVELS = [
  { min: 0,    name: 'Trial Lesson',             blurb: 'Everyone starts here.' },
  { min: 150,  name: 'First Lesson',             blurb: 'You have the controls.' },
  { min: 400,  name: 'Circuits',                 blurb: 'Round and round until it is second nature.' },
  { min: 750,  name: 'First Solo',               blurb: 'The seat beside you is empty.' },
  { min: 1250, name: 'Solo Circuits',            blurb: 'Consolidating, on your own.' },
  { min: 2000, name: 'Navigation',               blurb: 'Away from the circuit and across country.' },
  { min: 3000, name: 'Solo Cross-Country',       blurb: 'Your own flight plan, your own decisions.' },
  { min: 4200, name: 'Qualifying Cross-Country', blurb: '150 NM, two away landings.' },
  { min: 5700, name: 'Skill Test',               blurb: 'Everything, on one flight.' },
  { min: 7500, name: 'Licence Issued',           blurb: 'Nine exams and a skill test behind you.' }
];

/* 486 questions at 20 each, plus nine 50-point passes, is 10,170 if every single
   one is answered correctly and instantly. Realistically nearer 7,700, which is
   why the top rung sits at 7,500 and flashcards carry you over it. */
/* These three take an optional state so another profile can be read without
   swapping the global S out from under everything that writes to it. */
const totalPts = st => { const d = (st || S).pts || {};
  return Object.keys(d).reduce((a, k) => a + (d[k] || 0), 0); };

function levelOf(p) {
  let i = 0;
  LEVELS.forEach((l, n) => { if (p >= l.min) i = n; });
  return { level: LEVELS[i], next: LEVELS[i + 1] || null, i: i };
}

/** Points into today's bucket. Everything that pays goes through here. */
function bankPts(n) {
  if (!n) return 0;
  const k = todayKey();
  S.pts[k] = (S.pts[k] || 0) + n;
  return n;
}
/** A day you did something, whether or not it paid. The streak counts these. */
function markDay() { S.days[todayKey()] = 1; }

/** Consecutive days up to today (or yesterday, so an unstudied today is not a break). */
function streak(st) {
  const d = (st || S).days || {};
  let n = 0, t = today();
  if (!d[dayKey(t)]) t -= DAY;              // today still to come — count back from yesterday
  while (d[dayKey(t)]) { n++; t -= DAY; }
  return n;
}

/** Points for the last 7 days, oldest first, for the home chart. */
function weekPts(st) {
  const pts = (st || S).pts || {};
  const out = [], t = today();
  for (let i = 6; i >= 0; i--) {
    const d = t - i * DAY;
    out.push({ d: d, p: pts[dayKey(d)] || 0 });
  }
  return out;
}

/* Full bonus inside the grace, then falling away steeply to nothing by the time
   half the question's clock has gone. */
function speedBonus(leftShare, secs) {
  const elapsed = (1 - leftShare) * secs,
        grace = POINTS.speedGrace, end = secs * POINTS.speedWindow;
  if (elapsed <= grace) return POINTS.speedMax;
  if (elapsed >= end || end <= grace) return 0;
  const k = (end - elapsed) / (end - grace);
  return Math.round(POINTS.speedMax * k * k);
}

/**
 * Score one answered question and bank the improvement over this question's best.
 * `leftShare` is null outside timed mode, which simply means no speed bonus.
 * Returns what was actually added, plus the parts, for the result screen.
 */
function awardQuestion(q, correct, leftShare, secs) {
  markDay();
  const k = qKey(q);
  let worth = 0, speed = 0;
  if (correct) {
    speed = leftShare == null ? 0 : speedBonus(leftShare, secs);
    worth = POINTS.perCorrect + speed;
    if (speed === POINTS.speedMax) S.fast = (S.fast || 0) + 1;
  }
  const had = S.qbest[k] || 0;
  const gain = Math.max(0, worth - had);
  if (worth > had) S.qbest[k] = worth;
  bankPts(gain);
  return { gain: gain, worth: worth, speed: speed, had: had, repeat: had > 0 };
}

/** One card pays once per day however many times "Again" pushes it back round. */
function awardCard(key) {
  markDay();
  const k = todayKey() + '|' + key;
  if (S.qbest[k]) return 0;
  S.qbest[k] = 1;
  return bankPts(POINTS.perCard);
}

/** The first time a subject is passed on a paper long enough to mean it. */
function awardPass(code, n) {
  if (n < POINTS.passMinQ || S.passBonus[code]) return 0;
  S.passBonus[code] = todayKey();
  return bankPts(POINTS.passBonus);
}

/**
 * Everyone's standing, read straight off each saved profile. Nothing here writes,
 * and the active profile is read from S so it includes anything not yet flushed.
 */
function allStandings() {
  return P.list.map(pr => {
    const st = pr.id === P.active ? S : readJSON(dataKey(pr.id), blank());
    const pts = totalPts(st);
    return { id: pr.id, name: pr.name, me: pr.id === P.active,
             pts: pts, level: levelOf(pts).level, streak: streak(st),
             week: weekPts(st).reduce((a, d) => a + d.p, 0),
             badges: Object.keys(st.badges || {}).length,
             passed: SUBJECTS.filter(x => ((st.subj || {})[x.code] || {}).st === 'passed').length };
  }).sort((a, b) => b.pts - a.pts);
}

const BADGES = [
  { id: 'first-pass',  icon: '&#129351;', name: 'First Pass',        how: 'Pass any quiz' },
  { id: 'clean-sheet', icon: '&#127919;', name: 'Clean Sheet',       how: '100% on a quiz of twelve or more' },
  { id: 'roll-7',      icon: '&#128293;', name: 'On a Roll',         how: 'Study seven days running' },
  { id: 'roll-30',     icon: '&#128197;', name: 'Month in the Books', how: 'Thirty days running' },
  { id: 'quick',       icon: '&#9889;',   name: 'Quick Thinking',    how: 'Ten answers at the full speed bonus' },
  { id: 'loose-ends',  icon: '&#129529;', name: 'No Loose Ends',     how: 'Nothing left in the wrong-answer pile' },
  /* Milestones are counted in exams passed rather than exam blocks: block membership
     depends on which study plan is active, so a block badge would change meaning
     the day you switched plan or reordered the subjects. */
  { id: 'five-down',   icon: '&#129517;', name: 'Over the Hump',     how: 'Five of the nine exams passed' },
  { id: 'all-nine',    icon: '&#127941;', name: 'All Nine',          how: 'Every exam passed' }
];

/**
 * Re-checks every badge against the current state and returns any newly earned,
 * so the result screen can announce them. Idempotent: a badge keeps the date it
 * was first earned, and a broken streak never takes one back.
 */
function checkBadges(ev) {
  ev = ev || {};
  const st = streak(), got = [];
  const give = id => {
    if (S.badges[id]) return;
    S.badges[id] = todayKey();
    got.push(BADGES.find(b => b.id === id));
  };
  if (ev.passed) give('first-pass');
  if (ev.pct === 100 && ev.n >= POINTS.passMinQ) give('clean-sheet');
  if (st >= 7) give('roll-7');
  if (st >= 30) give('roll-30');
  if ((S.fast || 0) >= 10) give('quick');
  if (Object.keys(S.wrong).length === 0 && Object.keys(S.seen).length >= 100) give('loose-ends');
  if (passed() >= 5) give('five-down');
  if (passed() === 9) give('all-nine');
  return got.filter(Boolean);
}

/* ============================ router ============================ */

const TABS = ['home', 'learn', 'quiz', 'cards', 'plan', 'profiles'];
let stack = [{ v: 'home' }];
const VIEWS = {};

function go(v, p) { stack.push({ v: v, p: p }); render(); }
function back() { if (stack.length > 1) { stack.pop(); render(); } }
function tab(v) { stack = [{ v: v }]; render(); }

const SETUP_OK = { welcome: 1, importfile: 1 };   // views allowed before any profile exists

function render() {
  if (needsSetup() && !SETUP_OK[stack[stack.length - 1].v]) stack = [{ v: 'welcome' }];
  const setup = needsSetup();
  document.getElementById('tabs').hidden = setup;
  APP.style.paddingBottom = setup ? '40px' : '';
  const top = stack[stack.length - 1];
  APP.scrollTop = 0;
  APP.innerHTML = '';
  // any countdown belongs to the view that drew it; the next view starts its own
  qtClear();
  VIEWS[top.v](top.p || {});
  const root = TABS.indexOf(stack[0].v) >= 0 ? stack[0].v : 'home';
  document.querySelectorAll('#tabs button').forEach(b =>
    b.setAttribute('aria-selected', b.dataset.v === root));
  layoutBlocks(top.v);
  mountMaps();
  window.scrollTo(0, 0);
}

/* Views that must stay a single column however wide the window: long prose, and
   anything where you are meant to be looking at exactly one thing. */
const ONE_COL = ['article', 'quizrun', 'quizres', 'quizreview', 'cardrun', 'welcome',
                 'nameentry', 'importfile', 'search', 'logedit', 'reorder'];

/**
 * Views emit a flat stream of headings and blocks, which is right on a phone and
 * wrong on a desktop — one 1100px-wide list row with its chevron a foot from its
 * label is worse than the narrow column, not better. So group each `h2.sec` with
 * the blocks it introduces, and let those groups flow into two columns on a wide
 * screen. Grouping first is what stops a heading being orphaned at the foot of one
 * column with its list at the head of the next.
 */
function layoutBlocks(view) {
  APP.classList.toggle('wide', ONE_COL.indexOf(view) < 0);
  const kids = [].slice.call(APP.children);
  let i = 0;
  while (i < kids.length && (kids[i].classList.contains('nav') || kids[i].classList.contains('hd'))) i++;
  if (i >= kids.length) return;

  const cols = document.createElement('div');
  cols.className = 'cols';
  APP.insertBefore(cols, kids[i]);

  let blk = null;
  for (let j = i; j < kids.length; j++) {
    const el = kids[j];
    const isSec = el.tagName === 'H2' && el.classList.contains('sec');
    if (isSec || !blk) {
      blk = document.createElement('section');
      blk.className = 'blk' + (isSec && j === 0 ? ' lead' : '');
      cols.appendChild(blk);
    }
    blk.appendChild(el);
    if (!isSec && !blk.querySelector('h2.sec')) blk = null;   // loose block, stands alone
  }

  /* A long list is one tall rounded card that cannot be broken across a column, so
     left alone it fills one column and strands the other. Those span the full width
     instead and split their own rows in two — which lands each row back at roughly
     the width it has on a phone, rather than stretching it. */
  [].forEach.call(cols.children, b => {
    const g = b.querySelector(':scope > .grp');
    if (g && g.querySelectorAll(':scope > .row').length >= 7) b.classList.add('span');
  });
}

function html(s) { APP.insertAdjacentHTML('beforeend', s); }
function navbar(title, rightHtml) {
  const root = stack.length < 2;
  html(`<div class="nav">${root ? '<div class="back" style="visibility:hidden">&#8249;</div>'
      : '<button class="back" id="nbBack">&#8249;&nbsp;Back</button>'}
    <div class="ttl">${esc(title)}</div><div class="rt">${rightHtml || ''}</div></div>`);
  if ($('#nbBack')) $('#nbBack').onclick = back;
}
function bind(sel, fn, ev) {
  document.querySelectorAll(sel).forEach(n => n.addEventListener(ev || 'click', fn));
}

/* ============================ HOME ============================ */

VIEWS.home = function () {
  const totArt = SUBJECTS.reduce((a, s) => a + arts(s.code).length, 0);
  const dnArt = SUBJECTS.reduce((a, s) => a + readCount(s.code), 0);
  const m = mastery();
  const p = passed();
  const due = dueCards().length;
  const newAvail = Math.max(0, NEW_CARDS_PER_DAY - (S.newToday[todayKey()] || 0));
  const greet = greeting(activeName().split(' ')[0]);

  html(`<div class="hd" style="display:flex;align-items:flex-start;gap:12px">
    <div style="flex:1;min-width:0">
      <h1>${greet}</h1>
      <div class="sub">${p === 9 ? 'All nine exams passed.' : (9 - p) + ' exam' + (p === 8 ? '' : 's') + ' to go · ' + dnArt + '/' + totArt + ' articles read'}</div>
    </div>
    <button id="srch" aria-label="Search" style="flex:none;width:40px;height:40px;border-radius:50%;
      background:var(--fill);margin-top:4px;display:grid;place-items:center">
      <svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:none;stroke:var(--tx2);stroke-width:2;
        stroke-linecap:round"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg></button>
    <button id="avat" title="Switch profile" style="flex:none;width:40px;height:40px;border-radius:50%;
      background:var(--blue);color:#fff;font-size:15px;font-weight:600;margin-top:4px">${esc(initials(activeName()))}</button>
  </div>`);
  $('#srch').onclick = () => { SEARCH_Q = ''; go('search'); };
  $('#avat').onclick = () => go('profiles');

  const strip = wxStrip();
  if (strip) {
    html(strip);
    $('#wxb').onclick = () => go('wx');
    // the card is one big button, so the triangle has to claim the tap for itself
    bind('[data-warn]', e => { e.stopPropagation(); e.preventDefault(); go('wxsub'); });
    bind('[data-warn]', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go('wxsub'); }
    }, 'keydown');
  }

  // --- overall progress
  /* Weighted on evidence, not on self-assessment. It used to be 60% "objectives
     you have ticked yourself", with a Mark all button next to it — so the number
     could read 100% for someone who had opened nothing. Articles read and questions
     you currently answer correctly are things the app has actually observed. */
  const overall = Math.round((dnArt / Math.max(1, totArt) * 0.45
                            + m.done / Math.max(1, m.total) * 0.55) * 100);
  html(`<div class="hero" style="display:flex;align-items:center;gap:16px">
    <div style="position:relative;flex:none">${ring(overall, 68, 'blue', 6)}
      <div style="position:absolute;inset:0;display:grid;place-items:center;font-size:17px;font-weight:700">${overall}%</div></div>
    <div style="flex:1;min-width:0">
      <div class="ch" style="margin:0">Course progress</div>
      <div class="p" style="font-size:13.5px;margin-top:3px">${dnArt} of ${totArt} articles read · ${m.done} of ${m.total} questions right</div>
      <div class="pbar" style="margin-top:9px"><i style="width:${overall}%"></i></div>
    </div></div>`);

  /* --- the progress layer, deliberately BELOW and separate from the ring above.
     The ring is evidence: articles read, questions currently answered right.
     Points are activity, which is a different claim, so they get their own card
     rather than being folded into that percentage. */
  {
    const tp = totalPts(), lv = levelOf(tp), st = streak(), wk = weekPts();
    const span = lv.next ? lv.next.min - lv.level.min : 1;
    const fill = lv.next ? Math.round((tp - lv.level.min) / span * 100) : 100;
    const wkTot = wk.reduce((a, d) => a + d.p, 0);
    const max = Math.max.apply(null, wk.map(d => d.p).concat([1]));
    const DN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

    html(`<h2 class="sec">Progress</h2>
      <div class="hero">
        <div class="lvl"><span class="n">${esc(lv.level.name)}</span>
          <span class="p">${tp.toLocaleString()}<span>pts</span></span></div>
        <div class="pbar" style="margin-top:9px"><i style="width:${fill}%"></i></div>
        <div class="p" style="font-size:13px;margin-top:7px">${lv.next
          ? (lv.next.min - tp).toLocaleString() + ' points to ' + esc(lv.next.name)
          : esc(lv.level.blurb)}</div>
      </div>`);

    html(`<div class="tiles" style="margin-top:10px">
      <div class="tile"><div class="k">Streak</div>
        <div class="n" style="color:var(--${st ? 'orange' : 'tx3'})">${st}</div>
        <div class="s">${st === 0 ? 'nothing yet today' : st === 1 ? 'day' : 'days running'}</div></div>
      <div class="tile"><div class="k">Last 7 days</div>
        <div class="n">${wkTot.toLocaleString()}</div>
        <div class="s">points earned</div></div>
    </div>`);

    if (wkTot) {
      html(`<div class="grp" style="padding:14px 15px 11px">
        <div class="wk">${wk.map((d, i) => {
          const day = new Date(d.d).getDay(), last = i === 6;
          return `<div class="${last ? 'now' : ''}"><i style="height:${
            Math.max(3, Math.round(d.p / max * 100))}%"></i><em>${DN[day]}</em></div>`;
        }).join('')}</div></div>`);
    }

    /* Badges used to be checked only when a quiz finished, so a streak badge sat
       unearned until the next quiz even though the streak was already there.
       Re-check on the way past: the rules are idempotent and cheap. */
    const justNow = checkBadges();
    if (justNow.length) save();
    const earned = BADGES.filter(b => S.badges[b.id]);
    if (justNow.length) {
      html(`<div class="note b" style="margin-top:10px"><b>${justNow.length === 1
        ? 'Badge earned: ' + esc(justNow[0].name)
        : justNow.length + ' badges earned'}</b>${justNow.map(b => esc(b.how)).join('. ')}</div>`);
    }
    /* The one leaderboard that works without a server: the profiles on this
       device. Only worth drawing once there is someone to compare with. */
    if (P.list.length >= 2) {
      const st = allStandings();
      html('<h2 class="sec">Between you</h2><div class="grp">' + st.map((e, i) =>
        `<button class="row" data-vs="1">
          <div class="ic" style="--c:var(--${e.me ? 'blue' : 'tx3'})">${i + 1}</div>
          <div class="tx"><b>${esc(e.name)}${e.me ? ' &middot; you' : ''}</b>
            <i>${esc(e.level.name)}${e.streak ? ' &middot; ' + e.streak + ' day streak' : ''}</i></div>
          <div class="val">${e.pts.toLocaleString()}</div></button>`).join('') + '</div>');
      bind('[data-vs]', () => go('versus'));
    }

    if (earned.length) {
      html(`<h2 class="sec">Badges <span style="font-weight:400;color:var(--tx3)">${
        earned.length} of ${BADGES.length}</span></h2>
        <div class="achs">${BADGES.map(b => `<div class="ach${S.badges[b.id] ? ' on' : ''}"
          title="${esc(b.how)}"><span class="g">${b.icon}</span>${esc(b.name)}</div>`).join('')}</div>`);
    }
  }

  // --- next up
  const next = nextUp();
  if (next) {
    const m = META[next.code];
    html(`<h2 class="sec">Pick up where you left off</h2>
      <button class="grp row" id="nextUp">
        <div class="ic" style="--c:var(--${m.c})">${next.code}</div>
        <div class="tx"><b>${esc(next.label)}</b><i>${esc(byCode[next.code].name)}</i></div>
        <div class="chev">&#8250;</div></button>`);
    $('#nextUp').onclick = () => next.go();
  }

  // --- daily actions
  html(`<h2 class="sec">Today</h2><div class="tiles">
    <button class="tile" id="tCards">
      <div class="k">Flashcards</div>
      <div class="n" style="color:var(--${due ? 'orange' : newAvail ? 'blue' : 'green'})">${due || Math.min(newAvail, newCards().length)}</div>
      <div class="s">${due ? 'due for review'
        : Math.min(newAvail, newCards().length) ? 'new cards to learn'
        : 'caught up for today'}</div>
    </button>
    <button class="tile" id="tQuiz">
      <div class="k">Quick quiz</div>
      <div class="n" style="color:var(--blue)">10</div>
      <div class="s">mixed questions</div>
    </button></div>`);
  $('#tCards').onclick = () => tab('cards');
  $('#tQuiz').onclick = () => startQuiz({ codes: SUBJECTS.map(s => s.code), n: 10, mode: 'practice', title: 'Quick quiz' });
  html(`<div class="grp" style="margin-top:10px">
    <button class="row" id="tTimed"><div class="ic" style="--c:var(--orange)">&#9201;</div>
      <div class="tx"><b>Timed ten</b><i>A clock on every question, and a speed bonus for
        answering while you still know it</i></div><div class="chev">&#8250;</div></button></div>`);
  $('#tTimed').onclick = () => startQuiz({ codes: SUBJECTS.map(s => s.code), n: 10, mode: 'timed', title: 'Timed ten' });

  // --- what is booked next
  const up = upcoming();
  if (up.length) {
    html('<h2 class="sec">Booked</h2><div class="grp">' + up.slice(0, 3).map(o => {
      const n = daysUntil(o.b);
      return `<button class="row" data-bk="${o.s.code}">
        <div class="ic" style="--c:var(--${META[o.s.code].c})">${o.s.code}</div>
        <div class="tx"><b>${esc(o.s.name)}</b><i>${fmt(new Date(o.b + 'T00:00:00'))} · ${pctLO(o.s)}% of the syllabus studied</i></div>
        <span class="bdg ${n <= 3 ? 'r' : n <= 10 ? 'o' : 'b'}">${n === 0 ? 'today' : n === 1 ? 'tomorrow' : n + ' days'}</span>
        <div class="chev">&#8250;</div></button>`;
    }).join('') + '</div>');
    bind('[data-bk]', e => go('subject', { code: e.currentTarget.dataset.bk, tab: 'ex' }));
  }

  // --- flying
  const lg = logStats();
  html(`<h2 class="sec">Flying</h2>
    <button class="grp row" id="hLog">
      <div class="ic" style="--c:var(--teal)">&#9992;</div>
      <div class="tx"><b>Flight log</b><i>${lg.n ? lg.total.toFixed(1) + ' hours · ' + lg.n + ' flight' + (lg.n === 1 ? '' : 's') + ' · ' + lg.solo.toFixed(1) + ' solo'
        : 'Log your hours and track them against the PPL requirements'}</i></div>
      <div class="chev">&#8250;</div></button>`);
  $('#hLog').onclick = () => go('log');

  // --- home airfield
  if (S.field) {
    const links = [];
    if (S.field) links.push(`<a class="row" href="https://metar-taf.com/${esc(S.field)}" target="_blank" rel="noopener">
      <div class="ic" style="--c:var(--indigo)">&#9788;</div>
      <div class="tx"><b>METAR &amp; TAF</b><i>${esc(S.field)} — if the field reports one</i></div><div class="chev">&#8599;</div></a>`);
    const af = S.field && afByCode(S.field);
    html(`<h2 class="sec">${af ? esc(af[1]) : (S.field ? esc(S.field) : 'My airfield')}</h2>
      <div class="grp">${links.join('')}</div>`);
    if (S.field) {
      html(`<button class="btn sec sm" style="margin-top:10px" id="wxMore">Conditions at ${esc(S.field)}</button>`);
      $('#wxMore').onclick = () => go('wx');
    }
  }

  // --- deadline strip, only once relevant
  const dl = deadline18(getD1()), vd = deadline24(getD2());
  if (dl || vd) {
    const rows = [];
    if (dl && p < 9) {
      const n = daysTo(dl);
      rows.push(`<button class="row" data-goplan="1"><div class="ic" style="--c:var(--${n < 90 ? 'red' : n < 180 ? 'orange' : 'green'})">18</div>
        <div class="tx"><b>${n < 0 ? 'Window expired' : n + ' days left'}</b><i>All nine by ${fmt(dl)}</i></div><div class="chev">&#8250;</div></button>`);
    }
    if (vd) {
      const n = daysTo(vd);
      rows.push(`<button class="row" data-goplan="1"><div class="ic" style="--c:var(--${n < 90 ? 'red' : n < 180 ? 'orange' : 'green'})">24</div>
        <div class="tx"><b>${n < 0 ? 'Theory expired' : n + ' days left'}</b><i>Apply for the licence by ${fmt(vd)}</i></div><div class="chev">&#8250;</div></button>`);
    }
    if (rows.length) { html(`<h2 class="sec">Clock</h2><div class="grp">${rows.join('')}</div>`); }
    bind('[data-goplan]', () => tab('plan'));
  }

  // --- exam blocks at a glance
  html('<h2 class="sec">Exam blocks</h2><div class="grp">' + planBlocks().map(b => {
    const done = b.subs.filter(c => sub(c).st === 'passed').length;
    const pc = Math.round(b.subs.reduce((a, c) => a + pctLO(byCode[c]), 0) / b.subs.length);
    return `<button class="row" data-blk="${b.no}">
      <div class="ic" style="--c:var(--${done === b.subs.length ? 'green' : 'blue'})">${b.no}</div>
      <div class="tx"><b>${esc(b.title)}</b><i>${b.subs.map(c => byCode[c].name).join(' · ')}</i>
        <div class="pbar" style="margin-top:7px"><i style="width:${pc}%"></i></div></div>
      <div class="val">${done}/${b.subs.length}</div></button>`;
  }).join('') + '</div>');
  bind('[data-blk]', e => tab('plan'));

  html(`<h2 class="sec">Reference</h2><div class="grp">
    <button class="row" id="rRules"><div class="ic" style="--c:var(--indigo)">&#167;</div>
      <div class="tx"><b>The rules that bind you</b><i>Quoted from Part-FCL, July 2026</i></div><div class="chev">&#8250;</div></button>
    <button class="row" id="rBooks"><div class="ic" style="--c:var(--brown)">&#128214;</div>
      <div class="tx"><b>Books</b><i>Pooleys volume for each exam</i></div><div class="chev">&#8250;</div></button>
    <button class="row" id="rTrn"><div class="ic" style="--c:var(--teal)">&#9992;</div>
      <div class="tx"><b>My training</b><i>${S.stage ? esc(stageLabel(S.stage)) : 'Stage not set'}${S.field ? ' · ' + esc(S.field) : ''}</i></div><div class="chev">&#8250;</div></button>
    <button class="row" id="rCrp"><div class="ic" style="--c:var(--green)">&#9881;</div>
      <div class="tx"><b>Navigation computer</b><i>Work a CRP-1 circular slide rule</i></div><div class="chev">&#8250;</div></button>
    <button class="row" id="rChart"><div class="ic" style="--c:var(--blue)">&#9906;</div>
      <div class="tx"><b>The chart</b><i>Measure a true track and a distance</i></div><div class="chev">&#8250;</div></button>
    <button class="row" id="rSheets"><div class="ic" style="--c:var(--orange)">&#9878;</div>
      <div class="tx"><b>Mass, balance and performance</b><i>Load it, plot it, then factor it</i></div><div class="chev">&#8250;</div></button>
    <button class="row" id="rGaps"><div class="ic" style="--c:var(--orange)">!</div>
      <div class="tx"><b>What this app will not teach you</b><i>Read this before you rely on it</i></div><div class="chev">&#8250;</div></button>
    <button class="row" id="rSrc"><div class="ic" style="--c:var(--tx3)">&#8599;</div>
      <div class="tx"><b>Sources &amp; settings</b><i>Every source, plus export</i></div><div class="chev">&#8250;</div></button>
    </div>`);
  $('#rCrp').onclick = () => go('crp');
  $('#rChart').onclick = () => go('chart');
  $('#rSheets').onclick = () => go('sheets');
  $('#rGaps').onclick = () => go('limits');
  $('#rTrn').onclick = () => go('training');
  $('#rRules').onclick = () => go('rules');
  $('#rBooks').onclick = () => go('books');
  $('#rSrc').onclick = () => go('sources');

  html(`<div class="foot">Personal revision aid — not a CAA publication.<br>
    Confirm anything that matters with your ATO/DTO, Ground Examiner or the CAA.</div>`);
};

/* Two people revising on one device. Everything here is read from the saved
   profiles and nothing is written, so looking at someone else's standing cannot
   disturb their progress. */
VIEWS.versus = function () {
  navbar('Between you', '');
  const st = allStandings();
  const top = Math.max.apply(null, st.map(e => e.pts).concat([1]));

  html(`<div class="hd" style="padding-top:12px"><h1 class="vt">How you compare</h1>
    <div class="sub">Points, streaks and exams for every profile on this device.
    Nobody else can see this — it never leaves the phone.</div></div>`);

  html('<div class="grp">' + st.map((e, i) => `<div class="row">
      <div class="ic" style="--c:var(--${e.me ? 'blue' : 'tx3'})">${i + 1}</div>
      <div class="tx"><b>${esc(e.name)}${e.me ? ' &middot; you' : ''}</b>
        <i>${esc(e.level.name)}</i>
        <div class="pbar" style="margin-top:7px"><i style="width:${Math.round(e.pts / top * 100)}%;
          background:var(--${e.me ? 'blue' : 'tx3'})"></i></div></div>
      <div class="val">${e.pts.toLocaleString()}</div></div>`).join('') + '</div>');

  const col = (lab, pick, fmtv) => `<h2 class="sec">${lab}</h2><div class="grp">`
    + st.slice().sort((a, b) => pick(b) - pick(a)).map(e => `<div class="row">
        <div class="tx"><b>${esc(e.name)}${e.me ? ' &middot; you' : ''}</b></div>
        <div class="val">${fmtv(pick(e))}</div></div>`).join('') + '</div>';

  html(col('This week', e => e.week, v => v.toLocaleString() + ' pts'));
  html(col('Streak', e => e.streak, v => v ? '&#128293; ' + v + (v === 1 ? ' day' : ' days') : '—'));
  html(col('Badges', e => e.badges, v => v + ' of ' + BADGES.length));
  html(col('Exams passed', e => e.passed, v => v + ' of 9'));

  html(`<div class="foot">Points measure how much revision you have done, not how
    much you know. Somebody can be ahead here and less ready than you.</div>`);
};

/* The honest limits. An app that only ever tells you how well you are doing is the
   most dangerous kind of revision aid, because the gaps it cannot see are invisible
   to you too. */
VIEWS.limits = function () {
  navbar('Limits', '');
  html(`<div class="hd" style="padding-top:14px"><h1 class="vt">What this app will not teach you</h1>
    <div class="sub">It covers the theory well. These are the things it cannot do, and they
    are the ones people fail on.</div></div>`);

  html(`<h2 class="sec">Skills, not knowledge</h2><div class="grp">
    <div class="row plain"><b>The navigation computer — covered, with a caveat</b>
      <div class="p" style="margin-top:4px">Both sides of the CRP-1 are built into the app under
      Reference: the circular slide rule with its airspeed and altitude windows, and the wind face
      with its sliding grid. Every worked example in the maker's handbook reproduces on them. What
      no emulator gives you is speed with cold fingers on a kneeboard, so get a real one as well
      and do the same problems on both.</div></div>
    <div class="row plain"><b>The chart &mdash; partly covered</b>
      <div class="p" style="margin-top:4px">There is a plotting trainer under Reference: real
      coastline and real aerodrome positions on the projection the 1:500,000 uses, so the track
      angles and distances you measure on it are true, and it will tell you whether your
      protractor is square to a meridian. What it is <b>not</b> is the CAA sheet, which is
      copyright &mdash; none of the symbols, airspace or relief are on it, and reading those under
      time pressure is half the exam. You still need a paper chart, a ruler and a protractor.</div></div>
    <div class="row plain"><b>The data sheets &mdash; the method only</b>
      <div class="p" style="margin-top:4px">Mass, balance and performance are under Reference too:
      the loading table, both envelope points and the safety factors, worked on an invented
      aeroplane. Mass and balance questions in the exam are worked from <b>CAP 696</b>, which is
      provided in the paper and is Crown copyright, so it is not reproduced here. Finding the
      right table in it, reading the loading graph and interpolating is most of the mark. Get a
      copy and work through it.</div></div>
  </div>`);

  html(`<h2 class="sec">How to read your score here</h2><div class="grp">
    <div class="row plain"><b>The question bank repeats</b>
      <div class="p" style="margin-top:4px">There are ${SUBJECTS.reduce((a, s) => a + SC[s.code].quiz.length, 0)}
      questions. Work through them a few times and you start recognising the wording rather than
      knowing the answer, and your mock scores drift up while your knowledge does not. Treat a
      high score on questions you have seen before as meaning very little.</div></div>
    <div class="row plain"><b>A real paper is short</b>
      <div class="p" style="margin-top:4px">About ${TYPICAL_PAPER} questions, so
      <b>${margin(TYPICAL_PAPER).spare} wrong is a fail</b>. There is no room for two careless
      errors plus one thing you never learned.</div></div>
    <div class="row plain"><b>"Covered" is coarser than it looks</b>
      <div class="p" style="margin-top:4px">Every one of the ${SUBJECTS.reduce((a, s) => a + s.groups.length, 0)}
      syllabus groups has an article behind it, and the Objectives tab links each group to the
      article that treats it. That is <b>group level</b>: it means the topic is dealt with
      somewhere in that article, not that all ${SUBJECTS.reduce((a, s) => a + allLO(s), 0)}
      individual objectives beneath are spelled out. Where an objective looks thin, assume it
      is and go to the book.</div></div>
    <div class="row plain"><b>Nothing here is a recommendation</b>
      <div class="p" style="margin-top:4px">Only your ATO or DTO can put you forward for an exam,
      and only an instructor can tell you whether you are ready. This app has no idea how you fly.</div></div>
  </div>`);

  html(`<div class="foot">Personal revision aid — not a CAA publication.<br>
    Confirm anything that matters with your ATO/DTO, Ground Examiner or the CAA.</div>`);
};

/* A few phrasings per time of day, so opening the app twice does not feel scripted.
   The small hours belong to the night before, not to the morning. */
const GREETINGS = [
  [5,  ['Still up, {n}?', 'Burning the midnight oil, {n}', 'Late one, {n}',
        'Can\u2019t sleep, {n}?', 'Night flying, {n}?']],
  [12, ['Good morning, {n}', 'Morning, {n}', 'Morning, {n}', 'Up early, {n}?']],
  [18, ['Good afternoon, {n}', 'Afternoon, {n}', 'Afternoon, {n}']],
  [24, ['Good evening, {n}', 'Evening, {n}', 'Evening, {n}']]
];

/**
 * Stable for the whole of one day in one band: a greeting that changed on every
 * render would flicker every time you switched tab.
 */
function greeting(name) {
  const d = new Date(), h = d.getHours();
  const pool = (GREETINGS.find(g => h < g[0]) || GREETINGS[3])[1];
  const seed = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate() + (h < 5 ? 7 : h < 12 ? 1 : h < 18 ? 3 : 5);
  return esc(pool[seed % pool.length].replace('{n}', name));
}

/** The single most useful next action: an unread article, else an unstudied subject. */
function nextUp() {
  const order = SUBJECTS.slice().sort((a, b) => posOf(a.code) - posOf(b.code) || a.code.localeCompare(b.code));
  for (const s of order) {
    if (sub(s.code).st === 'passed') continue;
    const a = arts(s.code).find(x => !S.read[x.id]);
    if (a) return { code: s.code, label: 'Read: ' + a.title, go: () => go('article', { code: s.code, id: a.id }) };
  }
  for (const s of order) {
    if (sub(s.code).st === 'passed') continue;
    if (pctLO(s) < 100) return { code: s.code, label: 'Objectives: ' + s.name, go: () => go('subject', { code: s.code, tab: 'obj' }) };
  }
  return null;
}

/* ============================ LEARN ============================ */

VIEWS.learn = function () {
  const nArt = SUBJECTS.reduce((a, s) => a + arts(s.code).length, 0);
  const nLO = SUBJECTS.reduce((a, s) => a + allLO(s), 0);
  html(`<div class="hd"><h1>Learn</h1><div class="sub">${nArt} articles and ${nLO} PPL(A) learning
    objectives across nine subjects</div></div>`);
  const order = (S.learnSort === 'block')
    ? SUBJECTS.slice().sort((a, b) => posOf(a.code) - posOf(b.code) || a.code.localeCompare(b.code))
    : SUBJECTS;
  html(`<button class="grp row" id="lsearch" style="margin-bottom:14px">
    <div class="ic" style="--c:var(--tx3)">&#9906;</div>
    <div class="tx"><b>Search everything</b><i>Articles, objectives, questions and cards</i></div>
    <div class="chev">&#8250;</div></button>`);
  $('#lsearch').onclick = () => { SEARCH_Q = ''; go('search'); };

  html(`<div class="seg" id="lsort">
    <button data-s="code" aria-selected="${S.learnSort !== 'block'}">By subject number</button>
    <button data-s="block" aria-selected="${S.learnSort === 'block'}">By exam block</button></div>`);
  bind('#lsort button', e => { S.learnSort = e.currentTarget.dataset.s; save(); render(); });

  html('<div class="grp">' + order.map(s => {
    const m = META[s.code], st = sub(s.code), pc = pctLO(s);
    const ra = readCount(s.code), ta = arts(s.code).length;
    return `<button class="row" data-sub="${s.code}">
      <div class="ic" style="--c:var(--${m.c})">${s.code}</div>
      <div class="tx"><b>${esc(s.name)}</b>
        <i>${ra}/${ta} articles · ${doneLO(s)}/${allLO(s)} objectives · ${m.book}</i>
        <div class="pbar" style="margin-top:7px"><i style="width:${pc}%;background:var(--${m.c})"></i></div></div>
      ${st.st === 'passed' ? '<span class="bdg g">Passed</span>' : `<div class="val">${pc}%</div>`}
      <div class="chev">&#8250;</div></button>`;
  }).join('') + '</div>');
  bind('[data-sub]', e => go('subject', { code: e.currentTarget.dataset.sub }));
};

VIEWS.subject = function (p) {
  const s = byCode[p.code], m = META[p.code], st = sub(p.code);
  const which = p.tab || 'art';
  navbar(s.name, '');
  const pc0 = pctLO(s);
  html(`<div class="banner" style="--c:var(--${m.c})">
    <div class="code">${s.code}</div>
    <h1>${esc(s.name)}</h1>
    <div class="m">Block ${blockOf(s.code)} of your plan · ${m.book} · CAA ${s.cap}</div>
    <div class="pb"><i style="width:${pc0}%"></i></div>
    <div class="m" style="margin-top:8px">${readCount(s.code)}/${arts(s.code).length} articles ·
      ${doneLO(s)}/${allLO(s)} objectives${st.st === 'passed' ? ' · exam passed' : ''}</div>
  </div>`);

  html(`<div class="seg" id="stab">
    <button data-x="art" aria-selected="${which === 'art'}">Articles</button>
    <button data-x="obj" aria-selected="${which === 'obj'}">Objectives</button>
    <button data-x="ex" aria-selected="${which === 'ex'}">Exam</button></div>`);
  bind('#stab button', e => { stack[stack.length - 1].p = { code: p.code, tab: e.currentTarget.dataset.x }; render(); });

  if (which === 'art') {
    html(`<button class="btn" id="qz" style="margin-bottom:16px">Test me on ${esc(s.name)}</button>`);
    $('#qz').onclick = () => startQuiz({ codes: [s.code], n: TYPICAL_PAPER, mode: 'exam', title: s.name });
    html('<div class="grp">' + arts(s.code).map(a => `
      <button class="row" data-art="${a.id}">
        <div class="ic" style="--c:var(--${S.read[a.id] ? 'green' : m.c})">${S.read[a.id] ? '&#10003;' : '&#9679;'}</div>
        <div class="tx"><b>${esc(a.title)}</b><i>${a.mins} min read</i></div>
        <div class="chev">&#8250;</div></button>`).join('') + '</div>');
    bind('[data-art]', e => go('article', { code: s.code, id: e.currentTarget.dataset.art }));

  } else if (which === 'obj') {
    const done = doneLO(s), tot = allLO(s);
    html(`<div class="card" style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;font-size:15px;font-weight:600">
      <span>${done} of ${tot} studied</span><span>${pctLO(s)}%</span></div>
      <div class="pbar" style="margin-top:9px"><i style="width:${pctLO(s)}%;background:var(--${m.c})"></i></div>
      <div class="tiny" style="margin-top:10px">Your own checklist — tick these off as you
        cover them. It is not counted towards your progress on Home, which is measured from
        articles read and questions you get right. Under each group heading is the article that
        covers it — group level, so it means the topic is treated somewhere in there, not
        that every objective below is spelled out.</div>
      <div class="brow" style="margin-top:12px">
        <button class="btn grey sm" id="allOff">Clear all</button></div></div>`);
    $('#allOff').onclick = () => { s.groups.forEach(g => g.items.forEach(i => delete S.lo[i.c])); save(); render(); };

    s.groups.forEach(g => {
      const src = artsForLO(g.code);
      html(`<div class="gtitle"><span>${g.code}</span><div>${esc(g.title)}</div></div>`
        + (src.length ? '<div class="losrc">' + src.map(a =>
            `<button data-gart="${a.code}:${a.id}">${esc(a.title)}</button>`).join('') + '</div>'
          : '<div class="losrc"><span class="none">No article covers this \u2014 read it elsewhere</span></div>')
        + '<div class="grp">' +
        g.items.map(i => `<button class="lo${S.lo[i.c] ? ' on' : ''}" data-lo="${i.c}">
          <span class="bx"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></span>
          <span class="t">${i.t}<em>${i.c}</em></span>
        </button>`).join('') + '</div>');
    });
    bind('[data-gart]', e => {
      const [c, id] = e.currentTarget.dataset.gart.split(':');
      go('article', { code: c, id: id });
    });
    bind('[data-lo]', e => {
      const k = e.currentTarget.dataset.lo;
      if (S.lo[k]) delete S.lo[k]; else S.lo[k] = 1;
      e.currentTarget.classList.toggle('on', !!S.lo[k]);
      save();
    });
    html(`<div class="foot">Learning objectives verbatim from CAA ${s.cap}.
      <span class="ctx" style="position:static">CTX</span> marks one printed in the document but not
      ticked in its PPL Aeroplane column.</div>`);

  } else {
    const best = S.best[s.code];
    html(`<div class="card"><div class="ch">Exam record</div>
      <div class="fld"><label class="f">Status</label>
        <select id="fSt">${STATUSES.map(([v, l]) => `<option value="${v}"${v === st.st ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="fld"><label class="f">Attempts used (max 4)</label>
        <select id="fAt">${[0, 1, 2, 3, 4].map(v => `<option value="${v}"${v === st.att ? ' selected' : ''}>${v} of 4</option>`).join('')}</select></div>
      <div class="fld"><label class="f">Score achieved</label><input type="number" id="fSc" min="0" max="100" placeholder="%" value="${st.score}"></div>
      <div class="fld"><label class="f">Date passed</label><input type="date" id="fDt" value="${st.date}"></div>
      <div class="fld"><label class="f">Booked for</label><input type="date" id="fBk" value="${st.booked || ''}">
        <div class="tiny" style="margin-top:5px">Shows a countdown on Home and the Exams tab.</div></div>
    </div>`);
    $('#fSt').onchange = e => { st.st = e.target.value; save(); };
    $('#fAt').onchange = e => { st.att = +e.target.value; save(); render(); };
    $('#fSc').oninput = e => { st.score = e.target.value; save(); };
    $('#fDt').onchange = e => { st.date = e.target.value; save(); };
    $('#fBk').onchange = e => { st.booked = e.target.value; save(); };

    if (st.att >= 3 && st.st !== 'passed')
      html(`<div class="note r" style="margin-top:12px"><b>Three attempts used</b>
        A fourth failure voids every pass you hold, in every subject. Do the further training your
        school requires, and do not book until you are comfortably above 75% on practice papers.</div>`);

    html(`<div class="card" style="margin-top:12px">
      <div class="ch">Practice</div>
      <div style="color:var(--tx2);font-size:14px;margin-bottom:12px">
        ${SC[s.code].quiz.length} questions in the bank${best ? ' · best score ' + best + '%' : ''}</div>
      <div class="brow">
        <button class="btn sm" id="mock">Mock (20)</button>
        <button class="btn sec sm" id="prac">Practice</button></div></div>`);
    $('#mock').onclick = () => startQuiz({ codes: [s.code], n: TYPICAL_PAPER, mode: 'exam', title: s.name });
    $('#prac').onclick = () => startQuiz({ codes: [s.code], n: 15, mode: 'practice', title: s.name });
  }
};

VIEWS.article = function (p) {
  const s = byCode[p.code];
  const a = arts(p.code).find(x => x.id === p.id);
  const list = arts(p.code), idx = list.indexOf(a);
  navbar(s.name, '');
  html(`<div class="banner" style="--c:var(--${META[p.code].c})">
    <div class="code">${s.code}</div>
    <div class="m" style="margin:0 0 6px">${esc(s.name)} · ${a.mins} min read</div>
    <h1>${esc(a.title)}</h1></div>`);
  html(`<div class="article">${a.body}</div>`);
  expandDiagrams();

  const done = !!S.read[a.id];
  html(`<button class="btn ${done ? 'grey' : 'grn'}" id="mk">${done ? '&#10003; Read' : 'Mark as read'}</button>`);
  $('#mk').onclick = () => { if (S.read[a.id]) delete S.read[a.id]; else S.read[a.id] = 1; save(); render(); };

  const nav = [];
  if (idx > 0) nav.push(`<button class="btn sec" data-nav="${list[idx - 1].id}">&#8249; Previous</button>`);
  if (idx < list.length - 1) nav.push(`<button class="btn sec" data-nav="${list[idx + 1].id}">Next &#8250;</button>`);
  if (nav.length) html(`<div class="brow" style="margin-top:10px">${nav.join('')}</div>`);
  bind('[data-nav]', e => { stack[stack.length - 1].p = { code: p.code, id: e.currentTarget.dataset.nav }; render(); });

  html(`<button class="btn sec" style="margin-top:10px" id="tq">Test me on ${esc(s.name)}</button>`);
  $('#tq').onclick = () => startQuiz({ codes: [s.code], n: 15, mode: 'practice', title: s.name });
};

/** Replace <figure data-d="id"> placeholders with the drawing, caption and a11y label. */
/* A scrubber under a figure, for the few diagrams whose point IS a motion rather than
   a picture. The SVG stays static data — all the movement is one CSS custom property —
   so the spec lint and the geometry audit still apply to the drawing as drawn. No
   autoplay: a looping animation beside text you are trying to read is a distraction,
   and the reader asks for the motion when they want it. */
const DG_CTL = {
  vndiagram: {
    label: 'Mass', unit: '% of maximum', min: 60, max: 100, step: 1, value: 80,
    originX: 96, span: 320,
    read: function (v) {
      const k = Math.sqrt(v / 100);
      return { k: k, say: 'Stall speed goes with the <b>square root</b> of weight, so at '
        + v + '% of maximum mass every stall speed is <b>&#215;' + k.toFixed(3)
        + '</b> &mdash; and V<sub>A</sub> slides left with the curve, because V<sub>A</sub> is '
        + 'only the speed at which the stall curve reaches the limit load factor.' };
    }
  }
};

/** Render and wire the scrubber for one figure, if that diagram has one. */
function wireDgCtl(fig, id) {
  const c = DG_CTL[id]; if (!c) return;
  const svg = fig.querySelector('svg'); if (!svg) return;
  const box = document.createElement('div');
  box.className = 'dgctl';
  box.innerHTML = '<label for="dgc_' + id + '">' + c.label + '</label>'
    + '<input id="dgc_' + id + '" type="range" min="' + c.min + '" max="' + c.max
    + '" step="' + c.step + '" value="' + c.value + '">'
    + '<output>' + c.value + ' ' + c.unit + '</output><div class="say"></div>';
  fig.insertBefore(box, fig.querySelector('figcaption'));
  const inp = box.querySelector('input'), out = box.querySelector('output'),
        say = box.querySelector('.say');
  svg.style.setProperty('--dgox', c.originX + 'px');
  const paint = () => {
    const v = +inp.value, r = c.read(v);
    svg.style.setProperty('--dgk', r.k.toFixed(4));
    svg.style.setProperty('--dgd', ((r.k - 1) * c.span).toFixed(1) + 'px');
    out.textContent = v + ' ' + c.unit;
    say.innerHTML = r.say;
  };
  inp.addEventListener('input', paint);
  paint();
}

function expandDiagrams() {
  document.querySelectorAll('figure[data-d]').forEach(f => {
    const d = window.DIAG && window.DIAG[f.dataset.d];
    if (!d) { f.remove(); return; }        // never leave an empty box behind
    f.innerHTML = '<div class="dgwrap">' + d.svg + '</div>' +
      '<div class="swipe">Swipe the diagram sideways to see all of it</div>' +
      '<figcaption>' + d.cap + '</figcaption>';
    const svg = f.querySelector('svg');
    if (svg && d.alt) svg.setAttribute('aria-label', d.alt);
    wireDgCtl(f, f.dataset.d);
  });
}

/* ============================ QUIZ ============================ */

let Q = null;

function bank(codes) {
  const out = [];
  codes.forEach(c => (SC[c] ? SC[c].quiz : []).forEach((q, i) => out.push(Object.assign({ code: c, i: i }, q))));
  return out;
}

const qKey = q => q.code + ':' + q.i;

/** Present a bank question with its options shuffled, keeping its identity. */
function prep(q) {
  // these carry their own answer, so there are no options to shuffle
  if (q.diag || q.work || q.metar) return Object.assign({}, q);
  const pairs = q.a.map((t, i) => ({ t: t, ok: i === q.c }));
  shuffle(pairs);
  return { code: q.code, i: q.i, q: q.q, opts: pairs.map(x => x.t),
           c: pairs.findIndex(x => x.ok), why: q.why, ref: q.ref };
}

/* ---------------- question scheduling ----------------
   Cards have had spaced repetition since the start; questions had only a seen
   count, so a question answered right three weeks ago looked identical to one
   answered right this morning. That is the flaw the Limits page describes:
   "you start recognising the wording rather than knowing the answer, and your
   mock scores drift up while your knowledge does not."

   Three states. `new` has never been answered. `due` is ready to be asked again,
   so getting it right is evidence. `held` was answered recently enough that
   getting it right may be recall of the sitting rather than of the subject. */
function qState(k) {
  const r = S.qsrs[k];
  if (r) return r.due <= Date.now() ? 'due' : 'held';
  // answered before the scheduler existed: seen, but we have no date for it
  return S.seen[k] ? 'due' : 'new';
}
/** Right pushes the next sighting out; wrong brings it back tomorrow. */
function scheduleQ(k, ok) {
  const r = S.qsrs[k] || { ease: 2.5, iv: 0, reps: 0 };
  if (!ok) { r.ease = Math.max(1.3, r.ease - 0.2); r.iv = 0; r.reps = 0; }
  else { r.iv = r.iv ? Math.min(365, r.iv * r.ease) : 1; r.reps++; }
  r.due = Date.now() + (ok ? r.iv : 1) * DAY;
  r.last = Date.now();
  S.qsrs[k] = r;
}

/** New first, then whatever is most overdue, then least seen. */
function pickDue(pool, n) {
  const rank = { new: 0, due: 1, held: 2 };
  return shuffle(pool)
    .map(q => {
      const k = qKey(q), r = S.qsrs[k];
      return { q: q, r: rank[qState(k)], due: r ? r.due : 0, s: S.seen[k] || 0 };
    })
    .sort((a, b) => a.r - b.r || a.due - b.due || a.s - b.s)
    .slice(0, n).map(x => x.q);
}

function startQuiz(opt) {
  const pool = opt.poolFn ? opt.poolFn() : (opt.pool || bank(opt.codes));
  const qs = pickDue(pool, Math.min(opt.n, pool.length)).map(prep);
  Q = { qs: qs, at: 0, ans: new Array(qs.length).fill(-1), mode: opt.mode, title: opt.title,
        t0: Date.now(), codes: opt.codes, drill: !!opt.drill, typed: !!opt.typed, pick: {},
        /* captured BEFORE this attempt reschedules anything: which of these were
           new or overdue, and so count as evidence rather than recall */
        fresh: qs.map(q => (q.work || q.metar) ? true : qState(qKey(q)) !== 'held'),
        shown: {},
        opt: opt,     // kept so "Try again" restarts the same KIND of quiz, pool and all
        /* base and speed are what the answers were worth; banked is what actually
           went in after each question's previous best was taken off. */
        award: { base: 0, speed: 0, banked: 0, pass: 0 } };
  go('quizrun');
}

VIEWS.quiz = function () {
  const nQ = SUBJECTS.reduce((a, s) => a + SC[s.code].quiz.length, 0);
  const mg = margin(TYPICAL_PAPER);
  html(`<div class="hd"><h1>Quiz</h1><div class="sub">${nQ} questions across the nine subjects</div></div>`);
  html(`<div class="note o"><b>A real paper leaves almost no margin</b>
    About 120 questions cover all nine subjects, so a paper is typically around
    ${TYPICAL_PAPER}. At 75% that means you need <b>${mg.need} of ${TYPICAL_PAPER}</b> —
    you can afford <b>${mg.spare} wrong</b>. Exam mode below is timed and sized to match.</div>`);

  const mp = mistakePool();
  if (mp.length) {
    html(`<h2 class="sec">Your weak spots</h2><div class="grp">
      <button class="row" id="drill"><div class="ic" style="--c:var(--red)">${mp.length}</div>
        <div class="tx"><b>Drill my mistakes</b><i>Questions you have got wrong, worst first.
          Get one right and it leaves the pile</i></div><div class="chev">&#8250;</div></button></div>`);
    $('#drill').onclick = () => startQuiz({
      codes: [...new Set(mp.map(q => q.code))], pool: mp,
      n: Math.min(20, mp.length), mode: 'practice', title: 'My mistakes', drill: true });
    const bySub = {};
    mp.forEach(q => bySub[q.code] = (bySub[q.code] || 0) + 1);
    const worst = Object.entries(bySub).sort((a, b) => b[1] - a[1]).slice(0, 3);
    if (worst.length) html(`<div class="tiny" style="margin:8px 0 0 4px">Most mistakes in
      ${worst.map(([c, k]) => esc(byCode[c].name) + ' (' + k + ')').join(', ')}.</div>`);
  }

  html(`<h2 class="sec">Full mock</h2><div class="grp">
    <button class="row" id="m45"><div class="ic" style="--c:var(--blue)">45</div>
      <div class="tx"><b>All-subject sweep</b><i>45 questions, 5 per subject, timed — broader than any
        single paper, for checking you are not blind anywhere</i></div><div class="chev">&#8250;</div></button>
    <button class="row" id="m30"><div class="ic" style="--c:var(--indigo)">30</div>
      <div class="tx"><b>Mixed practice</b><i>30 questions with instant explanations</i></div><div class="chev">&#8250;</div></button>
    <button class="row" id="m10"><div class="ic" style="--c:var(--teal)">10</div>
      <div class="tx"><b>Quick ten</b><i>A short mixed set</i></div><div class="chev">&#8250;</div></button>
  </div>`);
  $('#m45').onclick = () => startBalanced(5, 'exam', 'All-subject mock');
  $('#m30').onclick = () => startQuiz({ codes: SUBJECTS.map(s => s.code), n: 30, mode: 'practice', title: 'Mixed practice' });
  $('#m10').onclick = () => startQuiz({ codes: SUBJECTS.map(s => s.code), n: 10, mode: 'practice', title: 'Quick ten' });

  /* Timed is its own thing, not a setting on the others: the clock is per question
     and it does take the question away, which exam mode deliberately never does. */
  html(`<h2 class="sec">Against the clock</h2><div class="grp">
    <button class="row" id="t10"><div class="ic" style="--c:var(--orange)">&#9201;</div>
      <div class="tx"><b>Timed ten</b><i>A clock on every question, and a speed bonus
        for answering while you still know it</i></div><div class="chev">&#8250;</div></button>
    <button class="row" id="t20"><div class="ic" style="--c:var(--orange)">20</div>
      <div class="tx"><b>Timed twenty</b><i>Longer, same pressure</i></div><div class="chev">&#8250;</div></button>
    <button class="row" id="tNum"><div class="ic" style="--c:var(--purple)">123</div>
      <div class="tx"><b>Type the answer</b><i>${numericPool().length} questions whose answer is a
        number, asked without the four options to eliminate</i></div><div class="chev">&#8250;</div></button>
    <button class="row" id="tDiag"><div class="ic" style="--c:var(--teal)">&#9678;</div>
      <div class="tx"><b>Tap the diagram</b><i>${diagPool().length} questions answered by pointing at
        the drawing, with the caption hidden until you have</i></div><div class="chev">&#8250;</div></button>
  </div>
  <h2 class="sec">Work it out</h2><div class="grp">
    <button class="row" id="tWork"><div class="ic" style="--c:var(--green)">&#9881;</div>
      <div class="tx"><b>Problems on the real tools</b><i>${WORK.length} worked questions —
        the navigation computer, the chart and the loading sheet, with fresh numbers each
        time. Untimed, because you have to go and work them</i></div><div class="chev">&#8250;</div></button>
    <button class="row" id="tMetar"><div class="ic" style="--c:var(--indigo)">&#9729;</div>
      <div class="tx"><b>Decode a METAR</b><i>${S.field
        ? 'Today&rsquo;s report for ' + esc(S.field) + ' where there is one, otherwise an example'
        : 'A real report, group by group'} — what it says, not whether to go</i></div>
      <div class="chev">&#8250;</div></button>
  </div>
  <div class="tiny" style="margin:8px 0 0 4px">Answers lock, and running out of time scores
    the question wrong. Questions with working to do get a longer clock.</div>`);
  $('#t10').onclick = () => startQuiz({ codes: SUBJECTS.map(s => s.code), n: 10, mode: 'timed', title: 'Timed ten' });
  $('#t20').onclick = () => startQuiz({ codes: SUBJECTS.map(s => s.code), n: 20, mode: 'timed', title: 'Timed twenty' });
  $('#tNum').onclick = () => {
    const pool = numericPool();
    startQuiz({ codes: [...new Set(pool.map(q => q.code))], pool: pool,
                n: Math.min(10, pool.length), mode: 'timed', typed: true, title: 'Type the answer' });
  };
  $('#tDiag').onclick = () => {
    const pool = diagPool();
    startQuiz({ codes: [...new Set(pool.map(q => q.code))], pool: pool,
                n: Math.min(10, pool.length), mode: 'timed', title: 'Tap the diagram' });
  };
  $('#tWork').onclick = () => {
    const pool = workPool();
    // a factory, so Try again generates fresh numbers rather than replaying these
    startQuiz({ codes: [...new Set(pool.map(q => q.code))], poolFn: workPool,
                n: pool.length, mode: 'practice', title: 'Work it out' });
  };
  $('#tMetar').onclick = () => {
    const pool = metarPool();
    if (!pool.length) { alertish('No report to decode just now — try again when you are online.'); return; }
    startQuiz({ codes: ['050'], poolFn: metarPool, n: pool.length, mode: 'practice', title: 'Decode a METAR' });
  };

  html('<h2 class="sec">Single-subject mock</h2><div class="grp">' + SUBJECTS.map(s => {
    const m = META[s.code], b = S.best[s.code];
    return `<button class="row" data-mk="${s.code}">
      <div class="ic" style="--c:var(--${m.c})">${s.code}</div>
      <div class="tx"><b>${esc(s.name)}</b><i>${TYPICAL_PAPER} questions, timed · ${
        bank([s.code]).filter(q => !S.seen[qKey(q)]).length} of ${SC[s.code].quiz.length} not yet seen</i></div>
      ${b != null ? `<span class="bdg ${b >= PASS_MARK ? 'g' : 'o'}">${b}%</span>` : '<span class="bdg">—</span>'}
      <div class="chev">&#8250;</div></button>`;
  }).join('') + '</div>');
  bind('[data-mk]', e => {
    const c = e.currentTarget.dataset.mk;
    startQuiz({ codes: [c], n: TYPICAL_PAPER, mode: 'exam', title: byCode[c].name });
  });

  if (S.hist.length) {
    html('<h2 class="sec">Recent attempts</h2><div class="grp">' + S.hist.slice(0, 10).map(h =>
      `<div class="row"><div class="ic" style="--c:var(--${h.p >= PASS_MARK ? 'green' : 'red'})">${h.p}</div>
        <div class="tx"><b>${esc(h.t)}</b><i>${h.c}/${h.n} correct · ${new Date(h.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</i></div>
        <span class="bdg ${h.p >= PASS_MARK ? 'g' : 'r'}">${h.p >= PASS_MARK ? 'Pass' : 'Fail'}</span></div>`).join('') + '</div>');
    html(`<button class="btn grey sm" style="margin-top:12px" id="clrH">Clear history</button>`);
    $('#clrH').onclick = () => { S.hist = []; save(); render(); };
  }

  html(`<div class="foot">Pass mark 75%, no negative marking — so never leave a question blank.<br>
    These questions were written for this app; they are not the CAA question bank.</div>`);
};

/** A mock that draws an equal number from every subject. */
function startBalanced(per, mode, title) {
  let qs = [];
  SUBJECTS.forEach(s => { qs = qs.concat(pickDue(bank([s.code]), per)); });
  /* Goes through startQuiz rather than building Q itself. It used to build its
     own, which meant every field added to Q since was missing here and the view
     threw on the first render. One constructor, one place to keep in step. */
  startQuiz({ codes: SUBJECTS.map(s => s.code),
              poolFn: () => { let r = []; SUBJECTS.forEach(x => { r = r.concat(pickDue(bank([x.code]), per)); }); return shuffle(r); },
              n: qs.length, mode: mode, title: title });
}

/** Questions previously answered wrong, worst first. */
/* Everything that can be got wrong, not just the multiple-choice bank: a diagram
   you pointed at wrongly belongs in the drill too, and until it could get there it
   sat in the wrong-answer pile with no way out, holding up "No Loose Ends". */
function mistakePool() {
  const all = bank(SUBJECTS.map(x => x.code)).concat(diagPool());
  return all.filter(q => (S.wrong[qKey(q)] || 0) > 0)
            .sort((a, b) => (S.wrong[qKey(b)] || 0) - (S.wrong[qKey(a)] || 0));
}

VIEWS.quizrun = function () {
  if (Q.mode === 'timed' || richType(Q.qs[Q.at])) return richRun();
  const q = Q.qs[Q.at], n = Q.qs.length;
  Q.shown[Q.at] = 1;
  const chosen = Q.ans[Q.at];
  const reveal = Q.mode === 'practice' && chosen >= 0;
  navbar(Q.title, `<button id="qQuit" style="color:var(--blue)">End</button>`);
  $('#qQuit').onclick = () => askConfirm({
    title: 'End this quiz?', body: 'Your answers so far will be scored, and any you have not reached count as blank.',
    yes: 'End and score' }, finishQuiz);

  const budget = n * SECS_PER_Q;
  html(`<div class="qwrap">
    <div class="qmeta"><span>Question ${Q.at + 1} of ${n}</span>
      ${Q.mode === 'exam' ? '<span class="clk" id="qClock">--:--</span>' : ''}
      <span style="color:var(--${META[q.code].c})">${esc(byCode[q.code].name)}</span></div>
    <div class="pbar"><i style="width:${(Q.at + 1) / n * 100}%"></i></div>
    <div class="qtext">${esc(q.q)}</div>
    <div id="opts">${q.opts.map((o, i) => {
      let cls = '';
      if (reveal) cls = i === q.c ? ' ok' : (i === chosen ? ' no' : '');
      else if (i === chosen) cls = ' sel';
      return `<button class="opt${cls}" data-o="${i}"${reveal ? ' disabled' : ''}>
        <span class="lt">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`;
    }).join('')}</div>
    ${reveal ? `<div class="why"><b>${chosen === q.c ? 'Correct.' : 'Not quite.'}</b> ${q.why}
      ${q.ref ? `<span class="ref">${esc(q.ref)}</span>` : ''}</div>` : ''}
  </div>`);

  bind('[data-o]', e => {
    Q.ans[Q.at] = +e.currentTarget.dataset.o;
    if (Q.mode === 'practice') render();
    else { if (Q.at < n - 1) { Q.at++; render(); } else render(); }
  });

  const answeredAll = Q.ans.every(a => a >= 0);
  const btns = [];
  if (Q.at > 0) btns.push('<button class="btn grey" id="qPrev">&#8249; Back</button>');
  if (Q.at < n - 1) btns.push(`<button class="btn${chosen < 0 ? ' sec' : ''}" id="qNext">Next &#8250;</button>`);
  else btns.push(`<button class="btn grn" id="qDone">Finish${answeredAll ? '' : ' (' + Q.ans.filter(a => a < 0).length + ' blank)'}</button>`);
  html(`<div class="qfoot"><div class="brow">${btns.join('')}</div></div>`);
  if ($('#qPrev')) $('#qPrev').onclick = () => { Q.at--; render(); };
  if ($('#qNext')) $('#qNext').onclick = () => { Q.at++; render(); };

  /* The clock runs in exam mode only, and it never stops you — a real paper is timed
     but the point here is to feel the pace, not to have the app snatch the paper away
     mid-answer. Over the budget it simply turns red. */
  if (Q.mode === 'exam') {
    clearInterval(QCLK);
    const tick = () => {
      const el = $('#qClock'); if (!el) { clearInterval(QCLK); return; }
      const left = budget - Math.floor((Date.now() - Q.t0) / 1000);
      const over = left < 0, a = Math.abs(left);
      el.textContent = (over ? '+' : '') + pad(Math.floor(a / 60), 2) + ':' + pad(a % 60, 2);
      el.classList.toggle('over', over);
    };
    tick(); QCLK = setInterval(tick, 1000);
  } else clearInterval(QCLK);
  if ($('#qDone')) $('#qDone').onclick = finishQuiz;
};

function finishQuiz() {
  clearInterval(QCLK);
  qtClear();
  /* Remember what was got wrong, so it can be drilled later, and push the next
     sighting out. Only for questions actually reached: ending a quiz early used
     to mark every question you never saw as wrong, which filled Drill my
     mistakes with questions you had not been asked. */
  Q.qs.forEach((q, i) => {
    if (!Q.shown[i]) return;
    /* A worked problem or a METAR group is regenerated with new numbers every
       time, so it has no identity to schedule and no business in the
       wrong-answer pile, which only serves questions the drill can find. */
    if (q.work || q.metar) return;
    const k = qKey(q), ok = Q.ans[i] === q.c;
    S.seen[k] = (S.seen[k] || 0) + 1;
    if (ok) { if (S.wrong[k]) { S.wrong[k]--; if (!S.wrong[k]) delete S.wrong[k]; } }
    else S.wrong[k] = (S.wrong[k] || 0) + 1;
    scheduleQ(k, ok);
  });
  const correct = Q.qs.reduce((a, q, i) => a + (Q.ans[i] === q.c ? 1 : 0), 0);
  Q.correct = correct;
  Q.pct = Math.round(correct / Q.qs.length * 100);
  Q.secs = Math.round((Date.now() - Q.t0) / 1000);
  S.hist.unshift({ t: Q.title, n: Q.qs.length, c: correct, p: Q.pct, d: Date.now() });
  S.hist = S.hist.slice(0, 40);
  // only a quiz drawn from the whole bank is a mock of that subject
  const wholeBank = !(Q.opt && (Q.opt.pool || Q.opt.poolFn));
  if (Q.codes.length === 1 && wholeBank) {
    const c = Q.codes[0];
    if (S.best[c] == null || Q.pct > S.best[c]) S.best[c] = Q.pct;
  }

  /* Timed mode has already scored each question as it was answered, because the
     speed bonus needs the clock that was running at the time. The other modes
     score here, with no speed component. */
  Q.award = Q.award || { base: 0, speed: 0, banked: 0, pass: 0 };
  if (Q.mode !== 'timed') {
    Q.qs.forEach((q, i) => {
      const ok = Q.ans[i] === q.c;
      const a = awardQuestion(q, ok, null, 0);
      Q.award.base += ok ? POINTS.perCorrect : 0;
      Q.award.banked += a.gain;
    });
  }
  const pass = Q.pct >= PASS_MARK;
  /* Only a quiz drawn from a subject's whole bank can claim its pass bonus. A
     hand-picked pool of twelve easy ones is not a mock of that subject. */
  Q.award.pass = (pass && Q.codes.length === 1 && wholeBank)
    ? awardPass(Q.codes[0], Q.qs.length) : 0;
  Q.award.total = Q.award.banked + Q.award.pass;
  /* What the answers were worth less what was banked: points you had already
     earned on these same questions. Shown so the total is never a mystery. */
  Q.award.held = Q.award.base + Q.award.speed - Q.award.banked;
  Q.newBadges = checkBadges({ passed: pass, pct: Q.pct, n: Q.qs.length });

  save();
  stack.pop();            // drop quizrun so Back from results lands sensibly
  go('quizres');
}

/* ---------------------------- timed mode ----------------------------
   The one mode where the clock can take a question away from you. Practice stays
   untimed; exam keeps its whole-paper clock that never stops you.

   The view is NOT re-rendered when an answer is picked — re-rendering would
   restart the countdown — so the answered state is patched into the DOM in place.
   Next then advances by itself after ten seconds unless you touch the screen. */

const AUTO_NEXT = 10;
const QT = { t: null, end: 0, total: 1, auto: null, autoEnd: 0, locked: false };
function qtStop() { clearInterval(QT.t); QT.t = null; }
function qtStopAuto() { clearInterval(QT.auto); QT.auto = null; }
function qtClear() { qtStop(); qtStopAuto(); }

/* Questions with working to do get a longer clock. Word count alone would give
   "magnetic heading 040, relative bearing 060" 35 seconds against the real
   paper's 90, because the arithmetic is not in the word count. */
const CALC_RE = /(1 in 60|relative bearing|magnetic bearing|true bearing|bearing to the|safety altitude|ground roll|take-?off run|landing distance|centre of gravity|\bCG\b|pressure altitude|density altitude|fuel required|fuel burn|\bmoment\b)/i;
const CALC_NUM = /\b\d[\d,.]*\s*(NM|kt|ft|kg|lb|mb|hPa|%|min|litres?|USG)\b/gi;
/* Either a named piece of working, or two or more figures with units to put
   together. Eight questions in the bank qualify; being generous on a ninth that
   turns out to be recall costs nothing, being stingy on a real calculation does. */
const isCalcQ = q => (CALC_RE.test(q.q) && /\d/.test(q.q))
  || (q.q.match(CALC_NUM) || []).length >= 2;
function timeFor(q) {
  if (q.diag) return 50;    // you have to look at the drawing before you can point at it
  const w = (q.q + ' ' + (q.opts || []).join(' ')).split(/\s+/).length;
  const base = w <= 25 ? 35 : w <= 45 ? 45 : w <= 70 ? 60 : 75;
  return base + (isCalcQ(q) ? 45 : 0);
}
const qtLeft = () => QT.end ? Math.max(0, Math.min(1, (QT.end - Date.now()) / QT.total)) : 0;

/** One-shot visual: a tick/cross burst, or the points flying up. */
function fx(cls, txt) {
  let el = document.querySelector('.' + cls);
  if (!el) { el = document.createElement('div'); el.className = cls; document.body.appendChild(el); }
  el.textContent = txt;
  el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
}

/** Which questions need the rich renderer rather than the plain options list. */
const richType = q => !!(q.diag || q.work || q.metar || (Q.typed && numOf(q)));
/** An explicit answer where the question carries one, else parsed from the options. */
const numFor = q => q.num || (Q.typed ? numOf(q) : null);

/**
 * One renderer for all three ways of answering, with the clock optional.
 *
 * Timed mode gets the countdown and the self-advancing Next. Practice and exam
 * get neither, but still need this path, because a tap-the-diagram or
 * type-the-answer question has nothing for the plain options list to draw — which
 * is how a diagram miss used to vanish inside Drill my mistakes.
 *
 * It never re-renders on answering (that would restart the clock), so what was
 * chosen is kept in Q.pick and repainted when you come back to the question.
 */
function richRun() {
  const q = Q.qs[Q.at], n = Q.qs.length, secs = timeFor(q);
  Q.shown[Q.at] = 1;
  // a worked problem is never timed: you are meant to go away and work it out
  const timed = Q.mode === 'timed' && !q.work;
  const dq = q.diag || null;                       // tap a region of a drawing
  const num = dq ? null : numFor(q);               // or type the number
  const pick = Q.pick[Q.at];
  const done = pick !== undefined;                 // revisiting one already answered
  QT.locked = done;

  navbar(Q.title, `<button id="qQuit" style="color:var(--blue)">End</button>`);
  $('#qQuit').onclick = () => {
    /* Hold the clock while the sheet is up — it would be unfair to run it behind a
       dialog — and give back exactly what was left if they decide to carry on. */
    const rest = QT.t ? Math.max(0, QT.end - Date.now()) : 0;
    qtClear();
    askConfirm({ title: 'End this quiz?',
      body: 'Your answers so far will be scored, and any you have not reached count as blank.',
      yes: 'End and score' },
      finishQuiz,
      () => { if (rest && !QT.locked) qtStart(secs, rest); });
  };

  html(`<div class="qwrap">
    <div class="qmeta"><span>Question ${Q.at + 1} of ${n}</span>
      <span style="color:var(--${META[q.code].c})">${esc(byCode[q.code].name)}</span></div>
    <div class="pbar"><i style="width:${Q.at / n * 100}%"></i></div>
    ${timed && !done ? `<div class="trow" id="trow">
      <div class="tring"><svg viewBox="0 0 36 36" aria-hidden="true">
        <circle class="tbg" cx="18" cy="18" r="15.9"/>
        <circle class="tfg" cx="18" cy="18" r="15.9" stroke-dashoffset="0"/></svg>
        <b id="tnum">${secs}</b></div>
      <div class="tbar"><i id="tfill" style="width:100%"></i></div>
      <span class="tlbl" id="tlbl">+${POINTS.speedMax} bonus</span>
    </div>` : ''}
    <div class="qtext">${dq || q.work || q.metar ? q.q : esc(q.q)}</div>
    ${q.work ? `<button class="btn sec sm" id="qTool" style="margin-bottom:10px">
      Open ${esc(q.work.label)} &#8599;</button>` : ''}
    ${dq ? diagMarkup(dq)
      : num ? typedPad(num)
      : `<div id="opts">${q.opts.map((o, i) =>
          `<button class="opt" data-o="${i}"><span class="lt">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`
        ).join('')}</div>`}
    <div id="after"></div>
  </div>`);

  const btns = [];
  // going back is only barred while a clock is running, where it would be free money
  if (!timed && Q.at > 0) btns.push('<button class="btn grey" id="qPrev">&#8249; Back</button>');
  btns.push(`<button class="btn${timed ? ' auto' : ''}" id="qNext"${timed && !done ? ' disabled' : ''}>`
    + `${timed ? '<i class="autofill"></i>' : ''}<span>${Q.at === n - 1 ? 'Finish' : 'Next'}</span></button>`);
  html(`<div class="qfoot"><div class="brow">${btns.join('')}</div>
    <div class="thint" id="thint">${done ? ''
      : dq ? 'Tap the drawing'
      : num ? 'No options — type it'
      : timed ? 'No going back — your answer locks'
      : 'Pick an answer'}</div></div>`);

  if (dq) diagSetup(dq, secs, done);
  else if (num) bindTypedPad(secs, done);
  else if (!done) bind('[data-o]', e => answerPicked(+e.currentTarget.dataset.o, secs));
  if ($('#qPrev')) $('#qPrev').onclick = () => { qtClear(); Q.at--; render(); };
  /* Opening the tool pushes a view; Back returns here and re-renders. The numbers
     survive because they were generated once, into Q.qs, not on every render. */
  if ($('#qTool')) $('#qTool').onclick = () => {
    qtClear();
    // put the tool on THIS problem, or it opens on whatever it showed last
    if (q.setup) q.setup();
    go(q.work.tool);
  };
  $('#qNext').onclick = richNext;

  if (done) repaintAnswered(q, dq, num, pick);
  else if (timed) qtStart(secs);
}

/** Put a revisited question back the way it was left. */
function repaintAnswered(q, dq, num, pick) {
  if (dq) paintDiag(dq, pick);
  else if (num) paintTyped(num, pick, Q.ans[Q.at] === q.c);
  else paintOpts(q, pick);
  const ok = Q.ans[Q.at] === q.c, blank = pick === -1 || pick === '';
  $('#after').innerHTML = `<div class="why"><b>${blank ? 'Time&rsquo;s up.'
    : ok ? 'Correct.' : 'Not quite.'}</b> ${q.why}
    ${q.ref ? `<span class="ref">${esc(q.ref)}</span>` : ''}</div>`;
}

function qtStart(secs, remainMs) {
  qtStop();
  QT.total = secs * 1000;
  QT.end = Date.now() + Math.min(QT.total, remainMs == null ? QT.total : remainMs);
  const row = $('#trow'), num = $('#tnum'), fill = $('#tfill'), lbl = $('#tlbl');
  const fg = row.querySelector('.tfg');
  let last = null;
  const tick = () => {
    if (!document.body.contains(row)) { qtStop(); return; }
    const left = Math.max(0, QT.end - Date.now()), frac = left / QT.total, sec = Math.ceil(left / 1000);
    if (sec !== last) {
      num.textContent = sec;
      num.classList.remove('bump'); void num.offsetWidth; num.classList.add('bump');
      last = sec;
    }
    fg.setAttribute('stroke-dashoffset', String(100 - frac * 100));
    fill.style.width = (frac * 100) + '%';
    row.classList.toggle('t-mid', frac <= 0.5 && left > 5000);
    row.classList.toggle('t-low', left <= 5000);
    const b = speedBonus(frac, secs);
    lbl.textContent = b ? '+' + b + ' bonus' : 'no bonus';
    lbl.style.color = b ? 'var(--green)' : '';
    if (left === 0) {
      qtStop();
      // whichever way this question is being asked, the clock ends it
      const cur = Q.qs[Q.at];
      if (cur.diag) answerTapped(null, secs);
      else if (Q.typed && numOf(cur)) answerTyped(null, secs);
      else answerPicked(-1, secs);
    }
  };
  tick();
  QT.t = setInterval(tick, 100);
}

function paintOpts(q, picked) {
  document.querySelectorAll('.opt').forEach(b => {
    const i = +b.dataset.o;
    b.disabled = true;
    if (i === q.c) b.classList.add('ok');
    else if (i === picked) b.classList.add('no');
    else b.classList.add('faded');
  });
}
/** picked is -1 when the clock ran out. */
function answerPicked(picked, secs) {
  if (QT.locked) return;
  const q = Q.qs[Q.at], ok = picked === q.c;
  Q.ans[Q.at] = picked;
  Q.pick[Q.at] = picked;
  settleAnswer(ok, picked < 0, secs, () => paintOpts(q, picked));
}

/** Everything that happens once an answer is in, however it was given. */
function settleAnswer(ok, timedOut, secs, paint) {
  const timed = Q.mode === 'timed';
  QT.locked = true;
  const left = timed ? qtLeft() : null;   // no clock, no speed bonus
  qtStop();
  const q = Q.qs[Q.at];
  const a = awardQuestion(q, ok, left, secs);
  Q.award.base += ok ? POINTS.perCorrect : 0;
  Q.award.speed += a.speed;
  Q.award.banked += a.gain;

  paint();
  const row = $('#trow'); if (row) row.classList.add('spent');

  const lead = timedOut ? '<b>Time&rsquo;s up.</b> ' : ok ? '<b>Correct.</b> ' : '<b>Not quite.</b> ';
  $('#after').innerHTML = `<div class="why">${lead}${q.why}
    ${q.ref ? `<span class="ref">${esc(q.ref)}</span>` : ''}</div>`;

  fx('qburst', ok ? '✅' : timedOut ? '⏱️' : '❌');
  if (a.gain) fx('pfly', '+' + a.gain);
  $('#thint').innerHTML = a.gain
    ? `+${POINTS.perCorrect} correct${timed
        ? (a.speed ? ' &middot; +' + a.speed + ' speed' : ' &middot; no speed bonus') : ''}`
    : ok ? `You have already banked ${a.had} on this one — beat that to earn more`
         : 'No points for this one';
  $('#qNext').disabled = false;
  save();
  if (timed) qtStartAuto();
}

/* ---------- type the answer ----------
   44 of the 486 questions have a bare number for their correct option, so they can
   be asked without options at all. Multiple choice lets you eliminate your way to
   an answer you could not have produced; a keypad does not. */
const NUM_ANS = /^(?:about |approximately |around )?(-?\d[\d,]*(?:\.\d+)?)\s*(°|deg|degrees|kt|NM|ft|kg|lb|mb|hPa|%|min|minutes|m|km|litres?)?\.?$/i;
function numOf(q) {
  const txt = (q.opts ? q.opts[q.c] : q.a[q.c]) || '';
  const m = NUM_ANS.exec(String(txt).trim());
  return m ? { v: parseFloat(m[1].replace(/,/g, '')), unit: (m[2] || '').trim() } : null;
}
const numericPool = () => bank(SUBJECTS.map(s => s.code)).filter(numOf);

function typedPad(n) {
  return `<div class="numbox">
      <div class="numv ghost" id="numv">—</div>
      <div class="numu" id="numu">${n.unit ? esc(n.unit) : 'the number'}</div>
      <div class="pad" id="pad">
        ${[1,2,3,4,5,6,7,8,9].map(d => `<button data-k="${d}">${d}</button>`).join('')}
        <button data-k="${n.neg ? 'neg' : '.'}">${n.neg ? '&plusmn;' : '.'}</button>
        <button data-k="0">0</button>
        <button class="alt" data-k="del">&#9003;</button>
        <button class="go" data-k="go" disabled>Check</button>
      </div></div>`;
}
function bindTypedPad(secs, done) {
  if (done) return;
  let buf = '';
  const v = $('#numv'), go = document.querySelector('[data-k="go"]');
  const paint = () => {
    v.textContent = buf === '' ? '—' : buf;
    v.classList.toggle('ghost', buf === '');
    go.disabled = buf === '';
  };
  bind('#pad button', e => {
    if (QT.locked) return;
    const k = e.currentTarget.dataset.k;
    if (k === 'del') buf = buf.slice(0, -1);
    else if (k === 'go') return answerTyped(buf, secs);
    else if (k === '.') { if (buf.indexOf('.') < 0 && buf) buf += '.'; }   // one point, not leading
    else if (k === 'neg') buf = buf[0] === '-' ? buf.slice(1) : '-' + buf;   // M03 is minus three
    else if (buf.length < 7) buf += k;
    paint();
  });
  paint();
}
/* ---------- work it on the real tool ----------
   The Limits page calls the navigation computer "covered, with a caveat" and the
   chart "partly covered": the tools are there, but nothing ever asked you to use
   them. These questions do. Each one opens the tool you already built, and every
   answer is computed by the app's own solver rather than written down by hand, so
   the question and the tool can never disagree.

   Always untimed. You are meant to go away and work it out, and a clock that kept
   running while you did would only teach you to guess.

   The key is the TEMPLATE, not the variant: a fresh set of numbers each time would
   otherwise be a fresh question with a fresh 20 points, forever. */
/* The tool views only initialise their state when it is null, so a setup that
   assigned a bare object would leave every other default missing and the view
   would throw reaching for one. These merge over the same defaults the views use. */
function crpInit(over) {
  CRP = Object.assign({ rot: 0, task: 'tsd', v: {}, said: '', pa: null, oat: null, side: 'comp' },
                      CRP || {}, over);
}
function chInit(over) {
  CH = Object.assign({ i: 0, rot: 0, cx: 0, cy: 0, placed: false, v: {}, said: '', tab: 'plot' },
                     CH || {}, over);
}
function shInit(over) {
  SH = Object.assign({ tab: 'mb', m: { bem: 700, front: 160, rear: 0, bag: 10 },
                       litres: 120, burn: 60, fuelArm: 2.41,
                       p: { oat: 20, elev: 500, mass: 1000, wind: 0, surf: 'paved', slope: 0, kind: 'to' } },
                     SH || {}, over);
}

const rpick = a => a[Math.floor(Math.random() * a.length)];
const round = (v, d) => Math.round(v * Math.pow(10, d)) / Math.pow(10, d);

const WORK = [
  { id: 'tsd', code: '060', tool: 'crp', label: 'the navigation computer',
    gen: () => {
      const spd = rpick([85, 90, 95, 100, 110, 120]), dist = rpick([24, 30, 36, 45, 52, 60]);
      const mins = CRP_TASKS.find(t => t.k === 'tsd').solve({ spd: spd, dist: dist }).mins;
      return { setup: () => crpInit({ side: 'comp', task: 'tsd', v: {}, said: '' }),
        q: `Groundspeed ${spd} kt, leg distance ${dist} NM. How long does the leg take?`,
        v: round(mins, 1), unit: 'min', tol: 0.6,
        why: `${dist} NM at ${spd} kt: ${dist} &times; 60 &divide; ${spd} = <b>${round(mins, 1)} min</b>. `
           + 'On the CRP-1, speed on the outer against the 60 index.' };
    } },
  { id: 'fuel', code: '060', tool: 'crp', label: 'the navigation computer',
    gen: () => {
      const rate = rpick([22, 25, 28, 30, 34]), mins = rpick([40, 50, 65, 75, 90]);
      const qty = CRP_TASKS.find(t => t.k === 'fuel').solve({ rate: rate, mins: mins }).qty;
      return { setup: () => crpInit({ side: 'comp', task: 'fuel', v: {}, said: '' }),
        q: `Fuel flow ${rate} litres an hour, airborne ${mins} minutes. How much fuel is used?`,
        v: round(qty, 1), unit: 'litres', tol: 0.8,
        why: `${rate} l/h for ${mins} min: ${rate} &times; ${mins} &divide; 60 = <b>${round(qty, 1)} litres</b>. `
           + 'Same setting as time and distance — flow on the outer against the 60 index.' };
    } },
  { id: 'tas', code: '060', tool: 'crp', label: 'the navigation computer',
    gen: () => {
      const ras = rpick([90, 100, 110, 120]), pa = rpick([3000, 4000, 5000, 6000]),
            oat = rpick([-5, 0, 5, 10, 15]);
      const tas = CRP_TASKS.find(t => t.k === 'tas').solve({ ras: ras, pa: pa, oat: oat }).tas;
      return { setup: () => crpInit({ side: 'comp', task: 'tas', v: {}, said: '' }),
        q: `RAS ${ras} kt at a pressure altitude of ${pa.toLocaleString()} ft, air temperature ${oat}&deg;C. What is the TAS?`,
        v: Math.round(tas), unit: 'kt', tol: 2,
        why: `<b>${Math.round(tas)} kt.</b> In the airspeed window, set ${pa.toLocaleString()} ft against `
           + `${oat}\u00b0C, then read TAS on the outer against RAS on the inner.` };
    } },
  /* Heading and groundspeed are asked separately on purpose: one keypad cannot
     take two answers, and a part-right answer should not score as wrong. */
  { id: 'wind-hdg', code: '060', tool: 'crp', label: 'the navigation computer',
    gen: () => {
      const w = windCase();
      return { setup: () => crpInit({ side: 'wind', v: {}, said: '' }),
        q: `Wind ${pad(w.dir, 3)}/${w.spd}, TAS ${w.tas} kt, required track ${pad(w.trk, 3)}&deg;. `
           + 'What heading do you steer?',
        v: w.hdg, unit: '\u00b0', tol: 2, mod360: true,
        why: `The wind pushes you ${w.wca > 0 ? 'left' : 'right'}, so you correct `
           + `${w.wca > 0 ? 'right' : 'left'} ${Math.abs(w.wca).toFixed(0)}\u00b0: `
           + `${pad(w.trk, 3)} ${w.wca > 0 ? '+' : '\u2212'} ${Math.abs(w.wca).toFixed(0)} = <b>${pad(w.hdg, 3)}\u00b0</b>. `
           + 'Groundspeed comes off the same setting.' };
    } },
  { id: 'wind-gs', code: '060', tool: 'crp', label: 'the navigation computer',
    gen: () => {
      const w = windCase();
      return { setup: () => crpInit({ side: 'wind', v: {}, said: '' }),
        q: `Wind ${pad(w.dir, 3)}/${w.spd}, TAS ${w.tas} kt, required track ${pad(w.trk, 3)}&deg;. `
           + 'What is the groundspeed?',
        v: w.gs, unit: 'kt', tol: 3,
        why: `<b>${w.gs} kt.</b> With the wind mark set and the grid under it, groundspeed reads off `
           + `under the centre dot. Heading for this one is ${pad(w.hdg, 3)}&deg;.` };
    } },
  { id: 'chart-trk', code: '060', tool: 'chart', label: 'the chart',
    gen: () => {
      const li = Math.floor(Math.random() * CH_LEGS.length), leg = CH_LEGS[li];
      const A = afByCode(leg[0]), B = afByCode(leg[1]);
      if (!A || !B) return null;
      const a = [A[3], A[4]], b = [B[3], B[4]];
      const t = chartTrack(a, b, (a[1] + b[1]) / 2);
      return { setup: () => chInit({ i: li, v: {}, said: '', tab: 'plot' }),
        q: `Measure the <b>true track</b> from ${esc(A[0])} (${esc(A[1])}) to ${esc(B[0])} (${esc(B[1])}).`,
        // the same tolerance the chart tool itself accepts, at the same meridian
        v: Math.round(t), unit: '\u00b0 true', tol: 3, mod360: true,
        why: `<b>${pad(Math.round(t), 3)}\u00b0 true</b>, measured at the mid-point meridian. `
           + 'The meridians converge, so where you measure it matters.' };
    } },
  { id: 'chart-dist', code: '060', tool: 'chart', label: 'the chart',
    gen: () => {
      const li = Math.floor(Math.random() * CH_LEGS.length), leg = CH_LEGS[li];
      const A = afByCode(leg[0]), B = afByCode(leg[1]);
      if (!A || !B) return null;
      const nm = haversineNM([A[3], A[4]], [B[3], B[4]]);
      return { setup: () => chInit({ i: li, v: {}, said: '', tab: 'plot' }),
        q: `How far is it from ${esc(A[0])} (${esc(A[1])}) to ${esc(B[0])} (${esc(B[1])})?`,
        v: Math.round(nm), unit: 'NM', tol: Math.max(2, nm * 0.04),
        why: `<b>${Math.round(nm)} NM</b> great-circle. On the 1:500,000 you would step it off `
           + 'along the scale, or use the latitude scale at the side — one minute of latitude is one NM.' };
    } },
  { id: 'mb-mass', code: '030', tool: 'sheets', label: 'the loading sheet',
    gen: () => {
      const c = loadCase();
      return { setup: () => c.load(),
        q: `${c.text} What is the take-off mass?`,
        v: Math.round(c.m), unit: 'kg', tol: 1.5,
        why: `<b>${Math.round(c.m)} kg.</b> ${c.fuelKg} kg of fuel (${c.litres} litres at `
           + `${AVGAS_KG_L} kg/litre) on top of ${c.dry} kg. MTOM is ${SH_ENV.mtom} kg.` };
    } },
  { id: 'mb-cg', code: '030', tool: 'sheets', label: 'the loading sheet',
    gen: () => {
      const c = loadCase();
      return { setup: () => c.load(),
        q: `${c.text} Where is the centre of gravity at take-off?`,
        v: round(c.cg, 2), unit: 'm aft of datum', tol: 0.03,
        why: `<b>${round(c.cg, 2)} m.</b> Total moment ${round(c.mom, 1)} kg&middot;m divided by `
           + `${Math.round(c.m)} kg. The aft limit is ${SH_ENV.aft} m.` };
    } }
];

/** One wind triangle, solved with the trigonometry the CRP-1 does mechanically. */
function windCase() {
  const dir = rpick([20, 60, 120, 200, 250, 290, 340]), spd = rpick([10, 15, 20, 25]),
        tas = rpick([90, 100, 110, 120]), trk = rpick([0, 45, 90, 135, 180, 225, 270, 315]);
  const rel = (dir - trk) * Math.PI / 180;
  const wca = Math.asin(spd * Math.sin(rel) / tas) * 180 / Math.PI;
  const gs = tas * Math.cos(wca * Math.PI / 180) - spd * Math.cos(rel);
  return { dir: dir, spd: spd, tas: tas, trk: trk, wca: wca,
           hdg: ((Math.round(trk + wca) % 360) + 360) % 360, gs: Math.round(gs) };
}

/** One loading of the invented aeroplane the sheets view already uses. */
function loadCase() {
  const front = rpick([140, 155, 170, 185]), rear = rpick([0, 75, 150]),
        bag = rpick([0, 10, 20, 30]), litres = rpick([60, 80, 100, 120]);
  const bem = 700;
  const arms = {}; SH_ITEMS.forEach(([k, , arm]) => arms[k] = arm);
  const fuelKg = round(litres * AVGAS_KG_L, 1);
  const m = bem + front + rear + bag + fuelKg;
  const mom = bem * arms.bem + front * arms.front + rear * arms.rear + bag * arms.bag + fuelKg * 2.41;
  return { text: `Basic empty mass ${bem} kg at ${arms.bem} m, pilot and front passenger ${front} kg `
        + `at ${arms.front} m, rear seats ${rear} kg at ${arms.rear} m, baggage ${bag} kg at `
        + `${arms.bag} m, and ${litres} litres of fuel at 2.41 m.`,
    m: m, mom: mom, cg: mom / m, fuelKg: fuelKg, litres: litres, dry: bem + front + rear + bag,
    load: () => shInit({ tab: 'mb', m: { bem: bem, front: front, rear: rear, bag: bag },
                         litres: litres, fuelArm: 2.41 }) };
}

/** One question per template, numbers generated once so the tool trip is stable. */
function workPool() {
  const out = [];
  WORK.forEach(t => {
    const g = t.gen();
    if (!g) return;
    out.push({ code: t.code, i: 'w' + t.id, work: t, opts: [], c: 0, setup: g.setup,
               q: g.q, why: g.why, ref: 'Worked on ' + t.label,
               num: { v: g.v, unit: g.unit, tol: g.tol, mod360: !!g.mod360 } });
  });
  return out;
}

/* ---------- decode a METAR ----------
   Decoding only. The weather view already says never to treat one number as a
   go/no-go, and the Limits page says nothing here is a recommendation, so these
   ask what the groups MEAN and never whether you should fly.

   It reads the real observation for your airfield when there is one, and falls
   back to these examples when there is not, or when you are offline. */
const METAR_FIXTURES = [
  'EGLL 271350Z 25012KT 9999 FEW035 12/07 Q1015',
  'EGKK 271420Z 18015G27KT 6000 -RA BKN008 OVC012 09/08 Q0998',
  'EGPF 270950Z 30008KT 3000 BR SCT004 02/02 Q1030',
  'EGNX 271250Z 00000KT 9999 NSC M03/M06 Q1033',
  'EGSH 271320Z 09010KT 1200 FG OVC002 05/05 Q1012',
  'EGBB 271420Z AUTO 21018G30KT 180V240 9999 BKN025 11/06 Q1004'
];

/**
 * Only the groups that can be read with certainty. Anything it is unsure of stays
 * null, and no question is ever asked about a null.
 */
function parseMetar(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const t = raw.trim().toUpperCase().replace(/=$/, '').split(/\s+/);
  if (t.length < 3) return null;
  const out = { station: null, wind: null, vis: null, cloud: null, temp: null,
                dew: null, qnh: null, cavok: false, raw: raw.trim() };
  // real reports often open with the METAR or SPECI keyword; the wind, visibility
  // and cloud groups are positional, so everything shifts if it is not skipped
  let i = 0;
  if (t[i] === 'METAR' || t[i] === 'SPECI') i++;
  if (/^[A-Z]{4}$/.test(t[i])) { out.station = t[i]; i++; }
  if (/^\d{6}Z$/.test(t[i])) i++;
  if (t[i] === 'AUTO' || t[i] === 'COR') i++;
  const m = /^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?(KT|MPS)$/.exec(t[i] || '');
  if (m) {
    const kt = x => m[4] === 'KT' ? +x : Math.round(+x * 1.94384);
    out.wind = { dir: m[1] === 'VRB' ? 'VRB' : +m[1], spd: kt(m[2]),
                 gust: m[3] ? kt(m[3]) : null, calm: m[1] === '000' && +m[2] === 0 };
    i++;
    if (/^\d{3}V\d{3}$/.test(t[i] || '')) i++;
  }
  if (t[i] === 'CAVOK') { out.cavok = true; out.vis = 9999; out.cloud = 'CAVOK'; i++; }
  else if (/^\d{4}$/.test(t[i] || '')) { out.vis = +t[i]; i++; }
  const layers = [];
  t.forEach(tok => {
    // an automatic station reports the amount and base but not the type: OVC003///
    const c = /^(FEW|SCT|BKN|OVC)(\d{3})(CB|TCU|\/\/\/)?$/.exec(tok);
    if (c) layers.push({ code: c[1], ft: +c[2] * 100 });
    if (/^(NSC|NCD|SKC|CLR)$/.test(tok) && out.cloud == null) out.cloud = tok;
  });
  if (layers.length) { layers.sort((a, b) => a.ft - b.ft); out.cloud = layers[0]; }
  t.forEach(tok => {
    const d = /^(M?\d{2})\/(M?\d{2})$/.exec(tok);
    if (d && out.temp === null) {
      out.temp = (d[1][0] === 'M' ? -1 : 1) * +d[1].replace('M', '');
      out.dew  = (d[2][0] === 'M' ? -1 : 1) * +d[2].replace('M', '');
    }
  });
  t.forEach(tok => {
    const q = /^Q(\d{4})$/.exec(tok); if (q && out.qnh === null) out.qnh = +q[1];
    const a = /^A(\d{4})$/.exec(tok); if (a && out.qnh === null) out.qnh = Math.round(+a[1] / 100 * 33.8639);
  });
  return out;
}

const CLOUD_WORD = { FEW: 'few, one to two oktas', SCT: 'scattered, three to four oktas',
                     BKN: 'broken, five to seven oktas', OVC: 'overcast, eight oktas' };

/** One decode question per group that parsed, from a live METAR or an example. */
function metarPool() {
  const live = (WX.data && WX.data.source === 'metar' && WX.data.raw) ? WX.data.raw : null;
  const raw = live || rpick(METAR_FIXTURES);
  const d = parseMetar(raw);
  if (!d) return [];
  const head = `<div class="mraw">${esc(d.raw)}</div>`;
  const where = live ? 'the current observation for ' + esc(d.station || S.field)
                     : 'an example report';
  const out = [], add = (id, q, v, unit, why, extra) => out.push(Object.assign({
    code: '050', i: 'm' + id, metar: true, opts: [], c: 0,
    q: head + q, why: why, ref: 'Decoded from ' + where,
    num: Object.assign({ v: v, unit: unit, tol: 0 }, extra || {}) }));

  if (d.wind && d.wind.dir !== 'VRB' && !d.wind.calm) {
    add('wdir', 'Which direction is the wind from, in degrees?', d.wind.dir, '° true',
      `<b>${pad(d.wind.dir, 3)}°</b>. A METAR gives wind in degrees <b>true</b>; the tower gives `
      + 'it in degrees magnetic.', { mod360: true });
    add('wspd', 'What is the wind speed, in knots?', d.wind.spd, 'kt',
      `<b>${d.wind.spd} kt</b>${d.wind.gust ? `, gusting ${d.wind.gust} kt — the G group` : ''}.`);
  }
  // 9999 is a code for "ten kilometres or more", not a distance, so it is not asked as one
  if (d.vis != null && !d.cavok && d.vis < 9999) {
    add('vis', 'What is the visibility, in metres?', d.vis, 'm',
      `<b>${d.vis.toLocaleString()} m</b>, reported in metres. 9999 would have meant ten `
      + 'kilometres or more rather than a distance.');
  }
  if (d.cloud && typeof d.cloud === 'object') {
    add('cld', 'What is the base of the lowest cloud layer, in feet?', d.cloud.ft, 'ft',
      `<b>${d.cloud.ft.toLocaleString()} ft</b> — ${d.cloud.code}${pad(d.cloud.ft / 100, 3)} is `
      + `${CLOUD_WORD[d.cloud.code]} at ${d.cloud.ft / 100} hundred feet <b>above aerodrome level</b>.`);
  }
  if (d.temp != null) {
    add('temp', 'What is the temperature, in °C?', d.temp, '°C',
      `<b>${d.temp}°C</b>${d.temp < 0 ? ' — the M prefix means minus' : ''}, with a dew point of `
      + `${d.dew}°C. The spread is ${Math.abs(d.temp - d.dew)}°C.`, { neg: true });
  }
  if (d.qnh != null) {
    add('qnh', 'What is the QNH, in hectopascals?', d.qnh, 'hPa',
      `<b>${d.qnh} hPa</b>. Q is hectopascals; an A group would be inches of mercury.`);
  }
  return out;
}

/* ---------- tap the diagram ----------
   The 66 drawings already in the app become a question bank of their own: hide the
   caption that answers the question, make the regions live, and ask you to point. */
const diagPool = () => (window.DIAGQ || []).map((d, i) =>
  ({ code: d.code, i: 'd' + i, diag: d, q: d.q, why: d.why, ref: d.ref, opts: [], c: 0 }));

function diagMarkup(d) {
  const src = (window.DIAG || {})[d.d];
  if (!src) return '<div class="note o">Diagram missing.</div>';
  return `<div class="qdg" id="qdg">${src.svg}<div class="swipe">Swipe the drawing sideways to see all of it.</div></div>`;
}
/** Hide the giveaway text, lay the tappable regions over the drawing. */
function diagSetup(d, secs, done) {
  const wrap = $('#qdg'), svg = wrap.querySelector('svg');
  if (!svg) return;
  svg.querySelectorAll('text').forEach(t => {
    const x = parseFloat(t.getAttribute('x') || '0'), y = parseFloat(t.getAttribute('y') || '0');
    if ((d.hideY != null && y >= d.hideY) || (d.hideX != null && x >= d.hideX)) t.classList.add('hid');
  });
  const NS = 'http://www.w3.org/2000/svg';
  d.regions.forEach(r => {
    const el = document.createElementNS(NS, 'rect');
    el.setAttribute('class', 'hot');
    el.setAttribute('x', r.x); el.setAttribute('y', r.y);
    el.setAttribute('width', r.w); el.setAttribute('height', r.h);
    el.setAttribute('rx', '10');
    el.dataset.h = r.id;
    if (!done) el.addEventListener('click', () => answerTapped(r.id, secs));
    svg.appendChild(el);
  });
}
function paintDiag(d, id) {
  const wrap = $('#qdg'); if (!wrap) return;
  wrap.classList.add('done');
  wrap.querySelectorAll('.hot').forEach(h => {
    if (h.dataset.h === d.c) h.classList.add('ok');
    else if (h.dataset.h === id) h.classList.add('no');
  });
}
/** id is null when the clock ran out. */
function answerTapped(id, secs) {
  if (QT.locked) return;
  const q = Q.qs[Q.at], d = q.diag, ok = id === d.c;
  Q.ans[Q.at] = ok ? q.c : -1;
  Q.pick[Q.at] = id === null ? -1 : id;
  settleAnswer(ok, id == null, secs, () => paintDiag(d, id));
}

function paintTyped(n, raw, ok) {
  const v = $('#numv'); if (!v) return;
  const blank = raw === -1 || raw === '' || raw == null;
  v.textContent = blank ? '—' : raw;
  v.classList.remove('ghost');
  v.classList.add(ok ? 'ok' : 'no');
  const u = $('#numu');
  if (!ok && u) {
    u.style.color = 'var(--green)';
    // no space before a degree sign, a space before a word
    u.textContent = 'Answer: ' + n.v + (n.unit ? (/^°/.test(n.unit) ? '' : ' ') + n.unit : '');
  }
  document.querySelectorAll('#pad button').forEach(b => { b.disabled = true; });
}
/** raw is null when the clock ran out. */
function answerTyped(raw, secs) {
  if (QT.locked) return;
  const q = Q.qs[Q.at], n = numFor(q), timedOut = raw == null || raw === '';
  const val = timedOut ? null : parseFloat(String(raw).replace(/,/g, ''));
  /* A worked answer carries a tolerance, because a slide rule is not a calculator.
     Headings compare the short way round, so 359 and 001 are two degrees apart. */
  const diff = timedOut ? null
    : n.mod360 ? Math.abs(((val - n.v + 540) % 360) - 180) : Math.abs(val - n.v);
  const ok = !timedOut && diff <= (n.tol || 0);
  Q.pick[Q.at] = timedOut ? -1 : raw;
  /* Kept in the same shape the rest of the app reads, so scoring, the wrong-answer
     pile and the review screen all keep working. */
  Q.ans[Q.at] = ok ? q.c : -1;
  settleAnswer(ok, timedOut, secs, () => paintTyped(n, timedOut ? -1 : raw, ok));
}

function qtStartAuto() {
  qtStopAuto();
  QT.autoEnd = Date.now() + AUTO_NEXT * 1000;
  const btn = $('#qNext');
  const lbl = btn.querySelector('span'), bar = btn.querySelector('.autofill');
  const base = Q.at === Q.qs.length - 1 ? 'Finish' : 'Next';
  const paint = () => {
    if (!document.body.contains(btn)) { qtStopAuto(); return; }
    const left = Math.max(0, (QT.autoEnd - Date.now()) / 1000);
    lbl.textContent = base + ' · ' + Math.ceil(left);
    bar.style.width = ((1 - left / AUTO_NEXT) * 100) + '%';
    if (left <= 0) { qtStopAuto(); richNext(); }
  };
  paint();
  QT.auto = setInterval(paint, 100);
}

/** Reading the explanation should never cost you the page. */
function qtCancelAuto() {
  if (!QT.auto) return;
  qtStopAuto();
  const btn = $('#qNext'); if (!btn) return;
  btn.querySelector('span').textContent = Q.at === Q.qs.length - 1 ? 'Finish' : 'Next';
  btn.querySelector('.autofill').style.width = '0';
}
document.addEventListener('pointerdown', e => {
  if (!QT.auto) return;
  if (e.target && e.target.closest && e.target.closest('#qNext')) return;
  qtCancelAuto();
}, true);

function richNext() {
  qtClear();
  if (Q.at === Q.qs.length - 1) return finishQuiz();
  Q.at++;
  render();
}

VIEWS.quizres = function () {
  const pass = Q.pct >= PASS_MARK;
  navbar('Result', '');
  html(`<div class="score">
    <div style="position:relative">${ring(Q.pct, 150, pass ? 'green' : 'red', 11)}
      <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">
        <div class="big" style="color:var(--${pass ? 'green' : 'red'})">${Q.pct}<span style="font-size:26px">%</span></div>
      </div></div>
    <div class="lbl" style="color:var(--${pass ? 'green' : 'red'})">${pass ? 'Pass' : 'Below the pass mark'}</div>
    <div class="sub">${Q.correct} of ${Q.qs.length} correct · pass mark ${PASS_MARK}% ·
      ${Math.floor(Q.secs / 60)}m ${Q.secs % 60}s</div></div>`);

  // What the score would have meant on a real paper of this length.
  {
    const mg = margin(Q.qs.length), miss = Q.qs.length - Q.correct;
    const budget = Q.qs.length * SECS_PER_Q;
    html(`<div class="note ${pass ? 'b' : 'o'}" style="margin-top:14px">
      <b>${mg.need} of ${Q.qs.length} needed — you could afford ${mg.spare} wrong</b>
      You dropped ${miss}. ${Q.mode === 'exam'
        ? (Q.secs > budget
            ? 'You also ran ' + Math.round((Q.secs - budget) / 60) + ' min over a '
              + Math.round(budget / 60) + ' min allowance.'
            : 'Inside the ' + Math.round(budget / 60) + ' min allowance, with '
              + Math.round((budget - Q.secs) / 60) + ' min to spare.')
        : Q.mode === 'timed'
          ? 'Each question had its own clock, which is tighter than a real paper and '
            + 'meant to be. A paper gives you about ' + Math.round(SECS_PER_Q / 60 * 10) / 10 + ' min a question.'
          : 'This was practice mode, so it was untimed.'}</div>`);
  }

  /* The honest number. A question answered right a few days ago may be recall of
     the sitting rather than of the subject, so it is separated out: what predicts
     the exam is how you did on the ones that were new or overdue. */
  {
    const idx = Q.qs.map((q, i) => i).filter(i => Q.shown[i]);
    const ev = idx.filter(i => Q.fresh[i]), rec = idx.filter(i => !Q.fresh[i]);
    const got = a => a.filter(i => Q.ans[i] === Q.qs[i].c).length;
    if (ev.length && rec.length) {
      const e = got(ev), r = got(rec);
      html(`<div class="note" style="margin-top:12px">
        <b>${e} of ${ev.length} on the ones that count</b>
        Those were new to you or overdue for review. The other ${rec.length}
        you answered recently — you got ${r} — so getting them right may be
        remembering the question rather than knowing the answer.</div>`);
    } else if (ev.length === idx.length && idx.length) {
      html(`<div class="note b" style="margin-top:12px">
        <b>All ${idx.length} were new or overdue</b>
        None of these were fresh in your memory from a recent sitting, so this
        score is worth taking at face value.</div>`);
    } else if (rec.length === idx.length && idx.length) {
      html(`<div class="note o" style="margin-top:12px">
        <b>You answered all ${idx.length} of these recently</b>
        Treat this score as close to meaningless — it mostly measures how well you
        remember the questions. Come back when they are due.</div>`);
    }
  }

  // per-subject breakdown when the quiz spanned more than one
  if (Q.codes.length > 1) {
    const by = {};
    Q.qs.forEach((q, i) => {
      by[q.code] = by[q.code] || { n: 0, c: 0 };
      by[q.code].n++; if (Q.ans[i] === q.c) by[q.code].c++;
    });
    html('<h2 class="sec">By subject</h2><div class="grp">' + Object.keys(by).sort().map(c => {
      const b = by[c], p = Math.round(b.c / b.n * 100);
      return `<div class="row"><div class="ic" style="--c:var(--${META[c].c})">${c}</div>
        <div class="tx"><b>${esc(byCode[c].name)}</b><i>${b.c} of ${b.n} correct</i>
        <div class="pbar" style="margin-top:7px"><i style="width:${p}%;background:var(--${p >= PASS_MARK ? 'green' : 'orange'})"></i></div></div>
        <div class="val">${p}%</div></div>`;
    }).join('') + '</div>');
  }

  // --- what this attempt paid, and why it paid that
  {
    const a = Q.award || { base: 0, speed: 0, banked: 0, pass: 0, held: 0, total: 0 };
    const rows = [];
    rows.push(`<div class="row"><div class="ic" style="--c:var(--blue)">+</div>
      <div class="tx"><b>Correct answers</b><i>${Q.correct} &times; ${POINTS.perCorrect}</i></div>
      <div class="val">${a.base ? '+' + a.base : '—'}</div></div>`);
    if (Q.mode === 'timed') {
      rows.push(`<div class="row"><div class="ic" style="--c:var(--orange)">&#9201;</div>
        <div class="tx"><b>Speed bonus</b><i>${a.speed ? 'Answered while you still knew it'
          : 'Nothing inside the bonus window'}</i></div>
        <div class="val">${a.speed ? '+' + a.speed : '—'}</div></div>`);
    }
    /* The one number that needs explaining: points these questions had already
       paid you on an earlier attempt, which is what stops a reshuffled quiz being
       an infinite tap. */
    if (a.held > 0) {
      rows.push(`<div class="row"><div class="ic" style="--c:var(--tx3)">&minus;</div>
        <div class="tx"><b>Already banked</b><i>Earned on these questions before — only
          beating your old answer pays again</i></div>
        <div class="val" style="color:var(--tx2)">&minus;${a.held}</div></div>`);
    }
    if (a.pass) {
      rows.push(`<div class="row"><div class="ic" style="--c:var(--green)">&#9733;</div>
        <div class="tx"><b>First pass of ${esc(byCode[Q.codes[0]].name)}</b><i>Once per subject</i></div>
        <div class="val">+${a.pass}</div></div>`);
    }
    rows.push(`<div class="row"><div class="ic" style="--c:var(--tx3)">&Sigma;</div>
      <div class="tx"><b>Total</b></div>
      <div class="val" style="color:var(--${a.total ? 'green' : 'tx2'})">${a.total ? '+' + a.total : '0'}</div></div>`);
    html(`<h2 class="sec">Points</h2><div class="grp">${rows.join('')}</div>`);

    const p = totalPts(), lv = levelOf(p);
    const span = lv.next ? lv.next.min - lv.level.min : 1;
    const fill = lv.next ? Math.round((p - lv.level.min) / span * 100) : 100;
    html(`<div class="hero" style="margin-top:10px">
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
        <div class="ch" style="margin:0">${esc(lv.level.name)}</div>
        <div style="font-size:17px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--blue)">
          ${p.toLocaleString()}<span style="font-size:12px;color:var(--tx2);margin-left:3px">pts</span></div></div>
      <div class="pbar" style="margin-top:9px"><i style="width:${fill}%"></i></div>
      <div class="p" style="font-size:13px;margin-top:7px">${lv.next
        ? (lv.next.min - p).toLocaleString() + ' points to ' + esc(lv.next.name)
        : esc(lv.level.blurb)}</div></div>`);

    if (Q.newBadges && Q.newBadges.length) {
      html(`<h2 class="sec">${Q.newBadges.length === 1 ? 'Badge earned' : 'Badges earned'}</h2>
        <div class="grp">${Q.newBadges.map(b => `<div class="row">
          <div class="ic" style="--c:var(--fill2);font-size:17px">${b.icon}</div>
          <div class="tx"><b>${esc(b.name)}</b><i>${esc(b.how)}</i></div></div>`).join('')}</div>`);
    }
  }

  const wrong = Q.qs.map((q, i) => i).filter(i => Q.ans[i] !== Q.qs[i].c);
  html(`<div class="brow" style="margin-top:18px">
    <button class="btn" id="rv">Review ${wrong.length ? 'mistakes' : 'answers'}</button>
    <button class="btn sec" id="ag">Try again</button></div>`);
  $('#rv').onclick = () => go('quizreview', { only: wrong.length ? 'wrong' : 'all' });
  $('#ag').onclick = () => {
    stack.pop();
    // the original options, so Type the answer and Tap the diagram come back as themselves
    startQuiz(Q.opt || { codes: Q.codes, n: Q.qs.length, mode: Q.mode, title: Q.title });
  };
  html(`<button class="btn grey" style="margin-top:10px" id="dn">Done</button>`);
  $('#dn').onclick = () => tab('quiz');
};

VIEWS.quizreview = function (p) {
  const only = p.only;
  navbar('Review', '');
  const idxs = Q.qs.map((q, i) => i).filter(i => only !== 'wrong' || Q.ans[i] !== Q.qs[i].c);
  html(`<div class="seg" id="rvseg">
    <button data-x="wrong" aria-selected="${only === 'wrong'}">Mistakes (${Q.qs.length - Q.correct})</button>
    <button data-x="all" aria-selected="${only === 'all'}">All (${Q.qs.length})</button></div>`);
  bind('#rvseg button', e => { stack[stack.length - 1].p = { only: e.currentTarget.dataset.x }; render(); });

  if (!idxs.length) { html(`<div class="empty"><div class="em">&#127881;</div><h3>Nothing wrong</h3><p>Every question correct.</p></div>`); return; }

  idxs.forEach(i => {
    const q = Q.qs[i], a = Q.ans[i];
    html(`<div style="margin:20px 0 0">
      <div class="qmeta"><span>Question ${i + 1}</span><span class="mono">${q.code}</span></div>
      <div class="qtext" style="font-size:18.5px;margin:6px 0 12px">${q.diag ? q.q : esc(q.q)}</div>
      ${q.diag ? diagMarkup(q.diag).replace(' id="qdg"', '')
        : q.opts.map((o, j) => `<div class="opt${j === q.c ? ' ok' : (j === a ? ' no' : '')}">
          <span class="lt">${'ABCD'[j]}</span><span>${esc(o)}</span></div>`).join('')}
      <div class="why"><b>${
        q.diag ? (a === q.c ? 'You were right.' : 'You pointed at the wrong one.')
        : Q.typed && numOf(q) && Q.pick[i] !== undefined && a !== q.c
          ? (Q.pick[i] === -1 ? 'Time ran out.' : 'You typed ' + esc(Q.pick[i]) + '.')
        : a === q.c ? 'You were right.'
        : a < 0 ? 'Left blank.'
        : 'You chose ' + 'ABCD'[a] + '.'}</b>
        ${q.why}${q.ref ? `<span class="ref">${esc(q.ref)}</span>` : ''}</div></div>`);
  });
  html(`<button class="btn grey" style="margin-top:22px" id="dn2">Done</button>`);
  $('#dn2').onclick = () => tab('quiz');
};

/* ============================ FLASHCARDS (SM-2 style) ============================ */

function allCards() {
  const out = [];
  SUBJECTS.forEach(s => (SC[s.code].cards || []).forEach((c, i) =>
    out.push({ key: s.code + ':' + i, code: s.code, f: c.f, b: c.b, ref: c.ref })));
  return out;
}
function dueCards(codes) {
  const now = Date.now();
  return allCards().filter(c => {
    if (codes && codes.indexOf(c.code) < 0) return false;
    const r = S.srs[c.key];
    return r && r.due <= now;
  });
}
function newCards(codes) {
  return allCards().filter(c => !S.srs[c.key] && (!codes || codes.indexOf(c.code) >= 0));
}

/** Grade 1 Again, 2 Hard, 3 Good, 4 Easy. Intervals in days. */
function grade(key, g) {
  const r = S.srs[key] || { ease: 2.5, iv: 0, reps: 0 };
  if (g === 1) { r.ease = Math.max(1.3, r.ease - 0.2); r.iv = 0; r.reps = 0; }
  else if (g === 2) { r.ease = Math.max(1.3, r.ease - 0.15); r.iv = r.iv ? Math.max(1, r.iv * 1.2) : 1; r.reps++; }
  else if (g === 3) { r.iv = r.iv ? r.iv * r.ease : 1; r.reps++; }
  else { r.ease = Math.min(3.0, r.ease + 0.15); r.iv = r.iv ? r.iv * r.ease * 1.3 : 4; r.reps++; }
  r.iv = Math.min(r.iv, 365);
  // "Again" comes back in ten minutes rather than tomorrow, so the session teaches it
  r.due = g === 1 ? Date.now() + 6e5 : Date.now() + r.iv * DAY;
  r.last = Date.now();
  S.srs[key] = r;
  save();
  return r;
}
function ivLabel(key, g) {
  const r = S.srs[key] || { ease: 2.5, iv: 0 };
  let iv;
  if (g === 1) return '10m';
  if (g === 2) iv = r.iv ? Math.max(1, r.iv * 1.2) : 1;
  else if (g === 3) iv = r.iv ? r.iv * r.ease : 1;
  else iv = r.iv ? r.iv * r.ease * 1.3 : 4;
  iv = Math.min(iv, 365);
  if (iv < 1) return '1d';
  if (iv < 10) return (Math.round(iv * 10) / 10) + 'd';
  if (iv < 60) return Math.round(iv) + 'd';
  return Math.round(iv / 30) + 'mo';
}

let CARD = null;

VIEWS.cards = function () {
  const codes = S.cardSubs && S.cardSubs.length ? S.cardSubs : null;
  const due = dueCards(codes), fresh = newCards(codes);
  const usedToday = S.newToday[todayKey()] || 0;
  const newAvail = Math.max(0, NEW_CARDS_PER_DAY - usedToday);
  const learned = allCards().filter(c => S.srs[c.key]).length;
  const total = allCards().length;

  html(`<div class="hd"><h1>Flashcards</h1>
    <div class="sub">Spaced repetition across ${total} cards</div></div>`);

  html(`<div class="tiles">
    <div class="tile"><div class="k">Due now</div>
      <div class="n" style="color:var(--${due.length ? 'orange' : 'green'})">${due.length}</div>
      <div class="s">${due.length ? 'ready to review' : 'all caught up'}</div></div>
    <div class="tile"><div class="k">New today</div>
      <div class="n" style="color:var(--blue)">${Math.min(newAvail, fresh.length)}</div>
      <div class="s">${fresh.length} never seen</div></div></div>`);

  html(`<div class="card" style="margin-top:12px">
    <div style="display:flex;justify-content:space-between;font-size:14px;color:var(--tx2);margin-bottom:8px">
      <span>${learned} of ${total} cards started</span><span>${Math.round(learned / total * 100)}%</span></div>
    <div class="pbar"><i style="width:${learned / total * 100}%;background:var(--green)"></i></div></div>`);

  const n = due.length + Math.min(newAvail, fresh.length);
  html(`<button class="btn ${n ? '' : 'grey'}" style="margin-top:16px" id="startS"${n ? '' : ' disabled'}>
    ${n ? 'Start session · ' + n + ' card' + (n === 1 ? '' : 's') : 'Nothing due right now'}</button>`);
  if (n) $('#startS').onclick = () => startCards(codes);

  if (!n && fresh.length) html(`<div class="note b" style="margin-top:12px"><b>Daily new-card limit reached</b>
    You have introduced ${usedToday} new cards today. That cap keeps tomorrow's review pile manageable —
    come back tomorrow, or lift it below.</div>
    <button class="btn sec" style="margin-top:10px" id="more">Add 10 more today</button>`);
  if ($('#more')) $('#more').onclick = () => { S.newToday[todayKey()] = Math.max(0, usedToday - 10); save(); render(); };

  html('<h2 class="sec">Filter by subject</h2><div class="grp">' + SUBJECTS.map(s => {
    const on = !codes || codes.indexOf(s.code) >= 0;
    const d = dueCards([s.code]).length, tot = SC[s.code].cards.length;
    return `<button class="row" data-cs="${s.code}">
      <div class="ic" style="--c:var(--${on ? META[s.code].c : 'tx3'})">${s.code}</div>
      <div class="tx"><b>${esc(s.name)}</b><i>${tot} cards${d ? ' · ' + d + ' due' : ''}</i></div>
      <div class="val" style="color:var(--${on ? 'blue' : 'tx3'})">${on ? '&#10003;' : ''}</div></button>`;
  }).join('') + '</div>');
  bind('[data-cs]', e => {
    const c = e.currentTarget.dataset.cs;
    let cur = S.cardSubs && S.cardSubs.length ? S.cardSubs.slice() : SUBJECTS.map(s => s.code);
    cur = cur.indexOf(c) >= 0 ? cur.filter(x => x !== c) : cur.concat([c]);
    if (!cur.length) cur = SUBJECTS.map(s => s.code);
    S.cardSubs = cur.length === SUBJECTS.length ? null : cur;
    save(); render();
  });

  html(`<button class="btn grey sm" style="margin-top:14px" id="rst">Reset all card scheduling</button>`);
  $('#rst').onclick = () => {
    askConfirm({ title: 'Reset all card scheduling?',
      body: 'Every card goes back to new. Your articles, objectives and exam record are not affected.',
      yes: 'Reset scheduling', danger: true }, () => {
      S.srs = {}; S.newToday = {}; save(); render();
      alertish('Card scheduling reset.');
    });
  };
  html(`<div class="foot">Again returns the card in ten minutes. Hard, Good and Easy space it out
    using an SM-2 style interval that grows each time you get it right.</div>`);
};

function startCards(codes) {
  const usedToday = S.newToday[todayKey()] || 0;
  const newAvail = Math.max(0, NEW_CARDS_PER_DAY - usedToday);
  const q = shuffle(dueCards(codes)).concat(shuffle(newCards(codes)).slice(0, newAvail));
  CARD = { q: q, done: 0, total: q.length, show: false, again: 0 };
  go('cardrun');
}

VIEWS.cardrun = function () {
  if (!CARD || !CARD.q.length) {
    navbar('Flashcards', '');
    const got = checkBadges();            // a cards-only day can earn a streak badge
    if (got.length) save();
    html(`<div class="empty"><div class="em">&#9989;</div><h3>Session complete</h3>
      <p>${CARD ? CARD.done : 0} cards reviewed.${CARD && CARD.again ? ' ' + CARD.again + ' marked Again will come back in ten minutes.' : ''}</p></div>`);
    if (got.length) html(`<div class="note b"><b>${got.length === 1
      ? 'Badge earned: ' + esc(got[0].name) : got.length + ' badges earned'}</b>${
      got.map(b => esc(b.how)).join('. ')}</div>`);
    html(`<button class="btn" id="cd">Done</button>`);
    $('#cd').onclick = () => tab('cards');
    return;
  }
  const c = CARD.q[0];
  navbar('Flashcards', `<span style="color:var(--tx2);font-size:15px">${CARD.done}/${CARD.total}</span>`);
  html(`<div class="pbar" style="margin-top:12px"><i style="width:${CARD.done / CARD.total * 100}%"></i></div>
    <div style="margin-top:10px"><span class="bdg" style="background:var(--${META[c.code].c});color:#fff">${c.code} ${esc(byCode[c.code].name)}</span>
    ${S.srs[c.key] ? '' : '<span class="bdg b" style="margin-left:6px">New</span>'}</div>`);

  html(`<div class="fc">
    <div class="q">${esc(c.f)}</div>
    ${CARD.show ? `<div class="hr"></div><div class="a">${esc(c.b)}</div>
      ${c.ref ? `<div class="rf">${esc(c.ref)}</div>` : ''}` : ''}
  </div>`);

  if (!CARD.show) {
    html(`<button class="btn" style="margin-top:14px" id="rev">Show answer</button>`);
    $('#rev').onclick = () => { CARD.show = true; render(); };
  } else {
    html(`<div class="grades">
      <button class="g1" data-g="1">Again<small>${ivLabel(c.key, 1)}</small></button>
      <button class="g2" data-g="2">Hard<small>${ivLabel(c.key, 2)}</small></button>
      <button class="g3" data-g="3">Good<small>${ivLabel(c.key, 3)}</small></button>
      <button class="g4" data-g="4">Easy<small>${ivLabel(c.key, 4)}</small></button></div>`);
    bind('[data-g]', e => {
      const g = +e.currentTarget.dataset.g;
      const isNew = !S.srs[c.key];
      grade(c.key, g);
      /* Once per card per day. "Again" pushes the card back into the session, so
         paying per grading would pay you to keep pressing Again. */
      const pts = awardCard(c.key);
      if (pts) fx('pfly', '+' + pts);
      if (isNew) { const k = todayKey(); S.newToday[k] = (S.newToday[k] || 0) + 1; }
      CARD.q.shift();
      if (g === 1) { CARD.q.push(c); CARD.again++; CARD.total++; }
      CARD.done++; CARD.show = false;
      save(); render();
    });
  }
};

/* ============================ PLAN ============================ */

VIEWS.plan = function () {
  const p = passed();
  html(`<div class="hd"><h1>Exams</h1><div class="sub">Your clocks, attempts and exam order</div></div>`);

  const dateField = (id, label, val, derived, hint) => `<div class="fld">
    <div class="flabel"><label class="f" for="${id}">${label}</label>
      ${val ? `<button class="clr" data-clr="${id}">Clear</button>` : ''}</div>
    <input type="date" id="${id}" value="${val || derived}">
    <div class="tiny" style="margin-top:6px">${!val && derived
      ? '<b style="color:var(--green)">Taken from your exam record.</b> Set a date here to override it.'
      : hint}</div></div>`;
  html(`<div class="card">
    ${dateField('d1', 'First exam attempt', S.d1, autoD1(),
      'Starts the 18-month window. Any attempt counts, pass or fail.')}
    ${dateField('d2', 'Ninth exam passed', S.d2, autoD2(),
      'Starts the 24 months you have to apply for the licence.')}
  </div>`);
  if (d1IsDerived()) html(`<div class="note o" style="margin-top:10px"><b>Check this date</b>
    It is your earliest recorded <b>pass</b>. The 18-month clock legally starts at your first
    <b>attempt</b>, so if you sat and failed a paper before ${fmt(new Date(autoD1() + 'T00:00:00'))},
    your real deadline is earlier. Enter that date above if so.</div>`);
  $('#d1').onchange = e => { S.d1 = e.target.value; save(); render(); };
  $('#d2').onchange = e => { S.d2 = e.target.value; save(); render(); };
  bind('[data-clr]', e => {
    if (e.currentTarget.dataset.clr === 'd1') S.d1 = ''; else S.d2 = '';
    save(); render();
  });

  const dl = deadline18(getD1()), vd = deadline24(getD2());
  html(`<div class="tiles" style="margin-top:12px">
    <div class="tile"><div class="k">Exams passed</div><div class="n">${p}<span class="of">of 9</span></div>
      <div class="s">${p === 9 ? 'complete set' : (9 - p) + ' to go'}</div></div>
    ${dl ? tileFor('18-month window', dl, p >= 9, 'm18') : `<div class="tile">${infoBtn('m18')}
      <div class="k">18-month window</div>
      <div class="n" style="color:var(--tx3)">—</div><div class="s">Not started</div></div>`}
    ${vd ? tileFor('Theory expires', vd, false, 'm24') : `<div class="tile">${infoBtn('m24')}
      <div class="k">24-month validity</div>
      <div class="n" style="color:var(--tx3)">—</div><div class="s">Set once all nine pass</div></div>`}
    <div class="tile">${infoBtn('att')}<div class="k">Attempts at risk</div>
      <div class="n" style="color:var(--${SUBJECTS.some(s => sub(s.code).att >= 3 && sub(s.code).st !== 'passed') ? 'red' : 'green'})">
        ${SUBJECTS.filter(s => sub(s.code).att >= 3 && sub(s.code).st !== 'passed').length}</div>
      <div class="s">subjects on 3 of 4</div></div>
  </div>`);

  bind('[data-info]', e => { e.stopPropagation(); go('clockinfo', { id: e.currentTarget.dataset.info }); });

  // --- booked
  const upc = upcoming();
  if (upc.length) {
    html('<h2 class="sec">Booked</h2><div class="grp">' + upc.map(o => {
      const n = daysUntil(o.b);
      return `<button class="row" data-bk2="${o.s.code}">
        <div class="ic" style="--c:var(--${META[o.s.code].c})">${o.s.code}</div>
        <div class="tx"><b>${esc(o.s.name)}</b><i>${fmt(new Date(o.b + 'T00:00:00'))} · ${sub(o.s.code).att} of 4 attempts used</i></div>
        <span class="bdg ${n <= 3 ? 'r' : n <= 10 ? 'o' : 'b'}">${n === 0 ? 'today' : n === 1 ? 'tomorrow' : n + ' days'}</span>
        <div class="chev">&#8250;</div></button>`;
    }).join('') + '</div>');
    bind('[data-bk2]', e => go('subject', { code: e.currentTarget.dataset.bk2, tab: 'ex' }));
  }

  // --- risk watch
  html('<h2 class="sec">Risk watch</h2>');
  risks().forEach(r => html(`<div class="note ${r[0]}"><b>${esc(r[1])}</b>${r[2]}</div>`));

  // --- order
  const pl = activePlan();
  html(`<h2 class="sec">Exam order</h2>
    <button class="grp row" id="pickPlan">
      <div class="ic" style="--c:var(--indigo)">&#8645;</div>
      <div class="tx"><b>${esc(pl.name)}</b><i>${esc(pl.desc)}</i></div>
      <div class="chev">&#8250;</div></button>
    <div class="note b" style="margin-top:12px"><b>There is no required order</b>
      The CAA sets no sequence and no sittings limit for a PPL, so this is entirely your choice.
      Pick whichever suits how you study.</div>`);
  $('#pickPlan').onclick = () => go('plans');
  planBlocks().forEach(b => {
    const done = b.subs.filter(c => sub(c).st === 'passed').length;
    html(`<div class="grp" style="margin-top:12px">
      <div class="row" style="background:var(--card2)">
        <div class="ic" style="--c:var(--${done === b.subs.length ? 'green' : 'blue'})">${b.no}</div>
        <div class="tx"><b style="font-weight:600">${esc(b.title)}</b></div>
        <span class="bdg ${done === b.subs.length ? 'g' : ''}">${done}/${b.subs.length}</span></div>
      ${b.subs.map(c => {
        const s = byCode[c], st = sub(c), m = META[c];
        const lbl = STATUSES.find(x => x[0] === st.st)[1];
        return `<button class="row" data-ps="${c}">
          <div class="ic" style="--c:var(--${m.c})">${c}</div>
          <div class="tx"><b>${esc(s.name)}</b><i>${pctLO(s)}% studied · ${st.att} of 4 attempts · ${m.book}</i></div>
          <span class="bdg ${st.st === 'passed' ? 'g' : st.st === 'ready' ? 'o' : ''}">${lbl}</span>
          <div class="chev">&#8250;</div></button>`;
      }).join('')}
      <div class="row plain"><div class="p" style="font-size:13.5px">${b.why}</div></div>
    </div>`);
  });
  bind('[data-ps]', e => go('subject', { code: e.currentTarget.dataset.ps, tab: 'ex' }));

  html(`<h2 class="sec">Reference</h2><div class="grp">
    <button class="row" id="pr1"><div class="ic" style="--c:var(--indigo)">&#167;</div>
      <div class="tx"><b>The rules that bind you</b></div><div class="chev">&#8250;</div></button>
    <button class="row" id="pr2"><div class="ic" style="--c:var(--brown)">&#128214;</div>
      <div class="tx"><b>Books</b></div><div class="chev">&#8250;</div></button>
    <button class="row" id="pr3"><div class="ic" style="--c:var(--tx3)">&#8599;</div>
      <div class="tx"><b>Sources &amp; settings</b></div><div class="chev">&#8250;</div></button></div>`);
  $('#pr1').onclick = () => go('rules');
  $('#pr2').onclick = () => go('books');
  $('#pr3').onclick = () => go('sources');
};

const infoBtn = id => `<button class="info" data-info="${id}" aria-label="More about this">i</button>`;
/** A warning triangle that opens the explanation, for things you must not misread. */
const warnBtn = id => `<span class="warn" data-warn="${id}" role="button" tabindex="0"
  aria-label="Why this is a different aerodrome"><svg viewBox="0 0 24 24"><path
  d="M12 4.2 22 20.4H2z"/><path d="M12 10.4v4.2" class="m"/><path d="M12 17.3h.01" class="m"/></svg></span>`;

function tileFor(k, d, muted, info) {
  const n = daysTo(d);
  const col = muted ? 'tx3' : n < 0 ? 'red' : n < 90 ? 'red' : n < 180 ? 'orange' : 'green';
  return `<div class="tile">${info ? infoBtn(info) : ''}<div class="k">${k}</div>
    <div class="n" style="color:var(--${col})">${n < 0 ? 'over' : n}</div>
    <div class="s">${n < 0 ? 'expired ' + fmt(d) : 'days · ' + fmt(d)}</div></div>`;
}

function risks() {
  const out = [], p = passed();
  const three = SUBJECTS.filter(s => sub(s.code).att >= 3 && sub(s.code).st !== 'passed');
  if (three.length) out.push(['r', 'Fourth attempt territory',
    three.map(s => s.name).join(', ') + ' — three attempts used. A fourth failure voids every pass ' +
    'you hold, in every subject. Do the further training your school requires, and do not book ' +
    'until you are comfortably above 75% on practice papers.']);

  const two = SUBJECTS.filter(s => sub(s.code).att === 2 && sub(s.code).st !== 'passed');
  if (two.length) out.push(['o', 'Two attempts used',
    two.map(s => s.name).join(', ') + ' — one more failure and you are into the further-training ' +
    'requirement before a fourth and final attempt.']);

  const dl = deadline18(getD1());
  if (dl && p < 9) {
    const n = daysTo(dl), left = 9 - p, per = Math.floor(n / left), s = left > 1 ? 's' : '';
    if (n < 0) out.push(['r', '18-month window has expired',
      'Under FCL.025(b)(4) the complete set must be retaken. Speak to your school and the CAA before booking anything.']);
    else if (per < 21) out.push(['r', left + ' exam' + s + ' left, ' + n + ' days, ' + per + ' days each',
      'Tighter than a single resit cycle allows — a failed paper cannot be re-sat inside the same sitting window. ' +
      'Miss ' + fmt(dl) + ' and all nine must be retaken.']);
    else if (per < 45) out.push(['o', left + ' exam' + s + ' left, ' + n + ' days, ' + per + ' days each',
      'Workable but with little slack. Sit your strongest subjects first so a resit has room before ' + fmt(dl) + '.']);
    else if (n < 180) out.push(['o', 'Deadline inside six months',
      left + ' exam' + s + ' by ' + fmt(dl) + ' — about ' + per + ' days each, room for one resit apiece.']);
  }
  if (!getD1() && p === 0) out.push(['b', 'Nothing at risk yet',
    'Your 18-month clock has not started. It starts at the end of the calendar month in which you ' +
    'first sit any paper — so sit exam one when you are genuinely into ground school, not as a way ' +
    'of feeling started.']);

  const vd = deadline24(getD2());
  if (vd && daysTo(vd) >= 0 && daysTo(vd) < 180) out.push(['o', 'Theory validity running down',
    'Your completed set expires ' + fmt(vd) + '. The licence application must be in by then.']);
  if (p === 9 && !getD2()) out.push(['o', 'Add your final pass date',
    'All nine are marked passed but no pass date is recorded against them, so the 24-month clock '
    + 'is not being tracked. Add the date to any subject on the Exams list, or type it above.']);

  if (S.medical) {
    const dm = daysTo(new Date(S.medical + 'T00:00:00'));
    if (dm < 0) out.push(['r', 'Medical certificate has expired',
      'It lapsed on ' + fmt(new Date(S.medical + 'T00:00:00')) + '. You cannot fly solo without a '
      + 'valid medical — book a renewal before your next lesson.']);
    else if (dm < 60) out.push(['o', 'Medical expires in ' + dm + ' day' + (dm === 1 ? '' : 's'),
      'Renew before ' + fmt(new Date(S.medical + 'T00:00:00')) + '. AME appointments are not always '
      + 'quick to get.']);
  }

  upcoming().forEach(o => {
    const n = daysUntil(o.b), pc = pctLO(o.s), best = S.best[o.s.code];
    if (n <= 14 && (pc < 80 || (best != null && best < PASS_MARK))) {
      out.push(['o', o.s.name + ' in ' + (n === 0 ? 'less than a day' : n + ' day' + (n === 1 ? '' : 's')),
        pc < 80 ? 'Only ' + pc + '% of the objectives are ticked'
                : 'Your best mock is ' + best + '%, below the 75% pass mark'
        + '. Sittings are not rationed for a PPL — moving the booking costs you nothing but the fee.']);
    }
  });

  if (!out.length) out.push(['g', 'Nothing flagged', 'No attempt or deadline risks detected.']);
  return out;
}

/* ============================ AIRFIELD LOOKUP ============================ */

const AF = () => window.AIRFIELDS || [];
/** Split a comma or space separated list into known ICAO codes. */
const codesOf = v => (v || '').toUpperCase().split(/[,\s]+/).map(x => x.trim())
  .filter(x => x.length === 4 && afByCode(x));
const afByCode = c => AF().find(a => a[0] === c);
const af2name = c => { const a = afByCode(c); return a ? a[1] : ''; };

/** Up to `n` airfields matching a code prefix, or a word in the name or town. */
function afSearch(q, n) {
  q = (q || '').trim().toUpperCase();
  if (q.length < 2) return [];
  const byCode = [], byName = [];
  AF().forEach(a => {
    if (a[0].indexOf(q) === 0) byCode.push(a);
    else if ((a[1] + ' ' + a[2]).toUpperCase().indexOf(q) >= 0) byName.push(a);
  });
  return byCode.concat(byName).slice(0, n || 6);
}

/** Wire an ICAO input to a suggestion list and a resolved-name line. */
function wireAirfield(inputSel, listSel, foundSel, onPick, multi) {
  const inp = $(inputSel), list = $(listSel), found = $(foundSel);
  if (!inp || !list || !found) return;
  // for a via field, only the segment after the last comma is being typed
  const head = () => multi ? inp.value.slice(0, inp.value.lastIndexOf(',') + 1) : '';
  const tail = () => (multi ? inp.value.slice(inp.value.lastIndexOf(',') + 1) : inp.value).trim();
  let lastExact = '';
  const paint = () => {
    const v = tail().toUpperCase();
    const exact = v.length === 4 ? afByCode(v) : null;
    // typing a code in full counts as picking it, so callers still get their callback
    if (exact && exact[0] !== lastExact) { lastExact = exact[0]; if (onPick) onPick(exact); }
    if (!exact) lastExact = '';
    // one row per aerodrome, in the shape it was picked from — a multi-stop field is
    // just several of them, in the order they will be flown
    const rowFor = a => '<div class="r"><span class="cd">' + esc(a[0]) + '</span>'
      + '<span class="nm">' + esc(a[1])
      + (a[2] ? '<i>' + esc(a[2]) + '</i>' : '') + '</span>'
      + '<span class="tick">\u2713</span></div>';
    found.className = 'acfound';
    found.innerHTML = exact
      ? (multi ? codesOf(inp.value).map(c => rowFor(afByCode(c) || [c, c, ''])).join('')
               : rowFor(exact))
      : '';
    found.style.display = exact ? 'block' : 'none';
    const hits = exact ? [] : afSearch(v, 6);
    list.innerHTML = hits.map(a => '<button data-af="' + a[0] + '"><span class="cd">' + a[0] +
      '</span><span class="nm">' + esc(a[1]) + (a[2] ? '<i>' + esc(a[2]) + '</i>' : '') +
      '</span></button>').join('');
    list.style.display = hits.length ? 'block' : 'none';
    list.querySelectorAll('[data-af]').forEach(b => b.onclick = () => {
      inp.value = multi ? (head() + (head() ? ' ' : '') + b.dataset.af) : b.dataset.af;
      const row = afByCode(b.dataset.af);
      if (onPick && row) onPick(row);
      inp.dispatchEvent(new Event('input'));
      paint();
    });
  };
  // Allow a longer string so places can be searched by name, not just by code.
  inp.addEventListener('input', () => {
    const ok = multi ? /[^A-Z0-9 ,'-]/g : /[^A-Z0-9 '-]/g;
    inp.value = inp.value.toUpperCase().replace(ok, '').slice(0, multi ? 60 : 28);
    paint();
  });
  paint();
}

/* ============================ AIRFIELD WEATHER ============================ */
/* Open-Meteo is a forecast MODEL, not an observation. It is the only no-key,
   CORS-enabled source a static page can reach — aviationweather.gov and AVWX both
   refuse a browser request from this origin. Everything derived from it is therefore
   labelled as a model estimate, and the UI says plainly that it is not for flight
   planning. The ceiling is estimated from the temperature/dew-point spread, the same
   rule of thumb taught in the Meteorology articles. */

/* A CheckWX key ships with the app at the owner's explicit request: it is a free tier with a
   daily cap, shared with friends and family. Anyone can read it in a public repo, so if the
   quota gets burned, clear it in Sources & settings and use your own. A key entered there
   always wins over this one. */
const DEFAULT_CW_KEY = '7875a97109c94fac9d12bb1461470397';
const cwKey = () => (P.cwKey || DEFAULT_CW_KEY);

const WX_TTL = 20 * 60 * 1000;
let WX = { state: 'idle', data: null, code: '' };

function wxCacheKey(c) { return 'ppl-wx:' + c; }

function wxCategory(visM, ceilFt) {
  // Standard flight categories, which are defined on ceiling and visibility.
  if (ceilFt < 500 || visM < 1600) return ['LIFR', 'red'];
  if (ceilFt < 1000 || visM < 5000) return ['IFR', 'red'];
  if (ceilFt <= 3000 || visM <= 8000) return ['MVFR', 'orange'];
  return ['VFR', 'green'];
}

function wxDerive(cur) {
  const visM = cur.visibility == null ? 20000 : cur.visibility;
  const spread = (cur.temperature_2m == null || cur.dew_point_2m == null)
    ? null : cur.temperature_2m - cur.dew_point_2m;
  const lowCloud = cur.cloud_cover_low == null ? cur.cloud_cover : cur.cloud_cover_low;
  // Only call it a ceiling if there is enough low cloud to form one (BKN or more).
  const ceilFt = (lowCloud >= 50 && spread != null) ? Math.max(100, Math.round(spread * 400)) : 99999;
  const [cat, col] = wxCategory(visM, ceilFt);
  return {
    visM: visM, ceilFt: ceilFt, lowCloud: lowCloud, spread: spread,
    wdir: Math.round(cur.wind_direction_10m), wspd: Math.round(cur.wind_speed_10m),
    gust: cur.wind_gusts_10m == null ? null : Math.round(cur.wind_gusts_10m),
    temp: Math.round(cur.temperature_2m), dew: Math.round(cur.dew_point_2m),
    qnh: cur.pressure_msl == null ? null : Math.round(cur.pressure_msl),
    cat: cat, col: col, time: cur.time
  };
}

/* ---- render conditions the way a pilot reads them ---- */

const pad = (v, n) => String(Math.abs(Math.round(v))).padStart(n, '0');
/** METAR temperature group: negatives are prefixed M, e.g. M03. */
const tGroup = t => (t < 0 ? 'M' : '') + pad(t, 2);

/** Cloud amount code from a percentage cover, via oktas. */
function cloudCode(pct) {
  if (pct == null) return null;
  const oktas = Math.round(pct / 12.5);
  if (oktas <= 0) return 'NCD';
  if (oktas <= 2) return 'FEW';
  if (oktas <= 4) return 'SCT';
  if (oktas <= 7) return 'BKN';
  return 'OVC';
}

/** Visibility as a METAR group: 9999 for 10 km or more. */
function visGroup(m) {
  if (m >= 9999) return '9999';
  if (m >= 5000) return String(Math.round(m / 500) * 500);
  return pad(Math.round(m / 100) * 100, 4);
}

/** The whole thing in METAR form. For model data this is a rendering, not an observation. */
function metarString(d, code) {
  if (d.source === 'metar' && d.raw) return d.raw;
  const bits = [code || ''];
  // METARs report wind direction to the nearest 10 degrees
  const dir10 = ((Math.round(d.wdir / 10) * 10) % 360) || (d.wspd ? 360 : 0);
  bits.push(pad(dir10, 3) + pad(d.wspd, 2) + (d.gust ? 'G' + pad(d.gust, 2) : '') + 'KT');
  bits.push(visGroup(d.visM));
  const cc = cloudCode(d.lowCloud);
  bits.push((cc === 'NCD' || cc == null) ? 'NCD' : cc + pad(Math.round(d.ceilFt / 100), 3));
  if (d.temp != null && d.dew != null) bits.push(tGroup(d.temp) + '/' + tGroup(d.dew));
  if (d.qnh) bits.push('Q' + pad(d.qnh, 4));
  return bits.filter(Boolean).join(' ');
}

/** Plain-English decode, so the strip doubles as METAR practice. */
function metarDecode(d) {
  const out = [];
  out.push(['Wind', d.wspd === 0 ? 'calm' :
    'from ' + pad(Math.round(d.wdir / 10) * 10 % 360 || 360, 3) + '° true at ' + d.wspd + ' kt' +
    (d.gust ? ', gusting ' + d.gust + ' kt' : '')]);
  out.push(['Visibility', d.visM >= 9999 ? '10 km or more' : visLabel(d.visM)]);
  const NAMES = { FEW: 'few (1–2 oktas)', SCT: 'scattered (3–4)', BKN: 'broken (5–7)', OVC: 'overcast (8)' };
  if (d.source === 'metar') {
    out.push(['Cloud', d.clouds || d.cloudGroup || 'no significant cloud reported']);
  } else {
    const cc = cloudCode(d.lowCloud);
    out.push(['Cloud', (cc === 'NCD' || cc == null) ? 'no significant cloud detected'
      : NAMES[cc] + ' at about ' + (Math.round(d.ceilFt / 100) * 100) + ' ft']);
  }
  if (d.temp != null) out.push(['Temperature / dew point', d.temp + '°C / ' + d.dew + '°C' +
    (d.spread != null ? ' — spread ' + d.spread.toFixed(1) + '°C' : '')]);
  if (d.qnh) out.push(['QNH', d.qnh + ' hPa']);
  return out;
}

/** Parse a CheckWX decoded METAR into the same shape as the model estimate. */
function wxFromMetar(m) {
  const w = m.wind || {}, v = m.visibility || {}, c = (m.clouds || []);
  // CheckWX reports layer height as `feet`; there is also a top-level ceiling object
  const ft = x => x ? (x.feet != null ? x.feet : x.base_feet_agl) : null;
  const ceilLayer = m.ceiling || c.find(x => x.code === 'BKN' || x.code === 'OVC');
  const cat = (m.flight_category || '').toUpperCase();
  const col = cat === 'VFR' ? 'green' : cat === 'MVFR' ? 'orange' : cat ? 'red' : 'blue';
  // the reported layers, so the card can show the real group rather than guessing from cover
  const layer = ceilLayer || c.find(x => ft(x) != null) || null;
  return {
    source: 'metar', raw: m.raw_text || '', observed: m.observed || '',
    visM: v.meters != null ? Math.round(parseFloat(v.meters)) : 20000,
    ceilFt: ft(ceilLayer) != null ? ft(ceilLayer) : 99999,
    cloudGroup: layer && ft(layer) != null
      ? (layer.code || '') + pad(Math.round(ft(layer) / 100), 3)
      : (c.length ? (c[0].code || 'NSC') : 'NCD'),
    qnh: m.barometer ? Math.round(m.barometer.hpa != null ? m.barometer.hpa : m.barometer.mb) : null,
    lowCloud: null, spread: null,
    wdir: w.degrees == null ? 0 : Math.round(w.degrees),
    wspd: w.speed_kts == null ? 0 : Math.round(w.speed_kts),
    gust: w.gust_kts == null ? null : Math.round(w.gust_kts),
    temp: m.temperature && m.temperature.celsius != null ? Math.round(m.temperature.celsius) : null,
    dew: m.dewpoint && m.dewpoint.celsius != null ? Math.round(m.dewpoint.celsius) : null,
    clouds: c.map(x => (x.text || x.code || '') + (ft(x) != null ? ' at ' + ft(x) + ' ft' : '')).join(', '),
    cat: cat || 'METAR', col: col
  };
}

function wxLoad(code, done) {
  const af = afByCode(code);
  if (!af) { WX = { state: 'none', code: code }; done && done(); return; }
  const cached = readJSON(wxCacheKey(code), null);
  if (cached && Date.now() - cached.at < WX_TTL) {
    WX = { state: 'ok', data: cached.d, code: code, at: cached.at, cached: true };
    done && done(); return;
  }
  WX = { state: 'loading', code: code };
  done && done();

  const settle = d => {
    writeJSON(wxCacheKey(code), { at: Date.now(), d: d });
    WX = { state: 'ok', data: d, code: code, at: Date.now() };
    const v = stack[stack.length - 1].v;
    if (v === 'home' || v === 'wx') render();
  };
  const fail = why => {
    WX = { state: 'fail', code: code, why: why };
    const v = stack[stack.length - 1].v;
    if (v === 'home' || v === 'wx') render();
  };

  // Model fallback — no key needed, but a forecast rather than an observation.
  const model = note => {
    const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + af[3] + '&longitude=' + af[4] +
      '&current=temperature_2m,dew_point_2m,visibility,cloud_cover,cloud_cover_low,' +
      'pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m&wind_speed_unit=kn';
    fetch(u).then(r => r.json()).then(j => {
      if (!j || !j.current) throw 0;
      const d = wxDerive(j.current); d.source = 'model'; d.note = note || '';
      settle(d);
    }).catch(() => fail(note));
  };

  // A real observation first: this field, then the nearest field that does report,
  // then the forecast model. Small GA strips almost never publish a METAR.
  const key = cwKey();
  if (key) {
    const hdr = { headers: { 'X-API-Key': key } };
    const one = j => (j && j.data && j.data.length && typeof j.data[0] === 'object') ? j.data[0] : null;

    fetch('https://api.checkwx.com/metar/' + encodeURIComponent(code) + '/decoded', hdr)
      .then(r => r.json())
      .then(j => {
        const m = one(j);
        if (m) return settle(wxFromMetar(m));
        // nothing here — ask for the closest reporting station instead
        return fetch('https://api.checkwx.com/metar/lat/' + af[3] + '/lon/' + af[4] +
                     '/radius/60/decoded', hdr)
          .then(r2 => r2.json())
          .then(j2 => {
            const near = one(j2);
            if (!near) return model(code + ' publishes no METAR and none was found nearby.');
            const d = wxFromMetar(near);
            const st = afByCode((near.icao || '').toUpperCase());
            d.nearest = (near.icao || '').toUpperCase();
            d.nearestName = (near.station && near.station.name) || (st && st[1]) || '';
            d.nearestNM = st ? Math.round(haversineNM([af[3], af[4]], [st[3], st[4]])) : null;
            settle(d);
          });
      })
      .catch(() => model('The weather service could not be reached, so this is model data.'));
    return;
  }
  model('');
}

const visLabel = m => m >= 20000 ? '20 km+' : m >= 10000 ? '10 km+' :
  m >= 1000 ? (Math.round(m / 100) / 10) + ' km' : m + ' m';

/** Home weather card. Reads like a flight strip: code, coded line, then the figures. */
function wxStrip() {
  const code = S.field;
  if (!code) return '';
  if (WX.code !== code || WX.state === 'idle') wxLoad(code);
  const af = afByCode(code);
  const place = af ? af[1] : '';

  if (WX.state === 'loading') return `<button class="wxcard" id="wxb">
    <div class="wxtop"><span class="wxid">${esc(code)}</span>
      <span class="wxplace">${esc(place)}</span></div>
    <div class="wxload">Checking conditions…</div></button>`;

  if (WX.state !== 'ok' || !WX.data) return `<button class="wxcard" id="wxb">
    <div class="wxtop"><span class="wxid">${esc(code)}</span>
      <span class="wxplace">${esc(place)}</span><span class="wxgo">&#8250;</span></div>
    <div class="wxload">Conditions unavailable — tap for the real sources</div></button>`;

  const d = WX.data;
  const dir10 = pad(Math.round(d.wdir / 10) * 10 % 360 || (d.wspd ? 360 : 0), 3);
  const cc = cloudCode(d.lowCloud);
  const cloudTxt = d.cloudGroup || ((cc === 'NCD' || cc == null) ? 'NCD' : cc + pad(Math.round(d.ceilFt / 100), 3));
  const stat = (k, v) => `<div class="wxst"><div class="k">${k}</div><div class="v">${v}</div></div>`;
  const shown = d.nearest || code;
  return `<button class="wxcard" id="wxb">
    <div class="wxtop">
      <span class="wxid">${esc(shown)}</span>
      <span class="wxplace">${d.nearest
        ? `<span class="t">${esc(d.nearestNM != null ? d.nearestNM + ' NM from ' + code
            : 'nearest to ' + code)}</span>` + warnBtn('sub')
        : `<span class="t">${esc(place)}</span>`}</span>
      <span class="wxcat" style="--c:var(--${d.col})">${esc(d.cat)}</span>
    </div>
    <div class="wxraw">${esc(metarString(d, '').trim())}</div>
    <div class="wxstats">
      ${stat('Wind', dir10 + '/' + d.wspd + (d.gust ? 'G' + d.gust : ''))}
      ${stat('Vis', d.visM >= 9999 ? '10km+' : visLabel(d.visM))}
      ${stat('Cloud', cloudTxt)}
      ${stat('QNH', d.qnh || '—')}
    </div>
    <div class="wxfoot"><span class="wxsrc">${d.source === 'metar' ? (d.nearest ? 'SUBSTITUTE' : 'METAR') : 'MODEL'}</span>
      <span>${d.source === 'metar'
        ? (d.nearest ? 'Nearest reporting station' : 'Official observation')
        : 'Forecast model — not an observation'}</span>
      <span class="wxgo">&#8250;</span></div>
  </button>`;
}

/* ---------------- area weather map ----------------
   Open-Meteo serves numbers, not tiles, so the map is drawn here: one request for a
   grid of points around the field, rendered over the same OpenFreeMap basemap the
   flight log uses. It is model output — the same caveat as the rest of the weather
   in this app — so it is labelled as such and never presented as an observation. */

const WXMAP_SPAN = 1.15;      // degrees of latitude covered, about 70 NM each way
const WXMAP_N = 7;            // points per side; 49 in one request
let WXGRID = { key: '', state: 'idle', pts: null };

function wxGridPoints(lat, lon) {
  const kx = 1 / Math.max(.2, Math.cos(lat * Math.PI / 180));
  const half = WXMAP_SPAN / 2, step = WXMAP_SPAN / (WXMAP_N - 1);
  const pts = [];
  for (let r = 0; r < WXMAP_N; r++) for (let c = 0; c < WXMAP_N; c++) {
    pts.push([+(lat + half - r * step).toFixed(4),
              +(lon - half * kx + c * step * kx).toFixed(4)]);
  }
  return pts;
}

function wxGridLoad(lat, lon, code, done) {
  const key = code + ':' + lat.toFixed(2) + ',' + lon.toFixed(2);
  if (WXGRID.key === key && WXGRID.state !== 'idle') return done();
  const pts = wxGridPoints(lat, lon);
  WXGRID = { key: key, state: 'loading', pts: null };
  const u = 'https://api.open-meteo.com/v1/forecast'
    + '?latitude=' + pts.map(p => p[0]).join(',')
    + '&longitude=' + pts.map(p => p[1]).join(',')
    + '&current=cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,visibility'
    + '&wind_speed_unit=kn&timezone=UTC';
  fetch(u).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(j => {
    const arr = Array.isArray(j) ? j : [j];
    WXGRID = { key: key, state: 'ok', at: arr[0] && arr[0].current && arr[0].current.time,
      pts: arr.map((o, i) => ({
        lat: o.latitude, lon: o.longitude,
        cloud: o.current.cloud_cover, wdir: o.current.wind_direction_10m,
        wspd: Math.round(o.current.wind_speed_10m),
        gust: Math.round(o.current.wind_gusts_10m || 0),
        rain: o.current.precipitation, vis: o.current.visibility
      })) };
    done();
  }).catch(() => { WXGRID = { key: key, state: 'fail', pts: null }; done(); });
}

const WXLAYERS = [
  ['wind',  'Wind',  'Arrows fly with the wind — the way it is going'],
  ['cloud', 'Cloud', 'Total cover; the darker the patch, the more of it'],
  ['rain',  'Rain',  'Model precipitation in the last hour'],
  ['vis',   'Vis',   'Model surface visibility']
];

/** Colour ramps, chosen so the worst conditions read as the loudest. */
function wxShade(kind, p) {
  if (kind === 'cloud') {
    const f = Math.min(1, (p.cloud || 0) / 100);
    return { c: '#5b6570', o: .06 + f * .42, r: 26 };
  }
  if (kind === 'rain') {
    const f = Math.min(1, (p.rain || 0) / 3);
    return { c: f > .5 ? '#0a6fd8' : '#4da3ff', o: p.rain > 0 ? .12 + f * .5 : 0, r: 26 };
  }
  if (kind === 'vis') {
    const v = p.vis == null ? 99999 : p.vis;
    const c = v < 1500 ? '#ff3b30' : v < 5000 ? '#ff9500' : v < 8000 ? '#ffcc00' : '#34c759';
    return { c: c, o: .30, r: 24 };
  }
  return { c: '#4da3ff', o: 0, r: 0 };
}

/** A wind arrow as an HTML marker — no glyph fonts, and it rotates cleanly. */
function windPin(p) {
  const n = document.createElement('div');
  n.className = 'wpin';
  const strong = p.wspd >= 20 || (p.gust && p.gust >= 25);
  // meteorological direction is where it blows FROM, so the arrow points from+180
  n.innerHTML = '<svg viewBox="0 0 24 24" style="transform:rotate(' + ((p.wdir + 180) % 360) + 'deg)">'
    + '<path d="M12 3 L12 21 M12 3 L7.6 8.4 M12 3 L16.4 8.4"/></svg>'
    + '<span' + (strong ? ' class="hi"' : '') + '>' + p.wspd + '</span>';
  n.title = 'From ' + pad(Math.round(p.wdir / 10) * 10, 3) + '° at ' + p.wspd + ' kt'
    + (p.gust && p.gust > p.wspd + 2 ? ', gusting ' + p.gust : '');
  return n;
}

let WXMAPOBJ = null;
function drawWxMap(el, ml, lat, lon, code, kind) {
  if (WXMAPOBJ) { try { WXMAPOBJ.remove(); } catch (e) {} WXMAPOBJ = null; }
  const map = new ml.Map({
    container: el, style: OFM_STYLE(isDark()),
    center: [lon, lat], zoom: 7.1,
    dragRotate: false, pitchWithRotate: false,
    attributionControl: { compact: true }
  });
  WXMAPOBJ = map;
  map.touchZoomRotate.disableRotation();
  map.addControl(new ml.NavigationControl({ showCompass: false }), 'top-left');
  map.on('load', () => {
    const a = el.querySelector('.maplibregl-ctrl-attrib');
    if (a) a.classList.remove('maplibregl-compact-show');

    const pts = (WXGRID.pts || []);
    if (kind !== 'wind') {
      map.addSource('wxg', { type: 'geojson', data: { type: 'FeatureCollection',
        features: pts.map(p => {
          const sh = wxShade(kind, p);
          return { type: 'Feature', properties: { c: sh.c, o: sh.o, r: sh.r },
                   geometry: { type: 'Point', coordinates: [p.lon, p.lat] } };
        }) } });
      map.addLayer({ id: 'wxg', type: 'circle', source: 'wxg',
        paint: { 'circle-color': ['get', 'c'], 'circle-opacity': ['get', 'o'],
                 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 26, 9, 90],
                 'circle-blur': .85 } });
    }

    // the field itself, so you can see where you are in the pattern
    const home = document.createElement('div');
    home.className = 'mpin home';
    home.innerHTML = '<i></i><span>' + esc(code || '') + '</span>';
    new ml.Marker({ element: home, anchor: 'center' }).setLngLat([lon, lat]).addTo(map);
  });

  if (kind === 'wind') {
    (WXGRID.pts || []).forEach(p => {
      new ml.Marker({ element: windPin(p), anchor: 'center' })
        .setLngLat([p.lon, p.lat]).addTo(map);
    });
  }
}

/** The map block on the weather page, with its own loading and failure states. */
function wxMapBlock(code) {
  const af = afByCode(code);
  if (!af) return;
  const kind = P.wxLayer && WXLAYERS.some(l => l[0] === P.wxLayer) ? P.wxLayer : 'wind';
  const meta = WXLAYERS.find(l => l[0] === kind);

  html(`<h2 class="sec">Around the field</h2>
    <div class="seg" id="wxlay">${WXLAYERS.map(([k, t]) =>
      `<button data-wl="${k}" aria-selected="${k === kind}">${t}</button>`).join('')}</div>
    <div class="mapwrap" id="wxmap"><div class="wxmapbox" id="wxmapbox"></div></div>
    <div class="tiny" style="margin-top:8px;margin-left:2px">${esc(meta[2])}. Open-Meteo model
      output on a ${WXMAP_N}&times;${WXMAP_N} grid roughly ${Math.round(WXMAP_SPAN * 60)}&nbsp;NM
      across${WXGRID.at ? ', for ' + esc(String(WXGRID.at).replace('T', ' ')) + 'Z' : ''} —
      <b>not an observation and not for flight planning</b>. Use the Met Office F214/F215 and
      the TAFs below.</div>`);

  bind('#wxlay button', e => {
    // render() scrolls to the top, which is right for a new view and wrong for
    // flipping an overlay you are already looking at
    const y = window.scrollY;
    P.wxLayer = e.currentTarget.dataset.wl; saveProfiles();
    render();
    window.scrollTo(0, y);
  });

  const box = $('#wxmapbox');
  const fail = msg => { box.innerHTML = '<div class="wxmapmsg">' + esc(msg) + '</div>'; };
  if (!navigator.onLine) return fail('No connection — the area map needs one.');

  box.innerHTML = '<div class="wxmapmsg">Loading the model grid…</div>';
  wxGridLoad(af[3], af[4], code, () => {
    const live = $('#wxmapbox');
    if (!live) return;                       // navigated away while it loaded
    if (WXGRID.state !== 'ok' || !WXGRID.pts) return fail('Could not load the model grid.');
    loadMapLibre().then(ml => {
      const el = $('#wxmapbox');
      if (!el || el.dataset.drawn) return;    // a re-render already owns this box
      el.dataset.drawn = '1';
      el.innerHTML = '';
      drawWxMap(el, ml, af[3], af[4], code, kind);
    }).catch(() => fail('Map could not load — showing numbers only.'));
  });
}

/** Why the METAR on the home card is not your field's. Reached from the warning
    triangle, because quietly reading a neighbour's ceiling as your own is the one
    mistake this card could invite. */
VIEWS.wxsub = function () {
  const code = S.field;
  const d = WX.state === 'ok' ? WX.data : null;
  const sub = d && d.nearest ? d.nearest : '';
  navbar('Different aerodrome', '');

  html(`<div class="hd" style="padding-top:14px">
    <h1 class="vt">This is ${esc(sub || 'another field')}, not ${esc(code || 'your field')}</h1>
    <div class="sub">${esc(af2name(code) || code || 'Your airfield')} publishes no METAR.</div></div>`);

  html(`<div class="note o" style="margin-top:14px"><b>What you are looking at</b>
    Most small GA aerodromes issue no METAR at all — there is no observer and no
    automatic station filing one. Rather than show nothing, the app falls back to the
    nearest aerodrome that does report${
      d && d.nearestNM != null ? ', which here is ' + esc(d.nearestName || sub)
        + ', about ' + d.nearestNM + ' NM away' : ''}.</div>`);

  html(`<h2 class="sec">Why it matters</h2><div class="grp">
    <div class="row"><div class="ic" style="--c:var(--orange)">&#9788;</div>
      <div class="tx"><b>Visibility and cloud base are local</b><i>A large aerodrome in a river
        valley and a grass strip on higher ground can differ by a whole category on the same
        morning. Ceiling is the figure that moves most.</i></div></div>
    <div class="row"><div class="ic" style="--c:var(--orange)">&#8599;</div>
      <div class="tx"><b>Surface wind is local too</b><i>Terrain and buildings bend it. The
        runway in use at your field does not follow from a neighbour's wind.</i></div></div>
    <div class="row"><div class="ic" style="--c:var(--blue)">&#9201;</div>
      <div class="tx"><b>QNH travels better</b><i>Pressure varies smoothly, so a nearby QNH is
        usually a fair guide — but set the field's own when it is passed to you.</i></div></div>
  </div>`);

  html(`<div class="note r" style="margin-top:14px"><b>Not a flight-planning source</b>
    Use it for the general picture only. Before you fly, take the Met Office F214/F215, the
    TAFs for aerodromes near your route, and whatever your club or the A/G operator can tell
    you about the actual conditions on the field.</div>`);

  const links = [];
  if (sub) links.push(`<a class="row" href="https://metar-taf.com/${esc(sub)}" target="_blank" rel="noopener">
    <div class="ic" style="--c:var(--indigo)">&#9788;</div>
    <div class="tx"><b>${esc(sub)} METAR &amp; TAF</b><i>The station actually being shown</i></div>
    <div class="chev">&#8599;</div></a>`);
  if (code) links.push(`<a class="row" href="https://metar-taf.com/${esc(code)}" target="_blank" rel="noopener">
    <div class="ic" style="--c:var(--tx3)">&#9788;</div>
    <div class="tx"><b>${esc(code)}</b><i>Check for yourself whether it reports one</i></div>
    <div class="chev">&#8599;</div></a>`);
  links.push(`<a class="row" href="https://www.metoffice.gov.uk/services/transport/aviation/general-aviation" target="_blank" rel="noopener">
    <div class="ic" style="--c:var(--blue)">&#128506;</div>
    <div class="tx"><b>Met Office GA</b><i>Form 214 and 215</i></div><div class="chev">&#8599;</div></a>`);
  html(`<h2 class="sec">Go to the source</h2><div class="grp">${links.join('')}</div>`);
};

VIEWS.wx = function () {
  const code = S.field, af = afByCode(code);
  if (WX.code !== code) wxLoad(code, () => {});
  const d = WX.state === 'ok' ? WX.data : null;

  // Everything below is the substitute station's data, so the page is titled after
  // it. Heading this page with your own field's code while showing someone else's
  // observation is the misreading the whole substitution warning exists to prevent.
  const sub = d && d.nearest ? d.nearest : '';
  const shown = sub || code;
  const shownAf = sub ? afByCode(sub) : af;

  navbar(shownAf ? shownAf[1] : (shown || 'Weather'), '');
  html(`<div class="hd" style="padding-top:14px"><h1 class="vt">${esc(shown || '')}</h1>
    <div class="sub">${sub
      ? esc((shownAf ? shownAf[1] : sub)) + ' — standing in for ' + esc(code)
        + (d.nearestNM != null ? ', ' + d.nearestNM + ' NM away' : '') + ' ' + warnBtn('sub')
      : (af ? esc(af[1]) + (af[2] ? ' · ' + esc(af[2]) : '') : 'Airfield not in the list')}</div></div>`);
  bind('[data-warn]', e => { e.stopPropagation(); e.preventDefault(); go('wxsub'); });

  if (!d) {
    html(`<div class="note o" style="margin-top:14px"><b>${WX.state === 'loading' ? 'Loading…' : 'Could not load conditions'}</b>
      ${WX.state === 'loading' ? 'Fetching the model data.' : 'You may be offline, or the service may be down. The links below always work.'}</div>`);
  } else {
    html(`<div class="card" style="margin-top:14px;text-align:center">
      <div class="wxbig" style="--c:var(--${d.col})">${d.cat}</div>
      <div class="tiny" style="margin-top:6px">${d.source === 'metar'
        ? 'from the official METAR' : 'estimated from model visibility and cloud base'}</div>
      <div class="mono" style="margin-top:12px;background:var(--card2);padding:11px 12px;
        border-radius:9px;font-size:13px;text-align:left;word-break:break-word;line-height:1.5">${esc(metarString(d, code))}</div>
      <div class="tiny" style="margin-top:7px">${d.source === 'metar'
        ? 'The published METAR.' : 'The model figures written in METAR form — useful decoding practice, but not an observation.'}</div>
    </div>
    <h2 class="sec">Decoded</h2>
    <div class="grp">${metarDecode(d).map(([k, v]) =>
      `<div class="row"><div class="tx"><b>${k}</b></div><div class="val">${esc(v)}</div></div>`).join('')}</div>
    <div class="note b" style="margin-top:12px"><b>How the cloud base is worked out</b>
      Spread of ${d.spread == null ? '—' : d.spread.toFixed(1)}°C × 400 ft — the same rule of thumb
      in the Meteorology articles — and only counted as a ceiling when low cloud is 50% or more.</div>`);
  }

  if (d && d.source === 'metar' && d.nearest) {
    html(`<div class="note o" style="margin-top:12px"><b>This is ${esc(d.nearest)}, not ${esc(code)}</b>
      ${esc(code)} issues no METAR, so this is the nearest station that does${
        d.nearestNM != null ? ' — ' + esc(d.nearestName || d.nearest) + ', about ' + d.nearestNM + ' NM away' : ''}.
      Useful for the general picture, but conditions at your field can differ, especially
      visibility and cloud base. Check the official forecast before you fly.</div>`);
  } else if (d && d.source === 'metar') {
    html(`<div class="note o" style="margin-top:12px"><b>A real observation, but still check it yourself</b>
      The published METAR for ${esc(code)}${d.observed ? ', observed ' + esc(String(d.observed).replace('T', ' ').slice(0, 16)) + 'Z' : ''}.
      It can be stale or unrepresentative of your route. Never treat one number as a go/no-go
      decision.</div>`);
  } else {
    html(`<div class="note r" style="margin-top:12px"><b>Not for flight planning</b>
      This is <b>Open-Meteo forecast model</b> output, not a METAR.${d && d.note ? ' ' + esc(d.note) : ''}
      Treat it as a rough look out of the window and use the links below before you fly.</div>`);
  }

  wxMapBlock(code);

  const links = [];
  if (code) links.push(`<a class="row" href="https://metar-taf.com/${esc(code)}" target="_blank" rel="noopener">
    <div class="ic" style="--c:var(--indigo)">&#9788;</div>
    <div class="tx"><b>METAR &amp; TAF</b><i>Official observation, if ${esc(code)} reports one</i></div><div class="chev">&#8599;</div></a>`);
  links.push(`<a class="row" href="https://www.metoffice.gov.uk/services/transport/aviation/general-aviation" target="_blank" rel="noopener">
    <div class="ic" style="--c:var(--blue)">&#128506;</div>
    <div class="tx"><b>Met Office GA</b><i>Form 214 and 215</i></div><div class="chev">&#8599;</div></a>`);
  html(`<h2 class="sec">Real sources</h2><div class="grp">${links.join('')}</div>`);

  if (WX.at) html(`<div class="foot">Model data fetched ${new Date(WX.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}, cached for 20 minutes.</div>`);
};

/* ============================ SEARCH ============================ */

let IDX = null;
let SEARCH_Q = '';
const strip = h => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();

/** Built once, lazily: articles, objectives, questions and cards in one flat list. */
function buildIndex() {
  if (IDX) return IDX;
  IDX = [];
  SUBJECTS.forEach(sj => {
    const c = sj.code;
    arts(c).forEach(a => IDX.push({
      t: 'article', code: c, id: a.id, title: a.title,
      sub: sj.name + ' · ' + a.mins + ' min', hay: (a.title + ' ' + strip(a.body)).toLowerCase()
    }));
    sj.groups.forEach(g => g.items.forEach(it => IDX.push({
      t: 'objective', code: c, id: it.c, title: it.t,
      sub: sj.name + ' · ' + it.c, hay: (it.t + ' ' + it.c).toLowerCase()
    })));
    (SC[c].quiz || []).forEach((q, i) => IDX.push({
      t: 'question', code: c, id: i, title: q.q, body: q.a[q.c], why: q.why,
      sub: sj.name, hay: (q.q + ' ' + q.a.join(' ') + ' ' + q.why).toLowerCase()
    }));
    (SC[c].cards || []).forEach((cd, i) => IDX.push({
      t: 'card', code: c, id: i, title: cd.f, body: cd.b,
      sub: sj.name, hay: (cd.f + ' ' + cd.b).toLowerCase()
    }));
  });
  return IDX;
}

const TYPE_ORDER = { article: 0, objective: 1, question: 2, card: 3 };

function runSearch(q) {
  q = q.trim().toLowerCase();
  if (q.length < 2) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  const out = [];
  buildIndex().forEach(e => {
    if (!terms.every(t => e.hay.indexOf(t) >= 0)) return;
    // rank: a hit in the title beats one buried in the body
    const inTitle = e.title.toLowerCase().indexOf(terms[0]);
    let score = inTitle === 0 ? 0 : inTitle > 0 ? 1 : 3;
    score += TYPE_ORDER[e.t] * 0.1;
    out.push({ e: e, score: score });
  });
  return out.sort((a, b) => a.score - b.score).slice(0, 60).map(x => x.e);
}

const TYPE_LABEL = { article: 'Article', objective: 'Objective', question: 'Question', card: 'Card' };
const TYPE_COLOUR = { article: 'blue', objective: 'orange', question: 'indigo', card: 'green' };

VIEWS.search = function (p) {
  navbar('Search', '');
  const q = (p && p.q) || SEARCH_Q || '';
  html(`<div class="hd" style="padding-top:14px">
    <input type="search" id="sq" class="ti" placeholder="Carb icing, VMC, Va…" value="${esc(q)}"
      autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"
      style="font-size:17px"></div>
    <div id="sres"></div>`);
  const inp = $('#sq');
  setTimeout(() => { try { inp.focus(); } catch (e) {} }, 60);

  const paint = () => {
    SEARCH_Q = inp.value;
    const res = runSearch(inp.value);
    const box = $('#sres');
    if (inp.value.trim().length < 2) {
      box.innerHTML = `<div class="tiny" style="margin:14px 4px">Searches ${
        buildIndex().length} items: every article, learning objective, quiz question and
        flashcard.</div>`;
      return;
    }
    if (!res.length) {
      box.innerHTML = `<div class="empty"><div class="em">&#128269;</div><h3>Nothing found</h3>
        <p>No article, objective, question or card matches “${esc(inp.value)}”.</p></div>`;
      return;
    }
    const counts = {};
    res.forEach(r => counts[r.t] = (counts[r.t] || 0) + 1);
    box.innerHTML = `<div class="tiny" style="margin:10px 4px 10px">${res.length} result${res.length === 1 ? '' : 's'} — ${
      Object.keys(counts).sort((a, b) => TYPE_ORDER[a] - TYPE_ORDER[b])
        .map(k => counts[k] + ' ' + TYPE_LABEL[k].toLowerCase() + (counts[k] === 1 ? '' : 's')).join(', ')}</div>
      <div class="grp">` + res.map((r, i) => `
      <button class="row" data-r="${i}">
        <div class="ic" style="--c:var(--${TYPE_COLOUR[r.t]})">${r.code}</div>
        <div class="tx"><b>${esc(r.title.length > 110 ? r.title.slice(0, 110) + '…' : r.title)}</b>
          <i>${TYPE_LABEL[r.t]} · ${esc(r.sub)}</i>
          ${r.t === 'card' || r.t === 'question'
            ? `<i style="color:var(--tx2);margin-top:4px">${esc((r.body || '').slice(0, 130))}</i>` : ''}</div>
        ${r.t === 'article' || r.t === 'objective' ? '<div class="chev">&#8250;</div>' : ''}
      </button>`).join('') + '</div>';

    box.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
      const r = res[+b.dataset.r];
      if (r.t === 'article') go('article', { code: r.code, id: r.id });
      else if (r.t === 'objective') go('subject', { code: r.code, tab: 'obj' });
      else if (r.t === 'question') {
        const full = SC[r.code].quiz[r.id];
        askConfirm({ title: full.q, body: full.a[full.c] + '\n\n' + strip(full.why),
          yes: 'Practise ' + byCode[r.code].name },
          () => startQuiz({ codes: [r.code], n: 15, mode: 'practice', title: byCode[r.code].name }));
      } else {
        const cd = SC[r.code].cards[r.id];
        askConfirm({ title: cd.f, body: cd.b, yes: 'Review ' + byCode[r.code].name + ' cards' },
          () => { S.cardSubs = [r.code]; save(); tab('cards'); });
      }
    });
  };
  inp.addEventListener('input', paint);
  paint();
};


/* ============================ CLOCK EXPLAINERS ============================ */

VIEWS.clockinfo = function (p) {
  if (p.id === 'att') return attemptsInfo();
  const is18 = p.id === 'm18';
  navbar(is18 ? '18-month window' : '24-month validity', '');

  const dl = deadline18(getD1()), vd = deadline24(getD2());
  const d = is18 ? dl : vd;

  html(`<div class="hd" style="padding-top:14px">
    <h1 class="vt">${is18 ? 'All nine within 18 months' : 'Valid for 24 months'}</h1>
    <div class="sub">${is18 ? 'FCL.025(b)(2)' : 'FCL.025(c)(1)(i) · FCL.015(f)'}</div></div>`);

  // where this profile actually stands
  if (d) {
    const n = daysTo(d);
    html(`<div class="card" style="margin-top:14px;text-align:center">
      <div style="font:800 40px/1 -apple-system,system-ui;letter-spacing:-.03em;
        color:var(--${n < 0 ? 'red' : n < 90 ? 'red' : n < 180 ? 'orange' : 'green'});
        font-variant-numeric:tabular-nums">${n < 0 ? 'Expired' : n + ' days'}</div>
      <div class="tiny" style="margin-top:7px">${is18
        ? 'All nine must be passed by ' + fmt(d)
        : 'Your PPL application must reach the CAA by ' + fmt(d)}</div></div>`);
  } else {
    html(`<div class="note b" style="margin-top:14px"><b>Not running yet</b>
      ${is18 ? 'The clock starts when you first sit any paper. Put that date on the Exams tab and this will track it.'
             : 'This starts the day you pass your ninth exam. Add that date on the Exams tab.'}</div>`);
  }

  if (is18) {
    html(`<h2 class="sec">When the clock starts</h2>
      <div class="card"><div class="p">
        Not on the day you sit exam one — at the <b>end of the calendar month</b> in which you first
        <b>attempt</b> any paper. Attempt, not pass: sitting one and failing it starts the clock just
        the same.</div>
      <div class="mono" style="margin-top:12px;background:var(--card2);padding:12px;border-radius:9px;
        font-size:13px;line-height:1.7">First attempt&#160;&#160;20 Mar 2026<br>
        End of month&#160;&#160;31 Mar 2026<br>
        Plus 18 months&#160;<b>30 Sep 2027</b></div></div>`);

    html(`<h2 class="sec">If you miss it</h2>
      <div class="note r"><b>The whole set goes</b>
        Under FCL.025(b)(4) you retake <b>all nine</b> papers, not just the outstanding ones. Before
        retaking, FCL.025(b)(5) requires further training at your DTO or ATO, the extent of which
        they determine.</div>`);

    html(`<h2 class="sec">The regulation</h2>
      <div class="card"><div class="p" style="color:var(--tx)">
        “Unless otherwise determined in this Part, an applicant has successfully completed the
        required theoretical knowledge examination for the appropriate pilot licence or rating if he
        or she has passed all the required theoretical knowledge examination papers <b>within a
        period of 18 months counted from the end of the calendar month when the applicant first
        attempted an examination</b>.”</div>
        <div class="cite">FCL.025(b)(2)</div></div>`);

    html(`<h2 class="sec">Before you can sit anything</h2>
      <button class="grp row" id="toDto18">
        <div class="ic" style="--c:var(--teal)">&#9993;</div>
        <div class="tx"><b>Your school has to recommend you</b><i>What a DTO and an ATO are, and the 12-month rule</i></div>
        <div class="chev">&#8250;</div></button>`);
    $('#toDto18').onclick = () => go('dto');

    html(`<h2 class="sec">What this means in practice</h2>
      <div class="grp">
        <div class="row plain"><div class="p pt">Do not sit one paper early
          just to feel started. That single attempt commits you to finishing the other eight inside
          18 months.</div></div>
        <div class="row plain"><div class="p pt">Leave room for a resit.
          A failed paper cannot be re-sat inside the same sitting window, so budget more than the
          bare minimum per exam.</div></div>
        <div class="row plain"><div class="p pt">There is <b>no limit on
          sittings</b> for a PPL, so the 18 months and the four attempts per paper are the only
          things rationing you.</div></div>
      </div>`);

  } else {
    html(`<h2 class="sec">Apply for what, exactly</h2>
      <div class="card"><div class="p">
        For <b>the licence itself</b> — submitting your PPL(A) application to the CAA with evidence
        that you meet the requirements. Passing the exams and the flying does not hand you a
        licence; you have to ask for one, and there is a deadline for asking.</div></div>`);

    html(`<h2 class="sec">The order it happens in</h2>
      <div class="grp">
        <div class="row"><div class="ic" style="--c:var(--blue)">1</div>
          <div class="tx"><b>Pass all nine exams</b><i>Within 18 months of your first attempt — FCL.025(b)(2)</i></div></div>
        <div class="row"><div class="ic" style="--c:var(--purple)">2</div>
          <div class="tx"><b>Pass the skill test</b><i>The theory must already be passed before you sit it — FCL.030(a)</i></div></div>
        <div class="row"><div class="ic" style="--c:var(--green)">3</div>
          <div class="tx"><b>Apply to the CAA for the licence</b><i>Within 6 months of the skill test — FCL.015(f)</i></div></div>
      </div>
      <div class="note b" style="margin-top:12px"><b>Two clocks, and the earlier one wins</b>
        The 24 months runs from your <b>ninth exam pass</b>. A separate 6 months runs from your
        <b>skill test pass</b>. Leave the test until month 23 and it is the 24-month clock that
        stops you, not the 6-month one.</div>`);

    html(`<h2 class="sec">What the 24 months covers</h2>
      <div class="card"><div class="p">
        The <b>completed set</b>, not each exam individually — 24 months counted from the day you
        passed the last one. It is not 24 months per paper.</div></div>`);

    html(`<h2 class="sec">If you miss it</h2>
      <div class="note r"><b>The theory expires</b>
        The completed set is no longer valid towards licence issue, and you are back to sitting
        exams. This is why finishing all nine long before you have the hours is a risk rather than
        being ahead.</div>`);

    html(`<h2 class="sec">The regulation</h2>
      <div class="card"><div class="p" style="color:var(--tx)">
        “The successful completion of the theoretical knowledge examinations will be valid: (i) for
        the issue of a light aircraft pilot licence or a private pilot licence, <b>for a period of
        24 months</b>… counted from the day when the pilot successfully completes the theoretical
        knowledge examination.”</div>
        <div class="cite">FCL.025(c)(1)(i) and (iii)</div></div>
    <div class="card" style="margin-top:12px"><div class="p" style="color:var(--tx)">
      “For the issue of a licence, rating or certificate the applicant shall apply <b>not later than
      6 months after having succeeded at the skill test</b> or assessment of competence.”</div>
      <div class="cite">FCL.015(f)</div></div>`);

    html(`<h2 class="sec">A change is coming — but is not here</h2>
      <div class="note o"><b>36 months has been agreed, not implemented</b>
        The CAA decided in January 2026 to extend PPL exam validity from 24 to 36 months
        (CAP3212, Decision no. 3). It is <b>not in force</b>: the July 2026 Part-FCL rulebook still
        says 24 months, and it needs a legislative change through the DfT plus funding to modify the
        e-Exam platform. Plan on 24 until the CAA says otherwise.</div>`);

    html(`<h2 class="sec">Do not confuse it with</h2>
      <div class="grp">
        <div class="row"><div class="tx"><b>The 18-month window</b><i>Time to pass all nine, from your first attempt</i></div>
          <button class="btn sec sm" style="width:auto;padding:8px 12px" id="to18">Open</button></div>
        <div class="row"><div class="tx"><b>The 6-month rule</b><i>Apply within 6 months of the skill test — FCL.015(f)</i></div></div>
        <button class="row" id="toDto"><div class="tx"><b>DTO/ATO recommendation</b><i>Valid 12 months — FCL.025(a)(3)</i></div>
          <div class="chev">&#8250;</div></button>
        <div class="row"><div class="tx"><b>Class 2 medical</b><i>60, 24 or 12 months depending on age</i></div></div>
      </div>`);
    if ($('#to18')) $('#to18').onclick = () => { stack[stack.length - 1] = { v: 'clockinfo', p: { id: 'm18' } }; render(); };
    if ($('#toDto')) $('#toDto').onclick = () => go('dto');
  }

  html(`<div class="foot">Quoted from the CAA consolidated Part-FCL rulebook, page footers dated
    July 2026. See Sources for the document.</div>`);
};

/** The four-attempt rule, which is the one that can undo everything. */
function attemptsInfo() {
  navbar('Attempts', '');
  const risky = SUBJECTS.filter(x => sub(x.code).att >= 3 && sub(x.code).st !== 'passed');
  const used = SUBJECTS.filter(x => sub(x.code).att > 0);

  html(`<div class="hd" style="padding-top:14px">
    <h1 class="vt">Four attempts per paper</h1>
    <div class="sub">FCL.025(b)(4) · Standards Document 11 §11.1.22–36</div></div>`);

  html(`<div class="note ${risky.length ? 'r' : 'b'}" style="margin-top:14px">
    <b>${risky.length ? risky.length + ' subject' + (risky.length > 1 ? 's are' : ' is') + ' on the final attempt'
      : 'Nothing at the limit'}</b>
    ${risky.length ? risky.map(x => x.name).join(', ') + ' — the next failure voids every pass you hold.'
      : 'No subject has used three attempts. Keep it that way and this rule never bites.'}</div>`);

  if (used.length) {
    html('<h2 class="sec">Attempts used</h2><div class="grp">' + used.map(x => {
      const st = sub(x.code), left = 4 - st.att;
      return `<div class="row"><div class="ic" style="--c:var(--${META[x.code].c})">${x.code}</div>
        <div class="tx"><b>${esc(x.name)}</b><i>${st.st === 'passed' ? 'passed' : left + ' attempt' + (left === 1 ? '' : 's') + ' remaining'}</i></div>
        <span class="bdg ${st.st === 'passed' ? 'g' : st.att >= 3 ? 'r' : st.att === 2 ? 'o' : ''}">${st.att} of 4</span></div>`;
    }).join('') + '</div>');
  }

  html(`<h2 class="sec">How it works</h2>
    <div class="grp">
      <div class="row"><div class="ic" style="--c:var(--green)">1–2</div>
        <div class="tx"><b>First two attempts</b><i>Book and sit them normally</i></div></div>
      <div class="row"><div class="ic" style="--c:var(--orange)">3</div>
        <div class="tx"><b>After a third failure</b><i>Further training first, as your school determines.
          The fourth attempt is then booked normally at the organisation — there is no requirement to
          attend the CAA at Gatwick</i></div></div>
      <div class="row"><div class="ic" style="--c:var(--red)">4</div>
        <div class="tx"><b>If the fourth fails</b><i>Automatic stand-down in the e-Exams system, and
          every pass in every subject is void</i></div></div>
    </div>`);

  html(`<h2 class="sec">What a fourth failure actually costs</h2>
    <div class="note r"><b>Not just that subject — all nine</b>
      Eight passes you already hold are cancelled along with the one you failed. You then need
      further theoretical knowledge training, a fresh recommendation from your school, and the CAA
      to release you from stand-down before you can start a new series.</div>
    <div class="card" style="margin-top:12px"><div class="p" style="color:var(--tx)">
      “ALL previous examination passes, in ALL subjects currently being sat are rendered null and
      void by a fourth attempt failure.”</div>
      <div class="cite">Standards Document 11 §11.1.33</div></div>`);

  html(`<h2 class="sec">The regulation</h2>
    <div class="card"><div class="p" style="color:var(--tx)">
      “If an applicant for the issue of a light aircraft pilot licence (LAPL) or a private pilot
      licence (PPL) has failed to pass one of the theoretical knowledge examination papers
      <b>within four attempts</b> or has failed to pass all papers within the period mentioned in
      point (b)(2), he or she shall retake the complete set of theoretical knowledge examination
      papers in order to obtain the licence.”</div>
      <div class="cite">FCL.025(b)(4)</div></div>`);

  html(`<h2 class="sec">Practical consequences</h2>
    <div class="grp">
      <div class="row plain"><div class="p pt">It is <b>per paper</b>, not
        across the set. Four attempts at Meteorology, four at Air Law, and so on.</div></div>
      <div class="row plain"><div class="p pt">You cannot re-sit the
        <b>same</b> paper twice inside one sitting — a sitting being up to ten consecutive days
        (GM1 FCL.025). Different subjects on the same day are fine.</div></div>
      <div class="row plain"><div class="p pt">Because sittings are not
        rationed for a PPL, there is no reason to sit a paper you are not confident on. Use the mock
        exams in this app until you are comfortably above 75%.</div></div>
      <div class="row plain"><div class="p pt">A confirmed case of
        cheating is separate and worse: a minimum twelve-month ban, and all previously attempted
        exams void (ARA.FCL.300).</div></div>
    </div>`);

  html(`<button class="btn sec" style="margin-top:16px" id="attMock">Take a mock exam instead</button>`);
  $('#attMock').onclick = () => { stack.pop(); tab('quiz'); };

  html(`<div class="foot">Quoted from the CAA consolidated Part-FCL rulebook (July 2026) and
    Standards Document 11, Revision 15. See Sources.</div>`);
}

VIEWS.dto = function () {
  navbar('DTO and ATO', '');
  html(`<div class="hd" style="padding-top:14px">
    <h1 class="vt">Who trains you, and the sign-off</h1>
    <div class="sub">FCL.210 · FCL.025(a)(2) and (a)(3) · DTO.GEN.110</div></div>`);

  html(`<div class="card" style="margin-top:14px"><div class="p">
    Your PPL course has to be run by one of two kinds of organisation, and you cannot book a
    theory exam until that organisation says you are ready. For a PPL it makes no practical
    difference which kind you are at — most flying clubs are DTOs.</div></div>`);

  html(`<h2 class="sec">The two kinds</h2>
    <div class="grp">
      <div class="row"><div class="ic" style="--c:var(--blue)">DTO</div>
        <div class="tx"><b>Declared Training Organisation</b>
          <i>A lighter regime built for general aviation: it <b>declares</b> itself to the CAA
          rather than seeking approval. Most flying clubs. For aeroplanes a DTO may provide
          theoretical knowledge and flight instruction for the LAPL(A) and PPL(A), class rating
          training for SEP(land), SEP(sea) and TMG, and night, aerobatic, mountain and banner
          towing ratings.</i></div></div>
      <div class="row"><div class="ic" style="--c:var(--purple)">ATO</div>
        <div class="tx"><b>Approved Training Organisation</b>
          <i>Formally approved and overseen by the CAA, and able to train well beyond the PPL —
          CPL, ATPL, instrument ratings, integrated courses. An ATO can do everything a DTO can,
          and more.</i></div></div>
    </div>
    <div class="tiny" style="margin:9px 0 0 4px">DTO scope from DTO.GEN.110(a)(1).</div>`);

  html(`<h2 class="sec">The recommendation</h2>
    <div class="card"><div class="p">
      You may only sit a theory exam when the DTO or ATO responsible for your training
      <b>recommends</b> you, once you have completed the relevant theoretical knowledge
      instruction to a satisfactory standard. In practice this is your school signing you off in
      the CAA e-Exams system so that the exam can be booked. No recommendation, no booking — so
      ask early rather than the week you want to sit.</div>
    <div class="quote">
      “Applicants shall only take the theoretical knowledge examination when recommended by the
      declared training organisation (DTO) or the approved training organisation (ATO) responsible
      for their training, once they have completed the appropriate elements of the training course
      of theoretical knowledge instruction to a satisfactory standard.”
      <div class="cite">FCL.025(a)(2)</div></div></div>`);

  html(`<h2 class="sec">It lasts 12 months</h2>
    <div class="note o"><b>Use it or lose it</b>
      A recommendation is valid for <b>12 months</b>. If you have not attempted at least one paper
      in that time, your DTO or ATO decides what further training you need before you can sit
      anything — based on where you have got rusty, not a fixed syllabus.</div>
    <div class="card" style="margin-top:12px"><div class="p" style="color:var(--tx)">
      “The recommendation by a DTO or an ATO shall be valid for 12 months. If the applicant has
      failed to attempt at least one theoretical knowledge examination paper within this period of
      validity, the need for further training shall be determined by the DTO or the ATO, based on
      the needs of the applicant.”
      <div class="cite">FCL.025(a)(3)</div></div></div>`);

  html(`<h2 class="sec">If you change school</h2>
    <div class="card"><div class="p">
      You are allowed to. Theoretical knowledge instruction and flight instruction may be completed
      at a DTO or ATO <b>different from the one where you started</b> (FCL.210(c)). Ask the first
      one for a copy of your training records before you go — the new organisation needs them
      before it can recommend you.</div></div>`);

  html(`<div class="foot">Quoted from the CAA consolidated Part-FCL rulebook, page footers dated
    July 2026. See Sources for the document.</div>`);
};

/* ============================ MY TRAINING ============================ */

VIEWS.training = function () {
  navbar('My training', '');
  html(`<div class="hd" style="padding-top:14px"><h1 class="vt">My training</h1>
    <div class="sub">Used to personalise the app and suggest an exam order. Nothing here is sent
    anywhere.</div></div>`);

  html('<h2 class="sec">Stage</h2>' + stageLadder(S.stage, 'data-st2'));
  bind('[data-st2]', e => { S.stage = e.currentTarget.dataset.st2; save(); render(); });

  html(`<h2 class="sec">Medical</h2>
    <div class="card">
      <div class="fld"><label class="f" for="tMedC">Certificate</label>
        <select id="tMedC">
          <option value=""${!S.medClass ? ' selected' : ''}>Not set</option>
          <option value="2"${S.medClass === '2' ? ' selected' : ''}>Class 2</option>
          <option value="lapl"${S.medClass === 'lapl' ? ' selected' : ''}>LAPL medical</option>
          <option value="1"${S.medClass === '1' ? ' selected' : ''}>Class 1</option>
        </select></div>
      <div class="fld"><label class="f" for="tMed">Valid until</label>
        <input type="date" id="tMed" value="${esc(S.medical || '')}">
        <div class="tiny" style="margin-top:5px">The expiry printed on your certificate. A Class 2
          runs 60 months under 40, 24 months from 40 to 50, and 12 months above 50 — and one issued
          before you turn 40 stops at 42 regardless (MED.A.045).</div></div>
    </div>`);
  $('#tMedC').onchange = e => { S.medClass = e.target.value; save(); };
  $('#tMed').onchange = e => { S.medical = e.target.value; save(); };

  html(`<h2 class="sec">You</h2><div class="grp">
    <button class="row" id="tRen"><div class="tx"><b>Name</b></div>
      <div class="val">${esc(activeName())}</div><div class="chev">&#8250;</div></button>
    <button class="row" id="tLog"><div class="tx"><b>Flight log</b></div>
      <div class="val">${logStats().n} flight${logStats().n === 1 ? '' : 's'}</div><div class="chev">&#8250;</div></button>
  </div>`);
  $('#tRen').onclick = () => go('nameentry', { mode: 'rename', id: P.active });
  $('#tLog').onclick = () => go('log');

  html(`<h2 class="sec">Home airfield</h2>
    <div class="card">
      <label class="f" for="tIcao">Airfield</label>
      <input type="text" id="tIcao" maxlength="28" autocapitalize="characters" spellcheck="false"
        placeholder="e.g. EGLM or London Heathrow" value="${esc(S.field || '')}" class="ti"
        style="text-transform:uppercase;letter-spacing:.04em">
      <div id="tFound" class="acfound" style="display:none"></div>
      <div id="tList" class="aclist" style="display:none"></div>
    </div>
    <div class="tiny" style="margin-top:9px;margin-left:2px">Where your field publishes no METAR,
      the app uses the nearest station that does and says which one.</div>
    <button class="btn" style="margin-top:14px" id="tSave">Save airfield</button>`);
  wireAirfield('#tIcao', '#tList', '#tFound');
  $('#tSave').onclick = () => {
    const v = $('#tIcao').value.trim().toUpperCase();
    if (v && !afByCode(v)) { alertish('Pick an airfield from the list, or clear the box.'); return; }
    if (v !== (S.field || '')) { try { localStorage.removeItem(wxCacheKey(v)); } catch (e) {} WX = { state: 'idle' }; }
    S.field = v; S.wx = '';
    save(); alertish('Airfield saved.');
  };

  html(`<h2 class="sec">Data and sources</h2><div class="grp">
    <button class="row" id="tSrc"><div class="ic" style="--c:var(--indigo)">&#9788;</div>
      <div class="tx"><b>Sources &amp; settings</b><i>Weather data, appearance, where the syllabus came from</i></div>
      <div class="chev">&#8250;</div></button></div>`);
  $('#tSrc').onclick = () => go('sources');

  html(`<h2 class="sec">Back up and move</h2>
    <div class="note b">Everything lives in this browser. Export writes one file with the lot —
    progress, exam record, flashcards, flight log, medical and settings — and import restores it
    on another device. That is also how someone else uses the app: their own device, their own
    file.</div>
    <div class="brow" style="margin-top:12px">
      <button class="btn sec" id="tExp">Export everything</button>
      <button class="btn sec" id="tImp">Import</button></div>
    <button class="btn dgr sm" style="margin-top:12px" id="tWipe">Start again</button>`);
  $('#tExp').onclick = exportProfile;
  $('#tImp').onclick = pickImportFile;
  $('#tWipe').onclick = () => askConfirm({
    title: 'Start again?',
    body: 'Everything is erased — progress, exam record, flashcards, flight log, medical and '
      + 'settings — and you go back to setup. Export first if you might want any of it.',
    yes: 'Erase and start again', danger: true
  }, () => { deleteProfile(P.active); SETUP = null; stack = [{ v: 'welcome' }]; render(); });
};

/**
 * In-app confirmation. Never use window.confirm(): in several embedded browsers it
 * returns false without showing anything, which silently swallows the action.
 */
function askConfirm(o, onYes, onNo) {
  const w = document.createElement('div');
  w.className = 'sheetwrap';
  w.innerHTML = `<div class="sheetbg"></div><div class="sheet">
    <div class="sh-t">${esc(o.title)}</div>
    <div class="sh-b">${esc(o.body || '')}</div>
    <button class="btn ${o.danger ? 'dgr' : ''}" data-yes>${esc(o.yes || 'Confirm')}</button>
    <button class="btn grey" style="margin-top:9px" data-no>Cancel</button>
  </div>`;
  document.body.appendChild(w);
  requestAnimationFrame(() => w.classList.add('in'));
  const close = () => { w.classList.remove('in'); setTimeout(() => w.remove(), 240); };
  const cancel = () => { close(); if (onNo) onNo(); };
  w.querySelector('[data-no]').onclick = cancel;
  w.querySelector('.sheetbg').onclick = cancel;
  w.querySelector('[data-yes]').onclick = () => { close(); onYes(); };
}

/** A non-blocking message, since alert() is unavailable in some embedded browsers. */
function alertish(msg) {
  const n = document.createElement('div');
  n.className = 'toast'; n.textContent = msg;
  document.body.appendChild(n);
  setTimeout(() => n.classList.add('in'), 10);
  setTimeout(() => { n.classList.remove('in'); setTimeout(() => n.remove(), 300); }, 3200);
}

/* ============================ EXAM ORDER ============================ */

VIEWS.plans = function () {
  navbar('Exam order', '');
  html(`<div class="hd" style="padding-top:14px"><h1 class="vt">How do you want to order them?</h1>
    <div class="sub">The CAA sets no order and no sittings limit for a PPL. These are study
    strategies, not rules — switch whenever you like, and your progress is unaffected.</div></div>`);

  html('<div class="grp" style="margin-top:16px">' + PLANS.map(p => {
    const on = p.id === (S.planId || 'blocks');
    const codes = (p.id === 'custom' && S.customOrder) ? S.customOrder : p.order;
    return `<button class="row" data-plan="${p.id}">
      <div class="ic" style="--c:var(--${on ? 'blue' : 'tx3'})">${on ? '&#10003;' : '&#8226;'}</div>
      <div class="tx"><b>${esc(p.name)}${p.tag ? ' <span class="bdg b" style="margin-left:6px">' + p.tag + '</span>' : ''}</b>
        <i>${esc(p.desc)}</i>
        <div style="display:flex;gap:4px;margin-top:8px;flex-wrap:wrap">${codes.map((c, i) =>
          `<span class="chip" style="background:var(--${META[c].c})">${c}</span>`).join('')}</div></div>
    </button>`;
  }).join('') + '</div>');
  bind('[data-plan]', e => {
    const id = e.currentTarget.dataset.plan;
    S.planId = id;
    if (id === 'custom' && (!S.customOrder || S.customOrder.length !== 9)) S.customOrder = planById('blocks').order.slice();
    save();
    if (id === 'custom') { stack[stack.length - 1] = { v: 'reorder' }; render(); } else render();
  });

  if ((S.planId || 'blocks') === 'custom') {
    html(`<button class="btn sec" style="margin-top:14px" id="editOrder">Edit my order</button>`);
    $('#editOrder').onclick = () => go('reorder');
  }

  // preview of the chosen plan
  html('<h2 class="sec">Your blocks</h2>');
  planBlocks().forEach(b => {
    html(`<div class="grp" style="margin-top:10px">
      <div class="row" style="background:var(--card2)">
        <div class="ic" style="--c:var(--blue)">${b.no}</div>
        <div class="tx"><b style="font-weight:600">${esc(b.title || 'Block ' + b.no)}</b></div></div>
      ${b.subs.map(c => `<div class="row"><div class="ic" style="--c:var(--${META[c].c})">${c}</div>
        <div class="tx"><b>${esc(byCode[c].name)}</b><i>${allLO(byCode[c])} objectives · ${META[c].book}</i></div></div>`).join('')}
      ${b.why ? `<div class="row plain"><div class="p" style="font-size:13.5px">${b.why}</div></div>` : ''}
    </div>`);
  });
};

VIEWS.reorder = function () {
  navbar('My order', '');
  const order = planOrder();
  html(`<div class="hd" style="padding-top:14px"><h1 class="vt">Your order</h1>
    <div class="sub">Move subjects up and down. They are grouped in threes for the blocks on the
    Plan tab.</div></div>`);
  html('<div class="grp" style="margin-top:14px">' + order.map((c, i) => `
    <div class="row">
      <div class="ic" style="--c:var(--${META[c].c})">${c}</div>
      <div class="tx"><b>${i + 1}. ${esc(byCode[c].name)}</b><i>${allLO(byCode[c])} objectives</i></div>
      <button class="mv" data-up="${i}"${i === 0 ? ' disabled' : ''} aria-label="Move up">&#9650;</button>
      <button class="mv" data-dn="${i}"${i === order.length - 1 ? ' disabled' : ''} aria-label="Move down">&#9660;</button>
    </div>`).join('') + '</div>');
  const swap = (a, b) => {
    const o = planOrder();
    const t = o[a]; o[a] = o[b]; o[b] = t;
    S.planId = 'custom'; S.customOrder = o; save(); render();
  };
  bind('[data-up]', e => swap(+e.currentTarget.dataset.up, +e.currentTarget.dataset.up - 1));
  bind('[data-dn]', e => swap(+e.currentTarget.dataset.dn, +e.currentTarget.dataset.dn + 1));
  html(`<button class="btn grey" style="margin-top:14px" id="resetOrder">Reset to the recommended order</button>`);
  $('#resetOrder').onclick = () => { S.customOrder = planById('blocks').order.slice(); save(); render(); };
};

/* ============================ REFERENCE ============================ */

function ruleList(list) {
  return list.map(r => `<div class="card">
    <div class="ch">${r.h}</div>
    ${r.cite ? `<div class="cite" style="margin:0 0 8px">${esc(r.cite)}</div>` : ''}
    <div class="p">${r.b}</div>
    ${r.q ? `<div class="quote">${r.q}</div>` : ''}</div>`).join('');
}

VIEWS.rules = function () {
  navbar('Rules', '');
  html(`<div class="hd" style="padding-top:14px"><h1 class="vt">The rules that bind you</h1>
    <div class="sub">Quoted from the CAA’s consolidated Part-FCL rulebook, page footers dated July 2026,
    and Standards Document 11. Nothing here is from memory or a study site.</div></div>`);
  html('<h2 class="sec">In force</h2>' + ruleList(RULES));
  html('<h2 class="sec">Decided, not yet in force</h2>' + ruleList(PENDING));
  html('<h2 class="sec">Not published by the CAA</h2>' + ruleList(UNKNOWNS));
};

VIEWS.books = function () {
  navbar('Books', '');
  html(`<div class="hd" style="padding-top:14px"><h1 class="vt">Books</h1>
    <div class="sub">Volumes and editions confirmed on Pooleys’ own product pages, September 2026.
    The PPL(A) set is volumes 1–4, 6 and 7; volume 5 is not a PPL theory subject.</div></div>`);
  html('<div class="grp">' + SUBJECTS.map(s => {
    const [v, t, ed] = BOOKS[s.code];
    return `<div class="row"><div class="ic" style="--c:var(--${META[s.code].c})">${s.code}</div>
      <div class="tx"><b>${esc(s.name)}</b><i>${t}<br>${ed}</i></div>
      <span class="bdg b">${v}</span></div>`;
  }).join('') + '</div>');
  html(`<div class="note b" style="margin-top:16px"><b>Worth having</b>
    Pooleys publish a free <i>PPL e-Exam Learning Objectives Guide</i> that cross-references each CAA
    learning objective to the chapter covering it, linked from the Air Pilot’s Manual product pages.</div>`);
};

let SYNCLIST = [];     // what the server is holding, between listing it and picking one

/** Pick which stored profile to pull. Pulling only loads it into the review screen. */
VIEWS.restore = function () {
  navbar('Restore', '');
  html(`<div class="hd" style="padding-top:12px"><h1 class="vt">On the server</h1>
    <div class="sub">Choosing one shows you what it contains before anything on this
    device is touched.</div></div>`);

  html('<div class="grp">' + SYNCLIST.map(e => {
    const d = new Date(e.updated);
    return `<button class="row" data-pull="${esc(e.name)}">
      <div class="ic" style="--c:var(--blue)">&#8681;</div>
      <div class="tx"><b>${esc(e.name)}</b><i>${esc(fmt(d))} at ${pad(d.getHours(), 2)}:${pad(d.getMinutes(), 2)}
        &middot; ${e.versions} version${e.versions === 1 ? '' : 's'} kept
        &middot; ${e.bytes < 1024 ? e.bytes + ' bytes' : Math.round(e.bytes / 1024) + ' KB'}</i></div>
      <div class="chev">&#8250;</div></button>`;
  }).join('') + '</div>');

  bind('[data-pull]', e => {
    const name = e.currentTarget.dataset.pull;
    syncFetch('/p/' + encodeURIComponent(name)).then(r => {
      if (!r.ok) throw new Error('the server replied ' + r.status);
      return r.json();
    }).then(j => {
      const d = j && j.data ? j.data : j;
      if (!looksLikeProgress(d)) throw new Error('that does not look like progress');
      IMPORTING = { kind: 'profile', name: j.name || name, data: d,
                    exported: j.exported, settings: j.settings };
      go('importfile');
    }).catch(err => alertish('Could not restore — ' + err.message + '.'));
  });

  html(`<div class="foot">Restoring adds a profile or replaces one you choose. It never
    merges, so the newer of the two is the one to keep.</div>`);
};

/* ==================== backup to a machine you own ====================
   Progress lives in one browser on one device, and a lost phone takes 450 cards
   of scheduling with it. This copies it to a server you run.

   Pushing is automatic and silent; restoring is never. A restore goes through
   the same review screen as importing a file, so nothing is overwritten until
   you have seen what you would be overwriting it with. */

const syncCfg = () => (P.sync = Object.assign({ url: '', token: '', last: 0, auto: true }, P.sync));
const syncOn = () => { const c = syncCfg(); return !!(c.url && c.token); };
const syncBase = () => syncCfg().url.replace(/\/+$/, '');

/**
 * The one failure worth explaining up front: this page is served over HTTPS, and
 * no browser will let an HTTPS page talk to a plain http:// host. Pointing it at
 * a LAN address does not warn you, it just never connects.
 */
function syncUrlProblem(url) {
  if (!url) return '';
  let u;
  try { u = new URL(url); } catch (e) { return 'That is not a complete address — include https:// at the front.'; }
  if (!/^https?:$/.test(u.protocol)) return 'The address has to start with http:// or https://.';
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname);
  if (location.protocol === 'https:' && u.protocol === 'http:' && !local) {
    return 'This page is served over HTTPS, and a browser will not let it reach a plain '
      + 'http:// address — it will fail silently. Put the server behind Tailscale '
      + '(<code>tailscale serve</code>) or a Cloudflare tunnel to get an https:// address. '
      + 'Neither opens a port on your router.';
  }
  return '';
}

function syncFetch(path, opt) {
  opt = opt || {};
  const headers = Object.assign({ Authorization: 'Bearer ' + syncCfg().token }, opt.headers || {});
  return fetch(syncBase() + path, Object.assign({}, opt, { headers: headers, cache: 'no-store' }));
}

/** The same shape Export writes, so a restore and an imported file are one path. */
function syncDoc(id) {
  const pr = P.list.find(x => x.id === id) || { name: 'Profile' };
  return { app: 'ppl-theory', kind: 'profile', name: pr.name,
           exported: new Date().toISOString(),
           settings: { theme: P.theme, cwKey: P.cwKey || '' },
           data: id === P.active ? S : readJSON(dataKey(id), blank()) };
}

/** Push the active profile. Silent unless asked: a backup must never interrupt revision. */
function syncPush(loud) {
  if (!syncOn()) return Promise.resolve(false);
  const pr = P.list.find(x => x.id === P.active);
  if (!pr) return Promise.resolve(false);
  flush();
  return syncFetch('/p/' + encodeURIComponent(pr.name), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(syncDoc(P.active))
  }).then(r => {
    if (!r.ok) throw new Error('the server replied ' + r.status);
    syncCfg().last = Date.now();
    saveProfiles();
    if (loud) alertish('Backed up ' + pr.name + '.');
    return true;
  }).catch(e => {
    if (loud) alertish('Backup failed — ' + e.message + '.');
    return false;
  });
}

let syncTimer = null;
/** Called on every save; coalesces a burst of answers into one push. */
function syncSoon() {
  if (!syncOn() || !syncCfg().auto) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => syncPush(false), 15000);
}
// and once more on the way out, since a phone can be locked mid-countdown
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && syncOn() && syncCfg().auto) {
    clearTimeout(syncTimer);
    syncPush(false);
  }
});

VIEWS.sources = function () {
  navbar('Sources', '');
  html(`<div class="hd" style="padding-top:14px"><h1 class="vt">Sources</h1>
    <div class="sub">Every regulatory statement in this app was read from these primary documents on
    10 September 2026 — not from memory and not from study sites.</div></div>`);
  html('<div class="grp">' + SOURCES.map(s => `<a class="row" href="${s.u}" target="_blank" rel="noopener">
    <div class="tx"><b>${s.t}</b><i>${s.m}</i></div><div class="chev">&#8599;</div></a>`).join('') + '</div>');

  const tot = SUBJECTS.reduce((a, s) => a + allLO(s), 0);
  const tick = SUBJECTS.reduce((a, s) => a + s.groups.reduce((b, g) => b + g.items.filter(i => i.a).length, 0), 0);
  html(`<h2 class="sec">How the syllabus data was made</h2>
    <div class="card"><div class="p">
      The nine CAP2090 PDFs were downloaded from caa.co.uk and parsed as tables; each row’s
      PPL-Aeroplane tick was read straight from the table cell. That gives <b>${tot}</b> learning
      objectives, of which <b>${tick}</b> are ticked for PPL(A). The counts were cross-checked against
      an independent pass that classified tick marks by x-coordinate; both agreed exactly. No
      objective text was paraphrased.</div></div>`);

  html(`<h2 class="sec">Appearance</h2><div class="seg" id="thsel">
    <button data-th="" aria-selected="${!P.theme}">System</button>
    <button data-th="light" aria-selected="${P.theme === 'light'}">Light</button>
    <button data-th="dark" aria-selected="${P.theme === 'dark'}">Dark</button></div>`);
  bind('#thsel button', e => {
    P.theme = e.currentTarget.dataset.th;
    if (P.theme) document.documentElement.dataset.t = P.theme;
    else document.documentElement.removeAttribute('data-t');
    saveProfiles(); render();
  });

  html(`<h2 class="sec">Profiles</h2><div class="grp">
    <button class="row" id="goProf">
      <div class="ic" style="--c:var(--blue)">${esc(initials(activeName()))}</div>
      <div class="tx"><b>${esc(activeName())}</b><i>${P.list.length} profile${P.list.length === 1 ? '' : 's'} on this device</i></div>
      <div class="chev">&#8250;</div></button></div>`);
  $('#goProf').onclick = () => go('profiles');

  html(`<h2 class="sec">Live weather</h2>
    <div class="card">
      <label class="f" for="cwKey">CheckWX API key (optional)</label>
      <input type="text" id="cwKey" autocomplete="off" spellcheck="false" placeholder="Paste your own key"
        value="${esc(P.cwKey || '')}" class="ti" style="font-size:14px;font-family:ui-monospace,Menlo,monospace">
      <div class="tiny" style="margin-top:9px">A shared key ships with the app, so real METARs work
        out of the box. It is a free tier with a daily cap across everyone using it — if it runs out,
        put your own key here and it will be used instead.
        <a href="https://www.checkwxapi.com" target="_blank" rel="noopener">Free keys at checkwxapi.com</a>.</div>
      <div class="tiny" style="margin-top:8px">Where your field issues no METAR, the app falls back to
        the nearest station that does, and says which one. Failing that, a forecast model.</div>
      <div class="brow" style="margin-top:12px">
        <button class="btn sec sm" id="cwSave">Save key</button>
        <button class="btn grey sm" id="cwClear">Remove</button></div>
    </div>`);
  const clearWxCache = () => {
    Object.keys(localStorage).filter(x => x.indexOf('ppl-wx:') === 0)
      .forEach(x => { try { localStorage.removeItem(x); } catch (e) {} });
    WX = { state: 'idle' };
  };
  $('#cwSave').onclick = () => {
    P.cwKey = $('#cwKey').value.trim(); saveProfiles(); clearWxCache();
    alertish(P.cwKey ? 'Key saved on this device. Real METARs will be used where published.' : 'Key removed.');
  };
  $('#cwClear').onclick = () => {
    P.cwKey = ''; saveProfiles(); $('#cwKey').value = ''; clearWxCache();
    alertish('Key removed. Falling back to the forecast model.');
  };

  html(`<h2 class="sec">Where your progress lives</h2>
    <div class="note o"><b>Not on GitHub</b>
      GitHub Pages only serves the app — it never receives anything back. Progress is saved in
      <b>this browser on this device</b>, separately for each profile. So a phone and a laptop
      keep two independent sets of progress even for the same person. Use Export and Import below
      to move a profile between devices.</div>
    <div class="brow" style="margin-top:12px">
      <button class="btn sec" id="exp">Export ${esc(activeName())}</button>
      <button class="btn sec" id="imp">Import a file</button></div>
    ${P.list.length > 1 ? `<button class="btn sec sm" style="margin-top:10px" id="expAll">Back up all ${P.list.length} profiles</button>` : ''}`);

  $('#exp').onclick = exportProfile;

  if ($('#expAll')) $('#expAll').onclick = () => {
    flush();
    download({
      app: 'ppl-theory', kind: 'backup', exported: new Date().toISOString(), theme: P.theme,
      profiles: P.list.map(pr => ({ name: pr.name, data: readJSON(dataKey(pr.id), blank()) }))
    }, 'ppl-backup-' + new Date().toISOString().slice(0, 10) + '.json');
  };

  $('#imp').onclick = pickImportFile;

  // ---- backup to your own server
  {
    const c = syncCfg();
    const when = c.last ? new Date(c.last) : null;
    const warn = syncUrlProblem(c.url);
    html(`<h2 class="sec">Back up to your own server</h2>
      <div class="note"><b>Optional, and nothing leaves the device without it</b>
        Point this at a small service on a machine you own and the active profile is copied there
        whenever it changes. Run <code>tools/sync-server.py</code> from this repository; it keeps
        the last 40 versions of each profile, so a bad push does not destroy yesterday.</div>
      ${warn ? `<div class="note o" style="margin-top:10px"><b>This address will not work</b>${warn}</div>` : ''}
      <div class="card" style="margin-top:12px">
        <div class="fld"><label class="f" for="syncUrl">Server address</label>
          <input type="url" id="syncUrl" class="ti" placeholder="https://ppl.example.ts.net"
            value="${esc(c.url)}" autocomplete="off" spellcheck="false"></div>
        <div class="fld" style="margin-top:10px"><label class="f" for="syncTok">Shared token</label>
          <input type="password" id="syncTok" class="ti" placeholder="from PPL_SYNC_TOKEN"
            value="${esc(c.token)}" autocomplete="off"></div>
        <label class="row" style="padding-left:0;padding-right:0;margin-top:4px">
          <div class="tx"><b>Back up automatically</b><i>A few seconds after you stop working</i></div>
          <input type="checkbox" id="syncAuto" ${c.auto ? 'checked' : ''}></label>
        <div class="brow" style="margin-top:12px">
          <button class="btn sec sm" id="syncSave">Save</button>
          <button class="btn sec sm" id="syncNow"${syncOn() ? '' : ' disabled'}>Back up now</button>
        </div>
        <button class="btn grey sm" style="margin-top:10px" id="syncGet"${syncOn() ? '' : ' disabled'}>
          Restore from the server</button>
        <div class="tiny" style="margin-top:10px">${c.last
          ? 'Last backed up ' + esc(fmt(when)) + ' at '
            + pad(when.getHours(), 2) + ':' + pad(when.getMinutes(), 2) + '.'
          : 'Not backed up yet.'}</div>
      </div>`);

    $('#syncSave').onclick = () => {
      const u = $('#syncUrl').value.trim(), t = $('#syncTok').value.trim();
      const problem = syncUrlProblem(u);
      Object.assign(syncCfg(), { url: u, token: t, auto: $('#syncAuto').checked });
      saveProfiles();
      render();
      alertish(problem ? 'Saved, but that address will not work — see the warning.'
                       : u && t ? 'Saved.' : 'Saved. Fill in both boxes to switch it on.');
    };
    $('#syncAuto').onchange = () => { syncCfg().auto = $('#syncAuto').checked; saveProfiles(); };
    if ($('#syncNow')) $('#syncNow').onclick = () => syncPush(true);

    if ($('#syncGet')) $('#syncGet').onclick = () => {
      syncFetch('/p').then(r => {
        if (!r.ok) throw new Error('the server replied ' + r.status);
        return r.json();
      }).then(j => {
        const list = (j && j.profiles) || [];
        if (!list.length) { alertish('Nothing stored on the server yet.'); return; }
        SYNCLIST = list;
        go('restore');
      }).catch(e => alertish('Could not reach the server — ' + e.message + '.'));
    };
  }

  // last, and on its own: the only control here that destroys anything
  html(`<button class="btn dgr sm" style="margin-top:22px" id="wipe">Erase this profile’s progress</button>`);
  $('#wipe').onclick = () => askConfirm({
    title: 'Erase ' + activeName() + '\u2019s progress?',
    body: 'Articles, objectives, exam record, quiz history and flashcards are all cleared. '
      + 'Your name, training stage, home airfield and exam order are kept.',
    yes: 'Erase progress', danger: true
  }, () => {
    // keep who they are and how they fly — only the study record goes
    const keep = { stage: S.stage, field: S.field, wx: S.wx, planId: S.planId,
                   customOrder: S.customOrder, cardSubs: S.cardSubs };
    S = Object.assign(blank(), keep);
    flush(); tab('home');
    alertish('Progress erased. Your airfield and settings are still here.');
  });

  html(`<div class="foot">Personal revision aid — not a CAA publication and not instruction.<br>
    Articles, quiz questions and flashcards were written for this app; the learning objectives are
    verbatim CAA. Confirm anything that matters with your ATO/DTO, Ground Examiner or the CAA.</div>`);
};

/* ============================ IMPORT / EXPORT ============================ */

const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'profile';

function download(obj, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' }));
  a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/** Rough summary of a progress blob, for the import preview. */
function summarise(d) {
  return {
    pass: Object.values(d.subj || {}).filter(v => v && v.st === 'passed').length,
    read: Object.keys(d.read || {}).length,
    lo: Object.keys(d.lo || {}).length,
    srs: Object.keys(d.srs || {}).length
  };
}
const looksLikeProgress = d => !!(d && typeof d === 'object' && (d.lo || d.subj || d.srs || d.read));

let IMPORTING = null;

function pickImportFile() {
  const f = document.createElement('input');
  f.type = 'file'; f.accept = 'application/json,.json';
  f.onchange = () => {
    if (!f.files || !f.files[0]) return;
    const r = new FileReader();
    r.onload = () => {
      let j = null;
      try { j = JSON.parse(r.result); } catch (e) { j = null; }
      if (j === null) {
        IMPORTING = { kind: 'error', msg: 'That file is not valid JSON. Make sure you picked a file exported by this app and that it downloaded completely.' };
      } else if (Array.isArray(j.profiles) && j.profiles.length) {
        IMPORTING = { kind: 'backup', payload: j };
      } else {
        const d = j.data ? j.data : j;
        IMPORTING = looksLikeProgress(d)
          ? { kind: 'profile', name: j.name || 'Imported', data: d, exported: j.exported, settings: j.settings }
          : { kind: 'error', msg: 'That file is valid JSON but does not contain PPL Theory progress. Export a profile from this app to see the expected format.' };
      }
      go('importfile');
    };
    r.readAsText(f.files[0]);
  };
  f.click();
}

/* ============================ FIRST RUN ============================ */

const STAGES = [
  ['none',  'Not started yet',        'Booking the first lesson',                    'tx3'],
  ['trial', 'Had a trial lesson',     'One or two flights in the logbook',           'teal'],
  ['early', 'Flying regularly',       'Circuits and general handling, pre-solo',     'blue'],
  ['solo',  'Gone solo',              'First solo done',                             'indigo'],
  ['nav',   'Navigation phase',       'Cross-country and the qualifying flight',     'purple'],
  ['test',  'Preparing for the test', 'Close to the skill test',                     'green']
];
const stageLabel = k => (STAGES.find(x => x[0] === k) || ['', 'Not set'])[1];
const stageIdx = k => STAGES.findIndex(x => x[0] === k);

/**
 * Training is a ladder, so the picker is drawn as one: choosing a rung fills in
 * everything below it. Six flat radio rows read as "pick one of six unrelated
 * things", which is exactly the wrong mental model.
 */
function stageLadder(sel, attr) {
  const at = stageIdx(sel);
  return '<div class="lad">' + STAGES.map(([k, t, d, c], i) => {
    const done = at >= 0 && i <= at, here = k === sel;
    return `<button ${attr}="${k}" style="--sc:var(--${c})"
      class="${done ? 'done ' : ''}${here ? 'here' : ''}" aria-pressed="${here}">
      <span class="rail"><span class="dot"></span></span>
      <span class="ladtx"><b>${t}${here ? '<span class="ladnow">You are here</span>' : ''}</b>
        <i>${d}</i></span></button>`;
  }).join('') + '</div>';
}
/** The plan that suits where someone is in their flying. */
const suggestPlan = stage => (stage === 'solo' || stage === 'nav' || stage === 'test') ? 'training' : 'blocks';

let SETUP = null;

function startSetup(mode) {
  SETUP = { step: 1, mode: mode || 'first', name: '', stage: '', field: '', wx: '' };
  go('welcome');
}

VIEWS.welcome = function () {
  if (!SETUP) SETUP = { step: 1, mode: 'first', name: '', stage: '', field: '', wx: '',
                        med: '', medIssue: '', dob: '', medClass: '2' };
  const step = SETUP.step, adding = SETUP.mode === 'add';
  if (adding) { navbar(step === 1 ? 'Add someone' : 'New profile', ''); }

  if (step === 1) {
    if (!adding) {
    const totLO = SUBJECTS.reduce((a, x) => a + allLO(x), 0);
    const totArt = SUBJECTS.reduce((a, x) => a + arts(x.code).length, 0);
    const totQ = SUBJECTS.reduce((a, x) => a + SC[x.code].quiz.length, 0);
    const totC = SUBJECTS.reduce((a, x) => a + SC[x.code].cards.length, 0);
    html(`<div class="hd" style="padding-top:30px">
      <h1 style="font-size:38px;line-height:1.05">UK PPL(A)<br>Theory</h1>
      <div class="sub" style="font-size:16px;margin-top:10px">Articles, mock exams and
        spaced-repetition flashcards for the nine CAA theoretical knowledge exams.</div></div>`);
    html(`<div class="grp" style="margin-top:20px">
      <div class="row"><div class="ic" style="--c:var(--blue)">${totArt}</div>
        <div class="tx"><b>Articles</b><i>With diagrams and the exam traps flagged</i></div></div>
      <div class="row"><div class="ic" style="--c:var(--indigo)">${totQ}</div>
        <div class="tx"><b>Questions</b><i>Marked against the real 75% pass mark</i></div></div>
      <div class="row"><div class="ic" style="--c:var(--green)">${totC}</div>
        <div class="tx"><b>Flashcards</b><i>Reviewed just before you would forget</i></div></div>
      <div class="row"><div class="ic" style="--c:var(--orange)">${totLO}</div>
        <div class="tx"><b>Learning objectives</b><i>Verbatim from the CAA CAP2090 documents</i></div></div>
    </div>`);
    } else {
      html(`<div class="hd" style="padding-top:18px"><h1 class="vt">Add someone</h1>
        <div class="sub">They get their own articles, objectives, exam record, quiz history and
        flashcards — completely separate from ${esc(activeName())}'s.</div></div>`);
    }
    html(`<h2 class="sec">${adding ? 'Their name' : 'First, who are you?'}</h2>
      <div class="card">
        <label class="f" for="wName">Your name</label>
        <input type="text" id="wName" maxlength="24" autocomplete="given-name" autocapitalize="words"
          placeholder="e.g. Bailey" value="${esc(SETUP.name)}" class="ti">
        <div id="wErr" class="tiny" style="color:var(--red);margin-top:8px;display:none"></div>
        ${adding ? '<div class="tiny" style="margin-top:9px">Anything already on this device is untouched.</div>' : ''}
      </div>
      <button class="btn" style="margin-top:14px" id="wNext">Continue</button>
      <button class="btn sec" style="margin-top:10px" id="wImp">${adding ? 'Import them from a file' : 'I already have a progress file'}</button>
      ${adding ? '<button class="btn grey" style="margin-top:10px" id="wCancel">Cancel</button>' : ''}
      <div class="foot">Nothing is uploaded anywhere. Progress is saved in this browser on this device.</div>`);
    if ($('#wCancel')) $('#wCancel').onclick = () => { SETUP = null; back(); };
    const inp = $('#wName');
    setTimeout(() => { try { inp.focus(); } catch (e) {} }, 80);
    const go1 = () => {
      const n = inp.value.trim().slice(0, 24);
      if (!n) { $('#wErr').textContent = 'Put a name in so we know whose progress this is.'; $('#wErr').style.display = 'block'; return; }
      SETUP.name = n; SETUP.step = 2; render();
    };
    $('#wNext').onclick = go1;
    $('#wImp').onclick = pickImportFile;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go1(); } });
    return;
  }

  if (step === 2) {
    setupHead(2, adding ? 'Where are they up to?' : 'Where are you up to?',
      'Tap the furthest point you have reached. This only sets a sensible starting exam '
      + 'order — it can be changed any time.');
    html(stageLadder(SETUP.stage, 'data-stage'));
    bind('[data-stage]', e => { SETUP.stage = e.currentTarget.dataset.stage; render(); });
    if (SETUP.stage) {
      const pid = suggestPlan(SETUP.stage);
      html(`<div class="note b" style="margin-top:14px"><b>Suggested order: ${esc(planById(pid).name)}</b>
        ${esc(planById(pid).desc)}</div>`);
    }
    html(`<button class="btn" style="margin-top:14px" id="s2next">${SETUP.stage ? 'Continue' : 'Skip this'}</button>
      <button class="btn grey" style="margin-top:10px" id="s2back">Back</button>`);
    $('#s2next').onclick = () => { SETUP.step = 3; render(); };
    $('#s2back').onclick = () => { SETUP.step = 1; render(); };
    return;
  }

  // a stage change can make the medical step inapplicable — never strand the user on it
  if (step === 4 && !medStep()) SETUP.step = 3;
  if (SETUP.step === 4) return setupMedical(adding);

  // step 3 — home airfield
  setupHead(3, adding ? 'Where do they fly from?' : 'Where do you fly from?',
    'Optional. It personalises the app and puts conditions at your field on the home screen.');
  html(`<div class="card">
    <label class="f" for="wIcao">Home airfield</label>
    <input type="text" id="wIcao" maxlength="28" autocapitalize="characters" autocomplete="off"
      spellcheck="false" placeholder="e.g. EGLM or London Heathrow" value="${esc(SETUP.field)}" class="ti"
      style="text-transform:uppercase;letter-spacing:.04em">
    <div id="wFound" class="acfound" style="display:none"></div>
    <div id="wList" class="aclist" style="display:none"></div>
    <div id="wIcaoErr" class="tiny" style="color:var(--red);margin-top:8px;display:none"></div>
  </div>
  <div class="note b" style="margin-top:12px"><b>Conditions come with it</b>
    Home will show the METAR for your field, or the nearest station that issues one — most small
    GA strips do not. No setup needed.</div>
  <button class="btn" style="margin-top:14px" id="s3done">${medStep() ? 'Continue' : 'Start studying'}</button>
  <button class="btn grey" style="margin-top:10px" id="s3back">Back</button>`);

  const ic = $('#wIcao');
  wireAirfield('#wIcao', '#wList', '#wFound', null);
  $('#s3back').onclick = () => { SETUP.step = 2; render(); };
  $('#s3done').onclick = () => {
    if (P.list.some(x => x.name.toLowerCase() === SETUP.name.toLowerCase())) {
      alertish('There is already a profile called ' + SETUP.name + '. It will be numbered.');
    }
    const v = ic.value.trim().toUpperCase();
    if (v && !afByCode(v)) {
      $('#wIcaoErr').textContent = 'Pick an airfield from the list, or clear the box to skip.';
      $('#wIcaoErr').style.display = 'block'; return;
    }
    SETUP.field = v;
    if (medStep()) { SETUP.step = 4; render(); } else finishSetup(adding);
  };
};

/** Turn the answers into a profile and open the app. */
function finishSetup(adding) {
  const data = blank();
  data.stage = SETUP.stage; data.field = SETUP.field; data.wx = '';
  data.planId = suggestPlan(SETUP.stage);
  if (SETUP.med === 'yes') {
    const r = medExpiry(SETUP.medIssue, SETUP.dob);
    data.medClass = SETUP.medClass;
    if (r) data.medical = iso(r.exp);
    if (SETUP.dob) data.dob = SETUP.dob;
  }
  if (LEGACY && !adding) Object.assign(data, migrate(LEGACY),
    { stage: data.stage, field: data.field, planId: data.planId,
      medical: data.medical, medClass: data.medClass, dob: data.dob });
  const nm = SETUP.name; SETUP = null;
  addProfile(nm, data);
}

/** Step 4 — the medical, which gates first solo. */
function setupMedical(adding) {
  const held = medHeld(), who = adding ? 'they' : 'you', Who = adding ? 'They' : 'You';
  if (held && !SETUP.med) SETUP.med = 'yes';

  setupHead(4,
    held ? (adding ? 'Their medical' : 'Your medical')
         : (adding ? 'Do they have a medical?' : 'Do you have a medical?'),
    held ? Who + ' will already hold one — nobody flies solo without it. Add the dates and the '
           + 'app will keep an eye on the expiry.'
         : 'Not needed yet, but it has to be in hand before ' + who + ' can fly solo.');

  const opts = held
    ? [['yes', 'Yes \u2014 add the dates', 'The expiry is worked out for you'],
       ['skip', 'Add it later', 'Set it in settings whenever']]
    : [['yes', 'Yes, I have one', 'Enter the dates and the expiry is worked out'],
       ['no', 'Not yet', 'We will show you what is involved'],
       ['skip', 'Skip for now', 'Add it later in settings']];
  html('<div class="grp">' + opts.map(([k, t, d]) => `
    <button class="row" data-med="${k}">
      <div class="ic" style="--c:var(--${SETUP.med === k ? 'blue' : 'tx3'})">${SETUP.med === k ? '&#10003;' : '&#8226;'}</div>
      <div class="tx"><b>${t}</b><i>${d}</i></div></button>`).join('') + '</div>');
  bind('[data-med]', e => { SETUP.med = e.currentTarget.dataset.med; render(); });

  if (SETUP.med === 'yes') {
    html(`<div class="card" style="margin-top:14px">
      <div class="fld"><label class="f" for="mCls">Certificate</label>
        <select id="mCls">
          <option value="2"${SETUP.medClass === '2' ? ' selected' : ''}>Class 2</option>
          <option value="lapl"${SETUP.medClass === 'lapl' ? ' selected' : ''}>LAPL medical</option>
          <option value="1"${SETUP.medClass === '1' ? ' selected' : ''}>Class 1</option>
        </select></div>
      <div class="fld"><label class="f" for="mIss">Date of the medical</label>
        <input type="date" id="mIss" value="${esc(SETUP.medIssue)}"></div>
      <div class="fld"><label class="f" for="mDob">Your date of birth</label>
        <input type="date" id="mDob" value="${esc(SETUP.dob)}">
        <div class="tiny" style="margin-top:5px">Only used to work out the expiry — validity depends
          on your age when it was issued.</div></div>
      <div id="mOut" class="note b" style="margin-top:12px;display:none"></div>
    </div>`);
    const recalc = () => {
      SETUP.medClass = $('#mCls').value; SETUP.medIssue = $('#mIss').value; SETUP.dob = $('#mDob').value;
      const r = medExpiry(SETUP.medIssue, SETUP.dob);
      const box = $('#mOut');
      if (!r) { box.style.display = 'none'; return; }
      box.style.display = 'block';
      box.innerHTML = `<b>Valid until ${fmt(r.exp)}</b>Issued at ${r.age}, so ${r.months} months`
        + (r.capped ? ' — capped, because a certificate issued before '
            + (r.age < 40 ? '40 stops at 42' : '50 stops at 51') + ' (MED.A.045).' : '.')
        + ' Check it against the certificate.';
    };
    ['mCls', 'mIss', 'mDob'].forEach(id => $('#' + id).addEventListener('input', recalc));
    $('#mCls').addEventListener('change', recalc);
    recalc();
  }

  if (SETUP.med === 'no') {
    html(`<div class="note o" style="margin-top:14px"><b>You need one before your first solo</b>
      Part-FCL is explicit that the appropriate medical certificate must be obtained before solo
      flying is permitted. Most PPL students get a <b>Class 2</b>. Leave it late and it becomes the
      thing holding up your training.</div>
      <h2 class="sec">What is involved</h2><div class="grp">
        <div class="row"><div class="ic" style="--c:var(--blue)">1</div>
          <div class="tx"><b>CAA Customer Portal account</b><i>The same login you will need for the
            e-Exams, so set it up once</i></div></div>
        <div class="row"><div class="ic" style="--c:var(--indigo)">2</div>
          <div class="tx"><b>Apply in Cellma</b><i>The CAA medical records system, reached through
            the portal. Complete the application <b>before</b> your appointment — it replaced the
            old paper forms and also lets you track progress</i></div></div>
        <div class="row"><div class="ic" style="--c:var(--green)">3</div>
          <div class="tx"><b>See an AME</b><i>Book an Aeromedical Examiner directly. A Class 2 can be
            done with any UK AME. They charge for the examination on top of the CAA fee</i></div></div>
      </div>
      <a class="btn sec" style="margin-top:12px;display:block;text-decoration:none"
        href="https://www.caa.co.uk/general-aviation/pilot-licences/applications/medical/apply-for-a-class-2-medical-certificate/"
        target="_blank" rel="noopener">How to apply for a Class 2 &#8599;</a>`);
  }

  html(`<button class="btn" style="margin-top:14px" id="s4done">Start studying</button>
    <button class="btn grey" style="margin-top:10px" id="s4back">Back</button>`);
  $('#s4back').onclick = () => { SETUP.step = 3; render(); };
  $('#s4done').onclick = () => finishSetup(adding);
}

/**
 * The medical only matters once someone is actually flying: before that it is a
 * question with no useful answer. From "flying regularly" on it is worth asking,
 * and from first solo on they must already hold one — so that becomes a
 * confirmation rather than a question.
 */
const medStep = () => !SETUP.stage || stageIdx(SETUP.stage) >= stageIdx('early');
const medHeld = () => stageIdx(SETUP.stage) >= stageIdx('solo');
const setupSteps = () => medStep() ? 4 : 3;

function setupHead(n, title, sub) {
  const tot = setupSteps();
  html(`<div class="hd" style="padding-top:26px">
    <div style="display:flex;gap:6px;margin-bottom:14px">
      ${Array.from({ length: tot }, (_, i) => `<div style="flex:1;height:4px;border-radius:99px;background:var(--${i < n ? 'blue' : 'fill'})"></div>`).join('')}
    </div>
    <div class="sub" style="margin-bottom:4px">Step ${n} of ${tot}</div>
    <h1 class="vt">${esc(title)}</h1>
    <div class="sub" style="margin-top:8px">${esc(sub)}</div></div>`);
}

/** prompt() is blocked in some embedded browsers, so names are entered in-app. */
VIEWS.nameentry = function (p) {
  const renaming = p.mode === 'rename';
  const pr = renaming ? P.list.find(x => x.id === p.id) : null;
  if (renaming && !pr) { back(); return; }
  navbar(renaming ? 'Rename' : 'Add someone', '');
  html(`<div class="hd" style="padding-top:14px">
    <h1 class="vt">${renaming ? 'Rename profile' : 'Who else is studying?'}</h1>
    <div class="sub">${renaming ? 'Only the name changes — progress is untouched.'
      : 'They get their own articles, objectives, exam record, quiz history and flashcards.'}</div></div>`);
  html(`<div class="card">
    <label class="f" for="nmIn">Name</label>
    <input type="text" id="nmIn" maxlength="24" autocomplete="off" autocapitalize="words"
      placeholder="e.g. Phoebe" value="${renaming ? esc(pr.name) : ''}"
      style="width:100%;background:var(--fill);color:var(--tx);border:0;border-radius:10px;
        padding:12px;font:inherit;font-size:17px">
    <div id="nmErr" class="tiny" style="color:var(--red);margin-top:8px;display:none"></div>
  </div>
  <button class="btn" style="margin-top:14px" id="nmSave">${renaming ? 'Save' : 'Create profile'}</button>
  <button class="btn grey" style="margin-top:10px" id="nmCancel">Cancel</button>`);

  const inp = $('#nmIn'), err = $('#nmErr');
  setTimeout(() => { try { inp.focus(); } catch (e) {} }, 60);
  const fail = m => { err.textContent = m; err.style.display = 'block'; };
  const submit = () => {
    const n = inp.value.trim().slice(0, 24);
    if (!n) return fail('Give them a name.');
    const taken = P.list.some(x => x.name.toLowerCase() === n.toLowerCase() && (!pr || x.id !== pr.id));
    if (taken) return fail('There is already a profile called ' + n + '.');
    if (renaming) { pr.name = n; saveProfiles(); back(); }
    else { stack.pop(); addProfile(n); }
  };
  $('#nmSave').onclick = submit;
  $('#nmCancel').onclick = back;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
};

VIEWS.importfile = function () {
  navbar('Import', '');
  if (!IMPORTING) { back(); return; }
  if (IMPORTING.kind === 'error') {
    html(`<div class="empty"><div class="em">&#128533;</div><h3>That file could not be read</h3>
      <p>${esc(IMPORTING.msg)}</p></div>
      <button class="btn" id="tryAgain">Pick another file</button>
      <button class="btn grey" style="margin-top:10px" id="cancelImp">Cancel</button>`);
    $('#tryAgain').onclick = () => { IMPORTING = null; stack.pop(); pickImportFile(); };
    $('#cancelImp').onclick = () => { IMPORTING = null; back(); };
    return;
  }
  const when = IMPORTING.exported || (IMPORTING.payload && IMPORTING.payload.exported);
  const dateLine = when ? 'Exported ' + fmt(new Date(when)) : 'No export date in the file';

  if (IMPORTING.kind === 'backup') {
    const list = IMPORTING.payload.profiles;
    html(`<div class="hd" style="padding-top:14px"><h1 class="vt">Whole-device backup</h1>
      <div class="sub">${list.length} profiles · ${esc(dateLine)}</div></div>`);
    html('<div class="grp">' + list.map(pr => {
      const t = summarise(pr.data || {});
      return `<div class="row"><div class="ic" style="--c:var(--blue)">${esc(initials(pr.name || '?'))}</div>
        <div class="tx"><b>${esc(pr.name || 'Unnamed')}</b><i>${t.pass}/9 exams · ${t.read} article${t.read === 1 ? '' : 's'} · ${t.lo} objective${t.lo === 1 ? '' : 's'}</i></div></div>`;
    }).join('') + '</div>');
    html(`<div class="note r" style="margin-top:16px"><b>This replaces everything</b>
      Every profile currently on this device, and all of their progress, will be removed and
      replaced by the ${list.length} above.</div>
      <button class="btn dgr" style="margin-top:14px" id="doRestore">Replace all profiles</button>
      <button class="btn grey" style="margin-top:10px" id="cancelImp">Cancel</button>`);
    $('#doRestore').onclick = () => {
      askConfirm({ title: 'Replace every profile?',
        body: 'All ' + P.list.length + ' profile' + (P.list.length === 1 ? '' : 's') +
          ' on this device, and all their progress, will be deleted and replaced by the ' +
          list.length + ' in this file. This cannot be undone.',
        yes: 'Replace everything', danger: true }, () => {
      P.list.forEach(pr => { try { localStorage.removeItem(dataKey(pr.id)); } catch (e) {} });
      const fresh = [];
      list.forEach(pr => {
        const id = newId();
        fresh.push({ id: id, name: (pr.name || 'Imported').slice(0, 24) });
        writeJSON(dataKey(id), migrate(pr.data || {}));
      });
        P = { list: fresh, active: fresh[0].id, theme: IMPORTING.payload.theme || P.theme };
        saveProfiles(); loadState(); IMPORTING = null;
        if (P.theme) document.documentElement.dataset.t = P.theme; else document.documentElement.removeAttribute('data-t');
        tab('home');
        alertish('Restored ' + fresh.length + ' profile' + (fresh.length === 1 ? '' : 's') + '.');
      });
    };
    $('#cancelImp').onclick = () => { IMPORTING = null; back(); };
    return;
  }

  const t = summarise(IMPORTING.data);
  const clash = P.list.some(p => p.name.toLowerCase() === IMPORTING.name.toLowerCase());
  html(`<div class="hd" style="padding-top:14px"><h1 class="vt">${esc(IMPORTING.name)}</h1>
    <div class="sub">${esc(dateLine)}</div></div>`);
  html(`<div class="grp"><div class="row">
      <div class="ic" style="--c:var(--blue)">${esc(initials(IMPORTING.name))}</div>
      <div class="tx"><b>In this file</b><i>${t.pass}/9 exams passed · ${t.read} article${t.read === 1 ? '' : 's'} read ·
        ${t.lo} objective${t.lo === 1 ? '' : 's'} ticked · ${t.srs} card${t.srs === 1 ? '' : 's'} scheduled</i></div></div></div>`);

  const first = needsSetup();
  html(`<h2 class="sec">${first ? 'Ready to go' : 'Restore this'}</h2>
    <button class="btn ${first ? '' : 'dgr'}" id="asNew">${first ? 'Use this' : 'Replace what is on this device'}</button>
    <div class="note ${first ? 'b' : 'r'}" style="margin-top:10px">${first
      ? 'This becomes your record on this device — progress, exam record, flashcards, flight log and settings.'
      : 'Everything currently here is replaced: progress, exam record, flashcards, flight log and settings. Export first if you might want it back.'}</div>
    <button class="btn grey" style="margin-top:18px" id="cancelImp">Cancel</button>`);

  $('#asNew').onclick = () => {
    const imp = IMPORTING;
    const apply = () => {
      // settings travel with the file so a new device comes up configured
      if (imp.settings) {
        if (imp.settings.theme != null) P.theme = imp.settings.theme;
        if (imp.settings.cwKey) P.cwKey = imp.settings.cwKey;
      }
      if (needsSetup()) { IMPORTING = null; addProfile(imp.name, imp.data); }
      else {
        const pr = P.list.find(x => x.id === P.active);
        if (pr && imp.name) pr.name = imp.name;
        saveProfiles();
        S = migrate(imp.data); flush(); IMPORTING = null; tab('home');
      }
      if (P.theme) document.documentElement.dataset.t = P.theme;
      else document.documentElement.removeAttribute('data-t');
      alertish('Restored ' + imp.name + '.');
    };
    if (needsSetup()) apply();
    else askConfirm({ title: 'Replace everything on this device?',
      body: 'Your current progress, exam record, flashcards, flight log and settings are '
        + 'overwritten by ' + imp.name + '\u2019s. This cannot be undone.',
      yes: 'Replace', danger: true }, apply);
  };
  $('#cancelImp').onclick = () => { IMPORTING = null; back(); };
};

/* ============================ PROFILES ============================ */

VIEWS.profiles = function (p) {
  const which = (p && p.tab) || 'flying';
  navbar('You', '');
  const t = summarise(S);
  const st = logStats();
  const F = (S.flights || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  html(`<div class="hd" style="padding-top:12px;display:flex;align-items:center;gap:12px">
    <div style="flex:1;min-width:0">
      <h1 class="vt">${esc(activeName())}</h1>
      <div class="sub">${S.stage ? esc(stageLabel(S.stage)) : 'Stage not set'}${
        S.field ? ' · ' + esc(S.field) : ''}</div></div>
    <button id="pSet" class="rndbtn" aria-label="Settings">
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.1"/>
        <path d="M19.4 14.5a1.6 1.6 0 0 0 .33 1.78l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.6 1.6 0 0 0-1.78-.33 1.6 1.6 0 0 0-1 1.47V21a2 2 0 1 1-4 0v-.11a1.6 1.6 0 0 0-1.05-1.47 1.6 1.6 0 0 0-1.78.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.6 1.6 0 0 0 .33-1.78 1.6 1.6 0 0 0-1.47-1H3a2 2 0 1 1 0-4h.11a1.6 1.6 0 0 0 1.47-1.05 1.6 1.6 0 0 0-.33-1.78l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.6 1.6 0 0 0 1.78.33H9a1.6 1.6 0 0 0 1-1.47V3a2 2 0 1 1 4 0v.11a1.6 1.6 0 0 0 1 1.47 1.6 1.6 0 0 0 1.78-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.6 1.6 0 0 0-.33 1.78V9a1.6 1.6 0 0 0 1.47 1H21a2 2 0 1 1 0 4h-.11a1.6 1.6 0 0 0-1.47 1z"/></svg>
    </button>
  </div>`);
  $('#pSet').onclick = () => go('training');

  // A map of one home airfield says nothing, and the empty state below already
  // covers it — so the map appears once there is a route to draw.
  if (F.length) html(mapFrame(F, S.field, 300));

  html(`<div class="big2" style="margin-top:12px">
    <div class="s"><div class="v">${st.total.toFixed(1)}</div><div class="l">Hours</div></div>
    <div class="s"><div class="v">${t.pass}</div><div class="l">of 9 exams</div></div>
    <div class="s"><div class="v">${st.nFields}</div><div class="l">Airfields</div></div>
  </div>`);

  html(`<div class="seg" id="ptab" style="margin-top:14px">
    <button data-x="flying" aria-selected="${which === 'flying'}">Flying</button>
    <button data-x="study" aria-selected="${which === 'study'}">Study</button></div>`);
  bind('#ptab button', e => { stack[stack.length - 1].p = { tab: e.currentTarget.dataset.x }; render(); });

  if (which === 'flying') {
    html(`<div class="grp">
      <button class="row" id="pLog"><div class="ic" style="--c:var(--teal)">&#9992;</div>
        <div class="tx"><b>Flight log</b><i>${st.n ? st.n + ' flight' + (st.n === 1 ? '' : 's') + ' · ' + st.solo.toFixed(1) + ' solo · ' + st.ldg + ' landings' : 'Nothing logged yet'}</i></div>
        <div class="chev">&#8250;</div></button>
      ${st.nm ? `<div class="row"><div class="tx"><b>Distance flown</b>${st.longest && routeNM(st.longest) >= 1
        ? '<i>Longest: ' + esc(legs(st.longest).join(' → ')) + ', ' + Math.round(routeNM(st.longest)) + ' NM</i>' : ''}</div>
        <div class="val">${st.nm.toLocaleString('en-GB')} NM</div></div>` : ''}
    </div>`);
    $('#pLog').onclick = () => go('log');

    const regs = Object.entries(st.regs).sort((a, b) => b[1].h - a[1].h);
    if (regs.length) {
      const max = regs[0][1].h || 1;
      html('<h2 class="sec">Time in type</h2><div class="grp">' + regs.map(([reg, r]) => `
        <div class="row"><div class="ic" style="--c:var(--teal)">&#9992;</div>
          <div class="tx"><b>${esc(reg)}</b><i>${esc(r.type || 'Type not recorded')} · ${r.n} flight${r.n === 1 ? '' : 's'}</i>
            <div class="pbar" style="margin-top:7px"><i style="width:${Math.round(r.h / max * 100)}%;background:var(--teal)"></i></div></div>
          <span class="hrs">${r.h.toFixed(1)}<small>hours</small></span></div>`).join('') + '</div>');
    }

    const flds = Object.entries(st.fields).sort((a, b) => b[1] - a[1]);
    if (flds.length) {
      html('<h2 class="sec">Airfields visited</h2><div class="grp">' + flds.slice(0, 8).map(([c, k]) => {
        const a = afByCode(c);
        return `<div class="row"><div class="ic wide" style="--c:var(--${c === S.field ? 'orange' : 'blue'})">${esc(c)}</div>
          <div class="tx"><b>${esc(a ? a[1] : c)}</b><i>${esc(a && a[2] ? a[2] : '')}</i></div>
          <div class="val">${k}</div></div>`;
      }).join('') + '</div>');
    }

    if (S.medical) {
      const md = new Date(S.medical + 'T00:00:00'), dl = daysTo(md);
      const col = dl < 0 ? 'red' : dl < 60 ? 'orange' : 'green';
      html(`<h2 class="sec">Medical</h2><div class="grp">
        <button class="row" id="pMed"><div class="ic" style="--c:var(--${col})">&#10010;</div>
          <div class="tx"><b>${S.medClass === '1' ? 'Class 1' : S.medClass === 'lapl' ? 'LAPL medical' : 'Class 2'}</b>
            <i>${dl < 0 ? 'Expired ' + fmt(md) : 'Valid until ' + fmt(md)}</i></div>
          <span class="bdg ${col === 'green' ? 'g' : col === 'orange' ? 'o' : 'r'}">${dl < 0 ? 'expired' : dl + ' days'}</span>
          <div class="chev">&#8250;</div></button></div>`);
      $('#pMed').onclick = () => go('training');
    } else {
      html(`<div class="note o" style="margin-top:14px"><b>No medical recorded</b>
        You need one before you can fly solo. Add it in settings and it will be tracked here.</div>`);
    }
    if (!F.length) html(`<div class="empty" style="padding-top:24px"><div class="em">&#9992;</div>
      <h3>No flights yet</h3><p>Log one and the map, hours and PPL progress fill in.</p></div>`);

  } else {
    html('<div class="grp">' + [
      ['Exams passed', t.pass + ' of 9'],
      ['Articles read', t.read + ' of ' + SUBJECTS.reduce((a, x) => a + arts(x.code).length, 0)],
      ['Questions answered right', mastery().done + ' of ' + mastery().total],
      ['Objectives ticked off', t.lo + ' of ' + SUBJECTS.reduce((a, x) => a + allLO(x), 0)],
      ['Flashcards started', t.srs + ' of ' + SUBJECTS.reduce((a, x) => a + (SC[x.code].cards || []).length, 0)],
      ['Quiz attempts', String((S.hist || []).length)],
      ['Questions still wrong', String(Object.keys(S.wrong || {}).length)]
    ].map(([k, v]) => `<div class="row"><div class="tx"><b>${k}</b></div><div class="val">${v}</div></div>`).join('') + '</div>');

    const bests = SUBJECTS.filter(x => S.best[x.code] != null);
    if (bests.length) html('<h2 class="sec">Best mock scores</h2><div class="grp">' + bests.map(x => `
      <div class="row"><div class="ic" style="--c:var(--${META[x.code].c})">${x.code}</div>
        <div class="tx"><b>${esc(x.name)}</b></div>
        <span class="bdg ${S.best[x.code] >= PASS_MARK ? 'g' : 'o'}">${S.best[x.code]}%</span></div>`).join('') + '</div>');

    html(`<button class="btn sec" style="margin-top:14px" id="pExams">Open the Exams tab</button>`);
    $('#pExams').onclick = () => tab('plan');
  }

  html(`<div class="foot">Everything lives in this browser. Back it up from
    <button class="lnk" id="pSet2" style="background:none;border:0;color:var(--blue);
      font:inherit;text-decoration:underline;cursor:pointer">settings</button>.</div>`);
  $('#pSet2').onclick = () => go('training');
};

/** One file with the lot. */
function exportProfile() {
  flush();
  download({ app: 'ppl-theory', kind: 'profile', name: activeName(),
             exported: new Date().toISOString(),
             settings: { theme: P.theme, cwKey: P.cwKey || '' },
             data: S },
    'ppl-' + slug(activeName()) + '.json');
}

/**
 * Class 2 validity per MED.A.045(a)(3): 60 months under 40, 24 months from 40 to 50,
 * 12 months above 50 — with the hard stops that one issued before 40 ceases at 42, and
 * one issued before 50 ceases at 51.
 */
function medExpiry(issueISO, dobISO) {
  if (!issueISO || !dobISO) return null;
  const issue = new Date(issueISO + 'T00:00:00'), dob = new Date(dobISO + 'T00:00:00');
  if (isNaN(issue) || isNaN(dob)) return null;
  let age = issue.getFullYear() - dob.getFullYear();
  const m = issue.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && issue.getDate() < dob.getDate())) age--;
  const months = age < 40 ? 60 : age < 50 ? 24 : 12;
  let exp = new Date(issue.getFullYear(), issue.getMonth() + months, issue.getDate());
  const birthday = nth => new Date(dob.getFullYear() + nth, dob.getMonth(), dob.getDate());
  if (age < 40 && exp > birthday(42)) exp = birthday(42);
  if (age >= 40 && age < 50 && exp > birthday(51)) exp = birthday(51);
  return { exp: exp, age: age, months: months,
           capped: (age < 40 && exp.getTime() === birthday(42).getTime()) ||
                   (age >= 40 && age < 50 && exp.getTime() === birthday(51).getTime()) };
}
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2);

/* ============================ NAVIGATION COMPUTER ============================ */
/* A CRP-1 is two logarithmic scales on concentric discs. Rotating the inner disc
   fixes one ratio, and every proportional problem in the PPL — time, speed,
   distance, fuel, conversions — is that same ratio read at a different place. The
   emulator is therefore small: draw two log scales, let one turn, and read pairs
   off it. What it has to teach on top is the bit a real one does not do for you,
   which is where the decimal point goes. */

const CRP_LABELS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 26, 28,
                    30, 35, 40, 45, 50, 55, 60, 70, 80, 90];
/* The labelled index arrows a CRP-1 carries on its outer scale. Each sits at the
   conversion constant itself, so bringing one arrow against another on the inner
   scale sets the whole disc to that conversion — which is how you actually use
   them, rather than doing arithmetic. */
const CRP_INDEX = [
  // Each family carries its own datum so the eight arrows spread round the scale
  // instead of stacking; within a family the ratio is the real conversion constant.
  { v: 10,    t: 'LTR', c: 'blue'  },   // 1 imp gal = 4.546 l, 1 US gal = 3.785 l
  { v: 22.00, t: 'IMP', c: 'blue'  },
  { v: 26.42, t: 'USG', c: 'blue'  },
  { v: 15,    t: 'KG',  c: 'green' },   // 1 kg = 2.2046 lb
  { v: 33.07, t: 'LB',  c: 'green' },
  { v: 11,    t: 'NM',  c: 'red'   },   // 1 nm = 1.852 km = 1.1508 sm
  { v: 12.66, t: 'SM',  c: 'red'   },
  { v: 20.37, t: 'KM',  c: 'red'   }
];
/* The hours ring inside the minutes scale. Each hour sits at its own minute count,
   reduced into the decade the scale actually covers. */
const CRP_HOURS = [[60, '1:00'], [90, '1:30'], [120, '2:00'], [150, '2:30'],
                   [180, '3:00'], [240, '4:00'], [300, '5:00'], [360, '6:00']];

const crpAng = v => 360 * ((Math.log10(v) % 1) + 1) % 360;
/** Reduce any positive number to [10,100) and remember the decades taken out. */
function crpMant(v) {
  let m = v, d = 0;
  while (m >= 100) { m /= 10; d++; }
  while (m < 10) { m *= 10; d--; }
  return { m: m, d: d };
}

let CRP = null;   // { rot, task, v, said }

/* Drawn from a Pooleys CRP-1 on the desk: rounded-octagon body with four screws, the
   fixed black log scale printed on it, a rotating disc carrying a white minutes band
   over an amber hours ring, the red 60 rate index, and the airspeed window in the
   middle. Index arrows sit at conversion constants rather than at the exact spots
   Pooleys chose, so every alignment you can make here is arithmetically right. */

const C = 200;
const polar = (r, deg) => {
  const a = (deg - 90) * Math.PI / 180;
  return [C + Math.cos(a) * r, C + Math.sin(a) * r];
};
const P2 = (r, deg) => polar(r, deg).map(v => v.toFixed(1)).join(' ');

/* The airspeed and altitude windows are the ISA in mechanical form. Every figure
   below reproduces the worked examples in the CRP-1 handbook exactly: RAS 150 at
   18 000 ft and -30 C gives TAS 195; indicated 17 400 at 18 000 ft and -5 C gives a
   true altitude of 18 500; and that same setting shows 20 000 ft density altitude. */
function densityRatio(paFt, oatC) {
  const delta = Math.pow(1 - 6.87535e-6 * paFt, 5.2558797);
  return delta / ((oatC + 273.15) / 288.15);
}
const isaTemp = paFt => 15 - 1.98 * (paFt / 1000);
/** The ISA altitude at which the air is as thin as it is here and now. */
const densityAlt = (paFt, oatC) =>
  (1 - Math.pow(densityRatio(paFt, oatC), 1 / 4.2558797)) / 6.87535e-6;
/** Cold air is dense, so the altimeter over-reads: true altitude is lower than shown. */
const trueAlt = (indFt, paFt, oatC) => indFt * ((oatC + 273.15) / (isaTemp(paFt) + 273.15));
/** Pressure altitude that pairs with this OAT at a given density ratio. */
function paFor(sigma, oatC) {
  const delta = sigma * ((oatC + 273.15) / 288.15);
  return (1 - Math.pow(delta, 1 / 5.2558797)) / 6.87535e-6;
}

function crpScale(rIn, rOut, rLab, cls, rot, labels, labelSize) {
  let out = '';
  const tick = (v, r0, r1, w) => {
    out += `<line x1="${polar(r0, crpAng(v) + rot)[0].toFixed(1)}" y1="${polar(r0, crpAng(v) + rot)[1].toFixed(1)}"
      x2="${polar(r1, crpAng(v) + rot)[0].toFixed(1)}" y2="${polar(r1, crpAng(v) + rot)[1].toFixed(1)}" stroke-width="${w}"/>`;
  };
  const span = rOut - rIn;
  for (let v = 100; v < 1000; v += 1) {
    const nv = v / 10;
    if (nv >= 50 && v % 5 !== 0) continue;
    if (nv >= 20 && nv < 50 && v % 2 !== 0) continue;
    tick(nv, rOut - span * 0.32, rOut, 0.5);
  }
  for (let v = 100; v < 1000; v += (v < 200 ? 5 : v < 500 ? 10 : 50)) tick(v / 10, rOut - span * 0.58, rOut, 0.8);
  labels.forEach(v => {
    tick(v, rIn, rOut, 1.5);
    const [x, y] = polar(rLab, crpAng(v) + rot);
    out += `<text x="${x.toFixed(1)}" y="${(y + labelSize * 0.36).toFixed(1)}" text-anchor="middle"
      style="font-size:${labelSize}px">${v}</text>`;
  });
  return `<g class="${cls}">${out}</g>`;
}

function crpDial() {
  const rot = CRP.rot;
  const ratio = Math.pow(10, rot / 360);

  /* body: rounded octagon, as the plastic actually is */
  const oct = (() => {
    const R = 196, cut = 62;
    const pts = [[-R + cut, -R], [R - cut, -R], [R, -R + cut], [R, R - cut],
                 [R - cut, R], [-R + cut, R], [-R, R - cut], [-R, -R + cut]];
    return 'M' + pts.map(([x, y]) => (C + x) + ' ' + (C + y)).join('L') + 'Z';
  })();
  const screws = [[-150, -150], [150, -150], [150, 150], [-150, 150]]
    .map(([x, y]) => `<g class="screw" transform="translate(${C + x} ${C + y})">
      <circle r="8"/><rect x="-6.5" y="-1.3" width="13" height="2.6" rx="1" transform="rotate(28)"/></g>`).join('');

  /* the conversion index arrows, styled as the printed red and blue rim marks */
  const idx = CRP_INDEX.map(k => {
    const a = crpAng(k.v);
    return `<g class="ix ix-${k.c}" transform="rotate(${a.toFixed(1)} ${C} ${C})">
      <path d="M${C} ${C - 170} l-3.2 7 h6.4 z"/>
      <text x="${C}" y="${C - 186}" text-anchor="middle"
        transform="rotate(${(-a).toFixed(1)} ${C} ${C - 190})">${k.t}</text></g>`;
  }).join('');

  /* hours, printed on the amber ring inside the minutes */
  const hrs = CRP_HOURS.map(([mins, lab]) => {
    const a = crpAng(crpMant(mins).m) + rot;
    const [lx, ly] = polar(108, a);
    return `<line x1="${P2(118, a).split(' ')[0]}" y1="${P2(118, a).split(' ')[1]}"
        x2="${P2(124, a).split(' ')[0]}" y2="${P2(124, a).split(' ')[1]}"/>
      <text x="${lx.toFixed(1)}" y="${(ly + 2.7).toFixed(1)}" text-anchor="middle"
        transform="rotate(${(a > 180 ? a + 90 : a - 90).toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)})">${lab}</text>`;
  }).join('');

  const rateA = crpAng(60) + rot;

  /* The windows work the way the instrument's do. Temperature is printed on the
     BASE and does not move; pressure altitude is printed on the ROTATING disc; the
     aperture is a hole cut in the disc. Turning the disc therefore sweeps the
     altitude scale past a fixed temperature scale, and whatever pair meets in the
     window is the density the whole dial is set to. The angular positions fall out
     of the ISA: an altitude sits at 180*log10(delta) and a temperature at
     180*log10(theta), which puts 0 ft against +15 C at zero rotation. */
  /* Three windows, as the handbook describes them (paragraphs 16 to 18).
       AIR SPEED  set temperature against pressure altitude, then RAS on the inner
                  reads TAS on the outer.
       ALTITUDE   the same pair of scales, but aligned for the true-altitude
                  correction rather than for density; indicated on the inner reads
                  true on the outer.
       DENSITY ALTITUDE  not set at all — read off, once the air speed window is set.
     All three ride the rotating disc, and every figure in them is derived from the
     current rotation, so turning the dial moves them. */
  const sigma = Math.pow(10, -2 * rot / 360);        // air speed window
  const aRatio = Math.pow(10, rot / 360);            // altitude window
  const WT = [30, 20, 10, 0, -10, -20, -30, -40, -50];
  const AT = [30, 20, 10, 0, -10, -20, -30];
  const spread = (i, n, a0, a1) => a0 + i * (a1 - a0) / (n - 1);
  const kFmt = v => (v > -1 && v < 45) ? String(Math.round(v) + 0) : '';

  function twoRow(vals, a0, a1, rTemp, rVal, idPfx, valOf) {
    return vals.map((t, i) => {
      const a = spread(i, vals.length, a0, a1);
      const [tx, ty] = polar(rTemp, a), [vx, vy] = polar(rVal, a);
      return `<text x="${tx.toFixed(1)}" y="${(ty + 2).toFixed(1)}" text-anchor="middle" class="wtemp"
          transform="rotate(${a.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})">${t}</text>
        <text id="${idPfx}${i}" x="${vx.toFixed(1)}" y="${(vy + 2).toFixed(1)}" text-anchor="middle" class="walt"
          transform="rotate(${a.toFixed(1)} ${vx.toFixed(1)} ${vy.toFixed(1)})">${valOf(t)}</text>`;
    }).join('');
  }
  const arc = (r0, r1, a0, a1) => `M ${P2(r1, a0)} A ${r1} ${r1} 0 0 1 ${P2(r1, a1)}
    L ${P2(r0, a1)} A ${r0} ${r0} 0 0 0 ${P2(r0, a0)} Z`;

  const asPath = arc(60, 88, -46, 46);
  const alPath = arc(46, 72, -146, -101);
  const daPath = arc(46, 72, 101, 146);
  const apPath = `${asPath} ${alPath} ${daPath}`;      // punched out of the disc face

  const asRow = twoRow(WT, -40, 40, 82, 67, 'crpA', t => kFmt(paFor(sigma, t) / 1000));
  const alRow = twoRow(AT, -141, -106, 66, 53, 'crpB',
                       t => kFmt((15 - ((t + 273.15) / aRatio - 273.15)) / 1.98));
  const dAlt = (1 - Math.pow(sigma, 1 / 4.2558797)) / 6.87535e-6;

  return `<svg viewBox="0 0 400 400" class="crp" role="img"
    aria-label="CRP-1 computer side, inner scale set to a ratio of ${ratio.toFixed(3)}">
    <path d="${oct}" class="body"/>
    ${screws}
    ${crpScale(150, 168, 176, 'outer', 0, CRP_LABELS, 10.5)}
    ${idx}
    <defs><mask id="crp-ap">
      <circle cx="${C}" cy="${C}" r="98" fill="#fff"/>
      <path d="${apPath}" fill="#000"/>
    </mask></defs>
    <g class="disc">
      <circle cx="${C}" cy="${C}" r="142" class="disc-bg"/>
      <circle cx="${C}" cy="${C}" r="126" class="amber"/>
      <circle cx="${C}" cy="${C}" r="98" class="centre" mask="url(#crp-ap)"/>
      ${crpScale(126, 142, 134, 'inner', rot, CRP_LABELS, 9.5)}
      <g class="hrs">${hrs}</g>
      <g class="rate" transform="rotate(${rateA.toFixed(1)} ${C} ${C})">
        <path d="M${C} ${C - 126} l-6 11 h12 z"/>
        <text x="${C}" y="${C - 112}" text-anchor="middle">60</text>
      </g>
      <path d="${asPath}" class="apedge"/><path d="${alPath}" class="apedge"/>
      <path d="${daPath}" class="apedge"/>
      ${asRow}${alRow}
      <text id="crpDA" x="${polar(59, 123)[0].toFixed(1)}" y="${(polar(59, 123)[1] + 3).toFixed(1)}"
        text-anchor="middle" class="wbig">${(dAlt / 1000).toFixed(1)}</text>

      <text x="${C}" y="${C - 46}" text-anchor="middle" class="wlab">AIR SPEED</text>
      <text x="${C}" y="${C - 38}" text-anchor="middle" class="wlab2">MACH No. + DENSITY</text>
      <text x="${C - 84}" y="${C + 6}" text-anchor="middle" class="wlab"
        transform="rotate(-90 ${C - 84} ${C + 6})">ALTITUDE</text>
      <text x="${C + 84}" y="${C + 6}" text-anchor="middle" class="wlab"
        transform="rotate(90 ${C + 84} ${C + 6})">DENSITY ALT &#215;1000 ft</text>
      <text x="${C - 30}" y="${C - 26}" text-anchor="end" class="wlab2">AIR TEMP &#176;C &#8594;</text>
      <text x="${C - 30}" y="${C - 18}" text-anchor="end" class="wlab2">PRESS.ALT &#215;1000 ft &#8594;</text>

      <circle cx="${C}" cy="${C}" r="22" class="hub"/>
      <circle cx="${C}" cy="${C}" r="6" class="rivet"/>
      <text x="${C}" y="${C + 16}" text-anchor="middle" class="hub-v">${ratio.toFixed(3)}</text>
    </g>
    <g class="cursor"><line x1="${C}" y1="26" x2="${C}" y2="${C + 150}"/></g>
    <path d="M${C} 26 l-7 12 h14 z" class="mark"/>
    <text x="${C}" y="${C + 188}" text-anchor="middle" class="brand">CRP&#8209;1 COMPUTER</text>
  </svg>`;
}

/* The three families of problem a PPL actually works on the circular side. Each is
   the same ratio; only the labels and the decimal-point sense differ. */
const CRP_TASKS = [
  { k: 'tsd', t: 'Time, speed, distance',
    fields: [['spd', 'Groundspeed', 'kt'], ['dist', 'Distance', 'nm'], ['mins', 'Time', 'min']],
    solve: v => v.spd && v.dist ? { mins: v.dist * 60 / v.spd }
              : v.spd && v.mins ? { dist: v.spd * v.mins / 60 }
              : v.dist && v.mins ? { spd: v.dist * 60 / v.mins } : null,
    how: 'Set the <b>speed on the outer scale</b> against the <b>60 index</b> on the inner. '
       + 'Every distance on the outer now reads its time on the inner, both ways, for as long '
       + 'as the speed holds.' },
  { k: 'fuel', t: 'Fuel',
    fields: [['rate', 'Fuel flow', 'l/h'], ['mins', 'Time', 'min'], ['qty', 'Fuel used', 'l']],
    solve: v => v.rate && v.mins ? { qty: v.rate * v.mins / 60 }
              : v.rate && v.qty ? { mins: v.qty * 60 / v.rate }
              : v.mins && v.qty ? { rate: v.qty * 60 / v.mins } : null,
    how: 'Identical to time and distance: <b>flow on the outer against the 60 index</b>, then '
       + 'read quantity against time. Fuel is where the decimal point bites — the scale cannot '
       + 'tell 7.5 from 75 from 750.' },
  { k: 'tas', t: 'Airspeed',
    fields: [['ras', 'RAS / CAS', 'kt'], ['pa', 'Pressure altitude', 'ft'], ['oat', 'Air temp', '\u00b0C']],
    solve: v => (v.ras && v.pa != null && v.oat != null) ? { tas: v.ras / Math.sqrt(densityRatio(v.pa, v.oat)) } : null,
    allowZero: ['pa', 'oat'], out: ['tas', 'TAS', 'kt'],
    how: 'In the <b>AIR SPEED window</b>, set the pressure altitude against the air temperature. '
       + 'That one setting fixes the density, and every RAS on the inner scale then reads its '
       + 'TAS on the outer. The <b>density altitude</b> falls out of the same setting.' },
  { k: 'alt', t: 'Altitude',
    fields: [['ind', 'Indicated altitude', 'ft'], ['pa', 'Pressure altitude', 'ft'], ['oat', 'Air temp', '\u00b0C']],
    solve: v => (v.ind && v.pa != null && v.oat != null) ? { tru: trueAlt(v.ind, v.pa, v.oat) } : null,
    allowZero: ['pa', 'oat'], out: ['tru', 'True altitude', 'ft'],
    how: 'In the <b>ALTITUDE window</b>, set the pressure altitude against the corrected air '
       + 'temperature, then read true altitude on the outer against indicated on the inner. '
       + 'Colder than standard and the altimeter over-reads \u2014 you are lower than it says.' },
  { k: 'conv', t: 'Conversions',
    fields: [['a', 'Litres', 'l'], ['b', 'US gallons', 'usg']],
    solve: v => v.a ? { b: v.a / 3.785 } : v.b ? { a: v.b * 3.785 } : null,
    how: 'A conversion is a fixed ratio, so it is one setting of the disc. Line the two units '
       + 'up once and every other pair is already aligned — that is the whole trick.' }
];

/** The rotation that puts value `o` on the outer scale against `i` on the inner. */
const crpSet = (o, i) => ((crpAng(crpMant(o).m) - crpAng(crpMant(i).m)) % 360 + 360) % 360;

/* ============================ WIND SIDE ============================ */
/* The reverse of the CRP-1: a transparent compass rose over a sliding grid of speed
   arcs and drift lines. It solves the triangle of velocities mechanically — you
   pencil the wind on the disc, turn the disc to your track, slide the grid until the
   TAS arc sits under the pencil mark, and the answer is where things end up. The
   emulator does exactly those moves; the numbers fall out of the geometry, which is
   the point of teaching it this way rather than handing over a formula. */

const WK = 2.2;                 // px per knot: dot on 100 puts 30 at the window foot, as the photo shows
const WCX = 200, WCY = 300, WR = 150;
let WIND = null;                // { set, slide, mark:{dw,w}|null, v, said }

function windState() {
  if (!WIND) WIND = { set: 0, slide: 100 * WK, mark: null, v: {}, said: '' };
  return WIND;
}

/** Where the pencil mark sits on screen for the current disc setting. */
function windMarkXY() {
  const w = windState(); if (!w.mark) return null;
  const a = (w.mark.dw - w.set) * Math.PI / 180;
  return { x: WCX + w.mark.w * WK * Math.sin(a), y: WCY - w.mark.w * WK * Math.cos(a) };
}
/** Drift and groundspeed read off the face as it stands. */
function windRead() {
  const w = windState(), m = windMarkXY();
  const gs = w.slide / WK;
  if (!m) return { gs: gs, drift: null, hdg: null, tasAtMark: null };
  const oy = WCY + w.slide;
  const drift = Math.atan2(m.x - WCX, oy - m.y) * 180 / Math.PI;
  const tas = Math.hypot(m.x - WCX, oy - m.y) / WK;
  return { gs: gs, drift: drift, hdg: ((w.set + drift) % 360 + 360) % 360, tasAtMark: tas };
}

function windFace() {
  const w = windState();
  const oy = WCY + w.slide;
  const slideL = 84, slideR = 316, slideT = 0, slideB = 600;

  /* the slide: speed arcs and drift lines about an origin below the centre dot */
  let grid = `<line x1="${WCX}" y1="${slideT}" x2="${WCX}" y2="${Math.min(slideB, oy - 22 * WK).toFixed(1)}" class="gl2"/>`;
  for (let s = 20; s <= 260; s += 10) {
    const r = s * WK;
    grid += `<circle cx="${WCX}" cy="${oy.toFixed(1)}" r="${r.toFixed(1)}" class="${s % 50 ? 'gl' : 'gl2'}"/>`;
    const y = oy - r;
    if (y > slideT + 6 && y < slideB - 4)
      grid += `<text x="${WCX}" y="${(y + 3.2).toFixed(1)}" text-anchor="middle" class="gs">${s}</text>`;
  }
  [5, 10, 15, 20, 25, 30, 40, 50].forEach(d => {
    [1, -1].forEach(sg => {
      const a = sg * d * Math.PI / 180, L0 = 22 * WK, L = 280 * WK;
      grid += `<line x1="${(WCX + L0 * Math.sin(a)).toFixed(1)}" y1="${(oy - L0 * Math.cos(a)).toFixed(1)}"
        x2="${(WCX + L * Math.sin(a)).toFixed(1)}" y2="${(oy - L * Math.cos(a)).toFixed(1)}" class="${d % 10 ? 'gl' : 'gl2'}"/>`;
      if (d % 10 === 0 && d <= 30) [100, 150, 200].forEach(s => {
        const r = s * WK, x = WCX + r * Math.sin(a), y = oy - r * Math.cos(a);
        if (y > slideT + 8 && y < slideB - 6 && x > slideL + 8 && x < slideR - 8)
          grid += `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" class="gd">${d}</text>`;
      });
    });
  });

  /* the rotating compass rose */
  let rose = '';
  for (let d = 0; d < 360; d += 2) {
    const a = d * Math.PI / 180, big = d % 10 === 0;
    const r0 = WR - (big ? 14 : 8), r1 = WR - 2;
    rose += `<line x1="${(WCX + r0 * Math.sin(a)).toFixed(1)}" y1="${(WCY - r0 * Math.cos(a)).toFixed(1)}"
      x2="${(WCX + r1 * Math.sin(a)).toFixed(1)}" y2="${(WCY - r1 * Math.cos(a)).toFixed(1)}" stroke-width="${big ? 1.1 : .6}"/>`;
  }
  const CARD = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
  for (let d = 0; d < 360; d += 10) {
    const a = d * Math.PI / 180, r = WR - 24;
    const x = WCX + r * Math.sin(a), y = WCY - r * Math.cos(a);
    const lab = CARD[d] || String(d);
    rose += `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" class="${CARD[d] ? 'rc' : 'rn'}"
      transform="rotate(${d} ${x.toFixed(1)} ${y.toFixed(1)})">${lab}</text>`;
    if (CARD[d] && d % 90) rose += `<path d="M${(WCX + (WR - 34) * Math.sin(a)).toFixed(1)} ${(WCY - (WR - 34) * Math.cos(a)).toFixed(1)} l-3 5 h6 z"
      transform="rotate(${d} ${(WCX + (WR - 34) * Math.sin(a)).toFixed(1)} ${(WCY - (WR - 34) * Math.cos(a)).toFixed(1)})" class="rt"/>`;
  }
  /* the pencil mark, which lives on the disc */
  let pencil = '';
  if (w.mark) {
    const a = w.mark.dw * Math.PI / 180, r = w.mark.w * WK;
    const x = WCX + r * Math.sin(a), y = WCY - r * Math.cos(a);
    pencil = `<g class="pencil"><line x1="${(x - 6).toFixed(1)}" y1="${(y - 6).toFixed(1)}" x2="${(x + 6).toFixed(1)}" y2="${(y + 6).toFixed(1)}"/>
      <line x1="${(x - 6).toFixed(1)}" y1="${(y + 6).toFixed(1)}" x2="${(x + 6).toFixed(1)}" y2="${(y - 6).toFixed(1)}"/></g>`;
  }

  /* drift scale on the body either side of the index */
  let dscale = '';
  for (let d = -50; d <= 50; d += 2) {
    const a = d * Math.PI / 180, big = d % 10 === 0, r0 = WR + 10, r1 = WR + (big ? 22 : 16);
    dscale += `<line x1="${(WCX + r0 * Math.sin(a)).toFixed(1)}" y1="${(WCY - r0 * Math.cos(a)).toFixed(1)}"
      x2="${(WCX + r1 * Math.sin(a)).toFixed(1)}" y2="${(WCY - r1 * Math.cos(a)).toFixed(1)}" stroke-width="${big ? 1.1 : .6}"/>`;
    if (big && d) {
      const x = WCX + (WR + 30) * Math.sin(a), y = WCY - (WR + 30) * Math.cos(a);
      dscale += `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle"
        transform="rotate(${d} ${x.toFixed(1)} ${y.toFixed(1)})">${Math.abs(d)}</text>`;
    }
  }

  const oct = (() => {
    const R = 190, cut = 58, cy = WCY;
    const pts = [[-R + cut, -R], [R - cut, -R], [R, -R + cut], [R, R - cut],
                 [R - cut, R], [-R + cut, R], [-R, R - cut], [-R, -R + cut]];
    return 'M' + pts.map(([x, y]) => (WCX + x) + ' ' + (cy + y)).join('L') + 'Z';
  })();
  const screws = [[-148, -148], [148, -148], [148, 148], [-148, 148]]
    .map(([x, y]) => `<g class="screw" transform="translate(${WCX + x} ${WCY + y})"><circle r="8"/><rect x="-6.5" y="-1.3" width="13" height="2.6" rx="1" transform="rotate(-20)"/></g>`).join('');

  return `<svg viewBox="0 0 400 600" class="crp crpw" role="img" aria-label="CRP-1 wind side">
    <defs>
      <clipPath id="crpw-slide"><rect x="${slideL}" y="${slideT}" width="${slideR - slideL}" height="${slideB - slideT}"/></clipPath>
      <mask id="crpw-hole"><rect x="0" y="0" width="400" height="600" fill="#fff"/><circle cx="${WCX}" cy="${WCY}" r="${WR + 4}" fill="#000"/></mask>
    </defs>
    <rect x="${slideL}" y="${slideT}" width="${slideR - slideL}" height="${slideB - slideT}" rx="8" class="slide"/>
    <g clip-path="url(#crpw-slide)" class="grid">${grid}</g>
    <path d="${oct}" class="body" mask="url(#crpw-hole)"/>
    ${screws}
    <g class="dscale">${dscale}</g>
    <text x="${WCX - 112}" y="${WCY - WR - 34}" text-anchor="middle" class="dlab" transform="rotate(-40 ${WCX - 112} ${WCY - WR - 34})">DRIFT</text>
    <text x="${WCX + 112}" y="${WCY - WR - 34}" text-anchor="middle" class="dlab" transform="rotate(40 ${WCX + 112} ${WCY - WR - 34})">DRIFT</text>
    <path d="M${WCX} ${WCY - WR - 12} l-7 -13 h14 z" class="mark"/>
    <text x="${WCX}" y="${WCY - WR - 30}" text-anchor="middle" class="index">INDEX</text>
    <g class="rosewrap" transform="rotate(${(-w.set).toFixed(2)} ${WCX} ${WCY})">
      <circle cx="${WCX}" cy="${WCY}" r="${WR}" class="disc"/>
      <g class="rose">${rose}</g>
      ${pencil}
    </g>
    <circle cx="${WCX}" cy="${WCY}" r="4.2" class="dot"/><circle cx="${WCX}" cy="${WCY}" r="1.6" class="doti"/>
    <text x="${WCX}" y="590" text-anchor="middle" class="brand">CRP&#8209;1 WIND</text>
  </svg>`;
}

/** Pointer handling: turn the rose from inside the disc, slide the grid from outside it. */
function wireWind() {
  const svg = $('.crpw'); if (!svg) return;
  let mode = null, last = null;
  const pt = e => {
    const r = svg.getBoundingClientRect(), p = e.touches ? e.touches[0] : e;
    if (!r.width) return null;                         // detached element: nothing sane to measure
    const sx = 400 / r.width;
    return { x: (p.clientX - r.left) * sx, y: (p.clientY - r.top) * sx };
  };
  const live = () => {
    const w = windState();
    const g = svg.querySelector('.rosewrap');
    if (g) g.setAttribute('transform', `rotate(${(-w.set).toFixed(2)} ${WCX} ${WCY})`);
    const rd = windRead();
    const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
    set('#wSet', String(Math.round(w.set) % 360).padStart(3, '0'));
    set('#wGS', Math.round(rd.gs));
    set('#wDrift', rd.drift == null ? '—' : Math.abs(rd.drift).toFixed(0) + '° ' + (rd.drift < -0.5 ? 'left' : rd.drift > 0.5 ? 'right' : ''));
    set('#wHdg', rd.hdg == null ? '—' : String(Math.round(rd.hdg)).padStart(3, '0'));
  };
  svg.addEventListener('pointerdown', e => {
    try { svg.setPointerCapture(e.pointerId); } catch (err) {}
    const p = pt(e); if (!p) return;
    mode = Math.hypot(p.x - WCX, p.y - WCY) <= WR ? 'rot' : 'slide';
    last = p; e.preventDefault();
  });
  svg.addEventListener('pointermove', e => {
    if (!mode) return;
    const p = pt(e), w = windState(); if (!p) return;
    if (mode === 'rot') {
      const a0 = Math.atan2(last.y - WCY, last.x - WCX), a1 = Math.atan2(p.y - WCY, p.x - WCX);
      let d = (a1 - a0) * 180 / Math.PI; if (d > 180) d -= 360; if (d < -180) d += 360;
      w.set = ((w.set - d) % 360 + 360) % 360;          // dragging the rose clockwise lowers the value under the index
      live();
    } else {
      w.slide = Math.max(25 * WK, Math.min(240 * WK, w.slide + (p.y - last.y)));
      // the grid is drawn from state, so re-render it in place
      const g = svg.querySelector('.grid'); if (g) { const tmp = document.createElement('div'); tmp.innerHTML = windFace(); g.innerHTML = tmp.querySelector('.grid').innerHTML; }
      live();
    }
    last = p; e.preventDefault();
  });
  const up = () => { if (mode) { mode = null; render(); } };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
}

/** Set the face up for a track, TAS and wind — the three moves from the handbook. */
function windSetup(track, tas, dw, ws) {
  const w = windState();
  w.mark = { dw: dw, w: ws };                    // 1. wind under the index, mark UP by the speed
  w.set = track;                                 // 2. track under the index
  const m = windMarkXY();                        // 3. slide until the TAS arc runs through the mark
  const inside = (tas * WK) ** 2 - (m.x - WCX) ** 2;
  if (inside < 0) return false;                  // wind stronger than TAS across track: no solution
  w.slide = (m.y - WCY) + Math.sqrt(inside);
  return true;
}


/** The wind side, as a view. */
function windView() {
  const w = windState();
  html(`<div class="hd" style="padding-top:12px"><h1 class="vt">The wind triangle</h1>
    <div class="sub">Turn the rose from inside the disc; slide the grid from the strip above or
    below it. Or fill in the flight and watch the three moves happen.</div></div>`);

  html(`<div class="crpwrap">${windFace()}</div>`);

  const rd = windRead();
  html(`<div class="grp" style="margin-top:12px">
    <div class="row"><div class="tx"><b>Under the index</b><i>track or wind direction, whichever you set last</i></div>
      <div class="val mono" id="wSet">${String(Math.round(w.set) % 360).padStart(3, '0')}</div></div>
    <div class="row"><div class="tx"><b>Groundspeed</b><i>the arc under the centre dot</i></div>
      <div class="val mono" id="wGS">${Math.round(rd.gs)}</div></div>
    <div class="row"><div class="tx"><b>Drift</b><i>the line the pencil mark sits on</i></div>
      <div class="val mono" id="wDrift">${rd.drift == null ? '—' : Math.abs(rd.drift).toFixed(0) + '° ' + (rd.drift < -0.5 ? 'left' : rd.drift > 0.5 ? 'right' : '')}</div></div>
    <div class="row"><div class="tx"><b>Heading</b><i>track, minus drift if the mark is left, plus if right</i></div>
      <div class="val mono" id="wHdg">${rd.hdg == null ? '—' : String(Math.round(rd.hdg)).padStart(3, '0')}</div></div>
  </div>`);

  const F = [['trk', 'Track', '°T'], ['tas', 'TAS', 'kt'], ['wd', 'Wind from', '°T'], ['ws', 'Wind speed', 'kt']];
  html('<div class="card" style="margin-top:12px">' + F.map(([k, lab, unit]) => `
    <div class="fld"><label class="f" for="wv_${k}">${lab} <span style="opacity:.6">(${unit})</span></label>
      <input type="number" inputmode="numeric" id="wv_${k}" class="ti" value="${w.v[k] == null ? '' : w.v[k]}"></div>`).join('')
    + `<div class="brow" style="margin-top:12px">
        <button class="btn sec sm" id="wGo">Set it up</button>
        <button class="btn grey sm" id="wClr">Clear</button></div>
       ${w.said ? `<div class="note ${w.said.indexOf('No ') === 0 ? 'o' : 'b'}" style="margin-top:12px">${w.said}</div>` : ''}
      </div>`);

  $('#wClr').onclick = () => { WIND = null; render(); };
  $('#wGo').onclick = () => {
    const v = {};
    F.forEach(([k]) => { const n = parseFloat($('#wv_' + k).value); if (isFinite(n)) v[k] = n; });
    if (['trk', 'tas', 'wd', 'ws'].some(k => v[k] == null) || v.tas <= 0 || v.ws < 0) {
      w.said = 'No setting yet — fill in all four boxes.'; render(); return;
    }
    w.v = v;
    const ok = windSetup(((v.trk % 360) + 360) % 360, v.tas, ((v.wd % 360) + 360) % 360, v.ws);
    if (!ok) { w.said = 'No solution: the crosswind exceeds the TAS, so no heading holds that track.'; render(); return; }
    const r = windRead();
    w.said = '1. Set <b>' + String(Math.round(v.wd)).padStart(3, '0') + '</b> under the index and pencil a mark '
      + '<b>' + fmtN(v.ws) + ' kt up</b> the centre line from the dot. '
      + '2. Turn the rose to put track <b>' + String(Math.round(v.trk)).padStart(3, '0') + '</b> under the index. '
      + '3. Slide the grid until the <b>' + fmtN(v.tas) + ' kt arc</b> runs through the mark. '
      + 'Now read: the mark sits on the <b>' + Math.abs(r.drift).toFixed(0) + '° ' + (r.drift < 0 ? 'left' : 'right') + '</b> drift line, so heading '
      + '<b>' + String(Math.round(r.hdg)).padStart(3, '0') + '</b>; the arc under the dot is <b>' + Math.round(r.gs) + ' kt</b> groundspeed.';
    render();
  };

  wireWind();

  html(`<h2 class="sec">How to work it</h2>`);
  const HOW = [
    ['Set the wind', 'Put the wind <b>direction</b> under the index. From the centre dot, count <b>up</b> the '
      + 'centre line by the wind <b>speed</b> and make a pencil cross. That cross is the wind, and it now '
      + 'turns with the disc.', 'W/V 330/20: 330 under the index, cross 20 kt above the dot.'],
    ['Heading and groundspeed', 'Turn the rose to put your <b>track</b> under the index. Slide the grid '
      + 'until the <b>TAS</b> arc passes through the cross. The drift line under the cross is your drift '
      + '— left of centre, subtract it from track; right, add it — and the arc under the dot is '
      + 'your groundspeed.', 'Track 020, TAS 90, W/V 330/20 gives heading 010 and 76 kt.'],
    ['Why it works', 'The dot-to-cross line is the wind vector, the origin-to-cross line is your TAS, and '
      + 'the origin-to-dot line is what is left over: the groundspeed, pointing along track. You have '
      + 'drawn the triangle of velocities without knowing you were doing it.', ''],
    ['Finding the wind', 'Set the <b>heading</b> under the index and the groundspeed under the dot. Where '
      + 'the drift you measured crosses the TAS arc, pencil a cross. Turn the disc until the cross sits '
      + 'on the centre line above the dot: the direction under the index is the wind, and the distance '
      + 'from the dot is its speed.', 'Track 040, heading 030, GS 74, TAS 90 gives about 350/22.'],
    ['Head and crosswind', 'For a runway: put the wind direction under the index, mark the speed up the '
      + 'centre line, then turn to the <b>runway heading</b>. How far the cross now sits left or right of '
      + 'the centre line is crosswind; how far above the dot is headwind.', 'W/V 210/20 on runway 26: about 15 kt across, 13 kt down the runway.']
  ];
  html('<div class="grp">' + HOW.map(([t, m, eg]) => `
    <div class="row plain"><b>${t}</b><div class="p" style="margin-top:4px">${m}</div>
      ${eg ? `<div class="tiny" style="margin-top:6px;color:var(--tx3)">${eg}</div>` : ''}</div>`).join('') + '</div>');

  html(`<div class="note o" style="margin-top:14px"><b>Left means subtract</b>
    Pilots reverse this under pressure. The mark left of the centre line means the wind is pushing you
    right, so you point left of track: heading is <b>less</b> than track. Say it out loud until it is
    boring.</div>`);
}

VIEWS.crp = function (p) {
  navbar('Navigation computer', '');
  if (!CRP) CRP = { rot: 0, task: 'tsd', v: {}, said: '', pa: null, oat: null, side: 'comp' };
  if (!CRP.side) CRP.side = 'comp';

  html(`<div class="seg" id="crpSide" style="margin-top:12px">
    <button data-side="comp" aria-selected="${CRP.side === 'comp'}">Computer side</button>
    <button data-side="wind" aria-selected="${CRP.side === 'wind'}">Wind side</button></div>`);
  bind('#crpSide button', e => { CRP.side = e.currentTarget.dataset.side; render(); });
  if (CRP.side === 'wind') return windView();

  const task = CRP_TASKS.find(t => t.k === CRP.task);

  html(`<div class="hd" style="padding-top:12px"><h1 class="vt">The circular slide rule</h1>
    <div class="sub">The computer side of a CRP-1. Drag the dial, or fill in what you know and
    watch where it sets itself.</div></div>`);

  html(`<div class="seg" id="crpTab">` + CRP_TASKS.map(t =>
    `<button data-ct="${t.k}" aria-selected="${t.k === CRP.task}">${t.t.split(',')[0]}</button>`).join('') + '</div>');
  bind('#crpTab button', e => { CRP.task = e.currentTarget.dataset.ct; CRP.v = {}; CRP.said = ''; render(); });

  html(`<div class="crpwrap">${crpDial()}</div>`);
  html(`<div class="note b"><b>${esc(task.t)}</b>${task.how}</div>`);

  html('<div class="card" style="margin-top:12px">' + task.fields.map(([k, lab, unit]) => `
    <div class="fld"><label class="f" for="cv_${k}">${lab} <span style="opacity:.6">(${unit})</span></label>
      <input type="number" inputmode="decimal" id="cv_${k}" class="ti" value="${CRP.v[k] == null ? '' : CRP.v[k]}"></div>`).join('')
    + `<div class="brow" style="margin-top:12px">
        <button class="btn sec sm" id="crpGo">Set the dial</button>
        <button class="btn grey sm" id="crpClr">Clear</button></div>
       ${CRP.said ? `<div class="note ${CRP.said.indexOf('Set ') === 0 ? 'b' : 'o'}" style="margin-top:12px">${CRP.said}</div>` : ''}
      </div>`);

  const readFields = () => {
    const v = {}, zeroOk = task.allowZero || [];
    task.fields.forEach(([k]) => {
      const el = $('#cv_' + k), num = parseFloat(el.value);
      if (el.value.trim() === '' || !isFinite(num)) return;
      if (num > 0 || zeroOk.indexOf(k) >= 0) v[k] = num;      // temp and altitude may be <= 0
    });
    return v;
  };

  $('#crpClr').onclick = () => { CRP.v = {}; CRP.said = ''; CRP.rot = 0; render(); };
  $('#crpGo').onclick = () => {
    const v = readFields();
    if (Object.keys(v).length < (task.fields.length - 1)) {
      CRP.said = 'Fill in any ' + (task.fields.length - 1) + ' of the ' + task.fields.length + ' boxes.';
      render(); return;
    }
    const got = task.solve(v);
    if (!got) { CRP.said = 'That combination cannot be solved — check the numbers.'; render(); return; }
    Object.assign(v, got);
    CRP.v = v;
    /* rate problems go against the 60 index, a conversion against its pair, and the
       window problems against whatever ratio the air density implies */
    if (CRP.task === 'conv') CRP.rot = crpSet(v.a, v.b);
    else if (CRP.task === 'tas') CRP.rot = crpSet(got.tas, v.ras);
    else if (CRP.task === 'alt') CRP.rot = crpSet(got.tru, v.ind);
    else CRP.rot = crpSet(CRP.task === 'tsd' ? v.spd : v.rate, 60);
    if (CRP.task === 'tas' || CRP.task === 'alt') { CRP.pa = v.pa; CRP.oat = v.oat; }
    const key = Object.keys(got)[0];
    // the window problems produce a value that is not one of their input boxes
    const f = task.fields.find(x => x[0] === key) || task.out;
    let setTxt, extra = '';
    if (CRP.task === 'conv') setTxt = 'Set ' + fmtN(v.a) + ' l against ' + fmtN(v.b) + ' usg';
    else if (CRP.task === 'tas') {
      setTxt = 'In the AIR SPEED window, set ' + fmtN(v.pa) + ' ft against ' + fmtN(v.oat) + '\u00b0C';
      extra = ' Density altitude at that setting: <b>'
            + fmtN(Math.round(densityAlt(v.pa, v.oat) / 100) * 100) + ' ft</b>.';
    } else if (CRP.task === 'alt') {
      setTxt = 'In the ALTITUDE window, set ' + fmtN(v.pa) + ' ft against ' + fmtN(v.oat) + '\u00b0C';
      extra = ' ISA at that level is ' + isaTemp(v.pa).toFixed(0) + '\u00b0C, so the air is '
            + (v.oat < isaTemp(v.pa) ? 'colder than standard and you are <b>lower</b> than indicated.'
                                     : 'warmer than standard and you are <b>higher</b> than indicated.');
    } else setTxt = 'Set ' + fmtN(CRP.task === 'tsd' ? v.spd : v.rate)
                  + ' on the outer against the 60 index';
    CRP.said = setTxt + '. Reading off: <b>' + f[1] + ' ' + fmtN(got[key]) + ' ' + f[2] + '</b>.' + extra
      + ((CRP.task === 'tsd' || CRP.task === 'fuel') && (got[key] < 10 || got[key] >= 100)
          ? ' Note the dial itself only shows the digits \u2014 you place the decimal point.' : '');
    render();
  };

  wireDial();

  /* How to work it. Written from the method rather than copied from anyone's booklet,
     and every figure quoted here is reproduced by the emulator above. */
  html(`<h2 class="sec">How to work it</h2>`);
  const HOWTO = [
    ['Multiply', 'Set <b>10</b> on the inner against the first number on the outer. Against the '
      + 'second number on the inner, read the answer on the outer.',
      '3.5 &#215; 1.8: set 10 under 3.5, and 1.8 on the inner gives 63 on the outer &#8212; 6.3.'],
    ['Divide', 'Set the divisor on the inner against the dividend on the outer. Read the answer '
      + 'on the outer against <b>10</b> on the inner.',
      '6.3 &#247; 3.5: set 3.5 under 6.3, and 10 on the inner gives 18 &#8212; 1.8.'],
    ['Time for a distance', 'Set the <b>60 index</b> on the inner against the groundspeed on the '
      + 'outer. Against the distance on the outer, read the time on the inner.',
      '225 nm at 90 kt: 150 minutes, which the amber ring also shows as 2:30.'],
    ['Distance in a time', 'Same setting. Against the time on the inner, read the distance on the outer.',
      '29 min at 87 kt gives 42 nm.'],
    ['Speed from both', 'Set the time on the inner against the distance on the outer, then read the '
      + 'speed on the outer against the <b>60 index</b>.',
      '23 nm in 10 min gives 138 kt.'],
    ['Fuel', 'Exactly the same three, with flow in place of speed and quantity in place of distance.',
      '12 gal/h for 80 min gives 16 gal. 22 gal/h with 55 gal aboard gives 150 minutes endurance.'],
    ['Convert anything', 'Set the known value on the inner against <b>its own index arrow</b> on the '
      + 'outer. Read the answer on the inner against whichever other index you want.',
      '66 nm against NM reads 76 against SM and 122 against KM. 500 lb against LB reads 227 against KG.'],
    ['TAS', 'In the <b>AIR SPEED window</b>, set pressure altitude against air temperature. Then read '
      + 'TAS on the outer against RAS on the inner. The same setting shows density altitude.',
      'RAS 150 at 18,000 ft and &#8722;30&#176;C gives TAS 195 kt.'],
    ['True altitude', 'In the <b>ALTITUDE window</b>, set pressure altitude against the corrected '
      + 'temperature, then read true altitude on the outer against indicated on the inner.',
      'Indicated 17,400 ft at 18,000 ft and &#8722;5&#176;C gives about 18,500 ft true.'],
    ['1 in 60', 'Set distance flown on the inner against distance off track on the outer; the track '
      + 'error is on the outer against the <b>60 index</b>. Repeat with distance still to run for the '
      + 'closing angle, and add the two.',
      '3 nm off after 36 nm with 45 to run: 5&#176; + 4&#176; = 9&#176; of correction.']
  ];
  html('<div class="grp">' + HOWTO.map(([t, m, eg]) => `
    <div class="row plain"><b>${t}</b>
      <div class="p" style="margin-top:4px">${m}</div>
      <div class="tiny" style="margin-top:6px;color:var(--tx3)">${eg}</div></div>`).join('') + '</div>');

  html(`<div class="note o" style="margin-top:14px"><b>The scale does not know where the point goes</b>
    It shows digits, not magnitude &#8212; 7, 70 and 700 all sit in the same place. Work out the rough
    answer in your head first, then use the dial for the figures. That one habit prevents most of the
    mistakes people make with it.</div>`);

};

const fmtN = n => (Math.abs(n - Math.round(n)) < 0.05 ? String(Math.round(n)) : n.toFixed(1));

/** Drag anywhere on the dial to rotate the inner scale. */
function wireDial() {
  const svg = $('.crp'); if (!svg) return;
  let last = null;
  const angAt = e => {
    const r = svg.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const pt = e.touches ? e.touches[0] : e;
    return Math.atan2(pt.clientY - cy, pt.clientX - cx) * 180 / Math.PI;
  };
  const down = e => { last = angAt(e); e.preventDefault(); };
  const move = e => {
    if (last == null) return;
    const a = angAt(e);
    let d = a - last; if (d > 180) d -= 360; if (d < -180) d += 360;
    CRP.rot = ((CRP.rot + d) % 360 + 360) % 360; last = a;
    const g = svg.querySelector('.disc');
    if (g) g.setAttribute('transform', `rotate(${CRP.rot - (CRP.rotBase || 0)} 200 200)`);
    const hv = svg.querySelector('.hub-v');
    if (hv) hv.textContent = Math.pow(10, CRP.rot / 360).toFixed(3);
    // the airspeed window is live by geometry; these two are single values, so they
    // have to be recomputed as the disc turns
    const sg = Math.pow(10, -2 * CRP.rot / 360), ar = Math.pow(10, CRP.rot / 360);
    const kf = v => (v > -1 && v < 45) ? String(Math.round(v) + 0) : '';
    const da = svg.querySelector('#crpDA');
    if (da) da.textContent = (((1 - Math.pow(sg, 1 / 4.2558797)) / 6.87535e-6) / 1000).toFixed(1);
    [30, 20, 10, 0, -10, -20, -30, -40, -50].forEach((t, i) => {
      const el = svg.querySelector('#crpA' + i);
      if (el) el.textContent = kf(paFor(sg, t) / 1000);
    });
    [30, 20, 10, 0, -10, -20, -30].forEach((t, i) => {
      const el = svg.querySelector('#crpB' + i);
      if (el) el.textContent = kf((15 - ((t + 273.15) / ar - 273.15)) / 1.98);
    });
    e.preventDefault();
  };
  const up = () => { if (last != null) { last = null; CRP.rotBase = 0; render(); } };
  svg.addEventListener('pointerdown', e => {
    // capture keeps the drag alive if the finger leaves the dial, but it throws for a
    // pointer the element never saw — never let that stop the drag itself
    try { svg.setPointerCapture(e.pointerId); } catch (err) {}
    CRP.rotBase = CRP.rot; down(e);
  });
  svg.addEventListener('pointermove', move);
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);
}


/* ============================ THE CHART ============================
   A plotting trainer. The CAA 1:500,000 sheet is copyright, so nothing here
   reproduces it — the coastline is Natural Earth and the aerodrome positions are
   OurAirports, both public domain, drawn on the same projection the real chart
   uses (Lambert conformal conic, standard parallels 49N and 55N). That matters
   for more than looks: on a Lambert the meridians converge, so the angle a
   protractor reads depends on WHICH meridian you set it against, and measuring
   at the mid-point is the whole reason the convention exists. A picture cannot
   show that; letting you put the protractor in the wrong place can. */

const LCC = (function () {
  const r = Math.PI / 180, p1 = 49 * r, p2 = 55 * r, p0 = 52 * r, l0 = -2.6 * r;
  const t = p => Math.tan(Math.PI / 4 + p / 2);
  const n = Math.log(Math.cos(p1) / Math.cos(p2)) / Math.log(t(p2) / t(p1));
  const F = Math.cos(p1) * Math.pow(t(p1), n) / n;
  const rho = p => F / Math.pow(t(p), n);
  const rho0 = rho(p0);
  return {
    n: n,
    /** lat/lon in degrees -> projected units. Standard Lambert has y increasing
        north; screen y increases downward, so it is negated here once and the rest
        of the drawing can treat +y as "down the page" like every other SVG. */
    xy: (lat, lon) => {
      const p = lat * r, d = n * (lon * r - l0), R = rho(p);
      return { x: R * Math.sin(d), y: R * Math.cos(d) - rho0 };
    },
    /** Grid convergence at a longitude: how far the meridian leans from chart north. */
    conv: lon => n * (lon - (l0 / r))
  };
})();

/** The angle a straight chart line makes with the meridian through a given longitude.
    This is what a protractor actually reads, and it is not the same at both ends. */
function chartTrack(a, b, atLon) {
  const A = LCC.xy(a[0], a[1]), B = LCC.xy(b[0], b[1]);
  const grid = (Math.atan2(B.x - A.x, -(B.y - A.y)) * 180 / Math.PI + 360) % 360;
  return (grid - LCC.conv(atLon) + 360) % 360;
}

/** Screen point back to lat/lon, by coarse search then refinement. Cheap at this
    size, and it cannot drift away from the forward projection the way a second set
    of hand-written inverse formulas would. */
function chartInv(px, py) {
  const t = CH.tf; if (!t) return null;
  const at = (lat, lon) => {
    const q = LCC.xy(lat, lon);
    return Math.hypot(t.ox + (q.x - t.x0) * t.s - px, t.oy + (q.y - t.y0) * t.s - py);
  };
  let best = { lat: 53, lon: -2, d: Infinity };
  for (let lat = 47; lat <= 62; lat += 0.5) for (let lon = -12; lon <= 4; lon += 0.5) {
    const d = at(lat, lon); if (d < best.d) best = { lat: lat, lon: lon, d: d };
  }
  for (let step = 0.25; step > 0.002; step /= 2) {
    let moved = true;
    while (moved) {
      moved = false;
      for (const dla of [-step, 0, step]) for (const dlo of [-step, 0, step]) {
        if (!dla && !dlo) continue;
        const d = at(best.lat + dla, best.lon + dlo);
        if (d < best.d) { best = { lat: best.lat + dla, lon: best.lon + dlo, d: d }; moved = true; }
      }
    }
  }
  return best;
}

/** The two procedural mistakes: north arrow not on a meridian, and centre not on the
    track. Reports both without revealing the track angle itself — the reading is
    still the student's job. */
function protAlign() {
  if (!CH.placed || !CH.tf) return null;
  const c = chartInv(CH.cx, CH.cy); if (!c) return null;
  const t = CH.tf;
  const P = (lat, lon) => {
    const q = LCC.xy(lat, lon);
    return [t.ox + (q.x - t.x0) * t.s, t.oy + (q.y - t.y0) * t.s];
  };
  const p0 = P(c.lat - 0.2, c.lon), p1 = P(c.lat + 0.2, c.lon);
  const merid = Math.atan2(p1[0] - p0[0], -(p1[1] - p0[1])) * 180 / Math.PI;
  const off = ((CH.rot - merid + 540) % 360) - 180;
  const A = CH.trkA, B = CH.trkB;
  const vx = B[0] - A[0], vy = B[1] - A[1];
  const u = Math.max(0, Math.min(1, ((CH.cx - A[0]) * vx + (CH.cy - A[1]) * vy) / (vx * vx + vy * vy)));
  const dx = A[0] + u * vx - CH.cx, dy = A[1] + u * vy - CH.cy;
  return { off: off, nm: Math.hypot(dx, dy) * (CH.nmPerUnit || 0), along: u, lon: c.lon };
}

/* A handful of UK legs with something to teach: a long east-west one where
   convergence bites, a short one where it does not, and a couple in between. */
const CH_LEGS = [
  ['EGLM', 'EGBJ'], ['EGBJ', 'EGNX'], ['EGHR', 'EGKA'],
  ['EGTK', 'EGSH'], ['EGFF', 'EGGD'], ['EGNH', 'EGNT'],
  ['EGPF', 'EGPH'], ['EGSU', 'EGSC'], ['EGCJ', 'EGNM'], ['EGTF', 'EGKB']
];

let CH = null;

VIEWS.chart = function () {
  navbar('The chart', '');
  if (!CH) CH = { i: 0, rot: 0, cx: 0, cy: 0, placed: false, v: {}, said: '', tab: 'plot' };

  html(`<div class="seg" id="chTab" style="margin-top:12px">
    <button data-ct="plot" aria-selected="${CH.tab === 'plot'}">Measure a track</button>
    <button data-ct="learn" aria-selected="${CH.tab === 'learn'}">How the chart works</button></div>`);
  bind('#chTab button', e => { CH.tab = e.currentTarget.dataset.ct; render(); });

  if (CH.tab === 'learn') return chartLearn();

  const pair = CH_LEGS[CH.i % CH_LEGS.length];
  const A = afByCode(pair[0]), B = afByCode(pair[1]);
  if (!A || !B) { html('<div class="note o">That leg is not in the bundled aerodrome list.</div>'); return; }
  const a = [A[3], A[4]], b = [B[3], B[4]];

  html(`<div class="hd" style="padding-top:12px"><h1 class="vt">Measure a track</h1>
    <div class="sub">Real coastline and real aerodrome positions on the projection the
    1:500,000 uses. Drag the protractor onto the track, line its north arrow up with a
    meridian, and read the angle where the track leaves it.</div></div>`);

  html(`<div class="note b"><b>${esc(A[0])} ${esc(A[1])} &#8594; ${esc(B[0])} ${esc(B[1])}</b>
    Measure the <b>true track</b> and the <b>distance</b>.</div>`);

  html(`<div class="chwrap">${chartPanel(a, b, A[0], B[0])}</div>`);

  const tMid = chartTrack(a, b, (a[1] + b[1]) / 2);
  const tA = chartTrack(a, b, a[1]), tB = chartTrack(a, b, b[1]);
  const nm = haversineNM(a, b);

  html(`<div class="brow" style="margin-top:10px">
      <button class="btn sec sm" id="chAlign">Check my alignment</button>
      <button class="btn grey sm" id="chReset">Reset the protractor</button>
      <button class="btn grey sm" id="chNext">Another leg</button></div>`);

  html('<div class="card" style="margin-top:12px">' + `
    <div class="fld"><label class="f" for="ch_t">True track <span style="opacity:.6">(&#176;)</span></label>
      <input type="number" inputmode="decimal" id="ch_t" class="ti" value="${CH.v.t == null ? '' : CH.v.t}"></div>
    <div class="fld"><label class="f" for="ch_d">Distance <span style="opacity:.6">(nm)</span></label>
      <input type="number" inputmode="decimal" id="ch_d" class="ti" value="${CH.v.d == null ? '' : CH.v.d}"></div>
    <div class="brow" style="margin-top:12px">
      <button class="btn sec sm" id="chGo">Check</button>
      <button class="btn grey sm" id="chShow">Show me</button></div>
    ${CH.said ? `<div class="note ${CH.okd ? 'b' : 'o'}" style="margin-top:12px">${CH.said}</div>` : ''}
    </div>`);

  $('#chAlign').onclick = () => {
    const g = protAlign();
    if (!g) { CH.okd = false; CH.said = 'Move the protractor onto the chart first.'; render(); return; }
    const sq = Math.abs(g.off) <= 2, on = g.nm <= 4;
    const mid = Math.abs(g.along - 0.5) <= 0.25;
    CH.okd = sq && on;
    CH.said = (sq ? 'North arrow is on the meridian. '
                  : 'North arrow is <b>' + Math.abs(g.off).toFixed(0) + '&#176; off</b> the meridian '
                    + 'beneath it — turn it ' + (g.off > 0 ? 'anticlockwise' : 'clockwise') + '. ')
      + (on ? 'Centre is on the track. '
            : 'Centre is about <b>' + Math.round(g.nm) + ' nm</b> off the track — slide it on. ')
      + (sq && on && !mid
          ? 'You are near one end of the leg, though: slide along to the middle, where the mean '
            + 'track is, before you read it.'
          : sq && on ? 'Now read the angle where the track crosses the rim.' : '');
    render();
  };
  $('#chReset').onclick = () => { CH.rot = 0; CH.cx = 0; CH.cy = 0; CH.placed = false; render(); };
  $('#chNext').onclick = () => { CH.i++; CH.v = {}; CH.said = ''; CH.rot = 0; CH.cx = 0; CH.cy = 0; CH.placed = false; render(); };
  $('#chShow').onclick = () => {
    CH.okd = true;
    CH.said = 'True track <b>' + Math.round(tMid) + '&#176;</b> measured at the mid-meridian, '
      + 'distance <b>' + Math.round(nm) + ' nm</b>. Against the meridian through '
      + esc(A[0]) + ' the same line reads ' + Math.round(tA) + '&#176;, and through '
      + esc(B[0]) + ' it reads ' + Math.round(tB) + '&#176; &#8212; '
      + (Math.abs(((tA - tB + 540) % 360) - 180) < 1
          ? 'barely different on a leg this short.'
          : 'a difference of ' + Math.abs(Math.round(((tA - tB + 540) % 360) - 180))
            + '&#176;, which is why you measure in the middle.');
    render();
  };
  $('#chGo').onclick = () => {
    const t = parseFloat($('#ch_t').value), d = parseFloat($('#ch_d').value);
    CH.v = { t: isFinite(t) ? t : null, d: isFinite(d) ? d : null };
    if (!isFinite(t) || !isFinite(d)) { CH.okd = false; CH.said = 'Fill in both boxes.'; render(); return; }
    let et = Math.abs(((t - tMid + 540) % 360) - 180);
    const ed = Math.abs(d - nm);
    const tOk = et <= 3, dOk = ed <= Math.max(2, nm * 0.04);
    CH.okd = tOk && dOk;
    CH.said = (tOk ? 'Track within ' + (et < 0.5 ? 'half a degree' : Math.round(et) + '&#176;') + '. '
                   : 'Track is out by ' + Math.round(et) + '&#176; &#8212; it should be <b>'
                     + Math.round(tMid) + '&#176;</b>. ')
      + (dOk ? 'Distance within ' + (ed < 1 ? 'a mile' : Math.round(ed) + ' nm') + '.'
             : 'Distance is out by ' + Math.round(ed) + ' nm &#8212; it should be <b>'
               + Math.round(nm) + ' nm</b>.')
      + (tOk && dOk ? ' Now apply variation to get the magnetic track, and only then the wind.' : '');
    render();
  };

  wireProtractor();

  html(`<h2 class="sec">Why the middle</h2>
    <div class="note">A Lambert chart is a cone unrolled, so its meridians are not parallel &#8212;
    they fan out from the pole. A straight line therefore crosses each one at a slightly different
    angle, and the longer and more east&#8211;west your leg, the bigger the spread. Measuring at
    the meridian nearest the <b>mid-point</b> of the leg gives the mean, which is the track you
    fly. Measure at the departure meridian on a long westerly leg and you will be several degrees
    out before the wind is even considered.</div>`);
};

/** The chart extract: coastline, graticule, the two aerodromes and the track,
    plus the protractor the student moves. Drawn in a 640x460 viewBox so it
    matches the diagram vocabulary the articles already use. */
function chartPanel(a, b, ca, cb) {
  const W = 640, H = 460, PAD = 34;
  // frame the leg with margin either side, then fit the projection to the box
  const pts = [LCC.xy(a[0], a[1]), LCC.xy(b[0], b[1])];
  let x0 = Math.min(pts[0].x, pts[1].x), x1 = Math.max(pts[0].x, pts[1].x);
  let y0 = Math.min(pts[0].y, pts[1].y), y1 = Math.max(pts[0].y, pts[1].y);
  const mx = Math.max((x1 - x0), (y1 - y0)) * 0.55 + 0.012;
  x0 -= mx; x1 += mx; y0 -= mx * (H / W); y1 += mx * (H / W);
  // keep the aspect honest — a squashed chart would teach the wrong angles
  const sx = (W - 2 * PAD) / (x1 - x0), sy = (H - 2 * PAD) / (y1 - y0);
  const s = Math.min(sx, sy);
  const ox = PAD + ((W - 2 * PAD) - (x1 - x0) * s) / 2;
  const oy = PAD + ((H - 2 * PAD) - (y1 - y0) * s) / 2;
  const P = (lat, lon) => { const q = LCC.xy(lat, lon); return [ox + (q.x - x0) * s, oy + (q.y - y0) * s]; };

  // graticule: whole degrees of latitude and longitude across the visible span
  const corners = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]];
  let latLo = 90, latHi = -90, lonLo = 180, lonHi = -180;
  // invert by search — cheap at this size and avoids a second set of formulas
  for (let lat = 48; lat <= 61; lat += 0.25) for (let lon = -11; lon <= 3; lon += 0.25) {
    const q = LCC.xy(lat, lon);
    if (q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1) {
      latLo = Math.min(latLo, lat); latHi = Math.max(latHi, lat);
      lonLo = Math.min(lonLo, lon); lonHi = Math.max(lonHi, lon);
    }
  }
  if (latLo > latHi) { latLo = 50; latHi = 56; lonLo = -6; lonHi = 1; }
  let grat = '';
  for (let lon = Math.ceil(lonLo); lon <= Math.floor(lonHi); lon++) {
    const seg = [];
    for (let lat = latLo - 1; lat <= latHi + 1; lat += 0.5) seg.push(P(lat, lon).map(v => v.toFixed(1)).join(','));
    grat += `<polyline class="grat" points="${seg.join(' ')}"/>`;
    const lab = P(latLo, lon);
    grat += `<text class="gl" x="${lab[0].toFixed(1)}" y="${(H - 10).toFixed(1)}" text-anchor="middle">${Math.abs(lon)}&#176;${lon < 0 ? 'W' : 'E'}</text>`;
  }
  for (let lat = Math.ceil(latLo); lat <= Math.floor(latHi); lat++) {
    const seg = [];
    for (let lon = lonLo - 1; lon <= lonHi + 1; lon += 0.5) seg.push(P(lat, lon).map(v => v.toFixed(1)).join(','));
    grat += `<polyline class="grat" points="${seg.join(' ')}"/>`;
    const lab = P(lat, lonLo);
    grat += `<text class="gl" x="8" y="${(lab[1] + 4).toFixed(1)}">${lat}&#176;N</text>`;
  }

  // coastline, clipped roughly to the frame by dropping far-away rings
  let coast = '';
  (window.COAST_UK || []).forEach(ring => {
    const seg = [];
    let any = false;
    ring.forEach(c => {
      const q = LCC.xy(c[1], c[0]);
      const px = ox + (q.x - x0) * s, py = oy + (q.y - y0) * s;
      if (px > -400 && px < W + 400 && py > -400 && py < H + 400) any = true;
      seg.push(px.toFixed(1) + ',' + py.toFixed(1));
    });
    if (any && seg.length > 2) coast += `<polyline class="coast" points="${seg.join(' ')}"/>`;
  });

  const PA = P(a[0], a[1]), PB = P(b[0], b[1]);
  // keep the transform so the protractor's placement can be judged against the
  // meridian actually under it, rather than against the panel's edges
  CH.tf = { ox: ox, oy: oy, s: s, x0: x0, y0: y0 };
  CH.trkA = PA; CH.trkB = PB;
  CH.nmPerUnit = haversineNM(a, b) / Math.hypot(PB[0] - PA[0], PB[1] - PA[1]);
  const half = 118, prot = protractorSvg(half);

  return `<svg class="chsvg" viewBox="0 0 ${W} ${H}" role="img"
    aria-label="A chart extract with coastline, a graticule of meridians and parallels, the two aerodromes and the track between them, and a movable protractor">
    <rect x="0" y="0" width="${W}" height="${H}" class="chbg"/>
    <g clip-path="url(#chclip)">
      <clipPath id="chclip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}"/></clipPath>
      ${coast}${grat}
      <line class="trk" x1="${PA[0].toFixed(1)}" y1="${PA[1].toFixed(1)}" x2="${PB[0].toFixed(1)}" y2="${PB[1].toFixed(1)}"/>
      <circle class="apt" cx="${PA[0].toFixed(1)}" cy="${PA[1].toFixed(1)}" r="5"/>
      <circle class="apt" cx="${PB[0].toFixed(1)}" cy="${PB[1].toFixed(1)}" r="5"/>
      <text class="al" x="${(PA[0] + 9).toFixed(1)}" y="${(PA[1] - 8).toFixed(1)}">${esc(ca || '')}</text>
      <text class="al" x="${(PB[0] + 9).toFixed(1)}" y="${(PB[1] - 8).toFixed(1)}">${esc(cb || '')}</text>
    </g>
    <g class="protg" transform="translate(${(CH.placed ? CH.cx : W / 2).toFixed(1)},${(CH.placed ? CH.cy : H / 2).toFixed(1)}) rotate(${CH.rot.toFixed(1)})">${prot}</g>
  </svg>`;
}

/** A square protractor, as sold for navigation: a full 360 scale round the rim,
    a north arrow, and a transparent middle so the track shows through. */
function protractorSvg(R) {
  let ticks = '';
  for (let d = 0; d < 360; d += 5) {
    const big = d % 30 === 0, mid = d % 10 === 0;
    const r1 = R - (big ? 16 : mid ? 11 : 7), r2 = R;
    const t = (d - 90) * Math.PI / 180;
    ticks += `<line class="pt${big ? ' pb' : ''}" x1="${(r1 * Math.cos(t)).toFixed(1)}" y1="${(r1 * Math.sin(t)).toFixed(1)}"
      x2="${(r2 * Math.cos(t)).toFixed(1)}" y2="${(r2 * Math.sin(t)).toFixed(1)}"/>`;
    if (big) {
      const rt = R - 26;
      ticks += `<text class="pl" x="${(rt * Math.cos(t)).toFixed(1)}" y="${(rt * Math.sin(t) + 4).toFixed(1)}"
        text-anchor="middle">${d === 0 ? '0' : d}</text>`;
    }
  }
  return `<circle class="prim" cx="0" cy="0" r="${R}"/>
    <line class="pax" x1="0" y1="${-R}" x2="0" y2="${R}"/>
    <line class="pax" x1="${-R}" y1="0" x2="${R}" y2="0"/>
    <polygon class="pn" points="0,${-R + 4} -6,${-R + 18} 6,${-R + 18}"/>
    ${ticks}
    <circle class="phub" cx="0" cy="0" r="3"/>`;
}

/** Drag to move the protractor; drag near the rim to rotate it. Same pointer-capture
    care as the CRP dial — capture throws for a pointer the element never saw. */
function wireProtractor() {
  const svg = $('.chsvg'); if (!svg) return;
  const g = svg.querySelector('.protg'); if (!g) return;
  let mode = null, last = null, start = null;
  const at = e => {
    const r = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    return { x: (e.clientX - r.left) * vb.width / r.width, y: (e.clientY - r.top) * vb.height / r.height };
  };
  const centre = () => ({ x: CH.placed ? CH.cx : svg.viewBox.baseVal.width / 2,
                          y: CH.placed ? CH.cy : svg.viewBox.baseVal.height / 2 });
  const paint = () => g.setAttribute('transform', `translate(${CH.cx.toFixed(1)},${CH.cy.toFixed(1)}) rotate(${CH.rot.toFixed(1)})`);

  svg.addEventListener('pointerdown', e => {
    const p = at(e), c = centre();
    const d = Math.hypot(p.x - c.x, p.y - c.y);
    if (d > 130) return;                       // outside the protractor: ignore
    CH.cx = c.x; CH.cy = c.y; CH.placed = true;
    mode = d > 84 ? 'rot' : 'move';            // rim rotates, middle moves
    last = Math.atan2(p.y - c.y, p.x - c.x) * 180 / Math.PI;
    start = { px: p.x, py: p.y, cx: c.x, cy: c.y };
    try { svg.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });
  svg.addEventListener('pointermove', e => {
    if (!mode) return;
    const p = at(e);
    if (mode === 'move') { CH.cx = start.cx + (p.x - start.px); CH.cy = start.cy + (p.y - start.py); }
    else {
      const aNow = Math.atan2(p.y - CH.cy, p.x - CH.cx) * 180 / Math.PI;
      let d = aNow - last; if (d > 180) d -= 360; if (d < -180) d += 360;
      CH.rot = ((CH.rot + d) % 360 + 360) % 360; last = aNow;
    }
    paint(); e.preventDefault();
  });
  const up = () => { mode = null; };
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);
}

/** The chart facts that are asked directly, kept beside the tool that uses them. */
function chartLearn() {
  html(`<div class="hd" style="padding-top:12px"><h1 class="vt">How the chart works</h1>
    <div class="sub">Scale, projection, and the three measurements every leg needs.</div></div>`);
  const S1 = [
    ['Scale', '1:500,000 means one unit on the paper is 500,000 of the same units on the ground. '
      + 'So <b>1 cm = 5 km</b>, and <b>1 inch is about 6.86 nm</b>. Distances are measured with the '
      + 'nautical-mile scale printed on the sheet, or with a rule marked for it &#8212; never by '
      + 'converting in your head.'],
    ['Projection', 'Lambert conformal conic. Angles are true locally, which is what lets you use a '
      + 'protractor at all; a straight line drawn on it is very nearly a great circle, so it is also '
      + 'very nearly the shortest route. The price is that the <b>meridians converge</b>.'],
    ['Measuring a track', 'Draw the line, then set the protractor with its centre on the line and '
      + 'its north arrow along the <b>meridian nearest the middle</b> of the leg. Read the angle at '
      + 'which the track leaves the protractor. That is the <b>true</b> track.'],
    ['Then variation, then wind', 'True track plus westerly variation gives the <b>magnetic</b> '
      + 'track. Only after that do you apply the wind, on the computer, to get heading and '
      + 'groundspeed. Doing it in any other order mixes two corrections that are measured '
      + 'against different norths.'],
    ['Latitude is your ruler', 'One minute of <b>latitude</b> is one nautical mile, anywhere on the '
      + 'chart, so the latitude scale up the side is a distance scale. One minute of '
      + '<b>longitude</b> is not &#8212; it shrinks as you go north, which is the same convergence '
      + 'again seen a different way.']
  ];
  html('<div class="grp" style="margin-top:12px">' + S1.map(([h, b]) =>
    `<div class="row" style="display:block;padding:14px 16px"><b>${h}</b>
      <div style="margin-top:5px;opacity:.85">${b}</div></div>`).join('') + '</div>');

  html(`<div class="note o" style="margin-top:14px"><b>What this is not.</b> The panel on the other
    tab is not a reproduction of the CAA 1:500,000 chart, which is copyright. It is real coastline
    and real aerodrome positions on the same projection, so the angles and distances you measure
    are true &#8212; but the symbols, airspace and terrain of the real sheet are not here. Practise
    the measurement here; learn the sheet from the sheet.</div>`);
}


/* ==================== MASS, BALANCE AND PERFORMANCE ====================
   The data-sheet half of the same request as the CRP-1. CAP 696 is Crown
   copyright and so is any POH, so the aeroplane below is a made-up light single
   and is labelled as one everywhere it appears. What is real is the method: the
   table, the moment arithmetic, the envelope check for BOTH take-off and
   landing, and the Safety Sense Leaflet 7 factors, which multiply.
   The envelope matches the cgEnvelope figure in 030 so the two agree. */

const SH_ENV = {
  mtom: 1050, minMass: 600, aft: 2.42,
  /** Forward limit moves aft as mass rises — the reason the envelope is not a box. */
  fwd: m => (m <= 850 ? 2.10 : 2.10 + (m - 850) / 200 * 0.15)
};
const SH_ITEMS = [
  ['bem', 'Basic empty mass', 2.28, null],
  ['front', 'Pilot and front passenger', 2.05, null],
  ['rear', 'Rear passengers', 3.00, null],
  ['bag', 'Baggage', 3.63, 45]
];
const AVGAS_KG_L = 0.72;

let SH = null;

VIEWS.sheets = function () {
  navbar('Mass, balance and performance', '');
  if (!SH) SH = {
    tab: 'mb',
    m: { bem: 700, front: 160, rear: 0, bag: 10 },
    litres: 120, burn: 60, fuelArm: 2.41,
    p: { oat: 20, elev: 500, mass: 1000, wind: 0, surf: 'paved', slope: 0, kind: 'to' }
  };

  html(`<div class="seg" id="shTab" style="margin-top:12px">
    <button data-st="mb" aria-selected="${SH.tab === 'mb'}">Mass and balance</button>
    <button data-st="perf" aria-selected="${SH.tab === 'perf'}">Take-off and landing</button></div>`);
  bind('#shTab button', e => { SH.tab = e.currentTarget.dataset.st; render(); });

  html(`<div class="note o" style="margin-top:12px"><b>An invented aeroplane.</b> CAP 696 and every
    POH are copyright, so the masses, arms and limits below are made up — plausible for a light
    single, but not any real type. The <em>method</em> is the real thing. Work your own aeroplane
    from its own POH.</div>`);

  return SH.tab === 'mb' ? sheetsMB() : sheetsPerf();
};

/** The loading table, the two envelope points, and the verdict. */
function sheetsMB() {
  const fuelKg = SH.litres * AVGAS_KG_L, burnKg = SH.burn * AVGAS_KG_L;
  const rows = SH_ITEMS.map(([k, lab, arm, max]) => {
    const m = +SH.m[k] || 0;
    return { k: k, lab: lab, arm: arm, max: max, m: m, mom: m * arm };
  });
  const toRows = rows.concat([{ k: 'fuel', lab: 'Fuel at take-off', arm: SH.fuelArm, m: fuelKg, mom: fuelKg * SH.fuelArm }]);
  const ldRows = rows.concat([{ k: 'fuel', lab: 'Fuel at landing', arm: SH.fuelArm, m: fuelKg - burnKg, mom: (fuelKg - burnKg) * SH.fuelArm }]);
  const sum = rs => rs.reduce((a, r) => ({ m: a.m + r.m, mom: a.mom + r.mom }), { m: 0, mom: 0 });
  const TO = sum(toRows), LD = sum(ldRows);
  TO.cg = TO.m ? TO.mom / TO.m : 0; LD.cg = LD.m ? LD.mom / LD.m : 0;
  SH.toMass = TO.m;

  const inEnv = p => p.m >= SH_ENV.minMass && p.m <= SH_ENV.mtom
    && p.cg >= SH_ENV.fwd(p.m) - 1e-9 && p.cg <= SH_ENV.aft + 1e-9;
  const okTO = inEnv(TO), okLD = inEnv(LD);

  html(`<div class="hd" style="padding-top:12px"><h1 class="vt">Load it, then check both ends</h1>
    <div class="sub">Moment is mass times arm. The CG is the total moment divided by the total mass.
    Take-off and landing are two different points, and both have to be inside.</div></div>`);

  html('<div class="card" style="margin-top:12px"><table class="sht"><thead><tr>'
    + '<th>Item</th><th>Mass (kg)</th><th>Arm (m)</th><th>Moment</th></tr></thead><tbody>'
    + rows.map(r => `<tr><td>${r.lab}${r.max ? ` <span style="opacity:.6">max ${r.max}</span>` : ''}</td>
        <td><input type="number" inputmode="decimal" class="ti tin" id="sm_${r.k}" value="${r.m}"></td>
        <td>${r.arm.toFixed(2)}</td><td>${r.mom.toFixed(1)}</td></tr>`).join('')
    + `<tr><td>Fuel <span style="opacity:.6">litres</span></td>
        <td><input type="number" inputmode="decimal" class="ti tin" id="sm_lit" value="${SH.litres}"></td>
        <td>${SH.fuelArm.toFixed(2)}</td><td>${(fuelKg * SH.fuelArm).toFixed(1)}</td></tr>`
    + `<tr><td>Trip fuel <span style="opacity:.6">litres burned</span></td>
        <td><input type="number" inputmode="decimal" class="ti tin" id="sm_burn" value="${SH.burn}"></td>
        <td colspan="2" style="opacity:.7">${fmtN(burnKg)} kg at the tank arm</td></tr>`
    + '</tbody></table>'
    + `<div class="fld" style="margin-top:12px"><label class="f">Where the tanks sit</label>
        <div class="seg sm" id="shArm">
          <button data-fa="2.41" aria-selected="${SH.fuelArm === 2.41}">Near the CG (2.41)</button>
          <button data-fa="2.72" aria-selected="${SH.fuelArm === 2.72}">Well aft (2.72)</button>
        </div></div>`
    + '</div>');

  SH_ITEMS.forEach(([k]) => {
    const el = $('#sm_' + k); if (!el) return;
    el.onchange = () => { SH.m[k] = Math.max(0, parseFloat(el.value) || 0); render(); };
  });
  $('#sm_lit').onchange = () => { SH.litres = Math.max(0, parseFloat($('#sm_lit').value) || 0); render(); };
  $('#sm_burn').onchange = () => { SH.burn = Math.max(0, parseFloat($('#sm_burn').value) || 0); render(); };
  bind('#shArm button', e => { SH.fuelArm = parseFloat(e.currentTarget.dataset.fa); render(); });

  html(`<div class="chwrap">${sheetEnvelope(TO, LD)}</div>`);

  const verdict = (lab, p, ok) => {
    const f = SH_ENV.fwd(p.m);
    const why = p.m > SH_ENV.mtom ? 'over MTOM by ' + fmtN(p.m - SH_ENV.mtom) + ' kg'
      : p.cg > SH_ENV.aft ? 'CG ' + (p.cg - SH_ENV.aft).toFixed(3) + ' m behind the aft limit'
      : p.cg < f ? 'CG ' + (f - p.cg).toFixed(3) + ' m ahead of the forward limit at this mass'
      : p.m < SH_ENV.minMass ? 'below the minimum mass on the chart' : '';
    return `<tr><td><b>${lab}</b></td><td>${fmtN(p.m)} kg</td><td>${p.cg.toFixed(3)} m</td>
      <td class="${ok ? 'okc' : 'badc'}">${ok ? 'inside' : 'OUTSIDE — ' + why}</td></tr>`;
  };
  html('<div class="card" style="margin-top:12px"><table class="sht"><thead><tr>'
    + '<th></th><th>Mass</th><th>CG</th><th>Envelope</th></tr></thead><tbody>'
    + verdict('Take-off', TO, okTO) + verdict('Landing', LD, okLD)
    + '</tbody></table>'
    + `<div class="note ${okTO && okLD ? 'b' : 'o'}" style="margin-top:12px">${
        okTO && okLD
          ? 'Both points are inside. Note which way the CG moved as the fuel went: '
            + (Math.abs(LD.cg - TO.cg) < 0.003
                ? 'barely at all, because these tanks sit almost on the CG.'
                : 'it went <b>' + (LD.cg < TO.cg ? 'forward' : 'aft') + '</b> by '
                  + Math.abs(LD.cg - TO.cg).toFixed(3) + ' m, because the tank arm is '
                  + (SH.fuelArm > TO.cg ? 'behind' : 'ahead of') + ' the CG.')
          : 'Fix the loading before you fly it. Reducing fuel is the last resort, not the first — '
            + 'the reserve is not yours to spend.'}</div></div>`);

  html(`<h2 class="sec">The arithmetic, written out</h2>
    <div class="note">Take-off total moment ${TO.mom.toFixed(1)} &#247; total mass ${fmtN(TO.m)} kg
      = <b>${TO.cg.toFixed(3)} m</b>. Landing ${LD.mom.toFixed(1)} &#247; ${fmtN(LD.m)} kg
      = <b>${LD.cg.toFixed(3)} m</b>. The forward limit at the take-off mass is
      ${SH_ENV.fwd(TO.m).toFixed(3)} m and the aft limit is ${SH_ENV.aft.toFixed(2)} m —
      the forward one moves with mass, the aft one does not.</div>`);
}

/** The envelope with the two points and the arrow between them. */
function sheetEnvelope(TO, LD) {
  const W = 640, H = 380, L = 64, R = 22, T = 22, B = 46;
  const x0 = 2.05, x1 = 2.55, y0 = SH_ENV.minMass - 20, y1 = SH_ENV.mtom + 60;
  const X = v => L + (v - x0) / (x1 - x0) * (W - L - R);
  const Y = v => H - B - (v - y0) / (y1 - y0) * (H - T - B);
  let poly = [];
  for (let m = SH_ENV.minMass; m <= SH_ENV.mtom; m += 10) poly.push([X(SH_ENV.fwd(m)), Y(m)]);
  poly.push([X(SH_ENV.aft), Y(SH_ENV.mtom)], [X(SH_ENV.aft), Y(SH_ENV.minMass)]);
  let ticks = '';
  for (let v = 2.10; v <= 2.5001; v += 0.10) {
    ticks += `<line class="axt" x1="${X(v).toFixed(1)}" y1="${(H - B).toFixed(1)}" x2="${X(v).toFixed(1)}" y2="${(H - B + 5).toFixed(1)}"/>
      <text class="axl" x="${X(v).toFixed(1)}" y="${(H - B + 19).toFixed(1)}" text-anchor="middle">${v.toFixed(2)}</text>`;
  }
  for (let m = 600; m <= 1050; m += 100) {
    ticks += `<line class="axt" x1="${(L - 5).toFixed(1)}" y1="${Y(m).toFixed(1)}" x2="${L.toFixed(1)}" y2="${Y(m).toFixed(1)}"/>
      <text class="axl" x="${(L - 9).toFixed(1)}" y="${(Y(m) + 4).toFixed(1)}" text-anchor="end">${m}</text>`;
  }
  const pt = (p, cls, lab) => `<circle class="${cls}" cx="${X(p.cg).toFixed(1)}" cy="${Y(p.m).toFixed(1)}" r="5.5"/>
    <text class="ptl" x="${(X(p.cg) + 10).toFixed(1)}" y="${(Y(p.m) + 4).toFixed(1)}">${lab}</text>`;
  return `<svg class="shsvg" viewBox="0 0 ${W} ${H}" role="img"
    aria-label="The loading envelope with the take-off and landing points plotted and an arrow between them">
    <polygon class="env" points="${poly.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}"/>
    <line class="ax" x1="${L}" y1="${T}" x2="${L}" y2="${H - B}"/>
    <line class="ax" x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}"/>
    ${ticks}
    <text class="axn" x="${L}" y="${T - 6}">Mass, kg</text>
    <text class="axn" x="${W - R}" y="${H - 10}" text-anchor="end">CG, metres aft of datum</text>
    <line class="mv" x1="${X(TO.cg).toFixed(1)}" y1="${Y(TO.m).toFixed(1)}" x2="${X(LD.cg).toFixed(1)}" y2="${Y(LD.m).toFixed(1)}"/>
    ${pt(TO, 'pto', 'take-off')}${pt(LD, 'pld', 'landing')}
  </svg>`;
}

/* The Safety Sense Leaflet 7 factors, as the 030 article tabulates them. They are a
   rough check on top of the POH graph, not a substitute for it, and they MULTIPLY:
   two adverse conditions of 1.2 and 1.3 give 1.56, not 1.5. */
const SH_SURF = [
  ['paved', 'Paved, dry', 1.00, 1.00],
  ['dry', 'Dry grass, up to 20 cm', 1.20, 1.15],
  ['wet', 'Wet grass', 1.30, 1.35]
];

function sheetsPerf() {
  const p = SH.p, to = p.kind === 'to';
  // the mass you just loaded is the mass you take off at — don't make them retype it
  if (SH.toMass && p.mass !== Math.round(SH.toMass) && !p.massEdited) p.mass = Math.round(SH.toMass);
  html(`<div class="hd" style="padding-top:12px"><h1 class="vt">Factor it up</h1>
    <div class="sub">Start from a POH figure in still air, at sea level, in ISA, at maximum mass —
    then apply what today is actually like. Every factor multiplies.</div></div>`);

  html(`<div class="seg" id="shKind" style="margin-top:12px">
    <button data-k="to" aria-selected="${to}">Take-off to 50 ft</button>
    <button data-k="ld" aria-selected="${!to}">Landing from 50 ft</button></div>`);
  bind('#shKind button', e => { p.kind = e.currentTarget.dataset.k; render(); });

  const F = [
    ['base', 'POH distance, still air, sea level, ISA, MTOM', 'm', p.base == null ? 500 : p.base],
    ['elev', 'Aerodrome elevation', 'ft', p.elev],
    ['oat', 'Outside air temperature', '°C', p.oat],
    ['mass', 'Take-off mass', 'kg', p.mass],
    ['wind', 'Headwind (negative for tailwind)', 'kt', p.wind],
    ['slope', 'Slope, uphill positive', '%', p.slope]
  ];
  html('<div class="card" style="margin-top:12px">' + F.map(([k, lab, unit, v]) => `
    <div class="fld"><label class="f" for="sp_${k}">${lab} <span style="opacity:.6">(${unit})</span></label>
      <input type="number" inputmode="decimal" id="sp_${k}" class="ti" value="${v}"></div>`).join('')
    + `<div class="fld"><label class="f">Surface</label><div class="seg sm" id="shSurf">`
    + SH_SURF.map(s => `<button data-sf="${s[0]}" aria-selected="${p.surf === s[0]}">${s[1].split(',')[0]}</button>`).join('')
    + `</div></div></div>`);
  F.forEach(([k]) => {
    const el = $('#sp_' + k); if (!el) return;
    el.onchange = () => {
      const v = parseFloat(el.value);
      if (isFinite(v)) {
        if (k === 'base') p.base = v; else p[k] = v;
        if (k === 'mass') p.massEdited = true;
        render();
      }
    };
  });
  bind('#shSurf button', e => { p.surf = e.currentTarget.dataset.sf; render(); });

  // ISA at the aerodrome, so the temperature factor is counted from standard, not from 15
  const base = p.base == null ? 500 : p.base;
  const isaHere = 15 - 1.98 * (p.elev / 1000);
  const steps = [];
  steps.push(['Elevation', p.elev, 'ft above sea level', Math.pow(1.10, p.elev / 1000)]);
  steps.push(['Temperature', (p.oat - isaHere).toFixed(1), '°C above ISA here (ISA is '
    + isaHere.toFixed(1) + '°C at ' + fmtN(p.elev) + ' ft)', Math.pow(1.10, (p.oat - isaHere) / 10)]);
  const over = (p.mass - SH_ENV.mtom) / SH_ENV.mtom;
  steps.push(['Mass', Math.abs(over * 100).toFixed(1),
    '% ' + (over >= 0 ? 'above' : 'below') + ' MTOM ' + SH_ENV.mtom + ' kg',
    Math.pow(to ? 1.20 : 1.10, over * 10)]);
  const surf = SH_SURF.find(s => s[0] === p.surf) || SH_SURF[0];
  steps.push(['Surface', surf[1], '', to ? surf[2] : surf[3]]);
  steps.push(['Slope', p.slope, '% ' + (p.slope >= 0 ? 'uphill' : 'downhill'),
    Math.pow(1.10, (to ? p.slope : -p.slope) / 2)]);
  /* SSL 7 quotes a tailwind of 10% of the lift-off speed as x1.20; 60 kt stands in for
     that speed here, so 6 kt of tailwind is one application. A headwind gets NO credit:
     it can drop or swing before you roll, and a distance you only achieve if the wind
     holds is not a distance you have. */
  steps.push(['Wind', Math.abs(p.wind), 'kt ' + (p.wind >= 0 ? 'headwind — no credit taken' : 'tailwind'),
    p.wind >= 0 ? 1 : Math.pow(1.20, (-p.wind) / 6)]);

  let run = base;
  const rows = steps.map(s => {
    const before = run; run *= s[3];
    return `<tr><td><b>${s[0]}</b><div style="opacity:.65;font-size:13px">${s[1]} ${s[2]}</div></td>
      <td>&#215;${s[3].toFixed(3)}</td><td>${Math.round(before)} &#8594; <b>${Math.round(run)}</b> m</td></tr>`;
  }).join('');
  const unfactored = run;
  const sf = to ? 1.33 : 1.43;
  const final = unfactored * sf;

  html('<div class="card" style="margin-top:12px"><table class="sht"><thead><tr>'
    + '<th>Condition</th><th>Factor</th><th>Distance</th></tr></thead><tbody>'
    + `<tr><td><b>POH figure</b></td><td>&#8212;</td><td><b>${Math.round(base)}</b> m</td></tr>`
    + rows
    + `<tr><td><b>Safety factor</b><div style="opacity:.65;font-size:13px">${to ? 'take-off' : 'landing'}</div></td>
        <td>&#215;${sf.toFixed(2)}</td><td>${Math.round(unfactored)} &#8594; <b>${Math.round(final)}</b> m</td></tr>`
    + '</tbody></table>'
    + `<div class="note b" style="margin-top:12px">Unfactored <b>${Math.round(unfactored)} m</b>,
        and with the ${to ? '1.33' : '1.43'} safety factor <b>${Math.round(final)} m</b>. Compare that
        against the ${to ? 'TODA' : 'LDA'}, not against the runway length on the plate.</div></div>`);

  html(`<h2 class="sec">Why they multiply</h2>
    <div class="note">Each factor is a proportion of whatever distance you have reached, not a fixed
    number of metres, so they compound. Dry grass and a 1000 ft elevation together are
    1.20 &#215; 1.10 = <b>1.32</b>, not 1.30. Getting this wrong is the single most common
    performance mistake, and it errs on the short side every time — which is the dangerous
    direction. These figures are a rough check on top of the POH graph, never a substitute for it.</div>`);
}

/* ============================ FLIGHT LOG ============================ */
/* A simple logbook, plus the thing that makes it worth keeping here: progress
   against the PPL(A) experience requirements in FCL.210.A, which the app already
   quotes. Distances come from the bundled airfield coordinates. */

const NM_PER_KM = 0.539957;
function haversineNM(a, b) {
  const R = 3440.065, r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
/** ICAO codes of a flight, in order, ignoring anything we do not know. */
function legs(f) {
  return [f.from].concat((f.via || '').split(/[,\s]+/)).concat([f.to])
    .map(x => (x || '').trim().toUpperCase()).filter(Boolean)
    .filter((v, i, a) => i === 0 || v !== a[i - 1]);
}
function routeNM(f) {
  const pts = legs(f).map(afByCode).filter(Boolean).map(a => [a[3], a[4]]);
  let d = 0;
  for (let i = 1; i < pts.length; i++) d += haversineNM(pts[i - 1], pts[i]);
  return d;
}
const hrs = v => (Math.round((+v || 0) * 10) / 10);
const fTotal = f => hrs((+f.dual || 0) + (+f.p1 || 0));
const isSolo = f => (+f.p1 || 0) > 0 && (+f.dual || 0) === 0;
const isXC = f => legs(f).length > 1;

/** Totals and PPL(A) requirement progress. */
function logStats() {
  const F = S.flights || [];
  const t = { n: F.length, total: 0, dual: 0, p1: 0, solo: 0, soloXC: 0, ldg: 0, nm: 0,
              qxc: null, longest: null, types: {}, regs: {}, fields: {} };
  F.forEach(f => {
    const h = fTotal(f), d = routeNM(f);
    t.total += h; t.dual += (+f.dual || 0); t.p1 += (+f.p1 || 0);
    t.ldg += (+f.ldg || 0); t.nm += d;
    if (isSolo(f)) { t.solo += (+f.p1 || 0); if (isXC(f)) t.soloXC += (+f.p1 || 0); }
    if (f.type) t.types[f.type] = hrs((t.types[f.type] || 0) + h);
    if (f.reg) {
      const r = t.regs[f.reg] || (t.regs[f.reg] = { h: 0, n: 0, type: f.type || '' });
      r.h = hrs(r.h + h); r.n++; if (!r.type && f.type) r.type = f.type;
    }
    legs(f).forEach(c => t.fields[c] = (t.fields[c] || 0) + 1);
    if (!t.longest || d > routeNM(t.longest)) t.longest = f;
    // the qualifying cross-country: solo, 270 km / 150 NM, landings away
    if (isSolo(f) && d >= 150 && legs(f).length >= 3) {
      if (!t.qxc || d > routeNM(t.qxc)) t.qxc = f;
    }
  });
  ['total', 'dual', 'p1', 'solo', 'soloXC'].forEach(k => t[k] = hrs(t[k]));
  t.nm = Math.round(t.nm);
  t.nFields = Object.keys(t.fields).length;
  return t;
}

/* ---- the map ---- */

function bbox(pts, pad) {
  let a = 90, b = -90, c = 180, d = -180;
  pts.forEach(p => { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); });
  const dy = Math.max(b - a, 0.6) * pad, dx = Math.max(d - c, 0.9) * pad;
  return [a - dy, b + dy, c - dx, d + dx];
}

/**
 * Route map. Equirectangular with an x scale of cos(mid latitude), which keeps
 * shapes honest over a country-sized area without needing a projection library.
 */
function routeMap(flights, homeCode, h) {
  const pts = [];
  flights.forEach(f => legs(f).map(afByCode).filter(Boolean).forEach(a => pts.push([a[3], a[4]])));
  const home = afByCode(homeCode);
  if (home) pts.push([home[3], home[4]]);
  if (!pts.length) return '';

  const [la0, la1, lo0, lo1] = bbox(pts, 0.35);
  const midLat = (la0 + la1) / 2, kx = Math.cos(midLat * Math.PI / 180);
  const W = 640, H = h || 380;
  const spanX = (lo1 - lo0) * kx, spanY = (la1 - la0);
  const sc = Math.min(W / spanX, H / spanY);
  const ox = (W - spanX * sc) / 2, oy = (H - spanY * sc) / 2;
  const X = lon => ox + (lon - lo0) * kx * sc;
  const Y = lat => oy + (la1 - lat) * sc;

  // detailed coastline when the whole view sits inside the British Isles
  const inUK = lo0 > -12 && lo1 < 4 && la0 > 48 && la1 < 62;
  const rings = (inUK && window.COAST_UK) ? window.COAST_UK : (window.COAST || []);
  const land = rings.map(r => {
    const inside = r.some(p => p[1] > la0 - 6 && p[1] < la1 + 6 && p[0] > lo0 - 8 && p[0] < lo1 + 8);
    if (!inside) return '';
    return '<path class="land" d="M' + r.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L') + 'Z"/>';
  }).join('');

  const routes = flights.map(f => {
    const p = legs(f).map(afByCode).filter(Boolean);
    if (p.length < 2) return '';
    return '<path class="route" d="M' + p.map(a => X(a[4]).toFixed(1) + ' ' + Y(a[3]).toFixed(1)).join('L') + '"/>';
  }).join('');

  const visits = {};
  flights.forEach(f => legs(f).forEach(c => visits[c] = (visits[c] || 0) + 1));
  if (homeCode) visits[homeCode] = visits[homeCode] || 1;
  const dots = Object.keys(visits).map(c => {
    const a = afByCode(c); if (!a) return '';
    const r = Math.min(5.5, 2.4 + Math.log2(visits[c] + 1));
    const isHome = c === homeCode;
    return `<circle class="${isHome ? 'home' : 'fld'}" cx="${X(a[4]).toFixed(1)}" cy="${Y(a[3]).toFixed(1)}" r="${r.toFixed(1)}"/>
      <text x="${(X(a[4]) + r + 3).toFixed(1)}" y="${(Y(a[3]) + 3).toFixed(1)}">${esc(c)}</text>`;
  }).join('');

  return `<svg class="map" viewBox="0 0 ${W} ${H}" role="img"
    aria-label="Map of the aerodromes you have flown between">
    ${land}${routes}${dots}</svg>`;
}

/* ---------------- detailed map layer ----------------
   The SVG map above stays the default fallback: a few kB, themed with the app,
   and it still draws with no signal, which is the whole reason the service worker
   exists. On top of it sits a real basemap from OpenFreeMap — OpenStreetMap
   vector tiles served free, with no key, no account and no billing, drawn by
   MapLibre GL. It is a few hundred kB from a CDN and the tiles are cross-origin,
   so it needs a connection; anything that goes wrong falls straight back to the
   SVG. */

const MAPLIBRE_VER = '5.24.0';   // pinned: a style/API break should not reach the app silently
const OFM_STYLE = dark => 'https://tiles.openfreemap.org/styles/' + (dark ? 'fiord' : 'positron');

let ML = null;        // the loader promise, created once
let ML_BAD = '';      // set once loading has failed, so we stop retrying every render
const mapOn = () => !ML_BAD && navigator.onLine;

function loadMapLibre() {
  if (ML) return ML;
  ML = new Promise((ok, bad) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://unpkg.com/maplibre-gl@' + MAPLIBRE_VER + '/dist/maplibre-gl.css';
    document.head.appendChild(css);
    const el = document.createElement('script');
    el.src = 'https://unpkg.com/maplibre-gl@' + MAPLIBRE_VER + '/dist/maplibre-gl.js';
    el.async = true;
    el.onload = () => window.maplibregl ? ok(window.maplibregl) : bad(new Error('no maplibregl'));
    el.onerror = () => bad(new Error('map library did not load'));
    document.head.appendChild(el);
  });
  return ML;
}

const isDark = () => (P.theme === 'dark') ||
  (!P.theme && matchMedia('(prefers-color-scheme: dark)').matches);

/** Draw the same routes and airfields onto a real basemap. */
function drawDetail(el, ml, flights, homeCode) {
  const dark = isDark();
  const map = new ml.Map({
    container: el, style: OFM_STYLE(dark),
    dragRotate: false, pitchWithRotate: false, touchZoomRotate: true,
    attributionControl: { compact: true }
  });
  map.touchZoomRotate.disableRotation();
  map.addControl(new ml.NavigationControl({ showCompass: false }), 'top-left');
  // OpenStreetMap data is ODbL: the credit has to stay. Collapse it to the small
  // (i) instead, which is what compact mode is for.
  map.on('load', () => {
    const a = el.querySelector('.maplibregl-ctrl-attrib');
    if (a) a.classList.remove('maplibregl-compact-show');
  });

  const at = a => [a[4], a[3]];                       // MapLibre wants [lon, lat]
  const lines = [], seen = {}, bounds = new ml.LngLatBounds();

  flights.forEach(f => {
    const p = legs(f).map(afByCode).filter(Boolean);
    if (p.length < 2) return;
    lines.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: p.map(at) } });
  });
  flights.forEach(f => legs(f).forEach(c => seen[c] = (seen[c] || 0) + 1));
  if (homeCode) seen[homeCode] = seen[homeCode] || 1;

  map.on('load', () => {
    map.addSource('routes', { type: 'geojson',
      data: { type: 'FeatureCollection', features: lines } });
    // a casing under the line, so it stays readable over any tile colour
    map.addLayer({ id: 'route-case', type: 'line', source: 'routes',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': dark ? '#000000' : '#ffffff',
               'line-opacity': .55, 'line-width': 6 } });
    map.addLayer({ id: 'route', type: 'line', source: 'routes',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': dark ? '#4da3ff' : '#007aff', 'line-width': 2.4 } });
  });

  // HTML markers rather than symbol layers: no dependency on the style's glyphs,
  // and the codes then match the app's own typography.
  Object.keys(seen).forEach(c => {
    const a = afByCode(c); if (!a) return;
    bounds.extend(at(a));
    const n = document.createElement('div');
    n.className = 'mpin' + (c === homeCode ? ' home' : '');
    n.innerHTML = '<i></i><span>' + esc(c) + '</span>';
    n.title = c + ' \u2014 ' + a[1];
    new ml.Marker({ element: n, anchor: 'center' }).setLngLat(at(a)).addTo(map);
  });

  if (bounds.isEmpty()) map.jumpTo({ center: [-2.5, 54], zoom: 4.6 });
  else if (Object.keys(seen).length === 1) map.jumpTo({ center: bounds.getCenter(), zoom: 9.5 });
  else map.fitBounds(bounds, { padding: 42, animate: false, maxZoom: 11 });
}

/**
 * Emit a map frame. The SVG renders immediately so there is never a blank box,
 * then the basemap is swapped in over it if it is switched on and actually loads.
 */
function mapFrame(flights, homeCode, h) {
  const svg = routeMap(flights, homeCode, h);
  if (!svg) return '';
  const id = 'mf' + (mapFrame.n = (mapFrame.n || 0) + 1);
  MAP_PENDING.push({ id: id, flights: flights, home: homeCode, h: h });
  return `<div class="mapwrap" id="${id}" style="margin-top:12px">${svg}</div>`;
}

const MAP_PENDING = [];

/** Run after render(): upgrade any frames that asked for Google, and wire the switch. */
function mountMaps() {
  const jobs = MAP_PENDING.splice(0);
  if (!mapOn()) {
    if (jobs.length) note(jobs[0].id, ML_BAD || 'No connection \u2014 showing the built-in map.');
    return;
  }
  jobs.forEach(j => {
    const wrap = $('#' + j.id); if (!wrap) return;
    loadMapLibre().then(ml => {
      const svg = wrap.querySelector('svg.map'); if (!svg) return;
      const el = document.createElement('div');
      el.className = 'dmap';
      el.style.height = Math.round((j.h || 300) * 0.62) + 'px';
      svg.replaceWith(el);
      drawDetail(el, ml, j.flights, j.home);
    }).catch(() => {
      // CDN blocked, tiles unreachable, or offline — the SVG is already on screen
      ML = null;
      ML_BAD = 'Detailed map could not load — showing the built-in map.';
      note(j.id, ML_BAD);
    });
  });

  function note(id, msg) {
    const w = $('#' + id);
    if (w && !w.querySelector('.mapnote')) {
      w.insertAdjacentHTML('beforeend', '<div class="mapnote">' + esc(msg) + '</div>');
    }
  }
}

/* ---- views ---- */

VIEWS.log = function () {
  navbar('Flight log', '');
  const F = (S.flights || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const t = logStats();

  html(`<div class="hd" style="padding-top:14px"><h1 class="vt">Flight log</h1>
    <div class="sub">${t.n} flight${t.n === 1 ? '' : 's'} · ${t.total.toFixed(1)} hours total</div></div>`);

  if (F.length) {
    html(mapFrame(F, S.field, 300));
    html(`<div class="big2" style="margin-top:12px">
      <div class="s"><div class="v">${t.total.toFixed(1)}</div><div class="l">Total hours</div></div>
      <div class="s"><div class="v">${t.p1.toFixed(1)}</div><div class="l">As P1</div></div>
      <div class="s"><div class="v">${t.ldg}</div><div class="l">Landings</div></div>
    </div>`);
  }

  html(`<button class="btn" style="margin-top:14px" id="addF">Log a flight</button>`);
  $('#addF').onclick = () => go('logedit', { id: null });

  // --- PPL(A) requirement progress
  const reqs = [
    ['Total flight time', t.total, 40, 'hours', 'FCL.210.A(a) — 35 on an approved ATO course'],
    ['Supervised solo', t.solo, 10, 'hours', 'FCL.210.A(a)(2)'],
    ['Solo cross-country', t.soloXC, 5, 'hours', 'FCL.210.A(a)(2)']
  ];
  html('<h2 class="sec">Towards the PPL(A)</h2><div class="grp">' + reqs.map(([nm, have, need, unit, cite]) => {
    const pc = Math.min(100, Math.round(have / need * 100));
    const done = have >= need;
    return `<div class="req">
      <div class="tick" style="background:var(--${done ? 'green' : 'fill'});color:var(--${done ? 'x' : 'tx3'})">${done ? '&#10003;' : ''}</div>
      <div class="rn"><b>${nm}</b><i>${cite}</i>
        <div class="pbar" style="margin-top:7px"><i style="width:${pc}%;background:var(--${done ? 'green' : 'blue'})"></i></div></div>
      <div class="logrow hrs"><span class="hrs">${have.toFixed(1)}<small>of ${need}</small></span></div>
    </div>`;
  }).join('') + `
    <div class="req">
      <div class="tick" style="background:var(--${t.qxc ? 'green' : 'fill'});color:#fff">${t.qxc ? '&#10003;' : ''}</div>
      <div class="rn"><b>Qualifying cross-country</b>
        <i>${t.qxc ? esc(legs(t.qxc).join(' → ')) + ' · ' + Math.round(routeNM(t.qxc)) + ' NM'
          : 'Solo, at least 270 km (150 NM), full-stop landings at two aerodromes other than departure'}</i></div>
    </div></div>`);
  html(`<div class="tiny" style="margin:8px 0 0 4px">Solo hours are flights logged with P1 time and
    no dual. Cross-country means the route has more than one aerodrome. Distances come from the
    bundled airfield coordinates — check them against your own planning.</div>`);

  // --- the flights
  if (!F.length) {
    html(`<div class="empty" style="padding-top:30px"><div class="em">&#9992;</div>
      <h3>No flights yet</h3><p>Log one and the map, totals and PPL progress fill in.</p></div>`);
    return;
  }
  html('<h2 class="sec">Flights</h2><div class="grp">' + F.map(f => {
    const nm = routeNM(f);
    return `<button class="row logrow" data-f="${esc(f.id)}">
      <div class="ic" style="--c:var(--${isSolo(f) ? 'green' : 'blue'})">${isSolo(f) ? 'S' : 'D'}</div>
      <div class="tx"><b>${esc(legs(f).join(' → ') || 'Local')}</b>
        <i>${f.date ? fmt(new Date(f.date + 'T00:00:00')) : 'No date'}${f.reg ? ' · ' + esc(f.reg) : ''}${f.type ? ' · ' + esc(f.type) : ''}${nm >= 1 ? ' · ' + Math.round(nm) + ' NM' : ''}</i></div>
      <span class="hrs">${fTotal(f).toFixed(1)}<small>${isSolo(f) ? 'solo' : 'dual'}</small></span>
      <div class="chev">&#8250;</div></button>`;
  }).join('') + '</div>');
  bind('[data-f]', e => go('logedit', { id: e.currentTarget.dataset.f }));
};

VIEWS.logedit = function (p) {
  const editing = !!p.id;
  const f = editing ? (S.flights || []).find(x => x.id === p.id) : null;
  if (editing && !f) { back(); return; }
  const v = f || { date: new Date().toISOString().slice(0, 10), type: '', reg: '',
                   from: S.field || '', via: '', to: S.field || '', dual: '', p1: '', ldg: 1, notes: '' };
  navbar(editing ? 'Edit flight' : 'Log a flight', '');

  const fld = (id, label, val, attrs, hint) => `<div class="fld">
    <label class="f" for="${id}">${label}</label>
    <input id="${id}" class="ti" value="${esc(val == null ? '' : String(val))}" ${attrs}>
    ${hint ? `<div class="tiny" style="margin-top:5px">${hint}</div>` : ''}</div>`;

  html(`<div class="card" style="margin-top:14px">
    ${fld('lfDate', 'Date', v.date, 'type="date"')}
    <div class="fld"><label class="f" for="lfFrom">From</label>
      <input id="lfFrom" class="ti" value="${esc(v.from)}" maxlength="28" autocapitalize="characters"
        spellcheck="false" placeholder="e.g. EGLM or White Waltham" style="text-transform:uppercase">
      <div id="lfFromFound" class="acfound" style="display:none"></div>
      <div id="lfFromList" class="aclist" style="display:none"></div></div>
    <div class="fld"><label class="f" for="lfVia">Via (optional)</label>
      <input id="lfVia" class="ti" value="${esc(v.via || '')}" maxlength="60" autocapitalize="characters"
        spellcheck="false" placeholder="Any stops, e.g. EGBJ EGHR" style="text-transform:uppercase">
      <div id="lfViaFound" class="acfound" style="display:none"></div>
      <div id="lfViaList" class="aclist" style="display:none"></div>
      <div class="tiny" style="margin-top:5px">Search and tap to add each stop in order.</div></div>
    <div class="fld"><label class="f" for="lfTo">To</label>
      <input id="lfTo" class="ti" value="${esc(v.to)}" maxlength="28" autocapitalize="characters"
        spellcheck="false" placeholder="e.g. EGTF or Fairoaks" style="text-transform:uppercase">
      <div id="lfToFound" class="acfound" style="display:none"></div>
      <div id="lfToList" class="aclist" style="display:none"></div></div>
  </div>
  <div class="card" style="margin-top:12px">
    ${fld('lfDual', 'Dual hours', v.dual, 'type="number" step="0.1" min="0" inputmode="decimal" placeholder="0.0"')}
    ${fld('lfP1', 'P1 hours', v.p1, 'type="number" step="0.1" min="0" inputmode="decimal" placeholder="0.0"', 'Includes supervised solo. Leave dual blank for a solo flight.')}
    ${fld('lfLdg', 'Landings', v.ldg, 'type="number" step="1" min="0" inputmode="numeric"')}
  </div>
  <div class="card" style="margin-top:12px">
    ${fld('lfType', 'Aircraft type', v.type, 'maxlength="24" placeholder="PA-28-161"')}
    ${fld('lfReg', 'Registration', v.reg, 'maxlength="10" autocapitalize="characters" spellcheck="false" placeholder="G-ABCD" style="text-transform:uppercase"')}
    ${fld('lfNotes', 'Notes', v.notes, 'maxlength="120" placeholder="Steep turns, PFLs"')}
  </div>
  <div id="lfCalc" class="note b" style="margin-top:12px"></div>
  <button class="btn" style="margin-top:12px" id="lfSave">${editing ? 'Save changes' : 'Add flight'}</button>
  ${editing ? '<button class="btn dgr sm" style="margin-top:10px" id="lfDel">Delete this flight</button>' : ''}`);

  wireAirfield('#lfFrom', '#lfFromList', '#lfFromFound', null);
  wireAirfield('#lfVia', '#lfViaList', '#lfViaFound', null, true);
  wireAirfield('#lfTo', '#lfToList', '#lfToFound', null);

  const read = () => ({
    id: v.id || ('f' + Date.now().toString(36)),
    date: $('#lfDate').value,
    from: $('#lfFrom').value.trim().toUpperCase(),
    via: $('#lfVia').value.trim().toUpperCase(),
    to: $('#lfTo').value.trim().toUpperCase(),
    dual: +$('#lfDual').value || 0, p1: +$('#lfP1').value || 0,
    ldg: +$('#lfLdg').value || 0,
    type: $('#lfType').value.trim(), reg: $('#lfReg').value.trim().toUpperCase(),
    notes: $('#lfNotes').value.trim()
  });
  const recalc = () => {
    const d = read(), nm = routeNM(d), tot = fTotal(d);
    $('#lfCalc').innerHTML = `<b>${tot.toFixed(1)} hours${isSolo(d) ? ' solo' : d.dual ? ' with an instructor' : ''}</b>`
      + (nm >= 1 ? Math.round(nm) + ' NM over ' + legs(d).length + ' aerodromes'
        + (isSolo(d) && nm >= 150 && legs(d).length >= 3 ? ' — counts as a qualifying cross-country' : '')
        : 'Add aerodromes to get a distance.');
  };
  ['lfFrom', 'lfVia', 'lfTo', 'lfDual', 'lfP1'].forEach(id =>
    $('#' + id).addEventListener('input', recalc));
  recalc();

  $('#lfSave').onclick = () => {
    const d = read();
    if (!d.date) { alertish('Give the flight a date.'); return; }
    if (!d.dual && !d.p1) { alertish('Log some dual or P1 time.'); return; }
    S.flights = S.flights || [];
    const i = S.flights.findIndex(x => x.id === d.id);
    if (i >= 0) S.flights[i] = d; else S.flights.push(d);
    save(); back();
    alertish(editing ? 'Flight updated.' : 'Flight logged.');
  };
  if ($('#lfDel')) $('#lfDel').onclick = () => askConfirm({
    title: 'Delete this flight?', body: 'It is removed from your log, totals and map.',
    yes: 'Delete', danger: true
  }, () => { S.flights = S.flights.filter(x => x.id !== v.id); save(); stack.pop(); render(); });
};

/* ============================ offline ============================ */

let SW_READY = false, SW_UPDATE = false;

function initOffline() {
  if (!('serviceWorker' in navigator)) return;
  // file:// has no service worker scope, and it is not needed there anyway
  if (location.protocol === 'file:') return;
  navigator.serviceWorker.register('sw.js').then(reg => {
    SW_READY = true;
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      if (!w) return;
      w.addEventListener('statechange', () => {
        // a new shell is waiting and an old one is already in control
        if (w.state === 'installed' && navigator.serviceWorker.controller) {
          SW_UPDATE = true;
          alertish('An update is ready — reopen the app to use it.');
        }
      });
    });
  }).catch(() => {});
}

/* ============================ init ============================ */

if (P.theme) document.documentElement.dataset.t = P.theme;
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => tab(b.dataset.v));
render();
initOffline();
