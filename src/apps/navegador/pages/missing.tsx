import { HOME_ADDRESS } from '@lotexiu/atlas/apps/navegador/address'
import type { TPageProps } from '@lotexiu/atlas/apps/navegador/pages/types'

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
