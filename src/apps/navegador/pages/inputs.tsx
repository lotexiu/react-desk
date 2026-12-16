import { useMemo } from 'react'
import type { PointerEvent } from 'react'
import { KeyboardState, MouseState } from '@lotexiu/typescript'
import { useTracked } from '@lotexiu/react'

const BUTTON_NAMES = ['esquerdo', 'meio', 'direito']

export function InputsPage() {
	const keyboard = useMemo(() => new KeyboardState<string>(), [])
	const mouse = useMemo(() => new MouseState<number>(), [])
	const keys = useTracked(() => keyboard.combo().join(' + '), [keyboard])
	const buttons = useTracked(() => mouse.combo().map((button) => BUTTON_NAMES[button] ?? String(button)).join(' + '), [mouse])
	const position = useTracked(() => `${mouse.position().x}, ${mouse.position().y}`, [mouse])

	const move = (event: PointerEvent) => {
		const bounds = event.currentTarget.getBoundingClientRect()
		mouse.move(Math.round(event.clientX - bounds.left), Math.round(event.clientY - bounds.top))
	}

	return (
		<div className="grid">
			<h2>Visor de entradas</h2>
			<p className="muted small">Clique na área, segure teclas e botões. Tab sai dela.</p>
			<div
				className="card"
				role="application"
				aria-label="Área de teste de teclado e mouse"
				tabIndex={0}
				style={{ minHeight: 180, placeContent: 'center', justifyItems: 'center', touchAction: 'none' }}
				onKeyDown={(event) => {
					if (event.code === 'Tab') return
					event.preventDefault()
					event.stopPropagation()
					keyboard.press(event.code)
				}}
				onKeyUp={(event) => keyboard.release(event.code)}
				onBlur={() => {
					keyboard.reset()
					mouse.reset()
				}}
				onPointerMove={move}
				onPointerDown={(event) => {
					event.currentTarget.setPointerCapture(event.pointerId)
					event.currentTarget.focus()
					mouse.press(event.button)
					move(event)
				}}
				onPointerUp={(event) => mouse.release(event.button)}
				onContextMenu={(event) => {
					event.preventDefault()
					event.stopPropagation()
				}}
			>
				<strong className="mono" style={{ fontSize: 22 }}>{keys === '' ? 'nenhuma tecla' : keys}</strong>
				<span>Botões: {buttons === '' ? 'nenhum' : buttons}</span>
				<span className="muted small mono">ponteiro {position}</span>
			</div>
			<pre className="code">{`const teclado = new KeyboardState()\nteclado.press(event.code)\nteclado.combo()   // ['ControlLeft', 'KeyK']`}</pre>
		</div>
	)
}
