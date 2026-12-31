# Abismo Carmesim — kit de arte V1 (brief para Alfred)

Referência: conceito fornecido pelo Felipe (ruínas góticas, raízes carmesim, lava âmbar). Ilustração 2D desenhada à mão, cel shading, contornos carvão. PNG RGBA, transparência real, sem cenário embutido nos módulos. O fundo atual é procedural e permanece em camadas. Os tamanhos abaixo são em unidades de mundo; recomenda-se exportar em 2x para maior definição. Nenhum asset deve redefinir a colisão.

| Módulo / pasta | Dimensão lógica (PNG sugerido 2x) | Pivô e estados |
|---|---|---|
| platforms/stone | 170×76, 300×76; extremidade esquerda/direita e bloco central de 96×76 | Topo plano y=0; origem (0,0), modular; 3 variações por peça. Corpo visual abaixo do topo. |
| platforms/fragile | 170×76 | Topo y=0; intacta, fissuras sutis, fissuras fortes, quebra 4 quadros; destroços separados. As fissuras crescem durante 0,72 s; reconstrução cíclica. |
| architecture/pillar | 64×160, 64×400 | Pivô inferior central; base, fuste modular, capitel separados; bronze desgastado. 3 variações. |
| architecture/arch | 500×300, lateral quebrada 250×300 | Pivô inferior central; 2 composições góticas; blocos com contorno, rachaduras, planos de luz. |
| architecture/gate | 210×245 | Pivô inferior central (0.5,1); moldura, folha fechada, folha aberta, correntes e fecho separados. 3 quadros de abertura opcionais. |
| hazards/vent | base 100×45, coluna 62–78×351–406 | Base centro y=741; coluna ancorada na base, corpo modular/repetível, topo 80×50 independente. 4 quadros de borbulhar, 4 ativos, 3 dissipação. Sem brilho em toda a sala. |
| hazards/meteor | 72×72 | Centro (0.5,0.5); 3 silhuetas de rocha, contorno âmbar fino, trilha separada 64×120, impacto 4 quadros. Raio lógico 35. |
| mechanisms/blood-seal | pedestal 65×42; selo 56×56 | Pedestal inferior; selo centrado; inativo carmesim, energizado verde-violeta discreto, resolvido. 4 quadros ativação. |
| mechanisms/refill | 110×38 | Pivô inferior central; sem emissão forte; 4 quadros pulsantes opcionais. |
| decor/roots | 150×400, 300×180 | Ancoragem nas bordas, raízes escuras e filamentos vermelhos, 3 variações. |
| decor/plants | 90×70 | Pivô inferior; 4 brotos carmesim pequenos, sem colisão. |
| decor/foreground | 240×150 | Pivô inferior; 3 grupos de rochas negras irregulares. |
| story/ribbon | 36×28 | Centro; rosa-malva gasto, sem brilho. |

Prioridade do primeiro pacote: plataformas (fixa/frágil), porta, jato, meteoro, selos e recarga. Depois pilares/arcos, raízes e decoração. Entregar cada PNG separado e manifest com dimensão original, caixa opaca, pivô e ordem dos quadros. Evitar margens transparentes grandes e asas ou personagens novos. O plano é usar 10–12 salas no total incluindo descanso e preparação, mas apenas duas foram construídas nesta entrega.

## Integração V1

- Sala 1: 3360 × 810, 2,33 viewports. Quatro jatos e três pontos de meteoros; dois saltos longos exigem dash.
- Sala 2: 3820 × 810, 2,65 viewports. Plataformas instáveis, seis jatos e cinco pontos de meteoros; selo válido por 4,8 s com recarga no patamar anterior.
- Câmera usa coordenadas de mundo e mantém o Nox mais à esquerda; velocidades e altura de salto originais.
- Perda por lava retorna ao último patamar fixo alcançado; morte retorna ao checkpoint da entrada. Selo resolvido permanece enquanto houver escudos.
- As texturas estáticas são cacheadas por sala em módulos de até 1440×810; apenas perigos/partículas são redesenhados.
- Kits Cenário V1 e Mecanismos V1 integrados em assets/cenarios/abismo-carmesim. Os manifests e READMEs foram preservados separadamente; ZIPs arquivados em assets/pacotes. As plataformas usam largura física original e textura modular; perigo e puzzle mantêm os estados e hitboxes originais. A arte ainda aguarda homologação visual do Felipe.
