# Notas técnicas — Demo V1

## Arquitetura

- **Engine:** Phaser 3.90.0, arquivo minificado local. WebGL automático com fallback Canvas.
- **Mundo:** salas de 1440 × 810, com coordenadas locais e progressão linear. A renderização escala em 16:9, sem alterar as regras.
- **Física:** modelo determinístico com passo fixo de 1/120 s. A cena acumula tempo entre frames e limita o acúmulo para evitar saltos enormes quando o navegador engasga.
- **Colisões:** pés do jogador varridos verticalmente contra chão/plataformas e cabeça móvel do boss. Corpo e ondas têm colisões independentes. Caixas são menores que a arte para favorecer o jogador.
- **Estados:** `title`, `playing`, `dying`, `paused`, `won`, `lost`. Combate só acontece em `playing`; `dying` executa a despedida do boss, sem ataques nem dano. Ambos podem ser pausados.
- **Ataques do boss:** `idle → chargeWindup → charge → recover → leapWindup → leap → recover`, alternando os dois padrões. A segunda fase reduz os intervalos, não remove os avisos.
- **Anti-rebote infinito:** um acerto interrompe a sequência com `recoil → retreat → preparação do próximo ataque`. O recuo escolhe um lado com espaço na arena, mais rápido que o jogador. `headOpen` permite dano apenas em `idle` e `recover`; a defesa rebate o jogador lateralmente, sem dano ao boss.
- **Morte:** `deathTime` dirige tremor, colapso, dispersão e transparência durante 2,3 s; `deathBurst` é emitido uma única vez, depois vem `won`. Sem timers independentes da física, a sequência pausa e reinicia corretamente. O tempo da luta para no golpe final.
- **Input:** bordas de botão são consumidas apenas no primeiro passo físico. Inclui buffer de salto, coyote time e altura variável.
- **Som:** Web Audio sintetizado, habilitado após interação e desativável no tutorial/M/botão. `score()` define uma composição de oito compassos em ré menor e `renderScore()` sintetiza dois buffers mono a 22050 Hz. Caudas são somadas circularmente, evitando corte na emenda. Duas fontes nativas em loop são criadas uma única vez; `setMood()` mistura a camada de tensão no boss. Ganhos suavizados silenciam a saída em pausa/blur/mute. Sem scheduler JS, fetch ou música externa.
- **Efeitos:** partículas, rastros do dash, hit-stop no acerto, tremor e iluminação atmosférica. Rastros são destruídos ao terminar ou reiniciar a luta.
- **Rede:** apenas arquivos locais. Sem analytics, telemetria, backend, fontes externas ou CDNs em runtime.
- **Missão:** `createMission()` inicia o caminho; `create()` mantém a arena isolada para testes. `ROOMS` descreve a rota e `enterRoom` limpa projéteis, ondas e movimento residual.
- **Inimigos:** Broto usa `patrol → windup → charge → recover`; a cabeça só abre na recuperação. Mariposa alterna patrulha, disparo de mira fixa e recuperação. HP e cabeças usam hitboxes independentes da transparência dos atlas.
- **Checkpoint:** `retry()` cria estado novo. Antes da Última luz, volta à sala 0; depois, à sala 4 perto da saída. Vitória seguida de nova partida limpa o checkpoint. Sem persistência em disco.
- **Renderização da missão:** `src/render/journey.js` lê o modelo; quadros, morte, mira, marcas de cabeça e gosma acompanham o tempo simulado, portanto congelam durante pausa. Sprites excedentes são destruídos ao mudar de sala.
- **Tutorial:** `<dialog>` nativo com foco modal. Na entrada mantém `title`; ao reabrir durante a ação usa `paused`. A confirmação inicia/retoma a partida e limpa as teclas. Não altera física nem progresso do checkpoint.

## Ajustar o jogo

As constantes de movimento, vida, dash e salto ficam em `src/game/model.js`, objeto `C`. As plataformas ficam em `PLATFORMS`; ao alterar suas posições, atualize também a arte em `src/render/arena.js`.

Tempos e velocidades dos padrões estão em `updateBoss`. Preserve os avisos para que os ataques continuem legíveis.

As três imagens do boss são SVGs em `assets/boss`. O modelo usa a altura da flor como superfície de ataque e a origem da imagem nos pés. A animação do Nox usa os sprites fornecidos (quatro quadros por ação), com correção da âncora dos quadros aéreos.

Os originais do Nox ficam em `assets/nox-default/`; os PNGs ativos em `assets/nox/` receberam um retoque determinístico de expressão/desgaste. `tools/style-nox.py` (Python/Pillow opcional) regenera a variante mantendo dimensões e alfa de cada quadro. Os checksums originais estão em `docs/nox-default-sha256.json`.

## Limites conhecidos

- Arte do Nox herdada da primeira coleção: há pequenas variações de traço entre quadros.
- O boss tem três poses com transformações leves, não uma animação esquelética.
- As salas compartilham a arquitetura-base da estufa, com ambientação adicional por encontro. Não há câmera contínua nem retorno às salas anteriores.
- Foco em PC e teclado. A página se adapta à tela, mas não há controles de toque/gamepad.
- Fullscreen e áudio dependem das permissões do navegador e, quando embutido, das permissões do iframe da hospedagem.
- Node é necessário apenas para o servidor/testes locais; arquivos publicados não executam Node.
- Nome provisório e referências visuais não representam pesquisa de disponibilidade comercial de marca.

## Reproduzir validação

`npm run check` verifica caminhos, sintaxe e dimensões de assets. `npm test` testa a física e o servidor. `npm run test:browser` cobre carregamento local, teclado, pausa, estados de fim, reinício, áudio, escala, erros de asset e fallback Canvas.

O parâmetro `?test=1` expõe uma interface de testes apenas para automação. Ela não existe na página normal. O Playwright inicia servidor exclusivo na porta 8788, separado do servidor de jogo (8787).

No CI, as esperas de interface têm até 30 s (60 s para a vitória animada), com 90 s por teste comum. Os runners renderizam WebGL por software e avançam menos tempo simulado por segundo real. As verificações são as mesmas do teste local; não se pula nenhuma etapa para publicar.

O teste da luta completa usa eventos reais de teclado antes de cada passo fixo pelo mesmo `keyboardStep()` da cena, via `advanceKeyboard` disponível somente em `?test=1`. A física avança sem depender do FPS da GPU; não se alteram HP, posições, IA ou dano. Os testes de movimento e dash continuam usando o teclado com o loop de renderização ativo.
