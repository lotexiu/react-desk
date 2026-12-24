import { useMemo, useState } from 'react'
import { ExternalLink, Play } from 'lucide-react'
import { TextField } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { TextFieldView } from '../../../ui/text-controls'
import { opensInside } from '@lotexiu/atlas/apps/navegador/address'
import { isYouTube, youTubePlayer } from '@lotexiu/atlas/apps/navegador/youtube'
import type { TPageProps } from '@lotexiu/atlas/apps/navegador/pages/types'

const parseUrl = (address: string) => (URL.canParse(address) ? new URL(address) : null)

function SiteFrame({ source, title, isVideo }: { source: string; title: string; isVideo: boolean }) {
	const sameSite = parseUrl(source)?.origin === window.location.origin
	return (
		<iframe
			src={source}
			title={title}
			sandbox={`allow-scripts allow-forms allow-popups allow-presentation${sameSite ? '' : ' allow-same-origin'}`}
			allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
			referrerPolicy="strict-origin-when-cross-origin"
			className="browser-frame"
			style={isVideo ? { height: 'auto', aspectRatio: '16 / 9' } : undefined}
		/>
	)
}

function OpenOutside({ address }: { address: string }) {
	return <a className="btn" href={address} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden /> Abrir em outra aba</a>
}

export function ExternalPage({ address, go }: TPageProps) {
	const [opened, setOpened] = useState(() => opensInside(address))
	const link = useMemo(() => new TextField<unknown>({}), [])
	const typedLink = useReactive(link.value)
	const url = parseUrl(address)
	const player = url === null ? null : youTubePlayer(url)
	const youTube = url !== null && isYouTube(url)
	const needsVideo = youTube && player === null
	const source = player ?? address
	if (opened && !needsVideo) {
		return (
			<div className={player === null ? 'browser-site' : 'grid'}>
				<div className="row">
					<OpenOutside address={address} />
					<button type="button" className="btn" onClick={() => setOpened(false)}>Descarregar</button>
				</div>
				<SiteFrame source={source} title={address} isVideo={player !== null} />
			</div>
		)
	}
	return (
		<div className="grid">
			<div className="card">
				<h2>{youTube ? 'YouTube' : 'Site externo'}</h2>
				<p className="mono small" style={{ overflowWrap: 'anywhere' }}>{address}</p>
				{needsVideo && (
					<>
						<p className="muted small">O YouTube não deixa a página inicial aparecer dentro de outro site. Cole o link de um vídeo ou de uma playlist para assistir aqui.</p>
						<form
							className="row"
							style={{ flexWrap: 'nowrap' }}
							onSubmit={(event) => {
								event.preventDefault()
								if (typedLink.trim() !== '') go(typedLink.trim())
							}}
						>
							<TextFieldView control={link} label="Link do vídeo" placeholder="https://youtu.be/…" />
							<button type="submit" className="btn" data-kind="primary"><Play size={16} aria-hidden /> Assistir</button>
						</form>
					</>
				)}
				{!needsVideo && <p className="muted small">Carregar aqui dentro conecta o seu navegador ao site de verdade. Muitos sites se recusam a aparecer dentro de outros e ficam em branco.</p>}
				<div className="row">
					{!needsVideo && (
						<button type="button" className="btn" data-kind="primary" onClick={() => setOpened(true)}>
							<Play size={16} aria-hidden /> {player === null ? 'Tentar abrir aqui dentro' : 'Carregar o player'}
						</button>
					)}
					<OpenOutside address={address} />
				</div>
			</div>
		</div>
	)
}
