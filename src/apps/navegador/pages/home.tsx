import { useMemo } from 'react'
import { Keyboard, Plane, Search, ShoppingBag, SquarePlay } from 'lucide-react'
import { TextField } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { TextFieldView } from '../../../ui/text-controls'
import { searchAddress } from '../address'
import type { TPageProps } from './types'

const SITES = [
	{ address: 'atlas://loja', title: 'Loja Fictícia', summary: 'Checkout com CPF, CNPJ, telefone, CEP e UF do @lotexiu/br.', icon: ShoppingBag },
	{ address: 'atlas://entradas', title: 'Visor de entradas', summary: 'Teclado e mouse como estado reativo.', icon: Keyboard },
	{ address: 'atlas://viagem', title: 'Horários de viagem', summary: 'Contas com PlainTime e Duration.', icon: Plane },
	{ address: 'https://www.youtube.com', title: 'YouTube', summary: 'Vídeos e playlists de verdade, carregados só quando você pedir.', icon: SquarePlay },
]

export function HomePage({ go }: TPageProps) {
	const search = useMemo(() => new TextField<unknown>({}), [])
	const text = useReactive(search.value)
	return (
		<div className="grid">
			<h2>Internet de mentira</h2>
			<form
				className="row"
				style={{ flexWrap: 'nowrap' }}
				onSubmit={(event) => {
					event.preventDefault()
					if (text.trim() !== '') go(searchAddress(text.trim()))
				}}
			>
				<TextFieldView control={search} label="Buscar na mesa" placeholder="Buscar apps e ajuda…" />
				<button type="submit" className="btn" data-kind="primary"><Search size={16} aria-hidden /> Buscar</button>
			</form>
			<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
				{SITES.map((site) => (
					<div key={site.address} className="card">
						<h3 className="row"><site.icon size={18} aria-hidden /> {site.title}</h3>
						<p className="muted small">{site.summary}</p>
						<button type="button" className="btn" data-size="small" onClick={() => go(site.address)}>Visitar</button>
					</div>
				))}
			</div>
		</div>
	)
}
