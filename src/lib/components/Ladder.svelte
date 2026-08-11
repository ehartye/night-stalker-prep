<script>
	/** Every published standard, with current best and the gap. */
	import { STANDARDS, SOURCES, statusFor } from '../data/standards.js';
	import { bestFor, historyFor } from '../store.svelte.js';
	import { formatTime, formatDelta } from '../format.js';
	import Sparkline from './Sparkline.svelte';

	let { onlog = () => {} } = $props();
	let openNote = $state(null);

	function display(standard, value) {
		if (value === null || value === undefined) return '—';
		if (standard.kind === 'boolean') return value ? 'YES' : 'NO';
		if (standard.kind === 'time') return formatTime(value);
		return String(value);
	}

	function gap(standard, value) {
		if (value === null || value === undefined || standard.kind === 'boolean') return '—';
		const delta = standard.lowerIsBetter ? value - standard.target : value - standard.target;
		return formatDelta(delta, standard.kind === 'time' ? 'time' : 'count');
	}

	const groups = $derived.by(() => {
		const map = new Map();
		for (const s of STANDARDS) {
			if (!map.has(s.group)) map.set(s.group, []);
			map.get(s.group).push(s);
		}
		return [...map.entries()];
	});

	const STATUS_LABEL = { met: 'MET', close: 'CLOSE', short: 'SHORT', unlogged: 'NO DATA' };
</script>

<div class="stack">
	{#each groups as [group, items] (group)}
		<section class="panel">
			<header class="panel-head">
				<h2>{group}</h2>
				<span class="eyebrow">{items.length} {items.length === 1 ? 'standard' : 'standards'}</span>
			</header>
			<div class="table-scroll">
				<table class="form-table ladder-table stacked">
					<colgroup>
						<col style="width:30%" />
						<col style="width:14%" />
						<col style="width:12%" />
						<col style="width:11%" />
						<col style="width:150px" />
						<col style="width:110px" />
						<col style="width:80px" />
					</colgroup>
					<thead>
						<tr>
							<th>Standard</th>
							<th class="num">Required</th>
							<th class="num">Best</th>
							<th class="num">Gap</th>
							<th>Trend</th>
							<th><span class="sr-only">Status</span></th>
							<th><span class="sr-only">Actions</span></th>
						</tr>
					</thead>
					<tbody>
						{#each items as s (s.key)}
							{@const best = bestFor(s.key)}
							{@const status = statusFor(s, best)}
							<tr>
								<td data-label="">
									<span class="name">{s.name}</span>
									{#if s.verified === false}
										<button
											type="button"
											class="flag"
											title="Not a published standard — see note"
											onclick={() => (openNote = openNote === s.key ? null : s.key)}>UNVERIFIED</button
										>
									{/if}
									{#if s.keystone}<span class="keystone" title="Stated by the 160th as an arrival benchmark">◆</span>{/if}
									<button
										type="button"
										class="why"
										aria-expanded={openNote === s.key}
										onclick={() => (openNote = openNote === s.key ? null : s.key)}>?</button
									>
								</td>
								<td class="num readout" data-label="Required">{display(s, s.target)} <span class="unit faint">{s.unit}</span></td>
								<td class="num readout strong" data-label="Best">{display(s, best)}</td>
								<td class="num readout is-{status}" data-label="Gap">{gap(s, best)}</td>
								<td data-label="Trend">
									<Sparkline
										points={historyFor(s.key)}
										lowerIsBetter={s.lowerIsBetter}
										target={s.kind === 'boolean' ? null : s.target}
									/>
								</td>
								<td data-label="Status"><span class="chip is-{status}">{STATUS_LABEL[status]}</span></td>
								<td class="num" data-label="">
									{#if !s.staticCheck}
										<button class="btn btn-ghost tiny" type="button" onclick={() => onlog(s.key)}>Log</button>
									{/if}
								</td>
							</tr>
							{#if openNote === s.key}
								<tr class="note-row">
									<td colspan="7" data-label="">
										<p class="note">{s.note}</p>
										<p class="src eyebrow">
											SOURCE ·
											<a href={SOURCES[s.source].url} target="_blank" rel="noreferrer">{SOURCES[s.source].label}</a>
										</p>
									</td>
								</tr>
							{/if}
						{/each}
					</tbody>
				</table>
			</div>
		</section>
	{/each}
</div>

<style>
	.table-scroll {
		overflow-x: auto;
	}
	/* One grid across all four tables — the alignment is the point. */
	.ladder-table {
		table-layout: fixed;
		min-width: 760px;
	}
	@media (max-width: 720px) {
		/* Stacked into cards, so the desktop grid no longer applies. */
		.ladder-table {
			min-width: 0;
		}
		.name {
			font-size: 15px;
			font-weight: 600;
		}
		.note-row {
			border-color: var(--phosphor-dim);
		}
	}
	h2 {
		font-size: 16px;
	}
	.name {
		font-family: var(--body);
		font-size: 14px;
		color: var(--text);
	}
	.strong {
		color: var(--phosphor);
		font-weight: 600;
	}
	.unit {
		font-size: 10px;
		letter-spacing: 0.1em;
	}
	.why,
	.flag {
		background: transparent;
		border: 1px solid var(--rule);
		color: var(--muted);
		border-radius: var(--radius);
		font-family: var(--mono);
		font-size: 9px;
		letter-spacing: 0.1em;
		padding: 0 0.3rem;
		margin-left: 0.35rem;
		cursor: pointer;
	}
	.flag {
		color: var(--short);
		border-color: var(--short);
	}
	.why:hover,
	.flag:hover {
		color: var(--phosphor);
		border-color: var(--phosphor);
	}
	.keystone {
		color: var(--phosphor);
		margin-left: 0.35rem;
		font-size: 10px;
	}
	.note-row td {
		background: rgba(255, 176, 32, 0.04);
	}
	.note {
		font-family: var(--body);
		font-size: 13px;
		margin: 0 0 0.35rem;
		max-width: 68ch;
		color: var(--text);
	}
	.src {
		margin: 0;
	}
	.tiny {
		font-size: 11px;
		padding: 0.2rem 0.55rem;
	}
</style>
