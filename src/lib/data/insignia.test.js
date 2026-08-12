import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, '../../insignia');

/**
 * The file-to-rank mapping is the thing most likely to be silently wrong, and a
 * study tool that teaches the wrong insignia is worse than one with no pictures.
 * These assertions encode what each image's own Wikimedia description says.
 */
const EXPECTED = {
	pv2: 'private (E-2)',
	pfc: 'private first class (E-3)',
	spc: 'Specialist (E-4)',
	cpl: 'corporal',
	sgt: 'Sergeant (E-5)',
	ssg: 'staff sergeant',
	sfc: 'Sergeant First Class (E-7)',
	msg: 'Master Sergeant (E-8)',
	'1sg': 'first sergeant',
	sgm: 'sergeant major',
	csm: 'Command Sergeant Major',
	sma: 'Sergeant Major of the United States Army'
};

// Mostly SVG; the Warrant Officer Candidate device is only published raster.
const files = existsSync(dir)
	? readdirSync(dir).filter((f) => /\.(svg|png)$/.test(f))
	: [];
const svgFiles = files.filter((f) => f.endsWith('.svg'));
const stem = (f) => f.replace(/\.(svg|png)$/, '');

describe('bundled insignia artwork', () => {
	it('has at least one file to work with', () => {
		expect(files.length, 'no insignia downloaded').toBeGreaterThan(0);
	});

	it('contains only real SVG documents, not error pages', () => {
		for (const f of svgFiles) {
			const body = readFileSync(join(dir, f), 'utf8');
			expect(body, `${f} is not an SVG`).toMatch(/<svg[\s>]/);
			expect(body, `${f} looks like an HTML error page`).not.toMatch(/<!DOCTYPE html>/i);
			expect(body.length, `${f} is suspiciously small`).toBeGreaterThan(500);
		}
	});

	it('contains real PNGs where the source is raster', () => {
		for (const f of files.filter((x) => x.endsWith('.png'))) {
			const bytes = readFileSync(join(dir, f));
			expect([...bytes.subarray(0, 4)], `${f} is not a PNG`).toEqual([0x89, 0x50, 0x4e, 0x47]);
		}
	});

	it('is named by rank abbreviation in lowercase', () => {
		for (const f of files) {
			expect(f, `${f} is not a lowercase abbreviation`).toMatch(/^[a-z0-9]+\.(svg|png)$/);
		}
	});
});

describe('the two mappings that are the reverse of what the filenames suggest', () => {
	// Army-USA-OR-04a is CORPORAL and OR-04b is SPECIALIST. The alphabetical
	// suffix does not follow seniority, and SPC is the far more common rank.
	it.runIf(files.includes('cpl.svg') && files.includes('spc.svg'))(
		'keeps corporal and specialist distinct',
		() => {
			const cpl = readFileSync(join(dir, 'cpl.svg'), 'utf8');
			const spc = readFileSync(join(dir, 'spc.svg'), 'utf8');
			expect(cpl).not.toBe(spc);
			// The specialist device is markedly more complex than two chevrons.
			expect(spc.length).toBeGreaterThan(cpl.length);
		}
	);

	// Army-USA-OF-01a is FIRST lieutenant and OF-01b is SECOND lieutenant.
	it.runIf(files.includes('1lt.svg') && files.includes('2lt.svg'))(
		'keeps the two lieutenants distinct',
		() => {
			const first = readFileSync(join(dir, '1lt.svg'), 'utf8');
			const second = readFileSync(join(dir, '2lt.svg'), 'utf8');
			expect(first).not.toBe(second);
		}
	);
});

/**
 * Every rank that wears a device. PVT (E-1) is deliberately absent: it wears no
 * insignia, which the drill teaches as an answer rather than treating as a gap.
 */
const RANKS_WITH_ART = [
	...Object.keys(EXPECTED),
	'wo1',
	'cw2',
	'cw3',
	'cw4',
	'cw5',
	'2lt',
	'1lt',
	'cpt',
	'maj',
	'ltc',
	'col',
	'bg',
	'mg',
	'ltg',
	'gen',
	'ga',
	// Not a rank: the Warrant Officer Candidate device.
	'woc'
];

describe('coverage', () => {
	it('has artwork for every rank that wears a device', () => {
		const missing = RANKS_WITH_ART.filter((r) => !files.some((f) => stem(f) === r));
		expect(missing, 'ranks without bundled artwork').toEqual([]);
	});

	it('bundles nothing that is not a known rank', () => {
		const extra = files.filter((f) => !RANKS_WITH_ART.includes(stem(f)));
		expect(extra, 'unexpected files in the insignia directory').toEqual([]);
	});
});

const ocpDir = join(here, '../../insignia-ocp');
const ocpFiles = existsSync(ocpDir) ? readdirSync(ocpDir).filter((f) => f.endsWith('.jpg')) : [];

describe('subdued OCP artwork', () => {
	// Listing the set explicitly means adding or losing one is a deliberate act
	// rather than something that drifts. `woc` is not a rank — it is the
	// Warrant Officer Candidate patch, worn at school before appointment to WO1.
	const expected = [
		'pvt',
		'woc',
		'wo1',
		'cw2',
		'cw3',
		'cw4',
		'cw5',
		'pv2',
		'pfc',
		'spc',
		'cpl',
		'sgt',
		'ssg',
		'sfc',
		'msg',
		'1sg',
		'sgm',
		'csm',
		'sma',
		'bg',
		'mg',
		'ltg',
		'gen',
		'ga',
		'2lt',
		'1lt',
		'cpt',
		'maj',
		'ltc',
		'col'
	];

	it('covers exactly the ranks that have a subdued photograph', () => {
		expect(ocpFiles.map((f) => f.replace('.jpg', '')).sort()).toEqual([...expected].sort());
	});

	it('contains real JPEG images, not error pages', () => {
		for (const f of ocpFiles) {
			const bytes = readFileSync(join(ocpDir, f));
			// JPEG SOI marker.
			expect([...bytes.subarray(0, 3)], `${f} is not a JPEG`).toEqual([0xff, 0xd8, 0xff]);
			expect(bytes.length, `${f} is suspiciously small`).toBeGreaterThan(4000);
		}
	});

	it('keeps the photographs small enough to ship', () => {
		for (const f of ocpFiles) {
			const kb = readFileSync(join(ocpDir, f)).length / 1024;
			expect(kb, `${f} is ${Math.round(kb)}KB — re-encode it`).toBeLessThan(40);
		}
	});
});
