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
 * The warrant ranks matter most here. In an aviation unit they fly the aircraft,
 * so they are the ranks seen most often on a 160th flight line, and their
 * subdued devices are the hardest to tell apart: the same tan bar differing only
 * in how many black squares sit on it — one, two, three, four, then a single
 * unbroken line for CW5. No colour cue separates them at all.
 *
 * `woc` is not a rank. It is the Warrant Officer Candidate patch, worn at
 * Warrant Officer Candidate School before appointment to WO1, and it is
 * lettering rather than a device. It is included because it is what the people
 * training to fly are wearing.
 *
 * PVT (E-1) is here as a blank patch. An E-1 still wears a rank patch on OCP;
 * it simply has no device on it, so recognising blank as PVT is a real answer
 * rather than a missing picture. The full-colour block teaches the same fact the
 * other way round, by asking which rank wears no insignia.
 *
 * Provenance differs by tier and is worth keeping straight:
 *   - Officers: Wikimedia Commons, public domain works of the U.S. DoD.
 *   - Enlisted and warrant: sliced from a supplied contact sheet of the patches,
 *     with SPC, SMA, the warrants and WOC supplied separately. The insignia
 *     designs are U.S. Army works and not copyrightable, but the photographs
 *     themselves are a third party's, so they need replacing before any wider
 *     release. The block note in [study.js] states this where a reader can
 *     actually see it.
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
