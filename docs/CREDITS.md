# Créditos e procedência

## Beta atual

Projeto de Felipe Macedo, com direção e produção iterativas de gameplay, arte e áudio assistidas por IA. Os assets enviados e os pacotes de produção estão preservados; verifique sua procedência e autorização para distribuição antes de lançar publicamente. A referência a outros jogos orienta apenas design e mecânicas gerais, sem reprodução de música, sprites ou mapas desses jogos. As trilhas e efeitos atuais foram produzidos originalmente para o Nox, com integração em assets/audio/ (incluindo manifesto e README). A tipografia usa fontes disponíveis no sistema: Palatino/Book Antiqua/Georgia e fontes de fallback; nenhuma fonte é distribuída no pacote. Os registros a seguir documentam a procedência nas etapas anteriores.

## Nox

Sprites copiados da coleção local **Nox-Assets-v1**, fornecida no projeto pelo usuário. Os PNGs originais estão preservados byte a byte em `assets/personagens/nox/original/`. A variante ativa em `assets/personagens/nox/atual/` recebeu retoque de expressão, lente e tecido por `tools/style-nox.py`, mantendo as poses e dimensões. A titularidade/licença comercial desses assets não é redefinida por esta implementação.

## Arte e som da demo

- **Abertura:** roteiro e desenhos procedurais originais em `src/render/opening.js`; Nox usa os sprites existentes. Companheira e sequestrador são representações provisórias, sem nomes definitivos ou dublagem. Sinais sonoros sintetizados localmente, sem samples externos.

- **Inimigos:** PNGs fornecidos pelo usuário no pacote `Nox-Inimigos-V1`. Atlas e quadros foram preservados em `assets/mobs/fase-1/`; conceitos, cartelas-fonte e descrição original em `docs/art/enemies/`. A documentação recebida descreve arte gerada quadro a quadro. Esta integração não redefine a titularidade/licença desses arquivos.
- **Segundo pacote:** Fungo Oco, Larva Espinhosa, Carcereiro Corrompido e Adaga, fornecidos pelo usuário em `Nox-Inimigos-V2.zip`. PNGs usados sem redesenho; fontes/conceitos/README/manifesto e ZIP original preservados em `docs/art/enemies-v2/`.

- **Cenário:** desenho original em Canvas, em `src/render/arena.js`; a antecâmara da tela inicial é arte própria em `src/render/title.js`.
- **O Jardineiro Oco:** três ilustrações SVG originais, em `assets/bosses/jardineiro-oco/arte-antiga/`, com silhueta espinhosa e mandíbula mais agressiva na versão 0.3.0.
- **Emblema e interface:** criados para esta demo.
- **Mini trilha e efeitos de áudio:** composição e síntese originais em Web Audio, em `src/audio/sound.js`. Oito compassos em ré menor com sinos, pad e graves; pulsação, cordas sintetizadas e percussão adicionais na arena. Sem samples ou músicas de terceiros.
- **Voz do Jardineiro:** síntese original de pulsos vocais, sopro e ressonâncias. A referência a criaturas roucas orienta o timbre; nenhum som do Minecraft ou de outro jogo foi usado.
- **Tema do menu — Uma luz entre raízes:** composição original de acordes longos e sinos espaçados, sem percussão, sintetizada localmente no mesmo módulo de áudio.
- **Fontes:** Georgia/Times New Roman e Arial do sistema; nenhuma fonte redistribuída.

Direção visual inspirada na atmosfera de metroidvanias sombrios e em criaturas fúngicas corrompidas. **Não foram extraídos nem incluídos assets, personagens, sons, músicas ou código de Hollow Knight ou Terraria.** Não há associação com seus criadores.

## Software de terceiros

**Phaser 3.90.0** — Photon Storm Ltd. — licença MIT.

- Projeto: https://phaser.io/
- Distribuição incluída: `vendor/phaser-3.90.0.min.js`
- Licença completa: `vendor/PHASER-LICENSE.md`
- Origem do arquivo: `https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js`

**Playwright** — Microsoft — Apache-2.0. Dependência opcional de desenvolvimento para testes, não carregada pelo jogo nem necessária na publicação.
