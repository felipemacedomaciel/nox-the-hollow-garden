# Nox — Morcego de esporos V1

Seis poses individuais em PNG RGBA de 512 × 512 px, voltadas para a esquerda. As cartelas e o design aprovado estão em sources/. As sequências e caminhos estão no manifest.json.

- Voo: flight-01 e flight-02; sugestão 5 FPS, repetição.
- Preparação: windup-01; pose estática para antecipar o ataque.
- Mergulho: dive-01; pose estática, movimento diagonal controlado pelo jogo.
- Recuperação: recovery-01 e recovery-02; sugestão 3 FPS, sem repetição.

## Phaser 3

Copie frames/ para a pasta pública de assets, ajustando o prefixo conforme o projeto:

```js
// preload()
const batFrames = ['flight-01', 'flight-02', 'windup-01',
                   'dive-01', 'recovery-01', 'recovery-02'];
for (const frame of batFrames) {
  this.load.image('spore-bat-' + frame, 'assets/spore-bat/frames/' + frame + '.png');
}

// create()
this.anims.create({
  key: 'spore-bat-flight',
  frames: ['flight-01', 'flight-02'].map(f => ({ key: 'spore-bat-' + f })),
  frameRate: 5, repeat: -1
});
this.anims.create({
  key: 'spore-bat-recovery',
  frames: ['recovery-01', 'recovery-02'].map(f => ({ key: 'spore-bat-' + f })),
  frameRate: 3, repeat: 0
});
const bat = this.add.sprite(x, y, 'spore-bat-flight-01').setOrigin(0.5);
bat.play('spore-bat-flight');
// Para preparação ou mergulho, pare a animação antes de trocar a textura:
bat.anims.stop();
bat.setTexture('spore-bat-windup-01');
```

A hitbox, os avisos de ataque, velocidades, tempos e vulnerabilidade devem ser definidos no código do jogo. Ajuste a escala à sala; não use o canvas inteiro como hitbox. Use setFlipX(true) para virar à direita.

## Limitações

É uma primeira versão visual: preparação e mergulho têm apenas uma pose cada. A posição do corpo e a perspectiva mudam entre alguns quadros; pode ser necessário ajustar offsets no jogo ou refazer quadros para uma animação mais fluida. A cartela foi dividida em células iguais para preservar os limites das asas. O pacote não foi testado no jogo e não inclui poses específicas de dano ou morte.
