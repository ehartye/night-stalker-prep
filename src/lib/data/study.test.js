import { describe, it, expect } from 'vitest';
import {
	BLOCKS,
	ALL_ITEMS,
	GENERAL_ORDERS,
	SOLDIERS_CREED,
	ARMY_VALUES,
	CYCLE_OF_FUNCTION,
	TERRAIN,
	similarity,
	normalize
} from './study.js';

describe('content fidelity to the manuals', () => {
	it('holds the three general orders as printed in TRADOC Pam 600-4', () => {
		expect(GENERAL_ORDERS).toHaveLength(3);
		// The current pamphlet prints "all my duties", not "all of my duties".
		expect(GENERAL_ORDERS[1]).toContain('perform all my duties');
		expect(GENERAL_ORDERS[1]).not.toContain('all of my duties');
		// ...and "commander of relief", not "commander of the relief".
		expect(GENERAL_ORDERS[2]).toContain('commander of relief');
		expect(GENERAL_ORDERS[2]).not.toContain('commander of the relief');
	});

	it("keeps the guardian line many reproductions of the Soldier's Creed drop", () => {
		expect(SOLDIERS_CREED).toHaveLength(13);
		expect(SOLDIERS_CREED).toContain('I am a guardian of freedom and the American way of life.');
		expect(SOLDIERS_CREED[0]).toBe('I am an American Soldier.');
		expect(SOLDIERS_CREED.at(-1)).toBe('I am an American Soldier.');
	});

	it('spells LDRSHIP with the seven Army Values in order', () => {
		expect(ARMY_VALUES).toHaveLength(7);
		expect(ARMY_VALUES.map(([v]) => v[0]).join('')).toBe('LDRSHIP');
	});

	it('orders the eight phases of the rifle cycle of function', () => {
		expect(CYCLE_OF_FUNCTION).toEqual([
			'Feeding', 'Chambering', 'Locking', 'Firing',
			'Unlocking', 'Extracting', 'Ejecting', 'Cocking'
		]);
	});

	it('counts terrain features five / three / two', () => {
		expect(TERRAIN.major).toHaveLength(5);
		expect(TERRAIN.minor).toHaveLength(3);
		expect(TERRAIN.supplementary).toHaveLength(2);
		expect(TERRAIN.major.map((t) => t[0])).toEqual(['Hill', 'Saddle', 'Valley', 'Ridge', 'Depression']);
		expect(TERRAIN.minor.map((t) => t[0])).toEqual(['Draw', 'Spur', 'Cliff']);
	});
});

describe('item integrity', () => {
	it('gives every item a unique id', () => {
		const ids = ALL_ITEMS.map((i) => i.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('always includes the answer among the offered options', () => {
		for (const item of ALL_ITEMS.filter((i) => i.type === 'choice')) {
			expect(item.options, `${item.id} omits its own answer`).toContain(item.answer);
		}
	});

	it('offers at least three options on every choice item', () => {
		for (const item of ALL_ITEMS.filter((i) => i.type === 'choice')) {
			expect(item.options.length, item.id).toBeGreaterThanOrEqual(3);
		}
	});

	it('never repeats an option within one question', () => {
		for (const item of ALL_ITEMS.filter((i) => i.type === 'choice')) {
			expect(new Set(item.options).size, item.id).toBe(item.options.length);
		}
	});

	it('gives every item a prompt and an answer', () => {
		for (const item of ALL_ITEMS) {
			expect(item.prompt, item.id).toBeTruthy();
			expect(item.answer, item.id).toBeTruthy();
		}
	});

	it('includes the Phase 02 AIT block', () => {
		const ait = BLOCKS.find((b) => b.key === 'ait');
		expect(ait, 'AIT block missing from BLOCKS').toBeDefined();
		expect(ait.items.length).toBeGreaterThan(5);
		// The AFT goal rises 65 -> 70 between BCT and AIT; both are in the app.
		const goal = ait.items.find((i) => i.id === 'ait-aft-goal');
		expect(goal.answer).toBe('70 points');
	});

	it('covers every block', () => {
		for (const block of BLOCKS) {
			expect(block.items.length, `${block.key} has no items`).toBeGreaterThan(0);
			expect(block.learn.length, `${block.key} has no reading`).toBeGreaterThan(0);
		}
	});
});

describe('similarity', () => {
	it('scores an exact answer at 1', () => {
		expect(similarity(GENERAL_ORDERS[0], GENERAL_ORDERS[0])).toBe(1);
	});

	it('ignores case and punctuation', () => {
		expect(similarity('i will never quit', 'I will never quit.')).toBe(1);
	});

	it('scores a partial recall between 0 and 1', () => {
		const score = similarity(
			'I will guard everything within the limits of my post',
			GENERAL_ORDERS[0]
		);
		expect(score).toBeGreaterThan(0.4);
		expect(score).toBeLessThan(1);
	});

	it('scores an unrelated answer low', () => {
		expect(similarity('the quick brown fox', GENERAL_ORDERS[0])).toBeLessThan(0.3);
	});

	it('handles empty input', () => {
		expect(similarity('', GENERAL_ORDERS[0])).toBe(0);
	});
});

describe('normalize', () => {
	it('folds curly and straight apostrophes together', () => {
		expect(normalize('Soldier’s')).toBe(normalize("Soldier's"));
	});
});

describe('rank recognition', () => {
	const block = BLOCKS.find((b) => b.key === 'insignia');
	const sightItems = block.items.filter((i) => i.image);
	// Items are generated in rank order, so their position is the seniority order.
	const order = sightItems.map((i) => i.answer);

	it('shows a picture on every recognition item', () => {
		expect(sightItems.length).toBeGreaterThan(20);
		for (const item of sightItems) {
			expect(item.image, `${item.id} has no artwork`).toBeTruthy();
			expect(item.imageAlt, `${item.id} has no alt text`).toBeTruthy();
		}
	});

	it('draws wrong answers from adjacent ranks only', () => {
		for (const item of sightItems) {
			const at = order.indexOf(item.answer);
			for (const option of item.options) {
				if (option === item.answer) continue;
				const distance = Math.abs(order.indexOf(option) - at);
				expect(distance, `${item.id} offers a distant rank: ${option}`).toBeLessThanOrEqual(3);
			}
		}
	});

	it('teaches that E-1 wears nothing rather than omitting it', () => {
		const none = block.items.find((i) => i.id === 'ins-pvt-none');
		expect(none).toBeDefined();
		expect(none.image).toBeUndefined();
	});
});

describe('subdued rank block', () => {
	const block = BLOCKS.find((b) => b.key === 'subdued');

	it('shows photographs rather than the dress artwork', () => {
		const photos = block.items.filter((i) => i.image);
		expect(photos).toHaveLength(25);
		for (const item of photos) {
			expect(item.imageKind, `${item.id} is not marked a photo`).toBe('photo');
		}
	});

	it('teaches the colour translation rule, not just the pictures', () => {
		const gold = block.items.find((i) => i.id === 'ocp-rule-gold');
		const silver = block.items.find((i) => i.id === 'ocp-rule-silver');
		expect(gold.answer).toBe('Tan');
		expect(silver.answer).toBe('Black');
	});

	it('draws wrong answers from adjacent ranks only', () => {
		const sightItems = block.items.filter((i) => i.image);
		const order = sightItems.map((i) => i.answer);
		for (const item of sightItems) {
			const at = order.indexOf(item.answer);
			for (const option of item.options) {
				if (option === item.answer) continue;
				const distance = Math.abs(order.indexOf(option) - at);
				expect(distance, `${item.id} offers a distant rank: ${option}`).toBeLessThanOrEqual(3);
			}
		}
	});

	it('shows the blank E-1 patch, which is an answer rather than a gap', () => {
		// On OCP an E-1 wears a blank rank patch. Recognising blank as PVT is the
		// point, so it is drilled like any other card.
		const pvt = block.items.find((i) => i.id === 'ocp-PVT');
		expect(pvt?.image, 'PVT has no subdued artwork').toBeTruthy();
		expect(pvt.answer).toContain('(PVT)');
	});

	it('covers every rank, plus the candidate patch', () => {
		const shown = block.items.filter((i) => i.image).map((i) => i.answer);
		const want = [
			'PVT', 'PV2', 'PFC', 'SPC', 'CPL', 'SGT', 'SSG', 'SFC', 'MSG',
			'1SG', 'SGM', 'CSM', 'SMA', 'WOC', 'WO1', 'CW2', 'CW3', 'CW4', 'CW5',
			'2LT', '1LT', 'CPT', 'MAJ', 'LTC', 'COL'
		];
		for (const abbr of want) {
			expect(
				shown.some((n) => n.endsWith(`(${abbr})`)),
				`${abbr} has no subdued artwork`
			).toBe(true);
		}
	});

	it('places the candidate patch next to the warrant ranks it precedes', () => {
		// Its distractors are WO1 and the chiefs, so it has to sit beside them or
		// the adjacency rule below would flag it.
		const order = block.items.filter((i) => i.image).map((i) => i.answer);
		expect(order.indexOf('Warrant Officer 1 (WO1)') - order.indexOf('Warrant Officer Candidate (WOC)')).toBe(1);
	});
});
