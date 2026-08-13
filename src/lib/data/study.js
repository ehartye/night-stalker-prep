/**
 * The academic half of Basic Combat Training.
 *
 * Every item below is transcribed from a manual, not from memory:
 *   GB   = TRADOC Pamphlet 600-4, The Soldier's Green Book, 26 August 2025
 *   LN   = TC 3-25.26, Map Reading and Land Navigation, 15 November 2013
 *   RIF  = TC 3-22.9, Rifle and Carbine, May 2016 (C3)
 *
 * Item types:
 *   choice — pick one of `options`
 *   recall — type it; `accept` holds acceptable normalized answers
 *   order  — put `answer` into sequence
 */

import { insigniaFor } from './insignia.js';
import { ocpInsigniaFor } from './insignia-ocp.js';
import { patchFor } from './patches.js';
import { M4_PARTS, PART_HIERARCHY, VARIANTS } from './weapon.js';
import { BASIC_EQUIPMENT, equipmentImage, soarImage } from './equipment.js';

export const SOURCES = {
	GB: {
		label: "TRADOC Pam 600-4, The Soldier's Green Book (26 AUG 25)",
		url: 'https://adminpubs.tradoc.army.mil/pamphlets/TP600-4.pdf'
	},
	LN: {
		label: 'TC 3-25.26, Map Reading and Land Navigation',
		url: 'https://www.armywriter.com/board/references/TC3-25x26-Part1.pdf'
	},
	// Public MOS description and open reporting rather than a technical manual;
	// the block says so where a reader can see it.
	MOS: { label: 'MOS 15G description and open reporting on the 160th', url: 'https://www.goarmy.com/careers-and-jobs/browse-career-and-job-categories/transportation-and-aviation/aircraft-structural-repairer.html' },
	RIF: { label: 'TC 3-22.9, Rifle and Carbine', url: 'https://www.everydaymarksman.co/resources/us-army-tc-3-22-9/' },
	// The 2017 edition, because that is the one available on a host that is
	// actually reachable. A newer edition exists; the wear rules quoted here are
	// unchanged in it, but check the current edition before quoting anything else.
	AR: {
		label: 'AR 670-1, Wear and Appearance of Army Uniforms and Insignia (2017 ed.)',
		url: 'https://commons.wikimedia.org/wiki/File:AR-670-1_-_Guide_to_the_Wear_and_Appearance_of_Army_Uniforms_and_Insignia_(May_25,_2017).pdf'
	}
};

// ---------------------------------------------------------------- phonetic

const PHONETIC = [
	['A', 'Alpha'], ['B', 'Bravo'], ['C', 'Charlie'], ['D', 'Delta'], ['E', 'Echo'],
	['F', 'Foxtrot'], ['G', 'Golf'], ['H', 'Hotel'], ['I', 'India'], ['J', 'Juliet'],
	['K', 'Kilo'], ['L', 'Lima'], ['M', 'Mike'], ['N', 'November'], ['O', 'Oscar'],
	['P', 'Papa'], ['Q', 'Quebec'], ['R', 'Romeo'], ['S', 'Sierra'], ['T', 'Tango'],
	['U', 'Uniform'], ['V', 'Victor'], ['W', 'Whiskey'], ['X', 'X-ray'], ['Y', 'Yankee'],
	['Z', 'Zulu']
];

function phoneticItems() {
	const words = PHONETIC.map(([, w]) => w);
	return PHONETIC.map(([letter, word]) => ({
		id: `ph-${letter}`,
		type: 'choice',
		prompt: `Phonetic alphabet — what is the code word for ${letter}?`,
		answer: word,
		options: distractors(word, words, 4)
	}));
}

/**
 * Pick `n` options including the answer, deterministically per answer.
 * Rotates through the pool from a seeded offset — a fixed stride would collapse
 * to a single candidate whenever it shared a factor with the pool length.
 */
function distractors(answer, pool, n) {
	const others = [...new Set(pool)].filter((p) => p !== answer);
	const seed = answer.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
	const picked = [];
	const start = others.length ? seed % others.length : 0;
	for (let i = 0; picked.length < n - 1 && i < others.length; i++) {
		picked.push(others[(start + i) % others.length]);
	}
	const all = [...picked, answer];
	return all.sort((a, b) => ((seed + a.length) % 3) - ((seed + b.length) % 3) || a.localeCompare(b));
}

/**
 * The `count` entries closest to `index`, walking outward. Used for the rank
 * drills, where recognition by sight fails between neighbours — PFC against
 * SPC, MSG against 1SG, SGM against CSM — and never between a Private and a
 * Colonel. Drawing wrong answers from the whole list produces options that are
 * eliminated without looking.
 */
function nearestNames(names, index, count) {
	const picked = [];
	for (let step = 1; picked.length < count && step < names.length; step++) {
		for (const j of [index - step, index + step]) {
			if (j >= 0 && j < names.length && picked.length < count) picked.push(names[j]);
		}
	}
	return picked;
}

// ---------------------------------------------------------------- ranks

const RANKS = [
	['Private', 'PVT', 'E-1', 'No chevron'],
	['Private', 'PV2', 'E-2', 'One chevron'],
	['Private First Class', 'PFC', 'E-3', 'One chevron, one rocker'],
	['Specialist', 'SPC', 'E-4', 'Eagle device; junior enlisted, not an NCO'],
	['Corporal', 'CPL', 'E-4', 'A SPC recognized with NCO authorities'],
	['Sergeant', 'SGT', 'E-5', 'Team leader'],
	['Staff Sergeant', 'SSG', 'E-6', 'Squad leader or section chief'],
	['Sergeant First Class', 'SFC', 'E-7', 'Senior NCO in a platoon'],
	// MSG and SGM run staff sections; 1SG and CSM are the command team. Keeping
	// that split clean matters, because the pairs are otherwise easy to blur:
	// the E-8s differ by job, not grade, and so do the E-9s.
	['Master Sergeant', 'MSG', 'E-8', 'Runs a staff section; an E-8 who is not a first sergeant'],
	['First Sergeant', '1SG', 'E-8', "Senior NCO of a company — the commander's right hand"],
	['Sergeant Major', 'SGM', 'E-9', 'Senior NCO of a staff section'],
	[
		'Command Sergeant Major',
		'CSM',
		'E-9',
		'Senior enlisted advisor to the commander — battalion, brigade and above'
	],
	['Sergeant Major of the Army', 'SMA', 'E-9', 'Senior NCO in the Army; advisor to the Chief of Staff'],
	// These five all read "technical expert on a staff" if described loosely, and
	// two of them used to carry word-for-word identical descriptions — which made
	// two cards with the same question and different right answers. They are
	// separated here by what actually distinguishes them: how the authority is
	// granted, then the level they work at.
	['Warrant Officer 1', 'WO1', 'W-1', 'Entry-grade technical expert; holds a warrant, not a commission'],
	['Chief Warrant Officer 2', 'CW2', 'W-2', 'The first commissioned warrant grade; company and battalion staffs'],
	['Chief Warrant Officer 3', 'CW3', 'W-3', 'Advanced technical expert on company and higher staffs'],
	['Chief Warrant Officer 4', 'CW4', 'W-4', 'Senior technical expert at battalion and higher'],
	['Chief Warrant Officer 5', 'CW5', 'W-5', 'Master-level expert at brigade and higher; the top of the warrant track'],
	['Second Lieutenant', '2LT', 'O-1', 'Platoon leader'],
	['First Lieutenant', '1LT', 'O-2', 'Company executive officer'],
	['Captain', 'CPT', 'O-3', 'Company commander; battalion staff officer'],
	['Major', 'MAJ', 'O-4', 'Battalion executive officer; brigade staff officer'],
	['Lieutenant Colonel', 'LTC', 'O-5', 'Battalion commander; division staff officer'],
	['Colonel', 'COL', 'O-6', 'Brigade commander; division staff officer'],
	['Brigadier General', 'BG', 'O-7', 'One star. Deputy commander of a division'],
	['Major General', 'MG', 'O-8', 'Two stars. Commands a division'],
	['Lieutenant General', 'LTG', 'O-9', 'Three stars. Commands a corps — USASOC is a lieutenant general command'],
	['General', 'GEN', 'O-10', 'Four stars. Commands an army, or serves as Chief of Staff of the Army'],
	// No pay grade: General of the Army sits above O-10 as a special wartime
	// grade rather than a rung on the normal table, so asking for one would be
	// inventing an answer. It earns its place on the chart, not in that drill.
	['General of the Army', 'GA', null, 'Five stars. A wartime rank; nobody has held it since 1950']
];

function rankItems() {
	const grades = [...new Set(RANKS.map((r) => r[2]).filter(Boolean))];
	const out = [];
	for (const [title, abbr, grade, remark] of RANKS) {
		if (grade) {
			out.push({
				id: `rk-g-${abbr}`,
				type: 'choice',
				prompt: `What is the pay grade of ${title} (${abbr})?`,
				answer: grade,
				options: distractors(grade, grades, 4)
			});
		}
		out.push({
			id: `rk-r-${abbr}`,
			type: 'choice',
			prompt: `Whose job is this: ${remark}`,
			answer: `${title} (${abbr})`,
			options: distractors(
				`${title} (${abbr})`,
				RANKS.map((r) => `${r[0]} (${r[1]})`),
				4
			)
		});
	}
	return out;
}

// ---------------------------------------------------------------- content

export const GENERAL_ORDERS = [
	'I will guard everything within the limits of my post and quit my post only when properly relieved.',
	'I will obey my special orders and perform all my duties in a military manner.',
	'I will report violations of my special orders, emergencies, and anything not covered in my instructions to the commander of relief.'
];

export const SOLDIERS_CREED = [
	'I am an American Soldier.',
	'I am a warrior and a member of a team.',
	'I serve the people of the United States and live the Army Values.',
	'I will always place the mission first.',
	'I will never accept defeat.',
	'I will never quit.',
	'I will never leave a fallen comrade.',
	'I am disciplined, physically and mentally tough, trained and proficient in my Warrior tasks and drills.',
	'I always maintain my arms, my equipment and myself.',
	'I am an expert and I am a professional.',
	'I stand ready to deploy, engage, and destroy the enemies of the United States of America in close combat.',
	'I am a guardian of freedom and the American way of life.',
	'I am an American Soldier.'
];

export const ARMY_VALUES = [
	['Loyalty', 'Bear true faith and allegiance to the U.S. Constitution, the Army, your unit and other Soldiers.'],
	['Duty', 'Fulfill your obligations.'],
	['Respect', 'Treat people as they should be treated.'],
	['Selfless Service', 'Put the welfare of the nation, the Army and your subordinates before your own.'],
	['Honor', 'Live up to all the Army Values.'],
	['Integrity', 'Do what is right, legally and morally.'],
	['Personal Courage', 'Face fear, danger or adversity, whether physical or moral.']
];

const CODE_OF_CONDUCT = [
	['I', 'I am an American, fighting in the forces which guard my country and our way of life. I am prepared to give my life in their defense.'],
	['II', 'I will never surrender of my own free will. If in command, I will never surrender the members of my command while they still have the means to resist.'],
	['III', 'If I am captured, I will continue to resist by all means available. I will make every effort to escape and aid others to escape. I will accept neither parole nor special favors from the enemy.'],
	['IV', 'If I become a prisoner of war, I will keep faith with my fellow prisoners. I will give no information or take part in any action which might be harmful to my comrades. If I am senior, I will take command. If not, I will obey the lawful orders of those appointed over me and will back them up in every way.'],
	['V', 'When questioned, should I become a prisoner of war, I am required to give name, rank, service number, and date of birth. I will evade answering further questions to the utmost of my ability. I will make no oral or written statements disloyal to my country and its allies or harmful to their cause.'],
	['VI', 'I will never forget that I am an American, fighting for freedom, responsible for my actions, and dedicated to the principles which made my country free. I will trust in my God and in the United States of America.']
];

export const TERRAIN = {
	major: [
		['Hill', 'An area of high ground. From a hilltop the ground slopes down in all directions.', 'Concentric closed circles; the inside of the smallest is the hilltop.'],
		['Saddle', 'A dip or low point between two areas of higher ground. Not necessarily between two hilltops — it may be a dip or break along a level ridge crest.', 'Normally an hourglass.'],
		['Valley', 'A stretched-out groove in the land, usually formed by streams. High ground on three sides.', 'U- or V-shaped; the closed end points upstream, toward high ground.'],
		['Ridge', 'A sloping line of high ground. Low ground in three directions, high ground in one.', 'U- or V-shaped; the closed end points away from high ground.'],
		['Depression', 'A low point in the ground or a sinkhole.', 'Closed contours with tick marks pointing inward, toward low ground.']
	],
	minor: [
		['Draw', 'A less developed stream course than a valley, with no level ground and little or no maneuver room. Ground slopes upward in three directions and downward in one.', 'U- or V-shaped; closed end points toward high ground.'],
		['Spur', 'A short, continuous sloping line of higher ground jutting out from the side of a ridge. Ground slopes down in three directions and up in one.', 'U or V points away from high ground.'],
		['Cliff', 'A vertical or near-vertical feature — an abrupt change of the land.', 'Contours converge into one carrying contour with tick marks pointing toward low ground, or contours very close together or touching.']
	],
	supplementary: [
		['Cut', 'A man-made feature from cutting through raised ground, usually to form a level bed for a road or railroad. Mapped when at least 10 feet high.', 'Contour line along the cut with tick marks extending to the roadbed.'],
		['Fill', 'A man-made feature from filling in low ground, usually to level a roadbed.', 'Contour line along the fill with tick marks pointing toward lower ground.']
	]
};

export const CYCLE_OF_FUNCTION = [
	'Feeding', 'Chambering', 'Locking', 'Firing', 'Unlocking', 'Extracting', 'Ejecting', 'Cocking'
];

export const WTBD = [
	['Shoot', ['Maintain, employ, and engage targets with individually assigned weapon system', 'Employ hand grenades']],
	['Move', ['Perform individual movement techniques', 'Navigate from one point to another', 'Move as a member of a team']],
	['Communicate', ['Perform voice communications', 'Use visual signaling techniques']],
	['Survive', ['React to CBRN attack/hazard', 'Perform tactical combat casualty care lifesaving measures', 'Perform counter-IED training', 'Maintain situational awareness', 'Assess and respond to threats (escalation of force)', 'Construct an individual fighting position', 'React to small Unmanned Aircraft System (sUAS)']],
	['Battle drills', ['React to contact', 'Establish security at the halt']]
];

export const GRADUATION_REQUIREMENTS = [
	'Complete the Army Fitness Test scoring at least 60 points in each event (goal 65+; Combat Arms MOS minimum 350)',
	'Safely handle, maintain, zero, and qualify with your individual weapon using backup iron sights',
	'Demonstrate proficiency in the chemical protective mask and complete the mask confidence exercise',
	'Pass all internal and external evaluations',
	'Negotiate confidence and obstacle courses and the confidence tower (at least 70% of available obstacles)',
	'Complete the Land Navigation Exercise',
	'Complete Tactical Combat Casualty Care training',
	'Conduct the hand grenade qualification course and employ two live grenades',
	'Complete the 10-mile tactical foot march',
	'Complete the Buddy Team Live-fire Exercise',
	'Complete the Buddy Team Fire and Movement "Force on Force" Exercise',
	'Complete the Hammer and Anvil tactical field training',
	'Complete the Forge field training exercise'
];

// ---------------------------------------------------------------- blocks

const ordinal = ['first', 'second', 'third'];

const CORE_BLOCKS = [
	{
		key: 'orders',
		name: 'General orders',
		source: 'GB',
		ref: '4-11',
		blurb: 'Three orders, word for word. The first thing a drill sergeant asks for.',
		learn: GENERAL_ORDERS.map((t, i) => ({ label: `${i + 1}.`, body: t })),
		note: 'The current pamphlet prints "perform all my duties" and "commander of relief". Study sites often print "all of my duties" and "commander of the relief" — those are not what the manual says.',
		items: [
			...GENERAL_ORDERS.map((text, i) => ({
				id: `go-recall-${i}`,
				type: 'recall',
				prompt: `State your ${ordinal[i]} general order.`,
				answer: text
			})),
			{
				id: 'go-special',
				type: 'choice',
				prompt: 'What are special orders?',
				answer: 'Additional requirements or instructions that augment the general orders',
				options: [
					'Additional requirements or instructions that augment the general orders',
					'Orders issued only by a general officer',
					'Orders that replace the general orders while on guard',
					'Written orders carried on the person at all times'
				]
			}
		]
	},
	{
		key: 'values',
		name: 'Army Values',
		source: 'GB',
		ref: '2-5',
		blurb: 'Seven values. The initials spell LDRSHIP.',
		learn: ARMY_VALUES.map(([name, def]) => ({ label: name, body: def })),
		items: [
			...ARMY_VALUES.map(([name, def]) => ({
				id: `av-${name}`,
				type: 'choice',
				// The bare definition is answerable from four options but tells a
				// flashcard reader nothing about what is being asked.
				prompt: `Which Army Value is this? "${def}"`,
				answer: name,
				options: distractors(name, ARMY_VALUES.map((v) => v[0]), 4)
			})),
			{
				id: 'av-acronym',
				type: 'recall',
				prompt: 'What acronym do the seven Army Values spell?',
				answer: 'LDRSHIP'
			}
		]
	},
	{
		key: 'creed',
		name: "Soldier's Creed",
		source: 'GB',
		ref: '2-6',
		blurb: 'Thirteen lines. The middle four are the Warrior Ethos.',
		learn: SOLDIERS_CREED.map((t, i) => ({ label: `${i + 1}`, body: t })),
		note: 'Lines 4 through 7 — mission first, never accept defeat, never quit, never leave a fallen comrade — are the Warrior Ethos.',
		items: [
			...SOLDIERS_CREED.slice(0, -1).map((line, i) => ({
				id: `cr-next-${i}`,
				type: 'recall',
				prompt: i === 0 ? 'How does the Soldier\'s Creed open?' : `What line follows: "${SOLDIERS_CREED[i - 1]}"`,
				answer: i === 0 ? SOLDIERS_CREED[0] : SOLDIERS_CREED[i]
			})),
			{
				id: 'cr-ethos',
				type: 'choice',
				prompt: 'Which four lines make up the Warrior Ethos?',
				answer: 'Mission first / never accept defeat / never quit / never leave a fallen comrade',
				options: [
					'Mission first / never accept defeat / never quit / never leave a fallen comrade',
					'American Soldier / warrior / team member / servant of the people',
					'Disciplined / tough / trained / proficient',
					'Expert / professional / guardian / ready'
				]
			}
		]
	},
	{
		key: 'phonetic',
		name: 'Phonetic alphabet',
		source: 'GB',
		ref: '4-13',
		blurb: 'Twenty-six letters, used where communications might be impaired.',
		learn: PHONETIC.map(([l, w]) => ({ label: l, body: w })),
		items: phoneticItems()
	},
	{
		key: 'conduct',
		name: 'Code of Conduct',
		source: 'GB',
		ref: '10-3',
		blurb: 'Six articles. How a prisoner of war survives honorably while resisting exploitation.',
		learn: CODE_OF_CONDUCT.map(([n, t]) => ({ label: `Article ${n}`, body: t })),
		items: [
			...CODE_OF_CONDUCT.map(([n, t]) => ({
				id: `cc-${n}`,
				type: 'choice',
				prompt: `Which article of the Code of Conduct is this? "${t.slice(0, 90)}…"`,
				answer: `Article ${n}`,
				options: CODE_OF_CONDUCT.map((c) => `Article ${c[0]}`)
			})),
			{
				id: 'cc-five',
				type: 'choice',
				prompt: 'Under Article V, what four things are you required to give if captured?',
				answer: 'Name, rank, service number, and date of birth',
				options: [
					'Name, rank, service number, and date of birth',
					'Name, rank, unit, and home of record',
					'Name, service number, unit, and mission',
					'Name, rank, date of birth, and next of kin'
				]
			}
		]
	},
	{
		key: 'terrain',
		name: 'Terrain features',
		source: 'LN',
		ref: '9-26 to 9-36',
		blurb: 'Five major, three minor, two supplementary. The contour signature is the whole answer.',
		learn: [
			...TERRAIN.major.map(([n, d, c]) => ({ label: `Major · ${n}`, body: `${d} — ${c}` })),
			...TERRAIN.minor.map(([n, d, c]) => ({ label: `Minor · ${n}`, body: `${d} — ${c}` })),
			...TERRAIN.supplementary.map(([n, d, c]) => ({ label: `Supplementary · ${n}`, body: `${d} — ${c}` }))
		],
		note: 'Valley and ridge look identical in contour. The closed end points toward high ground for a valley and away from high ground for a ridge. Draw and spur are the same test one scale smaller.',
		items: (() => {
			const all = [...TERRAIN.major, ...TERRAIN.minor, ...TERRAIN.supplementary];
			const names = all.map((t) => t[0]);
			return [
				...all.map(([name, def]) => ({
					id: `tf-d-${name}`,
					type: 'choice',
					prompt: `Which terrain feature is this? "${def}"`,
					answer: name,
					options: distractors(name, names, 4)
				})),
				{
					id: 'tf-major-count',
					type: 'choice',
					prompt: 'Name the five major terrain features.',
					answer: 'Hill, saddle, valley, ridge, depression',
					options: [
						'Hill, saddle, valley, ridge, depression',
						'Hill, draw, valley, ridge, spur',
						'Hill, saddle, valley, cliff, depression',
						'Hill, saddle, draw, ridge, cut'
					]
				},
				{
					id: 'tf-minor-list',
					type: 'choice',
					prompt: 'Name the three minor terrain features.',
					answer: 'Draw, spur, cliff',
					options: ['Draw, spur, cliff', 'Cut, fill, draw', 'Spur, cliff, saddle', 'Draw, spur, depression']
				},
				{
					id: 'tf-supp',
					type: 'choice',
					prompt: 'Name the two supplementary terrain features.',
					answer: 'Cut and fill',
					options: ['Cut and fill', 'Draw and spur', 'Cliff and cut', 'Saddle and fill']
				},
				{
					id: 'tf-valley-dir',
					type: 'choice',
					prompt: 'On a valley, which way does the closed end of the contour point?',
					answer: 'Upstream, toward high ground',
					options: ['Upstream, toward high ground', 'Downstream, toward low ground', 'Away from high ground', 'It varies with the map scale']
				},
				{
					id: 'tf-ridge-dir',
					type: 'choice',
					prompt: 'On a ridge, which way does the closed end of the contour point?',
					answer: 'Away from high ground',
					options: ['Away from high ground', 'Toward high ground', 'Upstream', 'Toward the nearest saddle']
				}
			];
		})()
	},
	{
		key: 'rifle',
		name: 'M4 / M16 — parts and function',
		source: 'RIF',
		ref: '2-2 to 2-10',
		blurb: 'The two receivers, what hangs off each, and the eight phases of the cycle.',
		// The diagram is the reading material for this block: tap a part on the
		// weapon and read what the manual says it does.
		explorer: 'weapon',
		learn: [
			...PART_HIERARCHY.map(([term, def]) => ({ label: term.toUpperCase(), body: def })),
			{
				label: 'MAJOR',
				body: 'Each weapon consists of two major components: the upper receiver and the lower receiver.'
			},
			...VARIANTS.map(([model, selector, stock, barrel]) => ({
				label: model,
				body: `${selector} · ${stock} stock · ${barrel} barrel`
			})),
			...CYCLE_OF_FUNCTION.map((p, i) => ({ label: `${i + 1}.`, body: p }))
		],
		note: 'The M4/M16 uses a direct impingement gas operating system. Malfunctions cluster in feeding, firing, extracting, and ejecting — which is why the order is worth knowing cold. TC 3-22.9 stops at the receivers: for the bolt carrier group’s internal parts and the field-stripping sequence it points to TM 9-1005-319-10, so those are not taught here rather than being guessed at.',
		items: [
			...M4_PARTS.map((part) => ({
				id: `wp-${part.key}`,
				type: 'choice',
				prompt: `Which part of the M4 is this: "${part.body.split('.')[0]}."`,
				answer: part.name,
				options: distractors(
					part.name,
					M4_PARTS.map((p) => p.name),
					4
				)
			})),
			// Four options rather than a straight upper-or-lower coin flip. The two
			// extra choices are real assemblies from the same chapter, so they are
			// plausible rather than filler.
			...M4_PARTS.filter((p) => p.group && p.key !== 'upper' && p.key !== 'lower').map((part) => ({
				id: `wp-grp-${part.key}`,
				type: 'choice',
				prompt: `The ${part.name.toLowerCase()} belongs to which of these?`,
				answer: part.group === 'upper' ? 'Upper receiver' : 'Lower receiver',
				options: ['Upper receiver', 'Lower receiver', 'Barrel assembly', 'Buttstock assembly']
			})),
			{
				id: 'wp-major',
				type: 'choice',
				prompt: 'How many major components does the weapon consist of, and what are they?',
				answer: 'Two — the upper receiver and the lower receiver',
				options: [
					'Two — the upper receiver and the lower receiver',
					'Three — upper receiver, lower receiver and barrel',
					'Four — receiver, barrel, stock and magazine',
					'One — the receiver assembly'
				]
			},
			{
				id: 'wp-hierarchy',
				type: 'choice',
				prompt: 'In TC 3-22.9, what is the smallest of component, assembly, subassembly and part?',
				answer: 'Part',
				options: ['Part', 'Subassembly', 'Assembly', 'Component']
			},
			{
				id: 'wp-m4-stock',
				type: 'choice',
				prompt: 'How many positions does the M4 collapsible buttstock have?',
				answer: 'Four — closed, ½ open, ¾ open, fully open',
				options: [
					'Four — closed, ½ open, ¾ open, fully open',
					'Three — closed, half, fully open',
					'Two — closed and open',
					'Six'
				]
			},
			{
				id: 'wp-m4-barrel',
				type: 'choice',
				prompt: 'What is the barrel length of the M4 and M4A1?',
				answer: '14.5 inches',
				options: ['14.5 inches', '20 inches', '16 inches', '18 inches']
			},
			{
				id: 'wp-m16-barrel',
				type: 'choice',
				prompt: 'What is the barrel length of the M16-series rifle?',
				answer: '20 inches',
				options: ['20 inches', '14.5 inches', '16 inches', '24 inches']
			},
			{
				id: 'wp-m4a1-selector',
				type: 'choice',
				prompt: 'Which selector positions does the M4A1 have, and how does it differ from the M4?',
				answer: 'SAFE / SEMI / AUTO — the M4 has BURST instead of AUTO',
				options: [
					'SAFE / SEMI / AUTO — the M4 has BURST instead of AUTO',
					'SAFE / SEMI / BURST — the M4 has AUTO instead of BURST',
					'SAFE / SEMI only — the M4 adds BURST',
					'They are identical'
				]
			},
			{
				id: 'wp-chrome',
				type: 'choice',
				prompt: 'Why are the bore and chamber of the barrel chrome-plated?',
				answer: 'To reduce wear and fouling over the life of the weapon',
				options: [
					'To reduce wear and fouling over the life of the weapon',
					'To reduce weight',
					'To reduce the weapon’s heat signature',
					'To make the weapon easier to paint'
				]
			},
			{
				id: 'cf-order',
				type: 'order',
				prompt: 'Put the eight phases of the cycle of function in order.',
				answer: CYCLE_OF_FUNCTION
			},
			...CYCLE_OF_FUNCTION.slice(0, -1).map((phase, i) => ({
				id: `cf-next-${i}`,
				type: 'choice',
				prompt: `In the rifle cycle of function, which phase follows ${phase}?`,
				answer: CYCLE_OF_FUNCTION[i + 1],
				options: distractors(CYCLE_OF_FUNCTION[i + 1], CYCLE_OF_FUNCTION, 4)
			})),
			{
				id: 'cf-gas',
				type: 'choice',
				prompt: 'What operating system do the M4- and M16-series weapons use?',
				answer: 'Direct impingement gas',
				options: ['Direct impingement gas', 'Short-stroke gas piston', 'Long-stroke gas piston', 'Recoil operated']
			}
		]
	},
	{
		key: 'wtbd',
		name: 'Warrior tasks & battle drills',
		source: 'GB',
		ref: '4-7',
		blurb: 'Shoot, move, communicate, survive — plus two battle drills.',
		learn: WTBD.map(([cat, tasks]) => ({ label: cat, body: tasks.join(' · ') })),
		items: [
			...WTBD.flatMap(([cat, tasks]) =>
				tasks.slice(0, 3).map((task, i) => ({
					id: `wt-${cat}-${i}`,
					type: 'choice',
					prompt: `Which warrior task category does this belong to: "${task}"`,
					answer: cat,
					options: WTBD.map((w) => w[0])
				}))
			),
			{
				id: 'wt-cats',
				type: 'choice',
				prompt: 'What are the four warrior task categories?',
				answer: 'Shoot, move, communicate, survive',
				options: [
					'Shoot, move, communicate, survive',
					'Shoot, move, treat, report',
					'Move, communicate, survive, lead',
					'Shoot, scoot, secure, survive'
				]
			},
			{
				id: 'wt-manual',
				type: 'choice',
				prompt: 'Which manual covers all the warrior tasks and battle drills you are required to know?',
				answer: 'STP 21-1-SMCT, Warrior Skills Level 1',
				options: [
					'STP 21-1-SMCT, Warrior Skills Level 1',
					'TC 3-22.9, Rifle and Carbine',
					'FM 7-22, Holistic Health and Fitness',
					'AR 600-9, Army Body Composition Program'
				]
			}
		]
	},
	{
		key: 'graduation',
		name: 'Graduation requirements',
		source: 'GB',
		ref: '4-8',
		blurb: 'Thirteen items. Twelve are pass/fail; only the fitness test is scored.',
		learn: GRADUATION_REQUIREMENTS.map((r, i) => ({ label: `${i + 1}.`, body: r })),
		items: [
			{
				id: 'gr-aft',
				type: 'choice',
				prompt: 'What is the minimum Army Fitness Test score required to graduate BCT?',
				answer: 'At least 60 points in each event',
				options: [
					'At least 60 points in each event',
					'300 points total, any distribution',
					'350 points total',
					'65 points in each event'
				]
			},
			{
				id: 'gr-march',
				type: 'choice',
				prompt: 'How long is the tactical foot march required to graduate BCT?',
				answer: '10 miles',
				options: ['10 miles', '5 miles', '12 miles', '15 miles']
			},
			{
				id: 'gr-tower',
				type: 'choice',
				prompt: 'What portion of available obstacles must you complete on the confidence courses and tower?',
				answer: '70%',
				options: ['70%', '50%', '80%', '100%']
			},
			{
				id: 'gr-grenade',
				type: 'choice',
				prompt: 'How many live grenades must you employ during BCT?',
				answer: 'Two',
				options: ['Two', 'One', 'Three', 'Four']
			},
			{
				id: 'gr-sights',
				type: 'choice',
				prompt: 'You must qualify with your individual weapon using what sighting system?',
				answer: 'Backup iron sights',
				options: ['Backup iron sights', 'Any issued optic', 'CCO only', 'Thermal sight']
			},
			{
				id: 'gr-ftx',
				type: 'recall',
				prompt: 'What is the name of the culminating BCT field training exercise?',
				answer: 'The Forge'
			}
		]
	}
];

// ---------------------------------------------------------------- phase 02

export const AIT_PHASES = [
	['Black Phase', 'The first phase of comprehensive MOS training. Classroom instruction, hands-on training, and training exercises. Includes 8 hours of Personal Financial Management Training, ending in a certificate.'],
	['Gold Phase', 'The final and most progressive stage — weeks 14-20+. Some AIT courses run 40 weeks or longer. Ends with a tactical FTX of no less than 3 days and 2 nights.']
];

const AIT_BLOCK = {
	key: 'ait',
	name: 'AIT — Phase 02',
	source: 'GB',
	ref: '4-10',
	blurb: 'What happens at Fort Eustis, and why it is when the 160th is watching.',
	learn: [
		...AIT_PHASES.map(([n, d]) => ({ label: n, body: d })),
		{ label: 'Report to', body: 'D Company, 1-222nd Aviation Regiment, 2303 Marshall Street, Fort Eustis. CQ (757) 878-2532. The MOS is taught by 2-210th Aviation Regiment, 128th Aviation Brigade.' },
		{ label: 'Privileges', body: 'Do not expect passes or privileges above what was allowed in BCT. The buddy system remains in place throughout training.' },
		{ label: 'Graduation', body: 'AFT at 60+ points per event (goal 70) · pass MOS-specific critical tasks · complete the personal financial training course · complete an FTX of no less than 3 days and 2 nights.' },
		{ label: 'The trade', body: 'Advanced composites instruction expanded from 73 to 137 hours — airframe repair is now as much a composites discipline as a sheet-metal one.' },
		{ label: 'Why it matters', body: 'USASOC states most Special Operations Aviation Training Battalion assignees arrive as Initial Entry Training soldiers nearing the end of AIT. Orders to Fort Campbell can arrive while still in school.' }
	],
	note: 'The AFT goal rises from 65 at BCT to 70 at AIT. Both are goals — the pass mark stays at 60 per event — but the ramp is deliberate.',
	items: [
		{
			id: 'ait-black',
			type: 'choice',
			prompt: 'Which AIT phase is the first phase of comprehensive MOS training?',
			answer: 'Black Phase',
			options: ['Black Phase', 'Gold Phase', 'Red Phase', 'Blue Phase']
		},
		{
			id: 'ait-gold',
			type: 'choice',
			prompt: 'Which AIT phase ends with the culminating tactical FTX?',
			answer: 'Gold Phase',
			options: ['Gold Phase', 'Black Phase', 'White Phase', 'Blue Phase']
		},
		{
			id: 'ait-ftx',
			type: 'choice',
			prompt: 'What is the minimum length of the AIT culminating field training exercise?',
			answer: '3 days and 2 nights (72 hours)',
			options: ['3 days and 2 nights (72 hours)', '2 days and 1 night', '5 days and 4 nights', '7 days and 6 nights']
		},
		{
			id: 'ait-aft-goal',
			type: 'choice',
			prompt: 'What AFT score per event does the Army set as the goal for AIT graduation?',
			answer: '70 points',
			options: ['70 points', '60 points', '65 points', '80 points']
		},
		{
			id: 'ait-aft-min',
			type: 'choice',
			prompt: 'What is the minimum AFT score per event to graduate AIT?',
			answer: '60 points',
			options: ['60 points', '70 points', '50 points', '65 points']
		},
		{
			id: 'ait-finance',
			type: 'choice',
			prompt: 'How many hours of Personal Financial Management Training do you receive, and what must you do with the certificate?',
			answer: '8 hours — take the certificate to your first unit or retake the training',
			options: [
				'8 hours — take the certificate to your first unit or retake the training',
				'4 hours — the certificate is filed automatically',
				'16 hours — the certificate expires after a year',
				'8 hours — no certificate is issued'
			]
		},
		{
			id: 'ait-unit',
			type: 'choice',
			prompt: 'Which company do 15G trainees report to at Fort Eustis?',
			answer: 'D Company, 1-222nd Aviation Regiment',
			options: [
				'D Company, 1-222nd Aviation Regiment',
				'A Company, 1-222nd Aviation Regiment',
				'B Company, 2-210th Aviation Regiment',
				'F Company, 1-222nd Aviation Regiment'
			]
		},
		{
			id: 'ait-trainer',
			type: 'choice',
			prompt: 'Which battalion trains the 15G military occupational specialty?',
			answer: '2-210th Aviation Regiment',
			options: ['2-210th Aviation Regiment', '1-222nd Aviation Regiment', '1-507th Parachute Infantry Regiment', '2-160th Aviation Regiment']
		},
		{
			id: 'ait-privileges',
			type: 'choice',
			prompt: 'What should you expect for passes and privileges when you arrive at AIT?',
			answer: 'Nothing above what was allowed in BCT',
			options: [
				'Nothing above what was allowed in BCT',
				'Full weekend passes from day one',
				'Off-post housing after week two',
				'The same privileges as your first unit'
			]
		},
		{
			id: 'ait-soar-window',
			type: 'choice',
			prompt: 'When do most soldiers assigned to the Special Operations Aviation Training Battalion get selected?',
			answer: 'As IET trainees nearing the end of AIT',
			options: [
				'As IET trainees nearing the end of AIT',
				'After two years in a line unit',
				'Only after making sergeant',
				'During Basic Combat Training'
			]
		},
		{
			id: 'ait-composites',
			type: 'choice',
			prompt: 'Advanced composites instruction in the 15G course expanded to how many hours?',
			answer: '137 hours',
			options: ['137 hours', '73 hours', '40 hours', '200 hours']
		}
	]
};

// ------------------------------------------------------------------- ranks

/**
 * Everything about rank, under one roof: the table, the dress insignia, and the
 * subdued patches worn on OCP.
 *
 * These were three separate blocks. They are one because they are one subject —
 * a rank you can name, recognise on a dress uniform and recognise on a field
 * uniform is one piece of knowledge, and splitting it three ways meant three
 * progress bars for it and three places to look it up. Nothing was dropped in
 * the merge; every item that existed still exists.
 */
const RANK_BLOCK = (() => {
	const items = [...rankItems()];

	// --- recognition by sight, dress insignia -------------------------------
	const dress = RANKS.map(([title, abbr]) => ({ title, abbr, art: insigniaFor(abbr) })).filter(
		(r) => r.art
	);
	const dressNames = dress.map((r) => `${r.title} (${r.abbr})`);
	const dressItems = dress.map(({ title, abbr, art }, i) => ({
		id: `ins-${abbr}`,
		type: 'choice',
		prompt: 'Which rank is this, in full colour?',
		image: art,
		imageAlt: 'U.S. Army rank insignia',
		answer: `${title} (${abbr})`,
		options: distractors(`${title} (${abbr})`, nearestNames(dressNames, i, 3), 4)
	}));

	// Candidate insignia slots in ahead of WO1 in both sets, so its neighbours
	// really are its neighbours. Appending it instead would leave its distractors
	// twenty ranks away.
	const dressWocAt = dress.findIndex((r) => r.abbr === 'WO1');
	if (dressWocAt >= 0 && insigniaFor('woc')) {
		dressItems.splice(dressWocAt, 0, {
			id: 'ins-woc',
			type: 'choice',
			prompt: 'Which rank is this, in full colour?',
			image: insigniaFor('woc'),
			imageAlt: 'U.S. Army Warrant Officer Candidate insignia',
			answer: 'Warrant Officer Candidate (WOC)',
			options: [
				'Warrant Officer Candidate (WOC)',
				'Warrant Officer 1 (WO1)',
				'Chief Warrant Officer 2 (CW2)',
				'Chief Warrant Officer 3 (CW3)'
			]
		});
	}
	items.push(...dressItems);

	items.push({
		id: 'ins-pvt-none',
		type: 'choice',
		prompt: 'Which rank wears no insignia at all?',
		answer: 'Private (PVT), E-1',
		options: [
			'Private (PVT), E-1',
			'Private (PV2), E-2',
			'Private First Class (PFC), E-3',
			'Specialist (SPC), E-4'
		]
	});

	// --- recognition by sight, subdued OCP patches --------------------------
	const ocp = RANKS.map(([title, abbr]) => ({ title, abbr, art: ocpInsigniaFor(abbr) })).filter(
		(r) => r.art
	);
	const ocpNames = ocp.map((r) => `${r.title} (${r.abbr})`);
	const ocpItems = ocp.map(({ title, abbr, art }, i) => ({
		id: `ocp-${abbr}`,
		type: 'choice',
		prompt: 'Which rank is this, worn on OCP?',
		image: art,
		imageKind: 'photo',
		imageAlt: 'U.S. Army subdued rank insignia on the OCP uniform',
		answer: `${title} (${abbr})`,
		options: distractors(`${title} (${abbr})`, nearestNames(ocpNames, i, 3), 4)
	}));

	/**
	 * Warrant Officer Candidate is not a rank, so it is not in RANKS — it is what
	 * is worn at Warrant Officer Candidate School, before appointment to WO1.
	 * It belongs here anyway: it is the patch on the people training to fly, and
	 * lettering rather than a device makes it unlike anything else on a uniform.
	 * Slotted in ahead of WO1 so it sits where it belongs in the progression.
	 */
	const wocAt = ocp.findIndex((r) => r.abbr === 'WO1');
	const wocItem = {
		id: 'ocp-woc',
		type: 'choice',
		prompt: 'Which rank is this, worn on OCP?',
		image: ocpInsigniaFor('woc'),
		imageKind: 'photo',
		imageAlt: 'U.S. Army Warrant Officer Candidate insignia on the OCP uniform',
		answer: 'Warrant Officer Candidate (WOC)',
		options: [
			'Warrant Officer Candidate (WOC)',
			'Warrant Officer 1 (WO1)',
			'Chief Warrant Officer 2 (CW2)',
			'Chief Warrant Officer 3 (CW3)'
		]
	};
	if (wocAt >= 0 && wocItem.image) ocpItems.splice(wocAt, 0, wocItem);
	items.push(...ocpItems);

	items.push(
		{
			id: 'ocp-woc-means',
			type: 'choice',
			prompt: 'What does the W.O.C. patch mean?',
			answer:
				'Warrant Officer Candidate — worn at Warrant Officer Candidate School, before appointment to WO1',
			options: [
				'Warrant Officer Candidate — worn at Warrant Officer Candidate School, before appointment to WO1',
				'Warrant Officer Chief — the senior warrant officer in a unit',
				'Warrant Officer Corps — worn by every warrant officer',
				'Warrant Officer Commissioned — a warrant officer holding a commission'
			]
		},
		{
			id: 'ocp-rule-gold',
			type: 'choice',
			prompt: 'On the OCP uniform, what does a gold dress device become?',
			answer: 'Tan',
			options: ['Tan', 'Black', 'Olive green', 'It stays gold']
		},
		{
			id: 'ocp-rule-silver',
			type: 'choice',
			prompt: 'On the OCP uniform, what does a silver dress device become?',
			answer: 'Black',
			options: ['Black', 'Tan', 'Grey', 'It stays silver']
		}
	);

	// --- reading material ---------------------------------------------------
	const row = ([title, abbr, grade, remark]) => ({
		label: grade ? `${abbr} · ${grade}` : abbr,
		body: `${title} — ${remark}`,
		images: [
			{ src: insigniaFor(abbr), kind: 'art' },
			{ src: ocpInsigniaFor(abbr), kind: 'photo' }
		].filter((im) => im.src)
	});

	const learn = [
		{
			label: 'RULE',
			body: 'Gold becomes tan on OCP. Silver becomes black. The shape never changes.'
		},
		...RANKS.flatMap((rank) =>
			rank[1] === 'WO1' && (insigniaFor('woc') || ocpInsigniaFor('woc'))
				? [
						{
							label: 'WOC',
							body: 'Warrant Officer Candidate — at school, not yet appointed. Not a rank.',
							images: [
								{ src: insigniaFor('woc'), kind: 'art' },
								{ src: ocpInsigniaFor('woc'), kind: 'photo' }
							].filter((im) => im.src)
						},
						row(rank)
					]
				: [row(rank)]
		)
	];

	return {
		key: 'ranks',
		name: 'Ranks & insignia',
		source: 'GB',
		ref: '6-1',
		blurb:
			'Every rank: the title, the pay grade, the job, and what it looks like in full colour and on OCP.',
		learn,
		note: 'Enlisted rank builds from chevrons on top and rockers underneath, officers use bars, oak leaves, an eagle, then stars. Never address someone by pay grade. Full-colour artwork is public domain, from Wikimedia Commons; officer OCP photographs are public domain from the U.S. Department of Defense, and the enlisted and warrant OCP photographs are reproduced from product images, though the insignia designs themselves are U.S. Army works.',
		items
	};
})();

// ------------------------------------------------------- unit organisation

/**
 * Who commands what, and what the echelons are called. Rank means little until
 * you know the size of the thing a rank commands — and the cavalry and
 * artillery use different words for the same echelons, which is the part that
 * catches people out.
 *
 * Sizes are the Army's own approximations and vary by branch and formation, so
 * they are taught as ranges rather than as figures to be recited.
 */
const UNIT_BLOCK = (() => {
	// name, size, who commands it, senior NCO, note
	const ECHELONS = [
		['Team', '4 soldiers', 'Sergeant (SGT)', null, 'The smallest element. Two teams make a squad.'],
		['Squad', '8–10 soldiers', 'Staff Sergeant (SSG)', null, 'The basic tactical unit.'],
		[
			'Platoon',
			'16–40 soldiers',
			'Lieutenant (2LT or 1LT)',
			'Sergeant First Class (SFC)',
			'Three or four squads. The platoon sergeant runs it day to day.'
		],
		[
			'Company',
			'100–200 soldiers',
			'Captain (CPT)',
			'First Sergeant (1SG)',
			'Three or four platoons. Called a battery in artillery and a troop in cavalry.'
		],
		[
			'Battalion',
			'300–1,000 soldiers',
			'Lieutenant Colonel (LTC)',
			'Command Sergeant Major (CSM)',
			'Four to six companies. Called a squadron in cavalry.'
		],
		[
			'Brigade',
			'3,000–5,000 soldiers',
			'Colonel (COL)',
			'Command Sergeant Major (CSM)',
			'Two to five battalions. Some are called regiments or groups — the 160th SOAR is a regiment.'
		],
		[
			'Division',
			'10,000–18,000 soldiers',
			'Major General (MG)',
			'Command Sergeant Major (CSM)',
			'Three or more brigades.'
		],
		[
			'Corps',
			'20,000–45,000 soldiers',
			'Lieutenant General (LTG)',
			'Command Sergeant Major (CSM)',
			'Two to five divisions.'
		]
	];

	const names = ECHELONS.map((e) => e[0]);
	const commanders = [...new Set(ECHELONS.map((e) => e[2]))];

	const items = [
		...ECHELONS.map(([name, size, cmd]) => ({
			id: `un-cmd-${name}`,
			type: 'choice',
			prompt: `Which rank commands a ${name.toLowerCase()}?`,
			answer: cmd,
			options: distractors(cmd, commanders, 4)
		})),
		...ECHELONS.map(([name, size]) => ({
			id: `un-size-${name}`,
			type: 'choice',
			prompt: `About how many soldiers are in a ${name.toLowerCase()}?`,
			answer: size,
			options: distractors(
				size,
				ECHELONS.map((e) => e[1]),
				4
			)
		})),
		{
			id: 'un-order',
			type: 'order',
			prompt: 'Put the echelons in order, smallest first.',
			answer: names
		},
		{
			id: 'un-cav-company',
			type: 'choice',
			prompt: 'In a cavalry unit, what is a company called?',
			answer: 'A troop',
			options: ['A troop', 'A squadron', 'A battery', 'A section']
		},
		{
			id: 'un-cav-battalion',
			type: 'choice',
			prompt: 'In a cavalry unit, what is a battalion called?',
			answer: 'A squadron',
			options: ['A squadron', 'A troop', 'A regiment', 'A battery']
		},
		{
			id: 'un-arty-company',
			type: 'choice',
			prompt: 'In an artillery unit, what is a company called?',
			answer: 'A battery',
			options: ['A battery', 'A troop', 'A squadron', 'A section']
		},
		{
			id: 'un-soar',
			type: 'choice',
			prompt: 'The 160th SOAR is organised as which kind of unit?',
			answer: 'A regiment, of battalion-sized units',
			options: [
				'A regiment, of battalion-sized units',
				'A division, of brigade-sized units',
				'A company, of platoon-sized units',
				'A corps, of division-sized units'
			]
		},
		{
			id: 'un-1sg-vs-csm',
			type: 'choice',
			prompt: 'A first sergeant is the senior NCO of what?',
			answer: 'A company',
			options: ['A company', 'A battalion', 'A brigade', 'A platoon']
		},
		{
			id: 'un-csm-level',
			type: 'choice',
			prompt: 'A command sergeant major is the senior enlisted advisor at what level?',
			answer: 'Battalion and above',
			options: ['Battalion and above', 'Company and above', 'Platoon and above', 'Squad and above']
		}
	];

	return {
		key: 'units',
		name: 'Unit organization',
		source: 'GB',
		// Chapter, not paragraph. The Green Book covers unit organisation, but the
		// exact paragraph was not checked against the pamphlet, so it says so
		// rather than citing a number that might be wrong.
		ref: 'ch. 6 (UNVERIFIED)',
		blurb: 'Squad to corps: how big, who commands it, and what the cavalry calls it instead.',
		learn: ECHELONS.map(([name, size, cmd, nco, note]) => ({
			label: name.toUpperCase(),
			body: `${size} · commanded by ${cmd}${nco ? ` · senior NCO ${nco}` : ''} — ${note}`
		})),
		note: 'Sizes are approximate and vary by branch and formation; learn the order and the commander, not the exact headcount. Cavalry and artillery rename the middle echelons — troop and squadron for cavalry, battery for artillery — but the size and the commanding rank do not change.',
		items
	};
})();

// ------------------------------------------------- what the three tiers are

/**
 * The tier a rank belongs to explains more than the rank itself. It also
 * contains the distinction most often got wrong — a Specialist and a Corporal
 * are both E-4, but only one of them is an NCO.
 */
const TIER_BLOCK = (() => {
	const items = [
		{
			id: 'ti-junior',
			type: 'choice',
			prompt: 'Which ranks are junior enlisted rather than NCOs?',
			answer: 'PVT, PV2, PFC and SPC',
			options: [
				'PVT, PV2, PFC and SPC',
				'PVT, PV2 and PFC only',
				'PVT through CPL',
				'PVT through SGT'
			]
		},
		{
			id: 'ti-spc-cpl',
			type: 'choice',
			prompt: 'Specialist and Corporal are both E-4. What is the difference?',
			answer: 'A corporal is an NCO; a specialist is not',
			options: [
				'A corporal is an NCO; a specialist is not',
				'A specialist outranks a corporal',
				'A corporal is a warrant officer',
				'There is no difference; the titles are interchangeable'
			]
		},
		{
			id: 'ti-nco-range',
			type: 'choice',
			prompt: 'Which ranks make up the noncommissioned officer corps?',
			answer: 'Corporal through Sergeant Major of the Army',
			options: [
				'Corporal through Sergeant Major of the Army',
				'Sergeant through Sergeant Major of the Army',
				'Private First Class through Sergeant Major',
				'Staff Sergeant through Command Sergeant Major'
			]
		},
		{
			id: 'ti-nco-role',
			type: 'choice',
			prompt: 'What are noncommissioned officers responsible for?',
			answer: 'Training soldiers and executing the mission day to day',
			options: [
				'Training soldiers and executing the mission day to day',
				'Signing orders and commanding units',
				'Technical maintenance only',
				'Administration and pay'
			]
		},
		{
			id: 'ti-warrant-what',
			type: 'choice',
			prompt: 'What is a warrant officer?',
			answer: 'A technical specialist who stays in one field for a career',
			options: [
				'A technical specialist who stays in one field for a career',
				'An NCO who has been promoted past sergeant major',
				'An officer candidate who has not finished training',
				'A civilian expert attached to a unit'
			]
		},
		{
			id: 'ti-warrant-wo1',
			type: 'choice',
			prompt: 'Where does a WO1 get their authority from?',
			answer: 'A warrant from the Secretary of the Army',
			options: [
				'A warrant from the Secretary of the Army',
				'A commission from the President',
				'An enlistment contract',
				'An appointment by their battalion commander'
			]
		},
		{
			id: 'ti-warrant-cw2',
			type: 'choice',
			prompt: 'What changes when a warrant officer is promoted to CW2?',
			answer: 'They are commissioned by the President',
			options: [
				'They are commissioned by the President',
				'They stop being a technical specialist',
				'They transfer to the NCO corps',
				'Nothing changes but the pay'
			]
		},
		{
			id: 'ti-warrant-fly',
			type: 'choice',
			prompt: 'In an Army aviation unit, who flies most of the aircraft?',
			answer: 'Warrant officers',
			options: ['Warrant officers', 'Noncommissioned officers', 'Junior enlisted', 'Generals']
		},
		{
			id: 'ti-commission',
			type: 'choice',
			prompt: 'A commissioned officer holds a commission from whom?',
			answer: 'The President, confirmed by the Senate',
			options: [
				'The President, confirmed by the Senate',
				'The Secretary of the Army',
				'Their commanding general',
				'The Chief of Staff of the Army'
			]
		},
		{
			id: 'ti-commission-sources',
			type: 'choice',
			prompt: 'Which of these is NOT a route to a commission?',
			answer: 'Promotion from sergeant major',
			options: [
				'Promotion from sergeant major',
				'West Point',
				'ROTC',
				'Officer Candidate School'
			]
		},
		{
			id: 'ti-officer-role',
			type: 'choice',
			prompt: 'What are commissioned officers responsible for?',
			answer: 'Commanding units and being accountable for everything the unit does',
			options: [
				'Commanding units and being accountable for everything the unit does',
				'Training soldiers in individual tasks',
				'Maintaining aircraft and equipment',
				'Running the motor pool'
			]
		},
		{
			id: 'ti-salute',
			type: 'choice',
			prompt: 'Which tiers of rank are saluted?',
			answer: 'Warrant officers and commissioned officers',
			options: [
				'Warrant officers and commissioned officers',
				'Commissioned officers only',
				'Everyone senior to you',
				'Noncommissioned officers and above'
			]
		}
	];

	return {
		key: 'tiers',
		name: 'Enlisted, warrant, officer',
		source: 'GB',
		ref: 'ch. 6 (UNVERIFIED)',
		blurb: 'What each tier is for, and where their authority actually comes from.',
		learn: [
			{
				label: 'JUNIOR ENLISTED',
				body: 'PVT, PV2, PFC, SPC (E-1 to E-4). They do the work of the Army. They are not NCOs and do not have NCO authority.'
			},
			{
				label: 'NCO',
				body: 'CPL through SMA (E-4 to E-9). The backbone: they train soldiers and execute the mission. A corporal and a specialist are both E-4, but only the corporal is an NCO — that is the whole point of the rank.'
			},
			{
				label: 'WARRANT',
				body: 'WO1 through CW5. Technical specialists who stay in one field for a career rather than moving between jobs. In an aviation unit they are the pilots.'
			},
			{
				label: 'WARRANT — AUTHORITY',
				body: 'A WO1 holds a warrant from the Secretary of the Army. On promotion to CW2 they are commissioned by the President, the same as any other commissioned officer.'
			},
			{
				label: 'COMMISSIONED',
				body: '2LT through GEN. They hold a commission from the President, confirmed by the Senate, and are accountable for everything their unit does or fails to do. Commissions come through West Point, ROTC, Officer Candidate School, or direct commission for professions such as medicine and law.'
			},
			{
				label: 'SALUTING',
				body: 'Warrant officers and commissioned officers are saluted. NCOs are not.'
			}
		],
		note: 'The distinction that matters most day to day is corporal against specialist: the same pay grade, but the corporal carries NCO authority. The one that matters most for the 160th is the warrant officer track, because that is who flies the aircraft.',
		items
	};
})();

// ------------------------------------------------- unit patches and posts

/**
 * The patch on the left shoulder says which formation a soldier belongs to, and
 * every formation lives somewhere. Learning the pair together is the point:
 * "82nd Airborne" and "Fort Bragg" are one fact, not two.
 *
 * Active component only. The Guard and Reserve would triple the list without
 * making it more useful to someone about to be stationed at Fort Campbell.
 *
 * Post names are the ones in use after the 2025 restorations — Fort Bragg, not
 * Fort Liberty; Fort Hood, not Fort Cavazos. Anything written before mid-2025
 * will disagree, which is exactly why they are worth learning from a current
 * source rather than an old chart.
 */
const PATCH_BLOCK = (() => {
	// key, unit, post, nickname or note
	const SHORT = {
		'1id': '1 ID',
		'2id': '2 ID',
		'3id': '3 ID',
		'4id': '4 ID',
		'7id': '7 ID',
		'10mtn': '10 MTN',
		'25id': '25 ID',
		'1ad': '1 AD',
		'1cd': '1 CAV',
		'11abn': '11 ABN',
		'82abn': '82 ABN',
		'101abn': '101 ABN',
		usasoc: 'USASOC',
		arsoac: 'ARSOAC',
		'160soar': '160 SOAR'
	};

	const UNITS = [
		['1id', '1st Infantry Division', 'Fort Riley, Kansas', 'The Big Red One — the oldest division in the Army'],
		['2id', '2nd Infantry Division', 'Camp Humphreys, South Korea', 'Indianhead — the only division forward-stationed in Korea'],
		['3id', '3rd Infantry Division', 'Fort Stewart, Georgia', 'Rock of the Marne'],
		['4id', '4th Infantry Division', 'Fort Carson, Colorado', 'Ivy Division — the four ivy leaves are a pun on IV'],
		['7id', '7th Infantry Division', 'Joint Base Lewis-McChord, Washington', 'Bayonet — the red hourglass'],
		['10mtn', '10th Mountain Division', 'Fort Drum, New York', 'Climb to Glory — crossed bayonets under a MOUNTAIN tab'],
		['25id', '25th Infantry Division', 'Schofield Barracks, Hawaii', 'Tropic Lightning — a lightning bolt on a taro leaf'],
		['1ad', '1st Armored Division', 'Fort Bliss, Texas', 'Old Ironsides'],
		['1cd', '1st Cavalry Division', 'Fort Hood, Texas', 'The First Team — the largest patch in the Army'],
		[
			'11abn',
			'11th Airborne Division',
			'Alaska — JBER and Fort Wainwright',
			'Arctic Angels — reactivated in 2022 for cold-weather warfare'
		],
		['82abn', '82nd Airborne Division', 'Fort Bragg, North Carolina', 'All American — the double A'],
		[
			'101abn',
			'101st Airborne Division (Air Assault)',
			'Fort Campbell, Kentucky',
			'Screaming Eagles — air assault, and the 160th’s home post'
		]
	];

	// The three that matter most for this pipeline, kept separate because they
	// are commands and a regiment rather than divisions.
	const SOF = [
		[
			'usasoc',
			'U.S. Army Special Operations Command (USASOC)',
			'Fort Bragg, North Carolina',
			'The arrowhead and dagger. Soldiers in the 160th wear this patch.'
		],
		[
			'arsoac',
			'U.S. Army Special Operations Aviation Command (ARSOAC)',
			'Fort Bragg, North Carolina',
			'The command the 160th belongs to.'
		],
		[
			'160soar',
			'160th Special Operations Aviation Regiment (SOAR)',
			'Fort Campbell, Kentucky',
			'The Night Stalkers. This is the regimental crest, not a shoulder patch.'
		]
	];

	const ALL = [...UNITS, ...SOF].filter(([key]) => patchFor(key));
	const unitNames = ALL.map((u) => u[1]);
	const posts = [...new Set(ALL.map((u) => u[2]))];

	const items = [
		...ALL.map(([key, unit]) => ({
			id: `pt-${key}`,
			type: 'choice',
			prompt: 'Which unit wears this?',
			image: patchFor(key),
			imageKind: 'patch',
			imageAlt: 'U.S. Army unit insignia',
			answer: unit,
			options: distractors(unit, unitNames, 4)
		})),
		...ALL.map(([key, unit, post]) => ({
			id: `pt-post-${key}`,
			type: 'choice',
			prompt: `Where is the ${unit} stationed?`,
			answer: post,
			options: distractors(post, posts, 4)
		})),
		{
			id: 'pt-campbell',
			type: 'choice',
			prompt: 'Which division shares Fort Campbell with the 160th SOAR?',
			answer: '101st Airborne Division (Air Assault)',
			options: [
				'101st Airborne Division (Air Assault)',
				'82nd Airborne Division',
				'10th Mountain Division',
				'11th Airborne Division'
			]
		},
		{
			id: 'pt-160-patch',
			type: 'choice',
			prompt: 'Which shoulder patch does a soldier in the 160th SOAR wear?',
			answer: 'The USASOC patch',
			options: [
				'The USASOC patch',
				'A 160th SOAR patch',
				'The 101st Airborne patch',
				'No patch at all'
			]
		},
		{
			id: 'pt-side',
			type: 'choice',
			prompt: 'Which shoulder carries the patch of the unit you are currently assigned to?',
			answer: 'The left',
			options: ['The left', 'The right', 'Either', 'Both']
		},
		{
			id: 'pt-combat-patch',
			type: 'choice',
			prompt: 'What does a patch worn on the RIGHT shoulder mean?',
			answer: 'It is a combat patch — a unit you deployed to a combat zone with',
			options: [
				'It is a combat patch — a unit you deployed to a combat zone with',
				'It is the unit you are assigned to now',
				'It is the unit you did Basic Training with',
				'It marks a promotion'
			]
		},
		{
			id: 'pt-renamed',
			type: 'choice',
			prompt: 'Fort Bragg was briefly renamed to what, before the 2025 restoration?',
			answer: 'Fort Liberty',
			options: ['Fort Liberty', 'Fort Cavazos', 'Fort Novosel', 'Fort Moore']
		}
	];

	return {
		key: 'patches',
		name: 'Unit patches & posts',
		source: 'GB',
		ref: 'ch. 6 (UNVERIFIED)',
		blurb: 'Active duty divisions by sight, and the post each one calls home.',
		// Short designations in the label column: the full names are long enough
		// to squeeze the body into a sliver on a phone.
		learn: ALL.map(([key, unit, post, note]) => ({
			label: SHORT[key] ?? key.toUpperCase(),
			body: `${unit} — ${post}. ${note}`,
			images: [{ src: patchFor(key), kind: 'patch' }]
		})),
		note: 'Active component only. Post names are the ones restored in 2025 — Fort Bragg rather than Fort Liberty, Fort Hood rather than Fort Cavazos — so anything printed between 2023 and 2025 will disagree. The 160th has no shoulder patch of its own: its soldiers wear the USASOC patch, and the pegasus shown here is the regimental crest. All artwork is public domain, from Wikimedia Commons.',
		items
	};
})();

// -------------------------------------------------- basic equipment by sight

/**
 * Recognising the Army's common weapons, vehicles and aircraft.
 *
 * Wrong answers are drawn from the same class — a rifle is never offered as the
 * answer to a picture of a tank. Across classes the question is trivial and
 * teaches nothing; within a class it is a real one, because a Bradley and a
 * Stryker at a distance are the same silhouette to an untrained eye.
 */
const EQUIPMENT_BLOCK = (() => {
	const withArt = BASIC_EQUIPMENT.filter((e) => equipmentImage(e.key));
	const namesByKind = {};
	for (const item of withArt) {
		(namesByKind[item.kind] ??= []).push(item.name);
	}

	const items = [
		...withArt.map((eq) => ({
			id: `eq-${eq.key}`,
			type: 'choice',
			prompt: 'What is this?',
			image: equipmentImage(eq.key),
			imageKind: 'patch',
			imageAlt: `U.S. Army equipment: ${eq.role.toLowerCase()}`,
			answer: eq.name,
			options: distractors(eq.name, namesByKind[eq.kind], 4)
		})),
		...withArt.map((eq) => ({
			id: `eq-role-${eq.key}`,
			type: 'choice',
			prompt: `What is the ${eq.name} for?`,
			answer: eq.role,
			options: distractors(
				eq.role,
				withArt.map((e) => e.role),
				4
			)
		})),
		{
			id: 'eq-saw',
			type: 'choice',
			prompt: 'Which weapon is the squad automatic weapon?',
			answer: 'M249 (SAW)',
			options: ['M249 (SAW)', 'M240B', 'M2 (Ma Deuce)', 'M320']
		},
		{
			id: 'eq-m9',
			type: 'choice',
			prompt: 'Which weapon replaced the M9 Beretta as the Army’s sidearm?',
			answer: 'M17',
			options: ['M17', 'M4', 'M320', 'M249 (SAW)']
		},
		{
			id: 'eq-556',
			type: 'choice',
			prompt: 'Which two weapons here fire 5.56 mm?',
			answer: 'The M4 and the M249',
			options: [
				'The M4 and the M249',
				'The M4 and the M240B',
				'The M249 and the M240B',
				'The M240B and the M2'
			]
		},
		{
			id: 'eq-762',
			type: 'choice',
			prompt: 'What calibre is the M240B?',
			answer: '7.62 mm',
			options: ['7.62 mm', '5.56 mm', '.50 calibre', '40 mm']
		},
		{
			id: 'eq-50cal',
			type: 'choice',
			prompt: 'Which weapon is the .50 calibre heavy machine gun?',
			answer: 'M2 (Ma Deuce)',
			options: ['M2 (Ma Deuce)', 'M240B', 'M249 (SAW)', 'AT4']
		},
		{
			id: 'eq-at4-reuse',
			type: 'choice',
			prompt: 'What happens to an AT4 launcher after it is fired?',
			answer: 'It is discarded — the launcher is single-shot',
			options: [
				'It is discarded — the launcher is single-shot',
				'It is reloaded from a magazine',
				'It is returned to the armourer for reloading',
				'It is belt-fed and keeps firing'
			]
		},
		{
			id: 'eq-tank-vs-ifv',
			type: 'choice',
			prompt: 'What carries dismounting infantry — an M1 Abrams or an M2 Bradley?',
			answer: 'The Bradley — a tank carries no passengers',
			options: [
				'The Bradley — a tank carries no passengers',
				'The Abrams — that is what the rear hatch is for',
				'Both carry a squad',
				'Neither carries anyone but its crew'
			]
		},
		{
			id: 'eq-stryker-wheels',
			type: 'choice',
			prompt: 'What distinguishes a Stryker from a Bradley at a glance?',
			answer: 'The Stryker has eight wheels; the Bradley is tracked',
			options: [
				'The Stryker has eight wheels; the Bradley is tracked',
				'The Stryker is tracked; the Bradley has wheels',
				'The Stryker has two turrets',
				'They are the same vehicle with different names'
			]
		},
		{
			id: 'eq-chinook-rotors',
			type: 'choice',
			prompt: 'Which Army helicopter has no tail rotor, and why?',
			answer: 'The CH-47 — its two main rotors turn opposite ways',
			options: [
				'The CH-47 — its two main rotors turn opposite ways',
				'The UH-60 — its tail is a stabiliser only',
				'The AH-64 — its tail rotor is inside the fin',
				'They all have tail rotors'
			]
		},
		{
			id: 'eq-abrams-crew',
			type: 'choice',
			prompt: 'How many crew does an M1 Abrams have?',
			answer: 'Four — commander, gunner, loader, driver',
			options: [
				'Four — commander, gunner, loader, driver',
				'Three — commander, gunner, driver',
				'Two — commander and driver',
				'Five — with a dedicated radio operator'
			]
		},
		{
			id: 'eq-hmmwv-replace',
			type: 'choice',
			prompt: 'Which vehicle is replacing the HMMWV in its light tactical role?',
			answer: 'The JLTV',
			options: ['The JLTV', 'The Stryker', 'The FMTV', 'The Bradley']
		}
	];

	return {
		key: 'equipment',
		name: 'Equipment — the basics',
		source: 'GB',
		ref: 'ch. 4 (UNVERIFIED)',
		blurb: 'The weapons, vehicles and aircraft you will see, and what each one is for.',
		learn: withArt.map((eq) => ({
			label: eq.name,
			body: `${eq.role} — ${eq.fact}`,
			images: [{ src: equipmentImage(eq.key), kind: 'patch' }]
		})),
		note: 'Wrong answers come from the same class, so a picture of a tank never offers a rifle as an option — across classes the question answers itself. Calibres, roles and what replaced what are the durable facts; ranges, weights and crew loads vary by variant and by year, so they are left out rather than taught approximately. Photographs are public domain or CC0 works of the U.S. federal government.',
		items
	};
})();

// ------------------------------------- the 160th's aircraft, and 15G's trade

/**
 * The advanced half of equipment recognition: the airframes Ashlyn would
 * actually work on, and the vocabulary of the job she would do to them.
 *
 * Two things worth keeping straight, because they are the whole point of the
 * block. First, an MH- airframe is not the aircraft it came from — the 160th
 * flies modified variants, and the modifications are why the regiment exists.
 * Second, a 15G repairs structures, so the words that matter are structural:
 * stringers, longerons, bulkheads, skin.
 */
const SOAR_BLOCK = (() => {
	const AIRCRAFT = [
		{
			key: 'mh6',
			name: 'MH-6M Little Bird',
			base: 'MD 530F',
			role: 'Light assault',
			fact: 'Carries operators on external benches either side of the fuselage rather than inside. Small enough to land where nothing else can.'
		},
		{
			key: 'ah6',
			name: 'AH-6M Little Bird',
			base: 'MD 530F',
			role: 'Light attack',
			fact: 'The armed Little Bird. Same airframe as the MH-6M with weapons in place of the benches.'
		},
		{
			key: 'mh60m',
			name: 'MH-60M Black Hawk',
			base: 'UH-60',
			role: 'Assault',
			fact: 'The regiment’s workhorse. A UH-60 airframe with special operations avionics, refuelling probe and terrain-following radar.'
		},
		{
			key: 'dap',
			name: 'MH-60M DAP',
			base: 'UH-60',
			role: 'Gunship and escort',
			fact: 'Direct Action Penetrator — an armed MH-60 that escorts the assault aircraft rather than carrying troops.'
		},
		{
			key: 'mh47g',
			name: 'MH-47G Chinook',
			base: 'CH-47',
			role: 'Heavy-lift assault',
			fact: 'Tandem rotor, long range, air-refuellable. The aircraft for a long infiltration with a lot of people.'
		}
	];

	const withArt = AIRCRAFT.filter((a) => soarImage(a.key));
	const names = withArt.map((a) => a.name);
	const bases = [...new Set(AIRCRAFT.map((a) => a.base))];

	// 15G structural vocabulary — the parts of an airframe a structural repairer
	// actually repairs and replaces.
	const STRUCTURE = [
		['Skin', 'The outer surface of the aircraft. What you see, and the first thing damaged.'],
		['Stringer', 'A lengthwise stiffener running along the fuselage, supporting the skin.'],
		['Longeron', 'A heavier lengthwise member carrying much of the fuselage’s bending load.'],
		['Bulkhead', 'A crosswise structural wall giving the fuselage its shape and dividing it into sections.'],
		['Beam', 'A load-carrying structural member.']
	];

	const items = [
		...withArt.map((a) => ({
			id: `so-${a.key}`,
			type: 'choice',
			prompt: 'Which 160th aircraft is this?',
			image: soarImage(a.key),
			imageKind: 'patch',
			imageAlt: `160th SOAR aircraft: ${a.role.toLowerCase()}`,
			answer: a.name,
			options: distractors(a.name, names, 4)
		})),
		...AIRCRAFT.map((a) => ({
			id: `so-role-${a.key}`,
			type: 'choice',
			prompt: `What is the ${a.name} for?`,
			answer: a.role,
			options: distractors(
				a.role,
				AIRCRAFT.map((x) => x.role),
				4
			)
		})),
		...AIRCRAFT.filter((a) => a.key !== 'ah6' && a.key !== 'dap').map((a) => ({
			id: `so-base-${a.key}`,
			type: 'choice',
			prompt: `Which airframe is the ${a.name} built from?`,
			answer: a.base,
			options: distractors(a.base, bases, 4)
		})),
		{
			id: 'so-dap-means',
			type: 'choice',
			prompt: 'What does DAP stand for?',
			answer: 'Direct Action Penetrator',
			options: [
				'Direct Action Penetrator',
				'Deployable Assault Platform',
				'Defensive Aerial Package',
				'Direct Attack Protection'
			]
		},
		{
			id: 'so-mh6-benches',
			type: 'choice',
			prompt: 'Where do operators ride on an MH-6M?',
			answer: 'On external benches either side of the fuselage',
			options: [
				'On external benches either side of the fuselage',
				'Inside the cabin, seated',
				'In a sling load beneath the aircraft',
				'In a pod on the tail boom'
			]
		},
		{
			id: 'so-mh47-rotors',
			type: 'choice',
			prompt: 'Which 160th aircraft has tandem rotors?',
			answer: 'MH-47G Chinook',
			options: ['MH-47G Chinook', 'MH-60M Black Hawk', 'MH-6M Little Bird', 'MH-60M DAP']
		},
		{
			id: 'so-hq',
			type: 'choice',
			prompt: 'Where is the 160th SOAR headquartered?',
			answer: 'Fort Campbell, Kentucky',
			options: [
				'Fort Campbell, Kentucky',
				'Fort Bragg, North Carolina',
				'Hunter Army Airfield, Georgia',
				'Joint Base Lewis-McChord, Washington'
			]
		},

		// --- 15G, the trade itself -----------------------------------------
		...STRUCTURE.map(([term, def]) => ({
			id: `so-str-${term}`,
			type: 'choice',
			prompt: `Which airframe structural member is this? "${def}"`,
			answer: term,
			options: distractors(
				term,
				STRUCTURE.map((s) => s[0]),
				4
			)
		})),
		{
			id: 'so-15g-what',
			type: 'choice',
			prompt: 'What does a 15G Aircraft Structural Repairer maintain?',
			answer: 'Aircraft structures — skin, frames and the airframe itself',
			options: [
				'Aircraft structures — skin, frames and the airframe itself',
				'Engines and drivetrain',
				'Avionics and electrical systems',
				'Weapons and ammunition systems'
			]
		},
		{
			id: 'so-15g-composite',
			type: 'choice',
			prompt: 'Which materials does a 15G repair besides sheet metal?',
			answer: 'Composites — fibreglass and carbon fibre',
			options: [
				'Composites — fibreglass and carbon fibre',
				'Ceramics and glass',
				'Hardwood and plywood',
				'Rubber and canvas only'
			]
		},
		{
			id: 'so-15g-forming',
			type: 'choice',
			prompt: 'Which metal-forming techniques does a structural repairer use to shape a part?',
			answer: 'Stretching and shrinking',
			options: [
				'Stretching and shrinking',
				'Casting and forging',
				'Welding and brazing only',
				'Injection moulding'
			]
		},
		{
			id: 'so-15g-corrosion',
			type: 'choice',
			prompt: 'Besides repair, what treatment does a 15G apply to aircraft metals?',
			answer: 'Corrosion control, with primers and paints',
			options: [
				'Corrosion control, with primers and paints',
				'Heat shielding tiles',
				'Radar-absorbent coating',
				'Anti-icing fluid'
			]
		},
		{
			id: 'so-avum',
			type: 'choice',
			prompt: 'What does AVUM stand for in Army aviation maintenance?',
			answer: 'Aviation Unit Maintenance',
			options: [
				'Aviation Unit Maintenance',
				'Aviation Universal Maintenance',
				'Airframe Vibration and Usage Monitoring',
				'Aviation Upgrade Modification'
			]
		},
		{
			id: 'so-avim',
			type: 'choice',
			prompt: 'Which maintenance level sits between unit level and depot?',
			answer: 'AVIM — Aviation Intermediate Maintenance',
			options: [
				'AVIM — Aviation Intermediate Maintenance',
				'AVUM — Aviation Unit Maintenance',
				'PMCS',
				'There is no level between them'
			]
		}
	];

	return {
		key: 'soar',
		name: '160th aircraft & the 15G trade',
		source: 'MOS',
		ref: '15G · 160th SOAR',
		blurb: 'The airframes the regiment flies, and the vocabulary of the job you would do to them.',
		learn: [
			...withArt.map((a) => ({
				label: a.name.replace(' Little Bird', '').replace(' Black Hawk', '').replace(' Chinook', ''),
				body: `${a.role} · built from the ${a.base} — ${a.fact}`,
				images: [{ src: soarImage(a.key), kind: 'patch' }]
			})),
			{
				label: 'FLEET',
				body: 'Roughly 50 Little Birds, 70 MH-47G and 70 MH-60M across the regiment. Treat the numbers as approximate — they are reported by secondary sources, not by the Army.'
			},
			{
				label: 'BASING',
				body: 'Regimental headquarters and two battalions at Fort Campbell, one at Hunter Army Airfield in Georgia, one at Joint Base Lewis-McChord in Washington.'
			},
			...STRUCTURE.map(([term, def]) => ({ label: term.toUpperCase(), body: def })),
			{
				label: 'AVUM',
				body: 'Aviation Unit Maintenance — done by the unit that flies the aircraft.'
			},
			{
				label: 'AVIM',
				body: 'Aviation Intermediate Maintenance — heavier work than a flying unit can do, lighter than depot.'
			},
			{
				label: 'DEPOT',
				body: 'The deepest level: rebuilds and overhauls, away from the operational unit.'
			}
		],
		note: 'An MH- airframe is not the aircraft it came from — the modifications are why the regiment exists, which is also why a structural repairer there is working on something rarer than a stock Black Hawk. Fleet numbers come from secondary reporting rather than the Army, so they are given as approximations and not drilled. The 15G duty descriptions are from the public MOS description rather than a technical manual; the structural vocabulary is standard airframe terminology.',
		items
	};
})();

export const BLOCKS = [...CORE_BLOCKS, AIT_BLOCK, TIER_BLOCK, RANK_BLOCK, UNIT_BLOCK, PATCH_BLOCK, EQUIPMENT_BLOCK, SOAR_BLOCK];

export const ALL_ITEMS = BLOCKS.flatMap((b) =>
	b.items.map((item) => ({ ...item, block: b.key, blockName: b.name, source: b.source }))
);

export const ITEM_BY_ID = new Map(ALL_ITEMS.map((i) => [i.id, i]));

/** Loose comparison for typed answers — punctuation and case are not the point. */
export function normalize(text) {
	return String(text ?? '')
		.toLowerCase()
		.replace(/[’']/g, "'")
		.replace(/[^a-z0-9' ]+/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

/** How close a typed answer is to the expected one, 0-1, by word overlap in order. */
export function similarity(given, expected) {
	const a = normalize(given).split(' ').filter(Boolean);
	const b = normalize(expected).split(' ').filter(Boolean);
	if (!a.length || !b.length) return 0;
	let matched = 0;
	let cursor = 0;
	for (const word of b) {
		const found = a.indexOf(word, cursor);
		if (found >= 0) {
			matched++;
			cursor = found + 1;
		}
	}
	return matched / b.length;
}
