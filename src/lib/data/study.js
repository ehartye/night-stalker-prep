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

export const SOURCES = {
	GB: {
		label: "TRADOC Pam 600-4, The Soldier's Green Book (26 AUG 25)",
		url: 'https://adminpubs.tradoc.army.mil/pamphlets/TP600-4.pdf'
	},
	LN: {
		label: 'TC 3-25.26, Map Reading and Land Navigation',
		url: 'https://www.armywriter.com/board/references/TC3-25x26-Part1.pdf'
	},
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
		prompt: `Phonetic alphabet — ${letter}`,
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
	['Master Sergeant', 'MSG', 'E-8', 'NCOIC at battalion and brigade'],
	['First Sergeant', '1SG', 'E-8', 'Senior NCO in a company'],
	['Sergeant Major', 'SGM', 'E-9', 'Senior NCO on a staff'],
	['Command Sergeant Major', 'CSM', 'E-9', 'Senior NCO at battalion and higher headquarters'],
	['Sergeant Major of the Army', 'SMA', 'E-9', 'Senior NCO in the Army; advisor to the Chief of Staff'],
	['Warrant Officer 1', 'WO1', 'W-1', 'Company and battalion staffs'],
	['Chief Warrant Officer 2', 'CW2', 'W-2', 'Company and battalion staffs'],
	['Chief Warrant Officer 3', 'CW3', 'W-3', 'Company and higher staffs'],
	['Chief Warrant Officer 4', 'CW4', 'W-4', 'Battalion and higher staffs'],
	['Chief Warrant Officer 5', 'CW5', 'W-5', 'Brigade and higher staffs'],
	['Second Lieutenant', '2LT', 'O-1', 'Platoon leader'],
	['First Lieutenant', '1LT', 'O-2', 'Company executive officer'],
	['Captain', 'CPT', 'O-3', 'Company commander; battalion staff officer'],
	['Major', 'MAJ', 'O-4', 'Battalion executive officer; brigade staff officer'],
	['Lieutenant Colonel', 'LTC', 'O-5', 'Battalion commander; division staff officer'],
	['Colonel', 'COL', 'O-6', 'Brigade commander; division staff officer']
];

function rankItems() {
	const grades = [...new Set(RANKS.map((r) => r[2]))];
	const out = [];
	for (const [title, abbr, grade, remark] of RANKS) {
		out.push({
			id: `rk-g-${abbr}`,
			type: 'choice',
			prompt: `Pay grade of ${title} (${abbr})`,
			answer: grade,
			options: distractors(grade, grades, 4)
		});
		out.push({
			id: `rk-r-${abbr}`,
			type: 'choice',
			prompt: `Which rank: ${remark}`,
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
				prompt: def,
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
				prompt: `Which article: "${t.slice(0, 90)}…"`,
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
		key: 'ranks',
		name: 'Rank structure',
		source: 'GB',
		ref: '6-1',
		blurb: 'Titles, pay grades, and what each one actually does. Never address someone by pay grade.',
		learn: RANKS.map(([title, abbr, grade, remark]) => ({ label: `${abbr} · ${grade}`, body: `${title} — ${remark}` })),
		items: rankItems()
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
					prompt: def,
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
		name: 'Rifle — cycle of function',
		source: 'RIF',
		ref: '2-8 to 2-10',
		blurb: 'Eight phases, in order. Four of them are where malfunctions happen.',
		learn: CYCLE_OF_FUNCTION.map((p, i) => ({ label: `${i + 1}.`, body: p })),
		note: 'The M4/M16 uses a direct impingement gas operating system. Malfunctions cluster in feeding, firing, extracting, and ejecting — which is why the order is worth knowing cold.',
		items: [
			{
				id: 'cf-order',
				type: 'order',
				prompt: 'Put the eight phases of the cycle of function in order.',
				answer: CYCLE_OF_FUNCTION
			},
			...CYCLE_OF_FUNCTION.slice(0, -1).map((phase, i) => ({
				id: `cf-next-${i}`,
				type: 'choice',
				prompt: `Which phase follows ${phase}?`,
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
					prompt: `Which category: "${task}"`,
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

// ---------------------------------------------------------- rank recognition

/**
 * Recognising a rank by sight is a different skill from knowing its pay grade,
 * and it is the one that actually gets used — you salute what you see before
 * you have time to recall a table.
 */
const INSIGNIA_BLOCK = (() => {
	const withArt = RANKS.map(([title, abbr]) => ({ title, abbr, art: insigniaFor(abbr) })).filter(
		(r) => r.art
	);
	const names = withArt.map((r) => `${r.title} (${r.abbr})`);

	const items = withArt.map(({ title, abbr, art }, i) => ({
		id: `ins-${abbr}`,
		type: 'choice',
		prompt: 'Which rank is this?',
		image: art,
		imageAlt: 'U.S. Army rank insignia',
		answer: `${title} (${abbr})`,
		options: distractors(`${title} (${abbr})`, nearestNames(names, i, 3), 4)
	}));

	items.push({
		id: 'ins-pvt-none',
		type: 'choice',
		prompt: 'Which rank wears no insignia at all?',
		answer: 'Private (PVT), E-1',
		options: ['Private (PVT), E-1', 'Private (PV2), E-2', 'Private First Class (PFC), E-3', 'Specialist (SPC), E-4']
	});

	return {
		key: 'insignia',
		name: 'Rank recognition',
		source: 'GB',
		ref: '6-1',
		blurb: 'Identify the rank by sight. This is the one you use every time you pass someone.',
		learn: [
			{ label: 'E-1', body: 'Private (PVT) wears no insignia.' },
			...withArt.map(({ title, abbr }) => ({ label: abbr, body: title, image: insigniaFor(abbr) }))
		],
		note: 'Enlisted rank builds from chevrons on top and rockers underneath. Officers use bars, oak leaves, an eagle, then stars. Insignia artwork is public domain, from Wikimedia Commons.',
		items
	};
})();

/**
 * The dress insignia are what you learn from; the OCP patches are what you
 * actually see on a uniform every day. They are not the same picture, and the
 * officer devices in particular change in a way that has to be taught.
 */
const SUBDUED_BLOCK = (() => {
	const withArt = RANKS.filter(([, abbr]) => ocpInsigniaFor(abbr)).map(([title, abbr]) => ({
		title,
		abbr,
		art: ocpInsigniaFor(abbr)
	}));
	const names = withArt.map((r) => `${r.title} (${r.abbr})`);

	const items = withArt.map(({ title, abbr, art }, i) => ({
		id: `ocp-${abbr}`,
		type: 'choice',
		prompt: 'Which rank is this, worn on OCP?',
		image: art,
		imageKind: 'photo',
		imageAlt: 'U.S. Army subdued rank insignia on the OCP uniform',
		answer: `${title} (${abbr})`,
		options: distractors(`${title} (${abbr})`, nearestNames(names, i, 3), 4)
	}));

	/**
	 * Warrant Officer Candidate is not a rank, so it is not in RANKS — it is what
	 * is worn at Warrant Officer Candidate School, before appointment to WO1.
	 * It belongs here anyway: it is the patch on the people training to fly, and
	 * lettering rather than a device makes it unlike anything else on a uniform.
	 * Slotted in ahead of WO1 so it sits where it belongs in the progression.
	 */
	const wocAt = withArt.findIndex((r) => r.abbr === 'WO1');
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
	if (wocAt >= 0 && wocItem.image) items.splice(wocAt, 0, wocItem);

	items.push(
		{
			id: 'ocp-woc-means',
			type: 'choice',
			prompt: 'What does the W.O.C. patch mean?',
			answer: 'Warrant Officer Candidate — worn at Warrant Officer Candidate School, before appointment to WO1',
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
			prompt: 'On OCP, what does a gold dress device become?',
			answer: 'Tan',
			options: ['Tan', 'Black', 'Olive green', 'It stays gold']
		},
		{
			id: 'ocp-rule-silver',
			type: 'choice',
			prompt: 'On OCP, what does a silver dress device become?',
			answer: 'Black',
			options: ['Black', 'Tan', 'Grey', 'It stays silver']
		}
	);

	return {
		key: 'subdued',
		name: 'Subdued rank (OCP)',
		source: 'AR',
		ref: '19-6',
		blurb: 'The same ranks as actually worn in the field, on fabric. Officer devices change colour.',
		learn: [
			{
				label: 'RULE',
				body: 'Gold becomes tan. Silver becomes black. The shape does not change.'
			},
			...withArt.flatMap(({ title, abbr }) =>
				abbr === 'WO1' && ocpInsigniaFor('woc')
					? [
							{
								label: 'WOC',
								body: 'Warrant Officer Candidate — at school, not yet appointed',
								image: ocpInsigniaFor('woc'),
								imageKind: 'photo'
							},
							{ label: abbr, body: title, image: ocpInsigniaFor(abbr), imageKind: 'photo' }
						]
					: [
							{
								label: abbr,
								// A blank patch is not a missing picture; it is the answer.
								body: abbr === 'PVT' ? `${title} — the patch is blank` : title,
								image: ocpInsigniaFor(abbr),
								imageKind: 'photo'
							}
						]
			)
		],
		note: 'Every rank is here, including the blank patch an E-1 wears and the Warrant Officer Candidate patch worn at school. Officer photographs are public domain, from the U.S. Department of Defense; enlisted and warrant photographs are reproduced from product images, though the insignia designs themselves are U.S. Army works.',
		items
	};
})();

export const BLOCKS = [...CORE_BLOCKS, AIT_BLOCK, INSIGNIA_BLOCK, SUBDUED_BLOCK];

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
