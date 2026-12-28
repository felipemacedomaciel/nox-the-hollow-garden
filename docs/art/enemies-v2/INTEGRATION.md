# Integração do segundo pacote

- `Nox-Inimigos-V2.zip`: arquivo recebido, preservado integralmente.
- `README.md` e `manifest.json`: documentação original do pacote.
- `*-source.png` e `conceito-*.png`: fontes e conceitos preservados aqui.
- Atlas e quadros individuais usados pelo jogo: `assets/mobs/fase-1/<entidade>/`.
- Manifesto combinado dos dois pacotes: `assets/mobs/fase-1/manifest.json`.

As sugestões recebidas foram adaptadas ao combate por salto:

| Inimigo | Vida | Regra integrada |
| --- | --- | --- |
| Fungo Oco | 2 | Alvo de pouso fixado no aviso, salto com física e dois esporos rasteiros ao pousar. Vulnerável em patrulha/recuperação. |
| Larva Espinhosa | 3 | Duas investidas, com direção anunciada antes de cada uma. Cabeça protegida até a recuperação. |
| Carcereiro Corrompido | 4 | Elite de guarda fechada. Uma adaga por arremesso, na pose de soltura; vulnerável depois de atacar. |
| Adaga | — | Projétil de mira fixa, 1 dano, colisão e tempo limite. Não é um inimigo independente. |

Geometria, estados e dano são definidos no modelo, não pelas margens
transparentes das imagens. As animações continuam usando os PNGs recebidos.
