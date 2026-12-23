import { useReactive } from '@lotexiu/react'
import { AppSandbox } from './sandbox'
import { userApps } from '@lotexiu/atlas/apps/criador/store'

export function UserAppWindow({ id }: { id: string }) {
	const app = useReactive(userApps).find((candidate) => candidate.id === id)
	if (app === undefined) return <div className="page"><p className="muted">Este app foi excluído.</p></div>
	return <AppSandbox source={app} title={app.name} />
}
