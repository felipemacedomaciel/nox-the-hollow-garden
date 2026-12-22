# Percurso até a estufa

São **10 salas antes do boss**, mais a arena (11 salas no total). Coordenadas e plataformas são definidas em `src/game/model.js`; colisão, pedra, musgo e vegetação usam a mesma geometria. As plataformas da arena isolada permanecem iguais.

| Sala | Papel no percurso |
|---|---|
| Canteiro esquecido | Entrada simples, duas plataformas baixas e o Broto. |
| Galeria dos esporos | Quatro patamares, incluindo uma rota alta, para interceptar a mariposa. |
| Comporta das raízes | Sequência dos selos e patamar central, sem placa mostrando a solução. |
| Viveiro corrompido | Três apoios, com passagem central elevada; Broto e mariposa dividem o espaço. |
| Berçário afogado | Introdução ao circuito de ressonância, com Fungo e núcleo elevado. Sem limite de tempo. |
| Raízes em alerta | Alento intermediário preservado; três apoios em alturas distintas diante da Larva. |
| Contrapeso das raízes | Semente, placa, elevador e núcleo; pedra e vegetação acompanham os apoios reais. |
| Pátio do Carcereiro | Quatro apoios alternados, para mudar a aproximação e a cobertura contra a adaga. |
| Coração do viveiro | Ressonância de 22 segundos, Fungo e mariposa; combina combate com percurso lateral e subida ao núcleo. |
| Última luz | Checkpoint preservado, passagem livre e dois apoios espaçados para desacelerar antes da arena. |

## Ressonância

- Os dois relés laterais podem ser acionados em qualquer ordem.
- As ligações no cenário acendem conforme os relés recebem energia.
- O núcleo central continua protegido enquanto faltar energia ou houver inimigos vivos; vínculos violetas mostram quais criaturas mantêm a proteção.
- Com energia e sem criaturas, o núcleo pode ser rompido por cima.
- Na versão temporizada, o primeiro relé inicia o pulso; esgotar o prazo apaga os dois, sem travar a sala.
- Romper o núcleo mantém a passagem aberta. Pausa congela o prazo.

## Mariposa

Patrulha horizontal de até 370 px e oscilação vertical de até 84 px, limitadas pela velocidade e pelas bordas da sala. A posição e a mira ficam fixas durante o aviso/disparo. Na recuperação, volta a se deslocar sem saltar de posição. O alvo do projétil não acompanha o jogador após a mira.

## Validação

O teste de campanha completa continua usando apenas comandos de movimento/salto/dash, sem editar vida, posições ou estado dos mecanismos. Testes específicos cobrem geometria, patrulha/mira, ordem livre dos relés, proteção do núcleo, expiração, nova tentativa e pausa.
