<script>
	/** The pipeline as a vertical approach corridor. */
	import { GATES } from '../data/pipeline.js';
	import { app } from '../store.svelte.js';
	import { daysUntil, milDate } from '../format.js';

	let { horizontal = false, onselect = () => {} } = $props();

	const rows = $derived(
		GATES.map((gate) => {
			const date = app.profile.gates[gate.key] ?? '';
			const days = daysUntil(date);
			return { ...gate, date, days, passed: days !== null && days < 0 };
		})
	);

	const next = $derived(rows.find((r) => r.days !== null && r.days >= 0) ?? null);
</script>

<ol class="rail" class:horizontal>
	{#each rows as gate (gate.key)}
		<li class="gate" class:passed={gate.passed} class:next={next?.key === gate.key}>
			<div class="marker" aria-hidden="true">
				<span class="dot"></span>
			</div>
			<button class="gate-body" type="button" onclick={() => onselect(gate.key)}>
				<div class="spread">
					<span class="eyebrow">PHASE {gate.phase}</span>
					{#if gate.days !== null}
						<span class="readout countdown">
							{gate.passed ? 'COMPLETE' : `T−${gate.days}d`}
						</span>
					{:else}
						<span class="readout faint countdown">NO DATE</span>
					{/if}
				</div>
				<h3>{gate.name}</h3>
				<p class="meta readout">{gate.post} · {gate.duration}</p>
				{#if gate.date}
					<p class="meta readout faint">{milDate(gate.date)}</p>
				{/if}
			</button>
		</li>
	{/each}
</ol>

<style>
	.rail {
		list-style: none;
		margin: 0;
		padding: 0;
		position: relative;
	}
	.rail::before {
		content: '';
		position: absolute;
		left: 7px;
		top: 10px;
		bottom: 10px;
		width: 1px;
		background: linear-gradient(180deg, var(--phosphor-dim), var(--rule) 60%, transparent);
	}
	.gate {
		display: grid;
		grid-template-columns: 16px 1fr;
		gap: 0.75rem;
		padding: 0.1rem 0 0.85rem;
	}
	.marker {
		display: flex;
		justify-content: center;
		padding-top: 0.55rem;
	}
	.dot {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--panel);
		border: 1.5px solid var(--rule-bright);
		box-shadow: 0 0 0 3px var(--ink);
	}
	.passed .dot {
		background: var(--met);
		border-color: var(--met);
	}
	.next .dot {
		background: var(--phosphor);
		border-color: var(--phosphor);
		box-shadow: 0 0 0 3px var(--ink), 0 0 12px rgba(255, 176, 32, 0.7);
	}
	.gate-body {
		text-align: left;
		background: transparent;
		border: 0;
		border-left: 1px solid transparent;
		padding: 0.35rem 0.6rem;
		cursor: pointer;
		width: 100%;
		border-radius: var(--radius);
		transition: background 120ms ease;
	}
	.gate-body:hover {
		background: rgba(255, 176, 32, 0.045);
	}
	.next .gate-body {
		background: rgba(255, 176, 32, 0.06);
		border-left-color: var(--phosphor);
	}
	h3 {
		font-size: 19px;
		margin: 0.15rem 0 0.1rem;
		color: var(--text);
	}
	.passed h3 {
		color: var(--muted);
	}
	.meta {
		margin: 0;
		font-size: 11px;
		color: var(--muted);
		letter-spacing: 0.04em;
	}
	.countdown {
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.12em;
		color: var(--phosphor);
	}
	.passed .countdown {
		color: var(--met);
	}
	/* Horizontal variant — the route as an approach corridor across the page. */
	.rail.horizontal {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 0;
	}
	.rail.horizontal::before {
		left: 8%;
		right: 8%;
		top: 12px;
		bottom: auto;
		width: auto;
		height: 1px;
		background: linear-gradient(90deg, transparent, var(--rule) 8%, var(--phosphor-dim) 92%, transparent);
	}
	.horizontal .gate {
		grid-template-columns: 1fr;
		gap: 0;
		padding: 0 0.6rem;
		text-align: center;
	}
	.horizontal .marker {
		padding-top: 0.45rem;
	}
	.horizontal .gate-body {
		border-left: 0;
		border-top: 1px solid transparent;
		padding: 0.5rem 0.35rem;
		text-align: center;
	}
	.horizontal .next .gate-body {
		border-top-color: var(--phosphor);
	}
	.horizontal .spread {
		justify-content: center;
		gap: 0.5rem;
	}
	.horizontal h3 {
		font-size: 15px;
		line-height: 1.15;
		min-height: 2.3em;
	}
	@media (max-width: 900px) {
		.rail.horizontal {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.rail.horizontal::before {
			display: none;
		}
	}
</style>
