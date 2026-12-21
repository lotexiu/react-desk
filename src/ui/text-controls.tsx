import { useEffect, useLayoutEffect, useRef } from 'react'
import type { NumberField, TextField } from '@lotexiu/typescript'
import { usePart, useReactive } from '@lotexiu/react'

const ERROR_MESSAGES: Readonly<Record<string, string>> = {
	required: 'Obrigatório',
	pattern: 'Formato incompleto',
	tooLong: 'Texto longo demais',
}

export function TextFieldView({ control, label, placeholder }: { control: TextField<unknown>; label: string; placeholder?: string }) {
	const input = usePart(() => control.parts.input(), [control])
	const errorPart = usePart(() => control.parts.error(), [control])
	const value = useReactive(control.value)
	const error = useReactive(control.error)
	const invalid = useReactive(control.showError)
	const elementReference = useRef<HTMLInputElement>(null)
	const pendingCaret = useRef<number | null>(null)

	useLayoutEffect(() => {
		if (pendingCaret.current === null || elementReference.current === null) return
		elementReference.current.setSelectionRange(pendingCaret.current, pendingCaret.current)
		pendingCaret.current = null
	})

	return (
		<span style={{ display: 'grid', gap: 2, width: '100%' }}>
			<input
				{...input}
				ref={elementReference}
				className="field"
				aria-label={label}
				placeholder={placeholder}
				value={value}
				style={invalid ? { borderColor: 'var(--danger)' } : undefined}
				onChange={(event) => {
					pendingCaret.current = control.input(event.target.value, event.target.selectionStart ?? undefined).caret
				}}
				onFocus={control.focus}
				onBlur={control.blur}
			/>
			<span {...errorPart} className="small" style={{ color: 'var(--danger)', minHeight: 16 }}>
				{error === undefined ? '' : (ERROR_MESSAGES[error] ?? error)}
			</span>
		</span>
	)
}

export function NumberFieldView({ control, label, className }: { control: NumberField; label: string; className?: string }) {
	const input = usePart(() => control.parts.input(), [control])
	const text = useReactive(control.text)
	const invalid = useReactive(control.invalid)
	const elementReference = useRef<HTMLInputElement>(null)

	useEffect(() => {
		const element = elementReference.current
		if (element === null) return
		element.addEventListener('wheel', control.wheel, { passive: false })
		return () => element.removeEventListener('wheel', control.wheel)
	}, [control])

	return (
		<input
			{...input}
			ref={elementReference}
			className={className ?? 'field'}
			aria-label={label}
			value={text}
			style={invalid ? { borderColor: 'var(--danger)' } : undefined}
			onChange={(event) => control.input(event.target.value)}
			onKeyDown={control.keydown}
			onFocus={control.focus}
			onBlur={control.blur}
		/>
	)
}
