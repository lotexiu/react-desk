import { useMemo, useState } from 'react'
import { PlainDate, Popover } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { now } from '@lotexiu/atlas/core/clock'
import type { TPanelPosition } from '@lotexiu/atlas/core/panel'
import { openApp } from '@lotexiu/atlas/core/desk'
import { APP_BY_ID } from '@lotexiu/atlas/apps/registry'
import { MonthGrid } from '../ui/month-grid'
import { PopoverView } from '../ui/overlay-controls'

const PLACEMENTS = { bottom: 'top-end', top: 'bottom-end', left: 'right-end', right: 'left-end' } as const

const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
const shortTimeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })
const shortDateFormat = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })
const dateFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

function ClockLabel({ compact }: { compact: boolean }) {
	const time = useReactive(now)
	return (
		<span className="clock-label">
			<span>{(compact ? shortTimeFormat : timeFormat).format(time)}</span>
			<span className="muted">{shortDateFormat.format(time)}</span>
		</span>
	)
}

function CalendarCard() {
	const today = PlainDate.today()
	const [visible, setVisible] = useState(today.with({ day: 1 }))
	const [selected, setSelected] = useState<PlainDate>(today)
	const time = useReactive(now)
	const calendar = APP_BY_ID.get('calendario')
	return (
		<div className="calendar-popup">
			<strong style={{ fontSize: 28 }} className="mono">{timeFormat.format(time)}</strong>
			<span className="small muted">{dateFormat.format(time)}</span>
			<MonthGrid visible={visible} today={today} selected={selected} weekStart={7} onVisibleChange={setVisible} onChoose={setSelected} />
			<div className="row" style={{ justifyContent: 'space-between' }}>
				<button type="button" className="btn" data-size="small" onClick={() => { setVisible(today.with({ day: 1 })); setSelected(today) }}>Hoje</button>
				{calendar !== undefined && <button type="button" className="btn" data-size="small" onClick={() => openApp(calendar)}>Abrir calendário</button>}
			</div>
		</div>
	)
}

export function ClockPopup({ position }: { position: TPanelPosition }) {
	const control = useMemo(() => new Popover({ placement: PLACEMENTS[position], offset: 10 }), [position])
	const compact = position === 'left' || position === 'right'
	return (
		<PopoverView control={control} triggerName="Relógio e calendário" triggerClassName="task clock-button" triggerLabel={<ClockLabel compact={compact} />}>
			<CalendarCard />
		</PopoverView>
	)
}
