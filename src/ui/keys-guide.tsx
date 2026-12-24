import { useEffect } from 'react'
import { useReactive } from '@lotexiu/react'
import { customBindings, restoreBindings } from '@lotexiu/atlas/core/key-bindings'
import { keyProblem, keyQuery, recordingAction, shownKeyGroups, startRecording, leaveKeysGuide } from '@lotexiu/atlas/shell/key-shortcuts'
import type { TKeyRow } from '@lotexiu/atlas/shell/key-shortcuts'

function Combinations({ row }: { row: TKeyRow }) {
	return row.combinations.map((keys, index) => (
		<span key={keys.join(' ')} className="keys-combination">
			{index > 0 && <span className="muted">ou</span>}
			{keys.map((key) => <kbd key={key} className="kbd">{key}</kbd>)}
		</span>
	))
}

function KeyRow({ row, recording }: { row: TKeyRow; recording: boolean }) {
	return (
		<div className="keys-row" data-key-action={row.editable ? row.id : undefined}>
			<span>{row.title}</span>
			{row.editable ? (
				<button type="button" className="keys-edit" aria-pressed={recording} data-changed={row.changed ? '' : undefined} aria-label={`Trocar o atalho de ${row.title}`} onClick={() => startRecording(row.id)}>
					{recording ? 'Aperte as teclas…' : row.combinations.length === 0 ? <span className="muted">Definir</span> : <Combinations row={row} />}
				</button>
			) : <span className="keys-fixed"><Combinations row={row} /></span>}
		</div>
	)
}

export function KeysGuide({ focusSearch = false }: { focusSearch?: boolean }) {
	const groups = useReactive(shownKeyGroups)
	const query = useReactive(keyQuery)
	const recording = useReactive(recordingAction)
	const problem = useReactive(keyProblem)
	const changed = Object.keys(useReactive(customBindings)).length > 0
	useEffect(() => leaveKeysGuide, [])
	return (
		<div className="keys">
			<div className="keys-top">
				<input className="field" type="search" autoFocus={focusSearch} aria-label="Procurar atalho" placeholder="Procurar por ação ou tecla" value={query} onChange={(event) => keyQuery.set(event.target.value)} />
				<button type="button" className="btn" disabled={!changed} onClick={restoreBindings}>Restaurar padrões</button>
			</div>
			<p className="small keys-hint" role="status" data-problem={problem === undefined ? undefined : ''}>{problem ?? (recording === undefined ? 'Clique numa combinação com borda para trocar.' : 'Esc desiste, Backspace remove o atalho.')}</p>
			<div className="keys-scroll"><div className="keys-groups">
				{groups.map((group) => (
					<section key={group.title}>
						<h3>{group.title}</h3>
						{group.rows.map((row) => <KeyRow key={row.id} row={row} recording={recording === row.id} />)}
					</section>
				))}
				{groups.length === 0 && <p className="empty">Nenhum atalho encontrado.</p>}
			</div></div>
		</div>
	)
}
