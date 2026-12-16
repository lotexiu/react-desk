import { registerApps } from './registry'
import { criadorApp } from './criador/definition'
import { registerUserApps } from './criador/user-apps'
import { navegadorApp } from './navegador/definition'
import { equalizadorApp } from './equalizador/definition'
import { vitrineApp } from './vitrine/definition'
import { janelasApp } from './janelas/definition'
import { monitorApp } from './monitor/definition'
import { temasApp } from './temas/definition'
import { virtualApp } from './virtual/definition'
import { controlesApp } from './controles/definition'
import { graficosApp } from './graficos/definition'
import { visualizadorApp } from './visualizador/definition'
import { formularioApp } from './formulario/definition'
import { mascarasApp } from './mascaras/definition'
import { calendarioApp } from './calendario/definition'
import { relogioApp } from './relogio/definition'
import { concorrenciaApp } from './concorrencia/definition'
import { historicoApp } from './historico/definition'
import { buscaApp } from './busca/definition'
import { dinheiroApp } from './dinheiro/definition'
import { vidaApp } from './vida/definition'
import { papelDeParedeApp } from './papel-de-parede/definition'
import { configuracoesApp } from './configuracoes/definition'
import { feedbackApp } from './feedback/definition'
import { ajudaApp } from './help/definition'

registerApps([
	vitrineApp,
	controlesApp,
	formularioApp,
	graficosApp,
	visualizadorApp,
	equalizadorApp,
	navegadorApp,
	criadorApp,
	janelasApp,
	virtualApp,
	monitorApp,
	temasApp,
	ajudaApp,
	mascarasApp,
	calendarioApp,
	relogioApp,
	concorrenciaApp,
	historicoApp,
	buscaApp,
	dinheiroApp,
	vidaApp,
	papelDeParedeApp,
	configuracoesApp,
	feedbackApp,
])
registerUserApps()
