# Abismo Carmesim — Mecanismos e efeitos V1
19 PNGs RGBA individuais: estados e quadros-chave ilustrados. Animação, iluminação, partículas, parallax, escala/timing e física continuam controlados pelo jogo. Não substitua a lógica com sprites.

## Sequências
- lava-jet: warning → rise → eruption → dissipate (256×640, mesma base e escala por sequência). Warning borbulha; não é um jato ativo. Iniciar/encerrar dano pelo estado físico já definido e não pelo frame visual. Use tween de altura/alpha conforme ciclo; pequenos respingos nunca causam dano por área transparente.
- meteor: body (girar e mover), trail ligado acima do corpo (separado, não causa dano), impact (origin inferior, efeito transitório). Colisão apenas com o corpo ativo, e trajetória previsível pelo telegráfo já existente.
- blood-seal: inactive → active → solved. Não confundir a cor com amarelo de vulnerabilidade. Manter duração e recarga atuais. Use o mesmo ponto de entrada/colisão em todos os estados.
- blood-reservoir: inactive/recharging. Interação existente; não desenhar glow no PNG, brilho através do código.
- lava-surface: 3 tiras animáveis, 768×64. Alternar estados para onda; repetir horizontalmente com vizinho espelhado e sobreposição visual de 1–2 px quando necessária. Completar o corpo da lava abaixo da tira por código, mantendo o nível e a área de dano existentes.
- lava-bubbles: bubble-01, bubble-02, splash-03, splash-04. Alinhar pelo ponto inferior e animar/instanciar somente as visíveis na câmera. São efeitos decorativos; não causam dano.
- O manifest registra as dimensões, limites alfa e origem visual. Os tamanhos são sugeridos em escala 2×; o ABISMO-ASSETS.md local e o código existente prevalecem. Não use o canvas inteiro como hitbox.
- Separar hitbox, aviso e render; testar jato desligado/ativo/dissipando, meteoros sinalizados, plataformas frágeis e selo acessível mesmo com sangue zero. Manter a câmera horizontal e checkpoints, validar FPS e a rota normal das duas salas.
- ZIP original deve ficar em assets/pacotes. Não publicar sem aprovação; nenhuma alteração no código feita neste pacote.
