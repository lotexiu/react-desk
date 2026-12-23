import { useEffect, useMemo } from 'react'
import { Bell, BellOff, X } from 'lucide-react'
import { Popover, Switch } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { clearNotifications, dismissToast, doNotDisturb, markNotificationsRead, notificationHistory, toasts, unreadNotifications } from '@lotexiu/atlas/core/notifications'
import type { TPanelPosition } from '@lotexiu/atlas/core/panel'
import { panelPosition } from '@lotexiu/atlas/core/panel'
import { SwitchView } from '../ui/controls'
import { PopoverView } from '../ui/overlay-controls'

const PLACEMENTS = { bottom: 'top-end', top: 'bottom-end', left: 'right-end', right: 'left-end' } as const

const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

export function NotificationToasts() {
	const shown = useReactive(toasts)
	const position = useReactive(panelPosition) as TPanelPosition
	return (
		<div className="toasts" data-corner={position === 'top' ? 'bottom' : 'top'} data-side={position === 'right' ? 'left' : 'right'} role="status" aria-live="polite">
			{shown.map((toast) => (
				<div key={toast.id} className="popup toast">
					<div className="row" style={{ flexWrap: 'nowrap' }}>
						<strong className="grow small">{toast.title}</strong>
						<button type="button" className="window-button" aria-label="Dispensar notificação" onClick={() => dismissToast(toast.id)}><X size={14} aria-hidden /></button>
					</div>
					<p className="small muted">{toast.body}</p>
				</div>
			))}
		</div>
	)
}

function HistoryList() {
	const history = useReactive(notificationHistory)
	const silence = useMemo(() => new Switch({ value: doNotDisturb }), [])
	return (
		<div className="notification-history">
			<div className="row"><span className="small grow">Não perturbe</span><SwitchView control={silence} label="Não perturbe" /></div>
			{history.length === 0 && <p className="muted small">Nenhuma notificação.</p>}
			{history.map((notification) => (
				<div key={notification.id} className="card">
					<div className="row">
						<strong className="grow small">{notification.title}</strong>
						<span className="muted small">{timeFormat.format(notification.time)}</span>
					</div>
					<p className="small muted">{notification.body}</p>
				</div>
			))}
			{history.length > 0 && <button type="button" className="btn" data-size="small" onClick={clearNotifications}>Limpar</button>}
		</div>
	)
}

export function NotificationBell({ position }: { position: TPanelPosition }) {
	const control = useMemo(() => new Popover({ placement: PLACEMENTS[position], offset: 10 }), [position])
	const unread = useReactive(unreadNotifications)
	const history = useReactive(notificationHistory)
	const open = useReactive(control.value)
	const silent = useReactive(doNotDisturb)
	useEffect(() => {
		if (open && history.length > 0) markNotificationsRead()
	}, [open, history])
	return (
		<PopoverView
			control={control}
			triggerName="Notificações"
			triggerClassName="btn notification-bell"
			triggerLabel={<>{silent ? <BellOff size={16} aria-hidden /> : <Bell size={16} aria-hidden />}{unread > 0 && <span className="badge">{unread}</span>}</>}
		>
			<HistoryList />
		</PopoverView>
	)
}
