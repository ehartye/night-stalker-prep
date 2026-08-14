<script>
	/**
	 * Flashcards: challenge, reveal, check yourself, next. Nothing else on screen.
	 *
	 * This is deliberately not the drill. The drill offers multiple choice, which
	 * lets you recognise an answer you could not have produced; cards make you
	 * produce it first.
	 *
	 * Practice only — it records nothing. Marking yourself is self-report, and
	 * self-report is a poor thing to hang a mastery number on: the temptation to
	 * wave a card through is strongest exactly when you did not know it. Mastery
	 * is earned in the drill, where the answer is checked rather than claimed.
	 * `recordAnswer` is deliberately not imported here.
	 */
	import { BLOCKS, ALL_ITEMS } from '../data/study.js';
	import { buildSession, masteryOf, isDue, studyRecord } from '../store.svelte.js';

	let stage = $state('setup'); // setup | running | done
	let picked = $state(new Set(BLOCKS.map((b) => b.key)));
	let dueOnly = $state(false);
	let missedOnly = $state(false);
	let deckSize = $state(20);

	let deck = $state([]);
	let index = $state(0);
	let revealed = $state(false);
	let results = $state([]);
	/** Seen this sitting. Not persisted — it only stops decks repeating. */
	let practiced = $state(new Set());

	const SIZES = [10, 20, 40, 0]; // 0 = everything selected

	const pools = $derived(
		BLOCKS.map((b) => {
			const due = b.items.filter((i) => !studyRecord(i.id).last || isDue(i.id)).length;
			return { block: b, due, stats: masteryOf(b.items) };
		})
	);

	const available = $derived(
		buildSession(ALL_ITEMS, 9999, [...picked], { dueOnly, missedOnly }).length
	);

	/** Across everything, not just the chosen pools — it is a reason to pick pools. */
	const missedTotal = $derived(
		buildSession(ALL_ITEMS, 9999, null, { missedOnly: true }).length
	);

	const card = $derived(deck[index] ?? null);
	const correctCount = $derived(results.filter(Boolean).length);

	function togglePool(key) {
		const next = new Set(picked);
		if (next.has(key)) next.delete(key);
		else next.add(key);
		picked = next;
	}

	function allPools() {
		picked = new Set(BLOCKS.map((b) => b.key));
	}

	function noPools() {
		picked = new Set();
	}

	function start() {
		const size = deckSize === 0 ? 9999 : deckSize;
		const eligible = buildSession(ALL_ITEMS, 9999, [...picked], { dueOnly, missedOnly });
		if (!eligible.length) return;

		// Because nothing is recorded, the pool order never changes on its own —
		// so without this, "another deck" would deal the same twenty cards for
		// ever. Cards already seen this sitting go to the back until the pool is
		// exhausted, then it starts again. Held in memory only: a reload is a
		// fresh start, which is the right behaviour for practice.
		let fresh = eligible.filter((i) => !practiced.has(i.id));
		if (!fresh.length) {
			practiced = new Set();
			fresh = eligible;
		}
		const chosen = fresh.slice(0, size);
		if (chosen.length < size) {
			const seen = new Set(chosen.map((i) => i.id));
			chosen.push(...eligible.filter((i) => !seen.has(i.id)).slice(0, size - chosen.length));
		}

		practiced = new Set([...practiced, ...chosen.map((i) => i.id)]);
		deck = chosen;
		index = 0;
		revealed = false;
		results = [];
		stage = 'running';
	}

	function reveal() {
		revealed = true;
	}

	function grade(gotIt) {
		if (!revealed) return;
		// Session tally only — nothing leaves this component.
		results = [...results, gotIt];
		if (index < deck.length - 1) {
			index += 1;
			revealed = false;
		} else {
			stage = 'done';
		}
	}

	function quit() {
		stage = 'setup';
	}

	function again() {
		start();
	}

	/**
	 * Space and arrows, because the whole point is not having to aim at anything.
	 * Only bound while a session is running, so it never fights the rest of the app.
	 */
	function onkey(event) {
		if (stage !== 'running') return;
		const k = event.key;
		if (k === 'Escape') {
			event.preventDefault();
			quit();
		} else if (!revealed && (k === ' ' || k === 'Enter' || k === 'ArrowDown' || k === 'ArrowUp')) {
			event.preventDefault();
			reveal();
		} else if (revealed && (k === 'ArrowRight' || k === 'Enter' || k === '2')) {
			event.preventDefault();
			grade(true);
		} else if (revealed && (k === 'ArrowLeft' || k === '1')) {
			event.preventDefault();
			grade(false);
		}
	}

	/**
	 * The card face scrolls internally when an answer is long enough to overflow.
	 * Reset it on every reveal and every new card, or the next face opens already
	 * scrolled to where the last one was left.
	 */
	let faceEl = $state(null);
	$effect(() => {
		index;
		revealed;
		if (faceEl) faceEl.scrollTop = 0;
	});

	/** Long text has to shrink or it will not fit — cards are useless scrolled. */
	function sizeClass(text) {
		const n = Array.isArray(text) ? text.join(' ').length : String(text ?? '').length;
		if (n <= 24) return 'xl';
		if (n <= 70) return 'lg';
		if (n <= 160) return 'md';
		return 'sm';
	}
</script>

<svelte:window onkeydown={onkey} />

{#if stage === 'setup'}
	<div class="stack">
		<section class="panel">
			<header class="panel-head">
				<h2>Flashcards</h2>
				<span class="eyebrow">practice only — nothing is recorded</span>
			</header>
			<div class="panel-body">
				<p class="lead muted">
					Pick what to draw from. Cards show the challenge alone — no options, no hints. Say the
					answer out loud, then check it. Run the same pool as many times as you like; none of it
					counts for or against you. Mastery is earned in the drill, where the answer is checked
					rather than claimed.
				</p>

				<!-- The cards that have already caught her out are the ones worth
				     practising, so this is an option in its own right rather than a
				     third checkbox below the fold. -->
				<button
					class="missed"
					class:on={missedOnly}
					type="button"
					aria-pressed={missedOnly}
					disabled={!missedTotal}
					onclick={() => (missedOnly = !missedOnly)}
				>
					<span class="missed-main">
						<span class="missed-name">Only what you have missed in the drill</span>
						<span class="missed-sub faint">
							{#if missedTotal}
								{missedTotal} question{missedTotal === 1 ? '' : 's'} the drill has caught you on
							{:else}
								Nothing missed yet — the drill has to catch you first
							{/if}
						</span>
					</span>
					<span class="missed-count readout">{missedTotal}</span>
				</button>

				<div class="pool-head">
					<span class="eyebrow">Pools</span>
					<div class="row">
						<button class="btn btn-ghost btn-sm" type="button" onclick={allPools}>All</button>
						<button class="btn btn-ghost btn-sm" type="button" onclick={noPools}>None</button>
					</div>
				</div>

				<ul class="pools">
					{#each pools as p (p.block.key)}
						<li>
							<button
								class="pool"
								class:on={picked.has(p.block.key)}
								type="button"
								aria-pressed={picked.has(p.block.key)}
								onclick={() => togglePool(p.block.key)}
							>
								<span class="pool-name">{p.block.name}</span>
								<span class="pool-nums readout">
									<span class="faint">{p.stats.mastered}/{p.stats.total}</span>
									{#if p.due}<span class="due">{p.due} due</span>{/if}
								</span>
							</button>
						</li>
					{/each}
				</ul>

				<hr class="rule" />

				<div class="opts">
					<label class="check">
						<input type="checkbox" bind:checked={dueOnly} />
						<span>Only what is new or due</span>
					</label>

					<div class="sizes">
						<span class="eyebrow">Cards</span>
						<div class="row">
							{#each SIZES as s (s)}
								<button
									class="btn btn-sm"
									class:btn-primary={deckSize === s}
									class:btn-ghost={deckSize !== s}
									type="button"
									onclick={() => (deckSize = s)}
								>
									{s === 0 ? 'All' : s}
								</button>
							{/each}
						</div>
					</div>
				</div>

				<div class="go">
					<button class="btn btn-primary btn-big" type="button" disabled={!available} onclick={start}>
						{available ? `Start — ${Math.min(available, deckSize === 0 ? available : deckSize)} cards` : 'Nothing selected'}
					</button>
					{#if picked.size && !available}
						<p class="faint fine">
							{#if missedOnly}
								Nothing missed in those pools. Widen the pools, or turn off the missed filter.
							{:else}
								Nothing is new or due in those pools. Turn off “only what is new or due” to review
								anyway.
							{/if}
						</p>
					{/if}
				</div>
			</div>
		</section>
	</div>
{:else if stage === 'running' && card}
	<!-- Full-bleed on purpose: the app's own chrome is a distraction here. -->
	<div class="cards" role="group" aria-label="Flashcards">
		<div class="card-top">
			<span class="counter readout">{index + 1}<span class="faint">/{deck.length}</span></span>
			<div class="pips" aria-hidden="true">
				{#each deck as _, i (i)}
					<span class="pip" class:done={i < index} class:now={i === index}></span>
				{/each}
			</div>
			<button class="quit" type="button" onclick={quit} aria-label="Stop flashcards">Stop</button>
		</div>

		{#if !revealed}
			<button class="face challenge" type="button" bind:this={faceEl} onclick={reveal}>
				{#if card.image}
					<span
						class="art-plate"
						class:photo={card.imageKind === 'photo'}
						class:patch={card.imageKind === 'patch'}
					>
						<img class="card-art" src={card.image} alt={card.imageAlt ?? ''} />
					</span>
				{/if}
				<p class="text {sizeClass(card.prompt)}">{card.prompt}</p>
				<span class="hint faint">tap or press space to reveal</span>
			</button>
		{:else}
			<div class="face answer" bind:this={faceEl}>
				<p class="ask faint">{card.prompt}</p>
				{#if Array.isArray(card.answer)}
					<ol class="text list {sizeClass(card.answer)}">
						{#each card.answer as line, i (i)}
							<li>{line}</li>
						{/each}
					</ol>
				{:else}
					<p class="text {sizeClass(card.answer)}" aria-live="polite">{card.answer}</p>
				{/if}
			</div>
			<div class="grade">
				<button class="btn btn-miss btn-big" type="button" onclick={() => grade(false)}>
					Missed
				</button>
				<button class="btn btn-got btn-big" type="button" onclick={() => grade(true)}>
					Got it
				</button>
			</div>
		{/if}
	</div>
{:else if stage === 'done'}
	<div class="stack">
		<section class="panel">
			<header class="panel-head">
				<h2>Deck finished</h2>
				<span class="eyebrow">{deck.length} cards</span>
			</header>
			<div class="panel-body">
				<div class="score readout">
					{correctCount}<span class="of">/{deck.length}</span>
				</div>
				<p class="lead muted">
					Practice only — nothing was recorded, so that score is yours alone. Another deck moves on
					to cards this sitting has not shown yet. When one keeps catching you out, take it to the
					drill and make it count.
				</p>
				<div class="row wrap">
					<button class="btn btn-primary" type="button" onclick={again}>Another deck</button>
					<button class="btn btn-ghost" type="button" onclick={quit}>Change pools</button>
				</div>
			</div>
		</section>
	</div>
{/if}

<style>
	.btn-sm {
		padding: 0.25rem 0.6rem;
		font-size: 12px;
	}
	.missed {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		text-align: left;
		margin-top: 1rem;
		background: var(--panel-3);
		border: 1px solid var(--rule-bright);
		border-radius: var(--radius);
		padding: 0.7rem 0.9rem;
		cursor: pointer;
		color: inherit;
		font: inherit;
		transition: border-color 120ms ease, background 120ms ease;
	}
	.missed:hover:not(:disabled) {
		border-color: var(--short);
	}
	.missed.on {
		border-color: var(--short);
		background: rgba(242, 84, 91, 0.1);
	}
	.missed:disabled {
		opacity: 0.55;
		cursor: default;
	}
	.missed-main {
		display: grid;
		gap: 0.15rem;
		min-width: 0;
	}
	.missed-name {
		font-size: 14px;
	}
	.missed.on .missed-name::before {
		content: '✓ ';
		color: var(--short);
	}
	.missed-sub {
		font-size: 12px;
	}
	.missed-count {
		flex: 0 0 auto;
		font-size: 20px;
		color: var(--short);
	}
	.missed:disabled .missed-count {
		color: var(--faint);
	}
	.pool-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin: 1rem 0 0.5rem;
	}
	.pools {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
		gap: 0.5rem;
	}
	.pool {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		text-align: left;
		background: var(--panel-3);
		border: 1px solid var(--rule);
		border-radius: var(--radius);
		padding: 0.6rem 0.75rem;
		cursor: pointer;
		font-size: 14px;
		transition: border-color 120ms ease, background 120ms ease;
	}
	.pool:hover {
		border-color: var(--phosphor);
	}
	.pool.on {
		border-color: var(--phosphor);
		background: #1c2b37;
	}
	.pool.on .pool-name::before {
		content: '✓ ';
		color: var(--phosphor);
	}
	.pool-name {
		min-width: 0;
	}
	.pool-nums {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex: 0 0 auto;
		font-size: 12px;
	}
	.due {
		color: var(--phosphor);
	}
	.opts {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
		margin-bottom: 1rem;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		cursor: pointer;
		font-size: 14px;
	}
	.sizes {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}
	.go {
		display: grid;
		gap: 0.5rem;
	}
	.score {
		font-size: clamp(2.5rem, 9vw, 4rem);
		line-height: 1;
		color: var(--phosphor);
		margin-bottom: 0.5rem;
	}
	.score .of {
		font-size: 0.45em;
		color: var(--faint);
	}

	/* ---- the session itself ---- */

	.cards {
		position: fixed;
		inset: 0;
		z-index: 60;
		background: var(--ink);
		display: grid;
		/* minmax(0, 1fr), not the implicit auto track. An auto track sizes to its
		   widest content, so a long prompt stretched the card past the screen and
		   pushed everything off to the right instead of wrapping. */
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto 1fr auto;
		padding: 0.75rem clamp(0.75rem, 4vw, 2.5rem) max(0.75rem, env(safe-area-inset-bottom));
		gap: 0.5rem;
	}
	.card-top {
		display: flex;
		align-items: center;
		gap: 0.9rem;
	}
	.counter {
		font-size: 13px;
		color: var(--muted);
		flex: 0 0 auto;
	}
	.pips {
		display: flex;
		gap: 3px;
		flex: 1 1 auto;
		min-width: 0;
		overflow: hidden;
	}
	.pip {
		height: 3px;
		flex: 1 1 0;
		min-width: 2px;
		background: var(--rule);
		border-radius: 2px;
	}
	.pip.done {
		background: var(--met);
	}
	.pip.now {
		background: var(--phosphor);
	}
	.quit {
		flex: 0 0 auto;
		background: none;
		border: 1px solid var(--rule);
		border-radius: var(--radius);
		color: var(--muted);
		font: inherit;
		font-size: 12px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		padding: 0.3rem 0.7rem;
		cursor: pointer;
	}
	.quit:hover {
		border-color: var(--phosphor);
		color: var(--phosphor);
	}

	.face {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1.25rem;
		min-height: 0;
		width: 100%;
		padding: 1rem 0;
		text-align: center;
		overflow-y: auto;
	}
	button.face {
		background: none;
		border: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	.text {
		margin: 0;
		font-weight: 600;
		line-height: 1.15;
		text-wrap: balance;
		color: var(--text);
		max-width: 100%;
	}
	.text.xl {
		font-size: clamp(2.4rem, 11vw, 5rem);
	}
	.text.lg {
		font-size: clamp(1.8rem, 7vw, 3.2rem);
	}
	.text.md {
		font-size: clamp(1.3rem, 4.5vw, 2.2rem);
		line-height: 1.25;
	}
	.text.sm {
		font-size: clamp(1.05rem, 3.4vw, 1.6rem);
		line-height: 1.35;
	}
	.answer .text {
		color: var(--phosphor);
	}
	.text.list {
		text-align: left;
		padding-left: 1.4em;
		display: grid;
		gap: 0.35em;
		max-width: 40ch;
	}
	.ask {
		margin: 0;
		font-size: clamp(0.9rem, 2.6vw, 1.1rem);
		max-width: 46ch;
	}
	/* The dress insignia are drawn for a uniform. Silver officer devices — a
	   Colonel's eagle worst of all — disappear against a near-black page, so they
	   get the same mid-dark plate the drill uses. */
	.art-plate {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 1rem 1.4rem;
		border-radius: var(--radius);
		background: radial-gradient(circle at 50% 45%, #6b7784 0%, #3d4650 100%);
		border: 1px solid var(--rule-bright);
	}
	/* OCP patches are photographed on their own camouflage, so a plate behind
	   them would only be a second background. */
	.art-plate.photo {
		padding: 0;
		background: none;
		border: none;
	}
	/* Unit patches and equipment photographs want the light plate, the same as in
	   the drill. Without this they fell through to the slate one, so the same
	   picture had two different backgrounds depending on where you met it. */
	.art-plate.patch {
		padding: 0.5rem;
		background: radial-gradient(circle at 50% 45%, #eef1f4 0%, #ccd4db 100%);
		/* Constrained by the container, not by vw: sizing the image in viewport
		   units and then adding this padding pushed the plate wider than the
		   screen and put a scrollbar under the card. */
		max-width: 100%;
	}
	.card-art {
		max-height: min(34vh, 300px);
		max-width: min(80vw, 320px);
		width: auto;
		border-radius: 3px;
		display: block;
	}
	.art-plate.photo .card-art {
		max-height: min(38vh, 330px);
	}
	/* Same as the drill: the dress insignia are ~100px SVGs, so they need a height
	   to grow into rather than a cap they never reach. */
	.art-plate:not(.photo):not(.patch) .card-art {
		height: min(30vh, 250px);
		width: auto;
		max-height: none;
	}
	/* A card has the whole screen to itself, so a photograph should use it —
	   these are the pictures you are being asked to identify. */
	.art-plate.patch .card-art {
		max-height: min(44vh, 380px);
		max-width: 100%;
	}
	.hint {
		font-size: 12px;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}
	.grade {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.75rem;
	}
	.btn-big {
		padding: 1rem 1.25rem;
		font-size: 16px;
	}
	.btn-miss {
		border-color: var(--short);
		color: var(--short);
	}
	.btn-miss:hover {
		background: rgba(242, 84, 91, 0.12);
	}
	.btn-got {
		border-color: var(--met);
		color: var(--met);
	}
	.btn-got:hover {
		background: rgba(57, 217, 138, 0.12);
	}

	@media (pointer: coarse) {
		.btn-big {
			padding: 1.15rem 1.25rem;
		}
	}
</style>
