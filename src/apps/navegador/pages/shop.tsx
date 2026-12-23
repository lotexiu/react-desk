import { useMemo, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { cep, detectPersonOrCompany, phone, UF_LIST } from '@lotexiu/br'
import { IdUtils, Select, signal, TextField } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { notify } from '@lotexiu/atlas/core/notifications'
import { SelectView } from '../../../ui/choice-controls'
import { TextFieldView } from '../../../ui/text-controls'

const PRODUCTS = [
	{ id: 'mug', name: 'Caneca do signal', price: 39.9 },
	{ id: 'shirt', name: 'Camiseta headless', price: 79.5 },
	{ id: 'sticker', name: 'Cartela de adesivos', price: 12 },
]

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

const EXAMPLE = { name: 'Pessoa de Exemplo', document: '529.982.247-25', phone: '11900000000', postalCode: '01001000', state: 'SP' }

export function ShopPage() {
	const [cart, setCart] = useState<Readonly<Record<string, number>>>({})
	const [order, setOrder] = useState<string | null>(null)
	const name = useMemo(() => new TextField<unknown>({ required: true, maxLength: 60 }), [])
	const identity = useMemo(() => new TextField<unknown>({ maxLength: 18, validators: [(text) => (text === '' || detectPersonOrCompany(text)?.isValid(text) === true ? undefined : 'CPF ou CNPJ inválido')] }), [])
	const telephone = useMemo(() => new TextField<unknown>({ mask: '(00) 00000-0000', validators: [(text) => (text === '' || phone.isValid(text) ? undefined : 'Telefone ou DDD inválido')] }), [])
	const postalCode = useMemo(() => new TextField<unknown>({ mask: '00000-000', validators: [(text) => (text === '' || cep.isValid(text) ? undefined : 'CEP incompleto')] }), [])
	const stateValue = useMemo(() => signal<string | undefined>(undefined), [])
	const state = useMemo(() => new Select<unknown, string>({ items: UF_LIST.map((code) => ({ value: code, label: code })), value: stateValue }), [stateValue])
	const nameText = useReactive(name.value)
	const identityText = useReactive(identity.value)
	const telephoneText = useReactive(telephone.value)
	const postalCodeText = useReactive(postalCode.value)
	const chosenState = useReactive(stateValue)

	const total = PRODUCTS.reduce((sum, product) => sum + product.price * (cart[product.id] ?? 0), 0)
	const ready = total > 0 && nameText.trim() !== '' && detectPersonOrCompany(identityText)?.isValid(identityText) === true && phone.isValid(telephoneText) && cep.isValid(postalCodeText) && chosenState !== undefined
	const change = (id: string, amount: number) => {
		setOrder(null)
		setCart((current) => ({ ...current, [id]: Math.max(0, (current[id] ?? 0) + amount) }))
	}
	const buy = () => {
		const id = IdUtils.short({ size: 8 })
		setOrder(id)
		notify('Loja Fictícia', `Pedido de mentira ${id} confirmado.`)
	}
	const fill = () => {
		name.input(EXAMPLE.name)
		identity.input(EXAMPLE.document)
		telephone.input(EXAMPLE.phone)
		postalCode.input(EXAMPLE.postalCode)
		stateValue.set(EXAMPLE.state)
	}

	return (
		<div className="grid">
			<h2>Loja Fictícia</h2>
			<p className="muted small">Nada é vendido, enviado ou guardado: é só a validação dos campos no seu navegador.</p>
			<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
				{PRODUCTS.map((product) => (
					<div key={product.id} className="card">
						<strong>{product.name}</strong>
						<span className="muted small">{currency.format(product.price)}</span>
						<div className="row">
							<button type="button" className="btn" data-size="small" aria-label={`Tirar ${product.name}`} disabled={(cart[product.id] ?? 0) === 0} onClick={() => change(product.id, -1)}><Minus size={14} aria-hidden /></button>
							<span className="mono">{cart[product.id] ?? 0}</span>
							<button type="button" className="btn" data-size="small" aria-label={`Adicionar ${product.name}`} onClick={() => change(product.id, 1)}><Plus size={14} aria-hidden /></button>
						</div>
					</div>
				))}
			</div>
			<div className="card">
				<h3>Entrega · total {currency.format(total)}</h3>
				<TextFieldView control={name} label="Nome" placeholder="Nome" />
				<TextFieldView control={identity} label="CPF ou CNPJ" placeholder="CPF ou CNPJ" />
				<TextFieldView control={telephone} label="Telefone" placeholder="Telefone" />
				<TextFieldView control={postalCode} label="CEP" placeholder="CEP" />
				<SelectView control={state} label="UF" placeholder="UF" />
				<div className="row">
					<button type="button" className="btn" onClick={fill}>Dados de exemplo</button>
					<button type="button" className="btn" data-kind="primary" disabled={!ready} onClick={buy}>Fazer pedido</button>
				</div>
				{order !== null && <p role="status">Pedido de mentira <strong className="mono">{order}</strong> confirmado.</p>}
			</div>
		</div>
	)
}
