import { useEffect } from 'react'
import { Download, FileText, Plus, Trash2 } from 'lucide-react'
import { useReactive } from '@lotexiu/react'
import { createNote, NOTE_STATUS_LABELS, noteList, noteStatus, noteSummary, noteText, openNote, removeNote, resumeNotes, showNote, typeNote } from '@lotexiu/atlas/apps/bloco-de-notas/state'
import { downloadEntry } from '@lotexiu/atlas/apps/imagens/state'
import { renameEntry } from '@lotexiu/atlas/system/files/store'
import type { TEntry } from '@lotexiu/atlas/system/files/types'

function Sheet({ note }: { note: TEntry }) {
	const text = useReactive(noteText)
	const status = useReactive(noteStatus)
	const summary = useReactive(noteSummary)
	return (
		<div className="notes-sheet">
			<div className="notes-title">
				<input key={`${note.id}:${note.name}`} className="field" aria-label="Nome do arquivo" defaultValue={note.name} onBlur={(event) => renameEntry(note.id, event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }} />
				<button type="button" className="btn" data-size="small" data-icon aria-label="Baixar" title="Baixar" onClick={() => void downloadEntry(note.id)}><Download size={16} aria-hidden /></button>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Mover para a lixeira" title="Mover para a lixeira" onClick={removeNote}><Trash2 size={16} aria-hidden /></button>
			</div>
			<textarea aria-label="Texto" spellCheck={false} disabled={status === 'loading'} value={text} onChange={(event) => typeNote(event.target.value)} />
			<div className="files-status"><span>{summary}</span><span role="status">{NOTE_STATUS_LABELS[status]}</span></div>
		</div>
	)
}

export function Notepad() {
	const notes = useReactive(noteList)
	const note = useReactive(openNote)
	useEffect(resumeNotes, [])
	return (
		<div className="notes">
			<nav className="notes-list" aria-label="Textos">
				<button type="button" className="btn" data-size="small" onClick={() => void createNote()}><Plus size={14} aria-hidden /> Novo texto</button>
				{notes.map((entry) => <button key={entry.id} type="button" className="files-place" aria-current={entry.id === note?.id ? 'page' : undefined} onClick={() => void showNote(entry.id)}><FileText size={16} aria-hidden /><span>{entry.name}</span></button>)}
			</nav>
			{note === undefined ? <p className="empty">Escolha um texto ou crie um novo.</p> : <Sheet note={note} />}
		</div>
	)
}
