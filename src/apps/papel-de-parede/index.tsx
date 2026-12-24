import { useMemo, useRef, useState } from 'react'
import { ImagePlus, Trash2, Wand2 } from 'lucide-react'
import { RadioGroup, Slider, Switch } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { chooseAccent, deskTheme, setMode } from '@lotexiu/atlas/themes/engine'
import { PageHeader } from '../../ui/page-header'
import { RadioGroupView, SliderView, SwitchView } from '../../ui/controls'
import {
	applySuggestedAccent,
	chooseWallpaperFile,
	clearWallpaper,
	suggestedAccent,
	suggestedMode,
	wallpaper,
	wallpaperAnalyzing,
	wallpaperBlur,
	wallpaperColors,
	wallpaperDim,
	wallpaperEnabled,
	wallpaperFit,
	wallpaperFollowing,
	wallpaperProblem,
} from '@lotexiu/atlas/core/wallpaper'
import { BackdropCard } from '../configuracoes/backdrop-card'
import { ColorSwatches } from './color-swatches'

const FIT_LABELS: Readonly<Record<string, string>> = { cover: 'Preencher', contain: 'Mostrar inteiro' }
const MODE_LABELS = { light: 'claro', dark: 'escuro' } as const

function Thumbnail() {
	const current = useReactive(wallpaper)
	if (current === undefined) return <div className="muted small" style={{ display: 'grid', placeItems: 'center', height: 150, border: 'var(--border-width) dashed var(--outline)', borderRadius: 'var(--radius)' }}>Nenhum arquivo escolhido: a mesa usa o fundo do estilo.</div>
	const mediaStyle = { width: '100%', height: 150, objectFit: 'cover', borderRadius: 'var(--radius)', display: 'block' } as const
	return current.kind === 'video' ? <video src={current.url} muted loop playsInline autoPlay style={mediaStyle} /> : <img src={current.url} alt={current.name} style={mediaStyle} />
}

export function WallpaperLab() {
	const current = useReactive(wallpaper)
	const colors = useReactive(wallpaperColors)
	const analyzing = useReactive(wallpaperAnalyzing)
	const problem = useReactive(wallpaperProblem)
	const mode = useReactive(deskTheme.mode)
	const [dragging, setDragging] = useState(false)
	const inputReference = useRef<HTMLInputElement>(null)
	const enabled = useMemo(() => new Switch({ value: wallpaperEnabled }), [])
	const following = useMemo(() => new Switch({ value: wallpaperFollowing }), [])
	const dim = useMemo(() => new Slider({ min: 0, max: 0.8, step: 0.05, value: wallpaperDim, format: (value) => `${Math.round(value * 100)}%` }), [])
	const blur = useMemo(() => new Slider({ min: 0, max: 24, step: 1, value: wallpaperBlur, format: (value) => `${value}px` }), [])
	const fit = useMemo(() => new RadioGroup<string, string>({ items: ['cover', 'contain'], label: (key) => FIT_LABELS[key], value: wallpaperFit }), [])
	const accent = suggestedAccent(colors)
	const recommendedMode = suggestedMode(colors)
	const receive = (file: File | undefined) => {
		if (file !== undefined) void chooseWallpaperFile(file)
	}
	return (
		<div className="page">
			<PageHeader title="Papel de parede" summary="Escolha uma imagem ou um vídeo. ColorExtractionUtils acha as cores principais e o Theme refaz a paleta do estilo atual a partir delas; o arquivo fica só no seu navegador." />
			<div className="card" onDragOver={(event) => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); receive(event.dataTransfer.files[0]) }} style={dragging ? { borderColor: 'var(--accent)' } : undefined}>
				<Thumbnail />
				<div className="row">
					<input ref={inputReference} type="file" accept="image/*,video/*" hidden onChange={(event) => { receive(event.target.files?.[0]); event.target.value = '' }} />
					<button className="btn" data-kind="primary" onClick={() => inputReference.current?.click()}><ImagePlus size={16} aria-hidden /> Escolher imagem ou vídeo</button>
					<button className="btn" disabled={current === undefined} onClick={clearWallpaper}><Trash2 size={16} aria-hidden /> Remover</button>
					<span className="small muted grow">{current === undefined ? 'Ou arraste um arquivo para cá.' : current.name}</span>
				</div>
				{problem !== undefined && <p className="small" style={{ color: 'var(--danger)' }}>{problem}</p>}
			</div>
			<div className="card">
				<h3>Aparência do fundo</h3>
				<div className="row"><span className="small" style={{ width: 160 }}>Usar como fundo</span><SwitchView control={enabled} label="Usar como fundo" /></div>
				<div className="row"><span className="small" style={{ width: 160 }}>Escurecer</span><div className="grow"><SliderView control={dim} label="Escurecer" /></div></div>
				<div className="row"><span className="small" style={{ width: 160 }}>Desfoque</span><div className="grow"><SliderView control={blur} label="Desfoque" /></div></div>
				<div className="row"><span className="small" style={{ width: 160 }}>Ajuste</span><RadioGroupView control={fit} /></div>
			</div>
			<BackdropCard />
			<div className="card">
				<h3>Cores do arquivo</h3>
				{analyzing ? <p className="muted small">Lendo as cores…</p> : <ColorSwatches colors={colors} onChoose={chooseAccent} />}
				<div className="row"><span className="small" style={{ width: 160 }}>Seguir o papel de parede</span><SwitchView control={following} label="Seguir o papel de parede" /><span className="small muted">troca a cor de destaque sempre que o arquivo mudar</span></div>
				<div className="row">
					<button className="btn" disabled={accent === undefined} onClick={applySuggestedAccent}><Wand2 size={16} aria-hidden /> Usar a cor sugerida {accent !== undefined && <span className="badge mono">{accent.hex}</span>}</button>
					{recommendedMode !== undefined && <button className="btn" disabled={recommendedMode === mode} onClick={() => setMode(recommendedMode)}>Modo {MODE_LABELS[recommendedMode]} combina mais{recommendedMode === mode ? ' (já em uso)' : ''}</button>}
				</div>
			</div>
			<pre className="code">{`const pixels = ImageUtils.readPixels(imagem)\nconst cores = ColorExtractionUtils.extract(pixels.data, { count: 7 })\nconst destaque = ColorExtractionUtils.pickAccent(cores)\ndeskTheme.palettes.set(fabrica.build({ accent: destaque.hex }))`}</pre>
		</div>
	)
}
