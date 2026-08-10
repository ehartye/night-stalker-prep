/**
 * Army Fitness Test scoring, age band 17-21.
 *
 * Point tables transcribed from the official "Army Fitness Test Score Tables"
 * PDF (approved 15 May 2025, effective 1 June 2025), linked from army.mil/aft.
 * Column "f" is the female general-standard column; column "mc" is the
 * male / sex-neutral-combat column.
 *
 * Table rows are [points, mcValue, fValue]; a null means the table prints "---"
 * at that point value, i.e. no distinct performance maps to it.
 */
import TABLE from './aft-table.json';
import { parseTime } from '../format.js';

export const GENERAL_STANDARD = 300;
export const COMBAT_STANDARD = 350;
export const EVENT_MINIMUM = 60;

export const AFT_EVENTS = [
	{
		key: 'MDL',
		name: '3-Rep Max Deadlift',
		unit: 'lb',
		kind: 'count',
		lowerIsBetter: false,
		hint: '60-lb hex bar. Three continuous reps at the same weight.'
	},
	{
		key: 'HRP',
		name: 'Hand-Release Push-up',
		unit: 'reps',
		kind: 'count',
		lowerIsBetter: false,
		hint: 'Two minutes. Full T-position hand release every rep.'
	},
	{
		key: 'SDC',
		name: 'Sprint-Drag-Carry',
		unit: 'mm:ss',
		kind: 'time',
		lowerIsBetter: true,
		hint: '5 x 50 m: sprint, 90-lb sled drag, lateral, 2 x 40-lb carry, sprint.'
	},
	{
		key: 'PLK',
		name: 'Plank',
		unit: 'mm:ss',
		kind: 'time',
		lowerIsBetter: false,
		hint: 'Straight line, head to heels. Scored the same for every column.'
	},
	{
		key: '2MR',
		name: 'Two-Mile Run',
		unit: 'mm:ss',
		kind: 'time',
		lowerIsBetter: true,
		hint: 'Improved surface. Not unimproved terrain.'
	}
];

const EVENT_BY_KEY = new Map(AFT_EVENTS.map((e) => [e.key, e]));

/** Turn a raw entry into the number the table is indexed by. */
function normalize(event, raw) {
	if (raw === null || raw === undefined || raw === '') return null;
	if (event.kind === 'time') return parseTime(raw);
	const n = Number(raw);
	return Number.isFinite(n) ? n : null;
}

/**
 * Points for one event, 0-100.
 * @param {string} key one of MDL, HRP, SDC, PLK, 2MR
 * @param {string|number} raw the performance as entered
 * @param {'f'|'mc'} column which scoring column to read
 * @returns {number|null} points, or null if there is nothing to score
 */
export function scoreEvent(key, raw, column = 'f') {
	const event = EVENT_BY_KEY.get(key);
	const rows = TABLE[key];
	if (!event || !rows) return null;

	const value = normalize(event, raw);
	if (value === null) return null;

	const index = column === 'mc' ? 1 : 2;
	// A longer plank and a heavier deadlift are better; a faster time is better.
	const meets = (required) =>
		event.lowerIsBetter ? value <= required : value >= required;

	let best = 0;
	for (const row of rows) {
		const printed = row[index];
		if (printed === null) continue;
		const required = event.kind === 'time' ? parseTime(printed) : Number(printed);
		if (required === null) continue;
		if (meets(required) && row[0] > best) best = row[0];
	}
	return best;
}

/**
 * Score a whole test.
 * @param {Record<string, string|number>} entries raw values keyed by event
 * @param {'f'|'mc'} column
 * @param {{combat?: boolean}} options
 */
export function scoreTest(entries = {}, column = 'f', options = {}) {
	const standard = options.combat ? COMBAT_STANDARD : GENERAL_STANDARD;
	const events = {};
	const eventsBelowMinimum = [];
	let total = 0;
	let scored = 0;

	for (const event of AFT_EVENTS) {
		const points = scoreEvent(event.key, entries[event.key], column);
		events[event.key] = points;
		if (points === null) continue;
		scored += 1;
		total += points;
		if (points < EVENT_MINIMUM) eventsBelowMinimum.push(event.key);
	}

	const complete = scored === AFT_EVENTS.length;
	return {
		events,
		total,
		standard,
		complete,
		eventsBelowMinimum,
		passes: complete && total >= standard && eventsBelowMinimum.length === 0
	};
}

/** The performance that earns a given point value, for the target rows on the ladder. */
export function performanceFor(key, points, column = 'f') {
	const rows = TABLE[key];
	if (!rows) return null;
	const index = column === 'mc' ? 1 : 2;
	const exact = rows.find((r) => r[0] === points && r[index] !== null);
	if (exact) return exact[index];
	// The table prints "---" at this point value; fall back to the next row that
	// is at least as demanding, so a target is never reported as easier than it is.
	const candidates = rows
		.filter((r) => r[index] !== null && r[0] >= points)
		.sort((a, b) => a[0] - b[0]);
	return candidates.length ? candidates[0][index] : null;
}
