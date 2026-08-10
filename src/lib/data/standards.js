/**
 * Every published physical standard in the pipeline, ordered as a ladder.
 *
 * Each entry carries its own provenance. `verified: false` marks a figure the
 * research could not pin to a primary source — those are shown with a caution
 * in the UI rather than presented as gospel.
 */

export const SOURCES = {
	aft: {
		label: 'AFT Score Tables, effective 1 JUN 25',
		url: 'https://www.army.mil/aft/'
	},
	hpw: {
		label: '160th SOAR HPW — Enlisted Combat Skills PT Prep Program v3.1',
		url: 'https://go160thsoar.com/wp-content/uploads/2024/11/HPW-Green-Platoon-PREP-v3.1.pdf'
	},
	trainup: {
		label: '160th SOAR(A) Combat Skills Train-Up Program',
		url: 'https://home.army.mil/campbell/3715/7971/0449/160th_SOAR_Combat_Skills_Train-Up_Program.pdf'
	},
	arsof: {
		label: "USASOC History — Enlisted 'Green Platoon'",
		url: 'https://arsof-history.org/articles/19sept_enlisted_green_platoon_page_1.html'
	},
	bac: {
		label: 'Basic Airborne Course entrance requirements, 1-507th PIR',
		url: 'https://www.benning.army.mil/Infantry/ARTB/1-507th/Airborne/Entrance-Req.html'
	}
};

/**
 * kind: 'time' scores lower-is-better unless holdForTime is set.
 * gate: which pipeline gate this standard belongs to.
 */
export const STANDARDS = [
	// ---- Rung 1/2: the Army test of record -------------------------------
	{
		key: 'aft_total',
		gate: 'bct',
		group: 'Army Fitness Test',
		name: 'AFT total score',
		unit: 'pts',
		kind: 'count',
		lowerIsBetter: false,
		target: 300,
		stretch: 500,
		source: 'aft',
		note: 'General standard. 15G is not one of the 21 combat MOSs, so 350 does not apply.',
		derived: true
	},

	// ---- Rung 3: Airborne day-one gates ----------------------------------
	{
		key: 'fah',
		gate: 'airborne',
		group: 'Airborne day one',
		name: 'Flexed arm hang',
		unit: 'sec',
		kind: 'time',
		holdForTime: true,
		lowerIsBetter: false,
		target: 10,
		stretch: 20,
		source: 'bac',
		note: 'Chin above the bar at nametape level. One retest, then dropped. No AFT event trains this.'
	},
	{
		key: 'reach',
		gate: 'airborne',
		group: 'Airborne day one',
		name: 'Overhead reach',
		unit: 'in',
		kind: 'count',
		lowerIsBetter: false,
		target: 80,
		source: 'bac',
		note: 'Both feet on the ground, to the anchor line cable in full combat equipment. Measure it once against a wall — it is a body measurement, not a fitness result, but it is still a day-one gate.'
	},
	{
		key: 'run_3mi',
		gate: 'airborne',
		group: 'Airborne day one',
		name: '3-mile run',
		unit: 'mm:ss',
		kind: 'time',
		lowerIsBetter: true,
		target: 27 * 60,
		source: 'bac',
		note: 'Stated as a 9:00/mile minimum pace over 3 miles.'
	},

	// ---- Rung 4: what the 160th says to arrive with ----------------------
	{
		key: 'run_4mi',
		gate: 'greenplatoon',
		group: 'Green Platoon arrival benchmarks',
		name: '4-mile run',
		unit: 'mm:ss',
		kind: 'time',
		lowerIsBetter: true,
		target: 36 * 60,
		source: 'hpw',
		note: '9:00/mile. Stated twice in the prep program and again as a graded course event.',
		keystone: true
	},
	{
		key: 'ruck_4mi',
		gate: 'greenplatoon',
		group: 'Green Platoon arrival benchmarks',
		name: '4-mile ruck',
		unit: 'h:mm:ss',
		kind: 'time',
		lowerIsBetter: true,
		target: 60 * 60,
		source: 'hpw',
		note: '15:00/mile under load.',
		keystone: true
	},
	{
		key: 'ruck_8mi',
		gate: 'greenplatoon',
		group: 'Green Platoon arrival benchmarks',
		name: '8-mile ruck',
		unit: 'h:mm:ss',
		kind: 'time',
		lowerIsBetter: true,
		target: 120 * 60,
		source: 'hpw',
		note: '15:00/mile held for twice the distance.',
		keystone: true
	},

	// ---- Rung 5: graded inside the course --------------------------------
	{
		key: 'ruck_12mi',
		gate: 'greenplatoon',
		group: 'Graded in the course',
		name: '12-mile ruck',
		unit: 'h:mm:ss',
		kind: 'time',
		lowerIsBetter: true,
		target: 180 * 60,
		source: 'arsof',
		verified: false,
		note: 'USASOC confirms a 12-mile road march "in the allotted time" but publishes no time or load. 3:00:00 here is the 15:00/mile pace carried out to 12 miles — a working target, not a published standard.'
	},
	{
		key: 'pullups',
		gate: 'greenplatoon',
		group: 'Graded in the course',
		name: 'Pull-ups',
		unit: 'reps',
		kind: 'count',
		lowerIsBetter: false,
		target: 5,
		stretch: 10,
		source: 'trainup',
		note: 'Course PT includes pull-ups and a 20-foot rope climb. The train-up doc: "If you can do five pull-ups, you will have no problem climbing a 20\' rope."'
	},
	{
		key: 'rope',
		gate: 'greenplatoon',
		group: 'Graded in the course',
		name: '20-foot rope climb',
		unit: 'yes/no',
		kind: 'boolean',
		target: 1,
		source: 'trainup',
		note: 'Required as part of organized physical training.'
	}
];

export const STANDARD_BY_KEY = new Map(STANDARDS.map((s) => [s.key, s]));

/** Rate a performance against its standard. */
export function statusFor(standard, value) {
	if (value === null || value === undefined || value === '') return 'unlogged';
	if (standard.kind === 'boolean') return value ? 'met' : 'short';

	const v = Number(value);
	if (!Number.isFinite(v)) return 'unlogged';

	if (standard.lowerIsBetter) {
		if (v <= standard.target) return 'met';
		return v <= standard.target * 1.1 ? 'close' : 'short';
	}
	if (v >= standard.target) return 'met';
	return v >= standard.target * 0.9 ? 'close' : 'short';
}

/**
 * Progress toward a standard as a 0-1.3 ratio, for the reticle.
 * 1.0 means exactly at standard; above 1.0 means past it.
 */
export function ratioFor(standard, value) {
	if (value === null || value === undefined || value === '') return 0;
	if (standard.kind === 'boolean') return value ? 1 : 0;
	const v = Number(value);
	if (!Number.isFinite(v) || v <= 0) return 0;
	const raw = standard.lowerIsBetter ? standard.target / v : v / standard.target;
	return Math.max(0, Math.min(1.3, raw));
}
