import { useEffect, useMemo } from 'react'
import { TextField } from '@lotexiu/typescript'
import { TextFieldView } from '../../ui/text-controls'

export function NumberField({ label, value, onCommit }: { label: string; value: number; onCommit: (value: number) => void }) {
	const control = useMemo(() => new TextField(), [])

	useEffect(() => {
		control.set(String(value))
	}, [control, value])

	const commit = () => {
		const typed = control.value().trim().replace(',', '.')
		control.set(String(value))
		if (typed !== '' && Number.isFinite(Number(typed)) && Number(typed) !== value) onCommit(Number(typed))
	}

	return (
		<div
			className="equalizer-number"
			onBlur={commit}
			onKeyDown={(event) => {
				if (event.key === 'Enter') commit()
			}}
		>
			<TextFieldView control={control} label={label} />
		</div>
	)
}
