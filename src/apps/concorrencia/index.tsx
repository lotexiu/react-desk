import { useEffect, useMemo, useRef } from 'react'
import { Random, Slider, signal } from '@lotexiu/typescript'
import { useReactive, useSubscribe } from '@lotexiu/react'
import { useVisibleTicker } from '../../ui/use-ticker'
import { SliderView } from '../../ui/controls'
import { PageHeader } from '../../ui/page-header'
import { PRIORITY_LABELS, Scheduler } from '@lotexiu/atlas/apps/concorrencia/scheduler'
import type { TTask, TTaskPriority } from '@lotexiu/atlas/apps/concorrencia/scheduler'

const PRIORITIES: readonly TTaskPriority[] = ['high', 'normal', 'low']
const TONES: Readonly<Record<TTaskPriority, string>> = { high: 'danger', normal: 'warning', low: 'success' }

function TaskChip({ task, now }: { task: TTask; now: number }) {
	const progress = task.state === 'running' && task.startedAt !== undefined ? Math.max(0, Math.min(1, (now - task.startedAt) / task.duration)) : task.state === 'done' ? 1 : 0
	return (
		<div className="card" style={{ padding: 8, minWidth: 110, position: 'relative', overflow: 'hidden' }}>
			<div style={{ position: 'absolute', inset: '0 auto 0 0', width: `${progress * 100}%`, background: 'var(--accent-soft)' }} />
			<div className="row small" style={{ position: 'relative', gap: 6 }}>
				<span className="mono">#{task.id}</span>
				<span className="badge" data-tone={TONES[task.priority]}>{PRIORITY_LABELS[task.priority]}</span>
				<span className="muted">{(task.duration / 1000).toFixed(1)} s</span>
			</div>
		</div>
	)
}

export function ConcurrencyLab() {
	const permitsSlider = useMemo(() => new Slider({ min: 1, max: 5, step: 1, value: 2 }), [])
	const permits = useReactive(permitsSlider.value)
	const scheduler = useMemo(() => new Scheduler(2), [])
	useEffect(() => scheduler.setPermits(permits), [scheduler, permits])
	useEffect(() => () => scheduler.dispose(), [scheduler])
	const random = useMemo(() => new Random(8), [])
	const tasks = useReactive(scheduler.tasks)
	const pageReference = useRef<HTMLDivElement>(null)
	const refresh = useVisibleTicker(50, pageReference)
	const clock = useMemo(() => signal(0), [])
	useSubscribe(refresh.count, () => clock.set(performance.now()))
	const now = useReactive(clock)
	const running = tasks.filter((task) => task.state === 'running')
	const queued = tasks.filter((task) => task.state === 'queued').sort((left, right) => PRIORITIES.indexOf(left.priority) - PRIORITIES.indexOf(right.priority) || left.id - right.id)
	const finished = tasks.filter((task) => task.state === 'done')
	const addTask = (priority: TTaskPriority) => scheduler.add(priority, random.int(1200, 3600))

	return (
		<div ref={pageReference} className="page">
			<PageHeader title="Concorrência" summary="O Semaphore deixa no máximo N tarefas rodarem ao mesmo tempo; a PriorityQueue decide quem entra primeiro. Com 1 permissão é o comportamento de um Mutex." />
			<div className="card">
				<div className="row"><span className="small muted">Permissões (tarefas ao mesmo tempo)</span><div style={{ width: 200 }}><SliderView control={permitsSlider} label="Permissões" /></div></div>
				<div className="row">
					{PRIORITIES.map((priority) => <button key={priority} className="btn" data-size="small" onClick={() => addTask(priority)}>+ tarefa {PRIORITY_LABELS[priority]}</button>)}
					<button className="btn" data-size="small" onClick={() => { for (let index = 0; index < 8; index++) addTask(PRIORITIES[random.int(0, 2)]) }}>+ 8 aleatórias</button>
				</div>
			</div>
			<div className="card">
				<h3>Rodando — {running.length} de {permits}</h3>
				<div className="row">{running.map((task) => <TaskChip key={task.id} task={task} now={now} />)}{running.length === 0 && <span className="small muted">ninguém rodando</span>}</div>
			</div>
			<div className="card">
				<h3>Na fila — {queued.length} (a de maior prioridade sai primeiro, empate pela ordem de chegada)</h3>
				<div className="row">{queued.map((task) => <TaskChip key={task.id} task={task} now={now} />)}{queued.length === 0 && <span className="small muted">fila vazia</span>}</div>
			</div>
			<div className="card">
				<h3>Concluídas</h3>
				<div className="row">{finished.map((task) => <TaskChip key={task.id} task={task} now={now} />)}</div>
			</div>
			<pre className="code">{`const semaforo = new Semaphore(2)\nconst fila = new PriorityQueue((a, b) => a.prioridade - b.prioridade)\nconst liberar = semaforo.tryAcquire()\nif (liberar) executar(fila.pop()).finally(liberar)`}</pre>
		</div>
	)
}
