# Abismo Carmesim — Cenário V1
30 PNGs RGBA individuais, produzidos com a imagem conceitual aprovada como referência. Estilo 2D ilustrado (não pixel art): carvão, vinho, pedra obsidiana, bronze discreto e detalhes carmesim. Arquitetura e decoração independentes da geometria.

## Integração
- Extrair o conteúdo em assets/cenarios/abismo-carmesim, ou na convenção já adotada no projeto. Guardar ZIP original em assets/pacotes, não solto na raiz.
- O manifest informa canvas, alpha_bbox, origin_px, surface_y_px quando aplicável e tamanho de visualização inicial em escala 2×. A especificação local ABISMO-ASSETS.md e os tamanhos existentes no código prevalecem; adaptar escala/alinhamento do sprite, não a física. Não use a área retangular da textura nem alpha_bbox como hitbox.
- Plataformas normais em 3 tamanhos, mais borda esquerda, módulo central repetível e borda direita. Posicionar a faixa superior na superfície da colisão atual. Repetir o módulo central para vãos longos; conferir costuras (pode sobrepor 1–2 px do render sem alterar collider). A parte ornamentada abaixo não é chão.
- Plataforma instável: intacta, rachada, desmoronando, todas 320×152 com arte alinhada pelo topo. Use mesma superfície física até a lógica de desmoronamento; os fragmentos que caem são visuais, não colisões. Preserve os tempos existentes.
- Arcos, pilares, raízes, plantas e pedras: decoração; posicionamento e espelhamento são por código, sem colisões novas. A porta fechada/aberta mantém o mecanismo e a área de interação já existente.
- Três silhuetas de ruínas (castelo, torres e ponte) são peças transparentes. Usar em camadas atrás da jogabilidade; distribuir com diferentes velocidades de parallax horizontal, opacidade/tint controláveis, escalas variadas, e repetir de forma irregular para evitar padrão óbvio. A ponte e as torres do fundo não são plataformas reais. O fundo precisa ser mais escuro e menos contrastado que as plataformas.
- Não rasterize o layout inteiro como fundo estático (as salas têm scroll). Não introduza mobs, boss ou outras mudanças de sala agora.
- Referências visuais em preview externo. Validação dos arquivos feita; integração real, FPS e colisões ainda dependem dos testes em jogo.
