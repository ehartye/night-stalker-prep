<script>
	/** The reference half — what the sources said, carried into the app. */
	import { MANUAL } from '../data/manual.js';
	import { GATES, CREED } from '../data/pipeline.js';

	let open = $state(new Set(['1', '2']));

	function toggle(id) {
		const next = new Set(open);
		next.has(id) ? next.delete(id) : next.add(id);
		open = next;
	}
</script>

<div class="stack">
	<section class="panel creed-panel">
		<div class="panel-body">
			<span class="eyebrow">Night Stalker Creed</span>
			<blockquote>{CREED}</blockquote>
		</div>
	</section>

	<section class="panel">
		<header class="panel-head">
			<h2>The gates</h2>
			<span class="eyebrow">Chapter 0 · route</span>
		</header>
		<div class="panel-body gates">
			{#each GATES as gate (gate.key)}
				<article class="gate">
					<div class="gate-head">
						<span class="phase readout">{gate.phase}</span>
						<div>
							<h3>{gate.name}</h3>
							<p class="where readout faint">{gate.post} · {gate.duration}{gate.unit ? ` · ${gate.unit}` : ''}</p>
						</div>
					</div>
					<p class="decides"><span class="eyebrow">DECIDED BY</span> {gate.decides}</p>
					<ul>
						{#each gate.detail as line}<li>{line}</li>{/each}
					</ul>
					{#if gate.familyNote}
						<p class="family"><span class="eyebrow">FOR FAMILY</span> {gate.familyNote}</p>
					{/if}
				</article>
			{/each}
		</div>
	</section>

	{#each MANUAL as chapter (chapter.id)}
		<section class="panel">
			<button class="panel-head chapter-toggle" type="button" onclick={() => toggle(chapter.id)} aria-expanded={open.has(chapter.id)}>
				<h2><span class="ch readout">{chapter.id}</span> {chapter.title}</h2>
				<span class="eyebrow">{open.has(chapter.id) ? '−' : '+'} {chapter.sections.length} sections</span>
			</button>
			{#if open.has(chapter.id)}
				<div class="panel-body sections">
					{#each chapter.sections as section (section.id)}
						<article class="section">
							<h4><span class="num readout">{section.id}</span> {section.title}</h4>
							{#each section.body as para}
								<p>{para}</p>
							{/each}
							<p class="src eyebrow">SOURCE · {section.source}</p>
						</article>
					{/each}
				</div>
			{/if}
		</section>
	{/each}
</div>

<style>
	h2 {
		font-size: 16px;
	}
	.creed-panel {
		border-color: var(--phosphor-dim);
	}
	blockquote {
		margin: 0.5rem 0 0;
		font-family: var(--display);
		font-size: clamp(1rem, 2.2vw, 1.35rem);
		font-weight: 500;
		letter-spacing: 0.01em;
		line-height: 1.35;
		text-transform: none;
		color: var(--phosphor-soft);
		max-width: 62ch;
	}
	.chapter-toggle {
		width: 100%;
		background: rgba(255, 176, 32, 0.03);
		border: 0;
		border-bottom: 1px solid var(--rule);
		cursor: pointer;
		text-align: left;
	}
	.chapter-toggle:hover {
		background: rgba(255, 176, 32, 0.07);
	}
	.ch,
	.num {
		color: var(--phosphor-dim);
		margin-right: 0.4rem;
	}
	.gates {
		display: grid;
		gap: 1.4rem;
	}
	.gate-head {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.8rem;
		align-items: start;
	}
	.phase {
		font-size: 22px;
		font-weight: 600;
		color: var(--phosphor-dim);
		line-height: 1;
	}
	h3 {
		font-size: 18px;
	}
	.where {
		margin: 0.15rem 0 0;
		font-size: 11px;
		letter-spacing: 0.06em;
	}
	.decides {
		margin: 0.6rem 0 0.4rem;
		font-size: 14px;
		max-width: 74ch;
	}
	.gate ul {
		margin: 0.2rem 0 0;
		padding-left: 1.1rem;
		color: var(--muted);
		font-size: 13px;
		max-width: 78ch;
	}
	.gate li {
		margin-bottom: 0.2rem;
	}
	.family {
		margin: 0.6rem 0 0;
		font-size: 12.5px;
		color: var(--text);
		background: rgba(57, 217, 138, 0.06);
		border-left: 2px solid var(--met);
		padding: 0.5rem 0.7rem;
		max-width: 78ch;
	}
	.sections {
		display: grid;
		gap: 1.3rem;
	}
	h4 {
		font-size: 15px;
		margin-bottom: 0.35rem;
	}
	.section p {
		margin: 0 0 0.5rem;
		font-size: 13.5px;
		max-width: 78ch;
	}
	.src {
		margin: 0;
	}
</style>
