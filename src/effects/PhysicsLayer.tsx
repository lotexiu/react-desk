import { useEffect, useRef } from 'react'
import { FrameUtils } from '@lotexiu/typescript'
import type { TPoint } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { effectCost } from '../core/metrics'
import { EFFECT_BY_ID, mouseEffect } from './registry'

const GESTURE_SELECTOR = '.window[data-gesture]'
const COLOR_REFRESH_SECONDS = 0.5
const MAXIMUM_DELTA_SECONDS = 0.05

export function PhysicsLayer() {
	const effectId = useReactive(mouseEffect)
	const canvasReference = useRef<HTMLCanvasElement>(null)

	useEffect(() => {
		const canvas = canvasReference.current
		const effect = EFFECT_BY_ID.get(effectId)
		const context = canvas?.getContext('2d')
		if (canvas === null || context === null || context === undefined || effect === undefined) return
		const resize = () => {
			canvas.width = canvas.clientWidth
			canvas.height = canvas.clientHeight
		}
		resize()
		const runtime = effect.create({ width: canvas.width, height: canvas.height })
		let pointer: TPoint | undefined
		let previousPoint: TPoint | undefined
		const locate = (event: PointerEvent): TPoint => {
			const bounds = canvas.getBoundingClientRect()
			return { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
		}
		const handleMove = (event: PointerEvent) => {
			pointer = locate(event)
			runtime.pointerMove(pointer, previousPoint)
			previousPoint = pointer
		}
		const handleDown = (event: PointerEvent) => runtime.pointerDown(locate(event))
		const handleLeave = () => {
			pointer = undefined
			previousPoint = undefined
		}
		window.addEventListener('pointermove', handleMove, { passive: true })
		window.addEventListener('pointerdown', handleDown, { passive: true })
		document.documentElement.addEventListener('pointerleave', handleLeave)
		window.addEventListener('resize', resize)
		const started = FrameUtils.now()
		let previousFrame = started
		let color = 'white'
		let colorAge = Infinity
		let cancel = () => {}
		const frame = (now: number) => {
			const deltaSeconds = Math.min((now - previousFrame) / 1000, MAXIMUM_DELTA_SECONDS)
			previousFrame = now
			colorAge += deltaSeconds
			if (colorAge > COLOR_REFRESH_SECONDS) {
				color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || 'white'
				colorAge = 0
			}
			if (document.querySelector(GESTURE_SELECTOR) === null) {
				const drawStart = performance.now()
				context.clearRect(0, 0, canvas.width, canvas.height)
				runtime.frame({ context, width: canvas.width, height: canvas.height, seconds: (now - started) / 1000, deltaSeconds, pointer, color })
				effectCost.push(performance.now() - drawStart)
			}
			cancel = FrameUtils.schedule(frame)
		}
		cancel = FrameUtils.schedule(frame)
		return () => {
			cancel()
			window.removeEventListener('pointermove', handleMove)
			window.removeEventListener('pointerdown', handleDown)
			document.documentElement.removeEventListener('pointerleave', handleLeave)
			window.removeEventListener('resize', resize)
		}
	}, [effectId])

	if (!EFFECT_BY_ID.has(effectId)) return null
	return <canvas ref={canvasReference} className="physics-layer" aria-hidden />
}
