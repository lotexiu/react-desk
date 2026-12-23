import { useEffect, useMemo, useRef } from 'react'
import { Spring } from '@lotexiu/typescript'
import { useSubscribe } from '@lotexiu/react'
import { createLensMap } from '@lotexiu/atlas/effects/lens/map'

const LENS_DIAMETER = 210
const MAGNIFICATION = 2.2
const FILTER_ID = 'atlas-lens'
const FOLLOW = { stiffness: 380, damping: 30 }
const PRESS = { stiffness: 320, damping: 13 }
const PRESSED_SCALE = 1.22
const HIDDEN_POSITION = -1000

const refracts = typeof navigator !== 'undefined' && navigator.userAgent.includes('Chrome')

export function LensLayer() {
	const lensReference = useRef<HTMLDivElement>(null)
	const horizontal = useMemo(() => new Spring(HIDDEN_POSITION, FOLLOW), [])
	const vertical = useMemo(() => new Spring(HIDDEN_POSITION, FOLLOW), [])
	const press = useMemo(() => new Spring(1, PRESS), [])
	const map = useMemo(() => createLensMap(LENS_DIAMETER, MAGNIFICATION), [])

	const place = () => {
		const lens = lensReference.current
		if (lens === null) return
		const offset = LENS_DIAMETER / 2
		lens.style.transform = `translate3d(${horizontal.value() - offset}px, ${vertical.value() - offset}px, 0) scale(${press.value()})`
	}
	useSubscribe(horizontal.value, place)
	useSubscribe(vertical.value, place)
	useSubscribe(press.value, place)

	useEffect(() => {
		const lens = lensReference.current
		if (lens === null) return
		let seen = false
		const handleMove = (event: PointerEvent) => {
			if (!seen) {
				seen = true
				horizontal.jump(event.clientX)
				vertical.jump(event.clientY)
				lens.dataset.visible = ''
			}
			horizontal.set(event.clientX)
			vertical.set(event.clientY)
		}
		const handleDown = () => press.set(PRESSED_SCALE)
		const handleUp = () => press.set(1)
		const handleLeave = () => {
			seen = false
			delete lens.dataset.visible
		}
		window.addEventListener('pointermove', handleMove, { passive: true })
		window.addEventListener('pointerdown', handleDown, { passive: true })
		window.addEventListener('pointerup', handleUp, { passive: true })
		document.documentElement.addEventListener('pointerleave', handleLeave)
		return () => {
			window.removeEventListener('pointermove', handleMove)
			window.removeEventListener('pointerdown', handleDown)
			window.removeEventListener('pointerup', handleUp)
			document.documentElement.removeEventListener('pointerleave', handleLeave)
			horizontal.stop()
			vertical.stop()
			press.stop()
		}
	}, [horizontal, vertical, press])

	return (
		<>
			{refracts && (
				<svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
					<filter id={FILTER_ID} filterUnits="userSpaceOnUse" x="0" y="0" width={LENS_DIAMETER} height={LENS_DIAMETER} colorInterpolationFilters="sRGB">
						<feImage href={map.url} x="0" y="0" width={LENS_DIAMETER} height={LENS_DIAMETER} result="map" />
						<feDisplacementMap in="SourceGraphic" in2="map" scale={map.scale} xChannelSelector="R" yChannelSelector="G" />
					</filter>
				</svg>
			)}
			<div ref={lensReference} className="lens" data-refract={refracts} style={{ width: LENS_DIAMETER, height: LENS_DIAMETER, backdropFilter: refracts ? `url(#${FILTER_ID}) saturate(1.25)` : undefined }} aria-hidden />
		</>
	)
}
