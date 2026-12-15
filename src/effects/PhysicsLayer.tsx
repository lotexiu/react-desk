import { useReactive } from '@lotexiu/react'
import { CanvasLayer } from '../render/CanvasLayer'
import { EFFECT_BY_ID, mouseEffect } from './registry'

export function PhysicsLayer() {
	const effectId = useReactive(mouseEffect)
	if (!EFFECT_BY_ID.has(effectId)) return null
	return <CanvasLayer program={`effect:${effectId}`} layer="effect" className="physics-layer" interactive />
}
