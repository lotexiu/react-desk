import { useEffect, useMemo, useRef } from 'react'
import { KeyboardState, MouseState } from '@lotexiu/typescript'
import { InputStateUtils } from '@lotexiu/dom'
import { useTracked } from '@lotexiu/react'

const BUTTON_NAMES = ['esquerdo', 'meio', 'direito', 'voltar', 'avançar']

export function InputsPage() {
	const areaReference = useRef<HTMLDivElement>(null)
	const keyboard = useMemo(() => new KeyboardState<string>(), [])
	const mouse = useMemo(() => new MouseState<number>(), [])
	const keys = useTracked(() => keyboard.combo().join(' + '), [keyboard])
	const buttons = useTracked(() => mouse.combo().map((button) => BUTTON_NAMES[button] ?? String(button)).join(' + '), [mouse])
	const position = useTracked(() => `${mouse.position().x}, ${mouse.position().y}`, [mouse])

	useEffect(() => {
		const area = areaReference.current
		if (area === null) return
		return InputStateUtils.bind(area, { keyboard, mouse })
	}, [keyboard, mouse])

	return (
		<div className="grid">
			<h2>Visor de entradas</h2>
			<p className="muted small">Clique na área, segure teclas e botões. Tab sai dela.</p>
			<div
				ref={areaReference}
				className="card"
				role="application"
				aria-label="Área de teste de teclado e mouse"
				tabIndex={0}
				style={{ minHeight: 180, placeContent: 'center', justifyItems: 'center', touchAction: 'none' }}
			>
				<strong className="mono" style={{ fontSize: 22 }}>{keys === '' ? 'nenhuma tecla' : keys}</strong>
				<span>Botões: {buttons === '' ? 'nenhum' : buttons}</span>
				<span className="muted small mono">ponteiro {position}</span>
			</div>
			<pre className="code">{`const teclado = new KeyboardState()\nconst mouse = new MouseState()\nInputStateUtils.bind(area, { keyboard: teclado, mouse })\nteclado.combo()   // ['ControlLeft', 'KeyK']\nmouse.combo()     // [0, 2]: esquerdo + direito`}</pre>
		</div>
	)
}
