# Atlas — react-desk

Vitrine das bibliotecas [`@lotexiu`](https://github.com/lotexiu/ts-monorepo) em forma de área de trabalho: janelas, barra de tarefas configurável, temas, gráficos, controles headless, monitor de recursos e ajuda, tudo em React.

**Ver funcionando:** https://lotexiu.github.io/ts-monorepo/react-desk/

Essa é a **versão de desenvolvimento**: é compilada no monorepo com o estado mais recente das bibliotecas (`workspace:*`), que pode estar à frente do que foi publicado no npm.

## O que tem

- Janelas com arrastar, redimensionar, maximizar e minimizar, em três áreas de trabalho.
- Área de trabalho com atalhos arrastáveis, seleção por área, menu de contexto e atalhos criados por você.
- Barra de tarefas com menu de aplicativos, calendário no relógio, posição, altura, modo flutuante, centralizado e ocultação automática.
- Estilos visuais, papel de parede com imagem ou vídeo, cursores e tela de bloqueio.
- Notificações com histórico e sons opcionais.
- Equalizador paramétrico com presets do Easy Effects e do Equalizer APO, um navegador de mentira (que também toca vídeos do YouTube) e um criador de apps em HTML, CSS e JavaScript.
- Feedback: o app "Enviar feedback" abre uma issue já preenchida.

## Como rodar

Este repositório é um submódulo do monorepo e depende das bibliotecas por `workspace:*`, então rode a partir dele:

```sh
git clone https://github.com/lotexiu/ts-monorepo.git
cd ts-monorepo
pnpm start
pnpm build
pnpm --filter react-desk dev
```
