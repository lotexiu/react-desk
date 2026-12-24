import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Redo2, Undo2 } from 'lucide-react'
import { PathBuilder, Random, ValueHistory } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { PageHeader } from '../../ui/page-header'

type TShape = { readonly id: number; readonly kind: 'circle' | 'square' | 'star'; readonly x: number; readonly y: number; readonly size: number; readonly color: string }
type TShapeKind = TShape['kind']

const COLORS = ['var(--accent)', 'var(--success)', 'var(--warning)', 'var(--danger)']
const KINDS: readonly { readonly kind: TShapeKind; readonly label: string }[] = [{ kind: 'circle', label: 'Círculo' }, { kind: 'square', label: 'Quadrado' }, { kind: 'star', label: 'Estrela' }]
const CANVAS = { width: 520, height: 300 }

function ShapeView({ shape }: { shape: TShape }) {
	if (shape.kind === 'circle') return <circle cx={shape.x} cy={shape.y} r={shape.size} fill={shape.color} opacity="0.8" />
	if (shape.kind === 'square') return <path d={PathBuilder.roundedRect(shape.x - shape.size, shape.y - shape.size, shape.size * 2, shape.size * 2, 6)} fill={shape.color} opacity="0.8" />
	return <path d={PathBuilder.star({ x: shape.x, y: shape.y }, 5, shape.size * 1.3, shape.size * 0.55)} fill={shape.color} opacity="0.8" />
}

export function HistoryLab() {
	const history = useMemo(() => new ValueHistory<readonly TShape[]>(), [])
	const random = useMemo(() => new Random(21), [])
	const [kind, setKind] = useState<TShapeKind>('circle')
	const idReference = useRef(1)
	const current = useReactive(history.current)
	const canUndo = useReactive(history.canUndo)
	const canRedo = useReactive(history.canRedo)
	const index = useReactive(history.index)
	const length = useReactive(history.length)
	const shapes = current?.value ?? []

	const handleKey = (event: KeyboardEvent) => {
		if (!event.ctrlKey && !event.metaKey) return
		const key = event.key.toLowerCase()
		if (key !== 'z' && key !== 'y') return
		event.preventDefault()
		if (key === 'y' || event.shiftKey) history.redo()
		else history.undo()
	}

	const place = (x: number, y: number) => {
		const shape: TShape = { id: idReference.current++, kind, x, y, size: random.int(14, 30), color: COLORS[random.int(0, COLORS.length - 1)] }
		history.add([...shapes, shape])
	}

	return (
		<div data-window-keys className="page" tabIndex={-1} style={{ outline: 'none' }} onKeyDown={handleKey}>
			<PageHeader title="Histórico" summary="Clique no quadro para desenhar. O ValueHistory guarda cada estado: desfazer e refazer andam pela linha do tempo, e desenhar depois de desfazer descarta o que seria refeito. Com o foco nesta janela, Ctrl+Z desfaz e Ctrl+Y ou Ctrl+Shift+Z refazem." />
			<div className="row">
				{KINDS.map((option) => <button key={option.kind} className="btn" data-size="small" data-kind={kind === option.kind ? 'primary' : undefined} onClick={() => setKind(option.kind)}>{option.label}</button>)}
				<button className="btn" data-size="small" disabled={!canUndo} onClick={() => history.undo()}><Undo2 size={14} /> Desfazer</button>
				<button className="btn" data-size="small" disabled={!canRedo} onClick={() => history.redo()}><Redo2 size={14} /> Refazer</button>
				<span className="badge">passo {index + 1} de {length}</span>
			</div>
			<div className="card" style={{ padding: 0, overflow: 'hidden' }}>
				<svg viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`} width="100%" role="img" aria-label="Quadro de desenho" style={{ display: 'block', cursor: 'crosshair', background: 'color-mix(in srgb, var(--accent) 6%, var(--surface))' }} onPointerDown={(event) => {
					const bounds = event.currentTarget.getBoundingClientRect()
					place(((event.clientX - bounds.left) / bounds.width) * CANVAS.width, ((event.clientY - bounds.top) / bounds.height) * CANVAS.height)
				}}>
					{shapes.map((shape) => <ShapeView key={shape.id} shape={shape} />)}
				</svg>
			</div>
			<pre className="code">{`const historico = new ValueHistory()\nhistorico.add([...formas, novaForma])\nhistorico.undo()\nhistorico.canRedo()`}</pre>
		</div>
	)
}
