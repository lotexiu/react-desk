import { RotateCcw } from 'lucide-react'
import { useReactive } from '@lotexiu/react'
import { askReset, chosenReset, confirmReset, RESET_CHOICES, resetDialog } from '@lotexiu/atlas/apps/configuracoes/factory-reset'
import { DialogView } from '../../ui/overlay-controls'

export function ResetCard() {
	const chosen = useReactive(chosenReset)
	return (
		<div className="card" data-settings="reset">
			<h3>Restauração de fábrica</h3>
			{RESET_CHOICES.map((choice) => (
				<div key={choice.kind} className="row">
					<p className="muted small grow">{choice.summary}</p>
					<button type="button" className="btn" data-kind={choice.kind === 'everything' ? 'danger' : undefined} onClick={() => askReset(choice)}><RotateCcw size={16} aria-hidden /> {choice.label}</button>
				</div>
			))}
			<DialogView
				control={resetDialog}
				title={`${chosen.label}?`}
				description={chosen.description}
				actions={<><button type="button" className="btn" onClick={() => resetDialog.hide()}>Cancelar</button><button type="button" className="btn" data-kind="danger" onClick={confirmReset}>{chosen.confirm}</button></>}
			/>
		</div>
	)
}
