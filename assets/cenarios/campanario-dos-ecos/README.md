# Campanário dos Ecos – Kit V2
18 PNGs individuais em resolução 2×, com transparência real. Traço aprovado pelo Felipe: contornos de carvão, sombras em blocos, pedra malva e bronze envelhecido simples. Os nomes e dimensões da V1 foram preservados. Nenhuma mudança no código do jogo.

## Integração
- Guardar a V1 para reversão. Substituir os PNGs correspondentes em assets/cenarios/campanario-dos-ecos.
- Manter o fundo procedural, a geometria, os pivôs e as colisões. A animação e os efeitos continuam por código.
- Usar surface_y_px do manifest V2 como referência da superfície visual (os deslocamentos medidos são de 1–2 pixels em 2×; ajustar apenas o render se necessário).
- Na plataforma fixa, espelhar stone-edge para a direita. Conferir as emendas das duas variantes stone-middle em jogo.
- Correntes, suportes, receptor, núcleo e trilhos são separados. A engrenagem rotaciona pelo centro do canvas. Centro visual do socket medido aproximadamente em [50,46] no canvas 100×116.
- Preservar elementos procedurais que combinarem melhor, a critério de Felipe. Teste visual em jogo ainda pendente.
- Não inclui mobs, boss ou fundos.

