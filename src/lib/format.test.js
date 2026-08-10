import { describe, it, expect } from 'vitest';
import { parseTime, formatTime, formatDelta, pacePerMile } from './format.js';

describe('parseTime', () => {
	it('parses mm:ss into seconds', () => {
		expect(parseTime('16:00')).toBe(960);
		expect(parseTime('1:29')).toBe(89);
		expect(parseTime('0:45')).toBe(45);
	});

	it('parses h:mm:ss into seconds', () => {
		expect(parseTime('2:00:00')).toBe(7200);
		expect(parseTime('1:03:30')).toBe(3810);
	});

	it('treats a bare number as seconds', () => {
		expect(parseTime('90')).toBe(90);
	});

	it('returns null for anything it cannot read', () => {
		expect(parseTime('')).toBe(null);
		expect(parseTime('abc')).toBe(null);
		expect(parseTime(null)).toBe(null);
		expect(parseTime('12:xy')).toBe(null);
	});
});

describe('formatTime', () => {
	it('renders under an hour as mm:ss', () => {
		expect(formatTime(960)).toBe('16:00');
		expect(formatTime(89)).toBe('1:29');
	});

	it('renders an hour or more as h:mm:ss', () => {
		expect(formatTime(7200)).toBe('2:00:00');
		expect(formatTime(3810)).toBe('1:03:30');
	});

	it('round-trips with parseTime', () => {
		for (const s of ['16:00', '1:29', '2:00:00', '22:55']) {
			expect(formatTime(parseTime(s))).toBe(s);
		}
	});
});

describe('formatDelta', () => {
	it('signs a time delta and reads in the direction of improvement', () => {
		expect(formatDelta(-45, 'time')).toBe('-0:45');
		expect(formatDelta(45, 'time')).toBe('+0:45');
	});

	it('signs a count delta', () => {
		expect(formatDelta(6, 'count')).toBe('+6');
		expect(formatDelta(-3, 'count')).toBe('-3');
	});

	it('renders zero without a sign', () => {
		expect(formatDelta(0, 'count')).toBe('0');
		expect(formatDelta(0, 'time')).toBe('0:00');
	});
});

describe('pacePerMile', () => {
	it('divides total seconds by distance', () => {
		expect(pacePerMile(2160, 4)).toBe(540); // 36:00 over 4 miles = 9:00/mi
		expect(pacePerMile(3600, 4)).toBe(900); // 1:00:00 over 4 miles = 15:00/mi
	});

	it('returns null when distance is missing or zero', () => {
		expect(pacePerMile(2160, 0)).toBe(null);
		expect(pacePerMile(null, 4)).toBe(null);
	});
});
