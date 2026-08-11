/** The pipeline, as discrete gates. Every fact here traces to the wiki research. */

export const GATES = [
	{
		key: 'bct',
		phase: '01',
		name: 'Basic Combat Training',
		post: 'Fort Jackson, SC',
		duration: '10 weeks',
		unit: null,
		decides:
			'Pass the Army Fitness Test general standard. 300 total, 60 minimum in every event.',
		detail: [
			'Foot marches of dozens of miles carrying up to 35 lbs.',
			'Land navigation, medical care, rifle marksmanship, grenades, movement under live machine gun fire.',
			'Obstacle courses and a 40-foot rappel tower. Several nights in the field.',
			'Family Day precedes Graduation, both at Hilton Field.'
		],
		familyNote:
			'From 1 AUG 26 every visitor 18+ needs a pass from pass.aie.army.mil, tied to a physical government photo ID. Digital IDs are not accepted. Enter via Gate 2 or 4 and follow the painted blue lines, not GPS.'
	},
	{
		key: 'ait',
		phase: '02',
		name: '15G Advanced Individual Training',
		post: 'Fort Eustis, VA',
		duration: 'length unconfirmed',
		unit: 'D Co, 1-222nd Aviation Regiment — 2303 Marshall Street',
		decides:
			'AFT at 60+ per event (goal 70) · MOS-specific critical tasks · financial training course · a 72-hour minimum FTX.',
		detail: [
			'Black Phase — first comprehensive MOS training, plus 8 hours of Personal Financial Management Training and a certificate to carry to your first unit.',
			'Gold Phase — the final stage, weeks 14-20+, ending in a tactical FTX of no less than 3 days and 2 nights.',
			'Trained by 2-210th Aviation Regiment, 128th Aviation Brigade.',
			'Advanced composites instruction grew from 73 to 137 hours — this is a composites trade now, not only sheet metal.',
			'Most soldiers who reach SOATB arrive as IET trainees near the end of AIT. This is where the 160th finds people — orders can arrive while still in school.',
			'Expect no more privileges than BCT. The buddy system stays in place.'
		],
		familyNote: 'CQ: (757) 878-2532. Brigade SDNCO for arrival transport: (757) 878-7456.'
	},
	{
		key: 'airborne',
		phase: '03',
		name: 'Basic Airborne Course',
		post: 'Fort Benning, GA',
		duration: '3 weeks',
		unit: '1st Battalion (Airborne), 507th Parachute Infantry Regiment',
		decides:
			'Day one: flexed arm hang 10 sec, 80-inch reach, 3 miles at 9:00 pace. One retest each, then dropped.',
		detail: [
			'Ground Week — mock door, 34-foot tower, lateral drift apparatus.',
			'Tower Week — swing landing trainer, mass exit, 250-foot free tower.',
			'Jump Week — five jumps, T-11 parachute, 1,250 feet, from a C-130 or C-17. The last one is a night combat-equipment jump.'
		],
		familyNote:
			'Families can watch every jump at Fryar Drop Zone and pin on the wings at graduation. Guest billeting at the Gavin House: (706) 689-0067.'
	},
	{
		key: 'application',
		phase: '04',
		name: 'SOAR assignment',
		post: 'HRC select or SORB volunteer',
		duration: '30–45 days to process',
		unit: null,
		decides:
			'GT ≥ 100 · SECRET clearance · PULHES 111211 · AR 600-9 · financially stable · pass a standard fitness test.',
		detail: [
			'15G is on the 160th’s own list of authorized enlisted MOSs. No reclassification needed.',
			'Acceptance arrives as an ATRRS reservation for Enlisted Combat Skills.',
			'These gates are lost in an office, not on a track. They are decided long before they are checked.'
		],
		familyNote: null
	},
	{
		key: 'greenplatoon',
		phase: '05',
		name: 'Green Platoon',
		post: 'Fort Campbell, KY',
		duration: '27 training days',
		unit: 'Company A, Special Operations Aviation Training Battalion',
		decides:
			'Week 1 assessment, then four committees. 4-mile run in 36 minutes. 4, 8, and 12-mile road marches.',
		detail: [
			'Assessment week: background questionnaire, psychological screening, clearance check, fitness test at 60+ per event, height and weight.',
			'Committees: Land Navigation · First Responder · Weapons · Combatives. Written exam and practical culmination each.',
			'A team-building day run like a Leader’s Reaction Course.',
			'About 60% of those who report graduate. Two attempts, ever.',
			'Nearly 90% of soldiers who fail the week-one fitness test pass the retest six weeks later.'
		],
		familyNote:
			'Reception at BLDG 6921, 38th Street. Arrive early and you go to Hold Platoon — in-processing and PT until the class starts.'
	},
	{
		key: 'nightstalker',
		phase: '06',
		name: 'Night Stalker',
		post: 'Fort Campbell / Hunter AAF / JBLM',
		duration: 'career',
		unit: '160th Special Operations Aviation Regiment (Airborne)',
		decides: 'Dunker qualification, then a Company B airframe course, then the operational battalion.',
		detail: [
			'Two-day Dunker Qualification Course at the Allison Aquatics Training Facility.',
			'Company B teaches the aircraft — "The Night Stalker Way."',
			'After roughly two years in a maintenance company: the 86-day Non-Rated Crewmember course. Maintainer becomes aircrew.',
			'Above that: Flight Instructor and Standardization Instructor.'
		],
		familyNote: null
	}
];

export const CREED =
	'I pledge to maintain my body, mind and equipment in a constant state of readiness for I am a member of the fastest deployable Task Force in the world, ready to move at a moment’s notice anytime, anywhere, arriving time on target plus or minus 30 seconds.';
