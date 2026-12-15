import { useState } from 'react'
import { Play } from 'lucide-react'
import { signal } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { BENCHMARKS, measureOperationsPerSecond } from './benchmarks'

const MILLION = 1e6
const THOUSAND = 1e3
const formatRate = (value: number) => (value >= MILLION ? `${(value / MILLION).toFixed(1)} M` : value >= THOUSAND ? `${(value / THOUSAND).toFixed(0)} k` : value.toFixed(0))
const results = signal<Readonly<Record<string, number>>>({})

export function Benchmarks() {
	const measured = useReactive(results)
	const [running, setRunning] = useState(false)
	const run = async () => {
		setRunning(true)
		for (const benchmark of BENCHMARKS) {
			await new Promise((resolve) => setTimeout(resolve, 0))
			results.set({ ...results(), [benchmark.id]: measureOperationsPerSecond(benchmark) })
		}
		setRunning(false)
	}
	const fastest = Math.max(1, ...Object.values(measured))
	return (
		<div className="page">
			<div className="row"><p className="muted grow small">Cada operação roda por ~100 ms; o número é quantas vezes por segundo ela cabe. Medido neste navegador, agora.</p><button className="btn" data-kind="primary" disabled={running} onClick={run}><Play size={14} aria-hidden /> {running ? 'Medindo…' : 'Executar'}</button></div>
			<div className="card">
				{BENCHMARKS.map((benchmark) => {
					const value = measured[benchmark.id]
					return (
						<div key={benchmark.id} className="row" style={{ gap: 8 }}>
							<span className="mono small" style={{ width: 130 }}>{benchmark.library}</span>
							<span className="small grow">{benchmark.label}</span>
							<div style={{ width: 120, height: 8, background: 'var(--outline)', borderRadius: 999 }}><div style={{ width: value === undefined ? 0 : `${Math.max(2, (Math.log10(value) / Math.log10(fastest)) * 100)}%`, height: '100%', background: 'var(--accent)', borderRadius: 999 }} /></div>
							<span className="mono small" style={{ width: 70, textAlign: 'right' }}>{value === undefined ? '—' : `${formatRate(value)}/s`}</span>
						</div>
					)
				})}
			</div>
		</div>
	)
}
