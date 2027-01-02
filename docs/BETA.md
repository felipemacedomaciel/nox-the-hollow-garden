# Beta 0.4.0

[Jogar no GitHub Pages](https://felipemacedomaciel.github.io/nox-the-hollow-garden/)

A primeira beta foi publicada em 30/12/2026. A versão de jogo mais recente foi publicada em 01/01/2027, no commit [`63987d5`](https://github.com/felipemacedomaciel/nox-the-hollow-garden/commit/63987d568aadaf073f58e5c75b3d0f6ffe3dd971).

## Situação atual

- Campanha de 61 salas, quatro capítulos e final completo.
- Teclado, controle e toque, save local e revisita depois da vitória.
- Controles de toque com tamanho visual e opacidade configuráveis.
- No iPhone, o carregamento usa imagens menores para reduzir o consumo de memória. A primeira correção foi testada em aparelho real; os ajustes seguintes ainda precisam de feedback em hardware.
- Playtests em andamento. Android físico ainda não validado.

A [execução #30](https://github.com/felipemacedomaciel/nox-the-hollow-garden/actions/runs/53178960964) aprovou 361 testes de lógica e 126 de navegador, incluindo a campanha por toque, o save e WebKit com perfil de iPhone. Os testes automáticos não substituem uma partida humana.

## Gerar uma versão local

Requisitos: Node.js 20+, Python 3 com Pillow e, para testes de navegador, Playwright.

```sh
npm ci
python -m pip install Pillow==11.3.0
npm run check
npm test
npm run build:beta
npx playwright install chromium webkit
npm run test:beta
```

`build:beta` gera `_site/`, sem publicar e sem modificar os assets originais. O pacote inclui imagens específicas para celular, mantém a física a 120 Hz e limita o carregamento mobile a quatro downloads simultâneos. A versão de desktop mantém as texturas originais. `test:beta` testa o pacote em uma subpasta, como no Pages.

Na distribuição, os atalhos de desenvolvimento ficam desativados. O código JavaScript continua público e inspecionável. O modo de playtest é opcional e separado do save normal.

## Publicação

O workflow [pages.yml](../.github/workflows/pages.yml) testa alterações em `main` e em branches de trabalho. O deploy só acontece após os testes, numa execução manual em `main` com `publish=true` ou num commit de lançamento autorizado com a marca `[publicar-beta]`.

Não publique o checkout inteiro: use apenas a distribuição. Os arquivos de produção, pacotes ZIP e histórico da demo não fazem parte da página publicada.

## O que falta validar

- Partidas completas com jogadores novos, anotando dificuldade, duração e eventuais bloqueios.
- Teste dos controles, som e save no Safari e Chrome do iPhone e em Android real.
- Conferência das autorizações de distribuição dos assets e das licenças antes de uma versão comercial.
- Formulário opcional de feedback, ainda não integrado. Não exigir login ou dados pessoais para jogar.

Veja o [roteiro de playtest](PLAYTEST-CEGO.md), as [notas de versões](CHANGELOG.md) e os [créditos](CREDITS.md). O [registro original da publicação e das correções de memória](https://github.com/felipemacedomaciel/nox-the-hollow-garden/blob/63987d568aadaf073f58e5c75b3d0f6ffe3dd971/docs/BETA.md) permanece no histórico.
