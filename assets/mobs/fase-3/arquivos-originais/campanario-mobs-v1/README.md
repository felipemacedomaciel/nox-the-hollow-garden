# Nox — Mobs do Campanário V1

Quatro inimigos do Campanário em pastas individuais, cada um com nove poses PNG RGBA 512×512. O arquivo manifest.json lista caminhos, sequências, durações sugeridas, origem e hashes. As prévias de poses estão em previews/ e as cartelas originais em sources/.

- bell-bat: hang, takeoff, fly, windup, dive e recovery.
- glass-watcher: idle, track, windup, fire, exposed e close.
- walking-bell: idle, walk, windup, ring, stunned e return.
- chain-weaver: idle, move, windup, descend, recovery e ascend.

Em effects/ estão um fragmento de vitral, uma onda curta e um elo de corrente, cada um em PNG RGBA 256×256. São imagens estáticas, não animações. A corrente de deslocamento da tecelã deve ser desenhada ou escalada pelo jogo; a emenda do elo não foi testada como textura repetível.

## Uso com Phaser 3

Após carregar o manifest JSON, copie o pacote para os assets públicos e ajuste o prefixo. Exemplo para o sino:

```js
// preload()
const mob = manifest.mobs['walking-bell'];
for (const [id, frame] of Object.entries(mob.frames)) {
  this.load.image('walking-bell:' + id, 'assets/campanario/' + frame.path);
}

// create()
for (const [id, seq] of Object.entries(mob.sequences)) {
  this.anims.create({
    key: 'walking-bell:' + id,
    frames: seq.frames.map(f => ({ key: 'walking-bell:' + f })),
    frameRate: seq.fps,
    repeat: seq.repeat ? -1 : 0
  });
}
const enemy = this.add.sprite(x, y, 'walking-bell:idle-01').setOrigin(0.5, 0.9);
enemy.play('walking-bell:idle');
```

O exemplo pressupõe manifest já carregado; ajuste as chaves, offsets, escala, profundidade e colisores ao código real. A vida, a janela de vulnerabilidade, os avisos amarelos e as mecânicas são definidos no jogo. Sem indicadores amarelos incorporados aos sprites.

## Notas para revisão

- Preparação, ataque e retorno frequentemente têm uma única pose: usar duração definida pelo controlador. A movimentação é feita pelo jogo.
- Os quadros foram alinhados visualmente usando limites do desenho. Os corpos mudam de posição em algumas poses; pivôs e offsets podem exigir correção no jogo. O morcego pendurado muda de orientação, portanto o ponto de contato com o teto precisa ser ajustado.
- A recuperação da tecelã e do sino é sutil; complemente o aviso por código. O cristal do vigia não é uma animação de disparo completa.
- A onda e o projétil são estáticos; animação, direção, colisão e alcance ficam a cargo do motor.
- Os PNGs e o ZIP foram verificados, mas as animações e as hitboxes não foram testadas dentro do jogo. Não há poses específicas de dano ou morte.
