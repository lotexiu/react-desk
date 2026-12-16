import { createElement } from 'react'
import { AppWindow } from 'lucide-react'
import { desk } from '../../core/desk'
import { notify } from '../../core/notifications'
import { shortcuts } from '../../core/shortcuts'
import type { TAppDefinition } from '../../core/types'
import { registerApps, unregisterApp } from '../registry'
import { userApps } from './store'
import type { TUserApp } from './store'
import { UserAppWindow } from './user-app-window'

const definitionOf = (app: TUserApp): TAppDefinition => ({
	id: app.id,
	title: app.name,
	summary: 'App criado por você no Criador de apps.',
	category: 'meus',
	icon: AppWindow,
	size: { width: 480, height: 440 },
	libraries: [],
	helpTopic: 'criador',
	component: () => createElement(UserAppWindow, { id: app.id }),
})

export function registerUserApps() {
	registerApps(userApps().map(definitionOf))
}

export function saveUserApp(app: TUserApp) {
	const others = userApps().filter((candidate) => candidate.id !== app.id)
	const renamed = userApps().find((candidate) => candidate.id === app.id)?.name !== app.name
	userApps.set([...others, app])
	if (!renamed) return
	notify('App salvo', `${app.name} agora está no menu iniciar.`)
	if (desk.get(app.id) !== undefined) desk.close(app.id)
	unregisterApp(app.id)
	registerApps([definitionOf(app)])
	shortcuts.set(shortcuts().map((shortcut) => (shortcut.appId === app.id ? { ...shortcut, label: app.name } : shortcut)))
}

export function removeUserApp(id: string) {
	if (desk.get(id) !== undefined) desk.close(id)
	shortcuts.set(shortcuts().filter((shortcut) => shortcut.appId !== id))
	userApps.set(userApps().filter((candidate) => candidate.id !== id))
	unregisterApp(id)
}
