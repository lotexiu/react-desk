import { ExternalLink } from 'lucide-react'
import { HOME_ADDRESS } from '../address'
import type { TPageProps } from './types'

export function ExternalPage({ address }: TPageProps) {
	return (
		<div className="card">
			<h2>Este navegador é de mentira</h2>
			<p className="muted small">Ele não carrega sites de verdade. Se quiser, abra o endereço em uma aba do seu navegador.</p>
			<p className="mono small" style={{ overflowWrap: 'anywhere' }}>{address}</p>
			<div className="row">
				<a className="btn" data-kind="primary" href={address} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden /> Abrir de verdade</a>
			</div>
		</div>
	)
}

export function NotFoundPage({ address, go }: TPageProps) {
	return (
		<div className="card">
			<h2>404</h2>
			<p className="muted small">Não existe nada em {address}.</p>
			<div className="row">
				<button type="button" className="btn" onClick={() => go(HOME_ADDRESS)}>Voltar ao início</button>
			</div>
		</div>
	)
}
