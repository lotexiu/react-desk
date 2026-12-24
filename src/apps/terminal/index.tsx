import { useEffect, useRef } from 'react'
import { useReactive } from '@lotexiu/react'
import { handleTerminalKey, terminalInput, terminalLines, terminalPrompt } from '@lotexiu/atlas/apps/terminal/state'

export function Terminal() {
	const lines = useReactive(terminalLines)
	const text = useReactive(terminalInput)
	const prompt = useReactive(terminalPrompt)
	const inputReference = useRef<HTMLInputElement>(null)
	const screenReference = useRef<HTMLDivElement>(null)
	useEffect(() => {
		screenReference.current?.scrollTo({ top: screenReference.current.scrollHeight })
	}, [lines])
	return (
		<div ref={screenReference} className="terminal" onClick={() => { if (window.getSelection()?.isCollapsed !== false) inputReference.current?.focus() }}>
			<div role="log" aria-label="Saída do terminal">
				{lines.map((line) => <pre key={line.id} data-kind={line.kind}>{line.prompt !== undefined && <span className="terminal-prompt">{line.prompt} </span>}{line.text}</pre>)}
			</div>
			<div className="terminal-line">
				<span className="terminal-prompt">{prompt}</span>
				<input ref={inputReference} data-window-keys autoFocus aria-label="Comando" autoComplete="off" autoCapitalize="off" spellCheck={false} value={text} onChange={(event) => terminalInput.set(event.target.value)} onKeyDown={(event) => handleTerminalKey(event.nativeEvent)} />
			</div>
		</div>
	)
}
