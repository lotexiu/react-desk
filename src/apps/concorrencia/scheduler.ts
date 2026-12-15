import { PriorityQueue, Semaphore, signal } from '@lotexiu/typescript'

export type TTaskPriority = 'high' | 'normal' | 'low'
export type TTaskState = 'queued' | 'running' | 'done'
export type TTask = {
	readonly id: number
	readonly priority: TTaskPriority
	readonly duration: number
	readonly state: TTaskState
	readonly startedAt?: number
}

export const PRIORITY_LABELS: Readonly<Record<TTaskPriority, string>> = { high: 'alta', normal: 'normal', low: 'baixa' }
const PRIORITY_ORDER: Readonly<Record<TTaskPriority, number>> = { high: 0, normal: 1, low: 2 }
const FINISHED_KEPT = 6

export class Scheduler {
	readonly tasks = signal<readonly TTask[]>([])
	readonly permits: number
	readonly #semaphore: Semaphore
	readonly #queue = new PriorityQueue<TTask>((left, right) => PRIORITY_ORDER[left.priority] - PRIORITY_ORDER[right.priority])
	#nextId = 1

	constructor(permits: number) {
		this.permits = permits
		this.#semaphore = new Semaphore(permits)
	}

	get available(): number {
		return this.#semaphore.available
	}

	add(priority: TTaskPriority, duration: number): void {
		const task: TTask = { id: this.#nextId++, priority, duration, state: 'queued' }
		this.#queue.push(task)
		this.tasks.update((current) => [...current, task])
		this.#pump()
	}

	#update(id: number, change: Partial<TTask>): void {
		this.tasks.update((current) => current.map((task) => (task.id === id ? { ...task, ...change } : task)))
	}

	#pump(): void {
		while (!this.#queue.isEmpty) {
			const release = this.#semaphore.tryAcquire()
			if (release === undefined) return
			const task = this.#queue.pop()!
			this.#update(task.id, { state: 'running', startedAt: performance.now() })
			setTimeout(() => {
				this.#update(task.id, { state: 'done' })
				this.tasks.update((current) => {
					const finished = current.filter((candidate) => candidate.state === 'done')
					return finished.length > FINISHED_KEPT ? current.filter((candidate) => candidate !== finished[0]) : current
				})
				release()
				this.#pump()
			}, task.duration)
		}
	}
}
