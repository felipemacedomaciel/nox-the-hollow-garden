# Direção artística — Nox: The Hollow Garden

Padrão aprovado após o primeiro playtest completo: **a Estufa é a referência**, não um filtro aplicado ao resto do jogo. O próprio Nox e os mobs da primeira fase são modelos de contorno, proporção e personalidade; os fundos da Estufa são referência de profundidade atmosférica.

## Linguagem comum

- Ilustração 2D desenhada à mão, formas variadas, contorno escuro de espessura orgânica e sombra de dois a quatro planos, com detalhes selecionados.
- Nada de realismo fotográfico, render 3D, brilho plástico, ícones excessivamente planos nem tratamento infantil. O rosto e a silhueta de cada inimigo devem explicar sua personalidade e seu ataque antes de qualquer efeito.
- O fundo pode ser mais pictórico que os personagens, mas deve usar a mesma linguagem de formas e iluminação. Camadas de distância com contraste reduzido; objetos físicos e perigos mais legíveis que a decoração.
- Identidades por fase: Estufa verde-musgo/roxo; Gruta azul-petróleo e ciano; Campanário cinza-roxo/bronze envelhecido; Abismo vinho, cinza vulcânico e lava laranja.
- Mecanismos naturais ou envelhecidos, com encaixe físico na geometria. Sifões usam raízes e gemas; emissores de Contra-Maré têm crescente ciano, não o losango vermelho dos receptores de sangue.
- Estados legíveis pelo desenho e cor: espera, preparação, ataque, abertura, recuperação, dano e derrota. Aberturas e escudos continuam com os significados de gameplay já definidos.
- Nox mantém anatomia, roupa, proporção, cor-base e animações. Corrupção acumulada junto às lentes, marcas discretas e progressivas. Não trocar a paleta global nem redesenhar o personagem a cada capítulo.
- Testar o resultado na escala e iluminação reais. Não confundir a qualidade de uma imagem isolada com a qualidade dentro do jogo.

## Fluxo de revisão

1. Selecionar referência original da Estufa e o asset que precisa ser refeito.
2. Produzir poses completas da mesma criatura, evitando saltos de anatomia e iluminação.
3. Recortar os PNGs com transparência, manter dimensão, base, âncora, escala e colisão existentes. Para animações de mecanismos, o topo de apoio não deve mudar.
4. Integrar sem modificar o modelo lógico, os custos, os tempos ou a progressão revisados em REVISAO-PLAYTEST.md.
5. Conferir o sprite no navegador junto ao fundo, perigos e HUD. Validar a campanha novamente.
6. Se a versão antiga for melhor ou mais legível, preservar o original em vez de mudar por quantidade.

O dash, a bolha de sangue do Nox, o Vesper, a luta do Caranguejo e o controle foram preservados. A aprovação artística final continua sendo o playtest no próprio jogo.

## Repaginação após o playtest (30/12/2026)

- Estufa: referência preservada.
- Gruta: fundo novo (`assets/cenarios/polimento/lagoon-background-v3.png`), 37 poses de cinco mobs (Peixe, Artilheiro, Caracol, Parasita e Sentinela), 12 quadros de voo/impacto de água e esporo exclusivos, sifões orgânicos em dois estados, balsa de micélio em três quadros com apoio y=33 imutável. A entrada local `?lagoon=3` abre a Comporta para inspeção visual, sem alterar a campanha.
- Campanário: Vigia (9 poses), estilhaços (3 quadros de voo e impacto), plataformas de pedra (3 tiles) e receptor de Contra-Maré em dois estados.
- Abismo: novo panorama, 64 poses de quatro inimigos (Cuspidor de Brasas, Morcego de Cinzas, Saltarilho e Verme), pedras e pontes frágeis, superfície contínua de lava em três fases, brasa distinta do meteoro, preservando o jato já conectado.
- Nox: 20 arquivos de progressão e abraço harmonizados, sem alterar o corpo-base. O efeito de parry e o dash foram mantidos; sino do segundo salto com ganho local 0,38 do anterior (cerca de -8,4 dB).
- Inicializador: confirma também áudio WAV e SVG da versão atual antes de reaproveitar servidor antigo. Corrigida uma instância local que servia os arquivos do jogo mas recusava WAV.

As novas artes pertencem ao projeto; os comparativos e fontes de trabalho estão em artifacts quando aplicável. Nenhuma mecânica da revisão de gameplay foi alterada.

## Validação desta entrega

- 334/334 testes de lógica e integridade de assets aprovados.
- 6 testes finais de navegador aprovados: campanha completa (61 salas, 3.488 verificações de sprite, 300 combinações de poses, 29 tipos de inimigo, vitória e reencontro), Abismo e alinhamento, sino, controle simulado e menus.
- 2 testes adicionais de navegador (rotas iniciais da Gruta e alinhamento dos sifões, som do segundo salto) aprovados.
- Conferências específicas da Gruta, Campanário, Abismo e Nox usando entrada normal e capturas in-game. O link local 8799 serve os novos PNG e áudio WAV.
- Não houve push/publicação. A decisão estética definitiva e o comportamento com controle físico durante uma nova campanha ficam para o playtest humano.
