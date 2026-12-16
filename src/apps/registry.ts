import type { TAppDefinition } from '../core/types'

export const APPS: TAppDefinition[] = []
export const APP_BY_ID = new Map<string, TAppDefinition>()

export function registerApps(definitions: readonly TAppDefinition[]): void {
	for (const definition of definitions) {
		if (APP_BY_ID.has(definition.id)) continue
		APPS.push(definition)
		APP_BY_ID.set(definition.id, definition)
	}
}
