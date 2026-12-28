# O Jardineiro Oco

Arte vetorial original para **Nox: The Hollow Garden**. Guardião melancólico de casca púrpura, raízes baixas e flor parasitária: sem referências copiadas de Terraria.

| Arquivo em `assets/bosses/jardineiro-oco/arte-antiga/` | Estado | Dimensão |
| --- | --- | --- |
| `boss-idle.svg` | Repouso; olhos violeta/branco | 360 × 300 |
| `boss-attack.svg` | Carga; pétalas eriçadas e veios acesos | 360 × 300 |
| `boss-hurt.svg` | Ferido; olhos fechados e rachaduras claras | 360 × 300 |

Todos usam `viewBox="0 0 360 300"`, fundo transparente, gradientes internos e nenhuma dependência externa. Prontos para `this.load.svg(chave, caminho)`.

## Âncora e colisões

- Centro horizontal: **x=180**; chão/pés: **y=282**, idêntico nos três estados.
- Phaser: `sprite.setOrigin(0.5, 282 / 300)` ancora a posição do sprite no chão. Com origem padrão `(0.5, 1)`, a posição corresponde a y=300, **18 px abaixo** dos pés.
- Corpo visual principal aproximadamente x=55–305, y=110–270; galhos e raízes ultrapassam esse volume.
- Alvo de pulo: lábio claro da flor, x=125–235, y=94–118 (no ferido, y=97–121). Para uma colisão estável nos três estados, use uma faixa local **x=125, y=100, largura=110, altura=18**; as pétalas altas são apenas decoração.
- Coordenadas locais são anteriores a escala/transformação. As caixas sugeridas não são metadados de física embutidos no SVG.

O estado ferido comprime o corpo ligeiramente sem deslocar os pés; o ataque abre as raízes lateralmente. Contornos escuros preservam leitura em fundos claros ou escuros; sem sombras externas que pareçam plataformas ou ampliem artificialmente a silhueta.
