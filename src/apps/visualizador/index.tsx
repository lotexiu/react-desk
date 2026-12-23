import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Maximize, Minus, Plus, ScanSearch } from 'lucide-react'
import { PanZoom, Random, Slider } from '@lotexiu/typescript'
import { usePanZoom, useReactive } from '@lotexiu/react'
import { SliderView } from '../../ui/controls'
import { whenElementFirstVisible } from '@lotexiu/atlas/ui/while-visible'
import { Minimap } from './minimap'
import { MAP_HEIGHT, MAP_WIDTH, drawTerrain } from '@lotexiu/atlas/apps/visualizador/terrain'
import { createTerrainRequester } from '@lotexiu/atlas/apps/visualizador/terrain-client'

const PLACE_NAMES = ['Aurora', 'Brisa', 'Cânion', 'Delta', 'Eclipse', 'Faro', 'Geleira', 'Horizonte', 'Ilhota', 'Jardim', 'Karst', 'Lago', 'Mirante', 'Névoa', 'Oásis', 'Pico']
const PLACE_COUNT = 16
const ZOOM_CENTER_FALLBACK = { x: 300, y: 200 }
const REPAINT_DELAY = 180

export function MapViewer() {
	const view = useMemo(() => new PanZoom({ minimumScale: 0.2, maximumScale: 8 }), [])
	const seed = useMemo(() => new Slider({ min: 1, max: 30, step: 1, value: 5 }), [])
	const requestTerrain = useMemo(() => createTerrainRequester(), [])
	const seedValue = useReactive(seed.value)
	const viewportReference = useRef<HTMLDivElement>(null)
	const canvasReference = useRef<HTMLCanvasElement>(null)
	const [source, setSource] = useState<HTMLCanvasElement | null>(null)
	const rootProps = usePanZoom(view, viewportReference)
	const { x, y, scale } = useReactive(view.value)
	const viewport = useReactive(view.viewportSize)
	const places = useMemo(() => {
		const random = new Random(seedValue)
		return PLACE_NAMES.slice(0, PLACE_COUNT).map((name) => ({ name, x: random.int(60, MAP_WIDTH - 60), y: random.int(60, MAP_HEIGHT - 60) }))
	}, [seedValue])

	const fitMap = useCallback(() => {
		const element = viewportReference.current
		if (element !== null) view.fit({ width: MAP_WIDTH, height: MAP_HEIGHT }, { width: element.clientWidth, height: element.clientHeight })
	}, [view])

	useEffect(() => {
		let discarded = false
		const timer = setTimeout(async () => {
			const pixels = await requestTerrain(seedValue)
			if (discarded || pixels === null || canvasReference.current === null) return
			drawTerrain(canvasReference.current, pixels)
			setSource(canvasReference.current)
		}, REPAINT_DELAY)
		return () => {
			discarded = true
			clearTimeout(timer)
		}
	}, [seedValue, requestTerrain])

	useEffect(() => {
		if (viewportReference.current === null) return
		return whenElementFirstVisible(viewportReference.current, fitMap)
	}, [fitMap])

	const zoomFromCenter = (factor: number) => {
		const center = viewport === undefined ? ZOOM_CENTER_FALLBACK : { x: viewport.width / 2, y: viewport.height / 2 }
		view.zoomAt(factor, center)
	}

	return (
		<div style={{ display: 'grid', gridTemplateRows: 'auto 1fr', height: '100%' }}>
			<div className="page" style={{ paddingBottom: 0 }}>
				<div className="row">
					<div className="grow">
						<h1>Visualizador</h1>
						<p className="muted small">Roda do mouse dá zoom no ponto sob o cursor, arrastar move, setas e + − 0 1 funcionam com o foco aqui. O PanZoom só guarda a posição e a escala.</p>
					</div>
					<span className="badge">{Math.round(scale * 100)}%</span>
				</div>
				<div className="row">
					<button className="btn" data-size="small" data-icon onClick={() => zoomFromCenter(view.stepFactor)} aria-label="Aproximar"><Plus size={16} /></button>
					<button className="btn" data-size="small" data-icon onClick={() => zoomFromCenter(1 / view.stepFactor)} aria-label="Afastar"><Minus size={16} /></button>
					<button className="btn" data-size="small" onClick={fitMap}><Maximize size={14} /> ajustar</button>
					<button className="btn" data-size="small" onClick={view.actualSize}><ScanSearch size={14} /> 100%</button>
					<span className="small muted">mapa</span>
					<div style={{ width: 200 }}><SliderView control={seed} label="Mapa" /></div>
				</div>
			</div>
			<div style={{ position: 'relative', margin: 'var(--gap)', minHeight: 0, border: 'var(--border-width) solid var(--outline)', borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--surface)' }}>
				<div ref={viewportReference} {...rootProps} onKeyDown={view.keydown} style={{ position: 'absolute', inset: 0, overflow: 'hidden', cursor: 'grab', outline: 'none' }}>
					<div style={{ width: MAP_WIDTH, height: MAP_HEIGHT, transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${scale})`, position: 'absolute', willChange: 'transform' }}>
						<canvas ref={canvasReference} style={{ display: 'block', width: MAP_WIDTH, height: MAP_HEIGHT }} />
						{places.map((place) => (
							<div key={place.name} style={{ position: 'absolute', left: place.x, top: place.y, transform: `scale(${1 / scale})`, transformOrigin: '0 0', pointerEvents: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
								<span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)', border: '2px solid #fff' }} />
								<span className="badge" style={{ background: 'rgba(0, 0, 0, 0.6)', color: '#fff' }}>{place.name}</span>
							</div>
						))}
					</div>
				</div>
				<Minimap view={view} source={source} />
			</div>
		</div>
	)
}
