# Arquitetura

Nox usa Phaser 3.90.0, JavaScript, HTML e CSS. O servidor Node.js serve os arquivos durante o desenvolvimento; a beta roda como página estática. Não é necessário um backend para a campanha.

## Código

| Arquivo | Responsabilidade |
| --- | --- |
| `src/main.js` | Inicialização, entrada, interface, cena e integração de áudio/save |
| `src/game/model.js` | Simulação, combate, Estufa e progressão |
| `src/game/lagoon.js` | Gruta e Axolote |
| `src/game/tower.js`, `crab.js`, `crab-rig.js` | Campanário e Caranguejo |
| `src/game/abyss.js` | Abismo e Vesper |
| `src/game/save.js` | Save, pontos seguros e desbloqueio de revisitas |
| `src/game/gamepad.js`, `touch.js` | Entrada por controle e toque |
| `src/render/` | Desenho das salas, personagens, efeitos e narrativa |
| `src/audio/` | Música, efeitos, fallback de síntese e mixagem |
| `src/mobile-art.js` | Seleção das texturas compactas no dispositivo móvel |

O modelo avança em passos fixos de 1/120 s, independentemente da renderização. As ações de teclado, controle e toque chegam à mesma simulação. As colisões usam a geometria do jogo, não o contorno visual da imagem. Ao ajustar um sprite ou uma animação, confira também a posição da área de acerto e dos avisos de ataque.

## Tela e áudio

A cena mantém a proporção 16:9 e escala conforme a janela. O Campanário e o Abismo possuem trechos maiores que a área visível. O Phaser seleciona WebGL com fallback Canvas. Fundos, vegetação e outros elementos estáticos usam texturas reutilizadas.

Na distribuição mobile, `tools/build-mobile-art.py` cria versões compactas das imagens; o carregador preserva escala, dimensões lógicas e quadros. O jogo mantém a física fixa. As áreas de toque são independentes do tamanho desenhado dos botões.

A música e os efeitos são arquivos próprios carregados pelo jogo, com síntese de fallback. Os volumes geral, de música e de efeitos são independentes. Como o navegador restringe autoplay, é preciso interagir com a página para habilitar o áudio.

## Save

O progresso normal é gravado em `localStorage`, nos marcos seguros da campanha. `Continuar` restaura o ponto salvo e habilidades correspondentes. O desbloqueio de revisitas é separado; a sessão de revisita não altera o save normal. Os modos diagnósticos e playtest não devem sobrescrever a campanha.

## Testes

```sh
npm run check
npm test
npm run test:browser
npm run audit:rooms
npm run build:beta
npm run test:beta
```

Os testes de lógica cobrem regras, colisões, progressão, entrada, áudio e save. Os de navegador testam o fluxo real da interface e da campanha. Para alterar salas ou combate, regrave o replay com `node tools/record-campaign-model.cjs --write` e valide as rotas independentes de teclado e toque. A simulação não substitui o playtest visual e humano.

Veja o [guia da beta](BETA.md) para dependências e publicação. As [notas técnicas da demo V1](https://github.com/felipemacedomaciel/nox-the-hollow-garden/blob/63987d568aadaf073f58e5c75b3d0f6ffe3dd971/docs/TECHNICAL.md) permanecem no histórico.
