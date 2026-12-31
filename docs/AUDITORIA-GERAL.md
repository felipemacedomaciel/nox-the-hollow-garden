# Auditoria geral após a expansão do Abismo Carmesim

## Escopo entregue
- Quatro capítulos, 61 espaços cadastrados (13 Estufa, 17 Gruta, 18 Campanário, 13 Abismo). No Abismo: oito salas grandes de gameplay, quatro refúgios e uma catedral de limiar, sem chefe final.
- 112 quadros de sprites autorais (5 inimigos comuns + 2 minibosses), todos PNG RGBA com 16 quadros por tipo, pivô no mesmo ponto e manifesto de bounds/hash.
- Uma fogueira original com bandeira de morcego em todos os 14 pontos de checkpoint. Preservada a lógica original dos capítulos anteriores.
- Mantidas as configurações aprovadas do dash, bolha de sangue, HUD minimalista, trilha, cenários e indicadores.

## Defeitos reproduzidos e corrigidos
1. Estufa: Carcereiro podia mirar a adaga em um lado e arremessar a partir da mão do outro se Nox atravessasse durante a defesa. Agora direção visual e mira são travadas no mesmo momento.
2. Gruta: Sentinela podia ficar suspensa quando recebia sangue para romper a armadura durante um salto. Agora termina a trajetória atual, aterrissa e então expõe a cabeça; cobre núcleo e corpo.
3. Abismo: apertar salto durante uma queda podia conservar o comando na fila após o resgate da lava e provocar salto involuntário na margem. Agora o resgate limpa os comandos pendentes.
4. Separação visual: a Cisterna Partida com Sentinela não diz mais que é um abrigo sem ameaça; informa checkpoint e passagem bloqueada. No Campanário, o título reduz a opacidade se Nox ou um inimigo ocupa o mesmo espaço durante a subida.
5. Rota do Abismo: portas bloqueadas respeitam o limite mesmo em salto/dash; a fuga da lava preserva objetivos e derrotas. Puzzles têm apoios retraversáveis e janelas temporizadas sinalizadas.

## Evidência de verificação
- `npm test`: testes de simulação, colisões, vida, puzzles, áudio, recursos e progressão.
- `npm run check`: todos os módulos JS, referências HTML, todos os manifestos legados, 112 novos PNGs e fogueira compartilhada.
- `tests/browser/abyss.spec.cjs`: 4 testes aprovados, incluindo rota integral por teclado real; 57 saltos, 33 dashes, 20 disparos, 16 inimigos vencidos, 5 eventos de dano e 2 quedas de lava recuperadas. Chegou à Catedral em modo jogável, sem vitória nem boss final.
- `tests/browser/checkpoint-art.spec.cjs`: 14 checkpoints confirmados, sprite no chão, sem vazamento visual ao sair da sala.
- `tools/audit-rooms.cjs`: 91 capturas em 61 espaços, incluindo início/meio/saída dos percursos largos/verticais; zero erro JS, falha HTTP, textura ausente, coordenada inválida ou texto fora do HUD nas verificações automatizadas. Pranchas em `artifacts/auditoria-geral/`. A inspeção em modo diagnóstico usa teleporte controlado e não substitui a validação de gameplay.
- Sondagens prolongadas dos mobs em todas as salas: sem NaN, saída do mundo ou fuga dos limites físicos nos estados exercitados.
- Revisão visual manual das pranchas, incluindo a altura dos minibosses e a posição das fogueiras.

Resultado final: 243 testes de lógica aprovados e 91 testes de navegador distintos aprovados (81 no primeiro lote, mais seis regressões atualizadas e aprovadas no reteste, e quatro testes completos do Abismo). As seis regressões antigas referiam-se à porta de testes, ao índice do Jardineiro e a representações gráficas/sonoras já substituídas; as novas asserções validam o comportamento real, inclusive posição de mecanismos, áudio sem Worker e ausência de pedidos externos. Auditoria cobre as condições exercitadas e não é garantia de ausência absoluta de bugs.

## Status
Local: `http://127.0.0.1:8799/?abyss=1`. Seletor de teste 2702: 13 espaços no capítulo 4. A catedral fica em `?abyss=13`. Sem commit, push, publicação ou chefe final.
