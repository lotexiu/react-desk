import { useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import { Switch, signal } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { reportRender } from '@lotexiu/atlas/core/threads'
import { SwitchView } from '../../ui/controls'
import { BENCHMARKS, measureOperationsPerSecond } from '@lotexiu/atlas/apps/monitor/benchmarks'
import type { TBenchmarkMessage } from '@lotexiu/atlas/apps/monitor/benchmarks.worker'
import { createBenchmarksWorker } from '@lotexiu/atlas/apps/monitor/create-benchmarks-worker'

const MILLION = 1e6
const THOUSAND = 1e3
const formatRate = (value: number) => (value >= MILLION ? `${(value / MILLION).toFixed(1)} M` : value >= THOUSAND ? `${(value / THOUSAND).toFixed(0)} k` : value.toFixed(0))
const results = signal<Readonly<Record<string, number>>>({})

export function Benchmarks() {
	const measured = useReactive(results)
	const [running, setRunning] = useState(false)
	const workerSwitch = useMemo(() => new Switch({ value: true }), [])
	const useWorker = useReactive(workerSwitch.value)
	const runInMainThread = async () => {
		for (const benchmark of BENCHMARKS) {
			await new Promise((resolve) => setTimeout(resolve, 0))
			results.set({ ...results(), [benchmark.id]: measureOperationsPerSecond(benchmark) })
		}
		setRunning(false)
	}
	const runInWorker = () => {
		const worker = createBenchmarksWorker()
		reportRender.start('benchmarks', 'benchmarks.worker.ts', 'worker')
		worker.onmessage = (event: MessageEvent<TBenchmarkMessage>) => {
			if (event.data.kind === 'result') results.set({ ...results(), [event.data.id]: event.data.rate })
			else {
				worker.terminate()
				reportRender.stop('benchmarks')
				setRunning(false)
			}
		}
		worker.postMessage('run')
	}
	const run = () => {
		setRunning(true)
		if (useWorker && typeof Worker !== 'undefined') runInWorker()
		else void runInMainThread()
	}
	const fastest = Math.max(1, ...Object.values(measured))
	return (
		<div className="page">
			<div className="row"><p className="muted grow small">Cada operação roda por ~100 ms; o número é quantas vezes por segundo ela cabe. Medido neste navegador, agora. Num Worker a interface continua fluida durante a medição; na thread principal o fps cai a cada operação (e os números ficam menores, pois competem com a interface).</p><div className="row small"><SwitchView control={workerSwitch} label="Executar num Worker" /> Worker</div><button className="btn" data-kind="primary" disabled={running} onClick={run}><Play size={14} aria-hidden /> {running ? 'Medindo…' : 'Executar'}</button></div>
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
