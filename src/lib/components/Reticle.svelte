<script>
	/**
	 * The readiness reticle. Each spoke is one gate standard; the dashed ring is
	 * the standard itself. Inside the ring is short, on or outside is met.
	 */
	import { STANDARD_BY_KEY, ratioFor, statusFor } from '../data/standards.js';
	import { bestFor } from '../store.svelte.js';

	const SPOKES = [
		{ key: 'aft_total', short: 'AFT' },
		{ key: 'fah', short: 'FAH' },
		{ key: 'run_3mi', short: '3 MI' },
		{ key: 'run_4mi', short: '4 MI' },
		{ key: 'ruck_4mi', short: 'RK 4' },
		{ key: 'ruck_8mi', short: 'RK 8' },
		{ key: 'ruck_12mi', short: 'RK 12' },
		{ key: 'pullups', short: 'PULL' }
	];

	const CX = 180;
	const CY = 180;
	const R_STD = 100; // radius that means "exactly at standard"
	const R_MAX = 130;

	const spokes = $derived(
		SPOKES.map((spoke, i) => {
			const standard = STANDARD_BY_KEY.get(spoke.key);
			const value = bestFor(spoke.key);
			const ratio = ratioFor(standard, value);
			const status = statusFor(standard, value);
			const angle = (i / SPOKES.length) * Math.PI * 2 - Math.PI / 2;
			const r = Math.min(ratio * R_STD, R_MAX);
			return {
				...spoke,
				status,
				ratio,
				angle,
				x: CX + Math.cos(angle) * r,
				y: CY + Math.sin(angle) * r,
				lx: CX + Math.cos(angle) * (R_MAX + 22),
				ly: CY + Math.sin(angle) * (R_MAX + 22),
				tx: CX + Math.cos(angle) * R_MAX,
				ty: CY + Math.sin(angle) * R_MAX
			};
		})
	);

	const polygon = $derived(spokes.map((s) => `${s.x.toFixed(1)},${s.y.toFixed(1)}`).join(' '));
	const met = $derived(spokes.filter((s) => s.status === 'met').length);
	const logged = $derived(spokes.filter((s) => s.status !== 'unlogged').length);

	function ring(r) {
		return `M ${CX} ${CY - r} A ${r} ${r} 0 1 1 ${CX - 0.01} ${CY - r} Z`;
	}
</script>

<figure class="reticle">
	<svg viewBox="0 0 360 360" role="img" aria-label="Readiness against Green Platoon standards: {met} of {logged} logged standards met">
		<defs>
			<radialGradient id="glow" cx="50%" cy="50%" r="50%">
				<stop offset="0%" stop-color="#ffb020" stop-opacity="0.22" />
				<stop offset="70%" stop-color="#ffb020" stop-opacity="0.06" />
				<stop offset="100%" stop-color="#ffb020" stop-opacity="0" />
			</radialGradient>
			<linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0%" stop-color="#ffb020" stop-opacity="0.32" />
				<stop offset="100%" stop-color="#ffb020" stop-opacity="0" />
			</linearGradient>
		</defs>

		<circle cx={CX} cy={CY} r={R_MAX} fill="url(#glow)" />

		<!-- graduated rings -->
		<path d={ring(R_MAX)} fill="none" stroke="#22323f" stroke-width="1" />
		<path d={ring(R_STD * 0.5)} fill="none" stroke="#1a2833" stroke-width="1" />
		<path d={ring(R_STD * 0.75)} fill="none" stroke="#1a2833" stroke-width="1" />
		<!-- the standard -->
		<path d={ring(R_STD)} fill="none" stroke="#ffb020" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.85" />

		<!-- radar sweep -->
		<g class="sweep-group" style="transform-origin:{CX}px {CY}px">
			<path
				d="M {CX} {CY} L {CX + R_MAX} {CY} A {R_MAX} {R_MAX} 0 0 0 {CX + R_MAX * Math.cos(-0.7)} {CY + R_MAX * Math.sin(-0.7)} Z"
				fill="url(#sweep)"
			/>
		</g>

		{#each spokes as s (s.key)}
			<line x1={CX} y1={CY} x2={s.tx} y2={s.ty} stroke="#1a2833" stroke-width="1" />
		{/each}

		<polygon
			points={polygon}
			fill="rgba(255,176,32,0.16)"
			stroke="#ffb020"
			stroke-width="2"
			stroke-linejoin="round"
			class="plot"
		/>

		{#each spokes as s (s.key)}
			<circle
				cx={s.x}
				cy={s.y}
				r="4"
				class="node status-{s.status}"
			/>
			<text
				x={s.lx}
				y={s.ly}
				text-anchor="middle"
				dominant-baseline="middle"
				class="spoke-label status-{s.status}">{s.short}</text
			>
		{/each}

		<text x={CX} y={CY - 8} text-anchor="middle" class="core-value"
			>{met}<tspan class="core-slash">/</tspan>{SPOKES.length}</text
		>
		<text x={CX} y={CY + 16} text-anchor="middle" class="core-label">STANDARDS MET</text>
	</svg>
</figure>

<style>
	.reticle {
		margin: 0;
	}
	svg {
		width: 100%;
		height: auto;
		display: block;
		overflow: visible;
	}
	.spoke-label {
		font-family: var(--mono);
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.1em;
		fill: var(--faint);
	}
	.node {
		fill: var(--faint);
		stroke: var(--panel);
		stroke-width: 1.5;
	}
	.status-met {
		fill: var(--met);
	}
	.status-close {
		fill: var(--close);
	}
	.status-short {
		fill: var(--short);
	}
	text.status-met {
		fill: var(--met);
	}
	text.status-close {
		fill: var(--close);
	}
	text.status-short {
		fill: var(--short);
	}
	.core-value {
		font-family: var(--display);
		font-size: 46px;
		font-weight: 700;
		fill: var(--phosphor);
		letter-spacing: 0.02em;
	}
	.core-slash {
		fill: var(--phosphor-dim);
	}
	.core-label {
		font-family: var(--mono);
		font-size: 9px;
		letter-spacing: 0.24em;
		fill: var(--muted);
	}
	.plot {
		animation: draw 900ms cubic-bezier(0.2, 0.9, 0.25, 1) both;
	}
	.sweep-group {
		animation: spin 5s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
	@keyframes draw {
		from {
			opacity: 0;
			transform: scale(0.85);
			transform-origin: center;
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}
</style>
