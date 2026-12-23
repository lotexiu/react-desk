import { useReactive } from '@lotexiu/react'
import { CanvasLayer } from '../render/CanvasLayer'
import { LENS_ID } from '@lotexiu/atlas/effects/info'
import { LensLayer } from './lens/LensLayer'
import { EFFECT_BY_ID, mouseEffect } from '@lotexiu/atlas/effects/registry'

export function PhysicsLayer() {
	const effectId = useReactive(mouseEffect)
	if (effectId === LENS_ID) return <LensLayer />
	if (!EFFECT_BY_ID.has(effectId)) return null
	return <CanvasLayer program={`effect:${effectId}`} layer="effect" className="physics-layer" interactive />
}
