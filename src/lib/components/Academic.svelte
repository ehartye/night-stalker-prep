<script>
	/** The academic and administrative track. */
	import { ACADEMIC_TRACKS, MAX_CREDENTIAL_POINTS, MAX_AFT_POINTS } from '../data/academic.js';
	import { app, toggleAcademic, bestFor } from '../store.svelte.js';
	import { milDate } from '../format.js';

	const credentialPoints = $derived.by(() => {
		const credentials = ACADEMIC_TRACKS.find((t) => t.key === 'credentials').items;
		const earned = credentials
			.filter((i) => i.points && app.academic[i.key]?.done)
			.reduce((sum, i) => sum + i.points, 0);
		return Math.min(earned, MAX_CREDENTIAL_POINTS);
	});

	const aftPoints = $derived.by(() => {
		const best = bestFor('aft_total');
		if (best === null) return null;
		// The AFT promotion-point table is not held in the vault; show the score
		// and the ceiling rather than inventing a conversion.
		return best;
	});

	const done = $derived.by(() => {
		const all = ACADEMIC_TRACKS.flatMap((t) => t.items);
		return { done: all.filter((i) => app.academic[i.key]?.done).length, total: all.length };
	});
</script>

<div class="stack">
	<section class="panel summary">
		<div class="panel-body cards">
			<div class="card">
				<span class="eyebrow">Items complete</span>
				<div class="big readout">{done.done}<span class="of">/{done.total}</span></div>
			</div>
			<div class="card">
				<span class="eyebrow">Credential points</span>
				<div class="big readout">{credentialPoints}<span class="of">/{MAX_CREDENTIAL_POINTS}</span></div>
				<p class="sub faint">10 per Army COOL certification, filed under civilian education on the DA 3355.</p>
			</div>
			<div class="card">
				<span class="eyebrow">AFT score on record</span>
				<div class="big readout">{aftPoints ?? '—'}<span class="of">/500</span></div>
				<p class="sub faint">
					Worth up to {MAX_AFT_POINTS} promotion points under military training. The conversion table is not held here — check the current one.
				</p>
			</div>
		</div>
	</section>

	{#each ACADEMIC_TRACKS as track (track.key)}
		<section class="panel">
			<header class="panel-head">
				<h2>{track.name}</h2>
				<span class="eyebrow"
					>{track.items.filter((i) => app.academic[i.key]?.done).length}/{track.items.length}</span
				>
			</header>
			<div class="panel-body">
				<p class="blurb muted">{track.blurb}</p>
				<ul class="items">
					{#each track.items as item (item.key)}
						{@const record = app.academic[item.key]}
						<li class:done={record?.done}>
							<label class="item">
								<input
									type="checkbox"
									checked={!!record?.done}
									onchange={() => toggleAcademic(item.key)}
								/>
								<span class="body">
									<span class="head">
										<span class="name">{item.name}</span>
										{#if item.kind === 'gate'}<span class="chip gate">GATE</span>{/if}
										{#if item.kind === 'stretch'}<span class="chip stretch">STRETCH</span>{/if}
										{#if item.points}<span class="chip pts">+{item.points} PTS</span>{/if}
										{#if record?.done && record.date}<span class="when readout faint">{milDate(record.date)}</span>{/if}
									</span>
									{#if item.detail}<span class="detail faint">{item.detail}</span>{/if}
								</span>
							</label>
						</li>
					{/each}
				</ul>
			</div>
		</section>
	{/each}
</div>

<style>
	h2 {
		font-size: 16px;
	}
	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
		gap: 1.25rem;
	}
	.big {
		font-family: var(--display);
		font-size: 40px;
		font-weight: 700;
		line-height: 1.05;
		color: var(--phosphor);
	}
	.of {
		font-size: 17px;
		color: var(--faint);
	}
	.sub {
		font-size: 11.5px;
		line-height: 1.4;
		margin: 0.25rem 0 0;
		max-width: 34ch;
	}
	.blurb {
		margin: 0 0 0.9rem;
		font-size: 13.5px;
		max-width: 70ch;
	}
	.items {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.15rem;
	}
	.item {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.7rem;
		align-items: start;
		padding: 0.5rem 0.5rem;
		border-radius: var(--radius);
		cursor: pointer;
		border-bottom: 1px solid rgba(34, 50, 63, 0.5);
	}
	.item:hover {
		background: rgba(255, 176, 32, 0.04);
	}
	input[type='checkbox'] {
		width: 16px;
		height: 16px;
		margin-top: 3px;
		accent-color: var(--phosphor);
		cursor: pointer;
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.45rem;
	}
	.name {
		font-size: 14.5px;
	}
	.done .name {
		color: var(--met);
	}
	.detail {
		display: block;
		font-size: 12.5px;
		line-height: 1.45;
		max-width: 74ch;
		margin-top: 0.15rem;
	}
	.chip.gate {
		color: var(--phosphor);
	}
	.chip.stretch {
		color: var(--muted);
	}
	.chip.pts {
		color: var(--met);
	}
	.when {
		font-size: 10px;
		letter-spacing: 0.12em;
	}
</style>
