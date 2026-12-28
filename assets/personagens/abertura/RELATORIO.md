# Relatório de validação

## Arte original

- Cartelas fornecidas: 4 WEBPs com alfa real, preservados integralmente em sources/.
- Companion: 12 poses distintas; cobre as 5 sequências solicitadas.
- Kidnapper: 7 poses distintas; cobre as 4 sequências solicitadas.
- Abduction: 4 poses distintas para 10 arquivos solicitados. Seis arquivos reaproveitam poses; são 10 PNGs válidos, mas não 10 desenhos únicos.
- Props: 2 poses distintas.
- Total: 31 arquivos PNG, 25 poses-fonte distintas.

## Processamento

- Segmentação pela região principal do canal alfa e recorte com margem de segurança.
- Ajuste dos níveis alfa para suprimir resíduos de baixa opacidade do WEBP, mantendo a suavização da borda. Nenhuma alteração intencional de traços, cores, anatomia ou design.
- Redimensionamento proporcional uniforme dentro de cada cartela (companion 0,95×; kidnapper 1×; abduction 0,87×; props 0,27×), com arredondamento ao pixel mais próximo. Sem ajuste de escala por pose. As cartelas não têm escala relativa oficial; a escala entre cartelas foi estimada comparando os personagens.
- Alinhamento por eixo aproximado do corpo e base dos pés; quadros de voo elevados 38 px em relação ao eixo de apoio. Props alinhados pelo nó do laço.
- Inspeção dos 25 desenhos sobre fundo claro: silhuetas, mãos, pés, orelhas e asas conservadas. O recorte não toca as bordas do canvas.
- Inspeção ampliada dos olhos nas poses scared e na dupla: não foi identificado olho duplicado ou corte evidente. Pupilas da companheira voltam-se para a esquerda no rapto; algumas encostam no contorno, conforme a arte original. O sequestrador exibe um olho na pose lateral e dois na pose mais frontal. Não houve redesenho dos olhos.
- A cartela da dupla não traz quatro batidas de asa, giro independente para trás ou fuga separada. O manifesto registra a reutilização e o README recomenda animação por tween para deslocamento.
- Nas duas primeiras poses da dupla a companheira possui o laço; nas duas seguintes ele está ausente. Preservado para a narrativa da abertura.
- O resultado foi inspecionado como imagens estáticas, não executado dentro do jogo. Recomenda-se testar transições, timing e escala relativa na câmera do Phaser.

## Validação automatizada

- 31/31 PNGs RGBA abertos e decodificados.
- 31/31 com dimensões corretas (12 + 7 + 10 + 2).
- 31/31 com alfa mínimo 0, alfa máximo 255 e margem transparente nas quatro bordas.
- 31/31 referenciados por caminho no manifesto.
- 25 hashes distintos (6 reutilizações).
- 4/4 fontes byte a byte iguais aos arquivos anexados.
