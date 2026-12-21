# Nox: The Hollow Garden — Inimigos da Estufa das Raízes (pacote 2)

Complementa o pacote Nox-Inimigos-V1 com três inimigos novos e um projétil. Arte original, PNG transparente, sem alterações no código do jogo.

## Arquivos

Cada entidade contém source.png (cartela original), atlas.png (células regulares) e frames/ (quadros individuais). Consulte manifest.json para tamanhos, índices base zero, FPS e repetição sugeridos.

| Entidade | Célula | Animações | Quadros |
|---|---|---|---:|
| Fungo Oco | 384 × 320 | idle, jump, attack, hurt, death | 16 |
| Larva Espinhosa | 448 × 320 | idle, walk, charge, hurt, death | 16 |
| Carcereiro Corrompido | 384 × 320 | idle, walk, throw, defend, hurt, death | 16 |
| Adaga Corrompida | 480 × 480 | spin | 4 |

## Sugestões para a integração

- Fungo Oco: 2 HP. Pequenos saltos de patrulha, agacha antes de saltar em direção ao Nox. A física controla a trajetória e os momentos de saída do chão e aterrissagem; reproduza o quadro correspondente. A morte pode gerar uma nuvem de partículas (opcional, pela engine).
- Larva Espinhosa: 3 HP. Anda lentamente, encolhe o corpo para sinalizar a investida e avança brevemente. Espinhos podem impedir ataques por cima enquanto alerta, se houver outro meio de derrotá-la; preservar a mecânica de ataque por salto e as janelas de vulnerabilidade já existentes.
- Carcereiro Corrompido: 5 HP, inimigo de elite, maior que os comuns e menor que o Jardineiro Oco. Patrulha lenta, aviso antes do arremesso, vulnerável após atacar. A defesa usa os dois quadros de defend e pode manter o último durante o período protegido. O terceiro quadro de throw (índice global 10, base zero) mostra a soltura: disparar uma única adaga nesse momento, não a cada update. O dano e a morte têm um quadro cada; combinar com breve recuo, fade ou partículas da engine, caso desejado.
- Adaga: usar spin (quadros apontando à esquerda, cima, direita, baixo) ou usar o primeiro quadro sozinho e rotacionar continuamente com Phaser. A trajetória é controlada na lógica, incluindo direção, velocidade, colisão, timeout; começar com 1 ponto de dano e ajustar no playtest. Sem necessidade de desenhar adaga voadora junto do sprite do Carcereiro.

## Phaser

Use load.spritesheet com frameWidth e frameHeight definidos no manifesto. Os inimigos olham para a esquerda por padrão. Use flipX quando necessário. Dimensões das células referem-se aos arquivos, não ao tamanho em tela. Ajuste escalas visuais e use hitboxes proporcionais ao corpo, independentes das margens transparentes e acessórios.

Os quadros individuais têm preenchimento transparente e alinhamento inferior para os inimigos, central para a adaga. Não advinhe a altura do salto pela imagem: a posição e o estado devem vir do modelo de jogo. Animações sem loop devem ficar no último quadro quando fizer sentido, ou retornar ao idle.

## Validação / limitações

Os 52 quadros e os quatro atlas foram conferidos quanto às dimensões, transparência e número de quadros. As poses são arte gerada quadro a quadro e podem apresentar pequenas diferenças de proporção/posição; alguns quadros de origem se aproximam das bordas da cartela. Avaliar fluidez no jogo e ajustar se necessário. Não foram integrados nem testados dentro de Phaser. Nenhuma mudança no GitHub.
