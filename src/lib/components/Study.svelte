<script>
	/** The academic primer: reference content plus progressive drilling. */
	import { BLOCKS, ALL_ITEMS, SOURCES, similarity, normalize } from '../data/study.js';
	import WeaponDiagram from './WeaponDiagram.svelte';
	import {
		buildSession,
		recordAnswer,
		studyRecord,
		masteryOf,
		resetStudy,
		MASTERY_LEVEL
	} from '../store.svelte.js';

	let mode = $state('overview'); // overview | learn | drill
	let scope = $state(null); // block key, or null for everything
	let session = $state([]);
	let index = $state(0);
	let typed = $state('');
	let ordering = $state([]);
	let verdict = $state(null); // null | 'right' | 'close' | 'wrong'
	let sessionResults = $state([]);

	/**
	 * Back to the top on every move. A long question — the Soldier's Creed, a
	 * terrain definition, an insignia with four options — leaves the page scrolled
	 * down, and without this the next question opens mid-way through itself. Same
	 * for entering the reading material from a block far down the list.
	 */
	$effect(() => {
		mode;
		index;
		window.scrollTo({ top: 0, behavior: 'instant' });
	});

	const overall = $derived(masteryOf(ALL_ITEMS));
	const blockStats = $derived(
		BLOCKS.map((b) => ({ block: b, stats: masteryOf(b.items) }))
	);
	const current = $derived(session[index] ?? null);
	const scopeName = $derived(scope ? BLOCKS.find((b) => b.key === scope)?.name : 'Everything');

	function startDrill(blockKey = null) {
		scope = blockKey;
		session = buildSession(ALL_ITEMS, 10, blockKey);
		index = 0;
		sessionResults = [];
		resetQuestion();
		mode = 'drill';
	}

	function resetQuestion() {
		typed = '';
		verdict = null;
		const item = session[index];
		ordering = item?.type === 'order' ? shuffleStable(item.answer) : [];
	}

	/** Deterministic shuffle so the same question doesn't reshuffle mid-answer. */
	function shuffleStable(list) {
		return [...list].sort((a, b) => (a.length % 3) - (b.length % 3) || a.localeCompare(b));
	}

	function answerChoice(option) {
		if (verdict) return;
		const right = option === current.answer;
		verdict = right ? 'right' : 'wrong';
		commit(right);
	}

	function answerRecall() {
		if (verdict) return;
		const score = similarity(typed, current.answer);
		const exact = normalize(typed) === normalize(current.answer);
		verdict = exact || score >= 0.9 ? 'right' : score >= 0.6 ? 'close' : 'wrong';
		// "Close" counts as correct for the ladder but shows the exact wording.
		commit(verdict !== 'wrong');
	}

	function answerOrder() {
		if (verdict) return;
		const right = ordering.every((v, i) => v === current.answer[i]);
		verdict = right ? 'right' : 'wrong';
		commit(right);
	}

	function commit(correct) {
		recordAnswer(current.id, correct);
		sessionResults = [...sessionResults, { item: current, correct }];
	}

	function next() {
		if (index < session.length - 1) {
			index += 1;
			resetQuestion();
		} else {
			mode = 'summary';
		}
	}

	function move(from, to) {
		if (to < 0 || to >= ordering.length) return;
		const copy = [...ordering];
		const [item] = copy.splice(from, 1);
		copy.splice(to, 0, item);
		ordering = copy;
	}

	const sessionCorrect = $derived(sessionResults.filter((r) => r.correct).length);
	const dueCount = $derived(buildSession(ALL_ITEMS, 999).length);
</script>

{#if mode === 'overview'}
	<div class="stack">
		<section class="panel hero">
			<div class="panel-body">
				<span class="eyebrow">Academic readiness</span>
				<div class="hero-row">
					<div>
						<div class="big readout">{overall.mastered}<span class="of">/{overall.total}</span></div>
						<p class="sub muted">items mastered — {MASTERY_LEVEL}+ correct recalls, spaced out</p>
					</div>
					<div class="hero-actions">
						<button class="btn btn-primary" type="button" onclick={() => startDrill(null)}>
							Start drill
						</button>
						<button class="btn btn-ghost" type="button" onclick={() => (mode = 'learn')}>
							Read the material
						</button>
					</div>
				</div>
				<div class="bar big-bar" aria-hidden="true">
					<span class="fill" style="width:{(overall.mastered / overall.total) * 100}%"></span>
				</div>
				<p class="fine faint">
					The memorization load at Basic is a closed list — every item below is printed in a manual you
					can read before you ship. Unlike the fitness standards, this one can be finished.
				</p>
			</div>
		</section>

		<section class="panel">
			<header class="panel-head">
				<h2>Blocks</h2>
				<span class="eyebrow">{ALL_ITEMS.length} items · {dueCount} due</span>
			</header>
			<div class="panel-body blocks">
				{#each blockStats as { block, stats } (block.key)}
					<article class="block">
						<div class="block-head">
							<div>
								<h3>{block.name}</h3>
								<p class="ref readout faint">{SOURCES[block.source].label.split(',')[0]} · {block.ref}</p>
							</div>
							<span class="count readout" class:done={stats.mastered === stats.total}>
								{stats.mastered}<span class="faint">/{stats.total}</span>
							</span>
						</div>
						<p class="blurb muted">{block.blurb}</p>
						<div class="bar" aria-hidden="true">
							<span
								class="fill"
								class:done={stats.mastered === stats.total}
								style="width:{(stats.mastered / stats.total) * 100}%"
							></span>
						</div>
						<div class="row block-actions">
							<button class="btn btn-ghost tiny" type="button" onclick={() => startDrill(block.key)}>Drill</button>
							<button
								class="btn btn-ghost tiny"
								type="button"
								onclick={() => {
									scope = block.key;
									mode = 'learn';
								}}>Read</button
							>
						</div>
					</article>
				{/each}
			</div>
		</section>
	</div>
{:else if mode === 'learn'}
	<div class="stack">
		<div class="row toolbar">
			<button class="btn btn-ghost" type="button" onclick={() => { mode = 'overview'; scope = null; }}>← Back</button>
			<select bind:value={scope} aria-label="Which block to read">
				<option value={null}>Everything</option>
				{#each BLOCKS as b (b.key)}<option value={b.key}>{b.name}</option>{/each}
			</select>
		</div>

		{#each BLOCKS.filter((b) => !scope || b.key === scope) as block (block.key)}
			<section class="panel">
				<header class="panel-head">
					<h2>{block.name}</h2>
					<span class="eyebrow">{SOURCES[block.source].label} · {block.ref}</span>
				</header>
				<div class="panel-body">
					<p class="blurb muted">{block.blurb}</p>
					{#if block.explorer === 'weapon'}
						<WeaponDiagram />
						<hr class="rule" />
					{/if}
					<dl class="learn" class:with-art={block.learn.some((r) => r.images?.length)}>
						{#each block.learn as row}
							<dt class="readout">{row.label}</dt>
							<dd>
								{#if row.images?.length}
									<!-- A rank carries two pictures: the dress device and the
									     subdued patch. Showing them side by side is the point. -->
									<span class="learn-arts">
										{#each row.images as im (im.src)}
											<img
												class="learn-art"
												class:photo={im.kind === 'photo'}
												class:patch={im.kind === 'patch'}
												src={im.src}
												alt=""
											/>
										{/each}
									</span>
								{/if}
								<span>{row.body}</span>
							</dd>
						{/each}
					</dl>
					{#if block.note}
						<p class="note"><span class="eyebrow">NOTE</span> {block.note}</p>
					{/if}
					<div class="row">
						<button class="btn btn-ghost tiny" type="button" onclick={() => startDrill(block.key)}>Drill this block</button>
						<a class="src eyebrow" href={SOURCES[block.source].url} target="_blank" rel="noreferrer">SOURCE</a>
					</div>
				</div>
			</section>
		{/each}
	</div>
{:else if mode === 'drill' && current}
	<div class="drill">
		<div class="drill-head">
			<button class="btn btn-ghost tiny" type="button" onclick={() => (mode = 'overview')}>Stop</button>
			<span class="eyebrow">{scopeName} · {index + 1} of {session.length}</span>
			<span class="lvl readout faint">LVL {studyRecord(current.id).level}</span>
		</div>
		<div class="progress" aria-hidden="true">
			<span style="width:{((index) / session.length) * 100}%"></span>
		</div>

		<section class="panel question">
			<div class="panel-body">
				<span class="eyebrow">{current.blockName}</span>
				{#if current.image}
					<figure
						class="insignia"
						class:photo={current.imageKind === 'photo'}
						class:patch={current.imageKind === 'patch'}
					>
						<img src={current.image} alt={current.imageAlt ?? ''} />
					</figure>
				{/if}
				<h2 class="prompt">{current.prompt}</h2>

				{#if current.type === 'choice'}
					<ul class="options">
						{#each current.options as option}
							<li>
								<button
									type="button"
									class="option"
									class:correct={verdict && option === current.answer}
									class:wrong={verdict === 'wrong' && option !== current.answer}
									disabled={!!verdict}
									onclick={() => answerChoice(option)}>{option}</button
								>
							</li>
						{/each}
					</ul>
				{:else if current.type === 'recall'}
					<form
						onsubmit={(e) => {
							e.preventDefault();
							verdict ? next() : answerRecall();
						}}
					>
						<textarea
							bind:value={typed}
							rows="3"
							placeholder="Type it out"
							disabled={!!verdict}
							aria-label="Your answer"
						></textarea>
						{#if !verdict}
							<button class="btn btn-primary" type="submit" disabled={!typed.trim()}>Check</button>
						{/if}
					</form>
				{:else if current.type === 'order'}
					<ol class="ordering">
						{#each ordering as step, i (step)}
							<li>
								<span class="pos readout">{i + 1}</span>
								<span class="step" class:ok={verdict && step === current.answer[i]} class:bad={verdict === 'wrong' && step !== current.answer[i]}>{step}</span>
								<span class="nudge">
									<button type="button" class="btn btn-ghost tiny" disabled={!!verdict || i === 0} onclick={() => move(i, i - 1)} aria-label="Move {step} up">↑</button>
									<button type="button" class="btn btn-ghost tiny" disabled={!!verdict || i === ordering.length - 1} onclick={() => move(i, i + 1)} aria-label="Move {step} down">↓</button>
								</span>
							</li>
						{/each}
					</ol>
					{#if !verdict}
						<button class="btn btn-primary" type="button" onclick={answerOrder}>Check order</button>
					{/if}
				{/if}

				{#if verdict}
					<div class="verdict is-{verdict}">
						<strong>
							{verdict === 'right' ? 'Correct.' : verdict === 'close' ? 'Close enough — but the exact wording is:' : 'Not quite.'}
						</strong>
						{#if verdict !== 'right'}
							<p class="answer">
								{#if current.type === 'order'}{current.answer.join(' → ')}{:else}{current.answer}{/if}
							</p>
						{/if}
					</div>
					<button class="btn btn-primary" type="button" onclick={next}>
						{index < session.length - 1 ? 'Next' : 'Finish'}
					</button>
				{/if}
			</div>
		</section>
	</div>
{:else if mode === 'summary'}
	<section class="panel">
		<header class="panel-head">
			<h2>Session complete</h2>
			<span class="eyebrow">{scopeName}</span>
		</header>
		<div class="panel-body">
			<div class="big readout">{sessionCorrect}<span class="of">/{sessionResults.length}</span></div>
			<p class="muted">
				{#if sessionCorrect === sessionResults.length}
					Clean sweep. Those items move up a level and come back later, spaced further out.
				{:else}
					Missed items drop back to level 0 and return in the next session.
				{/if}
			</p>
			<ul class="results">
				{#each sessionResults as r}
					<li class:miss={!r.correct}>
						<span class="chip {r.correct ? 'is-met' : 'is-short'}">{r.correct ? 'OK' : 'MISS'}</span>
						<span>{r.item.prompt}</span>
					</li>
				{/each}
			</ul>
			<div class="row">
				<button class="btn btn-primary" type="button" onclick={() => startDrill(scope)}>Another round</button>
				<button class="btn btn-ghost" type="button" onclick={() => (mode = 'overview')}>Back to blocks</button>
			</div>
		</div>
	</section>
{:else}
	<section class="panel">
		<div class="panel-body">
			<p class="muted">Nothing left to drill in this block right now.</p>
			<button class="btn btn-ghost" type="button" onclick={() => (mode = 'overview')}>Back</button>
		</div>
	</section>
{/if}

<style>
	h2 {
		font-size: 16px;
	}
	.hero .big,
	.big {
		font-family: var(--display);
		font-size: 46px;
		font-weight: 700;
		line-height: 1;
		color: var(--phosphor);
	}
	.of {
		font-size: 18px;
		color: var(--faint);
	}
	.hero-row {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		gap: 1rem;
		flex-wrap: wrap;
		margin: 0.3rem 0 0.8rem;
	}
	.hero-actions {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 12.5px;
	}
	.fine {
		font-size: 12px;
		max-width: 78ch;
		margin: 0.8rem 0 0;
		line-height: 1.5;
	}
	.bar {
		height: 4px;
		background: var(--panel-3);
		border-radius: 2px;
		overflow: hidden;
	}
	.big-bar {
		height: 6px;
	}
	.fill {
		display: block;
		height: 100%;
		background: var(--phosphor);
	}
	.fill.done {
		background: var(--met);
	}

	.blocks {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 0.9rem;
	}
	/* Each block is a bordered card rather than loose text in a stack. Without
	   this the blocks ran together, and a block's Drill and Read buttons read as
	   though they belonged to the block above — which would mean drilling the
	   wrong thing. A rule between rows would not have worked, because the grid
	   reflows to several columns on a wide screen. */
	.block {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--rule);
		border-radius: var(--radius);
		background: var(--panel-2);
		padding: 0.8rem 0.85rem 0.7rem;
		transition: border-color 120ms ease;
	}
	.block:hover {
		border-color: var(--rule-bright);
	}
	/* The hairline ties the buttons to their own card: they sit below a line
	   that is clearly inside this block, not floating between two of them. */
	.block-actions {
		margin-top: auto;
		padding-top: 0.65rem;
		border-top: 1px solid var(--rule);
	}
	.block-head {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 0.6rem;
	}
	h3 {
		font-size: 15px;
	}
	.ref {
		margin: 0.1rem 0 0;
		font-size: 10px;
		letter-spacing: 0.08em;
	}
	.count {
		font-family: var(--display);
		font-size: 20px;
		font-weight: 700;
		color: var(--phosphor);
	}
	.count.done {
		color: var(--met);
	}
	.blurb {
		font-size: 12.5px;
		margin: 0.4rem 0 0.5rem;
		line-height: 1.45;
	}
	.toolbar {
		flex-wrap: wrap;
	}
	.toolbar select {
		width: auto;
		min-width: 14rem;
	}
	.learn {
		display: grid;
		grid-template-columns: minmax(4.5rem, auto) 1fr;
		gap: 0.35rem 0.9rem;
		margin: 0.6rem 0 0;
	}
	.learn dt {
		color: var(--phosphor);
		font-size: 12px;
		letter-spacing: 0.06em;
		padding-top: 0.1rem;
	}
	.learn dd {
		margin: 0;
		font-size: 13.5px;
		line-height: 1.5;
	}
	.note {
		margin: 0.9rem 0 0.6rem;
		font-size: 12.5px;
		background: rgba(255, 176, 32, 0.06);
		border-left: 2px solid var(--phosphor);
		padding: 0.5rem 0.7rem;
		max-width: 80ch;
	}
	.src {
		text-decoration: none;
	}

	.drill-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		margin-bottom: 0.5rem;
	}
	.lvl {
		font-size: 10px;
		letter-spacing: 0.16em;
	}
	.progress {
		height: 2px;
		background: var(--panel-3);
		margin-bottom: 1rem;
	}
	.progress span {
		display: block;
		height: 100%;
		background: var(--phosphor);
		transition: width 200ms ease;
	}
	.question {
		max-width: 820px;
	}
	.prompt {
		font-size: clamp(1.05rem, 2.4vw, 1.45rem);
		text-transform: none;
		letter-spacing: 0.01em;
		line-height: 1.3;
		margin: 0.35rem 0 1rem;
		color: var(--text);
	}
	/* Insignia sit on a light plate: the artwork is drawn for a uniform, and
	   dark-on-dark would hide the silver devices on officer ranks. */
	.insignia {
		margin: 0.6rem 0 0.2rem;
		display: flex;
		justify-content: center;
		align-items: center;
		min-height: 132px;
		padding: 1rem 1.25rem;
		/* A mid-dark plate, not a light one. Insignia are drawn for a uniform, and
		   the silver officer devices — the Colonel's eagle worst of all — wash out
		   to nothing against a pale background. */
		background: radial-gradient(circle at 50% 45%, #6b7784 0%, #3d4650 100%);
		border: 1px solid var(--rule-bright);
		border-radius: var(--radius);
	}
	/* Unit patches want the opposite of the rank plate. Rank devices are metal
	   and vanish on a pale ground; unit patches are full-colour with a border,
	   and the dark ones — 2nd Infantry's black shield, the blue special
	   operations ones — lose their edges against slate. */
	.insignia.patch {
		background: radial-gradient(circle at 50% 45%, #eef1f4 0%, #ccd4db 100%);
	}
	/* Photographs, not devices. These caps were inherited from the rank insignia,
	   which are small artwork that reads fine at 130px; a 720px photograph of a
	   weapon shrunk to the same box is unidentifiable, which is the whole task.
	   Sized against the viewport so a phone gives them real estate. */
	.insignia.patch img {
		max-height: min(36vh, 300px);
		max-width: 100%;
		filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.28));
	}
	/* The OCP patches are photographed on their own camouflage backing, so a
	   plate behind them would just be a second, competing background. */
	.insignia.photo {
		background: none;
		padding: 0.55rem;
	}
	.insignia.photo img {
		max-height: min(30vh, 230px);
		max-width: min(30vh, 230px);
		border-radius: 3px;
		filter: none;
	}
	.insignia img {
		max-height: min(24vh, 160px);
		max-width: 86%;
		width: auto;
		height: auto;
		display: block;
		filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.35));
	}
	/* Dress insignia are SVGs about 100px across. A max-height only caps, so they
	   were drawing at their intrinsic size and looking tiny no matter what the
	   limit said. Setting a height makes them scale up, which costs nothing on
	   vector art — the raster kinds above keep max-height so they never upscale
	   into mush. */
	.insignia:not(.photo):not(.patch) img {
		height: min(22vh, 150px);
		width: auto;
	}

	/* On a phone the padding is eating width the picture needs. Photographs bleed
	   out to the panel edge — they are the thing being identified, so they earn
	   the space that a caption would not. Rank devices are small artwork and stay
	   inside the padding. */
	@media (max-width: 560px) {
		.insignia {
			padding: 0.6rem 0.5rem;
		}
		.insignia.photo {
			padding: 0.4rem;
		}
		.insignia.patch {
			margin-left: -1rem;
			margin-right: -1rem;
			border-left: none;
			border-right: none;
			border-radius: 0;
			padding-left: 0.4rem;
			padding-right: 0.4rem;
		}
	}
	.learn.with-art dd {
		display: flex;
		align-items: center;
		gap: 0.7rem;
	}
	.learn-arts {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex: 0 0 auto;
	}
	.learn-art {
		height: 34px;
		width: auto;
		flex: 0 0 auto;
		background: #4a5560;
		border-radius: 2px;
		padding: 2px 4px;
	}
	.learn-art.photo {
		background: none;
		padding: 0;
		border-radius: 2px;
	}
	/* Equipment and unit photographs, not rank devices. A 38px thumbnail of a
	   helicopter is a grey smudge; these are photographs you are meant to study. */
	.learn-art.patch {
		background: #dfe5ea;
		height: 72px;
		padding: 3px;
		border-radius: 3px;
	}

	.options {
		list-style: none;
		margin: 0 0 1rem;
		padding: 0;
		display: grid;
		gap: 0.5rem;
	}
	.option {
		width: 100%;
		text-align: left;
		background: var(--panel-3);
		border: 1px solid var(--rule);
		border-radius: var(--radius);
		padding: 0.65rem 0.85rem;
		cursor: pointer;
		font-size: 14px;
		line-height: 1.4;
		transition: border-color 120ms ease, background 120ms ease;
	}
	.option:hover:not(:disabled) {
		border-color: var(--phosphor);
		background: #1c2b37;
	}
	.option:disabled {
		cursor: default;
	}
	.option.correct {
		border-color: var(--met);
		background: rgba(57, 217, 138, 0.12);
		color: var(--met);
	}
	.option.wrong {
		opacity: 0.45;
	}
	textarea {
		width: 100%;
		margin-bottom: 0.75rem;
		font-family: var(--body);
		line-height: 1.5;
	}
	.ordering {
		list-style: none;
		margin: 0 0 1rem;
		padding: 0;
		display: grid;
		gap: 0.35rem;
	}
	.ordering li {
		display: grid;
		grid-template-columns: 1.6rem 1fr auto;
		align-items: center;
		gap: 0.6rem;
		background: var(--panel-3);
		border: 1px solid var(--rule);
		border-radius: var(--radius);
		padding: 0.35rem 0.6rem;
	}
	.pos {
		color: var(--phosphor-dim);
		font-size: 12px;
	}
	.step {
		font-size: 14px;
	}
	.step.ok {
		color: var(--met);
	}
	.step.bad {
		color: var(--short);
	}
	.nudge {
		display: flex;
		gap: 0.25rem;
	}
	.verdict {
		margin: 0.5rem 0 1rem;
		padding: 0.7rem 0.85rem;
		border-left: 2px solid currentColor;
		background: rgba(255, 255, 255, 0.02);
		font-size: 14px;
	}
	.verdict.is-right {
		color: var(--met);
	}
	.verdict.is-close {
		color: var(--close);
	}
	.verdict.is-wrong {
		color: var(--short);
	}
	.answer {
		margin: 0.35rem 0 0;
		color: var(--text);
		line-height: 1.5;
	}
	.results {
		list-style: none;
		margin: 1rem 0;
		padding: 0;
		display: grid;
		gap: 0.4rem;
	}
	.results li {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.6rem;
		align-items: start;
		font-size: 13px;
		color: var(--muted);
	}
	.results li.miss {
		color: var(--text);
	}
	.tiny {
		font-size: 11px;
		padding: 0.2rem 0.55rem;
	}

	@media (max-width: 720px) {
		.hero-row {
			align-items: flex-start;
		}
		.hero-actions {
			width: 100%;
		}
		.hero-actions .btn {
			flex: 1 1 auto;
		}
		.blocks {
			grid-template-columns: 1fr;
			gap: 1.4rem;
		}
		.drill-head {
			flex-wrap: wrap;
			gap: 0.4rem;
		}
		.prompt {
			font-size: 1.1rem;
		}
		/* Touch targets: the reorder nudges were ~24px, well under the 44px
		   minimum, and reordering is the one task that needs repeated taps. */
		.nudge .btn {
			min-width: 40px;
			min-height: 40px;
			font-size: 15px;
			padding: 0;
		}
		.ordering li {
			grid-template-columns: 1.4rem 1fr auto;
			padding: 0.3rem 0.5rem;
		}
		.step {
			font-size: 15px;
		}
		.block-actions .btn,
		.toolbar .btn {
			min-height: 36px;
			font-size: 12px;
		}
		.toolbar select {
			min-width: 0;
			flex: 1 1 auto;
		}
		.learn {
			grid-template-columns: minmax(3.5rem, auto) 1fr;
			gap: 0.3rem 0.7rem;
		}
	}

	/* Must come after the 720px block above: on a phone both queries match, and
	   that one puts the reading list back into two columns.

	   At this width the row was trying to hold a label, a picture and a paragraph
	   side by side, which left all three too narrow — the photograph worst of all.
	   Stack them: label, then the picture at a size worth looking at, then the
	   text. */
	@media (max-width: 560px) {
		.learn {
			grid-template-columns: 1fr;
			gap: 0;
		}
		.learn dt {
			padding-top: 0.85rem;
		}
		.learn dt:first-of-type {
			padding-top: 0;
		}
		.learn.with-art dd {
			flex-direction: column;
			align-items: flex-start;
			gap: 0.45rem;
			padding-bottom: 0.35rem;
		}
		.learn-arts {
			width: 100%;
		}
		.learn-art.patch {
			height: auto;
			width: 100%;
			max-width: 340px;
		}
		/* Rank devices stay small — two sit side by side per row, and they are
		   artwork rather than photographs. */
		.learn-art:not(.patch) {
			height: 46px;
		}
	}
</style>
