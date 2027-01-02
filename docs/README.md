# Documentação

## Jogar e testar

- [Beta: distribuição e validação](BETA.md)
- [Notas de versões](CHANGELOG.md)
- [Roteiro de playtest](PLAYTEST-CEGO.md)
- [Arquitetura e desenvolvimento](TECHNICAL.md)
- [Créditos e licenças](CREDITS.md)
- [Ferramentas](../tools/README.md)

## Design e gameplay

Os documentos abaixo incluem detalhes da campanha e spoilers.

- [Percurso das 61 salas](PERCURSO-61-SALAS.md)
- [Habilidades e corrupção](HABILIDADES.md)
- [Combate e progressão](PROGRESSAO-COMBATE-V2.md)
- [Balanceamento](BALANCEAMENTO-2026-12-30.md)
- [Revisão do playtest](REVISAO-PLAYTEST.md)
- [Checkpoints](CHECKPOINT-BONFIRE.md)
- [Direção artística](DIRECAO-ARTISTICA.md)
- [Arte e acabamento](ACABAMENTO-CAMPANHA.md), [HUD](HUD-V7.md), [menus](MENU-V5.md), [mecanismos](MECANISMOS-V2.md)
- [Áudio](../assets/audio/README.md)

## Capítulos

| Capítulo | Documentos de desenvolvimento |
| --- | --- |
| Estufa | [Salas](ROOMS.md), [Jardineiro](boss-art.md) |
| Gruta Fúngica | [Mapa](LAGOON.md), [arte](LAGOON-ASSETS.md), [Axolote](AXOLOTE.md) |
| Campanário dos Ecos | [Protótipo](campanario-prototipo.md), [arte](ARTE-CAMPANARIO-V3.md), [Caranguejo](caranguejo-sino-partido.md) |
| Abismo Carmesim | [Mapa](ABISMO-FASE-4.md), [arte](ABISMO-ASSETS.md), [Vesper](CORVOS-DUELO.md) |

## Histórico

Os relatórios a seguir são registros de versões anteriores, não descrições da beta atual. Os nomes de arquivos e manifestos foram mantidos para não quebrar referências.

- [Auditoria técnica](AUDITORIA-FINAL.md), [auditoria de salas](AUDITORIA-GERAL.md), [validação](VALIDATION.md) e [desempenho](PERFORMANCE.md).
- [Progresso visual V2](VISUAL-V2.md), [V3](ARTE-V3.md), [V3 refinada](ARTE-V3-REFINADA.md) e [V4](ARTE-V4.md).
- [Versões antigas](../releases/README.md) e [arquivos de arte](../assets/README.md).

## Prévia local

Somente no checkout de desenvolvimento, em loopback:

- `?test=1`: interface dos testes automatizados.
- `?lagoon=1`, `?tower=1`, `?abyss=1`: capítulos.
- `?parry=1`, `?ending=1`, `?watch=1`: treino, final e replay.

As prévias não gravam progresso na campanha normal. A beta pública não tem o painel de teleporte de desenvolvimento; a revisita é desbloqueada ao terminar o jogo.
