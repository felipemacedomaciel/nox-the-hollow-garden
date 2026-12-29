# Guardião Desmontado — Nox: The Hollow Garden
Pacote V1, 29 PNGs transparentes individuais (512×512), em nove animações, de frente para a direita. Para a esquerda, espelhar horizontalmente. Origem comum: (256,460) em pixels, ou (0.5,0.8984375) em coordenadas normalizadas. O chão visual está em y=460. Manter a caixa de colisão configurada pelo jogo, independente do tamanho do canvas e da pilha de ossos.

| Animação | Quadros | FPS sugerido | Loop |
|---|---:|---:|---|
| idle | 3 | 4 | Sim |
| walk | 4 | 7 | Sim |
| charge-windup | 3 | 8 | Não |
| charge | 3 | 12 | Não |
| recover | 3 | 5 | Não |
| dismantle | 4 | 9 | Não |
| down | 1 | estático | Sim |
| reassemble | 4 | 7 | Não |
| death | 4 | 8 | Não |

## Integração proposta
- Patrulha lenta em plataforma fixa, virando nas bordas. Sinaliza uma investida curta, investe e se recupera.
- Durante a recuperação, usar o amarelinho de vulnerabilidade já existente no jogo (por código). Pisão, dash ou bolha de sangue na abertura podem desmontar o guardião, conforme regras do combate.
- Primeiro acerto válido: desmontar (dismantle), depois down por alguns segundos, sem dano de contato; reassemble e voltar a patrulhar. Primeiro quadro de reassemble reutiliza intencionalmente down, evitando salto visual entre estados.
- Segundo acerto válido: death e remover a entidade após a animação; liberar contagem de inimigos para as portas.
- Testar primeiro mob sozinho em patamar largo. Manter visualização e colisões coerentes durante cada estado. Não usar a largura da pilha como hitbox de um inimigo ativo.
- Os FPS são ponto de partida; o Codex pode ajustar timing e alinhamento em jogo. O pacote não altera código nem inclui efeitos ou outros mobs.

