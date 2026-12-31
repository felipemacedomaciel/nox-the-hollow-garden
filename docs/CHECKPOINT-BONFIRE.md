# Fogueira compartilhada

Todos os pontos de descanso usam o mesmo sprite original, assets/cenarios/checkpoint-bonfire.png (RGBA 485 x 512), em proporção natural, com a base no piso. A bandeira roxa e a chama âmbar evocam segurança; o brilho suave e as brasas são animados por código e desativados no modo de efeitos reduzidos. Sem alteração de colisões, progressão, áudio, HUD, dash ou sangue.

Teste visual em 14 checkpoints dos quatro capítulos e retorno a uma sala de combate, sem erros JS/HTTP: tests/browser/checkpoint-art.spec.cjs. Na cisterna da Gruta o checkpoint continua na mesma sala com inimigo, preservando a estrutura existente.
