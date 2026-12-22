# Nox: The Hollow Garden — Opening Assets V1

Pacote de sprites da abertura, preparado a partir das quatro cartelas fornecidas. Não contém novos desenhos nem modifica o jogo.

## Conteúdo

| Pasta | Arquivos | Tela por quadro |
|---|---:|---|
| `companion/` | 12 PNGs | 512 × 512 |
| `kidnapper/` | 7 PNGs | 512 × 512 |
| `abduction/` | 10 PNGs | 1024 × 768 |
| `props/` | 2 PNGs | 256 × 256 |
| `sources/` | 4 WEBPs originais | Dimensões originais |

Todos os 31 PNGs têm canal alfa real. Os arquivos `manifest.json` e `RELATORIO.md` documentam as sequências, as origens, as referências às poses-fonte e os problemas de continuidade.

## Sequências e FPS iniciais

| Identificador de animação | Quadros | FPS | Repetição |
|---|---:|---:|---|
| companion.idle | 2 | 3 | contínua |
| companion.walk | 4 | 8 | contínua |
| companion.alert | 2 | 4 | uma vez |
| companion.scared | 2 | 5 | uma vez |
| companion.reach | 2 | 5 | uma vez |
| kidnapper.watch | 2 | 3 | contínua |
| kidnapper.grab | 2 | 7 | uma vez |
| kidnapper.dash | 2 | 8 | uma vez |
| kidnapper.wings-open | 1 | 1 | uma vez |
| abduction.capture | 2 | 5 | uma vez |
| abduction.carry | 4 | 6 | uma vez |
| abduction.watch-back | 2 | 3 | uma vez |
| abduction.escape | 2 | 8 | uma vez |

Props: `props/ribbon.png` e `props/ribbon-caught.png`.

## Integração ao Phaser 3

1. Extraia o conteúdo deste ZIP para uma pasta dedicada, por exemplo `public/assets/opening/` em um projeto com servidor de arquivos estáticos. Se a estrutura do jogo for diferente, ajuste apenas o caminho base.
2. Carregue o manifesto antes de iniciar a cena de abertura. Use os PNGs como texturas individuais (não são spritesheets).
3. Registre as animações usando a ordem explícita no manifesto, sem ordenar alfabeticamente os arquivos.
4. Use a origem normalizada registrada em cada sequência. A posição representa aproximadamente o centro do corpo e a linha de apoio dos pés, não o centro óptico das asas.
5. Mantenha a escala de exibição constante por personagem e entre a dupla e os sprites individuais. O canvas maior da dupla é espaço de segurança para as asas, não indicação de que deva receber escala extra. Ajuste a escala global à câmera do jogo; não use `setDisplaySize()` igual para telas de dimensões diferentes.

Exemplo para incorporar em uma cena do Phaser 3. O manifesto precisa estar carregado antes de construir a configuração do jogo:

```js
const BASE = '/assets/opening/';
const response = await fetch(BASE + 'manifest.json');
if (!response.ok) throw new Error('Manifesto de abertura não carregado');
const manifest = await response.json();

const sequences = Object.values(manifest.sequences)
  .flatMap(group => Object.values(group));

class OpeningScene extends Phaser.Scene {
  constructor() {
    super('OpeningScene');
  }

  preload() {
    for (const seq of sequences) {
      for (const frame of seq.frames) {
        if (!this.textures.exists(frame.key)) {
          this.load.image(frame.key, BASE + frame.path);
        }
      }
    }
    for (const prop of Object.values(manifest.props)) {
      if (!this.textures.exists(prop.key)) {
        this.load.image(prop.key, BASE + prop.path);
      }
    }
  }

  create() {
    for (const seq of sequences) {
      if (!this.anims.exists(seq.key)) {
        this.anims.create({
          key: seq.key,
          frames: seq.frames.map(frame => ({ key: frame.key })),
          frameRate: seq.fps,
          repeat: seq.repeat
        });
      }
    }

    const idle = manifest.sequences.companion.idle;
    const companion = this.add.sprite(
      400, 500, idle.frames[0].key
    ).setOrigin(idle.origin.x, idle.origin.y)
      .setScale(0.65)
      .play(idle.key);

    // Exemplo de transição para o sprite conjunto.
    // Execute quando o personagem sequestrador já estiver na posição de captura.
    this.startCapture = (kidnapper) => {
      const seq = manifest.sequences.abduction.capture;
      const pair = this.add.sprite(
        kidnapper.x, kidnapper.y, seq.frames[0].key
      ).setOrigin(seq.origin.x, seq.origin.y)
        .setScale(kidnapper.scaleX);

      companion.setVisible(false);
      kidnapper.setVisible(false);
      pair.play(seq.key);
      return pair;
    };

    // Exemplo de prop na grade (coordenadas ilustrativas):
    // const caught = manifest.props['ribbon-caught'];
    // this.add.image(760, 340, caught.key)
    //   .setOrigin(caught.origin.x, caught.origin.y);
  }
}
```

Adicione `OpeningScene` ao fluxo já existente do jogo. O exemplo não implementa a abertura inteira nem altera o repositório. Se o projeto não usar módulos ES, carregue o JSON em uma cena de boot ou antes de criar o jogo, em vez de usar `await` no topo de um script clássico.

### Cuidados de continuidade

- **capture**: duas poses com a companheira ainda usando o laço.
- **watch-back**: provisória, usa essas mesmas poses em ordem inversa; não representa uma verdadeira virada de cabeça. Pode ser usada antes da partida do sequestrador ou omitida.
- **carry**: começa na posição de decolagem e mantém a posição de voo por três quadros. Reproduza uma vez. Para prolongar o voo, mantenha o último quadro e anime a posição com `this.tweens.add()`.
- **escape**: duas poses reaproveitadas de decolagem/voo. Se carry já terminou no ar, mantenha a última textura e faça a saída de cena por tween, para não voltar visualmente à posição de decolagem.
- O laço desaparece a partir da pose 3 da dupla. Sincronize a queda/prisão do prop com essa transição. As artes não contêm grade nem animação de queda.
- Os quadros aéreos já têm 38 px de elevação relativa à linha de apoio no canvas. Evite compensar duas vezes ao mover a dupla.
- O pivô indicado não é hitbox. Caso use física, configure o corpo de colisão separadamente, porque as telas contêm margem transparente.
- Os FPS são sugestões; ajuste na cena conforme a duração da abertura.

## Manifesto

`sequences[categoria][animação]` contém `key`, `width`, `height`, `fps`, `repeat`, `origin` e `frames`. Cada frame tem uma chave única de textura, caminho relativo, cartela original, número da pose (contado por linha da esquerda para a direita), área de recorte `[x, y, largura, altura]`, escala e pivôs de referência. `props` contém os dois acessórios.

`sources/` conserva os WEBPs anexados byte a byte. Não carregue essas cartelas no jogo.
