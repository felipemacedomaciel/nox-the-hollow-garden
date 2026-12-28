# Nox: The Hollow Garden — Mobs da Gruta Fúngica V1

Dois inimigos originais baseados nas ideias fornecidas pelo Felipe, redesenhados para aproximar o traço do Nox: contorno escuro, proporções compactas, sombras em poucas regiões e detalhes fúngicos em ciano. O kit é exclusivamente visual, sem código ou mudanças no repositório.

## Conteúdo

- `armored-snail/`: caracol encouraçado, 2 poses idle, 2 walk, 1 windup (recolhendo-se), 1 attack (casco recolhido).
- `fungal-fish/`: peixe fúngico, 2 poses idle, 2 swim, 1 windup (bochecha inflada), 1 attack (boca aberta).
- `sources/`: cartelas originais; os PNGs individuais são os assets de uso.
- `manifest.json`: caminhos, dimensões, pivôs, sequências e sugestões de FPS.

Cada quadro é RGBA 512×512, voltado para a esquerda, com margem transparente e sem cenário, chão ou projéteis incorporados. Os quadros de cada inimigo compartilham escala e alinhamento. No caracol a base é aproximadamente y=450; no peixe, o rosto foi alinhado e o deslocamento vertical cabe ao jogo.

## Integração Phaser 3

Copie as pastas de sprites para o local usado pelo jogo, ajustando o prefixo.

```js
// preload()
const mobs = {
  'armored-snail': ['idle-01','idle-02','walk-01','walk-02','windup-01','attack-01'],
  'fungal-fish': ['idle-01','idle-02','swim-01','swim-02','windup-01','attack-01']
};
for (const [mob, frames] of Object.entries(mobs)) {
  for (const frame of frames) {
    this.load.image(mob + ':' + frame, 'assets/mobs/phase2/' + mob + '/' + frame + '.png');
  }
}

// create()
const makeAnim = (mob, action, frames, fps, repeat = -1) =>
  this.anims.create({
    key: mob + ':' + action,
    frames: frames.map(frame => ({ key: mob + ':' + frame })),
    frameRate: fps, repeat
  });
makeAnim('armored-snail', 'idle', ['idle-01','idle-02'], 3);
makeAnim('armored-snail', 'walk', ['walk-01','walk-02'], 5);
makeAnim('fungal-fish', 'idle', ['idle-01','idle-02'], 3);
makeAnim('fungal-fish', 'swim', ['swim-01','swim-02'], 6);

// Exemplo de pivôs; escalar e definir hitbox conforme o mapa:
const snail = this.add.sprite(x, y, 'armored-snail:idle-01')
  .setOrigin(0.5, 450/512).setScale(0.22);
snail.play('armored-snail:idle');
const fish = this.add.sprite(x2, y2, 'fungal-fish:idle-01')
  .setOrigin(0.5, 0.5).setScale(0.18);
fish.play('fungal-fish:idle');
```

Para olhar à direita, use `setFlipX(true)`. Não use a extensão total do PNG como hitbox. Os valores de escala são provisórios.

## Sugestões de comportamento (não implementadas)

- Caracol: patrulha lenta, recolhe-se antes da investida; casco defensivo. O quadro de ataque é uma pose única, não uma animação de giro completa. Não girar o sprite inteiro indiscriminadamente, pois os fungos ficariam de cabeça para baixo.
- Peixe: movimentação aquática, infla a bochecha antes de disparar uma bolha. Criar o projétil separadamente no motor. Não há projétil incluído.
- Estados windup e attack têm um quadro cada, selecionados via `setTexture` e temporização do controlador. Parar a animação corrente antes de selecionar a textura.
- Não há poses de dano ou morte neste primeiro kit. Nenhum teste dentro do jogo foi realizado.



## Mobs reativos ao sangue

- `sentinel/` — Sentinela de Quitina, escudo frontal e núcleo vulnerável ao sangue.
- `parasite/` — Parasita de Cristal, liga aliados próximos e perde a ligação ao receber sangue no cristal.
- `artillery/` — Artilheiro de Seiva, prepara uma rajada que pode ser interrompida no núcleo.
- `fontes/sangue-v1/` — cartelas, manifesto e instruções originais do pacote.

As poses individuais têm 512 x 512 pixels. O controlador e os efeitos de proteção ficam em `src/game/lagoon.js` e `src/render/lagoon.js`.
