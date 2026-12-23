import { useState } from 'react'
import { PlainDate } from '@lotexiu/typescript'
import type { TIsoWeekday } from '@lotexiu/typescript'
import { PageHeader } from '../../ui/page-header'
import { MonthGrid } from '../../ui/month-grid'
import { WEEKDAY_NAMES } from '@lotexiu/atlas/ui/weekday-names'

const WEEK_STARTS: readonly { readonly value: TIsoWeekday; readonly label: string }[] = [{ value: 1, label: 'Segunda' }, { value: 7, label: 'Domingo' }]

export function CalendarLab() {
	const today = PlainDate.today()
	const [visible, setVisible] = useState(today.with({ day: 1 }))
	const [selected, setSelected] = useState<PlainDate>(today)
	const [rangeEnd, setRangeEnd] = useState<PlainDate | undefined>(undefined)
	const [weekStart, setWeekStart] = useState<TIsoWeekday>(1)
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
					<MonthGrid visible={visible} today={today} selected={selected} weekStart={weekStart} range={rangeStart === undefined || rangeFinish === undefined ? undefined : [rangeStart, rangeFinish]} onVisibleChange={setVisible} onChoose={choose} />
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
