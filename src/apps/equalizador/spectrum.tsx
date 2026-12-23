import { useEffect, useRef } from 'react'
import { LinearScale, LogScale } from '@lotexiu/typescript'
import type { EqualizerEngine } from '@lotexiu/atlas/apps/equalizador/engine'
import { whileElementVisible } from '@lotexiu/atlas/ui/while-visible'
import { LIMITS } from '@lotexiu/atlas/apps/equalizador/limits'

const LEVELS: readonly [number, number] = [-100, -10]

export function Spectrum({ engine, playing, framesPerSecond }: { engine: EqualizerEngine; playing: boolean; framesPerSecond: number }) {
	const canvasReference = useRef<HTMLCanvasElement>(null)

	useEffect(() => {
		const canvas = canvasReference.current
		const painter = canvas?.getContext('2d') ?? null
		if (canvas === null || painter === null) return
		if (!playing) {
			painter.clearRect(0, 0, canvas.width, canvas.height)
			return
		}
		let frame = 0
		let painted = 0
		let levels = new Float32Array(0)
		const paint = (now: number) => {
			frame = requestAnimationFrame(paint)
			if (now - painted < 1000 / framesPerSecond - 1) return
			painted = now
			const width = canvas.clientWidth
			const height = canvas.clientHeight
			const ratio = devicePixelRatio
			if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
				canvas.width = Math.round(width * ratio)
				canvas.height = Math.round(height * ratio)
			}
			painter.setTransform(ratio, 0, 0, ratio, 0, 0)
			painter.clearRect(0, 0, width, height)
			const analysers = engine.analysers
			if (analysers === null) return
			const style = getComputedStyle(canvas)
			const frequencyAxis = new LogScale([LIMITS.frequency.minimum, LIMITS.frequency.maximum], [0, width])
			const levelAxis = new LinearScale(LEVELS, [height, 0], { clamp: true })
			const draw = (analyser: AnalyserNode, color: string, filled: boolean) => {
				if (levels.length !== analyser.frequencyBinCount) levels = new Float32Array(analyser.frequencyBinCount)
				analyser.getFloatFrequencyData(levels)
				const binWidth = analysers.sampleRate / analyser.fftSize
				painter.beginPath()
				for (let pixel = 0; pixel <= width; pixel += 2) {
					const first = Math.floor(frequencyAxis.invert(pixel) / binWidth)
					const end = Math.max(first + 1, Math.floor(frequencyAxis.invert(pixel + 2) / binWidth))
					let loudest = LEVELS[0]
					for (let bin = first; bin < end && bin < levels.length; bin++) loudest = Math.max(loudest, levels[bin])
					if (pixel === 0) painter.moveTo(pixel, levelAxis.map(loudest))
					else painter.lineTo(pixel, levelAxis.map(loudest))
				}
				painter.strokeStyle = color
				painter.lineWidth = 1.5
				painter.stroke()
				if (!filled) return
				painter.lineTo(width, height)
				painter.lineTo(0, height)
				painter.globalAlpha = 0.22
				painter.fillStyle = color
				painter.fill()
				painter.globalAlpha = 1
			}
			draw(analysers.after, style.getPropertyValue('--accent'), true)
			draw(analysers.before, style.getPropertyValue('--muted'), false)
		}
		return whileElementVisible(canvas, () => {
			frame = requestAnimationFrame(paint)
			return () => cancelAnimationFrame(frame)
		})
	}, [engine, playing, framesPerSecond])

	return <canvas ref={canvasReference} role="img" aria-label="Espectro do som original e do processado" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
}
