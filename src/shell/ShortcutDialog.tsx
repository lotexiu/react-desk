import { useMemo } from 'react'
import { Select, signal, TextField } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { shortcutDialog } from '@lotexiu/atlas/core/shortcut-dialog'
import { addShortcut } from '@lotexiu/atlas/core/shortcuts'
import { deskArea } from '@lotexiu/atlas/core/viewport'
import { APP_BY_ID, appList } from '@lotexiu/atlas/apps/registry'
import { SelectView } from '../ui/choice-controls'
import { DialogView } from '../ui/overlay-controls'
import { TextFieldView } from '../ui/text-controls'

const LINK_TARGET = 'link'

function isWebAddress(text: string): boolean {
	try {
		return ['http:', 'https:'].includes(new URL(text).protocol)
	} catch {
		return false
	}
}

export function ShortcutDialog() {
	const target = useMemo(() => signal<string | undefined>(LINK_TARGET), [])
	const apps = useReactive(appList)
	const select = useMemo(() => new Select<unknown, string>({ items: [{ value: LINK_TARGET, label: 'Um endereço da web' }, ...apps.map((app) => ({ value: app.id, label: app.title }))], value: target }), [apps, target])
	const address = useMemo(() => new TextField<unknown>({ validators: [(text) => (text === '' || isWebAddress(text) ? undefined : 'Use um endereço http ou https')] }), [])
	const name = useMemo(() => new TextField<unknown>({ maxLength: 28 }), [])
	const chosen = useReactive(target)
	const addressText = useReactive(address.value)
	const nameText = useReactive(name.value)
	const isLink = chosen === LINK_TARGET
	const ready = isLink ? isWebAddress(addressText) : chosen !== undefined
	const create = () => {
		const app = chosen === undefined ? undefined : APP_BY_ID.get(chosen)
		if (isLink) addShortcut({ url: addressText, label: nameText.trim() || new URL(addressText).hostname }, deskArea())
		else if (app !== undefined) addShortcut({ appId: app.id, label: nameText.trim() || app.title }, deskArea())
		shortcutDialog.hide()
	}
	return (
		<DialogView
			control={shortcutDialog}
			title="Novo atalho"
			description="Aponte para um aplicativo da mesa ou para um endereço da web."
			actions={
				<div className="grid" style={{ gap: 8, width: '100%' }}>
					<SelectView control={select} label="Destino do atalho" />
					{isLink && <TextFieldView control={address} label="Endereço" placeholder="https://…" />}
					<TextFieldView control={name} label="Nome" placeholder="Nome (opcional)" />
					<div className="row" style={{ justifyContent: 'flex-end' }}>
						<button type="button" className="btn" onClick={shortcutDialog.hide}>Cancelar</button>
						<button type="button" className="btn" data-kind="primary" disabled={!ready} onClick={create}>Criar</button>
					</div>
				</div>
			}
		/>
	)
}
