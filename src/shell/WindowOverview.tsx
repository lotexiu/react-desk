import { useReactive, useTracked } from '@lotexiu/react'
import { WORKSPACES, windowDesk } from '@lotexiu/atlas/core/desk'
import { chooseFromOverview, openWorkspaceFromOverview, overviewDialog } from '@lotexiu/atlas/shell/overview'
import { DialogView } from '../ui/overlay-controls'
import { WindowCard } from '../ui/window-card'

function OverviewArea({ workspace }: { workspace: string }) {
	const windows = useTracked(() => windowDesk.windowsIn(workspace), [workspace])
	const current = useReactive(windowDesk.workspace) === workspace
	const active = useReactive(windowDesk.active)
	return (
		<section aria-label={`Área ${workspace}`}>
			<button type="button" className="btn" data-size="small" data-kind={current ? 'primary' : undefined} onClick={() => openWorkspaceFromOverview(workspace)}>Área {workspace}</button>
			<div className="overview-windows">
				{windows.map((managed) => <WindowCard key={managed.id} managed={managed} chosen={managed.id === active?.id} choose={() => chooseFromOverview(managed.id)} />)}
				{windows.length === 0 && <span className="muted small">Nenhuma janela.</span>}
			</div>
		</section>
	)
}

export function WindowOverview() {
	return (
		<DialogView
			control={overviewDialog}
			title="Visão geral das janelas"
			description="Clique para ir até a janela; o botão direito abre as ações dela."
			width="min(880px, 92vw)"
			actions={
				<div className="overview-areas" style={{ width: '100%' }}>
					{WORKSPACES.map((workspace) => <OverviewArea key={workspace} workspace={workspace} />)}
				</div>
			}
		/>
	)
}
