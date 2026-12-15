import { Series, signal } from '@lotexiu/typescript'

const PROFILE_SAMPLES_KEPT = 60
const NOTIFY_INTERVAL_MILLISECONDS = 500

export type TRenderProfile = {
	readonly appId: string
	renders: number
	totalMilliseconds: number
	lastMilliseconds: number
	readonly recent: Series
}

const profiles = new Map<string, TRenderProfile>()
export const profileVersion = signal(0)
let notifyScheduled = false

export function recordRender(appId: string, milliseconds: number): void {
	let profile = profiles.get(appId)
	if (profile === undefined) {
		profile = { appId, renders: 0, totalMilliseconds: 0, lastMilliseconds: 0, recent: new Series(PROFILE_SAMPLES_KEPT) }
		profiles.set(appId, profile)
	}
	profile.renders += 1
	profile.totalMilliseconds += milliseconds
	profile.lastMilliseconds = milliseconds
	profile.recent.push(milliseconds)
	if (notifyScheduled) return
	notifyScheduled = true
	setTimeout(() => {
		notifyScheduled = false
		profileVersion.update((version) => version + 1)
	}, NOTIFY_INTERVAL_MILLISECONDS)
}

export function profileOf(appId: string): TRenderProfile | undefined {
	return profiles.get(appId)
}

export function allProfiles(): readonly TRenderProfile[] {
	return [...profiles.values()]
}
