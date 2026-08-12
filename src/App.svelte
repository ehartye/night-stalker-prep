<script>
	import Reticle from './lib/components/Reticle.svelte';
	import GateRail from './lib/components/GateRail.svelte';
	import Ladder from './lib/components/Ladder.svelte';
	import AftPanel from './lib/components/AftPanel.svelte';
	import LogBook from './lib/components/LogBook.svelte';
	import Academic from './lib/components/Academic.svelte';
	import FieldManual from './lib/components/FieldManual.svelte';
	import Study from './lib/components/Study.svelte';
	import Flashcards from './lib/components/Flashcards.svelte';

	import { GATES } from './lib/data/pipeline.js';
	import { ALL_ITEMS } from './lib/data/study.js';
	import { STANDARDS, STANDARD_BY_KEY, statusFor } from './lib/data/standards.js';
	import { app, persist, readiness, bestFor, latestAft, resetAll, exportJson, importJson, masteryOf, buildSession } from './lib/store.svelte.js';
	import { formatTime, daysUntil, milDate } from './lib/format.js';

	/**
	 * Academics lead. Fitness is a months-long grind measured in weeks; the
	 * memorisation is a closed list that can be finished before shipping, and it
	 * is what she is graded on first. Putting it behind the fitness tabs buried
	 * the thing she should open the app for.
	 */
	const VIEWS = [
		{ key: 'cards', label: 'Flashcards' },
		{ key: 'study', label: 'Study' },
		{ key: 'manual', label: 'Field manual' },
		{ key: 'board', label: 'Status board' },
		{ key: 'standards', label: 'Standards' },
		{ key: 'aft', label: 'AFT' },
		{ key: 'log', label: 'Logbook' },
		{ key: 'academic', label: 'Academic' }
	];

	let view = $state('board');
	let logTarget = $state(null);
	let settingsOpen = $state(false);
	let importError = $state('');

	/**
	 * Start each section at the top. Without this, switching from the bottom of a
	 * long page lands you halfway down the next one, which reads as the new
	 * section being broken rather than merely scrolled.
	 */
	$effect(() => {
		view;
		window.scrollTo({ top: 0, behavior: 'instant' });
	});

	function goLog(key) {
		logTarget = key;
		view = 'log';
	}

	const score = $derived(readiness());
	const aft = $derived(latestAft());
	const academics = $derived(masteryOf(ALL_ITEMS));
	const dueNow = $derived(buildSession(ALL_ITEMS, 9999, null, { dueOnly: true }).length);

	const nextGate = $derived.by(() => {
		const dated = GATES.map((g) => ({ gate: g, days: daysUntil(app.profile.gates[g.key]) })).filter(
			(r) => r.days !== null && r.days >= 0
		);
		return dated.length ? dated[0] : null;
	});

	const keystones = $derived(
		STANDARDS.filter((s) => s.keystone).map((s) => {
			const best = bestFor(s.key);
			return { standard: s, best, status: statusFor(s, best) };
		})
	);

	/** The single most useful next thing, chosen from the data rather than a mood. */
	const focus = $derived.by(() => {
		const unlogged = STANDARDS.filter((s) => !s.staticCheck && bestFor(s.key) === null);
		if (unlogged.length === STANDARDS.filter((s) => !s.staticCheck).length) {
			return {
				head: 'Start with a baseline',
				body: 'Nothing is logged yet. Take a diagnostic AFT and a 4-mile ruck, and everything else measures from there — that is the first instruction in the 160th’s own prep program.',
				action: { label: 'Score an AFT', view: 'aft' }
			};
		}
		const short = STANDARDS.filter((s) => !s.staticCheck && statusFor(s, bestFor(s.key)) === 'short');
		if (short.length) {
			const worst = short.find((s) => s.keystone) ?? short[0];
			return {
				head: `Widest gap: ${worst.name}`,
				body: worst.note,
				action: { label: `Log ${worst.name}`, key: worst.key }
			};
		}
		if (unlogged.length) {
			return {
				head: `Untested: ${unlogged[0].name}`,
				body: 'No entry yet, so it is not counted as met. Test it once and the reticle updates.',
				action: { label: `Log ${unlogged[0].name}`, key: unlogged[0].key }
			};
		}
		return {
			head: 'Every logged standard is met',
			body: 'Hold it. The 160th’s guidance is a minimum of eight weeks of consistent, progressive training before reporting — the standard is not a finish line, it is the arrival condition.',
			action: null
		};
	});

	function doExport() {
		const blob = new Blob([exportJson()], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `night-stalker-prep-${new Date().toISOString().slice(0, 10)}.json`;
		a.click();
		URL.revokeObjectURL(url);
	}

	async function doImport(event) {
		const file = event.target.files?.[0];
		if (!file) return;
		try {
			importJson(await file.text());
			importError = '';
		} catch {
			importError = 'That file could not be read as a Night Stalker Prep export.';
		}
		event.target.value = '';
	}
</script>

<header class="topbar">
	<div class="brand">
		<span class="wing" aria-hidden="true">
			<svg viewBox="0 0 40 24" width="34" height="21">
				<path d="M2 12 L14 12 L20 4 L26 12 L38 12" fill="none" stroke="var(--phosphor)" stroke-width="1.6" />
				<circle cx="20" cy="15" r="2.4" fill="var(--phosphor)" />
			</svg>
		</span>
		<div>
			<h1>Night Stalker Prep</h1>
			<p class="eyebrow">
				{app.profile.name || 'UNNAMED SOLDIER'} · 15G · PIPELINE TRACKER
			</p>
		</div>
	</div>

	<div class="annunciator">
		<div class="lamp">
			<span class="eyebrow">STANDARDS MET</span>
			<span class="lamp-value readout">{score.met}<span class="of">/{score.total}</span></span>
		</div>
		<div class="lamp">
			<span class="eyebrow">AFT</span>
			<span class="lamp-value readout" class:is-met={aft?.passes} class:is-short={aft && !aft.passes}>
				{aft ? aft.total : '—'}
			</span>
		</div>
		<div class="lamp">
			<span class="eyebrow">NEXT GATE</span>
			<span class="lamp-value readout">
				{nextGate ? `T−${nextGate.days}d` : '—'}
			</span>
		</div>
		<button class="btn btn-ghost" type="button" onclick={() => (settingsOpen = !settingsOpen)}>
			{settingsOpen ? 'Close' : 'Setup'}
		</button>
	</div>
</header>

{#if settingsOpen}
	<section class="panel setup">
		<header class="panel-head">
			<h2>Setup</h2>
			<span class="eyebrow">Saved on this device</span>
		</header>
		<div class="panel-body">
			<div class="setup-grid">
				<label>
					<span class="field-label">Soldier</span>
					<input type="text" bind:value={app.profile.name} oninput={persist} placeholder="Name" />
				</label>
				<label>
					<span class="field-label">AFT scoring column</span>
					<select bind:value={app.profile.column} onchange={persist}>
						<option value="f">General standard — female, 17–21</option>
						<option value="mc">Sex-neutral / combat column, 17–21</option>
					</select>
				</label>
				{#each GATES as gate (gate.key)}
					{#if gate.key !== 'nightstalker'}
						<label>
							<span class="field-label">{gate.name} starts</span>
							<input type="date" bind:value={app.profile.gates[gate.key]} onchange={persist} />
						</label>
					{/if}
				{/each}
			</div>
			<hr class="rule" />
			<div class="row wrap">
				<button class="btn" type="button" onclick={doExport}>Export data</button>
				<label class="btn import">
					Import data
					<input type="file" accept="application/json" onchange={doImport} hidden />
				</label>
				<button
					class="btn btn-ghost"
					type="button"
					onclick={() => confirm('Erase every logged result and checklist item on this device?') && resetAll()}
					>Erase everything</button
				>
			</div>
			{#if importError}<p class="is-short">{importError}</p>{/if}
			<p class="faint fine">
				Everything stays in this browser. Export before switching devices — and note that phones are
				restricted during Basic, so this is a tool for before shipping and for the gates after it.
			</p>
		</div>
	</section>
{/if}

<nav class="tabs" aria-label="Sections">
	{#each VIEWS as v (v.key)}
		<button class="tab" class:active={view === v.key} type="button" onclick={() => (view = v.key)}>
			{v.label}
		</button>
	{/each}
</nav>

<main>
	{#if view === 'board'}
		<div class="board">
			<!-- First thing on the page, because it is the first thing she is tested on. -->
			<section class="panel academics">
				<header class="panel-head">
					<h2>Academics</h2>
					<span class="eyebrow">the part that can be finished before you ship</span>
				</header>
				<div class="panel-body">
					<div class="ac-row">
						<div class="ac-score">
							<div class="ac-big readout">
								{academics.mastered}<span class="of">/{academics.total}</span>
							</div>
							<span class="eyebrow">mastered</span>
							<div class="bar" aria-hidden="true">
								<span class="fill is-met" style="width:{(academics.mastered / academics.total) * 100}%"></span>
							</div>
						</div>
						<div class="ac-actions">
							<button class="btn btn-primary ac-btn" type="button" onclick={() => (view = 'cards')}>
								Flashcards
							</button>
							<!-- The due count belongs on the drill, because the drill is the
							     only thing that moves it. Flashcards record nothing. -->
							<button class="btn ac-btn" type="button" onclick={() => (view = 'study')}>
								Study &amp; drill
								{#if dueNow}<span class="ac-due">{dueNow} due</span>{/if}
							</button>
							<button class="btn ac-btn" type="button" onclick={() => (view = 'manual')}>
								Field manual
							</button>
						</div>
					</div>
				</div>
			</section>

			<div class="board-left stack">
				<section class="panel">
					<header class="panel-head">
						<h2>Readiness</h2>
						<span class="eyebrow">vs Green Platoon</span>
					</header>
					<div class="panel-body">
						<Reticle />
						<p class="legend faint">
							Dashed ring is the standard. Inside it is short of the mark; on or outside it is met.
						</p>
					</div>
				</section>

			</div>

			<div class="board-right stack">
				<section class="panel focus">
					<header class="panel-head">
						<h2>Next</h2>
						<span class="eyebrow">chosen from your data</span>
					</header>
					<div class="panel-body">
						<h3 class="focus-head">{focus.head}</h3>
						<p class="focus-body">{focus.body}</p>
						{#if focus.action}
							<button
								class="btn btn-primary"
								type="button"
								onclick={() => (focus.action.key ? goLog(focus.action.key) : (view = focus.action.view))}
								>{focus.action.label}</button
							>
						{/if}
					</div>
				</section>

				<section class="panel">
					<header class="panel-head">
						<h2>Arrival benchmarks</h2>
						<span class="eyebrow">160th SOAR human performance</span>
					</header>
					<div class="panel-body">
						<p class="lead muted">
							What the selecting unit says you should already be able to do before you report.
						</p>
						<ul class="keystones">
							{#each keystones as k (k.standard.key)}
								<li>
									<div class="k-head">
										<span class="k-name">{k.standard.name}</span>
										<span class="chip is-{k.status}">
											{k.status === 'met' ? 'MET' : k.status === 'close' ? 'CLOSE' : k.status === 'short' ? 'SHORT' : 'NO DATA'}
										</span>
									</div>
									<div class="k-nums readout">
										<span class="k-best">{k.best === null ? '—' : formatTime(k.best)}</span>
										<span class="faint">/ {formatTime(k.standard.target)}</span>
									</div>
									<div class="bar" aria-hidden="true">
										<span
											class="fill is-{k.status}"
											style="width:{k.best === null ? 0 : Math.min(100, (k.standard.target / k.best) * 100)}%"
										></span>
									</div>
								</li>
							{/each}
						</ul>
						<button class="btn btn-ghost" type="button" onclick={() => (view = 'standards')}>All standards</button>
					</div>
				</section>

				{#if nextGate}
					<section class="panel">
						<header class="panel-head">
							<h2>{nextGate.gate.name}</h2>
							<span class="eyebrow">{milDate(app.profile.gates[nextGate.gate.key])}</span>
						</header>
						<div class="panel-body">
							<p class="decides">{nextGate.gate.decides}</p>
							{#if nextGate.gate.familyNote}
								<p class="family"><span class="eyebrow">FOR FAMILY</span> {nextGate.gate.familyNote}</p>
							{/if}
						</div>
					</section>
				{/if}
			</div>

			<section class="panel route">
				<header class="panel-head">
					<h2>Route</h2>
					<span class="eyebrow">6 phases · select a phase for the brief</span>
				</header>
				<div class="panel-body">
					<GateRail horizontal onselect={() => (view = 'manual')} />
				</div>
			</section>
		</div>
	{:else if view === 'standards'}
		<Ladder onlog={goLog} />
	{:else if view === 'aft'}
		<AftPanel />
	{:else if view === 'log'}
		<LogBook preselect={logTarget} />
	{:else if view === 'study'}
		<Study />
	{:else if view === 'cards'}
		<Flashcards />
	{:else if view === 'academic'}
		<Academic />
	{:else}
		<FieldManual />
	{/if}
</main>

<footer>
	<p class="faint fine">
		Standards transcribed from official sources: army.mil AFT score tables (eff. 1 JUN 25), the 160th
		SOAR Enlisted Combat Skills PT Prep Program v3.1, the 1-507th PIR Basic Airborne Course entrance
		requirements, and USASOC’s ARSOF History account of Enlisted Green Platoon. Figures the research
		could not verify are marked <span class="is-short">UNVERIFIED</span> rather than presented as fact.
		Confirm anything that matters with a recruiter or ATRRS.
	</p>
</footer>

<style>
	.topbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		flex-wrap: wrap;
		padding: 1rem var(--gut) 0.9rem;
		border-bottom: 1px solid var(--rule);
		background: linear-gradient(180deg, rgba(255, 176, 32, 0.05), transparent);
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.8rem;
	}
	.wing {
		display: block;
		line-height: 0;
	}
	h1 {
		font-size: clamp(1.15rem, 2.4vw, 1.6rem);
		letter-spacing: 0.11em;
		color: var(--text);
	}
	.brand p {
		margin: 0.15rem 0 0;
	}
	.annunciator {
		display: flex;
		align-items: center;
		gap: 1.5rem;
		flex-wrap: wrap;
	}
	.lamp {
		display: grid;
		gap: 0.1rem;
	}
	.lamp-value {
		font-family: var(--display);
		font-size: 26px;
		font-weight: 700;
		line-height: 1;
		color: var(--phosphor);
	}
	.of {
		font-size: 13px;
		color: var(--faint);
	}

	.tabs {
		display: flex;
		gap: 0;
		overflow-x: auto;
		padding: 0 var(--gut);
		border-bottom: 1px solid var(--rule);
		background: rgba(7, 11, 15, 0.6);
		position: sticky;
		top: 0;
		z-index: 5;
		backdrop-filter: blur(6px);
	}
	.tab {
		background: transparent;
		border: 0;
		border-bottom: 2px solid transparent;
		color: var(--muted);
		font-family: var(--display);
		text-transform: uppercase;
		letter-spacing: 0.11em;
		font-weight: 700;
		font-size: 13px;
		padding: 0.75rem 0.9rem;
		cursor: pointer;
		white-space: nowrap;
	}
	.tab:hover {
		color: var(--text);
	}
	.tab.active {
		color: var(--phosphor);
		border-bottom-color: var(--phosphor);
	}

	main {
		padding: var(--gut);
		max-width: 1500px;
		margin: 0 auto;
	}

	.board {
		display: grid;
		grid-template-columns: minmax(320px, 5fr) minmax(320px, 7fr);
		gap: 1rem;
		align-items: start;
	}
	.route {
		grid-column: 1 / -1;
	}

	.academics {
		grid-column: 1 / -1;
		border-color: var(--phosphor-dim);
	}
	.ac-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		flex-wrap: wrap;
	}
	.ac-score {
		min-width: 0;
		flex: 0 1 auto;
	}
	.ac-big {
		font-size: clamp(1.8rem, 5vw, 2.6rem);
		line-height: 1;
		color: var(--phosphor);
	}
	.ac-big .of {
		font-size: 0.5em;
		color: var(--faint);
	}
	.ac-score .bar {
		margin-top: 0.5rem;
		width: min(260px, 60vw);
	}
	.ac-actions {
		display: flex;
		gap: 0.6rem;
		flex-wrap: wrap;
		flex: 1 1 auto;
		justify-content: flex-end;
	}
	.ac-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.7rem 1.1rem;
	}
	.ac-due {
		background: #1a1200;
		color: var(--phosphor);
		border-radius: 999px;
		padding: 0.05rem 0.5rem;
		font-size: 11px;
		letter-spacing: 0.06em;
	}
	.btn-primary .ac-due {
		background: rgba(0, 0, 0, 0.22);
		color: #1a1200;
	}
	@media (max-width: 620px) {
		.ac-actions {
			justify-content: stretch;
			width: 100%;
		}
		.ac-btn {
			flex: 1 1 auto;
			justify-content: center;
		}
	}
	@media (max-width: 940px) {
		.board {
			grid-template-columns: 1fr;
		}
	}

	h2 {
		font-size: 16px;
	}
	.legend {
		font-size: 11.5px;
		margin: 0.6rem 0 0;
		text-align: center;
	}

	.focus {
		border-color: var(--phosphor-dim);
	}
	.focus-head {
		font-size: clamp(1.2rem, 2.6vw, 1.7rem);
		color: var(--phosphor);
		margin-bottom: 0.5rem;
	}
	.focus-body {
		margin: 0 0 1rem;
		max-width: 68ch;
		font-size: 14px;
	}

	.lead {
		margin: 0 0 0.9rem;
		font-size: 13.5px;
		max-width: 66ch;
	}
	.keystones {
		list-style: none;
		margin: 0 0 1rem;
		padding: 0;
		display: grid;
		gap: 0.9rem;
	}
	.k-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.6rem;
	}
	.k-name {
		font-size: 14.5px;
	}
	.k-nums {
		font-size: 13px;
		margin: 0.15rem 0 0.3rem;
	}
	.k-best {
		color: var(--phosphor);
		font-weight: 600;
		font-size: 15px;
	}
	.bar {
		height: 4px;
		background: var(--panel-3);
		border-radius: 2px;
		overflow: hidden;
	}
	.fill {
		display: block;
		height: 100%;
		background: var(--faint);
	}
	.fill.is-met {
		background: var(--met);
	}
	.fill.is-close {
		background: var(--close);
	}
	.fill.is-short {
		background: var(--short);
	}

	.decides {
		margin: 0 0 0.6rem;
		font-size: 14px;
		max-width: 70ch;
	}
	.family {
		margin: 0;
		font-size: 12.5px;
		background: rgba(57, 217, 138, 0.06);
		border-left: 2px solid var(--met);
		padding: 0.5rem 0.7rem;
		max-width: 74ch;
	}

	.setup {
		margin: 1rem var(--gut) 0;
	}
	.setup-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
		gap: 0.85rem;
	}
	.import {
		cursor: pointer;
		display: inline-flex;
		align-items: center;
	}
	.wrap {
		flex-wrap: wrap;
	}

	/* ---- phones ---------------------------------------------------------- */
	@media (max-width: 720px) {
		.topbar {
			gap: 0.75rem 1rem;
			padding: 0.7rem var(--gut) 0.6rem;
		}
		.brand {
			gap: 0.55rem;
			width: 100%;
		}
		h1 {
			font-size: 1.15rem;
			letter-spacing: 0.08em;
		}
		/* The readouts and Setup share one row rather than stacking. */
		.annunciator {
			width: 100%;
			gap: 0.9rem;
			justify-content: space-between;
			align-items: center;
		}
		.lamp-value {
			font-size: 21px;
		}
		/* Seven tabs wrap onto two rows — every destination stays visible and
		   tappable, instead of hiding behind a horizontal scroller. */
		.tabs {
			flex-wrap: wrap;
			overflow-x: visible;
			row-gap: 0;
		}
		.tab {
			flex: 1 1 auto;
			text-align: center;
			padding: 0.6rem 0.55rem;
			font-size: 12px;
			letter-spacing: 0.08em;
		}
		main {
			padding: 0.85rem var(--gut) 1rem;
		}
		.focus-head {
			font-size: 1.25rem;
		}
	}

	footer {
		padding: 1.5rem var(--gut) 3rem;
		max-width: 1500px;
		margin: 0 auto;
		border-top: 1px solid var(--rule);
	}
	.fine {
		font-size: 11.5px;
		line-height: 1.5;
		max-width: 96ch;
		margin: 0.6rem 0 0;
	}
</style>
