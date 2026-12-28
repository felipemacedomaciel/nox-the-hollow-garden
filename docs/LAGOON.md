# Capítulo Dois - Gruta Fúngica do Lago Submerso

**Estado: integrado à campanha. Dezessete salas jogáveis, incluindo o Axolote Ancestral.**

A gruta está sendo refeita com cenário procedural desenhado em camadas, como na primeira fase. A água continua independente e dinâmica, e a arte dos apoios acompanha sua geometria de colisão. A composição visual continua sujeita à avaliação no jogo.

## Testar

`http://localhost:8787/?lagoon=1` → **Explorar a gruta**.

O atalho começa com o poder de sangue obtido. A campanha também chega aqui pela passagem à direita da arena, depois de absorver o cálice.

- Movimento, salto, dash, descida e cuspe mantêm as teclas atuais.
- Esc congela água, correnteza e balsas junto com a física.
- R volta ao último abrigo alcançado (ou ao início, antes de encontrá-lo), com sangue e escudos restaurados.
- A sala 17 contém o Axolote Ancestral e encerra o percurso atual.

## Regras da água

- A água rasa reduz o avanço a 72% da velocidade normal e o impulso de salto a 90%.
- A correnteza soma deslocamento horizontal mesmo sem movimento intencional.
- Não há natação ou barra de oxigênio nesta versão.
- Na água profunda, quando os pés ficam a mais de 82 px abaixo da superfície, Nox perde um escudo e retorna ao último apoio seguro.
- Bancos de pedra são sólidos; S não permite atravessá-los. S continua funcionando nos apoios atravessáveis, inclusive nas balsas.
- As balsas transportam Nox nos dois eixos. Seu topo é compartilhado por colisão e renderização.
- O sangue se dispersa ao alcançar a água. Um bulbo do reservatório pode receber o tiro antes de o projétil atingir a superfície.
- O bulbo da terceira sala só é ativado por um disparo de sangue de Nox que o atinja. Saltos, contato e disparos que errem o alvo não enchem o reservatório. Se não houver sangue suficiente, R reinicia o trecho e restaura os recursos.
- O reservatório sobe de 710 para 600 px no eixo vertical, a 55 px/s. A balsa acompanha essa mudança e permite atingir a rota alta.

## Novos mecanismos

- No Jardim de nenúfares, pise nas duas bolhas na ordem indicada pelos pontos acima delas. O túnel abre depois das duas ativações; cada bolha também impulsiona Nox para cima.
- Na Câmara dos sifões, atinja os dois bulbos com sangue. O primeiro inverte a correnteza; os dois juntos abrem a saída. O peixe e o caracol continuam ativos durante a travessia.
- O Abrigo restaura vida e sangue e registra um checkpoint. A opção de reiniciar no atalho da gruta e na campanha retorna ao abrigo depois que ele é alcançado.

## Plano das 17 salas

| # | Nome | Papel | Estado |
|---|---|---|---|
| 1 | Margem das lanternas | Água rasa, saída da margem e percurso alternativo alto | Jogável |
| 2 | Canal da seiva fria | Correnteza e travessia por três apoios fixos | Jogável |
| 3 | Comporta das micorrizas | Bulbo remoto, sangue e elevação do reservatório | Jogável |
| 4 | Jardim de nenúfares | Bolhas em ordem, travessia e combate | Jogável |
| 5 | Câmara dos sifões | Dois bulbos de sangue, correnteza e combate | Jogável |
| 6 | Abrigo das brânquias | Refúgio, restauração e checkpoint | Jogável |
| 7 | Galeria das gotas | Aranha suspensa e peixe sobre a travessia | Jogável |
| 8 | Raízes de contracorrente | Corrente, bolha e salto do sapo | Jogável |
| 9 | Cisterna partida | Sentinela e travessia | Jogável |
| 10 | Espelho dos esporos | Parasita e sentinela | Jogável |
| 11 | Pulmão da gruta | Artilheiro | Jogável |
| 12 | Alento sob as pedras | Segundo refúgio | Jogável |
| 13 | Dutos afogados | Travessia, morcego e peixe | Jogável |
| 14 | Cascata das vozes | Bolhas, aranha e sapo | Jogável |
| 15 | Bacia rubra | Sifões, parasita e artilheiro | Jogável |
| 16 | Última margem | Checkpoint antes do encontro final | Jogável |
| 17 | Coração do lago | Arena do Axolote Ancestral | Jogável |

O plano é ajustável conforme o teste do trecho. O caracol encouraçado e o peixe fúngico aparecem nas salas de desafio. O morcego de esporos patrulha o canal da segunda sala: anuncia o ponto de mergulho, pousa sobre uma superfície e fica vulnerável na recuperação. O abrigo permanece livre de combate.

## Código e desempenho

- `src/game/lagoon.js`: plano, geometria, correnteza, flutuação, resgate e reservatório.
- `src/game/model.js`: integra esses sistemas ao movimento e ao sangue existentes.
- `src/render/lagoon.js`: gruta rasterizada uma vez, água e reflexos com pequenas texturas cacheadas.
- A arte combina o kit V1 (rocha, plataformas, raizes, balsas e passagem) com composicao procedural em camadas. O mini-kit Decor V1 fornece quatro fungos ornamentais sem colisao. As imagens de guia e previa nao entram no jogo.
- Não há cópia do framebuffer para reflexos nem Canvas de tela inteira enviado à GPU por quadro.
- Os detalhes estáticos do cenário são pintados ao preparar a textura; não há repintura integral do fundo a cada quadro.

## Direção visual

A prioridade é compor uma gruta em camadas, com rochas, raízes e luz fria, mantendo as superfícies jogáveis e a água legíveis. A arte é local e provisória até ser avaliada no jogo; `docs/LAGOON-ASSETS.md` registra a especificação anterior para o kit.

### Revisao visual local

A composição usa rochas ilustradas, ruínas de arcos ao fundo, lanternas fúngicas suspensas, raízes, musgo e plataformas com a linha de pouso alinhada ao colisor. Sprites de plataformas não aparecem no fundo, evitando falsos apoios visuais. A primeira sala não tem chão sob a água e a queda nela consome um escudo. A segunda sala tem somente duas margens e três apoios fixos, sem bancos ou balsas na água. A única balsa permanece na terceira sala, onde é necessária para o reservatório. O fundo e o terreno continuam rasterizados somente na mudança de sala.

## Aranha e sapo

A aranha de micélio avisa antes de descer pelo fio, repousa sobre a plataforma e fica vulnerável antes de subir. O sapo-fungo prepara um salto e, ao pousar, emite ondas curtas no chão que podem ser saltadas; ele fica vulnerável na recuperação. Os quadros são uma primeira versão e a fluidez deve ser avaliada jogando.


## Mobs reativos ao sangue

As salas 9 a 11 apresentam a Sentinela de Quitina, o Parasita de Cristal e o Artilheiro de Seiva.

- A sentinela tem 7 pontos de vida. O primeiro escudo exige sangue e permanece quebrado. Ela persegue Nox com dois saltos entre apoios e abre a cabeça na recuperação. Pisões e sangue retiram vida durante a abertura. A passagem exige derrotá-la.
- O parasita tem 4 pontos de vida. Protege aliados próximos e marca duas erupções no chão. A proteção cai na recuperação ou quando o cristal recebe sangue.
- O artilheiro tem 5 pontos de vida. Combina tiros diretos e dois projéteis em arco que deixam perigo no chão. O núcleo pode ser atingido durante a preparação.
- A abertura usa as poses de recuperação e de núcleo exposto. O brilho discreto no núcleo ajuda a localizar o alvo.
- As passagens abrem após derrotar todos os mobs e resolver os mecanismos da sala.

Os sprites estão em `assets/mobs/fase-2/{sentinel,parasite,artillery}`. O pacote original está em `assets/pacotes` e as fontes em `assets/mobs/fase-2/fontes/sangue-v1`. Os efeitos e projéteis são desenhados pelo jogo.
