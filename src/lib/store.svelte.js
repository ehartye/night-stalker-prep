/** All app lives here, mirrored to localStorage. No server, no account. */
import { STANDARDS, STANDARD_BY_KEY } from './data/standards.js';
import { scoreTest } from './data/aft.js';

const KEY = 'night-stalker-prep/v1';

const EMPTY = {
	profile: {
		name: '',
		column: 'f',
		gates: { bct: '', ait: '', airborne: '', application: '', greenplatoon: '' }
	},
	log: [],
	aftTests: [],
	academic: {},
	study: {}
};

function load() {
	if (typeof localStorage === 'undefined') return structuredClone(EMPTY);
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return structuredClone(EMPTY);
		const parsed = JSON.parse(raw);
		return {
			...structuredClone(EMPTY),
			...parsed,
			profile: { ...EMPTY.profile, ...(parsed.profile ?? {}) , gates: { ...EMPTY.profile.gates, ...(parsed.profile?.gates ?? {}) } }
		};
	} catch {
		return structuredClone(EMPTY);
	}
}

export const app = $state(load());

let saveTimer;
export function persist() {
	if (typeof localStorage === 'undefined') return;
	clearTimeout(saveTimer);
	saveTimer = setTimeout(() => {
		localStorage.setItem(KEY, JSON.stringify(app));
	}, 150);
}

const id = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const today = () => new Date().toISOString().slice(0, 10);

// ---- log entries ---------------------------------------------------------

export function addEntry({ key, value, date = today(), note = '' }) {
	app.log.unshift({ id: id(), key, value, date, note });
	persist();
}

export function removeEntry(entryId) {
	const i = app.log.findIndex((e) => e.id === entryId);
	if (i >= 0) app.log.splice(i, 1);
	persist();
}

export function addAftTest({ entries, date = today() }) {
	const result = scoreTest(entries, app.profile.column);
	app.aftTests.unshift({ id: id(), date, entries, total: result.total, passes: result.passes });
	persist();
	return result;
}

export function removeAftTest(testId) {
	const i = app.aftTests.findIndex((t) => t.id === testId);
	if (i >= 0) app.aftTests.splice(i, 1);
	persist();
}

// ---- academic ------------------------------------------------------------

export function toggleAcademic(itemKey) {
	const current = app.academic[itemKey];
	app.academic[itemKey] = current?.done
		? { done: false, date: null }
		: { done: true, date: today() };
	persist();
}

// ---- derived -------------------------------------------------------------

/** Best recorded value for one standard, honouring its direction. */
export function bestFor(standardKey) {
	if (standardKey === 'aft_total') {
		if (!app.aftTests.length) return null;
		// Rescore rather than trust the total stored at save time — the scoring
		// column can change after the fact.
		return Math.max(...app.aftTests.map((t) => scoreTest(t.entries, app.profile.column).total));
	}
	const standard = STANDARD_BY_KEY.get(standardKey);
	if (!standard) return null;
	const values = app.log
		.filter((e) => e.key === standardKey)
		.map((e) => Number(e.value))
		.filter((v) => Number.isFinite(v));
	if (!values.length) return null;
	return standard.lowerIsBetter ? Math.min(...values) : Math.max(...values);
}

/** Every entry for one standard, oldest first — for the trend sparkline. */
export function historyFor(standardKey) {
	if (standardKey === 'aft_total') {
		return [...app.aftTests]
			.sort((a, b) => a.date.localeCompare(b.date))
			.map((t) => ({ date: t.date, value: scoreTest(t.entries, app.profile.column).total }));
	}
	return app.log
		.filter((e) => e.key === standardKey && Number.isFinite(Number(e.value)))
		.map((e) => ({ date: e.date, value: Number(e.value) }))
		.sort((a, b) => a.date.localeCompare(b.date));
}

/** Latest AFT result, rescored against the current column. */
export function latestAft() {
	if (!app.aftTests.length) return null;
	// Newest by test date, not by insertion order — a back-dated entry must not
	// become "latest" just because it was typed in last.
	const test = [...app.aftTests].sort((a, b) => b.date.localeCompare(a.date))[0];
	return { ...scoreTest(test.entries, app.profile.column), date: test.date, entries: test.entries };
}

/** Fraction of standards met, for the headline readout. */
export function readiness() {
	const tracked = STANDARDS.filter((s) => !s.staticCheck);
	let met = 0;
	let logged = 0;
	for (const s of tracked) {
		const value = bestFor(s.key);
		if (value === null) continue;
		logged += 1;
		const ok = s.lowerIsBetter ? value <= s.target : value >= s.target;
		if (ok) met += 1;
	}
	return { met, logged, total: tracked.length };
}

// ---- study -----------------------------------------------------------------

/** Leitner intervals in days, indexed by level. Level 5 is retired to review. */
const INTERVALS = [0, 1, 2, 4, 7, 14];
export const MASTERY_LEVEL = 4;

const dayNumber = (d = new Date()) => Math.floor(d.getTime() / 86400000);

/** Record an answer and move the item up or down its Leitner ladder. */
export function recordAnswer(itemId, correct) {
	const prior = app.study[itemId] ?? { level: 0, seen: 0, correct: 0, last: null };
	app.study[itemId] = {
		level: correct ? Math.min(5, prior.level + 1) : 0,
		seen: prior.seen + 1,
		correct: prior.correct + (correct ? 1 : 0),
		last: dayNumber()
	};
	persist();
}

export function studyRecord(itemId) {
	return app.study[itemId] ?? { level: 0, seen: 0, correct: 0, last: null };
}

/** An item is due when its interval has elapsed since it was last answered. */
export function isDue(itemId, today = dayNumber()) {
	const r = app.study[itemId];
	if (!r || r.last === null) return true;
	return today - r.last >= INTERVALS[r.level];
}

/**
 * True when a drill answer for this item has ever been wrong. Level resets to
 * zero on a miss, but `seen` and `correct` both keep counting, so their gap is
 * the memory of it — a card can be back at full mastery and still have a
 * history of catching you out, which is exactly what is worth practising.
 */
export function everMissed(itemId) {
	const r = app.study[itemId];
	return !!r && r.seen > r.correct;
}

/**
 * Build a drill session: unseen items first, then due items weakest-first.
 *
 * `blocks` scopes the pool — a single block key, an array of them, or null for
 * everything. `dueOnly` drops items that are neither new nor due, which is what
 * you want for a quick pass rather than a grind through material already known.
 * `missedOnly` narrows to items the drill has caught you on at least once.
 */
export function buildSession(
	allItems,
	size = 10,
	blocks = null,
	{ dueOnly = false, missedOnly = false } = {}
) {
	const keys = blocks == null ? null : Array.isArray(blocks) ? blocks : [blocks];
	let pool = keys?.length ? allItems.filter((i) => keys.includes(i.block)) : allItems;
	if (missedOnly) pool = pool.filter((i) => everMissed(i.id));
	const today = dayNumber();
	const unseen = pool.filter((i) => !app.study[i.id]);
	const due = pool
		.filter((i) => app.study[i.id] && isDue(i.id, today))
		.sort((a, b) => studyRecord(a.id).level - studyRecord(b.id).level);
	const rest = dueOnly
		? []
		: pool
				.filter((i) => app.study[i.id] && !isDue(i.id, today))
				.sort((a, b) => studyRecord(a.id).level - studyRecord(b.id).level);
	return [...unseen, ...due, ...rest].slice(0, size);
}

/** Mastery counts for one set of items. */
export function masteryOf(items) {
	let mastered = 0;
	let started = 0;
	for (const item of items) {
		const r = app.study[item.id];
		if (!r) continue;
		started += 1;
		if (r.level >= MASTERY_LEVEL) mastered += 1;
	}
	return { mastered, started, total: items.length };
}

export function resetStudy() {
	app.study = {};
	persist();
}

export function resetAll() {
	Object.assign(app, structuredClone(EMPTY));
	persist();
}

export function exportJson() {
	return JSON.stringify(app, null, 2);
}

export function importJson(text) {
	const parsed = JSON.parse(text);
	Object.assign(app, { ...structuredClone(EMPTY), ...parsed });
	persist();
}
