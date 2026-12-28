# Axolote ancestral

A arena final contém um protótipo de combate em duas fases. O chefe alterna
imersão, emergência, ataque e recuperação. Na segunda fase, parte dos ciclos
recebe proteção de bolhas, que pode ser rompida com sangue. A reserva de sangue
é reabastecida parcialmente entre ciclos da segunda fase.

Os quadros e efeitos do pacote estão em assets/bosses/axolote. O ZIP original
está em assets/pacotes. O pacote identifica diferenças de alinhamento entre
quadros e cortes potenciais que precisam de revisão visual.

Validação automatizada cobre mudança de fase, ruptura do escudo e derrota.
O carregamento da arena e o movimento foram exercitados no navegador. Medição
de cinco segundos em Chrome headless na mesma máquina registrou 60 FPS antes
e 60 FPS depois, na sala final. Essa medição não substitui um teste real
durante toda a luta e pode variar em outros computadores.

Ainda falta jogar a luta completa usando teclado e validar a justiça dos
ataques, as hitboxes, a animação e o balanceamento. A implementação é um
protótipo sujeito a ajustes após essa validação.

A arena recebeu três apoios mais largos, em alturas diferentes. A posição do
chefe e das ondas acompanha o apoio escolhido. O desenho de cada quadro usa
limites visíveis para manter largura e linha dos pés consistentes. Como as
poses foram geradas separadamente, suas proporções internas ainda variam.

Os apoios ficam próximos da água e o chefe foi reduzido para facilitar o
alcance da brecha. O pisão e o sangue causam um ponto de dano durante a
recuperação. Um disparo na proteção a rompe sem retirar vida.

A água alterna entre os níveis 720 e 690, sempre abaixo das plataformas.
O axolote se orienta para Nox antes de emergir e mantém a direção durante o
ataque. O cenário da arena foi redesenhado, e a entrada ganhou graves e rugido.

O intervalo submerso foi reduzido e as bolhas estão um pouco mais rápidas.
Os avisos de emergência e preparação e as janelas de recuperação continuam
presentes. A segunda fase tem pausas menores e projéteis mais velozes.
