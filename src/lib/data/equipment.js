/**
 * Equipment recognition — the weapons, vehicles and aircraft a soldier sees.
 *
 * Photographs: Wikimedia Commons, public domain or CC0 works of the U.S.
 * federal government. No attribution debt.
 *
 * The facts here are the durable ones — calibre, role, what a thing replaced,
 * how many rotors it has. Deliberately not included: performance figures,
 * ranges, weights and crew loads that vary by variant and by year, because
 * getting those subtly wrong is worse than not teaching them.
 */

const files = import.meta.glob('../../equipment/*.jpg', {
	eager: true,
	query: '?url',
	import: 'default'
});

/** short key -> bundled URL */
export const EQUIPMENT_IMAGES = Object.fromEntries(
	Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.jpg', ''), url])
);

export function equipmentImage(key) {
	return EQUIPMENT_IMAGES[String(key).toLowerCase()] ?? null;
}

/**
 * key, name, class, one-line role, and the fact worth knowing about it.
 * `class` groups the drill so a rifle is never offered as the answer to a
 * question about a tank.
 */
export const BASIC_EQUIPMENT = [
	// --- individual and crew-served weapons -------------------------------
	{
		key: 'm249',
		name: 'M249 (SAW)',
		kind: 'weapon',
		role: 'Squad automatic weapon',
		fact: 'Belt-fed 5.56 mm light machine gun. One per fire team — it is what gives a squad its sustained rate of fire.'
	},
	{
		key: 'm240b',
		name: 'M240B',
		kind: 'weapon',
		role: 'Medium machine gun',
		fact: 'Belt-fed 7.62 mm. Heavier and longer-ranged than the M249, fired from a bipod or tripod or mounted on a vehicle.'
	},
	{
		key: 'm2',
		name: 'M2 (Ma Deuce)',
		kind: 'weapon',
		role: 'Heavy machine gun',
		fact: '.50 calibre, crew-served, usually mounted on a vehicle. The design has been in service since the 1930s.'
	},
	{
		key: 'm17',
		name: 'M17',
		kind: 'weapon',
		role: 'Service pistol',
		fact: '9 mm Modular Handgun System. Replaced the M9 Beretta as the Army’s sidearm.'
	},
	{
		key: 'm320',
		name: 'M320',
		kind: 'weapon',
		role: 'Grenade launcher',
		fact: '40 mm. Mounts under an M4 or is fired standalone with its own stock.'
	},
	{
		key: 'at4',
		name: 'AT4',
		kind: 'weapon',
		role: 'Light anti-armour weapon',
		fact: '84 mm, single shot, fired once and discarded — the launcher is the packaging.'
	},

	// --- vehicles ----------------------------------------------------------
	{
		key: 'hmmwv',
		name: 'HMMWV (Humvee)',
		kind: 'vehicle',
		role: 'Light utility vehicle',
		fact: 'High Mobility Multipurpose Wheeled Vehicle. The Army’s workhorse light vehicle for decades, now being replaced.'
	},
	{
		key: 'jltv',
		name: 'JLTV',
		kind: 'vehicle',
		role: 'Light tactical vehicle',
		fact: 'Joint Light Tactical Vehicle. Built to carry the armour the Humvee could not, and replacing it in that role.'
	},
	{
		key: 'm1abrams',
		name: 'M1 Abrams',
		kind: 'vehicle',
		role: 'Main battle tank',
		fact: '120 mm main gun, tracked, crew of four — commander, gunner, loader and driver.'
	},
	{
		key: 'm2bradley',
		name: 'M2 Bradley',
		kind: 'vehicle',
		role: 'Infantry fighting vehicle',
		fact: 'Tracked, 25 mm chain gun. Carries a crew plus a dismounting infantry element — a tank carries no passengers, a Bradley does.'
	},
	{
		key: 'stryker',
		name: 'Stryker',
		kind: 'vehicle',
		role: 'Armoured wheeled vehicle',
		fact: 'Eight wheels rather than tracks, which makes it faster on roads and quicker to deploy.'
	},
	{
		key: 'fmtv',
		name: 'FMTV',
		kind: 'vehicle',
		role: 'Medium tactical truck',
		fact: 'Family of Medium Tactical Vehicles — the cargo and troop trucks that move everything else.'
	},

	// --- aircraft ----------------------------------------------------------
	{
		key: 'uh60',
		name: 'UH-60 Black Hawk',
		kind: 'aircraft',
		role: 'Utility helicopter',
		fact: 'Moves troops and cargo. The airframe the 160th’s MH-60 is built from.'
	},
	{
		key: 'ah64',
		name: 'AH-64 Apache',
		kind: 'aircraft',
		role: 'Attack helicopter',
		fact: 'Two crew seated one behind the other, 30 mm chain gun under the nose. It carries no passengers.'
	},
	{
		key: 'ch47',
		name: 'CH-47 Chinook',
		kind: 'aircraft',
		role: 'Heavy-lift helicopter',
		fact: 'Two rotors, one at each end, turning opposite ways — the only Army helicopter with no tail rotor.'
	}
];

export const KIND_LABEL = {
	weapon: 'A weapon',
	vehicle: 'A ground vehicle',
	aircraft: 'An aircraft'
};

/**
 * 160th SOAR aircraft. Same licensing story: public domain federal works.
 */
const soarFiles = import.meta.glob('../../soar/*.jpg', {
	eager: true,
	query: '?url',
	import: 'default'
});

export const SOAR_IMAGES = Object.fromEntries(
	Object.entries(soarFiles).map(([path, url]) => [path.split('/').pop().replace('.jpg', ''), url])
);

export function soarImage(key) {
	return SOAR_IMAGES[String(key).toLowerCase()] ?? null;
}
