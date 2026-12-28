# Nox: The Hollow Garden — Axolote ancestral, V1 de revisão

Proposta de assets do segundo chefe, adaptada do conceito ao traço atual do Nox: contornos marcados, formas mais simples e menos textura. Este é um pacote para revisão visual, não uma animação final validada no jogo.

## Conteúdo

- bosses/axolote/: 54 PNG RGBA 1024×512, separados por 13 sequências.
- effects/: onda aquática (4 PNG 512×256), bolha hostil (3 PNG 256×256) e estouro (3 PNG 256×256).
- previews/: GIFs de referência de cada sequência, sobre fundo azul escuro, sem transparência. GIFs repetem para facilitar a análise; isso não define se a animação deve repetir no jogo.
- sources/: cartelas originais geradas.
- manifest.json: ordem, duração sugerida, caminhos, hashes e origem padrão sugerida.

## Integração Phaser 3

Copie os diretórios para os assets públicos. O manifest usa caminhos relativos à raiz do pacote. Um fluxo possível é carregar cada quadro com uma chave própria:

```js
// Em preload(), após disponibilizar o conteúdo do manifest na cena:
for (const [seq, config] of Object.entries(manifest.animations)) {
  config.frames.forEach((frame, i) => {
    this.load.image('axolote:' + seq + ':' + i, 'assets/axolote/' + frame.path);
  });
}

// Em create():
for (const [seq, config] of Object.entries(manifest.animations)) {
  this.anims.create({
    key: 'axolote:' + seq,
    frames: config.frames.map((_, i) => ({ key: 'axolote:' + seq + ':' + i })),
    frameRate: config.fps_suggested,
    repeat: ['idle', 'swim'].includes(seq) ? -1 : 0
  });
}
const boss = this.add.sprite(x, y, 'axolote:idle:0').setOrigin(0.5, 0.5);
boss.play('axolote:idle');
```

Carregue os efeitos de modo equivalente por manifest.effects. Exemplo pressupõe que o objeto manifest já esteja carregado e que a pasta do pacote esteja em assets/axolote/. Ajuste caminhos, profundidade, hitboxes, posições, velocidade e controle de estado ao jogo. As animações são voltadas para a esquerda. Proteção de bolhas visual deve ser criada como efeito independente; as poses do corpo não contêm bolhas de escudo.

## Pendências importantes

- A escala e a posição do corpo não são perfeitamente constantes entre cartelas. As células foram recortadas e encaixadas em um canvas comum, sem registro manual por marcos anatômicos. A origem 0.5/0.5 é sugestão, não pivô validado. Ajuste offsets por frame e revise as prévias antes de usar.
- Em enrage_04.png e wave_04.png há pixels na borda do canvas, com possibilidade de corte. Examine as cartelas correspondentes; refaça esses quadros se necessário.
- A chicotada, a formação/ruptura do escudo e o mergulho são pouco expressivos em alguns quadros e podem exigir novas poses. Muitos quadros são visualmente semelhantes, embora os arquivos não sejam duplicatas exatas.
- Os efeitos de bolha hostil e estouro foram gerados separadamente e sua aparência não é perfeitamente igual; ajuste ou refaça para criar continuidade.
- O design foi simplificado por solicitação para aproximar o traço dos assets de Nox: não é uma reprodução exata do conceito inicial.
- Os PNGs têm canal alfa e dimensões validadas; não houve teste de animação ou hitboxes dentro do jogo, nem implementação de combate.
