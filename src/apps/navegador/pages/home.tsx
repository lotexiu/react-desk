import { useMemo } from 'react'
import { Keyboard, Plane, Search, ShoppingBag, SquarePlay } from 'lucide-react'
import { TextField } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { TextFieldView } from '../../../ui/text-controls'
import { searchAddress } from '@lotexiu/atlas/apps/navegador/address'
import type { TPageProps } from '@lotexiu/atlas/apps/navegador/pages/types'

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
		<div className="browser-home">
			<h2 className="browser-home-title">Para onde vamos?</h2>
			<form
				className="browser-home-search"
				onSubmit={(event) => {
					event.preventDefault()
					if (text.trim() !== '') go(searchAddress(text.trim()))
				}}
			>
				<Search size={16} aria-hidden />
				<TextFieldView control={search} label="Buscar na web" placeholder="Pesquisar na web, imagens, código e nesta mesa…" />
			</form>
			<div className="browser-home-tiles">
				{SITES.map((site) => (
					<button key={site.address} type="button" className="card browser-home-tile" title={site.address} onClick={() => go(site.address)}>
						<span className="browser-home-icon"><site.icon size={20} aria-hidden /></span>
						<b>{site.title}</b>
						<span className="muted small">{site.summary}</span>
					</button>
				))}
			</div>
		</div>
	)
}
