import { useCallback, useEffect, useMemo, useRef } from 'react'
import { ChevronLeft, ChevronRight, Download, Image, Maximize, Minus, Pause, Play, Plus, RotateCcw, RotateCw, Trash2, User } from 'lucide-react'
import { PanZoom } from '@lotexiu/typescript'
import { usePanZoom, useReactive } from '@lotexiu/react'
import { applyAsAvatar, applyAsWallpaper, downloadEntry, gallery, handleImageKey, removeImage, resumeImages, rotateImage, runSlideshow, showImage, slideshow, stepImage, viewed, viewedAddress, viewedLoading, viewedPosition, viewedRotation } from '@lotexiu/atlas/apps/imagens/state'
import { isImage } from '@lotexiu/atlas/system/files/tree'
import { FileThumb } from '../../ui/file-thumb'

const STRIP_ICON_SIZE = 22

function Stage({ view }: { view: PanZoom }) {
	const entry = useReactive(viewed)
	const address = useReactive(viewedAddress)
	const loading = useReactive(viewedLoading)
	const rotation = useReactive(viewedRotation)
	const { x, y, scale } = useReactive(view.value)
	const stageReference = useRef<HTMLDivElement>(null)
	const imageReference = useRef<HTMLImageElement>(null)
	const root = usePanZoom(view, stageReference)
	const fit = useCallback(() => {
		const stage = stageReference.current
		const image = imageReference.current
		if (stage !== null && image !== null && image.naturalWidth > 0) view.fit({ width: image.naturalWidth, height: image.naturalHeight }, { width: stage.clientWidth, height: stage.clientHeight })
	}, [view])
	useEffect(() => {
		if (stageReference.current === null) return
		const observer = new ResizeObserver(fit)
		observer.observe(stageReference.current)
		return () => observer.disconnect()
	}, [fit])
	const picture = entry !== undefined && isImage(entry)
	return (
		<div ref={stageReference} {...root} data-window-keys className="images-stage" aria-label={entry?.name ?? 'Imagem'} onDoubleClick={fit} onKeyDown={(event) => { handleImageKey(event.nativeEvent, view); if (!event.defaultPrevented) view.keydown(event) }}>
			{entry === undefined && <p className="empty">Nenhuma imagem por aqui. Tire uma foto na Câmera ou traga uma pelo app Arquivos.</p>}
			{picture && address !== undefined && <div className="images-moved" style={{ transform: `translate(${x}px, ${y}px) scale(${scale})` }}><img ref={imageReference} src={address} alt={entry.name} draggable={false} style={{ rotate: `${rotation}deg` }} onLoad={fit} /></div>}
			{!picture && entry?.type.startsWith('video/') && address !== undefined && <video src={address} controls />}
			{!picture && entry?.type.startsWith('audio/') && address !== undefined && <audio src={address} controls />}
			{loading && <span className="badge" role="status" style={{ position: 'absolute', left: 12, bottom: 12 }}>Abrindo…</span>}
		</div>
	)
}

export function ImageViewer() {
	const view = useMemo(() => new PanZoom({ minimumScale: 0.05, maximumScale: 12 }), [])
	const entry = useReactive(viewed)
	const list = useReactive(gallery)
	const position = useReactive(viewedPosition)
	const playing = useReactive(slideshow)
	const picture = entry !== undefined && isImage(entry)
	useEffect(() => {
		resumeImages()
		return runSlideshow()
	}, [])
	const zoom = (factor: number) => {
		const size = view.viewportSize()
		if (size !== undefined) view.zoomAt(factor, { x: size.width / 2, y: size.height / 2 })
	}
	const refit = () => {
		const [content, viewport] = [view.contentSize(), view.viewportSize()]
		if (content !== undefined && viewport !== undefined) view.fit(content, viewport)
	}
	return (
		<div className="images">
			<div className="images-toolbar">
				<strong>{entry?.name ?? 'Imagens'}</strong>
				{list.length > 0 && <span className="muted small">{position + 1} de {list.length}</span>}
				<button type="button" className="btn" data-size="small" data-icon aria-label="Afastar" title="Afastar" disabled={!picture} onClick={() => zoom(1 / view.stepFactor)}><Minus size={16} aria-hidden /></button>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Aproximar" title="Aproximar" disabled={!picture} onClick={() => zoom(view.stepFactor)}><Plus size={16} aria-hidden /></button>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Ajustar à janela" title="Ajustar à janela" disabled={!picture} onClick={refit}><Maximize size={16} aria-hidden /></button>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Girar para a esquerda" title="Girar para a esquerda" disabled={!picture} onClick={() => rotateImage(-1)}><RotateCcw size={16} aria-hidden /></button>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Girar para a direita" title="Girar para a direita" disabled={!picture} onClick={() => rotateImage(1)}><RotateCw size={16} aria-hidden /></button>
				<button type="button" className="btn" data-size="small" data-icon aria-label={playing ? 'Parar apresentação' : 'Apresentação'} title={playing ? 'Parar apresentação' : 'Apresentação'} aria-pressed={playing} disabled={list.length < 2} onClick={() => slideshow.set(!playing)}>{playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}</button>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Usar como papel de parede" title="Usar como papel de parede" disabled={!picture} onClick={() => void applyAsWallpaper(entry!.id)}><Image size={16} aria-hidden /></button>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Usar como foto de perfil" title="Usar como foto de perfil" disabled={!picture} onClick={() => void applyAsAvatar(entry!.id)}><User size={16} aria-hidden /></button>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Baixar" title="Baixar" disabled={entry === undefined} onClick={() => void downloadEntry(entry!.id)}><Download size={16} aria-hidden /></button>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Mover para a lixeira" title="Mover para a lixeira" disabled={entry === undefined} onClick={removeImage}><Trash2 size={16} aria-hidden /></button>
			</div>
			<div style={{ position: 'relative', display: 'grid', minHeight: 0 }}>
				<Stage view={view} />
				{list.length > 1 && <button type="button" className="btn images-step" data-side="left" data-icon aria-label="Anterior" onClick={() => stepImage(-1)}><ChevronLeft size={18} aria-hidden /></button>}
				{list.length > 1 && <button type="button" className="btn images-step" data-side="right" data-icon aria-label="Próxima" onClick={() => stepImage(1)}><ChevronRight size={18} aria-hidden /></button>}
			</div>
			<div className="images-strip">{list.map((item) => <button key={item.id} type="button" title={item.name} aria-label={item.name} aria-current={item.id === entry?.id} onClick={() => void showImage(item.id)}><FileThumb entry={item} iconSize={STRIP_ICON_SIZE} /></button>)}</div>
		</div>
	)
}
