# Notas técnicas — Demo V1

## Arquitetura

- **Engine:** Phaser 3.90.0, arquivo minificado local. WebGL automático com fallback Canvas.
- **Orçamento visual:** alvo de 60 FPS, física independente a 120 Hz. `src/render/atmosphere.js` rasteriza as plantas ao trocar de sala e anima pequenos recortes; névoa e partículas usam texturas cacheadas. Mundo invisível no menu não é desenhado nem atualizado. Medições em `docs/PERFORMANCE.md`.
- **Mundo:** salas de 1440 × 810, com coordenadas locais e progressão linear. A renderização escala em 16:9, sem alterar as regras.
- **Física:** modelo determinístico com passo fixo de 1/120 s. A cena acumula tempo entre frames e limita o acúmulo para evitar saltos enormes quando o navegador engasga.
- **Colisões:** pés do jogador varridos verticalmente contra chão/plataformas e cabeça móvel do boss. Corpo e ondas têm colisões independentes. Caixas são menores que a arte para favorecer o jogador.
- **Estados:** `title`, `playing`, `dying`, `paused`, `won`, `lost`. Combate só acontece em `playing`; `dying` executa a despedida do boss, sem ataques nem dano. Ambos podem ser pausados.
- **Ataques do boss:** `idle → chargeWindup → charge → recover → leapWindup → leap → recover`, alternando os dois padrões. A segunda fase reduz os intervalos, não remove os avisos.
- **Anti-rebote infinito:** um acerto interrompe a sequência com `recoil → retreat → preparação do próximo ataque`. O recuo escolhe um lado com espaço na arena, mais rápido que o jogador. `headOpen` permite dano apenas em `idle` e `recover`; a defesa rebate o jogador lateralmente, sem dano ao boss.
- **Morte:** `deathTime` dirige tremor, colapso, dispersão e transparência durante 2,3 s; `deathBurst` é emitido uma única vez, depois vem `won`. Sem timers independentes da física, a sequência pausa e reinicia corretamente. O tempo da luta para no golpe final.
- **Input:** bordas de botão são consumidas apenas no primeiro passo físico. Inclui buffer de salto, coyote time e altura variável.
- **Som:** Web Audio sintetizado, habilitado após interação e desativável no menu/tutorial/M/botão. `score()` define composições de oito compassos e `renderScore()` sintetiza quatro buffers mono a 22050 Hz. Caudas são somadas circularmente, evitando corte na emenda. Fontes nativas em loop são criadas uma única vez; `setMood()` controla a transição musical. Ganhos suavizados silenciam a saída em pausa/blur/mute. Sem scheduler JS, fetch ou música externa.
- **Efeitos:** partículas, rastros do dash, hit-stop no acerto, tremor e iluminação atmosférica. Rastros são destruídos ao terminar ou reiniciar a luta.
- **Rede:** apenas arquivos locais. Sem analytics, telemetria, backend, fontes externas ou CDNs em runtime.
- **Missão:** `createMission()` inicia o caminho; `create()` mantém a arena isolada para testes. `ROOMS` descreve a rota e `enterRoom` limpa projéteis, ondas e movimento residual.
- **Inimigos:** Broto usa `patrol → windup → charge → recover`; a cabeça só abre na recuperação. Mariposa alterna patrulha, disparo de mira fixa e recuperação. HP e cabeças usam hitboxes independentes da transparência dos atlas.
- **Checkpoints:** `retry()` cria estado novo. Usa a Última luz (`CHECKPOINT_ROOM`) com prioridade, depois o alento intermediário (`REST_ROOM`) ou a sala 0. Vitória seguida de nova partida limpa ambos. Sem persistência em disco; índices de arena e refúgio são derivados de `ROOMS`.
- **Renderização da missão:** `src/render/journey.js` lê o modelo; quadros, morte, mira, marcas de cabeça e gosma acompanham o tempo simulado, portanto congelam durante pausa. Sprites excedentes são destruídos ao mudar de sala.
- **Novos inimigos:** `ENEMIES` centraliza atlas, tamanho, escala, vida e altura da cabeça. Fungo anuncia a posição de pouso e integra salto/gravididade; Larva conta duas investidas; Carcereiro dispara apenas quando `age >= 0.5 && !fired`, depois recupera a guarda. Um acerto não fatal chama `enemyRecoil`: `recoil → retreat → preparação de ataque`, com direção escolhida pelo espaço disponível. Cabeça protegida durante a reação, independentemente do timer de dano.
- **Primeiro puzzle:** estado `sequence` com ordem, progresso e cooldown. Bulbos completados são ignorados para não resetar pelo rebote involuntário. Ordem errada reinicia o circuito.
- **Segundo puzzle:** estado `counterweight` com semente, pressão e altura do elevador. `COUNTERWEIGHT` compartilha toda a geometria entre lógica e desenho. A colisão lateral permite empurrar a 150 px/s andando, mas não em dash; plataformas incluem o topo da semente, degrau, elevador e patamar alto. A placa exige a semente a até 28 px do centro, e o elevador se move a 100 px/s, transportando Nox sem alterar a gravidade. O núcleo elevado trava a saída aberta. Todos os estados congelam em pausa.
- **Corrupção:** nível explícito, crescente, em cada definição de sala. Cenário corrompido é redesenhado só na transição de sala; não há RNG nem texturas novas a cada frame.
- **Revelação:** `entrance` guarda tempo/duração e emite `bossReveal` e `bossReady` uma vez. Durante ela, input e colisões hostis não avançam; pausa congela o tempo. A primeira apresentação dura 3,6 s e novas tentativas 1,5 s.
- **Tutorial:** `<dialog>` nativo com foco modal. Na entrada mantém `title`; ao reabrir durante a ação usa `paused`. A confirmação inicia/retoma a partida e limpa as teclas. Não altera física nem progresso do checkpoint.
- **Tela inicial:** `src/render/title.js` rasteriza uma antecâmara própria uma vez em uma textura Canvas, em camada acima da arena. Nox e partículas são separados do personagem físico. Estado continua `title`, sem passos de física. A classe `title-screen` adapta o overlay inicial; pausa e resultados mantêm o layout centralizado.
- **Menu/áudio:** `unlockMenuAudio()` só é chamado em interações do usuário. `audioCanPlay()` centraliza a regra de foco/visibilidade/menu/tutorial/combate. Controles informativos não chamam `start`; Esc retorna ao menu. Ativação por teclado do botão de áudio não dispara a inicialização duas vezes.

## Ajustar o jogo

As constantes de movimento, vida, dash e salto ficam em `src/game/model.js`, objeto `C`. As plataformas de cada sala ficam em `ROOM_PLATFORMS`, combinadas pelos mecanismos em `roomPlatforms()`; a arte e a vegetação usam automaticamente essa geometria. `PLATFORMS` preserva a arena isolada.

Tempos e velocidades dos padrões estão em `updateBoss`. Preserve os avisos para que os ataques continuem legíveis.

Os quadros ativos do boss vêm do manifesto em `assets/bosses/jardineiro-oco/animacoes`, carregados por `src/render/boss.js`; os SVGs anteriores continuam preservados. O modelo usa a altura da flor como superfície de ataque e a origem da imagem nos pés. A animação do Nox usa os sprites fornecidos (quatro quadros por ação), com correção da âncora dos quadros aéreos.

Os originais do Nox ficam em `assets/personagens/nox/original/`; os PNGs ativos em `assets/personagens/nox/atual/` receberam um retoque determinístico de expressão/desgaste. `tools/style-nox.py` (Python/Pillow opcional) regenera a variante mantendo dimensões e alfa de cada quadro. Os checksums originais estão em `docs/nox-default-sha256.json`.

A música usa quatro fontes nativas em loop criadas uma vez: exploração, tensão, boss e menu. `setMood("silence")` recua as quatro na entrada, `corruption` acrescenta tensão à exploração, `boss` troca para outra composição e `menu` seleciona um arranjo sem percussão, de notas mais espaçadas.

Os dados PCM das trilhas e do rugido são preparados em `src/audio/prepare.worker.js` durante o carregamento. O clique do usuário apenas cria/desbloqueia o Web Audio e copia os dados; os arrays intermediários são liberados. Sem Worker, a preparação ocorre no carregamento como fallback; sem áudio, a missão continua disponível.

`renderGrowl()` cria uma voz áspera de 1,85 s, com pulsos instáveis e ruído de sopro determinístico. `growl()` mistura ressonância grave e duas bandas vocais móveis, alterando pitch/intensidade conforme o evento. A próxima vocalização faz fade da anterior; os nós temporários são desconectados ao terminar. Não há samples externos. `MIX` centraliza ganho master, efeitos e pico dos envelopes; um DynamicsCompressor após o master controla sobreposições. Passos usam distância percorrida no chão; a voz incidental do boss usa tempo simulado e não dispara a cada frame.

## Limites conhecidos

- Arte do Nox herdada da primeira coleção: há pequenas variações de traço entre quadros.
- O boss tem três poses com transformações leves, não uma animação esquelética.
- As salas compartilham a arquitetura-base da estufa, com ambientação adicional por encontro. Não há câmera contínua nem retorno às salas anteriores.
- Teclado, controle padrão Gamepad API e toque usam a mesma simulação fixa. O seletor mobile cria botões de toque com Pointer Events; cada ponteiro é rastreado independentemente, limpo em pause, blur, cancelamento, perda de captura e troca de modo. A interface se adapta a orientação, sem alterar colisões ou regras.
- Fullscreen e áudio dependem das permissões do navegador e, quando embutido, das permissões do iframe da hospedagem.
- Node é necessário apenas para o servidor/testes locais; arquivos publicados não executam Node.
- Nome provisório e referências visuais não representam pesquisa de disponibilidade comercial de marca.

## Reproduzir validação

`npm run check` verifica caminhos, sintaxe e dimensões de assets. `npm test` testa a física e o servidor. `npm run test:browser` cobre carregamento local, teclado, pausa, estados de fim, reinício, áudio, escala, erros de asset e fallback Canvas.

O parâmetro `?test=1` expõe uma interface de testes apenas para automação. Ela não existe na página normal. O Playwright inicia servidor exclusivo na porta 8788, separado do servidor de jogo (8787).

No CI, as esperas de interface têm até 30 s (60 s para a vitória animada), com 90 s por teste comum. Os runners renderizam WebGL por software e avançam menos tempo simulado por segundo real. As verificações são as mesmas do teste local; não se pula nenhuma etapa para publicar.

O teste da luta completa usa eventos reais de teclado antes de cada passo fixo pelo mesmo `keyboardStep()` da cena, via `advanceKeyboard` disponível somente em `?test=1`. A física avança sem depender do FPS da GPU; não se alteram HP, posições, IA ou dano. Os testes de movimento e dash continuam usando o teclado com o loop de renderização ativo.

## Validação mobile (30/12/2026)

- Três testes de navegação/toque em Chromium emulando smartphone: menu, abertura, dois contatos simultâneos com CDP, dash, sangue, Contra-Maré, pulo duplo, cancelamento, rotação e introdução do Vesper.
- Teste adicional reproduz 132.940 passos em 61 salas até o reencontro somente pela entrada de Pointer Events do modo mobile, sem teclado ou teleporte. O início da simulação é sincronizado com t=0.
- 353 testes de lógica, quatro testes de controle e a campanha de teclado também aprovados. Nenhuma mudança em `src/game/model.js`, física, assets da campanha ou replay.
- Teste em hardware iPhone/Android real ainda pendente; servidor privado via Wi-Fi opcional, sem publicação.
