import { useState } from 'react'
import type { TNumberFieldOptions } from '@lotexiu/typescript'
import { NumberField } from '@lotexiu/typescript'
import { NumberFieldView } from '../../ui/text-controls'
import { shortNumber } from '@lotexiu/atlas/apps/equalizador/steps'

export function EqualizerNumber({ label, options }: { label: string; options: TNumberFieldOptions }) {
	const [control] = useState(() => new NumberField({ format: shortNumber, ...options }))

	return (
		<div className="equalizer-number">
			<NumberFieldView control={control} label={label} />
		</div>
	)
}
