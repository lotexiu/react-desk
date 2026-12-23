import { useRef } from 'react'
import { useReactive, useTracked } from '@lotexiu/react'
import type { TManagedWindow } from '@lotexiu/typescript'
import { desk, openApp, windowDesk } from '@lotexiu/atlas/core/desk'
import type { TAppDefinition, TAppWindowData } from '@lotexiu/atlas/core/types'

const CODE = `const desk = new WindowManager({ bounds: deskArea })
desk.open('notas', { size: { width: 420, height: 300 }, data: app })

const frame = desk.get('notas').frame   // WindowFrame
frame.maximize()                          // state() === 'maximized'
frame.startGesture('se', { x, y })        // redimensiona pelo canto
desk.toggle('notas')                      // botão da barra de tarefas`

function WindowRow({ managed }: { managed: TManagedWindow<TAppWindowData> }) {
	const { frame, id } = managed
	const rectangle = useReactive(frame.value)
	const state = useReactive(frame.state)
	const gesture = useReactive(frame.gesture)
	const layer = useTracked(() => desk.layerOf(id), [id])
	const active = useTracked(() => windowDesk.active()?.id === id, [id])
	const placement = useTracked(() => windowDesk.placementOf(id), [id])
	const workspace = useTracked(() => windowDesk.workspaceOf(id), [id])
	return (
		<tr style={{ fontWeight: active ? 700 : 400 }}>
			<td className="mono">{id}</td>
			<td><span className="badge" data-tone={state === 'normal' ? 'success' : 'warning'}>{state}</span></td>
			<td className="mono small">{Math.round(rectangle.x)}, {Math.round(rectangle.y)}</td>
			<td className="mono small">{Math.round(rectangle.width)} × {Math.round(rectangle.height)}</td>
			<td className="mono small">{layer}</td>
			<td className="mono small">{gesture ?? '—'}</td>
			<td className="mono small">{placement ?? '—'}</td>
			<td className="mono small">{workspace}</td>
			<td className="row" style={{ gap: 4 }}>
				<button className="btn" data-size="small" onClick={() => windowDesk.focus(id)}>Focar</button>
				<button className="btn" data-size="small" onClick={() => managed.frame.toggleMaximize()}>Max</button>
				<button className="btn" data-size="small" data-kind="danger" onClick={() => desk.close(id)}>Fechar</button>
			</td>
		</tr>
	)
}

function WindowLab() {
	const windows = useReactive(desk.windows)
	const counter = useRef(0)
	const openSample = () => {
		counter.current += 1
		const definition: TAppDefinition = { id: `exemplo-${counter.current}`, title: `Janela ${counter.current}`, summary: '', category: 'janelas', icon: 'StickyNote', size: { width: 360, height: 220 }, libraries: [], helpTopic: 'janelas' }
		openApp(definition)
	}
	const stableOrder = [...windows].sort((left, right) => left.id.localeCompare(right.id))
	return (
		<div className="page">
			<div>
				<h1>Janelas</h1>
				<p className="muted">Cada janela deste desktop é um <span className="mono">WindowFrame</span>; o <span className="mono">WindowManager</span> guarda a ordem, o foco e onde abre a próxima.</p>
			</div>
			<div className="row">
				<button className="btn" data-kind="primary" onClick={openSample}>Abrir janela de exemplo</button>
				<button className="btn" onClick={() => desk.minimizeAll()}>Minimizar todas</button>
				<button className="btn" onClick={() => windowDesk.arrange('tile')}>Lado a lado</button>
				<button className="btn" onClick={() => windowDesk.arrange('cascade')}>Em cascata</button>
				<button className="btn" data-kind="danger" onClick={() => stableOrder.filter((managed) => managed.id.startsWith('exemplo-')).forEach((managed) => desk.close(managed.id))}>Fechar exemplos</button>
			</div>
			<div className="card" style={{ overflowX: 'auto' }}>
				<h3>Janelas abertas ({windows.length}) — ao vivo</h3>
				<table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
					<thead className="muted small"><tr><th>id</th><th>estado</th><th>posição</th><th>tamanho</th><th>camada</th><th>gesto</th><th>encaixe</th><th>área</th><th /></tr></thead>
					<tbody>{stableOrder.map((managed) => <WindowRow key={managed.id} managed={managed} />)}</tbody>
				</table>
			</div>
			<pre className="code">{CODE}</pre>
		</div>
	)
}

export { WindowLab }
