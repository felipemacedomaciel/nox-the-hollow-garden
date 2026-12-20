# Notas técnicas — Demo V1

## Arquitetura

- **Engine:** Phaser 3.90.0, arquivo minificado local. WebGL automático com fallback Canvas.
- **Mundo:** 1440 × 810, arena única. A renderização escala em 16:9, sem alterar as regras.
- **Física:** modelo determinístico com passo fixo de 1/120 s. A cena acumula tempo entre frames e limita o acúmulo para evitar saltos enormes quando o navegador engasga.
- **Colisões:** pés do jogador varridos verticalmente contra chão/plataformas e cabeça móvel do boss. Corpo e ondas têm colisões independentes. Caixas são menores que a arte para favorecer o jogador.
- **Estados:** `title`, `playing`, `dying`, `paused`, `won`, `lost`. Combate só acontece em `playing`; `dying` executa a despedida do boss, sem ataques nem dano. Ambos podem ser pausados.
- **Ataques do boss:** `idle → chargeWindup → charge → recover → leapWindup → leap → recover`, alternando os dois padrões. A segunda fase reduz os intervalos, não remove os avisos.
- **Anti-rebote infinito:** um acerto interrompe a sequência com `recoil → retreat → preparação do próximo ataque`. O recuo escolhe um lado com espaço na arena, mais rápido que o jogador. `headOpen` permite dano apenas em `idle` e `recover`; a defesa rebate o jogador lateralmente, sem dano ao boss.
- **Morte:** `deathTime` dirige tremor, colapso, dispersão e transparência durante 2,3 s; `deathBurst` é emitido uma única vez, depois vem `won`. Sem timers independentes da física, a sequência pausa e reinicia corretamente. O tempo da luta para no golpe final.
- **Input:** bordas de botão são consumidas apenas no primeiro passo físico. Inclui buffer de salto, coyote time e altura variável.
- **Som:** Web Audio sintetizado, inicializado por interação; desligado por padrão. Pausar também silencia o ambiente.
- **Efeitos:** partículas, rastros do dash, hit-stop no acerto, tremor e iluminação atmosférica. Rastros são destruídos ao terminar ou reiniciar a luta.
- **Rede:** apenas arquivos locais. Sem analytics, telemetria, backend, fontes externas ou CDNs em runtime.

## Ajustar o jogo

As constantes de movimento, vida, dash e salto ficam em `src/game/model.js`, objeto `C`. As plataformas ficam em `PLATFORMS`; ao alterar suas posições, atualize também a arte em `src/render/arena.js`.

Tempos e velocidades dos padrões estão em `updateBoss`. Preserve os avisos para que os ataques continuem legíveis.

As três imagens do boss são SVGs em `assets/boss`. O modelo usa a altura da flor como superfície de ataque e a origem da imagem nos pés. A animação do Nox usa os sprites fornecidos (quatro quadros por ação), com correção da âncora dos quadros aéreos.

## Limites conhecidos

- Arte do Nox herdada da primeira coleção: há pequenas variações de traço entre quadros.
- O boss tem três poses com transformações leves, não uma animação esquelética.
- O cenário é uma arena estática com atmosfera animada, não um mapa explorável.
- Foco em PC e teclado. A página se adapta à tela, mas não há controles de toque/gamepad.
- Fullscreen e áudio dependem das permissões do navegador e, quando embutido, das permissões do iframe da hospedagem.
- Node é necessário apenas para o servidor/testes locais; arquivos publicados não executam Node.
- Nome provisório e referências visuais não representam pesquisa de disponibilidade comercial de marca.

## Reproduzir validação

`npm run check` verifica caminhos, sintaxe e dimensões de assets. `npm test` testa a física e o servidor. `npm run test:browser` cobre carregamento local, teclado, pausa, estados de fim, reinício, áudio, escala, erros de asset e fallback Canvas.

O parâmetro `?test=1` expõe uma interface de testes apenas para automação. Ela não existe na página normal.
