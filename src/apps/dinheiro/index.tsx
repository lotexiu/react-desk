import { useMemo, useState } from 'react'
import { Decimal } from '@lotexiu/typescript'
import { PageHeader } from '../../ui/page-header'

type TLine = { readonly name: string; readonly price: string; readonly quantity: number }

const INITIAL_LINES: readonly TLine[] = [{ name: 'Caderno', price: '19.90', quantity: 3 }, { name: 'Caneta', price: '4.35', quantity: 10 }, { name: 'Mochila', price: '129.99', quantity: 1 }, { name: 'Régua', price: '0.10', quantity: 3 }]
const MONEY_SCALE = 2
const PEOPLE = ['Ana', 'Bruno', 'Carla']
const CURRENCY = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

const readAmount = (text: string) => {
	const amount = Decimal.tryParse(text.trim().replace(',', '.'))
	return amount === undefined || amount.lessThan(0) ? undefined : amount
}

const money = (amount: Decimal) => CURRENCY.format(amount.toNumber())

export function MoneyLab() {
	const [lines, setLines] = useState<readonly TLine[]>(INITIAL_LINES)
	const [discount, setDiscount] = useState('7.5')
	const invalidPrices = lines.filter((line) => readAmount(line.price) === undefined).map((line) => line.name)
	const invalidDiscount = readAmount(discount) === undefined
	const result = useMemo(() => {
		const exactSubtotal = Decimal.sum(lines.map((line) => (readAmount(line.price) ?? Decimal.from(0)).multiply(line.quantity)))
		const percentage = readAmount(discount) ?? Decimal.from(0)
		const exactDiscount = exactSubtotal.multiply(percentage).divide(100, MONEY_SCALE + 2)
		const exactTotal = exactSubtotal.subtract(exactDiscount).toScale(MONEY_SCALE)
		const floatOf = (text: string) => readAmount(text)?.toNumber() ?? 0
		const floatSubtotal = lines.reduce((sum, line) => sum + floatOf(line.price) * line.quantity, 0)
		const floatTotal = floatSubtotal - (floatSubtotal * floatOf(discount)) / 100
		const shares = Decimal.allocate(exactTotal, PEOPLE.map(() => 1), MONEY_SCALE)
		return { exactSubtotal, exactDiscount, exactTotal, floatTotal, shares }
	}, [lines, discount])
	return (
		<div className="page">
			<PageHeader title="Dinheiro exato" summary="O número comum do JavaScript erra contas simples (0,1 + 0,2). O Decimal calcula em base 10, com arredondamento explícito e divisão sem perder centavos." />
			<div className="card">
				{lines.map((line, index) => (
					<div key={line.name} className="row" style={{ gap: 8 }}>
						<span className="grow">{line.name}</span>
						<input className="field" style={{ width: 90, borderColor: readAmount(line.price) === undefined ? 'var(--danger)' : undefined }} inputMode="decimal" aria-invalid={readAmount(line.price) === undefined} aria-label={`Preço de ${line.name}`} value={line.price} onChange={(event) => setLines(lines.map((candidate, position) => (position === index ? { ...candidate, price: event.target.value } : candidate)))} />
						<span className="muted small">×</span>
						<input className="field" style={{ width: 60 }} aria-label={`Quantidade de ${line.name}`} inputMode="numeric" value={line.quantity} onChange={(event) => setLines(lines.map((candidate, position) => (position === index ? { ...candidate, quantity: Math.max(0, Math.trunc(Number(event.target.value) || 0)) } : candidate)))} />
					</div>
				))}
				<label className="row small"><span style={{ width: 120 }}>Desconto (%)</span><input className="field" style={{ width: 90, borderColor: invalidDiscount ? 'var(--danger)' : undefined }} inputMode="decimal" aria-invalid={invalidDiscount} value={discount} onChange={(event) => setDiscount(event.target.value)} aria-label="Desconto em porcentagem" /></label>
				{(invalidPrices.length > 0 || invalidDiscount) && (
					<p className="small" role="alert" style={{ color: 'var(--danger)' }}>
						{invalidPrices.length > 0 && `Preço inválido em ${invalidPrices.join(', ')}: entra como zero. `}
						{invalidDiscount && 'Desconto inválido: entra como zero.'}
					</p>
				)}
			</div>
			<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
				<div className="card stat"><span className="muted small">Decimal (exato)</span><strong className="mono">{money(result.exactTotal)}</strong></div>
				<div className="card stat"><span className="muted small">Number (ponto flutuante)</span><strong className="mono">R$ {result.floatTotal}</strong></div>
				<div className="card stat"><span className="muted small">Subtotal / desconto</span><strong className="mono" style={{ fontSize: 15 }}>{money(result.exactSubtotal)} / {money(result.exactDiscount)}</strong></div>
			</div>
			<div className="card">
				<h3>Dividir a conta em {PEOPLE.length} sem perder centavo (Decimal.allocate)</h3>
				<div className="row">{result.shares.map((share, index) => <span key={PEOPLE[index]} className="badge">{PEOPLE[index]}: {money(share)}</span>)}<span className="badge" data-tone="success">soma: {money(Decimal.sum(result.shares))}</span></div>
			</div>
			<pre className="code">{`Decimal.parse('0.1').add('0.2').toString()   // "0.3"\n0.1 + 0.2                                   // 0.30000000000000004\nDecimal.allocate(total, [1, 1, 1], 2)`}</pre>
		</div>
	)
}
