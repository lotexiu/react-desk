import { useEffect, useMemo, useRef } from 'react'
import { useReactive } from '@lotexiu/react'
import { backdropOf, followParallax } from '@lotexiu/atlas/themes/backdrops'
import { deskTheme } from '@lotexiu/atlas/themes/engine'
import type { TStyleInfo } from '@lotexiu/atlas/themes/types'
import { CanvasLayer } from '../render/CanvasLayer'

export function Backdrop() {
	const { backdrop: identifier } = useReactive(deskTheme.components) as TStyleInfo
	const mode = useReactive(deskTheme.mode)
	const backdrop = useMemo(() => backdropOf(identifier, mode), [identifier, mode])
	const markupReference = useRef<HTMLDivElement>(null)
	const parallax = backdrop?.kind === 'markup' && backdrop.parallax

	useEffect(() => (parallax && markupReference.current !== null ? followParallax(markupReference.current) : undefined), [parallax])

	if (backdrop === undefined) return null
	if (backdrop.kind === 'markup') return <div ref={markupReference} style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: backdrop.markup }} />
	const layer = <CanvasLayer program={backdrop.program} layer="background" className="canvas-fill" interactive={backdrop.interactive} style={{ opacity: backdrop.opacity }} />
	return backdrop.wrapperClass === undefined ? layer : <div className={backdrop.wrapperClass}>{layer}</div>
}
