import { useMemo, useState } from 'react'
import { Duration, PlainTime, TextField } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { TextFieldView } from '../../../ui/text-controls'

const LEGS = [
	{ id: 'flight', label: 'Voo', minutes: 135 },
	{ id: 'connection', label: 'Conexão', minutes: 50 },
	{ id: 'bus', label: 'Ônibus até o centro', minutes: 95 },
]

const clockText = (time: PlainTime) => time.toString().slice(0, 5)

const spanText = (duration: Duration) => `${Math.floor(duration.total('hours'))}h ${String(duration.total('minutes') % 60).padStart(2, '0')}min`

export function TravelPage() {
	const departure = useMemo(() => {
		const field = new TextField<unknown>({ mask: 'time-hm' })
		field.input('2130')
		return field
	}, [])
	const departureText = useReactive(departure.value)
	const [skipped, setSkipped] = useState<readonly string[]>([])
	const start = PlainTime.tryParse(departureText)
	const legs = LEGS.filter((leg) => !skipped.includes(leg.id))
	const schedule = legs.map((leg, index) => {
		const before = Duration.from({ minutes: legs.slice(0, index).reduce((sum, previous) => sum + previous.minutes, 0) })
		return { ...leg, from: start?.add(before), to: start?.add(before.add({ minutes: leg.minutes })) }
	})
	const total = Duration.from({ minutes: legs.reduce((sum, leg) => sum + leg.minutes, 0) })
	return (
		<div className="grid">
			<h2>Horários de viagem</h2>
			<div className="card">
				<span className="small">Saída</span>
				<TextFieldView control={departure} label="Horário de saída" placeholder="hh:mm" />
				<div className="row">
					{LEGS.map((leg) => (
						<button key={leg.id} type="button" className="btn" data-size="small" data-kind={skipped.includes(leg.id) ? undefined : 'primary'} aria-pressed={!skipped.includes(leg.id)} onClick={() => setSkipped((current) => (current.includes(leg.id) ? current.filter((id) => id !== leg.id) : [...current, leg.id]))}>
							{leg.label}
						</button>
					))}
				</div>
			</div>
			{schedule.map((leg) => (
				<div key={leg.id} className="card row">
					<strong className="grow">{leg.label}</strong>
					<span className="mono">{leg.from === undefined || leg.to === undefined ? '—' : `${clockText(leg.from)} → ${clockText(leg.to)}`}</span>
				</div>
			))}
			<p>Tempo total: <strong>{spanText(total)}</strong>{start !== undefined && <> · chegada às <strong>{clockText(start.add(total))}</strong></>}</p>
		</div>
	)
}
