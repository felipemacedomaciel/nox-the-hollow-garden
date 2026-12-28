# Nox — Aranha de micélio e sapo-fungo V1

Duas propostas iniciais de mobs para a gruta. Cada pasta tem seis PNGs RGBA 512×512; as cartelas originais estão em sources/. Consulte manifest.json para os caminhos.

- mycelium-spider: idle-01/02, windup-01, drop-01, recovery-01 e ascend-01.
- fungal-toad: idle-01/02, windup-01, jump-01, landing-01 e recovery-01. Voltado à esquerda.

## Phaser 3

Copie as pastas para o diretório de assets estáticos e ajuste o prefixo:

```js
// preload()
const mobs = {
  'mycelium-spider': ['idle-01','idle-02','windup-01','drop-01','recovery-01','ascend-01'],
  'fungal-toad': ['idle-01','idle-02','windup-01','jump-01','landing-01','recovery-01']
};
for (const [mob, frames] of Object.entries(mobs)) {
  for (const frame of frames) {
    this.load.image(mob + ':' + frame, 'assets/mobs/' + mob + '/' + frame + '.png');
  }
}

// create()
for (const mob of Object.keys(mobs)) {
  this.anims.create({
    key: mob + ':idle',
    frames: ['idle-01','idle-02'].map(f => ({key: mob + ':' + f})),
    frameRate: 3, repeat: -1
  });
}
const enemy = this.add.sprite(x, y, 'fungal-toad:idle-01').setOrigin(0.5);
enemy.play('fungal-toad:idle');
// Ao mudar de estado, interrompa a animação e selecione a pose.
enemy.anims.stop();
enemy.setTexture('fungal-toad:windup-01');
```

Os movimentos, avisos de ataque, dano, tempos de recuperação, hitboxes e colisões devem ser implementados e calibrados no jogo. O sapo não inclui imagem de onda de choque; criar separadamente ou implementar como efeito do motor. As poses de ação são imagens únicas e o deslocamento é feito pelo jogo.

## Limitações para avaliação

Os rostos dos dois inimigos herdaram traços muito próximos do morcego de esporos, incluindo focinho e orelhas; o sapo pode precisar de redesign para parecer mais sapo, e a aranha para ter identidade própria. As cartelas usam células fixas, mas as posições e proporções variam entre poses: ajuste offsets e revise a fluidez antes de usar como animação final. O fio da aranha está desenhado nos quadros e varia de comprimento; pode não encaixar no teto durante o deslocamento. Não há poses específicas de dano ou morte. Nenhuma integração ou teste no jogo foi feito.
