/**
 * The academic and administrative track — the gates that decide how far a
 * career goes, as opposed to whether it starts.
 */

export const ACADEMIC_TRACKS = [
	{
		key: 'scores',
		name: 'Scores and clearances',
		blurb: 'Set on paper, checked in an office, and lost there too.',
		items: [
			{
				key: 'gt_100',
				name: 'GT score at 100 or above',
				detail: 'The 160th’s published enlisted floor. Widely misreported as 110.',
				points: null,
				kind: 'gate'
			},
			{
				key: 'gt_110',
				name: 'GT score at 110 or above',
				detail:
					'The Warrant Officer Flight Training floor, no waivers. Worth aiming at even though the 160th asks for 100 — GT is retestable.',
				points: null,
				kind: 'stretch'
			},
			{
				key: 'secret',
				name: 'SECRET clearance eligible',
				detail: 'Required for service in the 160th, and checked again during assessment week.',
				points: null,
				kind: 'gate'
			},
			{
				key: 'financial',
				name: 'Financially stable',
				detail:
					'A listed requirement on the 160th enlisted page, not advice. Resolve anything that complicates a clearance years early, not weeks.',
				points: null,
				kind: 'gate'
			},
			{
				key: 'pulhes',
				name: 'PULHES 111211 or better',
				detail: 'Physical profile serial. Verify with the unit medical section.',
				points: null,
				kind: 'gate'
			}
		]
	},
	{
		key: 'credentials',
		name: 'Credentials',
		blurb: '10 promotion points each, capped at 50. Filed under civilian education on the DA 3355.',
		items: [
			{
				key: 'cert_1',
				name: 'Army COOL certification #1',
				detail: 'Must be listed on Army COOL, current, and presented as an original document.',
				points: 10,
				kind: 'credential'
			},
			{ key: 'cert_2', name: 'Army COOL certification #2', detail: '', points: 10, kind: 'credential' },
			{ key: 'cert_3', name: 'Army COOL certification #3', detail: '', points: 10, kind: 'credential' },
			{ key: 'cert_4', name: 'Army COOL certification #4', detail: '', points: 10, kind: 'credential' },
			{ key: 'cert_5', name: 'Army COOL certification #5', detail: '', points: 10, kind: 'credential' },
			{
				key: 'faa_airframe',
				name: 'FAA Mechanic — Airframe',
				detail:
					'The trade’s summit credential. Army COOL maps 15G toward it and Credentialing Assistance pays for it. Confirm the mapping in person — the COOL pages could not be verified during research.',
				points: null,
				kind: 'stretch'
			}
		]
	},
	{
		key: 'education',
		name: 'Education',
		blurb: 'Tuition Assistance can fund up to 100% of tuition. The 160th says advancing it is "highly encouraged."',
		items: [
			{ key: 'ta_enrolled', name: 'Enrolled in ArmyIgnitED', detail: 'Verify current TA and CA caps there — they change by fiscal year.', points: null, kind: 'task' },
			{ key: 'course_1', name: 'First college course complete', detail: '', points: null, kind: 'task' },
			{ key: 'assoc', name: 'Associate degree', detail: '', points: null, kind: 'stretch' },
			{ key: 'blc', name: 'Basic Leader Course', detail: 'Military education is the largest promotion-point category.', points: null, kind: 'task' }
		]
	},
	{
		key: 'longpath',
		name: 'The long path',
		blurb: 'Years, not weeks. Both routes open only after Green Platoon.',
		items: [
			{ key: 'dunker', name: 'Dunker qualification', detail: 'Two days, Allison Aquatics Training Facility. Immediately after Green Platoon for 15-series.', points: null, kind: 'task' },
			{ key: 'airframe_course', name: 'Company B airframe course', detail: '7–25 days depending on aircraft.', points: null, kind: 'task' },
			{ key: 'nrcm', name: 'Non-Rated Crewmember course', detail: '86 days. Requires Green Platoon, a maintainer course, and about two years in a battalion maintenance company. Maintainer becomes aircrew.', points: null, kind: 'stretch' },
			{ key: 'woft', name: 'Warrant Officer Flight Training', detail: 'The other route: flying the aircraft rather than crewing it. GT 110, Class 1A flight physical, SIFT.', points: null, kind: 'stretch' }
		]
	}
];

export const MAX_CREDENTIAL_POINTS = 50;
export const MAX_AFT_POINTS = 120;
