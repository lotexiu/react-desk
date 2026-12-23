import { useMemo } from 'react'
import { Select } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { desk } from '@lotexiu/atlas/core/desk'
import { METRICS_REFRESH_CHOICES } from '@lotexiu/atlas/core/declarations'
import { frameTime, framesPerSecond, heapMegabytes, longFrames, memorySupported, metricsRefresh, totalFrames } from '@lotexiu/atlas/core/metrics'
import { SelectView } from '../../ui/choice-controls'
import { LineChart } from '../../ui/line-chart'

const FRAME_BUDGET = 16.7

export function Overview() {
	const times = useReactive(frameTime.values)
	const rates = useReactive(framesPerSecond.values)
	const heap = useReactive(heapMegabytes.values)
	const summary = useReactive(frameTime.summary)
	const rate = useReactive(framesPerSecond.latest)
	const long = useReactive(longFrames)
	const total = useReactive(totalFrames)
	const supported = useReactive(memorySupported)
	const refreshControl = useMemo(() => new Select<unknown, string>({ items: METRICS_REFRESH_CHOICES.map((choice) => ({ value: choice.value, label: choice.label })), value: metricsRefresh }), [])
	const windowCount = useReactive(desk.windows).length
	return (
		<div className="page">
			<div className="row" style={{ justifyContent: 'flex-end' }}>
				<span className="small muted">Gráficos atualizam a cada</span>
				<div style={{ width: 220 }}><SelectView control={refreshControl} label="Taxa de atualização dos gráficos" /></div>
			</div>
			<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}>
				<div className="card stat"><span className="muted small">Quadros/s</span><strong>{rate === undefined ? '—' : Math.round(rate)}</strong></div>
				<div className="card stat"><span className="muted small">Tempo do quadro (p95)</span><strong>{Number.isNaN(summary.p95) ? '—' : `${summary.p95.toFixed(1)} ms`}</strong></div>
				<div className="card stat"><span className="muted small">Quadros longos</span><strong>{long} <span className="muted small">/ {total}</span></strong></div>
				<div className="card stat"><span className="muted small">Janelas</span><strong>{windowCount}</strong></div>
			</div>
			<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
			<div className="card"><h3>Tempo de cada quadro (ms) — meta {FRAME_BUDGET} ms</h3><LineChart values={times} minimum={0} maximum={50} unit=" ms" threshold={FRAME_BUDGET} smooth={false} color="var(--warning)" /></div>
			<div className="card"><h3>Quadros por segundo</h3><LineChart values={rates} minimum={0} maximum={70} color="var(--success)" /></div>
			<div className="card"><h3>Memória do JavaScript (MB)</h3>{supported ? <LineChart values={heap} unit=" MB" /> : <p className="muted small">Este navegador não expõe <span className="mono">performance.memory</span> (só o Chromium expõe).</p>}</div>
			</div>
		</div>
	)
}
