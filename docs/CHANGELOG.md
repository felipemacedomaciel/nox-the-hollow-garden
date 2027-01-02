# Atualizações

## 01/01/2027 — Controles mobile e Estufa

- Área de toque preservada, botões menores e translúcidos, com ajustes no menu.
- Três inimigos em cada uma das duas salas anteriores ao Jardineiro.
- Campanha completa e save verificados novamente.

## 31/12/2026 — Correções no celular

- Texturas compactas para reduzir o consumo de memória no iPhone.
- Modo aplicativo pela tela de início, tela adaptável à orientação e proteção contra zoom por toques rápidos.
- Áreas de toque maiores e posicionamento respeitando as bordas da tela.

## Beta 0.4.0 — publicada no GitHub Pages (30/12/2026)

- Campanha completa em quatro capítulos, 61 espaços e reencontro final; três habilidades progressivas, chefes e mecanismos próprios de cada fase.
- Revisão da identidade visual, animações e áudio; ajuste de economia de sangue e dificuldade; parry exclusivo de projéteis e Salto do Sino.
- Teclado, controle e toque; save por ponto seguro, menus renovados e controle independente de volume.
- HUD V7 com retrato da evolução do Nox, quatro gotas e tipografia unificada. Moldura do navegador sem atalhos sobre a partida.
- Distribuição estática separada, com modo de desenvolvimento desativado, teste em subpasta e publicação aprovada no GitHub Pages.
- Revisitar salas em Opções após a vitória, sem sobrescrever o save, com desbloqueio persistente. Removido o código secreto antigo.

## Histórico de desenvolvimento

As entradas seguintes registram protótipos anteriores, não o estado da campanha atual.

## Em desenvolvimento — A gruta submersa

- Revisão das três salas: fundo sem sprites de plataformas, canal sem apoios redundantes na água, leito raso mais legível, ruínas, lanternas, raízes e margens refinadas. Testes de regressão verificam as colisões antigas e o alinhamento dos apoios.
- Plano de 17 salas para o Capítulo Um; **somente as três primeiras estão jogáveis** nesta etapa.
- Água rasa, correnteza, balsas que transportam o jogador e resgate com custo de escudo em trechos profundos.
- Reservatório acionado exclusivamente por um disparo de sangue de Nox que acerte o bulbo; saltar em cima não ativa o mecanismo. A água eleva a balsa e abre a rota alta.
- Gruta procedural provisória, fungos luminosos, ruínas e reflexos em texturas cacheadas, sem uploads por quadro.
- Acesso local `?lagoon=1` e conexão pela passagem após o cálice. Plano e regras em `docs/LAGOON.md`.

## Em desenvolvimento — O sangue herdado

- Cálice após derrotar o Jardineiro Oco, com queda, coleta e absorção pausável.
- Habilidade de cuspir sangue vermelho e roxo em X, com poses, voo e impacto do pacote fornecido.
- Barra de sangue: quatro disparos consomem um escudo e recompõem a reserva. Avisos antecipados e proteção do último escudo.
- Saltos que causam dano restauram sangue; tiros não alimentam a própria reserva. Proteções dos inimigos e da flor preservadas.
- Atalho local `?chalice=1` para testar a aquisição e o ataque em ramos que reaparecem. Regras em `docs/BLOOD.md`.

## Em desenvolvimento — O que a noite levou

- Otimização medida: plantas e névoa em imagens cacheadas, vento por transformação e mundo oculto sem atualizações no menu. Sem uploads contínuos de Canvas em tela inteira.
- Síntese das músicas e do rugido em Worker durante o carregamento, com fallback; o primeiro clique não sintetiza as trilhas na thread principal.
- HUD atualiza apenas valores alterados; geometrias e quadros são reutilizados. Física a 120 Hz com renderização mirando 60 FPS. Diagnóstico e medições em `docs/PERFORMANCE.md`.

- Boss integrado ao pacote `Nox-Jardineiro-Oco-Assets-V1`: 15 quadros, pivô comum e animações de idle, preparação, investida e recuperação. Flor fechada acompanha os estados protegidos, sem alterar a física da luta.
- Salto, dano e morte ainda reaproveitam as poses disponíveis com os efeitos do jogo; não há desenhos específicos no pacote V1.
- Atalho `?boss=1` abre a luta sem campanha, tutorial ou abertura. A página normal continua iniciando na primeira sala.

- Percursos por sala, com mais apoios e alturas alternadas na galeria, viveiro, alento e pátio; arte e vegetação usam as mesmas superfícies da física.
- Mariposa patrulha uma área maior em dois eixos, para durante a mira e retoma sem teletransporte.
- Berçário e Coração recebem relés de ressonância e núcleo elevado; a versão final tem pulsos temporários. Combate e mecanismo precisam ser concluídos.
- Placa que mostrava a sequência removida: sem indicação da ordem no cenário ou no HUD. Progressão detalhada em `docs/ROOMS.md`.

- Plataformas com alvenaria fraturada, musgo e raízes, preservando o topo de colisão.
- Vegetação em tufos irregulares com vento contínuo e brotos pendentes animados; camada atrás dos personagens, movimentada por transformações e imóvel com efeitos reduzidos.
- Folhagens de baixo contraste no fundo para reforçar a profundidade sem mudar a estética do viveiro.
- Tela inicial usa os mesmos vidros envelhecidos, jardim distante e vegetação com vento; patamar com blocos de pedra.
- Portas das salas redesenhadas com arco de alvenaria, ferro trabalhado, rebites e musgo. Abertas mostram profundidade e luz indireta, sem seta; barreiras de colisão preservadas.

- Abertura de 27 segundos, após o tutorial e antes da primeira sala: companheira de Nox raptada por um morcego sombrio, perseguição e laço preso à grade.
- Falas legendadas, sons sintetizados e personagens secundários em arte procedural provisória.
- Enter/Espaço avança; segurar Esc por um segundo ou botão pula a cena. Sem repetição em mortes e reinícios na mesma sessão.
- Missão congelada durante a abertura; perda de foco pausa imagem e áudio. Suporte a mute, efeitos reduzidos e navegador sem áudio.
- Dicas textuais de solução de puzzles e estratégia dos mobs removidas; estados são comunicados por animação, cenário e sons. Ficam controles, nomes de salas e feedback neutro.
- Passos, pousos, dash e dano do Nox receberam camadas sintetizadas para dar mais peso e personalidade, sem samples externos.

## 0.4.0 — Uma luz entre as raízes

- Tela inicial própria, sem mostrar a primeira sala de combate ao fundo: estufa silenciosa, luz nas janelas, Nox no patamar e partículas suaves.
- Menu simples com Começar jornada, Controles e Som; navegação por setas, Enter/Espaço e atalhos H/M.
- Tema original de menu com acordes longos e melodia espaçada, sem percussão, com transição para a exploração ao começar.
- Música liberada pelo primeiro gesto no cenário ou pela opção Ouvir o jardim, respeitando as restrições de autoplay. Nenhum áudio é inicializado antes da interação.
- Controles podem ser abertos sem iniciar a missão; Esc na introdução volta ao menu. Foco e preferência de mute são preservados.
- Arte gerada uma vez em Canvas; respiração e partículas congelam com efeitos reduzidos. Sem novas dependências ou downloads.

## 0.3.1 — Contrapesos e criaturas que reagem

- O segundo circuito de sequência foi substituído por um puzzle físico: semente empurrável, placa de pressão, elevador que carrega o jogador e núcleo elevado que mantém a saída aberta ao quebrar.
- A semente pode ser reposicionada dos dois lados; dash não a teleporta. Nox sozinho não tem peso suficiente para acionar o elevador.
- Mobs sobreviventes fecham a cabeça, recuam para um lado com espaço e preparam outro ataque. Nova abertura depende do ciclo de comportamento, não apenas do fim de uma invulnerabilidade.
- Regressões contra rebote parado nos quatro arquétipos com múltiplas vidas, no centro e junto das duas extremidades.
- Voz original do Jardineiro, com ressonância de peito, vogais moduladas e sopro áspero; vocaliza na entrada, investida, segunda fase, morte e pausas naturais da luta.
- Efeitos mais altos, passos e sons de arrasto/placa/núcleo. Compressor na saída controla os picos; M e a opção do tutorial continuam silenciando tudo.

## 0.3.0 — A estufa adoece

- Caminho ampliado de cinco para dez salas antes do boss, com nove inimigos em cinco arquétipos.
- Fungo Oco: salto de alvo anunciado, pouso com dois esporos rasteiros e abertura na recuperação.
- Larva Espinhosa: duas investidas anunciadas e cabeça protegida até a recuperação.
- Carcereiro Corrompido: elite com guarda, mira fixa, uma adaga por arremesso e janela de ataque posterior.
- Circuito I → III → II e circuito II → I → III com 12 segundos. Erro/expiração reinicia sem tirar vida; pistas, progresso e tempo aparecem no cenário.
- Corrupção crescente por sala: raízes maiores, cristais, fissuras no solo, veios nas paredes, iluminação e tonalidade violeta.
- Checkpoint intermediário de seiva, além da Última luz antes da arena.
- Entrada do Jardineiro com silêncio, silhueta, nome, rugido, enquadramento e tema musical próprio. Introdução inofensiva, pausável e encurtada nas novas tentativas.
- Jardineiro com raízes espinhosas, garras, olhos mais agressivos e mandíbula serrilhada. Âncoras da flor e hitboxes de combate preservadas.
- Segundo pacote organizado em `assets/mobs/fase-1/`, com fontes, conceitos, manifesto recebido e arquivo ZIP preservados em `docs/art/enemies-v2/`.

## 0.2.1 — Ferido, não vencido

- Mini trilha original em ré menor, 72 BPM e oito compassos (~27 s), com melodia, acordes, graves e camada de tensão/percussão no boss.
- Buffers nativos em loop, caudas sobrepostas na emenda e transição suave entre exploração e boss. Sem downloads, timers de agendamento ou novas dependências.
- Som habilitado após interação, com opção de desligar antes da fase, botão de mute e tecla M. Pausa/perda de foco silencia a saída.
- Tutorial modal de movimento, salto/ataque, dash, pausa e checkpoint antes da primeira fase. H ou ? permite rever os controles sem deixar a simulação avançar; novas tentativas não repetem a introdução.
- Nox com olhar fechado, lente trincada, cores gastas, cicatrizes discretas, cachecol remendado e repouso menos acelerado. Mantidas as poses e a geometria dos sprites.
- Originais copiados integralmente para `assets/personagens/nox/original/`, com checksums de preservação. Retoque reproduzível pelo utilitário opcional `tools/style-nox.py`.
- Testes da partitura, continuidade/amplitude dos loops, cópia original, tutorial, áudio real, pausa/mute e fallback sem Web Audio.

## 0.2.0 — O caminho até a estufa

- Cinco salas antes do Jardineiro: encontro terrestre, galeria aérea, mecanismo de passagem, encontro combinado e refúgio.
- Broto Corrompido com investida anunciada, carapaça protetora, recuperação vulnerável e 2 vidas.
- Mariposa de Esporos com mira anunciada/fixa, voo oscilante e gosma com impacto sem dano persistente.
- Comporta aberta ao saltar sobre um bulbo elevado; plataformas alcançáveis sem dash obrigatório.
- Última luz: checkpoint automático que recupera vida/dash. Nova tentativa reaparece perto da arena, sem repetir os mobs.
- Arte recebida reorganizada em `assets/mobs/fase-1/`; conceitos e cartelas-fonte em `docs/art/enemies/`.
- HUD do boss aparece somente na arena. Salas têm títulos, instruções, indicação de cabeça protegida/aberta, saídas e ambientação própria.
- Testes da missão, da integração de navegador e da campanha completa usando somente comandos do jogador.
- Testes de navegador usam servidor dedicado na porta 8788 para não reutilizar acidentalmente outra cópia do projeto.

## 0.1.1 — Um guardião que reage

- Cada acerto agora força o boss a fechar a flor, recuar e preparar um contra-ataque.
- A flor só recebe dano durante repouso e recuperação. A defesa é indicada no cenário e nas dicas.
- Pular na flor protegida rebate Nox lateralmente, em vez de permitir danos automáticos.
- Investidas mais rápidas e intervalos de preparação/recuperação ajustados.
- Morte com tremor, colapso, dispersão em partículas e desaparecimento antes da tela de vitória.
- A animação respeita pausa, efeitos reduzidos e reinício. O jogador não sofre dano durante ela.
- Testes de regressão contra o combo infinito e luta completa com a nova dificuldade.
