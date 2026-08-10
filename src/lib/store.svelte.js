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
	academic: {}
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
