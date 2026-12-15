import { FrameUtils, Series, Signal, signal } from '@lotexiu/typescript'
import { FRAME_SAMPLES_KEPT } from './declarations'
import { adaptQuality } from './quality'

const SAMPLE_INTERVAL_MILLISECONDS = 500
const PUBLISH_INTERVAL_MILLISECONDS = 250
const MILLISECONDS_PER_SECOND = 1000
const BYTES_PER_MEGABYTE = 1024 * 1024
const LONG_FRAME_MILLISECONDS = 33

type TMemoryHost = { memory?: { usedJSHeapSize: number } }

export const frameTime = new Series(FRAME_SAMPLES_KEPT)
export const framesPerSecond = new Series(FRAME_SAMPLES_KEPT)
export const heapMegabytes = new Series(FRAME_SAMPLES_KEPT)
export const backgroundCost = new Series(FRAME_SAMPLES_KEPT)
export const effectCost = new Series(FRAME_SAMPLES_KEPT)
export const domNodes = new Series(FRAME_SAMPLES_KEPT)
export const longTaskMilliseconds = new Series(FRAME_SAMPLES_KEPT)
export const longTasks = signal(0)
export const longFrames = signal(0)
export const totalFrames = signal(0)
export const memorySupported = signal(false)

export function startMetrics(): () => void {
	let cancel = () => {}
	let previous = FrameUtils.now()
	let windowStart = previous
	let publishStart = previous
	let framesInWindow = 0
	let pendingDeltas: number[] = []
	let pendingLong = 0
	const publish = () => {
		const deltas = pendingDeltas
		const longCount = pendingLong
		pendingDeltas = []
		pendingLong = 0
		Signal.batch(() => {
			for (const delta of deltas) frameTime.push(delta)
			totalFrames.update((count) => count + deltas.length)
			if (longCount > 0) longFrames.update((count) => count + longCount)
		})
	}
	const frame = (now: number) => {
		const delta = now - previous
		previous = now
		pendingDeltas.push(delta)
		framesInWindow += 1
		if (delta > LONG_FRAME_MILLISECONDS) pendingLong += 1
		if (now - publishStart >= PUBLISH_INTERVAL_MILLISECONDS) {
			publish()
			publishStart = now
		}
		if (now - windowStart >= SAMPLE_INTERVAL_MILLISECONDS) {
			const rate = (framesInWindow * MILLISECONDS_PER_SECOND) / (now - windowStart)
			framesPerSecond.push(rate)
			adaptQuality(rate)
			const memory = (performance as unknown as TMemoryHost).memory
			if (memory !== undefined) {
				memorySupported.set(true)
				heapMegabytes.push(memory.usedJSHeapSize / BYTES_PER_MEGABYTE)
			}
			domNodes.push(document.getElementsByTagName('*').length)
			windowStart = now
			framesInWindow = 0
		}
		cancel = FrameUtils.schedule(frame)
	}
	cancel = FrameUtils.schedule(frame)
	const stopObserving = observeLongTasks()
	return () => {
		cancel()
		stopObserving()
	}
}

function observeLongTasks(): () => void {
	if (typeof PerformanceObserver === 'undefined' || !PerformanceObserver.supportedEntryTypes.includes('longtask')) return () => {}
	const observer = new PerformanceObserver((list) => {
		for (const entry of list.getEntries()) {
			longTasks.update((count) => count + 1)
			longTaskMilliseconds.push(entry.duration)
		}
	})
	observer.observe({ entryTypes: ['longtask'] })
	return () => observer.disconnect()
}
