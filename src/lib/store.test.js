import { describe, it, expect, beforeEach } from 'vitest';
import { app, buildSession, recordAnswer, everMissed } from './store.svelte.js';
import { ALL_ITEMS, BLOCKS } from './data/study.js';

const keyOf = (n) => BLOCKS[n].key;

describe('buildSession scoping', () => {
	beforeEach(() => {
		app.study = {};
	});

	it('returns everything when no pool is given', () => {
		expect(buildSession(ALL_ITEMS, 9999).length).toBe(ALL_ITEMS.length);
	});

	it('still accepts a single block key, as the drill passes it', () => {
		const key = keyOf(0);
		const session = buildSession(ALL_ITEMS, 9999, key);
		expect(session.length).toBeGreaterThan(0);
		expect(session.every((i) => i.block === key)).toBe(true);
	});

	it('draws from several pools at once', () => {
		const keys = [keyOf(0), keyOf(2)];
		const session = buildSession(ALL_ITEMS, 9999, keys);
		expect(session.every((i) => keys.includes(i.block))).toBe(true);
		// Both pools actually contribute, rather than one silently winning.
		for (const key of keys) {
			expect(session.some((i) => i.block === key), `${key} contributed nothing`).toBe(true);
		}
	});

	it('treats an empty pool list as no filter rather than an empty deck', () => {
		// A deck of zero would be a dead end in the UI; everything is the safer read.
		expect(buildSession(ALL_ITEMS, 9999, []).length).toBe(ALL_ITEMS.length);
	});

	it('honours the size cap', () => {
		expect(buildSession(ALL_ITEMS, 7).length).toBe(7);
	});

	it('puts unseen items before ones already answered', () => {
		const first = ALL_ITEMS[0];
		recordAnswer(first.id, true);
		const session = buildSession(ALL_ITEMS, 9999);
		expect(session[0].id).not.toBe(first.id);
	});

	it('drops answered-and-not-yet-due items when dueOnly is set', () => {
		const target = ALL_ITEMS[0];
		recordAnswer(target.id, true); // level 1 — not due again until tomorrow
		const session = buildSession(ALL_ITEMS, 9999, null, { dueOnly: true });
		expect(session.some((i) => i.id === target.id)).toBe(false);
		expect(session.length).toBe(ALL_ITEMS.length - 1);
	});

	it('keeps a missed item available immediately, since level 0 is due at once', () => {
		const target = ALL_ITEMS[0];
		recordAnswer(target.id, false);
		const session = buildSession(ALL_ITEMS, 9999, null, { dueOnly: true });
		expect(session.some((i) => i.id === target.id)).toBe(true);
	});
});

describe('missed questions as a practice pool', () => {
	beforeEach(() => {
		app.study = {};
	});

	it('counts nothing as missed before anything is answered', () => {
		expect(buildSession(ALL_ITEMS, 9999, null, { missedOnly: true })).toEqual([]);
	});

	it('remembers a wrong answer', () => {
		const target = ALL_ITEMS[0];
		recordAnswer(target.id, false);
		expect(everMissed(target.id)).toBe(true);
		const session = buildSession(ALL_ITEMS, 9999, null, { missedOnly: true });
		expect(session.map((i) => i.id)).toEqual([target.id]);
	});

	it('does not treat a clean answer as missed', () => {
		const target = ALL_ITEMS[0];
		recordAnswer(target.id, true);
		expect(everMissed(target.id)).toBe(false);
		expect(buildSession(ALL_ITEMS, 9999, null, { missedOnly: true })).toEqual([]);
	});

	it('keeps a card that was missed once and then learned', () => {
		// The whole point: recovering to full mastery should not erase the history
		// of having been caught out, because that is what is worth practising.
		const target = ALL_ITEMS[0];
		recordAnswer(target.id, false);
		recordAnswer(target.id, true);
		recordAnswer(target.id, true);
		expect(everMissed(target.id)).toBe(true);
		expect(buildSession(ALL_ITEMS, 9999, null, { missedOnly: true }).map((i) => i.id)).toEqual([
			target.id
		]);
	});

	it('narrows to the chosen pools as well', () => {
		const a = ALL_ITEMS[0];
		const other = ALL_ITEMS.find((i) => i.block !== a.block);
		recordAnswer(a.id, false);
		recordAnswer(other.id, false);
		const session = buildSession(ALL_ITEMS, 9999, [a.block], { missedOnly: true });
		expect(session.map((i) => i.id)).toEqual([a.id]);
	});
});
