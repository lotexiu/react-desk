import { useRef } from 'react'
import type { MouseEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import type { Combobox, Listbox, Select } from '@lotexiu/typescript'
import { useLayer, useOutsidePointer, usePart, useReactive } from '@lotexiu/react'

type TChoiceControl = Select<unknown, string> | Combobox<unknown, string> | Listbox<unknown, string>

function ChoiceOption({ control, optionKey, label, onChoose }: { control: TChoiceControl; optionKey: string; label: string; onChoose: (event: MouseEvent<HTMLDivElement>) => void }) {
	const option = usePart(() => control.parts.option(optionKey), [control, optionKey])
	return (
		<div {...option} className="option" onPointerDown={(event) => event.preventDefault()} onPointerEnter={() => control.hover(optionKey)} onClick={onChoose}>
			<span className="row" style={{ gap: 8 }}>
				<span style={{ width: 14, display: 'inline-grid' }}>{option['aria-selected'] === 'true' && <Check size={14} />}</span>
				{label}
			</span>
		</div>
	)
}

export function SelectView({ control, label, placeholder = 'Selecione…', opensUpward = false }: { control: Select<unknown, string>; label: string; placeholder?: string; opensUpward?: boolean }) {
	const labelPart = usePart(() => control.parts.label(), [control])
	const trigger = usePart(() => control.parts.trigger(), [control])
	const listbox = usePart(() => control.parts.listbox(), [control])
	const entries = useReactive(control.collection.entries)
	const selectedLabel = useReactive(control.selectedLabel)
	const open = useReactive(control.open)
	useLayer(control, control.open)
	return (
		<div style={{ position: 'relative', width: '100%' }}>
			<span {...labelPart} hidden>{label}</span>
			<div {...trigger} className="field row" style={{ justifyContent: 'space-between', cursor: 'pointer', flexWrap: 'nowrap' }} onClick={control.toggleOpen} onKeyDown={control.keydown} onBlur={control.hide}>
				<span>{selectedLabel ?? placeholder}</span>
				<ChevronDown size={16} />
			</div>
			<div {...listbox} className="listbox" hidden={!open} style={{ position: 'absolute', zIndex: 20, [opensUpward ? 'bottom' : 'top']: 'calc(100% + 4px)', left: 0, right: 0 }}>
				{entries.map((entry) => (
					<ChoiceOption key={entry.key} control={control} optionKey={entry.key} label={entry.label} onChoose={() => control.choose(entry.key)} />
				))}
			</div>
		</div>
	)
}

export function ComboboxView({ control, label }: { control: Combobox<unknown, string>; label: string }) {
	const input = usePart(() => control.parts.input(), [control])
	const listbox = usePart(() => control.parts.listbox(), [control])
	const text = useReactive(control.inputValue)
	const entries = useReactive(control.collection.entries)
	const empty = useReactive(control.empty)
	const open = useReactive(control.open)
	const rootReference = useRef<HTMLDivElement>(null)
	useOutsidePointer([rootReference], control.interactOutside, open)
	useLayer(control, control.open)
	return (
		<div ref={rootReference} style={{ position: 'relative', width: '100%' }}>
			<input {...input} className="field" aria-label={label} value={text} placeholder="Digite para buscar…" onChange={(event) => control.input(event.target.value)} onKeyDown={control.keydown} onBlur={control.commit} onClick={control.show} />
			<div {...listbox} className="listbox" hidden={!open} style={{ position: 'absolute', zIndex: 20, top: 'calc(100% + 4px)', left: 0, right: 0 }}>
				{empty && <div className="muted small" style={{ padding: 8 }}>Nenhum resultado.</div>}
				{entries.map((entry) => (
					<ChoiceOption key={entry.key} control={control} optionKey={entry.key} label={entry.label} onChoose={() => control.choose(entry.key)} />
				))}
			</div>
		</div>
	)
}

export function ListboxView({ control, label }: { control: Listbox<unknown, string>; label: string }) {
	const root = usePart(() => control.parts.root(), [control])
	const entries = useReactive(control.collection.entries)
	return (
		<div {...root} className="listbox" aria-label={label} style={{ width: '100%' }} onKeyDown={control.keydown}>
			{entries.length === 0 && <span className="muted small" style={{ padding: 8 }}>Nada por aqui.</span>}
			{entries.map((entry) => (
				<ChoiceOption key={entry.key} control={control} optionKey={entry.key} label={entry.label} onChoose={(event) => {
					event.currentTarget.parentElement!.focus()
					control.press(entry.key, { extend: event.shiftKey })
				}} />
			))}
		</div>
	)
}
