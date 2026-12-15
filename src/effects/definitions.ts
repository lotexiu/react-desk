import { bounce } from './bounce'
import { ripples } from './ripples'
import { sparks } from './sparks'
import { swarm } from './swarm'
import type { TEffectDefinition } from './types'

export const EFFECTS: readonly TEffectDefinition[] = [swarm, sparks, bounce, ripples]
export const EFFECT_BY_ID = new Map(EFFECTS.map((effect) => [effect.id, effect]))
