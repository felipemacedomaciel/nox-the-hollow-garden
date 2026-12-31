# Vesper — duelo final

Preview: http://127.0.0.1:8799/?abyss=13. Inicie a jornada e avance até a porta da Catedral. O duelo começa no último terço da sala.

O sequestrador da abertura permanece ligeiramente maior que Nox, com 126 px de tela e âncora em 0,90625. A caixa de dano de contato é de 54 × 101; as pontas das asas são visuais. O enquadramento do combate abrange a arena inteira.

## Doze técnicas e três fases (V4 Souls)

| Técnica | Leitura e resposta | Recuperação |
|---|---|---|
| Corte de ponta a ponta | Linha travada; esquiva ou salto. | Guarda fechada |
| Mergulho | Subida e ponto de aterrissagem travado. | Normal |
| Leque de sangue | Três trajetórias fixas. | Escudo violeta |
| Finta e corte curto | Recuo seguido de investida local. | Guarda fechada |
| Ondas do chão | Duas ondas rasantes. | Normal |
| Corte duplo | Dois cortes com antecipação independente. | Guarda fechada |
| Parede de energia | Varredura baixa/média; dash defensivo. | Normal na fase I, escudo nas II-III |
| Corte cruzado | Cruzamento aéreo seguido de mergulho marcado. | Guarda fechada |
| Chuva de ossos | Duas chuvas com colunas fixas. | Escudo violeta |
| Tríplice investida | Três travessias, segunda com atraso, cada uma sinalizada. | Normal somente após a terceira |
| Barragem | Dois leques de cinco projéteis, cada um com mira travada. | Guarda fechada |
| Caçada | Mergulho direcionado seguido de corte de ponta a ponta. | Normal somente após o segundo golpe |

21 HP: fase I (21-15), fase II (14-8), fase III (7-1). Investidas de 2000/2440/2850 px/s. Janelas douradas de 0,86/0,76/0,68 s, guarda de apenas 0,17/0,12/0,09 s sem abertura. Escudo violeta dura 1,70/1,55/1,45 s e concede abertura de 1,02/0,94/0,86 s se quebrado. Os três padrões adicionais não alteram recursos ou comandos do Nox. A dificuldade deriva de cadeias, ritmo, antecipação e posicionamento, não de vida inflada. A terceira fase mantém os elementos ósseos.

Toda abertura normal dourada aceita pisão, dash ou bolha, sem indicação de tecla nem ataque obrigatório. A única exceção é a proteção violeta, idêntica à dos mobs. Um disparo quebra o escudo sem tirar HP; abre uma janela nova, e qualquer ataque pode ferir Vesper. Se a reserva estiver em 25 ou menos ao surgir um escudo, completa até 26 (25 para a bolha e 1 residual para evitar sacrifício de escudo), uma vez por escudo. A guarda fica fechada durante os golpes e entre ataques duplos.

A entrada dura 5,2 s, sem dano; há uma única revelação e um rugido no instante 3,35 s, além de eventos sonoros específicos para cada ativação de ataque e impacto dos ossos. A música e a apresentação ficam sob controle da cena. As trajetórias são travadas no aviso; o dash defensivo continua protegido, sem ferir o chefe durante o ataque. Reiniciar após morte retorna à Fogueira do Limiar. Reencontro intacto.

A rota de comandos reais com conhecimento dos padrões venceu as três fases: 21 acertos, 15 escudos rompidos, 103 saltos, 74 dashes (9 defensivos na parede), 21 disparos e 7 impactos sofridos; aproximadamente 205 segundos de simulação. A estratégia simples de repetir dash e sangue morreu na fase I, com 20 HP do chefe; perseguir e atacar nas aberturas sem antecipar os golpes também perdeu na fase I. Esses testes verificam viabilidade e punição de ataques automáticos, não substituem o teste humano.

## Arte do protótipo

O protótipo reutiliza sete poses originais da abertura em 29 posições de animação (atuação, preparação, ataque, mergulho, recuperação e derrota). O manifesto de combate documenta a ordem; sete texturas normais distintas e quatro texturas esqueléticas são carregadas, sem duplicar PNGs. Novas poses desenhadas de corte, recuperação e derrota ficam para o próximo refinamento visual, mantendo a identidade aprovada.

Entrada: 5,2 segundos sem ataques, enquadramento da arena, silhueta e abertura de asas, título VESPER e vinheta cinematográfica.

## Reencontro

Após Vesper cair, a simulação cancela ataques e projéteis; Nox avança até a porta, abre a passagem e a companheira emerge. Os dois se aproximam, se reencontram e a luz suaviza antes da transição. O menu final só abre depois do fade. A cena é automática, sem diálogos, usa a música original tranquila já existente, respeita pausa/blur e mantém os sprites originais. O reinício de uma campanha concluída retorna ao início.

Testes novos confirmam a sequência real de estados, que as entradas de ataque ficam bloqueadas e que a vitória só acontece depois do reencontro, incluindo capturas do fluxo em navegador.

A pose conjunta de abraço usa assets/personagens/abertura/companion/reunion-hug.png (768 x 640 RGBA), pivot dos pés (384, 610), escala 0,19. A textura é carregada uma única vez; as poses anteriores usam os sprites originais da abertura. Nos testes reais, a imagem conjunta substitui as duas imagens individuais, sem duplicar personagens na tela.

Enquadramento do reencontro: aproximação suave de 1,0 a 1,76× apenas ao chegar à porta, mantendo o quadro visível dentro da Catedral. Efeitos reduzidos usam uma composição próxima fixa, sem zoom animado. Pausa congela o enquadramento; reiniciar ou retornar à campanha restaura escala 1 e posição normal. Os testes de navegador confirmam ambas as opções após vencer Vesper por comandos reais.

## Forma esquelética

A fase III carrega quatro sprites originais específicos (idle, dash, wings, slash), com o mesmo estilo, escala, direção e encaixe do sequestrador. A folha original está em artifacts/vesper-skeletal-original.png; os PNGs e o mapeamento estão em assets/bosses/sequestrador/skeletal/manifest.json. As duas primeiras fases preservam os sete sprites originais. A parede e as colunas de ossos são sinalizadas de acordo com a geometria de colisão.
