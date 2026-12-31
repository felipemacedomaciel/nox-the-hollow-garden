# Campanário — repaginação visual V3

Referência única: inimigos e pintura da Estufa. Imagens geradas com ImageGen a partir dos desenhos originais do jogo, não de sprites de terceiros. A direção reduz o brilho de joia e a aparência geométrica plana, usando contornos desenhados, sombras amplas, bronze fosco e pedra violeta envelhecida.

## Entrega

- Vigia dos Vitrais: 9 quadros de 512×512, todos com caixa alfa idêntica à anterior; identidade, abertura do olho, carregamento luminoso e base preservados.
- Estilhaço: 3 vistas em voo e os fragmentos de impacto, 256×256; ponta voltada ao movimento, maior contraste cromático, mesma área visual de voo espelhada e pequena variação de brilho. O renderer acompanha apenas o término do disparo, sem alterar colisões. Efeitos reduzidos desabilitam o impacto adicional.
- Piso: 3 módulos de pedra com novo acabamento ilustrado, nas mesmas dimensões, máscara alfa e altura de superfície. Mantidos os encaixes de bronze e a geometria; os outros mecanismos permanecem como estavam.
- Preservados o Nox, mobs já coerentes, Caranguejo, fundo e toda a lógica do Campanário.

Arquivos e hashes: assets/mobs/fase-3/manifest-arte-v3.json. Comparativos: artifacts/tower-style-watch-compare.jpg, artifacts/tower-style-shard-compare.jpg, artifacts/tower-style-pave-compare.jpg. Capturas: artifacts/tower-style-v3-room5.png, artifacts/tower-style-v3-practice.png.

## Validação

27/27 testes de lógica do Campanário passaram. Carregamento normal pela tela de título, tutorial e abertura, preview da sala 5, treino Contra-Maré e disparo real do Vigia no navegador: sem erro de página ou asset faltante. As quatro texturas do estilhaço existem, o giro visual coincide com atan2(vy,vx), a largura visual de todas as plataformas no treino coincide com a colisão. Fragmentação visível após um acerto real. Sensação visual/justiça durante uma sessão humana longa não aferidas por estes testes automatizados.

## Briefs ImageGen usados

1. Editar as nove poses do Vigia preservando silhueta, olho/estados, posições do anel e pés. Traço sombreado à mão de Carcereiro e Broto, bronze envelhecido, vidro violeta escuro, glow contido só no ataque.
2. Redesenhar o estilhaço apontando à direita em 3 poses com faces amplas ameixa/âmbar e ponta clara, além do impacto quebrado. Referências: estilhaço original e adaga da Estufa.
3. Texturizar a faixa modular original sem mudar as 4 divisões simétricas: fissuras pontuais, volume e chanfros em pedra roxa fosca, topo contínuo de bronze. Referência do cenário da Estufa em jogo.
