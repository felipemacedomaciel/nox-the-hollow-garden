# Validação da entrega

## Revisão da fase 2

Foram executados 133 testes de lógica e a verificação de assets, incluindo
64 quadros e efeitos do axolote. A verificação de rotas exercita a física
dos apoios com os combates removidos, e o reservatório móvel é verificado
separadamente. Ela não representa uma partida completa.

Os 25 cenários selecionados do navegador informaram sucesso, incluindo
salas, cálice, água, combate e teleporte. O processo do Playwright permaneceu
aberto depois do último resultado e foi interrompido durante o encerramento.
Ainda é necessário avaliar a fase e o chefe com uma partida humana completa.

Os limites da patrulha de peixes e caracóis foram corrigidos. A documentação
das portas e a mensagem final do atalho da gruta também foram atualizadas.

## Registros anteriores

Validação executada no ambiente Windows do projeto, com Node.js 26 e Chrome headless via Playwright.

- `npm run check`: referências HTML, sintaxe dos módulos, PNGs e SVGs verificados.
- `npm test`: **80 testes**, incluindo física, dash, salto, plataformas por sala, cinco arquétipos de inimigos, patrulha aérea, sequência, ressonância, contrapeso, revelação, checkpoints, vitória/derrota, servidor, voz, temas/loops, cálice, sangue corrompido, protótipo da gruta, contenção dos reservatórios, margens externas e preservação do Nox default.
- `npm run test:browser`: **53 testes aprovados**:
  - Três salas da gruta atravessadas apenas por comandos, com correnteza, balsas, sangue e reservatório.
  - Água sem upload de texturas por quadro, pausa e fallback Canvas com efeitos reduzidos.
  - Aquisição do cálice, absorção pausável e cuspe pelo teclado real.
  - Consumo e recomposição do sangue, custo de escudo, proteção do último escudo e ausência de repetição ao segurar X.
  - Aquisição e disparo sem áudio e com efeitos reduzidos.
  - Tela inicial e carregamento sem requisições externas.
  - Movimento, salto e dash pelo teclado.
  - Renderização da arena e das poses do boss.
  - Pausa ao perder foco e retomada sem tecla presa.
  - Vitória, derrota e nova tentativa.
  - Reinício durante dash sem acumular rastros órfãos.
  - Áudio, efeitos reduzidos e escala em notebook.
  - Mensagem de erro para asset ausente.
  - Fallback Canvas sem WebGL.
  - **Luta completa vencida somente com eventos de teclado**, sem alterar HP ou posições. O controlador espera as aberturas, desvia de investidas com dash e pula as ondas; a pontuação não foi simulada. Os comandos são entregues antes de cada passo fixo, pelo mesmo caminho de input da cena, para não depender do FPS do servidor de CI.
  - Reação ao golpe, recuo e bloqueio da flor protegida.
  - Animação de morte antes da vitória, com pausa e reinício restaurando a aparência do boss.
  - Campanha começa no canteiro, sem exibir HUD ou sprite do boss.
  - Mariposa, projéteis e limpeza de sprites na mudança de sala.
  - Comporta alcançada e aberta somente por movimento e saltos, sem editar posições durante o desafio.
  - Checkpoint restaura vida, evita repetir mobs e é limpo após vencer e começar nova partida.
  - Tutorial antes de começar, controles visíveis, foco modal e confirmação por Enter.
  - Opção de som no tutorial, tecla M e reinício sem repetir a introdução.
  - Reabrir ajuda pausa a simulação e não deixa movimento preso.
  - Sinal de áudio real medido com AnalyserNode, camada do boss, silêncio em pausa/mute e número fixo de fontes após reinício.
  - Navegador sem Web Audio continua permitindo tutorial e jogo.
  - Atlas e cabeças dos três inimigos novos.
  - Contrapeso resolvido só por comandos: empurrar a semente, alimentar a placa, usar o elevador e quebrar o núcleo.
  - Mudança de cenário com a corrupção e entrada do boss com silêncio, revelação e tema separado.
  - Mob reage ao primeiro acerto e sobrevive quando Nox fica sem input durante os rebotes.
  - Rugido produz sinal real, os efeitos usam ganho maior, há compressor de saída e a voz respeita mute.
  - Tela inicial tem textura própria, não inicializa áudio antes da interação e mantém a simulação parada.
  - Música real do menu, silêncio ao perder foco e retomada sem criar novas fontes.
  - Controles retornam ao menu; cancelar a introdução não inicia a fase.
  - Navegação por setas/Enter mantém mute; ativar Ouvir o jardim por Tab/Enter não alterna o áudio duas vezes.
  - Layout de notebook, efeitos reduzidos e menu funcional sem Web Audio.
  - Abertura de rapto, controles para avançar/pular, pausa ao perder foco e mute.
  - Marcador de FPS, descida de plataformas por S/↓ e dash somente por Shift; toque duplo nas setas não ativa dash.
  - Texto não entrega ordem do puzzle ou janela de ataque dos mobs; feedback continua sem instruções.
  - Relés e núcleo das salas 5 e 9 resolvidos por comandos, incluindo combate, sem alterações de HP ou posição depois da preparação da sala.
  - Canvas das plataformas acompanha suas superfícies físicas nas salas com percursos diferentes.
  - Pacote do boss, flor protegida/aberta, pausa e atalho `?boss=1`.
  - Vento sem repintura ou upload por quadro; mundo oculto sem atualização no menu; cache limitado ao trocar de sala.
  - Áudio preparado em Worker e fallback sem Worker.

Medição de desempenho antes/depois em `docs/PERFORMANCE.md`: aproximadamente 60 FPS efetivos no menu, boss e sala 9; nenhum intervalo de RAF acima de 25 ms nas três janelas finais de 5 segundos. São resultados locais, não garantia para qualquer hardware.

Além disso, a física passou por 20 mil passos pseudoaleatórios. Um controlador de playtest vence a campanha inteira — nove mobs com reação, sequência, contrapeso, dois checkpoints, revelação e oito acertos no boss — somente por comandos, sem editar HP, posições ou IA. Isso verifica que o percurso é executável; não mede a dificuldade ou duração para um jogador humano.

A regressão contra rebote parado verifica Broto, Fungo, Larva e Carcereiro no centro e junto das duas extremidades. Outro teste verifica que nova abertura real permite causar o próximo dano. O teste do elevador confirma transporte do jogador e pausa, e que dash não atravessa/teleporta a semente.

Há regressões específicas para impedir que o antigo controlador de “seguir e pular sempre” vença automaticamente e para verificar que um acerto seguido de nenhuma ação não gera uma cadeia de danos. A morte não causa dano ao jogador e só emite a dispersão e a vitória uma vez.

Capturas geradas pelos testes em `artifacts/` registram título, arena, pausa, vitória e tamanho de notebook. Elas não são necessárias para executar o jogo.

## Escopo da verificação

Não foi publicado em uma conta externa nem testado em todos os navegadores/hardwares. A validação confirma a versão local no Chrome, com WebGL e Canvas. Não há garantia de suporte mobile, gamepad ou acessibilidade não visual completa nesta demo.

A partitura e os testes de sinal verificam áudio não silencioso, finito, sem clipping no buffer e com continuidade na emenda. Isso não substitui a avaliação auditiva humana do timbre, do volume e do equilíbrio entre música e efeitos.
