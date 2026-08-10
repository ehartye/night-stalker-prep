<script>
	/** A trend line for one standard. Down is better when lowerIsBetter. */
	let { points = [], lowerIsBetter = false, target = null } = $props();

	const W = 120;
	const H = 28;

	const path = $derived.by(() => {
		if (points.length < 2) return null;
		const values = points.map((p) => p.value);
		const all = target === null ? values : [...values, target];
		const min = Math.min(...all);
		const max = Math.max(...all);
		const span = max - min || 1;
		const y = (v) => H - 3 - ((v - min) / span) * (H - 6);
		const x = (i) => (i / (points.length - 1)) * W;
		return {
			line: values.map((v, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' '),
			targetY: target === null ? null : y(target),
			lastX: x(points.length - 1),
			lastY: y(values[values.length - 1])
		};
	});

	const improving = $derived.by(() => {
		if (points.length < 2) return null;
		const first = points[0].value;
		const last = points[points.length - 1].value;
		if (first === last) return null;
		return lowerIsBetter ? last < first : last > first;
	});
</script>

{#if path}
	<svg viewBox="0 0 {W} {H}" class="spark" aria-hidden="true">
		{#if path.targetY !== null}
			<line x1="0" y1={path.targetY} x2={W} y2={path.targetY} stroke="var(--phosphor-dim)" stroke-width="1" stroke-dasharray="3 3" />
		{/if}
		<path d={path.line} fill="none" stroke={improving === false ? 'var(--short)' : 'var(--phosphor)'} stroke-width="1.5" />
		<circle cx={path.lastX} cy={path.lastY} r="2.2" fill={improving === false ? 'var(--short)' : 'var(--phosphor)'} />
	</svg>
{:else}
	<span class="faint readout" style="font-size:11px">—</span>
{/if}

<style>
	.spark {
		width: 120px;
		height: 28px;
		display: block;
		overflow: visible;
	}
</style>
