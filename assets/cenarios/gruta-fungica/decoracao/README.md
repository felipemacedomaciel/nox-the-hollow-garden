# Nox: The Hollow Garden — Mini-kit de fungos V1

Complemento visual da Gruta Fúngica, sem alterações à geometria, à água ou às colisões. Contém quatro fungos decorativos em PNG RGBA de 128 × 128 px, com escala comum, fundo transparente e base de fixação em (64, 116) px. A cartela original está em `sources/`.

| Arquivo | Variação |
|---|---|
| fungus-pair.png | Dois caules curvos e chapéus verde-água |
| fungus-cluster.png | Grupo baixo com três chapéus azulados |
| fungus-lantern.png | Chapéu único, com lamelas discretas |
| fungus-branch.png | Três chapéus e caules ramificados |

## Integração Phaser 3

Copie a pasta `fungi/` para o diretório de assets estáticos, ajustando o caminho no exemplo conforme o projeto:

```js
// preload()
for (const name of ['pair', 'cluster', 'lantern', 'branch']) {
  this.load.image('grotto-fungus-' + name,
    'assets/grotto/fungi/fungus-' + name + '.png');
}

// create(): x e y são o ponto de contato com a rocha.
this.add.image(x, y, 'grotto-fungus-pair')
  .setOrigin(0.5, 116 / 128)
  .setScale(0.22)
  .setDepth(1); // Ajustar à camada de decoração da sala.
```

Experimente escala entre 0.16 e 0.30, que resulta em cerca de 11–31 px de altura visível em coordenadas do jogo. Use poucos fungos em cada margem, com luminosidade discreta. Não crie corpos físicos, sombras adicionais ou luzes fortes. Mantenha os fungos longe de pontos de interação para não confundir a leitura de puzzles.

As quatro artes são estáticas; não são frames de animação.
A escala e profundidade acima são sugestões, não valores verificados no jogo.

## Escopo

Somente os fungos para a primeira comparação visual. Raízes pendentes e manchas de musgo/micélio ficam para uma próxima aprovação. Nenhum arquivo do jogo ou do repositório foi alterado.
