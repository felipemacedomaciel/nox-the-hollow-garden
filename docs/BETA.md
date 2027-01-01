# Preparação da beta 0.4.0

**Beta publicada em 30/12/2026:** [Nox no GitHub Pages](https://felipemacedomaciel.github.io/nox-the-hollow-garden/). A campanha possui quatro capítulos, 61 espaços, final completo, teclado, controle, toque, save por ponto seguro, menus e efeitos reduzidos. Os testes de automação complementam, mas não substituem jogadores reais.

## Checklist antes do envio aos primeiros jogadores

- [x] Campanha completa, jogo finaliza o reencontro.
- [x] Interface e HUD V7, menu, pausa, configurações e save local.
- [x] Repositório organizado; distribuição estática separada sem pacotes de arte de produção, ferramentas e replay local.
- [x] Registrar resultado atualizado da auditoria e do teste da distribuição.
- [x] Validar os 124 cenários de navegador no CI para o mesmo código de jogo, incluindo a revalidação incremental de toque.
- [ ] Uma rodada de playtest cego com pelo menos 3–5 pessoas: teclado/controle, dificuldade, clareza, bugs e duração (incluindo alguém que não conhece o jogo).
- [ ] Testar no aparelho real: iPhone/Safari e Android/Chrome, principalmente multitoque, resolução, som, pausa e retomar save após fechar a aba.
- [ ] Preparar formulário curto de feedback com link validado; botão opcional após o reencontro. Não coletar e-mail obrigatório; não enviar dados do jogador sem escolha.
- [ ] Resolver regressões que impeçam jogar, salvar, retomar ou progredir; não atrasar a beta por ajuste cosmético menor.
- [ ] Verificar créditos/procedência de todos os assets e uso autorizado na distribuição; manter licença do Phaser.
- [x] Revisar diferenças locais, confirmar repositório público existente, autorização do autor e publicação da versão aprovada.
- [ ] Confirmar a jogabilidade em telefone real e compartilhar inicialmente com grupo pequeno. A URL pública foi confirmada via HTTP 200; o link não representa acesso privado autenticado.

## Distribuição

`npm run build:beta` gera `_site/` a partir dos arquivos atuais, sem tocar nos arquivos de produção e sem publicar. A versão distribuída usa o marcador beta e não ativa o antigo código 2702, modos de prévia, hitboxes, replay ou hooks de teste por URL. JavaScript cliente continua inspecionável; não é uma barreira de segurança. O save local e a opção de entrada permanecem funcionando. Revisitar salas em Opções é desbloqueado ao concluir a campanha, sem sobrescrever o save.

`npm run test:beta` serve somente essa pasta em uma subpasta de URL semelhante à do GitHub Pages, verifica entrada normal, saves independentes, retomar, configurações, controles de toque e bloqueio de atalhos.

O workflow valida alterações; **publicação exige execução manual autorizada em main, com publish=true, ou um commit de lançamento em main explicitamente autorizado com a marca de publicação**. Não publicar diretamente a pasta de trabalho, nem o ZIP antigo. Conferir que o repositório/Pages permite o público pretendido e não expõe material de produção que o autor não quer compartilhar.

## Formulário proposto

Nome: Nox: The Hollow Garden — Playtest beta.

1. Nota geral de 0 a 10.
2. Qual capítulo mais gostou? Qual menos gostou e por quê?
3. Como sentiu a dificuldade (fácil / justa / difícil / frustrante)?
4. Qual dispositivo e controle usou? Conseguiu terminar?
5. Encontrou bugs? Se sim, descreva a sala/situação e, se quiser, anexe imagem por um canal combinado.
6. O que mudaria? O que manteria?

Link deverá ser criado e testado antes de integrar. Sem obrigar login, e-mail ou resposta. O jogo deve deixar voltar ao menu mesmo sem feedback.

## Auditoria da candidata (30/12/2026)

- 358 testes de lógica e verificação de referências e assets aprovados.
- Varredura de 61 espaços: 91 capturas na entrada e trechos altos/longos. Nenhuma textura ausente, sobreposição de texto prevista pela auditoria, overflow, coordenada inválida ou erro de rede/JavaScript identificado. Folhas de contato locais em artifacts/beta-audit.
- 21 cenários mais relevantes de Abismo, Campanário, save e revisitas: 17 passaram de primeira; corrigidos quatro casos de teste devido a tempo de carregamento, hierarquia nova de títulos e avanço do relógio entre capturas do duelo. Os quatro passaram ao repetir. Mais um cenário de navegação pós-vitória por gamepad aprovado. Não houve mudança na lógica de combate para obter o resultado.
- A campanha foi percorrida por 132.940 passos fixos, com os marcos de save até o reencontro. A vitória real libera a revisita; a revisita não grava progresso e pode ser usada após iniciar outra campanha. O antigo código 2702 não existe no código de execução.
- Pacote local 0.4.0: 1.138 arquivos (286,3 MiB), sem ZIPs de produção e replay. Acesso inicial no navegador novo medido em 46,3 MB de recursos até o menu; considerar conexões móveis. O teste em subpasta verificou desktop, mobile emulado, opções, save, retorno, revisita pós-vitória e restrição de atalhos.
- Ainda necessária validação humana em dispositivos reais e execução integral do CI antes da publicação. O repositório e o Pages não foram alterados remotamente.

### Validação no GitHub

A primeira execução do CI validou a lógica, a distribuição e 122 de 124 cenários do navegador. Dois testes exigiram atualização: a marca amarela deve ser verificada após romper a proteção de sangue e o teste de toque simultâneo deve esperar a entrega dos dois ponteiros pelo navegador. Os casos corrigidos passaram localmente (incluindo três repetições do multitoque). Nenhuma regra de gameplay mudou. Nova validação completa exigida para publicar.
\nExecução #26 (10a8234): lógica e distribuição aprovadas, **123/124** cenários de navegador aprovados; o único caso restante foi o dash de multitoque executado numa sala hostil. O teste foi isolado no refúgio seguro do Abismo, com as mesmas habilidades e comandos, sem alteração do jogo. Três repetições locais aprovadas. Para esta revalidação única, o pipeline comprova que o código e todos os assets são idênticos ao commit já validado, verifica os resultados do GitHub #26 e reexecuta o arquivo mobile inteiro, incluindo a campanha real por toque. Demais versões voltam a executar a suíte completa.\n\n### Publicação concluída\n\n[Execução #27](https://github.com/felipemacedomaciel/nox-the-hollow-garden/actions/runs/52885286480) aprovada, deploy GitHub Pages confirmado. Commit publicado 2722153d0ae8549855f01d6333871767674f4118. O endereço público retornou HTTP 200 com marcador beta, HUD V7 e revisitas; os atalhos de desenvolvimento não estão ativos. Os quatro testes mobile da revalidação passaram, além da validação estática; jogo idêntico aos 123 cenários já aprovados.\n
### Correção de memória para celulares (31/12/2026)

O Safari no iPhone reiniciava a página durante o carregamento e acabava mostrando uma tela preta. A beta agora gera imagens compactas específicas para dispositivos móveis, escolhidas automaticamente antes do preload. As dimensões lógicas dos sprites/atlas e os pivôs são mantidos; os PNGs originais e a experiência no desktop continuam intactos. O gerador produz 588 cópias e reduz o RGBA teórico dessas imagens de 815,2 para 101,1 MiB (aproximadamente 88% a menos; não equivale à memória total do navegador). O carregador mobile limita downloads simultâneos a quatro e renderiza até 60 Hz, preservando a simulação fixa de 120 Hz. O pacote exige Python 3 com Pillow; o GitHub Actions instala a dependência automaticamente. O teste público usa o perfil iPhone 13 em WebKit e Chromium, mas o aparelho físico continua sendo a validação definitiva. Saves e jogabilidade não foram modificados.

### Mobile: modo aplicativo e tela útil

- No iPhone, abrir o endereço publicado no Safari, tocar em Compartilhar → Adicionar à Tela de Início, ativar Abrir como App Web se a opção aparecer e abrir o ícone Nox. Girar na horizontal. A barra do Safari não pode ser removida à força por uma página comum; o modo aplicativo é a alternativa.
- No Android, usar a opção de instalação/atalho do navegador quando disponível. A aplicação continua hospedada no Pages, sem download de APK ou serviço pago e sem promessa de funcionamento offline.
- O quadro de jogo usa toda a área disponível, com proporção original preservada e margens laterais para controles em telas ultralargas. Botões maiores, áreas seguras do entalhe e parte inferior, e proteção contra zoom por toques rápidos durante o jogo. Menus mantêm rolagem e sliders.
- A instalação não apaga o progresso da aba normal. Dependendo do navegador/sistema, o armazenamento do app da Tela de Início pode ser independente; teste o botão Continuar antes de começar outra campanha.
- A primeira validação no iPhone físico confirmou que a correção compacta anterior abriu e funcionou. Revalidar o layout, movimentos combinados e toques rápidos no Safari e Chrome iOS; Android físico fica para quando houver um aparelho disponível.

### Ajuste de leitura mobile e final da Estufa

- O tamanho real de toque permanece entre 60 e 88 px na horizontal; o anel de desenho começa com 70% desse diâmetro e 35% de opacidade, com fundo quase transparente. Ao segurar, apenas o botão pressionado ganha contraste. Configurável em Pausa → Opções → Botões na tela (tamanho visual e opacidade); salva apenas preferências locais, independente do progresso.
- Corredor das raízes: Broto Corrompido, Fungo Oco e Mariposa de Esporos. Átrio dos esporos: Fungo Oco, Larva Espinhosa e Mariposa de Esporos. Três inimigos em cada sala e desbloqueio somente ao derrotar todos. Checkpoint antes do Jardineiro preservado.
- `node tools/record-campaign-model.cjs --write` regrava a rota por comandos sem precisar abrir navegador. O replay resultante deve passar os testes independentes de campanha por teclado, toque e save em navegador; o gravador lógico não afirma verificar sprites.
