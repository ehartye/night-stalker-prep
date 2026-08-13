/**
 * The M4/M16 weapon system: what the parts are called and what each one does.
 *
 * Every description below is TC 3-22.9's own, from Chapter 2 (paragraphs 2-2
 * through 2-7). That matters because the manual is precise about a hierarchy
 * most people use loosely — component, assembly, subassembly, part are four
 * different things, and the weapon has exactly two major components.
 *
 * What is deliberately absent: the bolt carrier group's internal parts and the
 * field-stripping sequence. TC 3-22.9 does not cover them — at 2-6 it points to
 * TM 9-1005-319-10 instead — so asserting them here would mean teaching from
 * memory rather than from the manual.
 *
 * Photograph: Wikimedia Commons, public domain. Hotspot positions are
 * percentages of the image, so they hold at any rendered size.
 */

/** Where each part sits on the side-view photograph, as a percentage. */
export const M4_PARTS = [
	{
		key: 'buttstock',
		name: 'Buttstock assembly',
		group: 'lower',
		at: [12, 48],
		body: 'Contains the components necessary for proper shoulder placement of the weapon during all firing positions, returning the bolt assembly to battery, and managing the forces of recoil. The M4 has a four-position collapsible stock: closed, ½ open, ¾ open, and fully open.'
	},
	{
		key: 'extension',
		name: 'Lower receiver extension',
		group: 'lower',
		at: [24, 38],
		body: 'Provides space for the action spring and buffer assembly during operation.'
	},
	{
		key: 'charging',
		name: 'Charging handle',
		group: 'upper',
		at: [28, 30],
		body: 'Pulled to the rear to move the bolt carrier assembly and chamber a round. It is not part of the manual’s receiver lists, but it is where a bolt override malfunction traps a round.'
	},
	{
		key: 'boltcatch',
		name: 'Bolt catch',
		group: 'lower',
		at: [29, 43],
		body: 'A mechanical lever that can be applied to lock the bolt to the rear by the Soldier, or automatically during the cycle of function when the magazine is empty.'
	},
	{
		key: 'upper',
		name: 'Upper receiver',
		group: 'upper',
		at: [36, 35],
		body: 'One of the weapon’s two major components. An aluminium receiver that reduces overall weight and allows mounting of equipment and accessories.'
	},
	{
		key: 'ejectionport',
		name: 'Ejection port & cover',
		group: 'upper',
		at: [42, 35],
		body: 'The port is an opening in the upper receiver that allows ammunition or spent casing ejection. The cover is a dust cover protecting the upper receiver and bolt assembly from foreign objects.'
	},
	{
		key: 'forwardassist',
		name: 'Forward assist assembly',
		group: 'upper',
		// This is a left-side view and the forward assist sits on the right, so the
		// marker points at where it is rather than at something you can see.
		at: [47, 33],
		body: 'Provides a Soldier-applied mechanical assist to the bolt assembly during operations. It is on the right side of the upper receiver, so it is hidden in this view — the marker shows where it sits.'
	},
	{
		key: 'magcatch',
		name: 'Magazine catch assembly',
		group: 'lower',
		at: [48, 50],
		body: 'A spring-loaded locking mechanism that secures the magazine in the magazine well, with a push-to-release textured button to drop it during operation. The release button is on the right side, so like the forward assist it is hidden in this view.'
	},
	{
		key: 'lower',
		name: 'Lower receiver',
		group: 'lower',
		at: [39, 51],
		body: 'The weapon’s other major component. Carries the trigger assembly, bolt catch, grip, magazine catch, buttstock, action spring and receiver extension.'
	},
	{
		key: 'trigger',
		name: 'Trigger assembly',
		group: 'lower',
		at: [34, 56],
		body: 'Provides the trigger, pins, springs and other mechanical components necessary to fire the weapon.'
	},
	{
		key: 'grip',
		name: 'Rifle grip',
		group: 'lower',
		at: [27, 66],
		body: 'An ambidextrous pistol-type handle that assists in recoil absorption during firing.'
	},
	{
		key: 'magazine',
		name: 'Magazine',
		group: 'lower',
		at: [46, 74],
		body: 'Holds and feeds the cartridges. Seated in the magazine well and released by the magazine catch.'
	},
	{
		key: 'slipring',
		name: 'Slip ring',
		group: 'upper',
		at: [52, 37],
		body: 'Provides a spring-loaded locking mechanism for the weapon’s hand guards.'
	},
	{
		key: 'ars',
		name: 'Adapter rail system (ARS)',
		group: 'upper',
		at: [63, 36],
		body: 'Provided in varying lengths depending on the variant. Used to attach common aiming devices or accessories.'
	},
	{
		key: 'frontsight',
		name: 'Front sight assembly',
		group: 'upper',
		at: [76, 28],
		body: 'Includes an adjustable front sight post that facilitates zeroing, serves as the forward portion of the iron or back-up iron sight, and assists with range determination.'
	},
	{
		key: 'slingswivel',
		name: 'Sling swivel',
		group: 'upper',
		at: [77, 45],
		body: 'The attachment hardware for the sling system used to properly carry the weapon.'
	},
	{
		key: 'barrel',
		name: 'Barrel',
		group: 'upper',
		at: [88, 36],
		body: 'The bore and chamber are chrome-plated to reduce wear and fouling over the life of the weapon. 14.5 inches on the M4, 20 inches on the M16.'
	},
	{
		key: 'flashhider',
		name: 'Flash hider',
		group: 'upper',
		at: [97, 36],
		body: 'Located at the end of the barrel, provided to reduce the signature of the weapon during firing and reduce barrel movement off target during firing.'
	}
];

/** The manual's four-level vocabulary, which it uses precisely (2-2). */
export const PART_HIERARCHY = [
	[
		'Component',
		'A uniquely identifiable group of fitted parts, pieces, assemblies or subassemblies required to perform a distinctive function. Usually removable in one piece.'
	],
	[
		'Assembly',
		'A group of subassemblies and parts fitted to perform a specific set of functions, which cannot be used independently for any other purpose.'
	],
	[
		'Subassembly',
		'A group of parts fitted to perform a specific set of functions, compartmentalised to complete a single specific task.'
	],
	['Part', 'An individual item that performs a function when attached to something larger.']
];

/** Table 2-1: what actually differs between the variants. */
export const VARIANTS = [
	['M16A2', 'SAFE / SEMI / BURST', 'Full', '20 inches'],
	['M16A3', 'SAFE / SEMI / AUTO', 'Full', '20 inches'],
	['M16A4', 'SAFE / SEMI / BURST', 'Full', '20 inches'],
	['M4', 'SAFE / SEMI / BURST', 'Collapsible', '14.5 inches'],
	['M4A1', 'SAFE / SEMI / AUTO', 'Collapsible', '14.5 inches']
];
