# Nox: The Hollow Garden — O Jardineiro Oco (V1)

Pacote inicial de animações com 15 quadros originais distintos, baseado no desenho aprovado e nas três referências SVG antigas. A arte é nova; não houve alteração do jogo, da lógica de combate ou do repositório.

## Assets

| Pasta | Quadros | Flor | FPS sugerido |
|---|---:|---|---:|
| idle | 4 | aberta | 4 |
| charge-prepare | 3 | aberta → fechada | 6 |
| charge | 4 | fechada | 12 |
| recovery | 4 | aberta | 5 |

Cada quadro é PNG RGBA 1024×768, com margem transparente e mesma escala de extração. Origem sugerida: x=0,5; y=722/768 (aproximadamente 0,94), correspondente à linha de apoio. A escala de extração é 1,25× em todas as poses; não se ajustou a largura/altura individual de cada personagem. Pivô horizontal fixo na célula; movimentação de raízes e compressão são intencionais. Pequenas diferenças anatômicas entre desenhos gerados podem aparecer durante a troca de quadros.

A flor tem núcleo oval claro e exposto nas poses abertas, e botão fechado com pétalas sobrepostas nas poses protegidas. No primeiro quadro de charge-prepare a flor ainda está aberta; a partir do segundo está fechada. Nenhum dado deste pacote substitui a condição de vulnerabilidade já existente no jogo. Se a lógica fechar a flor em outro instante, adaptar o momento visual à lógica existente.

## Integração Phaser 3

Extraia para a pasta de assets do boss. Ajuste a base de URL conforme o projeto. O exemplo abaixo pressupõe que o manifesto foi importado/carregado antes de executar preload. Use o JSON para não depender de nomes manuais.

```js
const BASE = '/assets/boss/jardineiro-oco/';

// manifest é o JSON carregado antes do preload desta cena.
function preloadBoss(scene, manifest) {
  for (const seq of Object.values(manifest.sequences)) {
    for (const frame of seq.frames) {
      if (!scene.textures.exists(frame.key)) {
        scene.load.image(frame.key, BASE + frame.path);
      }
    }
  }
}

function registerBossAnimations(scene, manifest) {
  for (const seq of Object.values(manifest.sequences)) {
    if (scene.anims.exists(seq.key)) continue;
    scene.anims.create({
      key: seq.key,
      frames: seq.frames.map(f => ({ key: f.key })),
      frameRate: seq.fps,
      repeat: seq.repeat
    });
  }
}

// Após configurar a textura/escala de exibição, manter a origem comum.
// sprite é exclusivamente visual, ou o sprite existente com hitbox
// explicitamente preservada pelo código do jogo.
function setBossVisual(sprite, manifest, state) {
  const seq = manifest.sequences[state];
  sprite.setOrigin(manifest.origin.x, manifest.origin.y);
  sprite.play(seq.key, true);
}
```

### Não alterar a luta

- Manter exatamente os tempos de preparação, investida, recuperação, dano, vulnerabilidade, velocidade e colisão da implementação atual.
- Os valores de FPS são apenas sugestões estéticas: encaixar a animação na duração já existente do estado. Não fazer a lógica de combate depender de animationcomplete se isso modificar o comportamento.
- Para investida contínua, o primeiro quadro é a arrancada; evite reiniciá-lo em todo loop. Mantenha o último quadro ou repita apenas 2–4 se necessário. O avanço horizontal é feito pelo jogo; o PNG não contém deslocamento da cena.
- Manter a orientação atual de acordo com o lado da investida; se necessário usar flipX (as raízes dos quadros de carga se estendem para trás).
- Não derive hitbox do tamanho 1024×768. Preserve dimensões, offsets e comportamento anteriores, inclusive a área de ataque da flor. O canvas inclui transparência; ajuste a escala do sprite visual para preservar o tamanho aparente do SVG antigo. Caso possível, separar sprite visual de corpo físico. Não aplicar setDisplaySize com distorção diferente em X e Y.
- Não substituir lógica por flowerVisual; é um indicador descritivo do desenho.
- Os SVGs antigos e a referência aprovada estão em sources/ para consulta; não precisam ser carregados no jogo.

## Validação e limitações

- 15 quadros únicos, sem repetição de imagens para preencher animações.
- Canal alfa real, margem transparente e dimensões verificadas.
- Inspeção visual sobre fundo claro: sem asas/raízes/pétalas aparentemente cortados; sem artefatos de fundo evidentes.
- As imagens foram produzidas como cartelas, recortadas e redimensionadas por um único fator, com ajuste de linha de apoio. Pequenas diferenças de proporção ou de detalhes entre quadros podem existir; validar fluidez e tamanho no jogo.
- Preparação de salto, voo, recebimento de dano e morte não fazem parte desta primeira entrega.
