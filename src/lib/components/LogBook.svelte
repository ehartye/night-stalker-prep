<script>
	/** Record a session against a standard. */
	import { STANDARDS, STANDARD_BY_KEY, statusFor } from '../data/standards.js';
	import { app, addEntry, removeEntry } from '../store.svelte.js';
	import { parseTime, formatTime, milDate } from '../format.js';

	let { preselect = null } = $props();

	const loggable = STANDARDS.filter((s) => !s.staticCheck && s.key !== 'aft_total');

	let key = $state(loggable[0].key);
	let raw = $state('');
	let date = $state(new Date().toISOString().slice(0, 10));
	let note = $state('');
	let error = $state('');

	$effect(() => {
		if (preselect) key = preselect;
	});

	const standard = $derived(STANDARD_BY_KEY.get(key));

	const parsed = $derived.by(() => {
		if (!standard) return null;
		if (standard.kind === 'boolean') return raw === 'yes' ? 1 : raw === 'no' ? 0 : null;
		if (standard.kind === 'time') return parseTime(raw);
		const n = Number(raw);
		return raw !== '' && Number.isFinite(n) ? n : null;
	});

	const preview = $derived(parsed === null ? null : statusFor(standard, parsed));

	function submit(event) {
		event.preventDefault();
		if (parsed === null) {
			error =
				standard.kind === 'time'
					? 'Enter a time as mm:ss (or h:mm:ss for a long ruck).'
					: 'Enter a number.';
			return;
		}
		error = '';
		addEntry({ key, value: parsed, date, note });
		raw = '';
		note = '';
	}

	function show(entry) {
		const s = STANDARD_BY_KEY.get(entry.key);
		if (!s) return entry.value;
		if (s.kind === 'boolean') return entry.value ? 'YES' : 'NO';
		if (s.kind === 'time') return formatTime(entry.value);
		return String(entry.value);
	}
</script>

<div class="stack">
	<section class="panel">
		<header class="panel-head">
			<h2>Record a result</h2>
			<span class="eyebrow">Stored on this device only</span>
		</header>
		<div class="panel-body">
			<form onsubmit={submit}>
				<div class="grid">
					<label>
						<span class="field-label">Standard</span>
						<select bind:value={key}>
							{#each loggable as s (s.key)}
								<option value={s.key}>{s.name}</option>
							{/each}
						</select>
					</label>

					<label>
						<span class="field-label">
							Result {standard.kind === 'time' ? '(mm:ss)' : standard.kind === 'boolean' ? '' : `(${standard.unit})`}
						</span>
						{#if standard.kind === 'boolean'}
							<select bind:value={raw}>
								<option value="">—</option>
								<option value="yes">Yes</option>
								<option value="no">Not yet</option>
							</select>
						{:else}
							<input
								type="text"
								inputmode="numeric"
								bind:value={raw}
								placeholder={standard.kind === 'time'
									? formatTime(standard.target)
									: String(standard.target)}
							/>
						{/if}
					</label>

					<label>
						<span class="field-label">Date</span>
						<input type="date" bind:value={date} />
					</label>

					<label class="wide">
						<span class="field-label">Note (optional)</span>
						<input type="text" bind:value={note} placeholder="35 lb, track, cool morning" />
					</label>
				</div>

				<div class="row footer">
					<button class="btn btn-primary" type="submit">Record</button>
					{#if preview}
						<span class="chip is-{preview}">
							{preview === 'met' ? 'AT OR PAST STANDARD' : preview === 'close' ? 'WITHIN 10%' : 'SHORT'}
						</span>
					{/if}
					<span class="target readout faint">
						Standard: {standard.kind === 'time' ? formatTime(standard.target) : standard.target}
						{standard.kind === 'time' ? '' : standard.unit}
					</span>
				</div>
				{#if error}<p class="err is-short">{error}</p>{/if}
			</form>
		</div>
	</section>

	<section class="panel">
		<header class="panel-head">
			<h2>Logbook</h2>
			<span class="eyebrow">{app.log.length} entries</span>
		</header>
		{#if app.log.length}
			<div class="table-scroll">
				<table class="form-table stacked">
					<thead>
						<tr>
							<th>Standard</th>
							<th>Date</th>
							<th class="num">Result</th>
							<th>Note</th>
							<th></th>
						</tr>
					</thead>
					<tbody>
						{#each app.log as entry (entry.id)}
							{@const s = STANDARD_BY_KEY.get(entry.key)}
							<tr>
								<td data-label="">{s?.name ?? entry.key}</td>
								<td class="readout" data-label="Date">{milDate(entry.date)}</td>
								<td class="num readout is-{statusFor(s, entry.value)}" data-label="Result">{show(entry)}</td>
								<td class="note faint" data-label={entry.note ? 'Note' : ''}>{entry.note}</td>
								<td class="num" data-label="">
									<button class="btn btn-ghost tiny" type="button" onclick={() => removeEntry(entry.id)}>Delete</button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<div class="panel-body empty">
				<p>Nothing recorded yet. Log a run, a ruck, or a hang and it starts tracking against the standard.</p>
			</div>
		{/if}
	</section>
</div>

<style>
	h2 {
		font-size: 16px;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
		gap: 0.85rem;
	}
	.wide {
		grid-column: 1 / -1;
	}
	.footer {
		margin-top: 1rem;
		flex-wrap: wrap;
	}
	.target {
		font-size: 11px;
		letter-spacing: 0.1em;
	}
	.err {
		margin: 0.6rem 0 0;
		font-size: 13px;
	}
	.table-scroll {
		overflow-x: auto;
	}
	.note {
		font-family: var(--body);
		font-size: 12.5px;
		max-width: 30ch;
	}
	.empty p {
		margin: 0;
		color: var(--muted);
		max-width: 60ch;
	}
	.tiny {
		font-size: 11px;
		padding: 0.2rem 0.55rem;
	}
</style>
