/**
 * Unit insignia — the patch on the left shoulder.
 *
 * Source: Wikimedia Commons, all **public domain** as works of the U.S. federal
 * government. Unlike the subdued rank photographs, every image here is clean,
 * so this block carries no licensing debt.
 *
 * A note on what these actually are. The shoulder sleeve insignia (SSI) is the
 * cloth patch worn on the uniform. The combat service identification badge
 * (CSIB) is a metal replica of the same design worn on the dress uniform — by
 * regulation the artwork matches, so where Commons only had a CSIB it is used
 * for the same design. The 160th's image is a distinctive unit insignia (DUI),
 * the regimental crest, which is a different thing again: the 160th does not
 * have its own SSI, and its soldiers wear the USASOC patch.
 */

const files = import.meta.glob('../../patches/*.{svg,png}', {
	eager: true,
	query: '?url',
	import: 'default'
});

/** short key -> bundled URL */
export const PATCHES = Object.fromEntries(
	Object.entries(files).map(([path, url]) => [
		path.split('/').pop().replace(/\.(svg|png)$/, ''),
		url
	])
);

/** The insignia for a unit key, or null when none is bundled. */
export function patchFor(key) {
	return PATCHES[String(key).toLowerCase()] ?? null;
}
