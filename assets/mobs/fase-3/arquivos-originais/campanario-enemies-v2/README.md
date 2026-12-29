# Nox — Campanário: inimigos V2 (teste parcial)

Esta é uma primeira entrega para revisar os quatro personagens aprovados. NÃO contém a totalidade das animações e quantidades planejadas no pedido original. Não foram criados quadros idênticos artificialmente para completar quantidades.

- 18 poses do Sino Fantasma e 18 do Mímico: PNG RGBA 512×512.
- 18 poses do Cavaleiro e 18 do Carrasco: PNG RGBA 1024×1024.
- Elo de corrente, gancho e suporte independentes em minibosses/carrasco-das-correntes/parts/.
- Três efeitos estáticos: onda espectral, poeira e pedras em effects/. Todos os itens acima em 256×256.
- Cartelas em sources/ e prévias visuais em previews/. Manifesto lista os quadros disponíveis, agrupados por sequência. A duração inicial de 5 FPS e o pivô 0,5/0,5 são sugestões genéricas, não valores calibrados.

## Limitações importantes

- As contagens solicitadas originalmente não foram alcançadas. Várias sequências estão representadas por apenas um ou dois quadros e não apresentam antecipação e recuperação completas. Não há entrada de arena completa, sequência de subida/descida suficiente ou efeitos animados. Falta onda de choque terrestre dedicada para o Cavaleiro e efeito de impacto dedicado do Carrasco.
- Os nomes das poses foram atribuídos pela ordem pedida à geração; o conteúdo pode não corresponder exatamente ao nome, especialmente movimentos, reação a dano e morte. Conferir sempre as prévias e cartelas antes de usar.
- A posição, escala, perspectiva e anatomia mudam entre lotes. Os quadros usam recorte e canvas padronizados, mas os pivôs e pés NÃO foram alinhados manualmente. A movimentação pode saltar. A cena não foi testada.
- O disfarce foi inspirado na porta vista no cenário, mas NÃO foi comparado ao asset exato da porta existente. Não substitua a saída real sem conferência.
- O elo, o gancho e o suporte são artes independentes, porém encaixe, pivôs e repetição contínua não foram testados. A mão do Carrasco foi desenhada vazia; o gancho deve ser conectado por código.
- Sem amarelinho, aura, barra de vida ou mecânicas implementados. O jogo deve controlar colisões, timings, posicionamento, dano e animações. As prévias são imagens de cartelas, não testes animados.
