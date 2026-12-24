import { useEffect, useRef } from 'react'
import type { ThemeStyle } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { deskTheme } from '@lotexiu/atlas/themes/engine'
import { PREVIEW_HEIGHT, mountPreview } from '@lotexiu/atlas/apps/temas/preview'

export function StylePreview({ style }: { style: ThemeStyle }) {
	const mode = useReactive(deskTheme.mode)
	const hostReference = useRef<HTMLDivElement>(null)
	useEffect(() => (hostReference.current === null ? undefined : mountPreview(hostReference.current, style, mode)), [style, mode])
	return <div ref={hostReference} aria-hidden style={{ height: PREVIEW_HEIGHT }} />
}
