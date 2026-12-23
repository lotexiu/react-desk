import { useMemo, useRef } from 'react'
import { Flag, Pause, Play, RotateCcw } from 'lucide-react'
import { StopWatch, signal } from '@lotexiu/typescript'
import { useReactive, useTracked } from '@lotexiu/react'
import { useVisibleTicker } from '../../ui/use-ticker'

const REFRESH_MILLISECONDS = 33
const SECONDS_PER_MINUTE = 60
const MILLISECONDS = 1000

function formatDuration(milliseconds: number): string {
	if (!Number.isFinite(milliseconds)) return '—'
	const minutes = Math.floor(milliseconds / MILLISECONDS / SECONDS_PER_MINUTE)
	const seconds = (milliseconds / MILLISECONDS) % SECONDS_PER_MINUTE
	return `${String(minutes).padStart(2, '0')}:${seconds.toFixed(2).padStart(5, '0')}`
}

export function StopwatchPanel() {
	const stopwatch = useMemo(() => new StopWatch(), [])
	const state = useMemo(() => signal<'idle' | 'running' | 'paused'>('idle'), [])
	const cardReference = useRef<HTMLDivElement>(null)
	const refresh = useVisibleTicker(REFRESH_MILLISECONDS, cardReference)
	const status = useReactive(state)
	const laps = useReactive(stopwatch.laps)
	const average = useReactive(stopwatch.average)
	const current = useTracked(() => {
		refresh.count()
		return status === 'idle' ? 0 : stopwatch.current()
	}, [status])
	const total = laps.reduce((sum, lap) => sum + lap, 0) + current
	const best = laps.length === 0 ? undefined : Math.min(...laps)
	return (
		<div ref={cardReference} className="card">
			<h3>Cronômetro</h3>
			<strong className="mono" style={{ fontSize: 34 }}>{formatDuration(total)}</strong>
			<span className="small muted">volta atual {formatDuration(current)}</span>
			<div className="row">
				{status === 'idle' && <button className="btn" data-kind="primary" onClick={() => { stopwatch.start(); state.set('running') }}><Play size={14} /> Iniciar</button>}
				{status === 'running' && <button className="btn" onClick={() => { stopwatch.pause(); state.set('paused') }}><Pause size={14} /> Pausar</button>}
				{status === 'paused' && <button className="btn" data-kind="primary" onClick={() => { stopwatch.resume(); state.set('running') }}><Play size={14} /> Continuar</button>}
				<button className="btn" disabled={status !== 'running'} onClick={() => stopwatch.lap()}><Flag size={14} /> Volta</button>
				<button className="btn" disabled={status === 'idle'} onClick={() => { stopwatch.start(); stopwatch.pause(); state.set('idle') }}><RotateCcw size={14} /> Zerar</button>
			</div>
			<div className="row small">
				<span className="badge">média {Number.isNaN(average) ? '—' : formatDuration(average)}</span>
				<span className="badge" data-tone="success">melhor {best === undefined ? '—' : formatDuration(best)}</span>
			</div>
			<ol className="small" style={{ margin: 0, paddingLeft: 20, maxHeight: 110, overflow: 'auto' }}>
				{[...laps].reverse().map((lap, index) => <li key={laps.length - index} className="mono">{formatDuration(lap)}</li>)}
			</ol>
		</div>
	)
}
