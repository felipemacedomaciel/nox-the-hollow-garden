# Nox — Blood Reactive Mobs V1

Pacote visual inicial para três mobs da gruta. São 25 poses distintas em PNG RGBA 512×512, separadas em sentinel/, parasite/ e artillery/. Designs aprovados e cartelas originais estão em sources/. manifest.json lista caminhos, sequências e FPS sugeridos.

## Integração Phaser 3

Copie as pastas para a área de assets públicos, ajuste o prefixo e carregue cada pose como imagem. Exemplo:

```js
// preload()
const frames = ['idle-01', 'idle-02', 'walk-01', 'walk-02', 'windup-01',
                'charge-01', 'shield-break-01', 'exposed-01', 'recovery-01'];
frames.forEach(f => this.load.image('sentinel:' + f, 'assets/mobs/sentinel/' + f + '.png'));

// create()
this.anims.create({
  key: 'sentinel:idle',
  frames: ['idle-01', 'idle-02'].map(f => ({ key: 'sentinel:' + f })),
  frameRate: 3, repeat: -1
});
const enemy = this.add.sprite(x, y, 'sentinel:idle-01').setOrigin(0.5);
enemy.play('sentinel:idle');
// Para selecionar uma pose estática:
enemy.anims.stop();
enemy.setTexture('sentinel:windup-01');
```

Use a mesma convenção de chaves para parasite e artillery. Os estados especiais são poses únicas, com tempo definido pelo controlador do mob. As posições, hitboxes, avisos, trajetórias, efeitos e regras de vulnerabilidade são responsabilidade do jogo.

## Notas de revisão visual

- Na cartela da sentinela, windup-01 e charge-01 ficam encostados no limite entre células; verifique possível corte/contaminação nesse limite. Charge inclui traços de velocidade desenhados na arte.
- O parasita mantém o cristal inteiro no quadro crystal-break-01; ele não representa de forma clara um cristal quebrado. Os quadros shield-active-01 e exposed-01 também são semelhantes. Recomenda-se criar efeitos separados ou refazer as poses antes da integração final.
- A bolsa do artilheiro muda de tamanho, mas a transição é discreta em alguns quadros. Seus disparos não estão incluídos.
- O posicionamento e tamanho de desenho variam entre quadros; podem ser necessários offsets, pivôs específicos e revisão da animação. O fio condutor não foi adicionado.
- PNGs validados para dimensões e transparência; não foram testados no jogo. Não há poses de dano/morte ou mecânicas implementadas.
