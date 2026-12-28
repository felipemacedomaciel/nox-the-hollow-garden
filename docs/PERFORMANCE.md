# Desempenho: diagnóstico e validação

## Gargalos encontrados

1. **Uploads de Canvas em tela inteira durante o jogo.** Grama e névoa usavam texturas de 1440×810, redesenhadas e enviadas para a GPU a aproximadamente 30 Hz. Cada envio envolve até 4,45 MiB de pixels RGBA. No menu havia três camadas sendo atualizadas, incluindo o mundo invisível.
2. **Síntese síncrona de áudio no primeiro clique.** Quatro trilhas e o rugido eram calculados na thread principal, dentro da interação que iniciava o áudio.
3. **Trabalho sem mudança visual.** O HUD escrevia estilos e atributos repetidos; a cor do texto do puzzle era reaplicada a cada quadro, provocando regeneração de sua textura. Superfícies de puzzles também criavam arrays repetidos durante a física.

## Alterações

- `src/render/atmosphere.js`: um atlas de plantas, pintado apenas ao trocar de sala, com pequenos recortes animados por transformação. Mantém os tufos, raízes pendentes e alturas físicas das plataformas.
- Névoa e partículas usam imagens pequenas em cache. Não há mais upload de Canvas por quadro para essas camadas.
- Menu compartilha os recortes da grama. Um contêiner único permite ocultar e deixar de atualizar todo o mundo atrás do menu e das cutscenes.
- Atualizações repetidas durante a pausa são dispensadas.
- `src/audio/prepare.worker.js`: síntese de áudio fora da thread principal, antes de habilitar o início. O áudio continua sendo desbloqueado por interação do usuário. Os arrays intermediários são liberados após copiar para os buffers de áudio.
- Sem suporte a Worker, a síntese ocorre uma vez durante o carregamento, nunca no primeiro ataque. Sem Web Audio, o jogo continua funcionando.
- HUD só escreve valores alterados. A cor do texto não é reaplicada por quadro. Geometria estática da física é reutilizada.
- Física preservada em 120 passos/s. Renderização com alvo de 60 FPS e teto de 61 Hz para tolerar arredondamento do RAF: o limitador estrito de 60 Hz do Phaser descarta quadros válidos quando dois intervalos somam ligeiramente menos de 16,667 ms.
- Nenhuma alteração nos tempos dos ataques, alcance, salto, dash ou janelas de vulnerabilidade. O hit-stop de impacto continua intencional, distinto de um quadro lento.

## Medição reproduzível

```powershell
node tools/perf.cjs "$env:LOCALAPPDATA\Temp\opencode\nox-perf"
```

O comando abre Chrome headless, serve o projeto numa porta temporária local e mede menu, arena do boss, sala 9 e protótipo da gruta por cinco segundos cada. Salva JSON e perfis de CPU no diretório informado. É preciso executar antes/depois separadamente, sem outras suítes de navegador competindo por CPU/GPU.

O relatório distingue intervalos de RAF do navegador e intervalos de atualização efetiva do jogo. `interactionMs` inclui a automação do clique e não é uma medida isolada de latência de input. Leituras de heap não incluem toda a VRAM ou memória nativa de áudio.

### Diagnóstico inicial — Chrome/WebGL, Windows

| Cenário | RAF p95 | Quadros RAF acima de 25 ms | Tempo acumulado em uploads de Canvas, em 5 s |
|---|---:|---:|---:|
| Menu | 25,1 ms | 29 | 2.433 ms |
| Boss | 25,1 ms | 22 | 1.637 ms |
| Sala 9 | 16,9 ms | 9 | 1.818 ms |

Os números são amostras deste computador, não uma garantia para outros dispositivos. Os testes de regressão verificam ausência de repintura/upload contínuos, congelamento na pausa, ausência de atualizações do mundo no menu, limite de sprites/frames ao trocar de sala e fallback sem Worker.

### Após a otimização — mesma máquina e ferramenta

| Cenário | RAF p95 | Quadros RAF acima de 25 ms | Renderização efetiva em 5 s | p95 entre atualizações do jogo |
|---|---:|---:|---:|---:|
| Menu | 8,5 ms | 0 | 298 quadros, aproximadamente 60 FPS | 17,7 ms |
| Boss | 8,5 ms | 0 | 300 quadros, aproximadamente 60 FPS | 17,7 ms |
| Sala 9 | 8,5 ms | 0 | 301 quadros, aproximadamente 60 FPS | 17,6 ms |

- Zero repinturas da vegetação/névoa e zero uploads do atlas de vegetação durante cada janela de medição estável. Trocar de sala ainda atualiza o atlas uma vez.
- Zero tarefas acima de 50 ms nessas janelas.
- Clique inicial do áudio no menu: 1.465 → 76 ms observados pela automação; início da luta: 1.560 → 114 ms. Esses tempos incluem o Playwright e não representam uma garantia de latência de teclado.
- Heap JS observado na luta: 48,1 → 40,6 MiB; sala 9: 50,6 → 40,0 MiB. Não é uma auditoria completa de memória/VRAM.
- Não houve remoção de plantas ou redução da resolução das artes para obter esses resultados.

## Publicação

As alterações ficam locais até aprovação do usuário. GitHub e Pages não fazem parte da medição.
