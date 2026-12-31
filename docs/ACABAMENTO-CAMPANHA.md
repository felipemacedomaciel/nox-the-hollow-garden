# Acabamento da campanha — 30/12/2026

A prioridade desta rodada é qualidade, não quantidade: quatro fases e quatro chefes preservados. Estufa, Nox V7, dano/dash, bolha, Contra-Maré, pulo do sino, controle, Vesper e reencontro foram mantidos. A rota anterior já obrigava 5 rupturas de guarda por sangue, 7 por Contra-Maré e 19 saltos duplos; o Abismo mantém seus 29 inimigos.

## Combate e consistência

- A Sentinela de Quitina fixa o alvo de cada salto antes da investida; o aviso coincide com o pouso anunciado. O jogador pode ler e esquivar, sem rastreamento invisível. Vida/velocidade mantidas.
- Ações de contato recebem traços curtos e cores próprias: golpe limpo dourado, sangue carmesim, guarda violeta, ruptura Contra-Maré turquesa. Sem adicionar hitboxes, textos ou flashes de tela. Pool limitado; efeitos reduzidos continua funcionando.
- Golpe de sangue ganha pausa visual de 27 ms, golpes físicos conservam 45 ms com tremor discreto opcional. Dash e bolha inalterados visual e mecanicamente.
- Cinco arcos/pilares do Abismo tiveram acabamento de pedra redesenhado com traço ilustrado, sem mudar tamanho, transparência, pivôs ou colisões. Gruta e Campanário já reformados foram preservados.
- Cinco pistas narrativas visuais, dentro do cenário (arranhões na Estufa, fragmentos de laço na Gruta e Campanário, marcas no Abismo e laço preso à Catedral). Nenhuma interfere na passagem. Não aparecem durante o confronto ou reencontro.

## Áudio

- Nove faixas alternativas originais, independentes das onze trilhas existentes e alternados ao fim do ciclo, com transição suave e carregamento por região.
- 21 efeitos curtos próprios (três variações de sete famílias), distinguindo acerto, guarda, sangue, dano, ruptura, morte e esporos. Sino do salto e volumes previamente aprovados preservados.
- Arquivos gerados localmente sem música externa; variações carregadas sob demanda, mantendo no máximo duas faixas decodificadas. Falha de um novo movimento não interrompe o loop original.

## Teste cego

Modo opcional `?playtest=1`, sem alterar a jogabilidade. Exporta JSON de tempo ativo, visitas às salas, dano, mortes, tentativas e usos reais de habilidades. Sem envio automático. Consulte PLAYTEST-CEGO.md. Ainda não é possível afirmar dificuldade média de jogadores novos antes de partidas humanas.

## Validação

- 345 testes de lógica passaram, incluindo novo playtest, efeitos de contato e áudio.
- Gravação por comandos: 133.966 passos a 120 Hz; 61 salas, vitória e reencontro; 13 parries acertados, 7 guardas de parry, 5 de sangue e 19 saltos duplos. Replay local completo confirmado sem erro de página.
- 16 testes de navegador aprovados (campanha, áudio, controle e progressão). Auditoria adicional do áudio confirmou alternância, fallback, impactos e sino.
- Pistas: cinco pontos e oito transições conferidos isoladamente no navegador; ocultação no início real do Vesper.
- Nova arquitetura conferida na Fortaleza de Obsidiana. Nenhuma publicação, push ou mudança de plataforma.
