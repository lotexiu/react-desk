import { useMemo } from 'react'
import { TextField } from '@lotexiu/typescript'
import { cpf } from '@lotexiu/br'
import { useReactive } from '@lotexiu/react'
import { TextFieldView } from '../../ui/text-controls'
import { PartsInspector } from '../../ui/parts-inspector'
import { Showcase } from './Showcase'

export function TextSection() {
	const phone = useMemo(() => new TextField({ mask: '(00) 00000-0000', required: true }), [])
	const document = useMemo(() => new TextField({ mask: '000.000.000-00', validators: [(text) => (cpf.check(text).ok ? undefined : 'CPF inválido')] }), [])
	const nickname = useMemo(() => new TextField({ maxLength: 12 }), [])
	const phoneValue = useReactive(phone.value)
	const documentValue = useReactive(document.value)
	return (
		<div className="grid">
			<Showcase title="Máscara de telefone" summary="A máscara reposiciona o cursor sozinha; o controle devolve o texto e a posição do caret." inspector={<PartsInspector title={`texto: ${phoneValue}`} value={phone.value} parts={{ input: phone.parts.input, error: phone.parts.error }} />}>
				<TextFieldView control={phone} label="Telefone" placeholder="(00) 00000-0000" />
			</Showcase>
			<Showcase title="CPF validado (@lotexiu/br)" summary="Máscara de entrada mais um validador que usa os dígitos verificadores. Teste 529.982.247-25." inspector={<PartsInspector title={`texto: ${documentValue}`} value={document.value} parts={{ input: document.parts.input, error: document.parts.error }} />}>
				<TextFieldView control={document} label="CPF" placeholder="000.000.000-00" />
			</Showcase>
			<Showcase title="Limite de tamanho" summary="maxLength corta o excesso na digitação (inclusive ao colar).">
				<TextFieldView control={nickname} label="Apelido" placeholder="até 12 letras" />
			</Showcase>
		</div>
	)
}
