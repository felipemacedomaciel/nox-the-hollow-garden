# Abismo Carmesim — capítulo 4

O quarto capítulo contém **oito salas de gameplay ampliadas**, quatro refúgios separados e uma arena de limiar. Não implementa o chefe final, a luta final nem um encerramento da narrativa.

## Percurso

| Índice do seletor (2702) | Tipo | Sala | Foco |
|---:|---|---|---|
| 1 | 1/8 | Ruínas do Abismo | Introdução aos jatos, meteoros e dash sobre o último vão |
| 2 | 2/8 | Travessia das Cinzas | Pedras frágeis, meteoros e selo de sangue temporizado |
| 3 | Refúgio 1/4 | Fogueira da Brasa | Escudos e sangue restaurados |
| 4 | 3/8 | Passarela das Brasas | Saltos do Saltarilho e mergulhos do Morcego de Cinzas |
| 5 | 4/8 | Fortaleza de Obsidiana | Armadura de sangue, projéteis e Cavaleiro da Fornalha |
| 6 | Refúgio 2/4 | Fogueira do Ferro | Descanso |
| 7 | 5/8 | Desfiladeiro Vulcânico | Verme de Lava, Cuspidor, pedras frágeis e vão longo |
| 8 | 6/8 | Pontes da Coroa Partida | Piso de pressão temporizado (dois jatos), inimigos mistos e proteção |
| 9 | Refúgio 3/4 | Fogueira dos Ecos | Descanso |
| 10 | 7/8 | Jardim em Cinzas | Segundo selo de sangue, arqueiros de brasa, morcego e armadura |
| 11 | 8/8 | Último Véu | Combate e perigos em crescendo; Espectro das Cinzas |
| 12 | Refúgio 4/4 | Fogueira do Limiar | Descanso antes do futuro chefe final |
| 13 | Arena | Catedral do Abismo | Espaço livre e portão silencioso, **sem chefe final** |

As salas de gameplay têm entre 3.360 e 4.100 unidades horizontais; a câmera acompanha Nox. O cenário é decorativo sem colidir com o jogador. Plataformas usam a geometria física e os jatos têm telegráficos antes de causar dano. Quedas na lava custam um escudo e retornam à última margem segura; os objetivos já concluídos e os inimigos derrotados são preservados. A morte retorna à última fogueira alcançada. Ao chegar ao limiar, o jogo permanece jogável na catedral, não declara vitória.

## Criaturas exclusivas

- Saltarilho de Brasa (2 HP): salto com ponto de pouso anunciado; abertura após pousar.
- Morcego de Cinzas (1 HP): patrulha aérea e mergulho com alvo fixo; cai vulnerável no patamar.
- Sentinela de Obsidiana (3 HP): proteção violeta quebrada apenas com sangue; investida horizontal com limite físico; janela de abertura.
- Cuspidor de Brasas (2 HP): mira travada, projétil visível, recuo e abertura longa.
- Verme de Lava (2 HP): recolhe-se, anuncia a área e salta de volta ao piso, onde fica vulnerável.
- Cavaleiro da Fornalha (6 HP, minichefe): investida e golpe de chão com ondas bidirecionais; HUD próprio e música de combate.
- Espectro das Cinzas (7 HP, minichefe): alterna mergulhos e disparos em leque; abre no chão.

As janelas douradas aceitam pisão, dash e sangue; marcas roxas indicam proteção. Nenhum deles causa dano extra ao Nox imediatamente após um dash bem-sucedido. Os modelos permanecem no patamar mesmo quando atacam. Os efeitos e sons reaproveitam a direção visual e sonora já aprovada, sem modificar o dash/sangue do jogador.

## Implementação e validação

- `src/game/abyss.js`: dados das salas, estado dos inimigos/perigos/selos, checkpoint, combate, progressão e limiar.
- `src/render/abyss.js`: câmera horizontal, arte de mecanismos, efeitos, animações ilustradas dos inimigos, refúgios e títulos.
- `assets/personagens/abismo-carmesim/`: sete grupos com 16 quadros PNG RGBA cada; prefixos de animação idle / windup / attack / recover / hurt / death.
- `tests/abyss.test.cjs`: regressão da campanha e colisões; teste do percurso completo por comandos de entrada normais, sem mudar estado como atalho. Testes isolados de colisão usam estados controlados.
- `tests/browser/abyss.spec.cjs`: percurso completo pelos eventos reais de teclado, câmera, seletor, refúgio e inspeção dos sete grupos de sprites.

O menu de depuração 2702 enumera todos os 13 espaços. O cabeçalho da fase conta somente as 8 salas de gameplay e apresenta os refúgios separadamente. Preview local `?abyss=1`, `?abyss=13` alcança a catedral diretamente para futura criação do chefe.
