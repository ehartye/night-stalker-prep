/**
 * Subdued rank insignia as worn on the OCP uniform.
 *
 * These are photographs of the actual sew-on patches, camouflage backing
 * included, rather than drawings — which is the point. The dress artwork in
 * [insignia.js] teaches the device; this teaches what it looks like in the
 * field, on fabric, at a glance.
 *
 * The officer devices change in a way that has to be taught explicitly:
 *
 *   gold   -> tan     (2LT bar, MAJ oak leaf)
 *   silver -> black   (1LT bar, LTC oak leaf, COL eagle)
 *
 * So the pairs easiest to confuse stay distinguishable on OCP, but by a
 * different cue than the one learned from the dress insignia. Enlisted chevrons
 * carry their rank in shape and change far less.
 *
 * The five warrant officer ranks — WO1 and CW2 through CW5 — have no subdued
 * artwork here. That is the gap worth closing: warrant officers fly the aircraft
 * in an aviation unit, so they are the ranks seen most often on a 160th flight
 * line. Their subdued devices are also the hardest to tell apart, being small
 * silver-and-black bars that differ only in the number and arrangement of
 * squares.
 *
 * PVT (E-1) is absent because it wears no insignia at all, subdued or otherwise.
 *
 * Provenance differs by tier and is worth keeping straight:
 *   - Officers: Wikimedia Commons, public domain works of the U.S. DoD.
 *   - Enlisted: sliced from a supplied contact sheet of the patches, with SPC
 *     supplied separately. The insignia designs are U.S. Army works and not
 *     copyrightable, but the photographs themselves are a third party's. The
 *     block note in [study.js] states this where a reader can actually see it.
 *
 * SPC is inset on a white ground rather than bled to the edge, because its
 * source photograph is cropped inside the patch while the contact-sheet ones
 * show the whole patch. Without the inset it is the only image in the enlisted
 * set without a visible edge, which is exactly the kind of incidental tell a
 * recognition drill should not hand out.
 */

// JPEG rather than PNG: these are photographs, and PNG cost roughly ten times
// the bytes for no visible difference at the size they are displayed.
const files = import.meta.glob('../../insignia-ocp/*.jpg', {
	eager: true,
	query: '?url',
	import: 'default'
});

/** abbreviation (lowercase) -> bundled URL */
export const OCP_INSIGNIA = Object.fromEntries(
	Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.jpg', ''), url])
);

/** The subdued artwork for a rank, or null when none is bundled. */
export function ocpInsigniaFor(abbr) {
	return OCP_INSIGNIA[String(abbr).toLowerCase()] ?? null;
}
