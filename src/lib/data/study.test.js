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
import { M4_PARTS } from './weapon.js';
import { BASIC_EQUIPMENT, equipmentImage } from './equipment.js';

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

describe('the ranks block', () => {
	const block = BLOCKS.find((b) => b.key === 'ranks');
	const dress = block.items.filter((i) => i.image && i.imageKind !== 'photo');
	const subdued = block.items.filter((i) => i.imageKind === 'photo');

	it('is the only rank block — the three were merged into one', () => {
		const rankish = BLOCKS.filter((b) => /rank|insignia|subdued/i.test(b.key + b.name));
		expect(rankish.map((b) => b.key)).toEqual(['ranks']);
	});

	it('keeps the table, the dress artwork and the OCP photographs together', () => {
		expect(block.items.some((i) => i.id.startsWith('rk-g-')), 'no pay grade items').toBe(true);
		expect(block.items.some((i) => i.id.startsWith('rk-r-')), 'no role items').toBe(true);
		expect(dress.length, 'no dress artwork').toBeGreaterThan(20);
		expect(subdued.length, 'no OCP photographs').toBeGreaterThan(20);
	});

	it('labels every picture for a screen reader', () => {
		for (const item of [...dress, ...subdued]) {
			expect(item.imageAlt, `${item.id} has no alt text`).toBeTruthy();
		}
	});

	it('teaches the colour translation rule, not just the pictures', () => {
		expect(block.items.find((i) => i.id === 'ocp-rule-gold').answer).toBe('Tan');
		expect(block.items.find((i) => i.id === 'ocp-rule-silver').answer).toBe('Black');
	});

	it('teaches that E-1 wears nothing, and shows its blank OCP patch', () => {
		const none = block.items.find((i) => i.id === 'ins-pvt-none');
		expect(none, 'the no-insignia question is gone').toBeDefined();
		expect(none.image).toBeUndefined();
		// The blank patch is an answer, not a gap.
		const pvt = block.items.find((i) => i.id === 'ocp-PVT');
		expect(pvt?.image, 'PVT has no subdued artwork').toBeTruthy();
	});

	for (const [label, set] of [
		['dress', 'ins-'],
		['OCP', 'ocp-']
	]) {
		it(`draws wrong answers from adjacent ranks only (${label})`, () => {
			const items = block.items.filter((i) => i.image && i.id.startsWith(set));
			const order = items.map((i) => i.answer);
			for (const item of items) {
				const at = order.indexOf(item.answer);
				for (const option of item.options) {
					if (option === item.answer) continue;
					const distance = Math.abs(order.indexOf(option) - at);
					expect(distance, `${item.id} offers a distant rank: ${option}`).toBeLessThanOrEqual(3);
				}
			}
		});
	}

	it('covers every rank in both dress and OCP, plus the candidate patch', () => {
		const want = [
			'PV2', 'PFC', 'SPC', 'CPL', 'SGT', 'SSG', 'SFC', 'MSG',
			'1SG', 'SGM', 'CSM', 'SMA', 'WOC', 'WO1', 'CW2', 'CW3', 'CW4', 'CW5',
			'2LT', '1LT', 'CPT', 'MAJ', 'LTC', 'COL', 'BG', 'MG', 'LTG', 'GEN', 'GA'
		];
		const inDress = dress.map((i) => i.answer);
		const inOcp = subdued.map((i) => i.answer);
		for (const abbr of want) {
			expect(inDress.some((n) => n.endsWith(`(${abbr})`)), `${abbr} has no dress artwork`).toBe(true);
			expect(inOcp.some((n) => n.endsWith(`(${abbr})`)), `${abbr} has no OCP artwork`).toBe(true);
		}
		// PVT is the exception in each direction: no dress device, blank OCP patch.
		expect(inDress.some((n) => n.endsWith('(PVT)'))).toBe(false);
		expect(inOcp.some((n) => n.endsWith('(PVT)'))).toBe(true);
	});

	it('does not ask for a pay grade it cannot answer', () => {
		// General of the Army sits above O-10 as a special wartime grade, so it has
		// no rung on the normal table and no pay-grade question.
		expect(block.items.find((i) => i.id === 'rk-g-GA')).toBeUndefined();
		expect(block.items.find((i) => i.id === 'rk-r-GA')).toBeDefined();
	});

	it('separates the two E-8s and the two E-9s by job', () => {
		const roleOf = (abbr) => block.items.find((i) => i.id === `rk-r-${abbr}`).prompt;
		// MSG and SGM run staff sections; 1SG and CSM are the command team.
		expect(roleOf('1SG')).toMatch(/compan/i);
		expect(roleOf('CSM')).toMatch(/commander/i);
		expect(roleOf('MSG')).not.toMatch(/compan/i);
		expect(roleOf('MSG')).not.toMatch(/brigade/i);
	});

	it('shows both pictures for a rank in the reading material', () => {
		const sgt = block.learn.find((r) => r.label.startsWith('SGT'));
		expect(sgt.images.length, 'SGT should carry dress and OCP art').toBe(2);
	});
});

describe('prompts stand alone as flashcards', () => {
	it('never asks a bare definition with no question attached', () => {
		for (const item of ALL_ITEMS) {
			const p = String(item.prompt);
			// A prompt that is only a statement gives a card reader nothing to answer.
			const asksSomething = /\?|^Which |^What |^Name |^State |^Put |^Whose |—/.test(p);
			expect(asksSomething, `${item.id} reads as a statement: "${p}"`).toBe(true);
		}
	});
});

describe('no question is asked twice with different answers', () => {
	it('has a unique prompt for every distinct answer', () => {
		const byPrompt = new Map();
		// Picture items share their wording on purpose — the image is the question,
		// so "Which rank is this?" is not ambiguous the way a repeated text prompt is.
		for (const item of ALL_ITEMS.filter((i) => !i.image)) {
			const key = String(item.prompt);
			const ans = Array.isArray(item.answer) ? item.answer.join('|') : String(item.answer);
			if (!byPrompt.has(key)) byPrompt.set(key, new Map());
			byPrompt.get(key).set(ans, item.id);
		}
		const clashes = [];
		for (const [prompt, answers] of byPrompt) {
			if (answers.size > 1) clashes.push(`"${prompt}" -> ${[...answers.values()].join(', ')}`);
		}
		expect(clashes, 'same question, different correct answers').toEqual([]);
	});
});

describe('unit patches and posts', () => {
	const block = BLOCKS.find((b) => b.key === 'patches');
	const sight = block.items.filter((i) => i.image);

	it('covers the active component divisions', () => {
		const shown = sight.map((i) => i.answer).join(' | ');
		for (const unit of [
			'1st Infantry', '2nd Infantry', '3rd Infantry', '4th Infantry', '7th Infantry',
			'10th Mountain', '25th Infantry', '1st Armored', '1st Cavalry', '11th Airborne',
			'82nd Airborne', '101st Airborne'
		]) {
			expect(shown, `${unit} Division is missing`).toContain(unit);
		}
	});

	it('covers the units on this particular pipeline', () => {
		const shown = sight.map((i) => i.answer).join(' | ');
		expect(shown).toContain('USASOC');
		expect(shown).toContain('ARSOAC');
		expect(shown).toContain('160th Special Operations Aviation Regiment');
	});

	it('pairs every unit with a post', () => {
		for (const item of sight) {
			const key = item.id.replace('pt-', '');
			expect(
				block.items.find((i) => i.id === `pt-post-${key}`),
				`${item.answer} has no post question`
			).toBeDefined();
		}
	});

	it('uses the post names restored in 2025, not the 2023 ones', () => {
		const posts = block.items
			.filter((i) => i.id.startsWith('pt-post-'))
			.flatMap((i) => i.options)
			.join(' | ');
		expect(posts, 'Fort Bragg should be current').toContain('Fort Bragg');
		expect(posts, 'Fort Hood should be current').toContain('Fort Hood');
		// The interim names belong only in the question about the renaming itself.
		expect(posts).not.toContain('Fort Liberty');
		expect(posts).not.toContain('Fort Cavazos');
	});

	it('does not claim the 160th has its own shoulder patch', () => {
		const q = block.items.find((i) => i.id === 'pt-160-patch');
		expect(q.answer).toBe('The USASOC patch');
	});

	it('labels every patch for a screen reader', () => {
		for (const item of sight) {
			expect(item.imageAlt, `${item.id} has no alt text`).toBeTruthy();
		}
	});
});

describe('the M4 / M16 block', () => {
	const block = BLOCKS.find((b) => b.key === 'rifle');

	it('teaches the parts as well as the cycle of function', () => {
		expect(block.items.some((i) => i.id.startsWith('wp-')), 'no parts items').toBe(true);
		expect(block.items.some((i) => i.id.startsWith('cf-')), 'lost the cycle items').toBe(true);
	});

	it('carries an explorable diagram', () => {
		expect(block.explorer).toBe('weapon');
	});

	it('places every hotspot inside the image', () => {
		for (const part of M4_PARTS) {
			const [x, y] = part.at;
			expect(x, `${part.key} x is off the image`).toBeGreaterThanOrEqual(0);
			expect(x, `${part.key} x is off the image`).toBeLessThanOrEqual(100);
			expect(y, `${part.key} y is off the image`).toBeGreaterThanOrEqual(0);
			expect(y, `${part.key} y is off the image`).toBeLessThanOrEqual(100);
		}
	});

	it('does not stack two hotspots on top of each other', () => {
		// Overlapping markers would be unclickable, and the reader could not tell
		// which one they hit.
		for (let i = 0; i < M4_PARTS.length; i++) {
			for (let j = i + 1; j < M4_PARTS.length; j++) {
				const a = M4_PARTS[i], b = M4_PARTS[j];
				const d = Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]);
				expect(d, `${a.key} and ${b.key} overlap`).toBeGreaterThan(4.5);
			}
		}
	});

	it('assigns every part to a receiver', () => {
		for (const part of M4_PARTS) {
			expect(['upper', 'lower'], `${part.key} has no receiver`).toContain(part.group);
		}
	});

	it('does not claim to teach what the manual does not cover', () => {
		// TC 3-22.9 defers the bolt carrier group internals and field stripping to
		// TM 9-1005-319-10, so neither should appear as a drilled fact.
		const text = JSON.stringify(block.items).toLowerCase();
		expect(text).not.toContain('cam pin');
		expect(text).not.toContain('firing pin retaining');
		expect(block.note.toLowerCase()).toContain('tm 9-1005-319-10');
	});
});

describe('basic equipment recognition', () => {
	const block = BLOCKS.find((b) => b.key === 'equipment');
	const sight = block.items.filter((i) => i.image);

	it('shows every piece of equipment that has a photograph', () => {
		expect(sight.length).toBe(BASIC_EQUIPMENT.filter((e) => equipmentImage(e.key)).length);
		expect(sight.length).toBeGreaterThan(12);
	});

	it('never offers a different class of thing as a wrong answer', () => {
		// A rifle offered against a photo of a tank answers itself.
		const kindOf = new Map(BASIC_EQUIPMENT.map((e) => [e.name, e.kind]));
		for (const item of sight) {
			const answerKind = kindOf.get(item.answer);
			for (const option of item.options) {
				expect(kindOf.get(option), `${item.id} mixes classes: ${option}`).toBe(answerKind);
			}
		}
	});

	it('labels every photograph for a screen reader', () => {
		for (const item of sight) {
			expect(item.imageAlt, `${item.id} has no alt text`).toBeTruthy();
		}
	});

	it('covers weapons, vehicles and aircraft', () => {
		const kinds = new Set(BASIC_EQUIPMENT.filter((e) => equipmentImage(e.key)).map((e) => e.kind));
		expect([...kinds].sort()).toEqual(['aircraft', 'vehicle', 'weapon']);
	});

	it('pairs every photograph with a question about what it is for', () => {
		for (const item of sight) {
			const key = item.id.replace('eq-', '');
			expect(
				block.items.find((i) => i.id === `eq-role-${key}`),
				`${item.answer} has no role question`
			).toBeDefined();
		}
	});
});

describe('the 160th aircraft and 15G block', () => {
	const block = BLOCKS.find((b) => b.key === 'soar');
	const sight = block.items.filter((i) => i.image);

	it('shows the regiment’s airframes', () => {
		const shown = sight.map((i) => i.answer).join(' | ');
		for (const a of ['MH-6M', 'AH-6M', 'MH-60M Black Hawk', 'MH-60M DAP', 'MH-47G']) {
			expect(shown, `${a} is missing`).toContain(a);
		}
	});

	it('teaches which airframe each variant is built from', () => {
		const base = block.items.find((i) => i.id === 'so-base-mh60m');
		expect(base.answer).toBe('UH-60');
		expect(block.items.find((i) => i.id === 'so-base-mh47g').answer).toBe('CH-47');
	});

	it('covers the structural vocabulary a 15G actually uses', () => {
		const text = JSON.stringify(block.items);
		for (const term of ['Stringer', 'Longeron', 'Bulkhead', 'Skin']) {
			expect(text, `${term} is missing`).toContain(term);
		}
	});

	it('covers the maintenance levels', () => {
		expect(block.items.find((i) => i.id === 'so-avum').answer).toContain('Aviation Unit Maintenance');
		expect(block.items.find((i) => i.id === 'so-avim').answer).toContain('Intermediate');
	});

	it('does not drill the fleet numbers, which are only secondary reporting', () => {
		// They belong in the reading material with a caveat, not as a fact to be
		// marked right or wrong.
		const text = JSON.stringify(block.items);
		expect(text).not.toMatch(/\b51\b|\b69\b|\b72\b/);
		expect(block.learn.some((r) => /approximate/i.test(r.body))).toBe(true);
	});

	it('offers only aircraft as wrong answers to an aircraft photograph', () => {
		for (const item of sight) {
			for (const option of item.options) {
				expect(option, `${item.id} offers a non-aircraft: ${option}`).toMatch(/MH-|AH-/);
			}
		}
	});
});
