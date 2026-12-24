import { useMemo, useState } from 'react'
import { AhoCorasick, StringUtils, Switch } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { SwitchView } from '../../ui/controls'
import { PageHeader } from '../../ui/page-header'

const SAMPLE = `A biblioteca separa o que é lógica do que é aparência. O controle headless guarda o estado, as regras e os atributos de acessibilidade; quem desenha é a aplicação. Assim a mesma janela, o mesmo menu e o mesmo formulário aparecem de formas diferentes em cada tema, sem repetir a lógica. O sinal avisa quem depende dele, a escala converte números em posições, o caminho desenha a curva e a mola dá peso ao movimento. Tudo isso roda sem tocar no DOM, exceto na camada que escuta ponteiro, foco e rolagem.`
const DEFAULT_TERMS = 'controle, sinal, janela, aparência, mola'
const TERM_COLORS = ['var(--accent-soft)', 'color-mix(in srgb, var(--success) 35%, transparent)', 'color-mix(in srgb, var(--warning) 40%, transparent)', 'color-mix(in srgb, var(--danger) 30%, transparent)']

function timedScan(automaton: AhoCorasick, text: string) {
	const started = performance.now()
	const matches = automaton.scan(text)
	return { matches, milliseconds: performance.now() - started }
}

export function SearchLab() {
	const [rawTerms, setRawTerms] = useState(DEFAULT_TERMS)
	const accentSwitch = useMemo(() => new Switch({ value: true }), [])
	const ignoreAccents = useReactive(accentSwitch.value)
	const terms = useMemo(() => rawTerms.split(',').map((term) => term.trim()).filter((term) => term.length > 0), [rawTerms])
	const result = useMemo(() => {
		const fold = (text: string) => (ignoreAccents ? StringUtils.noAccent(text).toLowerCase() : text)
		return timedScan(AhoCorasick.compile(...terms.map(fold)), fold(SAMPLE))
	}, [terms, ignoreAccents])
	const counts = terms.map((_, patternId) => result.matches.filter((match) => match.patternId === patternId).length)
	const pieces: { text: string; patternId?: number }[] = []
	let cursor = 0
	for (const match of [...result.matches].sort((left, right) => left.start - right.start)) {
		if (match.start < cursor) continue
		if (match.start > cursor) pieces.push({ text: SAMPLE.slice(cursor, match.start) })
		pieces.push({ text: SAMPLE.slice(match.start, match.end), patternId: match.patternId })
		cursor = match.end
	}
	pieces.push({ text: SAMPLE.slice(cursor) })

	return (
		<div className="page">
			<PageHeader title="Busca em texto" summary="O AhoCorasick procura todas as palavras de uma vez, em uma só passada pelo texto. StringUtils.noAccent permite achar “aparencia” em “aparência”." />
			<div className="card">
				<label className="grid" style={{ gap: 4 }}>
					<span className="small muted">Palavras, separadas por vírgula</span>
					<input className="field" value={rawTerms} onChange={(event) => setRawTerms(event.target.value)} aria-label="Palavras procuradas" />
				</label>
				<div className="row small"><SwitchView control={accentSwitch} label="Ignorar acentos e maiúsculas" /> ignorar acentos e maiúsculas</div>
				<div className="row small">
					{terms.map((term, index) => <span key={term} className="badge" style={{ background: TERM_COLORS[index % TERM_COLORS.length] }}>{term}: {counts[index]}</span>)}
					<span className="badge">{result.matches.length} ocorrências em {result.milliseconds.toFixed(3)} ms</span>
				</div>
			</div>
			<div className="card" style={{ display: 'block', lineHeight: 1.8 }}>
				{pieces.map((piece, index) => piece.patternId === undefined ? <span key={index}>{piece.text}</span> : <mark key={index} style={{ background: TERM_COLORS[piece.patternId % TERM_COLORS.length], color: 'inherit', borderRadius: 4, padding: '0 2px' }}>{piece.text}</mark>)}
			</div>
			<pre className="code">{`const automato = AhoCorasick.compile('controle', 'sinal', 'janela')\nautomato.scan(texto)   // [{ patternId, start, end }]`}</pre>
		</div>
	)
}
