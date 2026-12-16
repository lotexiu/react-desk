import { useCallback, useEffect, useRef } from 'react'
import { useReactive } from '@lotexiu/react'
import { deskTheme } from '../../themes/engine'
import { SANDBOX_CHANNEL, sandboxDocument } from './sandbox-document'
import type { TAppSource } from './templates'

export type TAppMessage = { readonly level: 'log' | 'warn' | 'error'; readonly text: string }

export function AppSandbox({ source, title, onMessage }: { source: TAppSource; title: string; onMessage?: (message: TAppMessage) => void }) {
	const frameReference = useRef<HTMLIFrameElement>(null)
	const variables = useReactive(deskTheme.tokens) as Readonly<Record<string, string>>
	const scheme = useReactive(deskTheme.mode)

	const paint = useCallback(() => {
		frameReference.current?.contentWindow?.postMessage({ channel: SANDBOX_CHANNEL, variables, scheme }, '*')
	}, [variables, scheme])

	useEffect(paint, [paint])

	useEffect(() => {
		const receive = (event: MessageEvent) => {
			if (event.source !== frameReference.current?.contentWindow || event.data?.channel !== SANDBOX_CHANNEL) return
			onMessage?.({ level: event.data.level, text: String(event.data.text) })
		}
		window.addEventListener('message', receive)
		return () => window.removeEventListener('message', receive)
	}, [onMessage])

	return (
		<iframe
			ref={frameReference}
			title={title}
			sandbox="allow-scripts allow-forms"
			srcDoc={sandboxDocument(source)}
			onLoad={paint}
			style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
		/>
	)
}
