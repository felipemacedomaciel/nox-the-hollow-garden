# Validação da entrega

Validação executada no ambiente Windows do projeto, com Node.js 26 e Chrome headless via Playwright.

- `npm run check`: referências HTML, sintaxe dos módulos, PNGs e SVGs verificados.
- `npm test`: **39 testes**, incluindo física, recarga/proteção do dash, salto, plataformas, boss, missão, checkpoint, vitória/derrota, servidor, partitura/loops e preservação do Nox default.
- `npm run test:browser`: **21 testes** no navegador real:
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

Além disso, a física passou por 20 mil passos pseudoaleatórios. Um controlador de playtest vence a campanha inteira — quatro mobs, comporta, checkpoint e oito acertos no boss — somente por comandos, sem editar HP, posições ou IA. Isso verifica que o percurso é executável; não mede a dificuldade ou duração para um jogador humano.

Há regressões específicas para impedir que o antigo controlador de “seguir e pular sempre” vença automaticamente e para verificar que um acerto seguido de nenhuma ação não gera uma cadeia de danos. A morte não causa dano ao jogador e só emite a dispersão e a vitória uma vez.

Capturas geradas pelos testes em `artifacts/` registram título, arena, pausa, vitória e tamanho de notebook. Elas não são necessárias para executar o jogo.

## Escopo da verificação

Não foi publicado em uma conta externa nem testado em todos os navegadores/hardwares. A validação confirma a versão local no Chrome, com WebGL e Canvas. Não há garantia de suporte mobile, gamepad ou acessibilidade não visual completa nesta demo.

A partitura e os testes de sinal verificam áudio não silencioso, finito, sem clipping no buffer e com continuidade na emenda. Isso não substitui a avaliação auditiva humana do timbre, do volume e do equilíbrio entre música e efeitos.
