# Validação da entrega V1

Validação executada no ambiente Windows do projeto, com Node.js 26 e Chrome headless via Playwright.

- `npm run check`: referências HTML, sintaxe dos módulos, PNGs e SVGs verificados.
- `npm test`: **25 testes aprovados**, incluindo física, recarga/proteção do dash, salto, plataformas, boss, vitória/derrota e servidor.
- `npm run test:browser`: **12 testes aprovados** no navegador real:
  - Tela inicial e carregamento sem requisições externas.
  - Movimento, salto e dash pelo teclado.
  - Renderização da arena e das poses do boss.
  - Pausa ao perder foco e retomada sem tecla presa.
  - Vitória, derrota e nova tentativa.
  - Reinício durante dash sem acumular rastros órfãos.
  - Áudio, efeitos reduzidos e escala em notebook.
  - Mensagem de erro para asset ausente.
  - Fallback Canvas sem WebGL.
  - **Luta completa vencida somente com eventos de teclado**, sem alterar HP ou posições. O controlador espera as aberturas, desvia de investidas com dash e pula as ondas; a pontuação não foi simulada.
  - Reação ao golpe, recuo e bloqueio da flor protegida.
  - Animação de morte antes da vitória, com pausa e reinício restaurando a aparência do boss.

Além disso, a física passou por 20 mil passos pseudoaleatórios e uma simulação de combate completa desde o estado inicial.

Há regressões específicas para impedir que o antigo controlador de “seguir e pular sempre” vença automaticamente e para verificar que um acerto seguido de nenhuma ação não gera uma cadeia de danos. A morte não causa dano ao jogador e só emite a dispersão e a vitória uma vez.

Capturas geradas pelos testes em `artifacts/` registram título, arena, pausa, vitória e tamanho de notebook. Elas não são necessárias para executar o jogo.

## Escopo da verificação

Não foi publicado em uma conta externa nem testado em todos os navegadores/hardwares. A validação confirma a versão local no Chrome, com WebGL e Canvas. Não há garantia de suporte mobile, gamepad ou acessibilidade não visual completa nesta demo.
