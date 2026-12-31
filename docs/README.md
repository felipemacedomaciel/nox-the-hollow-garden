# Documentação do Nox

Este índice é a referência para encontrar a documentação atual sem confundir registros históricos de protótipos com a campanha pronta para beta.

## Comece aqui
- [Checklist e distribuição da beta](BETA.md)
- [Notas de versões](CHANGELOG.md)
- [Créditos e procedência](CREDITS.md)
- [Relatório técnico e arquitetura](TECHNICAL.md)
- [Validação e diagnóstico](VALIDATION.md)
- [Playtest sem interferência](PLAYTEST-CEGO.md)

## Gameplay e progressão
- [Percurso da campanha de 61 salas](PERCURSO-61-SALAS.md)
- [Habilidades e corrupção](HABILIDADES.md)
- [Combate e progressão](PROGRESSAO-COMBATE-V2.md)
- [Balanceamento de recursos e dificuldades](BALANCEAMENTO-2026-12-30.md)
- [Revisão após playtest](REVISAO-PLAYTEST.md)
- [Fogueiras e checkpoints](CHECKPOINT-BONFIRE.md)

## Arte, interface e áudio
- [Direção artística](DIRECAO-ARTISTICA.md)
- [Acabamento da campanha](ACABAMENTO-CAMPANHA.md)
- [Interface, HUD V7 e letras](HUD-V7.md)
- [Menu e opções](MENU-V5.md)
- [Mecanismos ilustrados](MECANISMOS-V2.md)
- [Áudio: fontes e integração](../assets/audio/README.md)

## Capítulos e chefes (com spoilers)
- [Estufa](ROOMS.md), [O Jardineiro Oco](boss-art.md)
- [Gruta](LAGOON.md), [assets](LAGOON-ASSETS.md), [Axolote](AXOLOTE.md)
- [Campanário — protótipo e história](campanario-prototipo.md), [arte](ARTE-CAMPANARIO-V3.md), [Caranguejo](caranguejo-sino-partido.md)
- [Abismo](ABISMO-FASE-4.md), [assets](ABISMO-ASSETS.md), [duelo final — título histórico Corvos, nome atual Vesper](CORVOS-DUELO.md)

## Auditoria
- [Auditoria técnica anterior](AUDITORIA-FINAL.md)
- [Auditoria de salas](AUDITORIA-GERAL.md)
- [Desempenho](PERFORMANCE.md)

Os relatórios anteriores registram as versões em que foram escritos. Arquivos de arte e manifestos originais não foram deslocados para evitar quebrar referências e preservar a procedência.

## Atalhos locais para desenvolvimento
- `?test=1` ativa os recursos de testes automáticos no checkout local.
- `?lagoon=1`, `?tower=1`, `?abyss=1` abrem prévias.
- `?parry=1`, `?ending=1`, `?watch=1` abrem treino, reencontro e replay local.
- Seleção diagnóstica de salas somente pelos hooks explícitos dos testes locais; o antigo código foi removido.
- Esses caminhos não registram progresso na campanha normal. Não são recursos da versão distribuída; a beta só utiliza o fluxo normal, com os controles de entrada e a opção de playtest consentido.
