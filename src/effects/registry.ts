import { signal } from '@lotexiu/typescript'
import { STORAGE_KEYS } from '../core/declarations'
import { bounce } from './bounce'
import { ripples } from './ripples'
import { sparks } from './sparks'
import { swarm } from './swarm'
import type { TEffectDefinition } from './types'

export const NO_EFFECT = 'none'
export const EFFECTS: readonly TEffectDefinition[] = [swarm, sparks, bounce, ripples]
export const EFFECT_BY_ID = new Map(EFFECTS.map((effect) => [effect.id, effect]))

function readStoredEffect(): string {
	try {
		const stored = localStorage.getItem(STORAGE_KEYS.EFFECT)
		return stored !== null && (stored === NO_EFFECT || EFFECT_BY_ID.has(stored)) ? stored : NO_EFFECT
	} catch {
		return NO_EFFECT
	}
}

export const mouseEffect = signal<string>(readStoredEffect())

export function chooseEffect(id: string): void {
	mouseEffect.set(id)
	try {
		localStorage.setItem(STORAGE_KEYS.EFFECT, id)
	} catch {
		return
	}
}

export function cycleEffect(): void {
	const ids = [NO_EFFECT, ...EFFECTS.map((effect) => effect.id)]
	chooseEffect(ids[(ids.indexOf(mouseEffect()) + 1) % ids.length])
}
