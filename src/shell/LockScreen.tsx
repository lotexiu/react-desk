import { useEffect, useRef } from 'react'
import { LockOpen } from 'lucide-react'
import { useReactive, useFocusTrap } from '@lotexiu/react'
import { now } from '@lotexiu/atlas/core/clock'
import { locked, unlockScreen } from '@lotexiu/atlas/core/lock'

const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })
const dateFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

function LockPanel() {
	const time = useReactive(now)
	const panelReference = useRef<HTMLDivElement>(null)
	useFocusTrap(panelReference, true)
	useEffect(() => {
		const handleKey = (event: KeyboardEvent) => {
			if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
				event.preventDefault()
				unlockScreen()
			}
		}
		window.addEventListener('keydown', handleKey, true)
		return () => window.removeEventListener('keydown', handleKey, true)
	}, [])
	return (
		<div ref={panelReference} className="lock-screen" role="dialog" aria-modal="true" aria-label="Tela de bloqueio">
			<strong className="lock-time">{timeFormat.format(time)}</strong>
			<span className="lock-date">{dateFormat.format(time)}</span>
			<button type="button" className="btn" data-kind="primary" onClick={unlockScreen}><LockOpen size={16} aria-hidden /> Desbloquear</button>
			<span className="small">ou pressione Enter. É só demonstração: não há senha.</span>
		</div>
	)
}

export function LockScreen() {
	return useReactive(locked) ? <LockPanel /> : null
}
