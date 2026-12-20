# Validação da entrega V1

Validação executada no ambiente Windows do projeto, com Node.js 26 e Chrome headless via Playwright.

- `npm run check`: referências HTML, sintaxe dos módulos, PNGs e SVGs verificados.
- `npm test`: **21 testes aprovados**, incluindo física, recarga/proteção do dash, salto, plataformas, boss, vitória/derrota e servidor.
- `npm run test:browser`: **10 testes aprovados** no navegador real:
  - Tela inicial e carregamento sem requisições externas.
  - Movimento, salto e dash pelo teclado.
  - Renderização da arena e das poses do boss.
  - Pausa ao perder foco e retomada sem tecla presa.
  - Vitória, derrota e nova tentativa.
  - Reinício durante dash sem acumular rastros órfãos.
  - Áudio, efeitos reduzidos e escala em notebook.
  - Mensagem de erro para asset ausente.
  - Fallback Canvas sem WebGL.
  - **Luta completa vencida somente com eventos de teclado**, sem alterar HP ou posições. Esse teste usa um controlador automatizado que segue o boss e salta; a pontuação não foi simulada.

Além disso, a física passou por 20 mil passos pseudoaleatórios e uma simulação de combate completa desde o estado inicial.

Capturas geradas pelos testes em `artifacts/` registram título, arena, pausa, vitória e tamanho de notebook. Elas não são necessárias para executar o jogo.

## Escopo da verificação

Não foi publicado em uma conta externa nem testado em todos os navegadores/hardwares. A validação confirma a versão local no Chrome, com WebGL e Canvas. Não há garantia de suporte mobile, gamepad ou acessibilidade não visual completa nesta demo.
