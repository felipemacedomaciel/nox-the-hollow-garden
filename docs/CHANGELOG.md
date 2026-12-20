# Atualizações

## 0.2.1 — Ferido, não vencido

- Mini trilha original em ré menor, 72 BPM e oito compassos (~27 s), com melodia, acordes, graves e camada de tensão/percussão no boss.
- Buffers nativos em loop, caudas sobrepostas na emenda e transição suave entre exploração e boss. Sem downloads, timers de agendamento ou novas dependências.
- Som habilitado após interação, com opção de desligar antes da fase, botão de mute e tecla M. Pausa/perda de foco silencia a saída.
- Tutorial modal de movimento, salto/ataque, dash, pausa e checkpoint antes da primeira fase. H ou ? permite rever os controles sem deixar a simulação avançar; novas tentativas não repetem a introdução.
- Nox com olhar fechado, lente trincada, cores gastas, cicatrizes discretas, cachecol remendado e repouso menos acelerado. Mantidas as poses e a geometria dos sprites.
- Originais copiados integralmente para `assets/nox-default/`, com checksums de preservação. Retoque reproduzível pelo utilitário opcional `tools/style-nox.py`.
- Testes da partitura, continuidade/amplitude dos loops, cópia original, tutorial, áudio real, pausa/mute e fallback sem Web Audio.

## 0.2.0 — O caminho até a estufa

- Cinco salas antes do Jardineiro: encontro terrestre, galeria aérea, mecanismo de passagem, encontro combinado e refúgio.
- Broto Corrompido com investida anunciada, carapaça protetora, recuperação vulnerável e 2 vidas.
- Mariposa de Esporos com mira anunciada/fixa, voo oscilante e gosma com impacto sem dano persistente.
- Comporta aberta ao saltar sobre um bulbo elevado; plataformas alcançáveis sem dash obrigatório.
- Última luz: checkpoint automático que recupera vida/dash. Nova tentativa reaparece perto da arena, sem repetir os mobs.
- Arte recebida reorganizada em `assets/enemies/`; conceitos e cartelas-fonte em `docs/art/enemies/`.
- HUD do boss aparece somente na arena. Salas têm títulos, instruções, indicação de cabeça protegida/aberta, saídas e ambientação própria.
- Testes da missão, da integração de navegador e da campanha completa usando somente comandos do jogador.
- Testes de navegador usam servidor dedicado na porta 8788 para não reutilizar acidentalmente outra cópia do projeto.

## 0.1.1 — Um guardião que reage

- Cada acerto agora força o boss a fechar a flor, recuar e preparar um contra-ataque.
- A flor só recebe dano durante repouso e recuperação. A defesa é indicada no cenário e nas dicas.
- Pular na flor protegida rebate Nox lateralmente, em vez de permitir danos automáticos.
- Investidas mais rápidas e intervalos de preparação/recuperação ajustados.
- Morte com tremor, colapso, dispersão em partículas e desaparecimento antes da tela de vitória.
- A animação respeita pausa, efeitos reduzidos e reinício. O jogador não sofre dano durante ela.
- Testes de regressão contra o combo infinito e luta completa com a nova dificuldade.
