import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { IdUtils } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { deskTheme } from '@lotexiu/atlas/themes/engine'
import { SANDBOX_CHANNEL, sandboxDocument } from '@lotexiu/atlas/apps/criador/sandbox-document'
import type { TAppSource } from '@lotexiu/atlas/apps/criador/templates'

export type TAppMessage = { readonly level: 'log' | 'warn' | 'error'; readonly text: string }

export function AppSandbox({ source, title, onMessage }: { source: TAppSource; title: string; onMessage?: (message: TAppMessage) => void }) {
	const frameReference = useRef<HTMLIFrameElement>(null)
	const variables = useReactive(deskTheme.tokens) as Readonly<Record<string, string>>
	const scheme = useReactive(deskTheme.mode)
	const [left, setLeft] = useState<string | null>(null)
	const { html, style, script } = source
	const page = useMemo(() => {
		const identity = IdUtils.short()
		return { identity, markup: sandboxDocument({ html, style, script }, identity) }
	}, [html, style, script])
	const { identity } = page

	const paint = useCallback(() => {
		frameReference.current?.contentWindow?.postMessage({ channel: SANDBOX_CHANNEL, variables, scheme }, '*')
	}, [variables, scheme])

	useEffect(paint, [paint])

	useEffect(() => {
		const receive = (event: MessageEvent) => {
			if (event.data?.channel !== SANDBOX_CHANNEL) return
			if (event.data.leaving !== undefined) {
				if (event.data.leaving === identity) setLeft(identity)
				return
			}
			if (event.source !== frameReference.current?.contentWindow) return
			onMessage?.({ level: event.data.level, text: String(event.data.text) })
		}
		window.addEventListener('message', receive)
		return () => window.removeEventListener('message', receive)
	}, [onMessage, identity])

	if (left === identity) return <p className="muted small" role="alert">O app tentou abrir outro endereço e foi interrompido.</p>

	return (
		<iframe
			ref={frameReference}
			title={title}
			sandbox="allow-scripts allow-forms"
			srcDoc={page.markup}
			onLoad={paint}
			style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
		/>
	)
}
