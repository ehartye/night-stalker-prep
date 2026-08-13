<script>
	/**
	 * An explorable diagram of the M4: tap a marker on the weapon, read what that
	 * part is and what it does.
	 *
	 * This is deliberately not a 3D model. There is no public-domain 3D model of
	 * an M4 to be had — what exists on the model-sharing sites is
	 * attribution-or-worse licensed and mostly inaccurate — and a hand-built one
	 * would be an invented shape presented as a real weapon. A real photograph
	 * with real hotspots teaches the same thing honestly: the point is learning
	 * which name goes with which part of the weapon in front of you, and a
	 * rotatable model would not add to that.
	 *
	 * Hotspots are percentages of the image, so they survive any rendered size.
	 */
	import { M4_PARTS } from '../data/weapon.js';
	import m4 from '../../weapons/m4a1.png';

	let selected = $state(null);
	let filter = $state('all'); // all | upper | lower

	const shown = $derived(
		filter === 'all' ? M4_PARTS : M4_PARTS.filter((p) => p.group === filter)
	);
	const current = $derived(M4_PARTS.find((p) => p.key === selected) ?? null);

	function pick(key) {
		selected = selected === key ? null : key;
	}
</script>

<div class="explorer">
	<div class="controls">
		<span class="eyebrow">Show</span>
		<div class="row">
			{#each [['all', 'Everything'], ['upper', 'Upper receiver'], ['lower', 'Lower receiver']] as [key, label] (key)}
				<button
					class="btn btn-sm"
					class:btn-primary={filter === key}
					class:btn-ghost={filter !== key}
					type="button"
					onclick={() => (filter = key)}
				>
					{label}
				</button>
			{/each}
		</div>
	</div>

	<!-- Scrolls sideways on a phone rather than shrinking. Squeezed to 300px the
	     weapon is unreadable and the markers pile on top of each other, which
	     defeats the point of tapping a specific part. -->
	<figure class="plate">
		<div class="canvas">
			<img src={m4} alt="Side view of an M4A1 carbine" />
			{#each shown as part, i (part.key)}
				<button
					class="dot"
					class:on={selected === part.key}
					style="left:{part.at[0]}%; top:{part.at[1]}%"
					type="button"
					aria-pressed={selected === part.key}
					aria-label={part.name}
					onclick={() => pick(part.key)}
				>
					<span aria-hidden="true">{i + 1}</span>
				</button>
			{/each}
		</div>
	</figure>
	<p class="scroll-hint faint fine">Drag the weapon sideways to see all of it.</p>

	<div class="readout-panel" aria-live="polite">
		{#if current}
			<h4>{current.name}</h4>
			<p>{current.body}</p>
		{:else}
			<p class="faint">
				Tap a number on the weapon. {shown.length} parts shown — every description is TC 3-22.9's
				own wording.
			</p>
		{/if}
	</div>

	<ol class="legend">
		{#each shown as part, i (part.key)}
			<li>
				<button class="legend-item" class:on={selected === part.key} type="button" onclick={() => pick(part.key)}>
					<span class="num readout">{i + 1}</span>
					<span>{part.name}</span>
				</button>
			</li>
		{/each}
	</ol>
</div>

<style>
	.explorer {
		display: grid;
		gap: 0.75rem;
	}
	.controls {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	.btn-sm {
		padding: 0.25rem 0.6rem;
		font-size: 12px;
	}
	.plate {
		margin: 0;
		background: radial-gradient(circle at 50% 45%, #eef1f4 0%, #ccd4db 100%);
		border: 1px solid var(--rule-bright);
		border-radius: var(--radius);
		padding: 0.5rem;
		min-width: 0;
		overflow-x: auto;
		overscroll-behavior-x: contain;
	}
	.canvas {
		position: relative;
		/* Below this the markers collide and the weapon is a smudge. */
		min-width: 560px;
	}
	.canvas img {
		display: block;
		width: 100%;
		height: auto;
	}
	.scroll-hint {
		margin: -0.4rem 0 0;
		text-align: center;
	}
	@media (min-width: 660px) {
		.scroll-hint {
			display: none;
		}
	}
	.dot {
		position: absolute;
		transform: translate(-50%, -50%);
		width: 22px;
		height: 22px;
		border-radius: 50%;
		border: 2px solid #10161c;
		background: var(--phosphor);
		color: #1a1200;
		font-family: var(--display);
		font-weight: 700;
		font-size: 11px;
		line-height: 1;
		display: grid;
		place-items: center;
		cursor: pointer;
		padding: 0;
		box-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
		transition: transform 120ms ease, background 120ms ease;
	}
	.dot:hover {
		transform: translate(-50%, -50%) scale(1.15);
	}
	.dot.on {
		background: var(--met);
		transform: translate(-50%, -50%) scale(1.25);
	}
	.readout-panel {
		min-height: 4.5rem;
		border: 1px solid var(--rule);
		border-radius: var(--radius);
		background: var(--panel-2);
		padding: 0.7rem 0.85rem;
	}
	.readout-panel h4 {
		margin: 0 0 0.3rem;
		font-size: 14px;
		color: var(--phosphor);
	}
	.readout-panel p {
		margin: 0;
		font-size: 13.5px;
		line-height: 1.5;
	}
	.legend {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
		gap: 0.25rem;
	}
	.legend-item {
		width: 100%;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		text-align: left;
		background: none;
		border: 1px solid transparent;
		border-radius: var(--radius);
		color: var(--muted);
		font: inherit;
		font-size: 13px;
		padding: 0.25rem 0.4rem;
		cursor: pointer;
	}
	.legend-item:hover {
		color: var(--text);
		border-color: var(--rule);
	}
	.legend-item.on {
		color: var(--text);
		border-color: var(--phosphor);
	}
	.num {
		flex: 0 0 auto;
		width: 1.5rem;
		color: var(--phosphor);
		font-size: 12px;
	}

	@media (pointer: coarse) {
		.dot {
			width: 26px;
			height: 26px;
			font-size: 12px;
		}
	}
</style>
