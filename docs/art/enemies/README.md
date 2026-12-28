# Nox: The Hollow Garden — Inimigos da Estufa das Raízes (V1)

> Documento original do pacote recebido. Na integração 0.2.0, atlas, quadros e `manifest.json` ficam em `assets/mobs/fase-1/`; as cartelas `source.png` foram preservadas aqui como `<inimigo>-source.png`, junto do conceito. As sugestões abaixo não substituem as regras implementadas no modelo: o Broto só fica vulnerável na recuperação e a Mariposa fixa a mira antes do disparo.

Pacote de arte original, criado a partir do conceito visual aprovado. Arquivos PNG com transparência. Não inclui mudanças no código do jogo.

## Conteúdo

Cada pasta tem `source.png` (cartela de origem), `atlas.png` (cartela com células regulares) e `frames/` (quadros individuais de tamanho uniforme). O arquivo `manifest.json` descreve os intervalos dos quadros, FPS sugeridos e repetição.

| Inimigo | Animações | Quadros | Célula |
|---|---|---:|---|
| Broto Corrompido | idle, walk, attack, hurt, death | 16 | 384 × 320 |
| Mariposa de Esporos | idle, fly, shoot, hurt, death | 16 | 384 × 320 |
| Gosma Corrompida | flight, impact | 4 | 416 × 272 |

## Comportamento sugerido

- Broto: 2 pontos de vida, patrulha no chão, aviso e investida curta. Ataque com recuperação. 
- Mariposa: 1 ponto de vida, voo de patrulha, pausa breve antes de cuspir uma pequena gosma. O projétil nasce perto da boca no quadro 10 (índice global, começando em 0) do atlas, ou no terceiro quadro de shoot. 
- Gosma: projétil pequeno, trajetória inicialmente reta ou com leve gravidade; sugerimos intervalo de ataque de 1,5–2,5 s, 1 ponto de dano e destruição por colisão ou tempo limite. O impacto pode tocar a animação de splash sem dano persistente. Ajustar no playtest.

## Integração com Phaser

Carregue o atlas como spritesheet com o tamanho de célula e os números de quadros do manifesto. Os inimigos olham para a esquerda por padrão; use flipX para olhar à direita. Os quadros do Broto e da Mariposa usam mesma dimensão e alinhamento inferior. A escala na tela deve ser ajustada para que os inimigos comuns sejam menores que o boss. Use hitboxes independentes dos limites da imagem completa; a transparência e as asas não devem ampliar indevidamente a área de dano.

Exemplo (adapte o caminho para o diretório publicado):

```js
this.load.spritesheet('broto', 'assets/mobs/fase-1/broto-corrompido/atlas.png', {
  frameWidth: 384,
  frameHeight: 320
});
// Em create():
this.anims.create({
  key: 'broto-walk',
  frames: this.anims.generateFrameNumbers('broto', { start: 4, end: 7 }),
  frameRate: 8,
  repeat: -1
});
```

O disparo e a colisão da gosma são responsabilidade da lógica do jogo; a imagem de disparo não inclui o projétil. Ataques, dano e morte devem tocar uma vez. Idle, walk, fly e flight são loops. A morte de cada inimigo possui apenas dois quadros principais; combinar com fade/partículas da engine se desejar.

## Validação

Os 36 PNGs individuais e os três atlas foram conferidos quanto às dimensões, transparência e quantidade de quadros. As animações são arte gerada quadro a quadro: pode haver pequenas diferenças de posição e proporção entre poses. Avalie o movimento em jogo antes de decidir se algum quadro precisa de refinamento. Não houve integração nem teste dentro do Phaser nesta entrega.
