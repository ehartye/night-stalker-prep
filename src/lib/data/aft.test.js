import { describe, it, expect } from 'vitest';
import { scoreEvent, scoreTest, AFT_EVENTS, GENERAL_STANDARD, COMBAT_STANDARD } from './aft.js';

// Anchors read directly from the official AFT Score Tables PDF
// (approved 15 May 2025, effective 1 June 2025), age band 17-21.
describe('scoreEvent — female general-standard column, age 17-21', () => {
	it('scores the deadlift off the published table', () => {
		expect(scoreEvent('MDL', 220, 'f')).toBe(100);
		expect(scoreEvent('MDL', 150, 'f')).toBe(80);
		expect(scoreEvent('MDL', 120, 'f')).toBe(60);
		expect(scoreEvent('MDL', 60, 'f')).toBe(0);
	});

	it('scores hand-release push-ups off the published table', () => {
		expect(scoreEvent('HRP', 53, 'f')).toBe(100);
		expect(scoreEvent('HRP', 23, 'f')).toBe(80);
		expect(scoreEvent('HRP', 11, 'f')).toBe(60);
	});

	it('scores the timed events, where lower is better', () => {
		expect(scoreEvent('2MR', '16:00', 'f')).toBe(100);
		expect(scoreEvent('2MR', '19:30', 'f')).toBe(80);
		expect(scoreEvent('2MR', '22:55', 'f')).toBe(60);
		expect(scoreEvent('SDC', '1:55', 'f')).toBe(100);
		expect(scoreEvent('PLK', '3:40', 'f')).toBe(100);
		expect(scoreEvent('PLK', '1:30', 'f')).toBe(60);
	});

	it('scores the combat column separately', () => {
		expect(scoreEvent('MDL', 340, 'mc')).toBe(100);
		expect(scoreEvent('MDL', 150, 'mc')).toBe(60);
		expect(scoreEvent('2MR', '13:22', 'mc')).toBe(100);
		expect(scoreEvent('2MR', '19:57', 'mc')).toBe(60);
	});
});

describe('scoreEvent — boundaries', () => {
	it('caps at 100 for performance beyond the table', () => {
		expect(scoreEvent('MDL', 500, 'f')).toBe(100);
		expect(scoreEvent('2MR', '10:00', 'f')).toBe(100);
	});

	it('gives 0 for performance below the bottom row', () => {
		expect(scoreEvent('MDL', 40, 'f')).toBe(0);
		expect(scoreEvent('2MR', '30:00', 'f')).toBe(0);
	});

	it('awards the lower point value between two table rows', () => {
		// Female MDL: 150 lb is 80 points, 160 lb is 84. 155 is still 80.
		expect(scoreEvent('MDL', 155, 'f')).toBe(80);
		// Female 2MR: 22:55 is 60 points. One second slower drops below it.
		expect(scoreEvent('2MR', '22:56', 'f')).toBeLessThan(60);
	});

	it('returns null when there is no entry to score', () => {
		expect(scoreEvent('MDL', null, 'f')).toBe(null);
		expect(scoreEvent('2MR', '', 'f')).toBe(null);
		expect(scoreEvent('NOPE', 100, 'f')).toBe(null);
	});
});

describe('scoreTest', () => {
	const maxOut = { MDL: 220, HRP: 53, SDC: '1:55', PLK: '3:40', '2MR': '16:00' };
	const bareMinimum = { MDL: 120, HRP: 11, SDC: '3:15', PLK: '1:30', '2MR': '22:55' };

	it('totals a perfect test at 500 and passes', () => {
		const r = scoreTest(maxOut, 'f');
		expect(r.total).toBe(500);
		expect(r.passes).toBe(true);
		expect(r.eventsBelowMinimum).toEqual([]);
	});

	it('totals the 60-point floor at 300 and passes the general standard', () => {
		const r = scoreTest(bareMinimum, 'f');
		expect(r.total).toBe(300);
		expect(r.passes).toBe(true);
		expect(r.standard).toBe(GENERAL_STANDARD);
	});

	it('fails when any single event is below 60 even if the total clears', () => {
		const r = scoreTest({ ...maxOut, PLK: '1:00' }, 'f');
		expect(r.total).toBeGreaterThanOrEqual(GENERAL_STANDARD);
		expect(r.passes).toBe(false);
		expect(r.eventsBelowMinimum).toContain('PLK');
	});

	it('holds the combat column to 350', () => {
		const r = scoreTest(bareMinimum, 'mc', { combat: true });
		expect(r.standard).toBe(COMBAT_STANDARD);
	});

	it('reports partial tests without inventing scores', () => {
		const r = scoreTest({ MDL: 220 }, 'f');
		expect(r.total).toBe(100);
		expect(r.complete).toBe(false);
		expect(r.passes).toBe(false);
	});
});

describe('AFT_EVENTS', () => {
	it('lists exactly the five events of record', () => {
		expect(AFT_EVENTS.map((e) => e.key)).toEqual(['MDL', 'HRP', 'SDC', 'PLK', '2MR']);
	});
});
