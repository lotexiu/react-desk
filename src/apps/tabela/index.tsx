import { useMemo } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Download, Search, X } from 'lucide-react'
import { useReactive, useTracked } from '@lotexiu/react'
import { COLUMNS, createTable, STATUS_TONES, textOfCell } from '@lotexiu/atlas/apps/tabela/state'
import type { TTable } from '@lotexiu/atlas/apps/tabela/state'
import type { TOrder } from '@lotexiu/atlas/apps/tabela/orders'
import { SelectView } from '../../ui/choice-controls'
import { PaginationView } from '../../ui/navigation-controls'

const SORT_ICONS = { ascending: ArrowUp, descending: ArrowDown, none: ArrowUpDown }

function ColumnHeader({ table, column }: { table: TTable; column: (typeof COLUMNS)[number] }) {
	const sorting = useTracked(() => table.ariaSortOf(column.key), [table, column])
	const SortIcon = SORT_ICONS[sorting]
	return (
		<th aria-sort={sorting} data-alignment={column.alignment}>
			<button type="button" onClick={() => table.sortBy(column.key)}>{column.label} <SortIcon size={13} aria-hidden opacity={sorting === 'none' ? 0.35 : 1} /></button>
		</th>
	)
}

function OrderRow({ table, order }: { table: TTable; order: TOrder }) {
	const marked = useTracked(() => table.marked().includes(order.id), [table, order])
	return (
		<tr data-marked={marked} onClick={() => table.marked.toggle(order.id)}>
			<td className="orders-mark"><input type="checkbox" aria-label={`Marcar pedido ${order.id}`} checked={marked} onClick={(event) => event.stopPropagation()} onChange={() => table.marked.toggle(order.id)} /></td>
			{COLUMNS.map(({ key, alignment }) => <td key={key} data-alignment={alignment}>{key === 'status' ? <span className="badge" data-tone={STATUS_TONES[order.status]}>{order.status}</span> : textOfCell(order, key)}</td>)}
		</tr>
	)
}

export function OrdersTable() {
	const table = useMemo(() => createTable(), [])
	const query = useReactive(table.query)
	const rows = useReactive(table.rows)
	const pageMark = useReactive(table.pageMark)
	const summary = useReactive(table.summary)
	return (
		<div className="orders">
			<div className="row">
				<label className="search-field grow">
					<Search size={14} aria-hidden />
					<input className="field" type="search" placeholder="Cliente, UF, situação ou data" aria-label="Buscar pedidos" value={query} onChange={(event) => table.search(event.target.value)} />
				</label>
				<div style={{ width: 150 }}><SelectView control={table.pageSizes} label="Pedidos por página" /></div>
			</div>
			<div className="row" role="status">
				<span className="grow small"><strong>{summary.count}</strong> {summary.isSelection ? 'marcados' : 'pedidos'}, somando <strong>{summary.total}</strong></span>
				{summary.isSelection && <button type="button" className="btn" data-size="small" onClick={() => table.marked.clear()}><X size={14} aria-hidden /> Desmarcar</button>}
				<button type="button" className="btn" data-size="small" disabled={summary.count === 0} onClick={table.download}><Download size={14} aria-hidden /> Baixar CSV</button>
			</div>
			<div className="orders-scroll">
				<table>
					<thead>
						<tr>
							<th className="orders-mark"><input type="checkbox" aria-label="Marcar a página inteira" checked={pageMark === 'all'} ref={(element) => void (element !== null && (element.indeterminate = pageMark === 'some'))} onChange={table.togglePage} /></th>
							{COLUMNS.map((column) => <ColumnHeader key={column.key} table={table} column={column} />)}
						</tr>
					</thead>
					<tbody>{rows.map((order) => <OrderRow key={order.id} table={table} order={order} />)}</tbody>
				</table>
				{rows.length === 0 && <p className="empty">Nenhum pedido combina com “{query}”.</p>}
			</div>
			<PaginationView control={table.pages} label="Páginas de pedidos" />
		</div>
	)
}
