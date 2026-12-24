import { useEffect, useMemo, useRef } from 'react'
import { Camera, FlipHorizontal2, Power } from 'lucide-react'
import { RadioGroup } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { openEntry } from '@lotexiu/atlas/apps/arquivos/open'
import { CAMERA_FILTER_IDS, CAMERA_FILTERS, CAMERA_TIMER_LABELS, CAMERA_TIMERS, cameraCountdown, cameraFilter, cameraFlashing, cameraMirror, cameraProblem, cameraState, cameraTimer, lastPhoto, mountCamera, startCamera, startScene, stopCamera, takePhoto } from '@lotexiu/atlas/apps/camera/session'
import { RadioGroupView } from '../../ui/controls'
import { FileThumb } from '../../ui/file-thumb'

function Welcome() {
	const problem = useReactive(cameraProblem)
	const starting = useReactive(cameraState) === 'starting'
	return (
		<div className="camera-welcome">
			<Camera size={46} aria-hidden />
			<p>{problem ?? 'A imagem fica só neste navegador: nada é enviado.'}</p>
			<div className="row" style={{ justifyContent: 'center' }}>
				<button type="button" className="btn" data-kind="primary" disabled={starting} onClick={() => void startCamera()}>{starting ? 'Esperando a permissão…' : 'Ligar a câmera'}</button>
				<button type="button" className="btn" onClick={startScene}>Usar uma cena de mentira</button>
			</div>
		</div>
	)
}

export function CameraApp() {
	const canvasReference = useRef<HTMLCanvasElement>(null)
	const state = useReactive(cameraState)
	const countdown = useReactive(cameraCountdown)
	const flashing = useReactive(cameraFlashing)
	const mirror = useReactive(cameraMirror)
	const photo = useReactive(lastPhoto)
	const filters = useMemo(() => new RadioGroup<string, string>({ items: CAMERA_FILTER_IDS, label: (id) => CAMERA_FILTERS.find((filter) => filter.id === id)?.label ?? id, value: cameraFilter }), [])
	const timers = useMemo(() => new RadioGroup<string, string>({ items: CAMERA_TIMERS, label: (key) => CAMERA_TIMER_LABELS[key], value: cameraTimer }), [])
	const running = state === 'live' || state === 'scene'
	useEffect(() => (canvasReference.current === null ? undefined : mountCamera(canvasReference.current)), [])
	return (
		<div className="camera">
			<div className="camera-stage">
				<canvas ref={canvasReference} hidden={!running} aria-label="Imagem da câmera" />
				{!running && <Welcome />}
				{countdown > 0 && <span className="camera-count" key={countdown} role="timer">{countdown}</span>}
				{flashing && <span className="camera-flash" />}
			</div>
			<div className="camera-panel">
				<div className="row" style={{ justifyContent: 'center' }}><RadioGroupView control={filters} label="Filtro" /></div>
				<div className="camera-main">
					<div className="row">
						<RadioGroupView control={timers} label="Temporizador" />
						<button type="button" className="btn" data-size="small" data-icon aria-label="Espelhar" title="Espelhar" aria-pressed={mirror} data-kind={mirror ? 'primary' : undefined} onClick={() => cameraMirror.set(!mirror)}><FlipHorizontal2 size={16} aria-hidden /></button>
					</div>
					<button type="button" className="camera-shutter" aria-label={countdown > 0 ? 'Cancelar' : 'Tirar foto'} title={countdown > 0 ? 'Cancelar' : 'Tirar foto'} disabled={!running} onClick={takePhoto} />
					<div className="row">
						{running && <button type="button" className="btn" data-size="small" onClick={stopCamera}><Power size={14} aria-hidden /> Parar</button>}
						{photo !== undefined && <button type="button" className="camera-last" aria-label="Ver a última foto" title={photo.name} onClick={() => openEntry(photo.id)}><FileThumb entry={photo} iconSize={22} /></button>}
					</div>
				</div>
			</div>
		</div>
	)
}
