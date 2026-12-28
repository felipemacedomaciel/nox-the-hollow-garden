# Cálice e sangue corrompido

Funcionalidade local, ainda não publicada.

## Testar sem refazer a campanha

Abra `http://localhost:8787/?chalice=1` e clique em **Testar o cálice**.

- Ande até o cálice para iniciar a absorção.
- Depois da cena, **X** cospe uma bola de sangue vermelho e roxo.
- Os três ramos de treino recebem tiros e saltos e reaparecem depois de destruídos.
- **R**, nesse atalho, reinicia a aquisição do cálice. **Esc** pausa também a absorção.
- Na campanha e em `?boss=1`, o cálice cai após a animação de morte do Jardineiro. O modo isolado dos testes antigos continua disponível sem recompensas.

## Regras

Constantes em `NoxModel.BLOOD`, no arquivo `src/game/model.js`:

| Regra | Valor inicial |
|---|---:|
| Reserva de sangue | 100 |
| Custo de um disparo | 25 |
| Sangue restaurado por salto que causa dano | 10 |
| Preparação até disparar | 0,2 s |
| Animação completa de cuspe | 0,4 s |
| Recarga | 0,55 s |
| Velocidade do projétil | 720 px/s |
| Tempo de voo | 0,85 s |
| Absorção do cálice | 2,4 s |

Ao consumir o restante da barra, o disparo retira um escudo e repõe o sangue. A interface e o som avisam antes do custo de vida. Com apenas um escudo, o disparo que consumiria esse escudo é bloqueado, inclusive se o jogador tiver recebido dano durante a preparação.

A tecla precisa ser pressionada novamente para outro disparo; segurar X não gera tiros repetidos. Dash ou recuo por dano cancelam a preparação sem consumo antes da descarga.

Saltos que causam dano nos inimigos, no boss ou nos ramos de treino restauram sangue. Tiros não restauram sangue. Inimigos protegidos continuam protegidos; o boss só recebe tiros no núcleo quando a flor está aberta.

Na nova tentativa, a habilidade obtida é preservada na sessão, e os projéteis/consumo transitório são descartados. Recarregar a página inicia uma sessão nova. No atalho do cálice, R deliberadamente reinicia a cena completa.

## Arte e implementação

- Originais preservados em `assets/habilidades/sangue-corrompido/`.
- `src/render/blood.js` carrega os 13 PNGs pelo manifesto, respeitando pivôs e direção do projétil.
- O cuspe é sincronizado ao terceiro quadro visual, mas custo, colisão e recarga dependem da física, não da animação.
- A descarga usa o ponto de boca estimado da arte e o espelha ao virar. Impacto não pode causar um segundo dano.
- Partículas da aquisição e do custo de escudo usam vermelho e roxo.
- Texturas carregadas uma vez; sprites de projéteis reutilizados. Sem Canvas de tela inteira repintado, efeitos externos ou novas dependências.

A arena após a vitória serve para testar a habilidade. Sua passagem à direita agora conecta ao protótipo da gruta: três salas jogáveis de um plano de 17, descritas em `docs/LAGOON.md`.
