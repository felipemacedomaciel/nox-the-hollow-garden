# Nox · Revisão de gameplay de 30/12/2026

Versão local para playtest. As anotações anteriores de percurso representam a versão anterior. Aqui a numeração da Gruta e do Campanário começa em 1. No Abismo, a coluna 2702 inclui os refúgios.

## Progressão e combate

- **Estufa** — Mantive a curva de entrada e o mapa. A bolha chega ao fim da fase. Não identifiquei recarga de travessia que justificasse corte aqui.
- **Gruta** — Seis sifões nas salas 3, 5, 13 e 15. Acrescentei um em Dutos Afogados e reposicionei o primeiro da Câmara dos Sifões para liberar a linha de tiro. Nas salas 5 e 15, acerte primeiro o da esquerda. O segundo fica apagado até sua vez. Só uma bolha de Nox aciona o alvo. As travessias das salas 4 e 14 mantêm o impulso nas bolhas de água.
- **Campanário** — Na Galeria dos Vitrais (2) e em Pendulares do Abismo (12), limpe o combate e devolva o disparo do emissor perto da saída. O anel ciano antecipa a emissão em 1,05 s. Velocidades de 355 e 465 px/s. O dispositivo repete a tentativa e só aceita seu próprio tiro refletido. O Vigia ajusta a velocidade para distâncias curtas. Investidas continuam fora da Contra-Maré. Retirei uma das recargas da arena final e mantive a da esquerda. Não encontrei falha reproduzível que justificasse mudar os ataques do Caranguejo, suas duas etapas ou a perseguição.
- **Abismo** — A sequência exige combinar o Salto do Sino com outros comandos. A rota testada usa o segundo salto nas oito salas. Os desníveis de 205 a 235 px excedem o salto simples de aproximadamente 157 px. As quatro fogueiras e a entrada da Catedral foram mantidas. Nenhuma edição na luta, entrada ou desfecho do Vesper.
- **Comandos** — Mantive os mapeamentos e a física de movimento, o dash e os custos das habilidades.

### Gruta · leitura dos encontros

| Inimigo | Papel e tratamento |
|---|---|
| Peixe | Mira travada e leque de três tiros a 355 px/s, espaçados em 0,24 s. Sair da linha de tiro abre espaço para contra-atacar. |
| Artilheiro | Disparo direto a 405 px/s e arco de 0,94 s. Destaque no núcleo e previsão do impacto. A colisão com o piso tem prioridade sobre acertos através da pedra. Explosão com aviso de 0,45 s e raio de 48 px. |
| Parasita | Protege o parceiro na sala 15. Realce no alvo para orientar o primeiro disparo. |
| Sentinela | Mantida sozinha na 9, com quatro vidas. Quebre a defesa com sangue e aproveite a abertura. |
| Caracol | Mantida a dupla investida. Induzir a corrida antes de atacar na recuperação. |
| Morcego | Mantido o mergulho diagonal com recuperação no chão. |
| Aranha | Mantida a espera no teto. Provocar a queda e reposicionar. |
| Sapo | Mantido o salto com ondas. Escolher onde aterrissar antes da resposta. |

Há 0,28 s de proteção de contato após ferir o inimigo. Retirei os pisos submersos das salas 6, 12 e 16. O resgate descarta a referência à plataforma atravessada e só registra apoio seco. A saída exige pousar na margem direita. Os tubos agora acompanham o apoio da balsa ou margem e as hastes alcançam a prateleira. O movimento da balsa continua vinculado à colisão.

**Sangue** — Removi créditos automáticos de 50 ou 75 nas salas reativas. Com até 25, enquanto faltar um sifão ou a defesa da Sentinela, fique um segundo em chão seco na entrada esquerda (x < 215) para recuperar até 26, suficiente para uma tentativa sem sacrificar vida. No Abismo, as fontes livres passaram de oito a cinco e as vinculadas a selos de duas a três. A recarga de percurso fornece 42/s até 51, preservando saldos maiores. A fonte do selo fecha após a resolução. Refúgios mantêm a recuperação.

### Abismo · oito travessias

| 2702 | Sala | Desnível | Decisão principal |
|---|---|---:|---|
| 1 | Ruínas do Abismo | 215 px | Aprender a atrasar o segundo salto no vão. A recarga exige um desvio. |
| 2 | Travessia das Cinzas | 205 px | Acertar o selo e cruzar a ponte frágil durante a abertura do jato. |
| 4 | Passarela das Brasas | 215 px | Placa de 5 s corta o jato. O novo Cuspidor cobre a chegada. |
| 5 | Fortaleza de Obsidiana | 220 px | Escolher o momento de abandonar o piso instável entre o Cuspidor e o Cavaleiro. |
| 7 | Desfiladeiro Vulcânico | 220 px | Refletir a 425 px/s para desligar o primeiro jato. Morcego na ilha final e recarga fora da linha direta. |
| 8 | Pontes da Coroa Partida | 220 px | Placa controla dois jatos por 6 s. A ponte fica protegida contra meteoros na janela de passagem. Nox ainda pode ser atingido. |
| 10 | Jardim em Cinzas | 235 px | Novo Saltarilho pressiona a aproximação ao selo. Vigiar o pouso e o guarda da saída. |
| 11 | Último Véu | 230 px | Refletir a 510 px/s, passar pelo verme e abrir o selo de 5 s para cruzar a ponte antes do espectro. |

O Cuspidor alterna tiro simples e bifurcado com indicação da mira. O arco do verme subiu de 115 para 185 px. O Saltarilho disputa o pouso, o Morcego cruza a trajetória aérea e a Sentinela segura a plataforma. O resgate da lava respeita os limites do apoio seguro no lado alcançado. Os emissores funcionam mesmo depois de eliminar os inimigos.

## Arte para o Alfred

Use a Estufa como referência de contorno e sombra. Nenhum sprite foi redesenhado. Os tamanhos são os dos arquivos em pixels, antes da escala do jogo. Os quadros descritos são pedidos de produção. Caminhos relativos à raiz do jogo.

**Já resolvido por código** — apoio dos tubos e hastes, ordem e iluminação dos sifões, indicação dos núcleos e dos impactos, leitura da mira e anel do emissor. Preservar pontos de encaixe e superfícies de colisão nos novos quadros.

| Fase e local | Arquivo atual | Dimensões | Problema e animação sugerida |
|---|---|---|---|
| 2 · 3/5/13/15 | assets/cenarios/mecanismos-v3/valve.png | 315×313 | Roda de cobre parece encanamento industrial. Sifão orgânico com dois encaixes visíveis, repouso, pulso e ativação. |
| 2 · balsa da 3 | assets/cenarios/gruta-fungica/kit/platforms/mycelium-raft.png | 256×160 | Parece prateleira fixa. Três quadros de flexão das raízes, topo imóvel no recorte 212×50 em (22,33). |
| 2 · peixe 1/4/5/7/13 | assets/mobs/fase-2/fungal-fish/idle-01.png | 512×512 | Boca brilhante domina a silhueta. Preparar 2, disparar 3, recuperar 2. |
| 2 · peixe | assets/habilidades/combate-v3/water-shot.png | 232×230 | Esfera muito polida. Rotação 3 e impacto 2 com contorno desenhado. |
| 2 · artilheiro 11/15 | assets/habilidades/combate-v3/spore-shot.png | 228×230 | Esporo pouco distinto do tiro direto. Voo 3 e ruptura 3. |
| 2 · artilheiro 11/15 | assets/mobs/fase-2/artillery/idle-01.png | 512×512 | Pés finos e núcleo perdido no corpo. Inflar, disparar, interromper e recolher sem deslocar os pés. |
| 2 · caracol 1/4/5 | assets/mobs/fase-2/armored-snail/attack-01.png | 512×512 | Recuperação semelhante ao ataque. Separar retração, corrida e abertura do casco. |
| 3 · 2/12 e 4 · 7/11 | assets/cenarios/mecanismos-v3/receiver.png | 256×289 | Losango vermelho sugere sangue. Variante ciano exclusiva para eco com espera, carga, retorno e acerto. |
| 3 · Vigia | assets/mobs/fase-3/efeitos-campanario/glass-shard.png | 256×256 | Perde o contorno sobre o vitral. Giro 3 e estilhaço 2. |
| 4 · 4/5/7/10/11 | assets/cenarios/abismo-carmesim/efeitos/meteor/body.png | 160×160 | Reuso confunde brasa e meteoro. Separar tiro, retorno e queda com voo e impacto próprios. |
| 4 · lava | assets/cenarios/abismo-carmesim/efeitos/lava-v2/lava-surface/surface-01.png | 768×64 | Repetição escura. Três quadros contínuos com borda laranja na altura do perigo. |
| 4 · pontes 8/11 | assets/cenarios/abismo-carmesim/plataformas/unstable-intact.png | 320×152 | Topo parecido com piso seguro. Íntegro, fissura e desmoronamento. |
| 4 · 4/5/7/10/11 | assets/personagens/abismo-carmesim/cinder-spitter/idle-1.png | 320×320 | Boca se mistura ao fundo. Diferenciar preparação simples e dupla. |
| 4 · 4/7/8/10 | assets/personagens/abismo-carmesim/ash-bat/idle-1.png | 320×320 | Silhueta escura a 70 px. Abrir asas e contrair antes do mergulho. |
| 4 · 4/8/10 | assets/personagens/abismo-carmesim/ember-hopper/idle-1.png | 320×320 | Casco lembra o verme. Destacar patas na compressão, decolagem e pouso. |
| 4 · 7/11 | assets/personagens/abismo-carmesim/lava-worm/idle-1.png | 320×320 | Corpo pouco distinto na lava. Segmentos visíveis na subida, arco e retorno. |

Nos quatro últimos conjuntos manter a base y=300 e a sequência de 4 quadros em repouso, 3 de preparação, 4 de ataque, 3 de recuperação, 1 de dano e 1 de morte.


## Validação

- npm.cmd run check concluiu a conferência de referências, scripts e assets. Conferi também os caminhos e dimensões dos 16 PNGs da tabela.
- npm.cmd test passou em 334 de 334 testes de lógica. A cobertura inclui recursos, portas, dano, habilidades, checkpoints e progressão.
- A rota de teclado parte do menu e termina com vitória e reencontro. Atualizei a gravação de comandos da Gruta, os percursos do Campanário e Abismo e a continuação pela luta final. A simulação usa passos de tempo controlados, com escolha de padrão determinística no Caranguejo. As inspeções isoladas com atalhos são independentes dessa campanha.
- A campanha visitou 61 salas e registrou seis sifões, seis defesas com Contra-Maré, quatro mecanismos de retorno, três selos e duas placas no Abismo. Na travessia do Abismo houve oito saltos duplos, 19 inimigos derrotados e quatro quedas. A luta final percorreu as três etapas.
- As 3.478 verificações de sprites cobriram 29 tipos e 300 combinações de textura e quadro. Conferem a região central das poses amostradas. Não comprovam precisão de cada pixel, visibilidade em todas as sobreposições nem ausência de dano injusto em todas as sequências possíveis.
- Quatro casos de Gamepad API passaram com controle simulado. Incluem a entrada normal em / sem interface de teste, tutorial, pausa, retomada, checkpoint e reflexão no Abismo. Falta avaliar a sensação com controle físico.

### Desempenho local

Chromium automatizado com Intel UHD via ANGLE/D3D11. Amostras de 2,2 s por cena com tools/audit-runtime.cjs. Abertura em 5,08 s para 49,6 MiB. Nenhum quadro acima de 50 ms nas amostras. O percentil 95 indica o tempo dentro do qual terminaram 95% das medições de trabalho do jogo por quadro.

| Cena | FPS médio | Trabalho p95 em ms |
|---|---:|---:|
| Estufa | 119,95 | 1,8 |
| Jardineiro | 118,17 | 0,9 |
| Gruta | 119,98 | 1,3 |
| Axolote | 119,94 | 1,1 |
| Subida | 119,98 | 1,5 |
| Caranguejo | 119,88 | 2,3 |
| Perseguição | 120,07 | 1,5 |
| Pontes | 120,06 | 2,4 |
| Último Véu | 120,00 | 2,1 |

Duas voltas de 61 transições deram médias de 20,3 e 17,71 ms e p95 de 39,6 e 37,1 ms. Nenhum erro registrado no benchmark. São medições curtas, sujeitas a cache, energia e carga do notebook. Não estimam a estabilidade térmica de uma sessão longa.

### Próximo playtest

Inicie por INICIAR-JOGO.cmd. Vale observar se a ordem dos sifões é intuitiva, se o anel ciano ensina a devolução sem explicação e se as pontes continuam justas quando o segundo salto sai cedo. A rota automatizada demonstra uma solução completa. A dificuldade percebida, a leitura visual e as rotas improvisadas ainda precisam de avaliação humana.

### Registro das baterias de navegador

O Playwright lista 112 casos em 24 arquivos. A primeira bateria chegou ao caso 109/109 e travou ao encerrar o servidor local, sem resumo final. O único erro exibido foi uma asserção da Gruta que ainda procurava o piso submerso removido. Atualizei o caso para verificar a ausência do piso e o resgate na água. Com servidor em porta temporária, passaram 15/15 casos de Gruta e campanha, 4/4 de controle e 8/8 do Campanário. Há sobreposição entre as baterias. A campanha contínua usa /?test=1 e pula a abertura pelo botão do menu. O teste independente de entrada com controle usa a página normal.
