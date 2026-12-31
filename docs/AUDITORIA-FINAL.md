# Nox: The Hollow Garden — auditoria de 30/12/2026

**A campanha atual é atravessável do menu à porta fechada da Catedral do Abismo.** O teste contínuo passou pelas 61 salas com comandos de teclado, conquistou o cálice e venceu os três chefes existentes. Não há chefe final nem desfecho novo.

Na época, a versão de trabalho permaneceu na branch local `trabalho/auditoria-nox-local`. A comparação usa uma cópia do código que já estava em edição, incluindo as mudanças ainda sem commit. Nenhum arquivo de arte ou de som foi substituído. Não houve publicação, push ou commit durante esta auditoria histórica.

Para jogar, abra `INICIAR-JOGO.cmd` na raiz do projeto. O iniciador usa o Node local, prefere a porta 8799 e seleciona outra porta livre se necessário. Para testar uma sala isoladamente, termine ou pule o rapto, avance um pouco, volte ao início da primeira sala e digite **2702**.

- [Percurso das 61 salas](PERCURSO-61-SALAS.md) reúne os encontros, mecanismos, vistas e tempos de entrada por sala.
- [Medições em JSON](auditoria-2026-12-30.json) reúne os valores por cenário, as duas voltas, o uso de memória e a análise dos 57 arquivos de áudio.

## O que melhorou

O ganho principal foi a redução dos quadros lentos. No teste normal, **1 de 5.398 quadros** passou de 16,67 ms, frente a 8 de 5.390 antes. Com a CPU limitada e comandos contínuos, a parcela acima desse limite caiu de 22,5% para 6,0%. Ainda há picos, especialmente em entradas de sala.

### Cenários em tempo real

| Métrica | Antes | Depois |
|---|---:|---:|
| Pronto para iniciar, uma carga local | 5,001 s | 3,626 s |
| FPS médio | 119,70 | 119,93 |
| Intervalo médio entre quadros | 8,35 ms | 8,34 ms |
| Intervalo p95 / p99 | 9,1 / 9,5 ms | 9,0 / 9,4 ms |
| Pior intervalo | 38,8 ms | 25,1 ms |
| Quadros acima de 16,67 / 25 / 50 ms | 8 / 3 / 0 | 1 / 1 / 0 |
| Trabalho médio do Phaser por quadro | 1,19 ms | 0,87 ms |
| Trabalho p95 / p99 / máximo | 2,3 / 2,9 / 5,1 ms | 1,6 / 1,9 / 3,0 ms |
| Primeira volta de 61 trocas, média / p95 / máximo | 31,01 / 52,4 / 57,9 ms | 18,57 / 36,2 / 50,1 ms |
| Segunda volta de 61 trocas, média / p95 / máximo | 21,75 / 43,2 / 51,2 ms | 15,79 / 29,9 / 34,5 ms |

### Movimento e combate com CPU limitada em 4×

O Chrome reduziu artificialmente a velocidade da CPU. O teste alternou direção, pulo, dash e disparo durante quatro segundos por cenário. A IA e os mecanismos permaneceram ativos. O jogador recebeu proteção de diagnóstico para impedir que uma morte interrompesse a medição. Cada caso usa a mesma sequência de comandos, com pequenas variações no número de passos e nos ataques aleatórios.

| Métrica | Antes | Depois |
|---|---:|---:|
| Quadros observados | 2.687 | 3.545 |
| FPS médio | 74,47 | 98,37 |
| Intervalo médio | 13,43 ms | 10,17 ms |
| Intervalo p95 / p99 | 24,8 / 32,8 ms | 17,1 / 21,5 ms |
| Pior intervalo | 93,9 ms | 71,7 ms |
| Acima de 16,67 / 25 / 50 ms | 604 / 131 / 2 | 211 / 12 / 1 |
| Trabalho médio do Phaser | 8,96 ms | 5,37 ms |
| Trabalho p95 / p99 / máximo | 18,1 / 24,8 / 47,3 ms | 10,4 / 13,9 / 19,0 ms |
| Ordenações da camada do mundo | 329 | 194 |

| Cenário sob carga | FPS antes → depois | p95 em ms | Pior quadro em ms |
|---|---:|---:|---:|
| Coração do viveiro | 63,82 → 92,90 | 26,2 → 18,1 | 45,9 → 36,9 |
| Jardineiro Oco | 95,66 → 102,26 | 17,0 → 14,8 | 93,9 → 71,7 |
| Espelho dos esporos | 81,66 → 104,88 | 21,8 → 15,4 | 45,1 → 22,5 |
| Axolote Ancestral | 108,46 → 113,36 | 15,3 → 13,0 | 31,4 → 44,5 |
| Subida do Campanário | 65,34 → 92,50 | 26,2 → 17,4 | 41,7 → 27,3 |
| Caranguejo, arena inferior | 52,50 → 79,97 | 31,0 → 21,6 | 37,3 → 31,1 |
| A Fuga do Sino | 68,78 → 110,17 | 24,3 → 13,8 | 36,7 → 20,8 |
| Pontes da Coroa Partida | 63,02 → 88,60 | 30,7 → 18,0 | 52,3 → 26,5 |
| Último Véu | 71,10 → 100,71 | 26,0 → 17,1 | 34,4 → 25,1 |

**Limites da medição.** Chrome 159.0.8154.113 em segundo plano no modo headless, janela de 1366 × 768, WebGL via ANGLE e Intel UHD Graphics em Direct3D 11, Core i5-13420H. A configuração interna de 1440 × 810 e a física de 120 passos por segundo foram preservadas. Os cenários normais usam cinco segundos cada, após 1,2 s de aquecimento e sem movimento programado. É um par de medições locais por condição. A redução artificial de CPU não equivale a um segundo computador. Não houve medição de autonomia, aquecimento prolongado ou apresentação dos quadros no painel físico de um Aspire Go 15.

O intervalo é medido de um fim de renderização do Phaser ao seguinte. O p95 é o tempo que 95% dos quadros não ultrapassaram. O trabalho é o tempo decorrido entre o início do passo e o fim da renderização na thread principal. Ele não mede diretamente o tempo da GPU ou a ocupação total do processador.

**Onde ainda se pode sentir uma pausa.** O pico de 71,7 ms coincidiu com o fim da entrada curta do Jardineiro. Naquele quadro, o trecho instrumentado do Phaser ocupou 5,2 ms. A origem do restante do intervalo não foi isolada. No Axolote, o p95 melhorou sob carga, mas o pior intervalo subiu de 31,4 para 44,5 ms. A primeira seleção direta de Pontes levou 92 ms e a de Espelho dos esporos levou 79 ms, contra 114 e 58 ms antes. Essas primeiras entradas são separadas das duas voltas de 61 trocas, que já têm recursos em cache. Não há garantia de 60 FPS em todos os instantes.

### Memória e estabilidade

| Após duas voltas e coleta de lixo | Antes | Depois |
|---|---:|---:|
| Heap JavaScript em uso | 11,36 MiB | 10,22 MiB |
| Armazenamento externo informado pelo V8 | 174,95 MiB | 72,85 MiB |
| Texturas registradas | 839 | 747 |
| Tamanho teórico dos pixels RGBA | 925,3 MiB | 817,2 MiB |
| Áudio decodificado em cache | 74,8 MiB | 53,2 MiB |
| Listeners registrados pelo navegador | 1.964 | 1.287 |
| Objetos diretos na camada do mundo | 193 | 194 |

As medidas têm escopos diferentes e não devem ser somadas. O armazenamento externo corresponde a `backingStorageSize` do Chrome. A projeção RGBA multiplica largura por altura e quatro bytes por pixel. Nenhum dos dois é a RAM total do jogo ou a VRAM observada.

Na versão final, as duas voltas terminaram com os mesmos 1.287 listeners, 747 texturas, 194 objetos, 1.399 nós, 72,85 MiB externos, uma fonte musical e zero efeitos ativos após a espera. O heap variou de 10,08 para 10,22 MiB. O objeto adicional é o contêiner reutilizável de partículas. Não houve crescimento contínuo detectável nesse recorte. A queda de listeners acompanha a mudança de carregador e não demonstra que todos os registros eliminados fossem duplicados.

## Correções implementadas

### Combate e progressão

- **Jardineiro Oco.** O dash aéreo que cruza a flor amarela passou a causar um acerto. Cruzar as raízes no chão permanece uma esquiva. O acerto não conta como pisão, não causa rebote e tem proteção curta contra contato com o mesmo corpo.
- **Axolote Ancestral.** O dash verifica a cabeça deslocada conforme a direção do chefe. A aura continua exigindo sangue. O aviso da cauda acompanha o apoio atingido e o aviso da rajada usa os mesmos ângulos do disparo. As bolhas inimigas ficaram centradas nas colisões.
- **Caranguejo do Sino Partido.** Apliquei a regra das marcas amarelas às pinças, patas e ao núcleo exposto. Pisão, dash e sangue podem acertar a superfície marcada. O primeiro disparo no núcleo protegido rompe a aura e um novo golpe na abertura finaliza a luta. Mantive os três pontos de cada membro e o ponto do núcleo, conforme o código recebido. A descrição anterior de dois pisões por membro estava desatualizada.
- **Projéteis e perigos.** A validade passa a ser verificada antes de aplicar dano. Isso impede impactos no último passo de projéteis ou áreas já expiradas. Mantive os projéteis hostis do Abismo legíveis até o fim da janela perigosa. A erupção do Parasita agora sinaliza também a altura de 85 unidades que pode atingir o Nox no ar.
- **Recuperação.** Os checkpoints da Gruta zeram as recargas de dash e disparo. O contador de distância dos passos reinicia nas entradas. As mensagens de retorno distinguem início de fase, descanso e checkpoint. Não alterei vida, velocidade, gravidade, duração dos ataques ou condições de progressão por preferência de dificuldade.

### Imagem, interface e som

- Os avisos temporários agora cedem espaço ao texto da passagem quando desaparecem. A barra de vida dos chefes recebeu margens proporcionais. A troca de sala limpa nomes de encontros anteriores. Foram verificados menu, tutorial, pausa, rapto, HUD, portas, fogueiras e tela de retorno.
- Mantive a arte, as cores, a cadência e o tamanho do dash e da bolha de sangue do Nox. A reutilização das imagens do rastro é interna. Os avisos ajustados pertencem aos ataques inimigos.
- Corrigi a troca rápida de trilha em que uma decodificação atrasada podia substituir a música da sala atual. Pausa e silêncio invalidam trocas pendentes. Removi acionamentos redundantes e suavizei os dois extremos das faixas com uma curva de 2 ms em memória. O cache mantém a faixa ativa e uma alternativa.
- O Chrome decodificou 10 músicas e 47 efeitos locais a 48 kHz. As músicas brutas ficaram entre −19,41 e −18,77 dBFS RMS. Os maiores picos normalizados foram 0,758 nas músicas e 0,851 nos efeitos. A maior diferença na emenda original foi 0,0407 na faixa do Axolote. O teste de seis faixas encontrou zero nas extremidades tratadas. Os rugidos são deliberadamente mais fortes e o limitador permanece ativo. Não alterei os volumes globais. A validação foi instrumental, com sinal real no Web Audio, sem avaliação auditiva humana em fones ou caixas.
- **Assets externos necessários agora** — nenhum defeito confirmado exigiu nova ilustração, pose ou animação. Os ajustes usam os arquivos existentes e desenho por código. O material do chefe final está fora deste escopo.

### Renderização e manutenção

- Os fundos pintados que não consultam pixels individuais deixam de manter cópias integrais para leitura. Há reaproveitamento de pedras e pisos equivalentes, liberação do cenário anterior do Abismo e menos carregamentos de poses sem uso. Os arquivos originais foram preservados.
- A animação do vento continua sobre o atlas. Evitei repintar vegetação estática e repetir o cálculo do perfil das ondas. Poeira, partículas e rastro reutilizam imagens. O modo Canvas conserva o desenho das partículas por gráficos para manter suas cores.
- O painel do Abismo deixou de reescrever a mesma informação a cada quadro. Em Pontes, as mutações observadas no documento caíram de 612 para 11 em cinco segundos. Em Último Véu, de 610 para 12.
- Centralizei a visibilidade da barra de chefes, o descarte de efeitos e as regras comuns de acerto. Removi um ramo inalcançável da Sentinela e reaproveitei a lista de plataformas quando a geometria não muda. A IA continua ativa e os cenários mantêm a resolução e o parallax.

## Validação final

| Verificação | Resultado |
|---|---|
| Lógica antes da intervenção | 243 de 243 |
| Novos testes de lógica | 21, incluindo 16 falhas reproduzidas no lote inicial de regressão |
| Lógica após as correções | **264 de 264** |
| Chrome com Playwright | **94 de 94**, em 6,5 min na rodada final |
| Painel 2702 | 61 salas, 91 capturas normais e 91 com diagnóstico de colisão |
| Percurso contínuo no navegador | 61 salas, 29 tipos de inimigo, 292 combinações de tipo, textura e quadro, 3.462 verificações de centro de colisão |
| Integridade | `npm run check` aprovado, incluindo 88 PNGs do Caranguejo, 112 quadros do Abismo e a fogueira compartilhada |

O relatório anterior citava 91 testes de navegador. A árvore recebida registrou 90 casos executáveis no Playwright. Mantive os 90 e acrescentei quatro. A primeira execução registrou os 90 resultados positivos, mas a rotina que fecha o servidor de testes permaneceu aberta no ambiente. A rodada final usou o mesmo servidor local em porta dinâmica, com encerramento explícito e dois workers. O Playwright retornou o resumo de 94 aprovados. As 91 imagens por inspeção são contadas separadamente.

**Fluxo normal.** O teste parte do menu, inicia o tutorial e usa a opção de pular a abertura. A cena do rapto também foi testada separadamente. A campanha usa eventos do teclado e o relógio acelerado de testes. Não há teleporte, reposicionamento, cura artificial, morte forçada de inimigos ou desbloqueio de porta nessa partida. Apenas a escolha aleatória de ataque do Caranguejo foi fixada no teste, para reproduzir a mesma sequência. A versão jogável permanece aleatória.

- Estufa, 13 salas. Foram vencidos os 11 inimigos, os mecanismos e o Jardineiro. O cálice foi obtido na rota.
- Gruta, 17 salas. A campanha passou por 19 inimigos e pelo Axolote, com cinco sifões, quatro contatos de sequência em bolhas e dois resgates na água. A Sentinela segue sozinha na Cisterna Partida.
- Campanário, 18 salas. Os 21 encontros com inimigos e minibosses, o contrapeso, as placas, os selos, as duas arenas do Caranguejo e a perseguição permitiram a entrada no Abismo.
- Abismo, 13 espaços. Permanecem as oito salas principais, quatro fogueiras e a catedral. Foram derrotados 16 inimigos, incluindo os dois minibosses. A travessia teve duas recuperações na lava e terminou com a porta fechada, sem falsa vitória.

A partida registrou 435 saltos, 226 dashes e 80 disparos. O aumento de exigência se concentrou nos inimigos com aura, nos mecanismos combinados e nos trechos longos. A rota comprova que a progressão é possível. Ela não estima a dificuldade para um jogador iniciante. A checagem geométrica compara o centro físico com o retângulo exibido e é complementada por testes de borda, máscaras do Caranguejo e inspeção visual. Ela não verifica cada pixel de toda pose.

**Inspeção visual.** O script libera o painel digitando 2702 após sair e voltar ao início. Usa seleções de sala e reposicionamento protegido para observar entrada, meio e final dos trechos extensos ou verticais. As duas varreduras terminaram sem erro de JavaScript, falha HTTP, textura ausente, coordenada inválida, texto fora dos limites ou sobreposição detectada nas amostras. Os avisos e a barra de chefe também foram testados em 1366 × 768, 1024 × 768 e 800 × 600.

## Repetição local

Execute na raiz do projeto com as dependências já instaladas. Para medir, mantenha a suíte de navegador e outras cargas pesadas fechadas.

```powershell
npm test
npm run check
npm run test:browser
node tools/audit-rooms.cjs
node tools/audit-runtime.cjs artifacts/runtime.json
$env:AUDIT_STRESS = '1'
$env:SAMPLE_MS = '4000'
node tools/audit-runtime.cjs artifacts/runtime-stress.json
Remove-Item Env:AUDIT_STRESS, Env:SAMPLE_MS
```

Os registros desta execução ficam em `artifacts/final-30/`. Os arquivos brutos principais são `before.json`, `final.json`, `stress-before.json`, `stress-final.json`, `audio.json`, `all.log`, `units-final.log`, `screens/report.json` e `hitboxes/report.json`. A pasta local de artefatos fica fora do Git. O comparativo resumido em JSON está em `docs`.

**Decisões pendentes.** Nenhuma impede o teste desta versão. O desenho do chefe final e a conclusão da história continuam reservados para a próxima etapa.
