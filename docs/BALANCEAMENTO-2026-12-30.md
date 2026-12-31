# Nox — balanceamento de 30/12/2026

## Economia

- Bolha mantém o dano, velocidade, visual e custo de 25%; recuperação por acerto físico reduzida de 10 para 8 pontos de sangue (-20%). Contra-Maré continua recompensando 15 pontos, mantendo utilidade.
- Escudo regenerável passa de 10 para 14 s. A conversão de escudo para sangue mantém regra de quatro disparos a partir de 100%, agora com aviso explícito. Precisão do modelo mantida em milionésimos e HUD inteiro.
- Vesper mantém seus movimentos e as três fases. Reserva automática tem intervalo de 18 s, salvo último escudo: quando imprescindível, sempre oferece 26% para romper proteção sem sacrificar o último HP. Fonte não gera softlock.
- Abismo: recargas opcionais limitadas a 35% e pontos essenciais a 26%; continuam acessíveis e repetíveis conforme a necessidade do puzzle ou escudo. Fogueiras não mudaram.

## Variedade

- Os três caramujos da Gruta foram posicionados em margens mais largas, pelo menos 90 px do batente. Cada trilho oferece 187–197 px úteis. O caramujo recua para preparar investida completa, com trajetória anunciada. Ataques simples, ida/volta e alternados. Vida inalterada; 17 salas mantidas.
- Campanário: Tecelão tardio avança na diagonal antes de voltar; Sino Fantasma alterna ondas e ataque direcionado; um Guardião repetido foi trocado por Morcego do Sino; Guardião tardio mais rápido. Três guardas ciano, puzzles e Caranguejo preservados.
- Abismo: duas colunas de lava baixas permitem atravessar por cima enquanto ativas somente com o segundo salto bem cronometrado (esperar permanece alternativa); dois morcegos de cinzas expõem a abertura no ar; encontro inicial da Travessia reorganizado em vez de repetir Ruínas. Sem aumento do total de mobs (29), sem mudanças de Vesper além de reserva.

## Evidência

- 353 testes de lógica aprovados e verificação estática dos assets. Passagem da Estufa pelo Axolote e Campanário, Abismo e duelo de Vesper validados com comandos de teclado reais no Chromium.
- A simulação atual percorreu 61 salas em 132.940 passos a 120 Hz, terminou com três escudos e chegou a um escudo no percurso, sem morte. Foram 151 bolhas, 20 sacrifícios de escudo, 20 parries bem-sucedidos (5 Campanário, 9 Abismo, 6 Vesper), 7 guardas de Contra-Maré e 5 guardas de sangue rompidas. Abismo: 19 pulos duplos (antes 9); duelos aéreos e duas travessias de lava ativa verificados. Vesper: 1 reserva automática (antes 15). O replay termina no reencontro e corresponde ao hash dos arquivos do jogo.
- Os testes medem viabilidade e mudanças na utilização das habilidades; não provam a dificuldade para jogadores novos. Nenhum commit/push/publicação.
