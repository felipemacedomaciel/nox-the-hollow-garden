# Playtest cego — Nox: The Hollow Garden

Durante a beta, acompanhe pelo menos três partidas de pessoas que nunca jogaram. Não explique os ataques, as soluções ou os chefes. A orientação inicial do próprio jogo é suficiente. Não intervenha a menos que um erro impeça a partida.

## Preparação

- Para gerar um relatório opcional, abra [o modo playtest](https://felipemacedomaciel.github.io/nox-the-hollow-garden/?playtest=1). No desenvolvimento local, use `http://127.0.0.1:8799/?playtest=1` (com o launcher aberto).
- A campanha é a mesma; o modo de teste apenas conta acontecimentos reais da partida, sem desbloquear ou modificar poderes.
- Jogue com teclado, controle ou toque, sem pular salas. O modo playtest não grava o save normal.
- Na pausa, na derrota ou no final, clique em **Salvar relatório de teste** (também acessível por controle). Guarde o JSON antes de recarregar ou começar uma nova campanha.
- Nenhum dado é enviado automaticamente; a exportação é um arquivo local. A duração é tempo ativo de simulação (120 passos/s), não inclui o menu, pausas nem toda a duração de relógio real.

## Depois de jogar (perguntar só depois, sem induzir durante o jogo)

1. Quanto tempo levou? Terminou? Em que momento parou?
2. Qual sala ou chefe foi mais divertido? Qual foi mais frustrante? Por quê?
3. Entendeu como quebrar os escudos? Usou cada habilidade espontaneamente? Alguma parecia inútil?
4. Algum ataque pareceu injusto ou impossível de ler? Qual foi a sala/inimigo?
5. Notou algum elemento destoante da arte, um som alto demais, colisão errada ou passagem confusa?
6. Daria vontade de jogar novamente? Nota de 1 a 5 para visual, combate, controles, som e dificuldade.

## Como decidir o que mudar

- Uma falha que impede avançar ou perda de controle exige correção; não esperar votação.
- Se duas pessoas ficarem presas no mesmo encontro por não entenderem a janela, ajustar avisos/ritmo antes de reduzir vida ou dano.
- Salas onde a habilidade recém-adquirida nunca foi usada sugerem revisão do encontro; considerar se o uso faz sentido, sem forçar toda sala.
- Cruzar duração e mortes por sala com a percepção: morrer repetidamente nem sempre é problema se o jogador entende e quer tentar de novo.
- Diferenciar ativação (`parryAttempts`, `bloodShots`, `doubleJumps`) de resultado (`parries`, `parryGuards`, `bloodGuards`); `bloodHits` é o evento de impacto existente e pode incluir um disparo rebatido.
- As simulações prévias representam caminhos conhecidos; não são a média de um usuário novo. Não estimar média humana sem as partidas reais.
- Não alterar as quatro fases ou o Vesper por preferência isolada. Corrigir primeiro bloqueios, clareza e consistência.
