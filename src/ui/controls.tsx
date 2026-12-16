import { useRef } from 'react'
import type { PointerEvent } from 'react'
import { PointerUtils } from '@lotexiu/dom'
import { Checkbox, RadioGroup, Select, Slider, Switch, TextField } from '@lotexiu/typescript'
import { usePart, useReactive, useTracked } from '@lotexiu/react'
import { SelectView } from './choice-controls'
import { TextFieldView } from './text-controls'

export function SliderView({ control, label }: { control: Slider; label: string }) {
	const trackReference = useRef<HTMLDivElement>(null)
	const ratio = useReactive(control.ratio)
	const text = useReactive(control.text)
	const root = usePart(() => control.parts.root(), [control])
	const thumb = usePart(() => control.parts.thumb(), [control])
	const offsetOf = (event: PointerEvent) => PointerUtils.offset(event, trackReference.current!, control.orientation)
	return (
		<div {...root} className="row" style={{ width: '100%' }}>
			<div ref={trackReference} className="slider-track grow" style={{ minWidth: 80 }}
				onPointerDown={(event) => {
					event.currentTarget.setPointerCapture(event.pointerId)
					control.pointerDown(...offsetOf(event))
				}}
				onPointerMove={(event) => control.pointerMove(...offsetOf(event))}
				onPointerUp={control.pointerUp}
				onPointerCancel={control.pointerUp}
			>
				<div className="slider-range" style={{ width: `${ratio * 100}%` }} />
				<div {...thumb} className="slider-thumb" aria-label={label} style={{ left: `${ratio * 100}%` }} onKeyDown={control.keydown} />
			</div>
			<span className="mono small" style={{ minWidth: 44, textAlign: 'right' }}>{text}</span>
		</div>
	)
}

export function SwitchView({ control, label }: { control: Switch; label: string }) {
	const root = usePart(() => control.parts.root(), [control])
	const thumb = usePart(() => control.parts.thumb(), [control])
	return (
		<button {...root} className="switch" aria-label={label} onClick={control.toggle} onKeyDown={control.keydown}>
			<span {...thumb} className="switch-thumb" />
		</button>
	)
}

export function CheckboxView({ control, label }: { control: Checkbox; label: string }) {
	const root = usePart(() => control.parts.root(), [control])
	const checked = useReactive(control.value)
	return (
		<button {...root} className="btn" data-size="small" aria-label={label} onClick={control.toggle} onKeyDown={control.keydown}>
			{checked === true ? '☑' : checked === 'mixed' ? '▣' : '☐'} {label}
		</button>
	)
}

export function RadioGroupView({ control, label }: { control: RadioGroup<string, string>; label?: string }) {
	const root = usePart(() => control.parts.root(), [control])
	const keys = useTracked(() => control.collection.keys(), [control])
	return (
		<div {...root} className="row" style={{ gap: 4 }} aria-label={label} onKeyDown={control.keydown}>
			{keys.map((key) => (
				<RadioItem key={key} control={control} choice={key} />
			))}
		</div>
	)
}

function RadioItem({ control, choice }: { control: RadioGroup<string, string>; choice: string }) {
	const item = usePart(() => control.parts.item(choice), [control, choice])
	const label = useTracked(() => control.collection.get(choice)?.label ?? choice, [control, choice])
	const checked = useTracked(() => control.value() === choice, [control, choice])
	return (
		<button {...item} className="btn" data-size="small" data-kind={checked ? 'primary' : undefined} onClick={() => control.choose(choice)}>
			{label}
		</button>
	)
}

export function FormControlView({ control, label }: { control: unknown; label: string }) {
	if (control instanceof Slider) return <SliderView control={control} label={label} />
	if (control instanceof Switch) return <SwitchView control={control} label={label} />
	if (control instanceof Checkbox) return <CheckboxView control={control} label={label} />
	if (control instanceof RadioGroup) return <RadioGroupView control={control as RadioGroup<string, string>} label={label} />
	if (control instanceof TextField) return <TextFieldView control={control} label={label} />
	if (control instanceof Select) return <SelectView control={control as Select<unknown, string>} label={label} />
	return <span className="muted small">sem visualização para este controle</span>
}
