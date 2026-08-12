/**
 * Rank insignia artwork.
 *
 * Source: Wikimedia Commons, all **public domain** as works of the U.S. federal
 * government (17 U.S.C. § 105). Bundled rather than hotlinked so the app stays
 * self-contained and works offline.
 *
 * Every file-to-rank mapping was read from the image's own Commons description
 * rather than inferred from its filename. The NATO-coded Army-USA-* set is not
 * ordered the way the names suggest — Army-USA-OR-04a is Corporal, not
 * Specialist, and Army-USA-OF-01a is 1st Lieutenant, not 2nd. Teaching the
 * wrong rank is worse than showing no picture at all.
 *
 * Enlisted and warrant art comes from that Army-USA-* set. Officers come from
 * the US-O1..O6 pay-grade set instead: the Army-USA-OF-* officer files are full
 * dress shoulder straps, where the strap fills the frame and the device that
 * actually identifies the rank shrinks to a few pixels. Side by side at drill
 * size they were indistinguishable. The plain devices are also what gets worn
 * on a uniform she will be looking at.
 */

// Vite resolves these to hashed, base-relative URLs at build time. Mostly SVG;
// the Warrant Officer Candidate device is only published as a raster.
const files = import.meta.glob('../../insignia/*.{svg,png}', {
	eager: true,
	query: '?url',
	import: 'default'
});

/** abbreviation (lowercase) -> bundled URL */
export const INSIGNIA = Object.fromEntries(
	Object.entries(files).map(([path, url]) => [
		path.split('/').pop().replace(/\.(svg|png)$/, ''),
		url
	])
);

/** The artwork for a rank, or null when none is bundled. */
export function insigniaFor(abbr) {
	return INSIGNIA[String(abbr).toLowerCase()] ?? null;
}

/**
 * E-1 wears no insignia at all — that is a fact worth teaching, not a gap in
 * the artwork, so it is called out explicitly rather than silently skipped.
 */
export const NO_INSIGNIA_RANKS = ['PVT'];
