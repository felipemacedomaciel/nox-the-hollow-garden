# Campanario dos Ecos - refinamento local das salas 01 e 02

Branch: `trabalho/campanario-prototipo`. Nao publicado, sem merge. Nenhuma sala nova, mob ou boss. Alteracoes preexistentes nos arquivos da gruta foram preservadas; este refinamento nao modifica sua logica.

## Jogar

- Jogo completo: `http://localhost:8796/`
- Subida: `http://localhost:8796/?tower=1`
- Galeria: `http://localhost:8796/?tower=2`
- Painel 2702: apos a abertura, volte ao inicio da primeira sala, escolha a fase 3 e uma das duas salas.

## Mecanicas

- Mantidas as 17 superficies da subida; os primeiros saltos permanecem simples. As plataformas 03 e 04 sao pendulos em oposicao, com janela de alinhamento em ciclo de aproximadamente 4,3 s.
- Dois blocos de pedra telescopicos (07 e 13), ciclo de 4,8 s com pausa de 0,7 s nas extremidades. Funcionam como apoios moveis, sem esmagamento/dano inevitavel. Pequenos patamares fixos com lampadas assinalam pontos de observacao.
- Contrapeso: na plataforma 09, fique sobre o selo de recarga para recuperar sangue. Atire com X no receptor; a plataforma 10 sobe por 6,5 s (incluindo deslocamento). A janela pode ser reaberta quantas vezes necessario. A recarga e local e nao consome escudo. Passar pelo apoio superior conclui o objetivo da porta; se cair ate o limite inferior, o trecho e o mecanismo reiniciam sem perda do sangue/vida ja adquiridos.
- A passagem da sala 1 para 2 e da gruta para a torre permanece natural. A galeria preserva o percurso horizontal e nao exige objetivos inexistentes.

## Cenario e desempenho

- Arte inteiramente procedural: alvenaria irregular, juntas, desgaste, arcos, pilares, vitrais quebrados, sinos, correntes, luzes em ambar/violeta, detalhes de bronze e raizes.
- Tres camadas em parallax (0,55 / 0,82 / 1,0) e fundos distintos: torre assimetrica e galeria com rosacea. Texturas Canvas por sala/camada e superficies sao cacheadas, com descarte dos sprites fora de uso; apenas mecanismos, poeira e posicoes mudam por quadro. Efeitos reduzidos desativam parallax e poeira.
- A arte e programatica; ainda nao tem a riqueza de sombreado e traco dos sprites ilustrados do jogo. Nenhum asset externo foi solicitado ou incorporado.

## Validacao

- `npm test`: 157 testes aprovados. Testes do modelo incluem a subida completa com seis horarios iniciais, alinhamento, ciclos e transporte, disparo de sangue real, recarga com sangue zerado, expiracao, reativacao, queda natural e portas.
- Browser Chromium: testes dedicados, com teclado nativo no primeiro salto e eventos de teclado reais no percurso integral (20 saltos sobre apoios, sem editar a posicao para atravessar). Inclui recarga de sangue a partir de zero, contrapeso, transicao, painel 2702 e queda. 2/2 testes dedicados aprovados; auditoria mais ampla do browser nao refeita.
- HUD observado no Chromium local: 59-60 FPS estaveis nas duas salas com mecanismos animados; sem erros de pagina. Comparacao com a medicao anterior (60 FPS) sem queda relevante em estado estavel; nao e benchmark de dispositivos.
## Integracao do kit ilustrado V1

- Importado `Nox-Campanario-Assets-V1.zip` para `assets/cenarios/campanario-dos-ecos`, mantendo os 18 PNGs, manifest e README originais. O ZIP de entrada permanece intacto.
- As plataformas fixas usam extremidades espelhadas e meios modulares, compostos a 2x em texturas cacheadas. As plataformas pendulares e blocos moveis usam sprites individuais com a origem alinhada a linha real de pisada, seguindo os offsets de superficie do manifest e a extensao opaca da borda. Sem alteracao de geometria, hitbox ou movimento.
- Correntes compostas de elos separados e conectadas aos olhais ilustrados; suportes, hastes, engrenagens, trilhos, receptor, nucleo e selo independentes e animados/atualizados por codigo. A recarga ocupa visualmente a largura real da zona (114 px). Sinos ilustrados compostos nas texturas cacheadas do fundo e lanternas nos patamares fixos.
- Mantido o fundo procedural, parallax, controles e percurso. Porta, arquitetura ampla e efeitos continuam procedurais. Nenhum mob, boss ou sala criada.
- Validacao: 18 PNGs RGBA e dimensoes verificadas pelo `npm run check`; 157 testes de modelo aprovados; 2 testes Playwright da torre aprovados, incluindo checagem de texturas, contatos, correntes, receptor, painel 2702 e travessia completa pelo teclado. Inspecao visual de capturas das duas salas e do elevador ativo. Sem publicacao ou merge.

## Assets V2

O kit V2 substitui os 18 PNGs ativos. A versao V1 extraida foi preservada em `assets/cenarios/arquivos-originais/campanario-v1`. Os ZIPs V1 e V2 foram organizados em `assets/pacotes` na pasta original do projeto. Superficies visuais e centro do receptor foram ajustados ao manifest V2, sem mudar fisica. Testes de navegador cobrem percurso e puzzle, e as capturas foram inspecionadas. A aparencia ainda depende de aprovacao visual do Felipe.

## Guardiao Desmontado

Primeiro encontro em plataforma fixa 05, sozinho. Dois acertos em brechas, patrulha, aviso de investida, recuperacao amarela, desmontagem, pausa e reconstrucao. Pisao, sangue e dash respeitam abertura. Entrada na galeria exige derrotar o guardiao e concluir contrapeso. Ao cair ate o limite inferior a sala reinicia, incluindo o inimigo. 29 quadros originais em `assets/mobs/fase-3/guardiao-desmontado`; ZIP guardado na pasta `assets/pacotes` do projeto original. Testes de fisica e combate executados no modelo, trajeto e interacao verificados no navegador com teclado. O percurso automatizado de plataformas prepara o guardiao como derrotado e o combate e exercitado por teste dedicado.

## Porta do Campanario

Portas aberta e fechada em `assets/cenarios/campanario-dos-ecos/decoracao`, com escala 105x147 e base no piso. Textura acompanha `exitOpen` e nao altera regras ou colisao. ZIP original organizado em `assets/pacotes` na pasta original do projeto. Teste de navegador verificou porta bloqueada, objetivos, desbloqueio, alinhamento e passagem para a galeria, com captura visual das duas salas.

## Expansao local: salas 03 a 06 (29/12/2026)

- Sala 02 passa a apresentar o Morcego do Sino. Sala 03, Claustro dos Sinos: Sino Andarilho, placas de pressao e elevador fisico. Sala 04, Poco dos Contrapesos: Vigia dos Vitrais, dois selos de sangue, recarga e pistao liberado pelo primeiro selo. Sala 05, Trama das Correntes: dois Teceloes, plataformas sincronizadas e placas que liberam o mecanismo. Sala 06, Coroa dos Ecos: combate combinado e dois selos. Sem boss novo.
- Os mobs usam os PNGs recebidos, animacoes por estado, abertura amarela, HP e dano por pisao/dash/sangue somente durante a abertura. O vigia trava a mira antes de atirar; o sino emite ondas laterais; o morcego mergulha; o tecelao patrulha um trilho e desce pela corrente.
- Portas condicionadas a todos os mobs e objetivos. Fase 3 possui seis entradas no painel 2702 e previews locais ?tower=1 a ?tower=6.
- Assets: assets/mobs/fase-3/{bell-bat,walking-bell,glass-watcher,chain-weaver,efeitos-campanario}; manifest e originais separados. ZIP de entrada arquivado em assets/pacotes no diretorio de entrega.
- Testes de modelo: rotas por comandos de salto com combate/objetivos isolados, dano, abertura, mecanismo fisico, refil, portas e transicao. Dificuldade de combate completo e FPS ainda precisam de uma rodada humana.
## Expansao local: salas 07 a 17 (29/12/2026)

- Campanario ampliado para 17 salas jogaveis e conectadas, com novas escaladas, travessias, combinacoes de mecanismos, pendulos, selos de sangue e placas de pressao. Guardiao Desmontado aparece em nove salas (dez unidades). A sala 17 e um repouso antes do futuro chefe principal; nenhuma arena ou batalha falsa foi criada para esse chefe.
- Sino Fantasma: voo, ondas espectrais e janela de recuperacao. Mimico: disfarce de porta, revelacao, investida, mordida e escudo rompido por sangue. Cavaleiro do Bronze (sala 10, cinco HP): arena individual, escudo de sangue, ataque de martelo e ondas no piso, investida e salto. Carrasco das Correntes (sala 15, seis HP): arena individual, mira, gancho horizontal/vertical, mergulho e recuperacao preso ao chao. Todos respeitam o marcador amarelo e os tres ataques do jogador nas aberturas; as portas exigem inimigos e puzzles, inclusive o fim da animacao de derrota dos minibosses. Recargas locais garantem novas tentativas com sangue.
- Assets: 72 poses e seis efeitos/partes recebidos, com limites opacos registrados no manifest-v2.json para alinhamento. Mobs em assets/mobs/fase-3, minibosses em assets/bosses/fase-3, materiais de origem separados. O pacote TESTE tem poses faltantes/incompletas; foram reutilizadas poses existentes e efeitos por codigo, sem criar quadros artificiais. ZIPs soltos na raiz da pasta de entrega foram movidos para assets/pacotes.
- HUD e trilha de combate existentes reutilizados nos minibosses; sem nova composicao. Painel 2702 e previews ?tower=1 ate ?tower=17. Nenhuma publicacao ou merge.
- Validacao desta expansao: npm run check aprovado, 172/172 testes do modelo e infraestrutura, incluindo as rotas das 17 salas (combate/objetivos isolados); teste Playwright dedicado de cinco salas aprovado, texturas, HUD, disparo de sangue e dash por teclado e ausencia de erros de pagina. Equilibrio de todos os combates em uma partida humana e FPS sustentado ainda pendentes de avaliacao.
- Regressao Playwright da torre: os cinco testes anteriores foram executados; quatro passaram na primeira rodada, e o teste de dash do guardiao passou na repeticao apos ajustar a posicao inicial do jogador para fora da hitbox de contato (evitando dano antes de apertar Shift). Somado ao teste V2 dedicado, seis cenarios de navegador aprovados. Nenhum ZIP fora de assets/pacotes nos dois diretorios verificados; 14 pacotes arquivados na pasta de entrega.

## Ritmo e checkpoints (29/12/2026)

- Revisao da fase de 17 para 15 salas totais: foram retiradas cinco salas de combate com combinacoes repetidas (Coroa dos Ecos, Mecanismo das Duas Chaves, Claustro das Falsas Saidas, Coro Antigo e Degraus do Silencio); criados tres abrigos e convertido o repouso final em checkpoint. Todos os tipos de inimigos e os dois minibosses continuam na fase. A Subida e a Galeria permanecem inalteradas.
- Refugios seguros: 04 Alento dos Sinos, 09 Santuario do Bronze (antes do cavaleiro na 10), 13 Refugio das Correntes (antes do carrasco na 14), 15 Vigilia do Ultimo Sino. Cada um tem piso continuo, porta livre, lanternas e selo com luz dourada e clima de descanso, sem mobs/puzzles. A entrada restaura cinco escudos, o sexto regeneravel e sangue, e registra o ultimo checkpoint.
- Perder toda a vida mostra a tela de derrota com o nome do abrigo e a acao Voltar ao checkpoint; Enter/R ou o botao reiniciam a partir dele. Antes do primeiro abrigo o retorno e ao inicio da torre. Voltar por queda ao inicio da sala, sem perder recursos, continua como antes. O progresso anterior ao checkpoint fica preservado pelo ponto de retorno de sala; inimigos e puzzles do trecho depois dele devem ser refeitos. O checkpoint nao e gravado em armazenamento permanente nem sobrevive a recarregar a pagina. Painel 2702 lista as 15 salas, com os abrigos identificados; previews e teleporte preparam o checkpoint anterior mais proximo.
- Validacao de modelo e assets: npm run check OK, npm test 174/174 (rotas das 15 salas, transicoes reais pelos abrigos, morte por colisao e recuperacao em oito pontos, entrada natural e queda). A geometria e o combate das salas mantidas nao foram alterados. Sem publicacao/merge.
- Navegador: tres cenarios aprovados nesta revisao (painel 2702 e queda, sprites/HUD e combate dos minibosses, fluxo real da sala 09 para a 10 com teclado, colisao fatal e botao de retorno ao abrigo com recuperacao integral). Inspecao visual da sala 09; FPS de uma partida completa nao medido.
