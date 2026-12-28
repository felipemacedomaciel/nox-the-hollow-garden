# Nox: The Hollow Garden — Sangue Corrompido V1

Pacote de 13 PNGs RGBA para o ataque de cuspe e a recompensa do Jardineiro Oco. Inclui a versão estilizada dos efeitos e do cálice, com contornos marcados, preenchimentos simplificados e sombras chapadas.

| Pasta | Arquivos | Canvas |
|---|---:|---|
| nox-spit | 4 | 320 × 350 |
| blood-projectile | 4 | 256 × 256 |
| blood-impact | 3 | 384 × 384 |
| chalice | 2 | 256 × 256 |

As quatro cartelas atuais do Nox (idle, walk, run, jump) têm 1280 × 350 px, com quatro células de 320 × 350 px. A base dos pés no idle aparece aproximadamente em y=326. A animação de cuspe mantém esse canvas e a mesma base. As poses foram produzidas a partir das referências e recortadas com escala constante dentro de cada conjunto. Há pequenas diferenças de traço/anatomia típicas da geração de poses novas; conferir o encaixe em jogo.

## Integração

O manifesto contém dimensões, caminhos, chaves de texturas, pivôs normalizados, FPS sugeridos e indicação do quadro de disparo. Os PNGs são texturas individuais, não spritesheets.

- Nox: pose 1 preparação; 2 acúmulo; 3 cuspe; 4 recuperação. Gerar o projétil apenas uma vez ao entrar no quadro 3 (índice 2). O ponto de boca estimado é (267,228) no canvas de 320 × 350. Ajuste a posição à origem, escala e orientação do sprite atual; confirme no jogo.
- A origem sugerida do Nox nesta sequência é o ponto de apoio (184,326); se o jogo usar outra origem para todas as animações, mantenha a convenção atual e ajuste apenas o offset visual, sem mover o corpo físico.
- Projétil: orientado para a direita, com origem aproximada no núcleo da massa, e não no centro da cauda. Loop de 4 quadros; o deslocamento é feito pela lógica do jogo. Use flipX para o lado esquerdo, considerando a origem/hitbox.
- Impacto: 3 quadros, uma reprodução. Desativar a colisão do projétil no impacto; o efeito é visual.
- Cálice: full e empty no mesmo tamanho e base, com desenho equivalente. A base e o tamanho foram alinhados; pequenas diferenças de renderização entre as imagens podem persistir.
- FPS sugeridos: cuspe 10, projétil 12, impacto 14. Ajuste para os tempos reais do jogo. Não atrele dano, cooldown ou consumo de item ao FPS visual.
- Manter a física, as hitboxes, o balanceamento e a lógica do jogo independentes da arte.

Exemplo de registro Phaser 3 (manifesto carregado antes do preload):

```js
function preloadBlood(scene, manifest, base) {
  const frames = Object.values(manifest.sequences)
    .flatMap(seq => seq.frames)
    .concat(Object.values(manifest.props));
  for (const frame of frames) {
    if (!scene.textures.exists(frame.key)) {
      scene.load.image(frame.key, base + frame.path);
    }
  }
}
function registerBloodAnimations(scene, manifest) {
  for (const seq of Object.values(manifest.sequences)) {
    if (!scene.anims.exists(seq.key)) {
      scene.anims.create({
        key: seq.key,
        frames: seq.frames.map(f => ({key: f.key})),
        frameRate: seq.fps,
        repeat: seq.repeat
      });
    }
  }
}
```

As cartelas originais de referência e as cartelas geradas na versão final estão em sources/; não são necessárias no runtime. O jogo e seu repositório não foram modificados.
