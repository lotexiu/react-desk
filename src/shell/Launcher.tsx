import { useEffect, useRef } from 'react'
import { useReactive } from '@lotexiu/react'
import { handleLauncherKey, launcherActive, launcherDialog, launcherIndex, launcherQuery, launcherResults, runLauncherResult, searchLauncher } from '@lotexiu/atlas/shell/launcher'
import type { TLauncherResult } from '@lotexiu/atlas/shell/launcher'
import { AppIcon } from '../ui/app-icon'
import { DialogView } from '../ui/overlay-controls'

const LIST_ID = 'launcher-list'

function ResultItem({ result, index, active }: { result: TLauncherResult; index: number; active: boolean }) {
	const itemReference = useRef<HTMLDivElement>(null)
	useEffect(() => {
		if (active) itemReference.current?.scrollIntoView({ block: 'nearest' })
	}, [active])
	return (
		<div ref={itemReference} id={`${LIST_ID}-${index}`} role="option" aria-selected={active} className="launcher-item" onPointerMove={() => launcherIndex.set(index)} onClick={() => runLauncherResult(result)}>
			<AppIcon name={result.icon} size={20} />
			<span><strong>{result.title}</strong><span className="muted small">{result.detail}</span></span>
			<span className="badge">{result.kind}</span>
		</div>
	)
}

function LauncherPanel() {
	const query = useReactive(launcherQuery)
	const results = useReactive(launcherResults)
	const active = useReactive(launcherActive)
	return (
		<div className="launcher">
			<input className="field" autoFocus role="combobox" aria-expanded aria-controls={LIST_ID} aria-activedescendant={active < 0 ? undefined : `${LIST_ID}-${active}`} aria-label="Procurar em tudo" placeholder="Aplicativos, arquivos, temas, ações ou uma conta" value={query} onChange={(event) => searchLauncher(event.target.value)} onKeyDown={(event) => handleLauncherKey(event.nativeEvent)} />
			<div className="launcher-list" id={LIST_ID} role="listbox" aria-label="Resultados">
				{results.map((result, index) => <ResultItem key={result.id} result={result} index={index} active={index === active} />)}
				{results.length === 0 && <p className="empty">Nada encontrado.</p>}
			</div>
		</div>
	)
}

export function Launcher() {
	return <DialogView control={launcherDialog} title="Procurar" width="min(620px, 94vw)" actions={<LauncherPanel />} />
}
