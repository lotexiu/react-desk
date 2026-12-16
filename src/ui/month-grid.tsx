import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CalendarUtils } from '@lotexiu/typescript'
import type { PlainDate, TIsoWeekday } from '@lotexiu/typescript'

const MONTH_NAMES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export const WEEKDAY_NAMES: Readonly<Record<TIsoWeekday, string>> = { 1: 'seg', 2: 'ter', 3: 'qua', 4: 'qui', 5: 'sex', 6: 'sáb', 7: 'dom' }

type TMonthGridProps = {
	readonly visible: PlainDate
	readonly today: PlainDate
	readonly selected: PlainDate
	readonly weekStart: TIsoWeekday
	readonly range?: readonly [PlainDate, PlainDate]
	readonly onVisibleChange: (visible: PlainDate) => void
	readonly onChoose: (date: PlainDate, extend: boolean) => void
}

export function MonthGrid({ visible, today, selected, weekStart, range, onVisibleChange, onChoose }: TMonthGridProps) {
	const cells = CalendarUtils.month(visible.year, visible.month, { weekStart })
	return (
		<>
			<div className="row" style={{ justifyContent: 'space-between' }}>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Mês anterior" onClick={() => onVisibleChange(visible.subtract({ months: 1 }))}><ChevronLeft size={14} /></button>
				<strong>{MONTH_NAMES[visible.month - 1]} de {visible.year}</strong>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Próximo mês" onClick={() => onVisibleChange(visible.add({ months: 1 }))}><ChevronRight size={14} /></button>
			</div>
			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }} role="grid" aria-label="Dias do mês">
				{CalendarUtils.weekdays(weekStart).map((weekday) => <span key={weekday} className="small muted" style={{ textAlign: 'center' }}>{WEEKDAY_NAMES[weekday]}</span>)}
				{cells.map(({ date, inMonth }) => {
					const isSelected = date.equals(selected)
					const inRange = range !== undefined && CalendarUtils.inRange(date, range[0], range[1])
					return (
						<button key={date.toString()} type="button" role="gridcell" aria-selected={isSelected} className="btn" data-size="small" data-kind={isSelected ? 'primary' : undefined} style={{ opacity: inMonth ? 1 : 0.4, background: inRange && !isSelected ? 'var(--accent-soft)' : undefined, borderColor: date.equals(today) ? 'var(--accent)' : undefined, padding: 0 }} onClick={(event) => onChoose(date, event.shiftKey)}>
							{date.day}
						</button>
					)
				})}
			</div>
		</>
	)
}
