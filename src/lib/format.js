/** Time and number formatting shared across the readouts. */

/**
 * Read a duration written as mm:ss, h:mm:ss, or a bare count of seconds.
 * @returns {number|null} seconds, or null if the value cannot be read
 */
export function parseTime(value) {
	if (value === null || value === undefined) return null;
	if (typeof value === 'number') return Number.isFinite(value) ? value : null;
	const text = String(value).trim();
	if (!text) return null;
	if (/^\d+$/.test(text)) return Number(text);
	if (!/^\d{1,2}(:\d{1,2}){1,2}$/.test(text)) return null;
	return text
		.split(':')
		.map(Number)
		.reduce((total, part) => total * 60 + part, 0);
}

/** Render seconds as mm:ss, or h:mm:ss once it passes an hour. */
export function formatTime(seconds) {
	if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) return '—';
	const whole = Math.round(seconds);
	const h = Math.floor(whole / 3600);
	const m = Math.floor((whole % 3600) / 60);
	const s = whole % 60;
	const pad = (n) => String(n).padStart(2, '0');
	return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** Signed delta for the ladder rows. `kind` is 'time' or 'count'. */
export function formatDelta(delta, kind) {
	if (delta === null || delta === undefined || !Number.isFinite(delta)) return '—';
	if (kind === 'time') {
		if (delta === 0) return '0:00';
		return (delta < 0 ? '-' : '+') + formatTime(Math.abs(delta));
	}
	if (delta === 0) return '0';
	const rounded = Math.round(delta * 100) / 100;
	return (rounded < 0 ? '' : '+') + rounded;
}

/** Seconds per mile for a total time over a distance. */
export function pacePerMile(totalSeconds, miles) {
	if (!Number.isFinite(totalSeconds) || !Number.isFinite(miles) || miles <= 0) return null;
	return Math.round(totalSeconds / miles);
}

/** Whole days from today to an ISO date string. Negative once the date has passed. */
export function daysUntil(isoDate, today = new Date()) {
	if (!isoDate) return null;
	const target = new Date(`${isoDate}T00:00:00`);
	if (Number.isNaN(target.getTime())) return null;
	const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
	return Math.round((target - base) / 86400000);
}

/** "12 AUG 26" — the way a date appears on an Army form. */
export function milDate(isoDate) {
	if (!isoDate) return '—';
	const d = new Date(`${isoDate}T00:00:00`);
	if (Number.isNaN(d.getTime())) return '—';
	const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
	return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
}
