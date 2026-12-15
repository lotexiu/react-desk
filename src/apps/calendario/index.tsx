import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CalendarUtils, PlainDate } from '@lotexiu/typescript'
import type { TIsoWeekday } from '@lotexiu/typescript'
import { PageHeader } from '../../ui/page-header'

const MONTH_NAMES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const WEEKDAY_NAMES: Readonly<Record<TIsoWeekday, string>> = { 1: 'seg', 2: 'ter', 3: 'qua', 4: 'qui', 5: 'sex', 6: 'sáb', 7: 'dom' }
const WEEK_STARTS: readonly { readonly value: TIsoWeekday; readonly label: string }[] = [{ value: 1, label: 'Segunda' }, { value: 7, label: 'Domingo' }]

export function CalendarLab() {
	const today = PlainDate.today()
	const [visible, setVisible] = useState(today.with({ day: 1 }))
	const [selected, setSelected] = useState<PlainDate>(today)
	const [rangeEnd, setRangeEnd] = useState<PlainDate | undefined>(undefined)
	const [weekStart, setWeekStart] = useState<TIsoWeekday>(1)
	const cells = CalendarUtils.month(visible.year, visible.month, { weekStart })
	const rangeStart = rangeEnd === undefined ? undefined : PlainDate.compare(selected, rangeEnd) <= 0 ? selected : rangeEnd
	const rangeFinish = rangeEnd === undefined ? undefined : PlainDate.compare(selected, rangeEnd) <= 0 ? rangeEnd : selected

	const choose = (date: PlainDate, extend: boolean) => {
		if (extend) setRangeEnd(date)
		else {
			setSelected(date)
			setRangeEnd(undefined)
		}
	}

	return (
		<div className="page">
			<PageHeader title="Calendário" summary="A grade vem de CalendarUtils.month e as contas de PlainDate: datas exatas, sem fuso. Clique escolhe um dia; Shift + clique escolhe um intervalo." />
			<div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1fr)', alignItems: 'start' }}>
				<div className="card">
					<div className="row" style={{ justifyContent: 'space-between' }}>
						<button className="btn" data-size="small" data-icon aria-label="Mês anterior" onClick={() => setVisible(visible.subtract({ months: 1 }))}><ChevronLeft size={14} /></button>
						<strong>{MONTH_NAMES[visible.month - 1]} de {visible.year}</strong>
						<button className="btn" data-size="small" data-icon aria-label="Próximo mês" onClick={() => setVisible(visible.add({ months: 1 }))}><ChevronRight size={14} /></button>
					</div>
					<div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }} role="grid" aria-label="Dias do mês">
						{CalendarUtils.weekdays(weekStart).map((weekday) => <span key={weekday} className="small muted" style={{ textAlign: 'center' }}>{WEEKDAY_NAMES[weekday]}</span>)}
						{cells.map(({ date, inMonth }) => {
							const isSelected = date.equals(selected)
							const isToday = date.equals(today)
							const inRange = rangeStart !== undefined && rangeFinish !== undefined && CalendarUtils.inRange(date, rangeStart, rangeFinish)
							return (
								<button key={date.toString()} type="button" role="gridcell" aria-selected={isSelected} className="btn" data-size="small" data-kind={isSelected ? 'primary' : undefined} style={{ opacity: inMonth ? 1 : 0.4, background: inRange && !isSelected ? 'var(--accent-soft)' : undefined, borderColor: isToday ? 'var(--accent)' : undefined, padding: 0 }} onClick={(event) => choose(date, event.shiftKey)}>
									{date.day}
								</button>
							)
						})}
					</div>
					<div className="row">
						<button className="btn" data-size="small" onClick={() => { setVisible(today.with({ day: 1 })); choose(today, false) }}>Hoje</button>
						<span className="small muted">semana começa em</span>
						{WEEK_STARTS.map((option) => <button key={option.value} className="btn" data-size="small" data-kind={weekStart === option.value ? 'primary' : undefined} onClick={() => setWeekStart(option.value)}>{option.label}</button>)}
					</div>
				</div>
				<div className="card">
					<h3>Dia escolhido</h3>
					<strong>{selected.toString()}</strong>
					<div className="grid small" style={{ gap: 4 }}>
						<span>dia da semana: <span className="mono">{WEEKDAY_NAMES[selected.dayOfWeek]}</span></span>
						<span>dia do ano: <span className="mono">{selected.dayOfYear}</span> de <span className="mono">{selected.daysInYear}</span></span>
						<span>dias no mês: <span className="mono">{selected.daysInMonth}</span></span>
						<span>ano bissexto: <span className="mono">{selected.inLeapYear ? 'sim' : 'não'}</span></span>
						<span>faltam para hoje: <span className="mono">{selected.daysUntil(today)}</span> dias</span>
						<span>daqui a 1 mês: <span className="mono">{selected.add({ months: 1 }).toString()}</span></span>
						<span>daqui a 100 dias: <span className="mono">{selected.add({ days: 100 }).toString()}</span></span>
						{rangeStart !== undefined && rangeFinish !== undefined && <span>intervalo: <span className="mono">{rangeStart.daysUntil(rangeFinish) + 1}</span> dias</span>}
					</div>
				</div>
			</div>
			<pre className="code">{`const celulas = CalendarUtils.month(2026, 12, { weekStart: 1 })\nconst hoje = PlainDate.today()\nhoje.add({ months: 1 }).toString()`}</pre>
		</div>
	)
}
