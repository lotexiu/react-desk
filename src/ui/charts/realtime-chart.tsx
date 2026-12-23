import { useEffect, useMemo, useRef, useState } from 'react'
import { Series, ValueNoise } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { whileElementVisible } from '@lotexiu/atlas/ui/while-visible'
import { LineChart } from '../line-chart'

const SAMPLE_INTERVAL = 120
const SAMPLES_KEPT = 90

export function RealtimeChart({ running }: { running: boolean }) {
	const series = useMemo(() => new Series(SAMPLES_KEPT), [])
	const noise = useMemo(() => new ValueNoise(11), [])
	const rootReference = useRef<HTMLDivElement>(null)
	const [step, setStep] = useState(0)
	useEffect(() => {
		if (!running || rootReference.current === null) return
		return whileElementVisible(rootReference.current, () => {
			const handle = window.setInterval(() => setStep((current) => current + 1), SAMPLE_INTERVAL)
			return () => window.clearInterval(handle)
		})
	}, [running])
	useEffect(() => {
		series.push(40 + noise.fractal(step * 0.08, 0.5, { octaves: 3 }) * 50)
	}, [step, series, noise])
	const values = useReactive(series.values)
	const summary = useReactive(series.summary)
	return (
		<div ref={rootReference} className="grid">
			<LineChart values={values} height={260} minimum={0} maximum={100} unit="%" threshold={85} />
			<div className="row small">
				<span className="badge">mín {summary.minimum.toFixed(1)}</span>
				<span className="badge">média {summary.mean.toFixed(1)}</span>
				<span className="badge">máx {summary.maximum.toFixed(1)}</span>
				<span className="badge" data-tone="success">p95 {summary.p95.toFixed(1)}</span>
			</div>
		</div>
	)
}
