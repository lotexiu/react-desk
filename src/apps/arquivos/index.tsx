import { useRef, useState } from 'react'
import type { DragEvent as ReactDragEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, FolderPlus, LayoutGrid, List, Rows3, Trash2, Upload } from 'lucide-react'
import { useReactive, useTracked } from '@lotexiu/react'
import { openContextMenu } from '@lotexiu/atlas/core/context-menu'
import { entryActions, folderActions, handleExplorerKey } from '@lotexiu/atlas/apps/arquivos/menus'
import { openEntry } from '@lotexiu/atlas/apps/arquivos/open'
import { allowDrop, breadcrumbs, canGoBack, canGoForward, clearTrash, clipboard, dropInto, finishRenaming, goBack, goForward, goTo, goUp, inTrash, location, newFolderHere, places, receiveFiles, renaming, search, select, selection, showAsList, shownEntries, SORT_KEYS, SORT_LABELS, sortKey, startEntryDrag, trashedCount, usedBytes } from '@lotexiu/atlas/apps/arquivos/state'
import type { TPlace } from '@lotexiu/atlas/apps/arquivos/state'
import { ROOT, sizeLabel, TRASH } from '@lotexiu/atlas/system/files/tree'
import type { TEntry } from '@lotexiu/atlas/system/files/types'
import { AppIcon } from '../../ui/app-icon'
import { FileThumb } from '../../ui/file-thumb'

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

function useDropTarget(folder: string | undefined) {
	const [over, setOver] = useState(false)
	if (folder === undefined) return {}
	return {
		'data-over': over ? '' : undefined,
		'data-drop-folder': folder,
		onDragOver: (event: ReactDragEvent) => { if (allowDrop(event.nativeEvent)) setOver(true) },
		onDragLeave: () => setOver(false),
		onDrop: (event: ReactDragEvent) => {
			setOver(false)
			dropInto(event.nativeEvent, folder)
		},
	}
}

function PlaceButton({ place }: { place: TPlace }) {
	const current = useTracked(() => location() === place.id, [place.id])
	const count = useTracked(() => (place.id === TRASH ? trashedCount() : 0), [place.id])
	return (
		<button type="button" className="files-place" aria-current={current ? 'page' : undefined} onClick={() => goTo(place.id)} {...useDropTarget(place.id)}>
			<AppIcon name={place.icon} size={18} /><span>{place.name}</span>{count > 0 && <span className="badge">{count}</span>}
		</button>
	)
}

function Crumb({ place }: { place: TPlace }) {
	return <button type="button" onClick={() => goTo(place.id)} {...useDropTarget(place.id)}>{place.name}</button>
}

function RenameEntry({ name }: { name: string }) {
	const finished = useRef(false)
	const finish = (typed: string | undefined) => {
		if (finished.current) return
		finished.current = true
		finishRenaming(typed)
	}
	return (
		<input
			className="desk-icon-rename"
			aria-label="Novo nome"
			defaultValue={name}
			autoFocus
			onFocus={(event) => event.currentTarget.setSelectionRange(0, name.lastIndexOf('.') > 0 ? name.lastIndexOf('.') : name.length)}
			onClick={(event) => event.stopPropagation()}
			onDoubleClick={(event) => event.stopPropagation()}
			onBlur={(event) => finish(event.currentTarget.value)}
			onKeyDown={(event) => {
				event.stopPropagation()
				if (event.key === 'Enter') finish(event.currentTarget.value)
				if (event.key === 'Escape') finish(undefined)
			}}
		/>
	)
}

function EntryItem({ entry }: { entry: TEntry }) {
	const selected = useTracked(() => selection().has(entry.id), [entry.id])
	const editing = useTracked(() => renaming() === entry.id, [entry.id])
	const held = useTracked(() => clipboard()?.cut === true && clipboard()!.ids.includes(entry.id), [entry.id])
	return (
		<div
			role="option"
			tabIndex={0}
			className="files-entry"
			data-entry-id={entry.id}
			data-held={held ? '' : undefined}
			aria-selected={selected}
			title={entry.name}
			draggable={!editing}
			onDragStart={(event) => startEntryDrag(event.nativeEvent, entry)}
			onClick={(event) => { event.stopPropagation(); select(entry.id, event.ctrlKey || event.metaKey) }}
			onDoubleClick={() => openEntry(entry.id)}
			onContextMenu={(event) => openContextMenu(event, entryActions(entry))}
			{...useDropTarget(entry.kind === 'folder' ? entry.id : undefined)}
		>
			<FileThumb entry={entry} />
			{editing ? <RenameEntry name={entry.name} /> : <span className="files-name">{entry.name}</span>}
			<span className="files-detail">{entry.kind === 'folder' ? '—' : sizeLabel(entry.size)}</span>
			<span className="files-detail">{dateFormat.format(entry.modified)}</span>
		</div>
	)
}

function Toolbar() {
	const back = useReactive(canGoBack)
	const forward = useReactive(canGoForward)
	const atTop = useTracked(() => location() === ROOT || location() === TRASH)
	const trash = useReactive(inTrash)
	const trashed = useReactive(trashedCount)
	const asList = useReactive(showAsList)
	const order = useReactive(sortKey)
	const query = useReactive(search)
	const inputReference = useRef<HTMLInputElement>(null)
	return (
		<div className="files-toolbar">
			<button type="button" className="btn" data-size="small" data-icon aria-label="Voltar" title="Voltar" disabled={!back} onClick={goBack}><ArrowLeft size={16} aria-hidden /></button>
			<button type="button" className="btn" data-size="small" data-icon aria-label="Avançar" title="Avançar" disabled={!forward} onClick={goForward}><ArrowRight size={16} aria-hidden /></button>
			<button type="button" className="btn" data-size="small" data-icon aria-label="Pasta acima" title="Pasta acima" disabled={atTop} onClick={goUp}><ArrowUp size={16} aria-hidden /></button>
			{trash ? (
				<button type="button" className="btn" data-size="small" data-kind="danger" disabled={trashed === 0} onClick={clearTrash}><Trash2 size={14} aria-hidden /> Esvaziar</button>
			) : (
				<>
					<button type="button" className="btn" data-size="small" data-icon aria-label="Nova pasta" title="Nova pasta" onClick={newFolderHere}><FolderPlus size={16} aria-hidden /></button>
					<button type="button" className="btn" data-size="small" data-icon aria-label="Trazer do computador" title="Trazer do computador" onClick={() => inputReference.current?.click()}><Upload size={16} aria-hidden /></button>
					<input ref={inputReference} type="file" multiple hidden onChange={(event) => { void receiveFiles(event.target.files ?? []); event.target.value = '' }} />
				</>
			)}
			<button type="button" className="btn" data-size="small" title="Mudar a ordem" onClick={() => sortKey.set(SORT_KEYS[(SORT_KEYS.findIndex((key) => key === order) + 1) % SORT_KEYS.length])}><Rows3 size={14} aria-hidden /> {SORT_LABELS[SORT_KEYS.find((key) => key === order) ?? 'name']}</button>
			<button type="button" className="btn" data-size="small" data-icon aria-label={asList ? 'Ver em ícones' : 'Ver em lista'} title={asList ? 'Ver em ícones' : 'Ver em lista'} onClick={() => showAsList.set(!asList)}>{asList ? <LayoutGrid size={16} aria-hidden /> : <List size={16} aria-hidden />}</button>
			<input className="field" type="search" aria-label="Procurar arquivos" placeholder="Procurar" value={query} onChange={(event) => search.set(event.target.value)} />
		</div>
	)
}

export function FileExplorer() {
	const shown = useReactive(shownEntries)
	const crumbs = useReactive(breadcrumbs)
	const placeList = useReactive(places)
	const used = useReactive(usedBytes)
	const chosen = useReactive(selection)
	const asList = useReactive(showAsList)
	const here = useReactive(location)
	return (
		<div className="files">
			<nav className="files-places" aria-label="Lugares">
				{placeList.map((place) => <PlaceButton key={place.id} place={place} />)}
				<span className="files-space small muted">{sizeLabel(used)} usados neste navegador</span>
			</nav>
			<div className="files-main">
				<Toolbar />
				<div className="files-crumbs">{crumbs.map((place, index) => <span key={place.id}>{index > 0 && <span className="muted">/</span>}<Crumb place={place} /></span>)}</div>
				<div
					className="files-list"
					data-window-keys
					role="listbox"
					aria-label="Arquivos"
					aria-multiselectable
					tabIndex={0}
					data-layout={asList ? 'list' : 'grid'}
					onClick={() => selection.set(new Set())}
					onKeyDown={(event) => handleExplorerKey(event.nativeEvent, event.currentTarget)}
					onContextMenu={(event) => openContextMenu(event, folderActions())}
					{...useDropTarget(here)}
				>
					{shown.map((entry) => <EntryItem key={entry.id} entry={entry} />)}
					{shown.length === 0 && <p className="empty">{here === TRASH ? 'A lixeira está vazia.' : 'Nada aqui. Arraste arquivos do computador para esta janela.'}</p>}
				</div>
				<div className="files-status"><span>{shown.length === 1 ? '1 item' : `${shown.length} itens`}</span>{chosen.size > 0 && <span>{chosen.size === 1 ? '1 selecionado' : `${chosen.size} selecionados`}</span>}</div>
			</div>
		</div>
	)
}
