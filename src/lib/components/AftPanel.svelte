<script>
	/** Enter a test, get the official score. Tables are the real ones. */
	import { AFT_EVENTS, scoreEvent, scoreTest, performanceFor, EVENT_MINIMUM } from '../data/aft.js';
	import { app, addAftTest, removeAftTest, latestAft } from '../store.svelte.js';
	import { milDate } from '../format.js';

	let entries = $state({ MDL: '', HRP: '', SDC: '', PLK: '', '2MR': '' });
	let date = $state(new Date().toISOString().slice(0, 10));
	let saved = $state(false);

	const column = $derived(app.profile.column);
	const live = $derived(scoreTest(entries, column));
	const previous = $derived(latestAft());

	function save() {
		addAftTest({ entries: { ...entries }, date });
		saved = true;
		setTimeout(() => (saved = false), 2200);
	}

	function loadPrevious() {
		if (previous) entries = { ...previous.entries };
	}

	const anyEntered = $derived(Object.values(entries).some((v) => v !== ''));
</script>

<div class="aft">
	<section class="panel">
		<header class="panel-head">
			<h2>Army Fitness Test</h2>
			<span class="eyebrow">Scored from the official tables · age 17–21</span>
		</header>
		<div class="panel-body">
			<table class="form-table stacked entry-table">
				<thead>
					<tr>
						<th>Event</th>
						<th style="width:8.5rem">Your result</th>
						<th class="num">60 pts</th>
						<th class="num">100 pts</th>
						<th class="num">Points</th>
					</tr>
				</thead>
				<tbody>
					{#each AFT_EVENTS as event (event.key)}
						{@const points = scoreEvent(event.key, entries[event.key], column)}
						<tr>
							<td data-label="">
								<span class="ev-name">{event.name}</span>
								<span class="ev-hint faint">{event.hint}</span>
							</td>
							<td data-label="Your result" class="entry-cell">
								<input
									type="text"
									inputmode={event.kind === 'time' ? 'numeric' : 'numeric'}
									placeholder={event.unit}
									aria-label="{event.name} result in {event.unit}"
									bind:value={entries[event.key]}
								/>
							</td>
							<td class="num readout faint" data-label="60 pts">{performanceFor(event.key, 60, column) ?? '—'}</td>
							<td class="num readout faint" data-label="100 pts">{performanceFor(event.key, 100, column) ?? '—'}</td>
							<td class="num readout points" data-label="Points" class:below={points !== null && points < EVENT_MINIMUM}>
								{points === null ? '—' : points}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>

			<div class="totals">
				<div class="total-block">
					<span class="eyebrow">Total</span>
					<div class="total readout" class:pass={live.passes} class:fail={live.complete && !live.passes}>
						{live.total}<span class="of">/500</span>
					</div>
				</div>
				<div class="verdict">
					{#if !anyEntered}
						<p class="muted">Enter a result to score it. Times as <span class="readout">mm:ss</span>.</p>
					{:else if !live.complete}
						<p class="muted">Partial test — {5 - Object.values(live.events).filter((v) => v !== null).length} event(s) still to enter.</p>
					{:else if live.passes}
						<p class="is-met"><strong>PASS.</strong> Clears the {live.standard}-point general standard with 60+ in every event.</p>
					{:else if live.eventsBelowMinimum.length}
						<p class="is-short">
							<strong>NO-GO.</strong> Below 60 points in {live.eventsBelowMinimum.join(', ')}. A single event under 60 fails the test regardless of total.
						</p>
					{:else}
						<p class="is-short"><strong>NO-GO.</strong> {live.standard - live.total} points short of the {live.standard}-point standard.</p>
					{/if}
					<p class="fine faint">
						15G is a combat-enabling specialty, so the general standard applies. The sex-neutral 350 combat standard covers 21 combat MOSs — 15G is not one of them.
					</p>
				</div>
			</div>

			<div class="actions row">
				<label class="date-field">
					<span class="field-label">Test date</span>
					<input type="date" bind:value={date} />
				</label>
				<button class="btn btn-primary" type="button" onclick={save} disabled={!anyEntered}>Save test</button>
				{#if previous}
					<button class="btn btn-ghost" type="button" onclick={loadPrevious}>Load last</button>
				{/if}
				{#if saved}<span class="chip is-met">SAVED</span>{/if}
			</div>
		</div>
	</section>

	{#if app.aftTests.length}
		<section class="panel">
			<header class="panel-head">
				<h2>Test history</h2>
				<span class="eyebrow">{app.aftTests.length} recorded</span>
			</header>
			<div class="table-scroll">
				<table class="form-table stacked">
					<thead>
						<tr>
							<th>Date</th>
							{#each AFT_EVENTS as e (e.key)}<th class="num">{e.key}</th>{/each}
							<th class="num">Total</th>
							<th></th>
						</tr>
					</thead>
					<tbody>
						{#each app.aftTests as test (test.id)}
							{@const rescored = scoreTest(test.entries, column)}
							<tr>
								<td class="readout" data-label="Date">{milDate(test.date)}</td>
								{#each AFT_EVENTS as e (e.key)}
									<td class="num readout" data-label={e.key}>
										{test.entries[e.key] || '—'}
										<span class="pts faint">{rescored.events[e.key] ?? '—'}</span>
									</td>
								{/each}
								<td class="num readout strong" data-label="Total" class:pass={rescored.passes}>{rescored.total}</td>
								<td class="num" data-label="">
									<button class="btn btn-ghost tiny" type="button" onclick={() => removeAftTest(test.id)}>Delete</button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>
	{/if}
</div>

<style>
	.aft {
		display: grid;
		gap: 1rem;
	}
	h2 {
		font-size: 16px;
	}
	.ev-name {
		display: block;
		font-family: var(--body);
		font-size: 14px;
	}
	.ev-hint {
		display: block;
		font-family: var(--body);
		font-size: 11.5px;
		line-height: 1.35;
		max-width: 34ch;
	}
	.points {
		font-size: 16px;
		font-weight: 600;
		color: var(--phosphor);
	}
	.points.below {
		color: var(--short);
	}
	.totals {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 1.25rem;
		align-items: start;
		margin-top: 1rem;
		padding-top: 1rem;
		border-top: 1px solid var(--rule);
	}
	.total {
		font-family: var(--display);
		font-size: 54px;
		font-weight: 700;
		line-height: 1;
		color: var(--phosphor);
	}
	.total.pass {
		color: var(--met);
	}
	.total.fail {
		color: var(--short);
	}
	.of {
		font-size: 20px;
		color: var(--faint);
	}
	.verdict p {
		margin: 0 0 0.4rem;
		font-size: 14px;
		max-width: 62ch;
	}
	.fine {
		font-size: 12px !important;
		line-height: 1.4;
	}
	.actions {
		margin-top: 1rem;
		flex-wrap: wrap;
		align-items: flex-end;
	}
	.date-field {
		width: 11rem;
	}
	.table-scroll {
		overflow-x: auto;
	}
	.pts {
		display: block;
		font-size: 10px;
	}
	@media (max-width: 720px) {
		/* Stacked, the raw result and its score read better side by side. */
		.pts {
			display: inline;
			margin-left: 0.4rem;
		}
	}
	.strong {
		color: var(--phosphor);
		font-weight: 600;
	}
	.strong.pass {
		color: var(--met);
	}
	.tiny {
		font-size: 11px;
		padding: 0.2rem 0.55rem;
	}
	@media (max-width: 720px) {
		/* Each event becomes a card: name and hint on top, then the input full
		   width, then the targets and the score as labelled rows. */
		.entry-cell {
			display: block;
			margin: 0.4rem 0 0.15rem;
		}
		.ev-hint {
			max-width: none;
		}
		.points {
			font-size: 15px;
		}
	}
	@media (max-width: 640px) {
		.totals {
			grid-template-columns: 1fr;
		}
		.total {
			font-size: 44px;
		}
		.date-field {
			width: 100%;
		}
		.actions {
			gap: 0.5rem;
		}
	}
</style>
