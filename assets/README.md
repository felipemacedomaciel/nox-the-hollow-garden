# Assets do Nox

Esta pasta guarda tanto os arquivos usados pelo jogo quanto os pacotes originais recebidos.

- `mobs/fase-1/`: inimigos da primeira fase, cada um em sua pasta, com atlas e quadros.
- `mobs/fase-2/`: inimigos da gruta, incluindo `armored-snail/` (caracol) e `fungal-fish/` (peixe), `morcego-esporos/` (morcego), `mycelium-spider/` (aranha) e `fungal-toad/` (sapo). O manifesto, cartelas e README do pacote acompanham os quadros.
- `bosses/jardineiro-oco/animacoes/`: quadros do boss; `arte-antiga/` guarda os SVGs anteriores.
- `personagens/nox/atual/`: sprites usados pelo jogo; `original/`: cópia dos sprites anteriores. `personagens/abertura/`: companheira, sequestrador e acessórios.
- `cenarios/gruta-fungica/kit/` e `decoracao/`: peças do cenário e fungos decorativos.
- `habilidades/sangue-corrompido/`: cuspe do Nox, projéteis, impactos e cálice.
- `pacotes/`: ZIPs originais recebidos, preservados para consulta.
- `ui/`: elementos de interface.

## Ao chegar um novo pacote

Você pode colocar o ZIP em `pacotes/`. Para integrar novos assets, confira o conteúdo antes de extrair, mantenha o ZIP original e coloque os arquivos na pasta da categoria e do personagem. Alterar o caminho de um asset usado no jogo também exige atualizar as referências no código e rodar `npm run check` e `npm test`. Os READMEs dentro dos pacotes são a documentação original recebida; caminhos de exemplo neles podem não refletir a organização atual.
