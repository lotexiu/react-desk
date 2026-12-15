import { useEffect, useMemo } from 'react'
import { EasingUtils, Tween } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'

const INTRO_DURATION = 900

export function useIntro(restartKey: unknown, enabled = true): number {
	const tween = useMemo(() => new Tween(enabled ? 0 : 1, { duration: INTRO_DURATION, easing: EasingUtils.easeOut }), [enabled])
	useEffect(() => {
		if (!enabled) {
			tween.jump(1)
			return
		}
		tween.jump(0)
		tween.to(1)
		return tween.stop
	}, [tween, restartKey, enabled])
	return useReactive(tween.value)
}
