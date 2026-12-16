import { HOME_ADDRESS } from '../address'
import type { TPageProps } from './types'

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
