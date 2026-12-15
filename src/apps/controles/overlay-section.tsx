import { useMemo } from 'react'
import { Dialog, Popover } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { DialogView, PopoverView } from '../../ui/overlay-controls'
import { PartsInspector } from '../../ui/parts-inspector'
import { Showcase } from './Showcase'

export function OverlaySection() {
	const confirmation = useMemo(() => new Dialog({ role: 'alertdialog' }), [])
	const note = useMemo(() => new Dialog({}), [])
	const details = useMemo(() => new Popover({ placement: 'bottom-start', offset: 8 }), [])
	const reason = useReactive(confirmation.lastDismiss)
	return (
		<div className="grid">
			<Showcase title="Dialog modal" summary="Prende o foco com FocusUtils.trap, fecha com Escape ou clique fora e devolve o foco ao gatilho." inspector={<PartsInspector title="parts" value={confirmation.value} parts={{ trigger: confirmation.parts.trigger, content: confirmation.parts.content }} />}>
				<div className="row">
					<button className="btn" data-kind="danger" onClick={confirmation.show}>Excluir tudo…</button>
					<button className="btn" onClick={note.show}>Abrir nota</button>
				</div>
				<span className="small muted">último motivo de fechamento: {String(reason ?? '—')}</span>
				<DialogView control={confirmation} title="Excluir tudo?" description="Esta ação não pode ser desfeita." actions={<><button className="btn" onClick={confirmation.hide}>Cancelar</button><button className="btn" data-kind="primary" onClick={confirmation.hide}>Excluir</button></>} />
				<DialogView control={note} title="Uma nota" description="Dialogs normais também prendem o foco. Tente apertar Tab várias vezes." actions={<button className="btn" data-kind="primary" onClick={note.hide}>Entendi</button>} />
			</Showcase>
			<Showcase title="Popover" summary="Flutuante ancorado ao botão. PositionUtils inverte o lado quando falta espaço e reposiciona ao rolar ou redimensionar." inspector={<PartsInspector title="parts" value={details.value} parts={{ trigger: details.parts.trigger }} />}>
				<div className="row">
					<PopoverView control={details} triggerLabel="Mostrar detalhes">
						<div style={{ padding: 8, maxWidth: 220 }}>
							<strong>Posição automática</strong>
							<p className="muted small">Arraste a janela até a borda da tela e abra de novo: o lado se ajusta.</p>
						</div>
					</PopoverView>
				</div>
			</Showcase>
		</div>
	)
}
