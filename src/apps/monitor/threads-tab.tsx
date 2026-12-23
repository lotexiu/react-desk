import { useReactive } from '@lotexiu/react'
import { frameTime, framesPerSecond, longTaskMilliseconds, longTasks } from '@lotexiu/atlas/core/metrics'
import { threadCostOf, threads } from '@lotexiu/atlas/core/threads'
import type { TThreadInfo } from '@lotexiu/atlas/core/threads'
import { LineChart } from '../../ui/line-chart'

const COST_BUDGET = 4
const WORKER_KIND = 'worker'

const formatMilliseconds = (value: number) => (Number.isNaN(value) ? '—' : `${value.toFixed(2)} ms`)

function MainThreadCard() {
	const rate = useReactive(framesPerSecond.latest)
	const frameSummary = useReactive(frameTime.summary)
	const longCount = useReactive(longTasks)
	const longSummary = useReactive(longTaskMilliseconds.summary)
	const rateValues = useReactive(framesPerSecond.values)
	return (
		<div className="card">
			<div className="row"><h3 className="grow">Thread principal</h3><span className="badge">interface, React, DOM, eventos</span></div>
			<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}>
				<div className="stat"><span className="muted small">Quadros/s</span><strong>{rate === undefined ? '—' : Math.round(rate)}</strong></div>
				<div className="stat"><span className="muted small">Quadro (p95)</span><strong>{formatMilliseconds(frameSummary.p95)}</strong></div>
				<div className="stat"><span className="muted small">Tarefas longas</span><strong>{longCount}</strong><span className="muted small">pior {formatMilliseconds(longSummary.maximum)}</span></div>
			</div>
			<LineChart values={rateValues} minimum={0} maximum={150} color="var(--success)" height={80} />
		</div>
	)
}

function ThreadCard({ info }: { info: TThreadInfo }) {
	const costs = useReactive(threadCostOf(info.id).values)
	const summary = useReactive(threadCostOf(info.id).summary)
	return (
		<div className="card">
			<div className="row"><h3 className="grow">{info.label}</h3><span className="badge" data-tone={info.kind === WORKER_KIND ? 'success' : 'warning'}>{info.kind === WORKER_KIND ? 'Worker (thread própria)' : 'thread principal'}</span></div>
			<p className="muted small">{info.role}. Programa: <span className="mono">{info.program}</span></p>
			<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))' }}>
				<div className="stat"><span className="muted small">Quadros/s</span><strong>{info.framesPerSecond === 0 ? '—' : Math.round(info.framesPerSecond)}</strong></div>
				<div className="stat"><span className="muted small">Custo médio</span><strong>{formatMilliseconds(info.averageMilliseconds)}</strong></div>
				<div className="stat"><span className="muted small">Custo (p95)</span><strong>{formatMilliseconds(summary.p95)}</strong></div>
				<div className="stat"><span className="muted small">Mensagens enviadas</span><strong>{info.messagesSent}</strong></div>
			</div>
			{costs.length > 0 && <LineChart values={costs} minimum={0} maximum={Math.max(COST_BUDGET, summary.maximum || 0)} unit=" ms" threshold={COST_BUDGET} smooth={false} height={80} />}
		</div>
	)
}

export function Threads() {
	const running = useReactive(threads)
	const entries = Object.values(running)
	const cores = typeof navigator === 'undefined' ? undefined : navigator.hardwareConcurrency
	return (
		<div className="page">
			<div className="row small">
				<span className="badge">núcleos lógicos: {cores ?? '—'}</span>
				<span className="badge">threads de trabalho ativas: {entries.filter((entry) => entry.kind === WORKER_KIND).length}</span>
				<span className="badge">OffscreenCanvas: {typeof OffscreenCanvas === 'undefined' ? 'indisponível' : 'disponível'}</span>
			</div>
			<MainThreadCard />
			{entries.length === 0 && <p className="muted small">Nenhum fundo animado ou efeito ligado agora; só a thread principal trabalha.</p>}
			{entries.map((entry) => (
				<ThreadCard key={entry.id} info={entry} />
			))}
			<div className="card">
				<h3>Como as threads conversam</h3>
				<p className="small muted">A thread principal cria o <span className="mono">&lt;canvas&gt;</span>, entrega o controle dele ao Worker (<span className="mono">transferControlToOffscreen</span>, sem cópia) e depois só manda objetos pequenos por <span className="mono">postMessage</span>: posição do mouse, clique, cor do tema, novo tamanho. O Worker desenha sozinho e devolve a cada meio segundo o custo médio e os quadros por segundo. O programa a desenhar vai só pelo nome, porque o código dele já está dentro do arquivo do Worker.</p>
			</div>
		</div>
	)
}
