import { useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Dialog, Popover } from '@lotexiu/typescript'
import { useFloating, useFocusTrap, useLayer, useOutsidePointer, usePart, useReactive } from '@lotexiu/react'

export function DialogView({ control, title, description, width = 360, actions }: { control: Dialog; title: string; description?: string; width?: number | string; actions: ReactNode }) {
	const backdrop = usePart(() => control.parts.backdrop(), [control])
	const content = usePart(() => control.parts.content(), [control])
	const titlePart = usePart(() => control.parts.title(), [control])
	const descriptionPart = usePart(() => control.parts.description(), [control])
	const open = useReactive(control.value)
	const panelReference = useRef<HTMLDivElement>(null)
	useFocusTrap(panelReference, open)
	useLayer(control, control.value)
	if (!open) return null
	return createPortal(
		<div {...backdrop} className="scrim" onPointerDown={(event) => { if (event.target === event.currentTarget) control.interactOutside() }}>
			<div {...content} ref={panelReference} className="card" style={{ width, background: 'var(--surface)', boxShadow: 'var(--window-shadow-active, 0 10px 30px rgba(0,0,0,.4))', outline: 'none' }} onKeyDown={control.keydown}>
				<strong {...titlePart}>{title}</strong>
				{description !== undefined && <span {...descriptionPart} className="muted small">{description}</span>}
				<div className="row" style={{ justifyContent: 'flex-end' }}>{actions}</div>
			</div>
		</div>,
		document.body
	)
}

export function PopoverView({ control, triggerLabel, triggerName, triggerClassName = 'btn', children }: { control: Popover; triggerLabel: ReactNode; triggerName?: string; triggerClassName?: string; children: ReactNode }) {
	const trigger = usePart(() => control.parts.trigger(), [control])
	const content = usePart(() => control.parts.content(), [control])
	const open = useReactive(control.value)
	const triggerReference = useRef<HTMLButtonElement>(null)
	const contentReference = useRef<HTMLDivElement>(null)
	const position = useFloating(control, triggerReference, contentReference)
	useOutsidePointer([triggerReference, contentReference], control.interactOutside, open)
	useLayer(control, control.value)
	return (
		<>
			<button type="button" {...trigger} ref={triggerReference} className={triggerClassName} aria-label={triggerName} title={triggerName} onClick={control.toggle} onKeyDown={control.keydown}>{triggerLabel}</button>
			{open && createPortal(
				<div {...content} ref={contentReference} className="popup" style={{ left: position?.x ?? 0, top: position?.y ?? 0, visibility: position === undefined ? 'hidden' : 'visible' }} onKeyDown={control.keydown}>
					{children}
				</div>,
				document.body
			)}
		</>
	)
}
