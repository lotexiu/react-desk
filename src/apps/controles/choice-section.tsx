import { useMemo } from 'react'
import { Combobox, Listbox, Select } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { ComboboxView, ListboxView, SelectView } from '../../ui/choice-controls'
import { PartsInspector } from '../../ui/parts-inspector'
import { Showcase } from './Showcase'

const COUNTRIES = ['Alemanha', 'Argentina', 'Austrália', 'Brasil', 'Canadá', 'Chile', 'França', 'Japão', 'México', 'Portugal', 'Uruguai']
const TOPPINGS = ['Queijo', 'Calabresa', 'Cebola', 'Azeitona', 'Manjericão', 'Tomate']

export function ChoiceSection() {
	const size = useMemo(() => new Select<unknown, string>({ items: [{ value: 'small', label: 'Pequeno' }, { value: 'medium', label: 'Médio' }, { value: 'large', label: 'Grande' }] }), [])
	const country = useMemo(() => new Combobox<unknown, string>({ items: COUNTRIES.map((name) => ({ value: name, label: name })) }), [])
	const toppings = useMemo(() => new Listbox<unknown, string>({ items: TOPPINGS.map((name) => ({ value: name, label: name })), selectionMode: 'multiple' }), [])
	const sizeValue = useReactive(size.value)
	const countryValue = useReactive(country.value)
	const toppingsValue = useReactive(toppings.value)
	return (
		<div className="grid">
			<Showcase title="Select" summary="Lista fechada com foco no gatilho. Setas navegam, Enter escolhe, Escape fecha, digitar salta para a opção." inspector={<PartsInspector title={`escolhido: ${String(sizeValue ?? '—')}`} value={size.value} parts={{ trigger: size.parts.trigger, listbox: size.parts.listbox }} />}>
				<SelectView control={size} label="Tamanho" />
			</Showcase>
			<Showcase title="Combobox" summary="Campo de texto que filtra as opções enquanto você digita (sem acento e sem diferenciar maiúsculas)." inspector={<PartsInspector title={`escolhido: ${String(countryValue ?? '—')}`} value={country.value} parts={{ input: country.parts.input, listbox: country.parts.listbox }} />}>
				<ComboboxView control={country} label="País" />
			</Showcase>
			<Showcase title="Listbox (seleção múltipla)" summary="Clique alterna; Shift estende; Ctrl+A seleciona tudo." inspector={<PartsInspector title={`${toppingsValue.length} selecionados`} value={toppings.value} parts={{ root: toppings.parts.root }} />}>
				<ListboxView control={toppings} label="Ingredientes" />
				<div className="row">
					<button className="btn" data-size="small" onClick={() => toppings.clearSelection()}>limpar</button>
				</div>
			</Showcase>
		</div>
	)
}
