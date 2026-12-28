# Nox: The Hollow Garden — Gruta Fúngica do Lago Submerso
## Kit modular V1 (aprovação da primeira sala)

Este pacote contém **21 peças PNG RGBA de runtime** e material de referência.
A direção visual toma como base o tom azul-petróleo contido da tela enviada e a gruta bioluminescente conceitual. Os fundos definitivos e a decoração complementar estão fora desta primeira entrega.

## Conteúdo

- **terrain/** — 11 módulos: chão central, duas margens, dois paredões, leito raso, dois desníveis, dois cantos internos e preenchimento sólido. Módulos de 256 × 256; paredões 256 × 512.
- **platforms/** — 4 peças 256 × 160: três prateleiras fúngicas e uma balsa de micélio. Os caules são separados.
- **supports/** — 4 peças: dois caules, raízes pendentes (256 × 320) e base de micélio (256 × 160).
- **passages/** — túnel aberto e bloqueado (320 × 320), alinhados ao mesmo piso.
- **manifest.json** — dimensões, caminhos e metadados geométricos úteis ao Codex.
- **technical-guide.png** — posições de encaixe, linhas de pouso e referências de repetição. **Não usar como textura do jogo.**
- **room-preview.png** — montagem estática demonstrativa com peças reais e água ilustrativa separada. O fundo simples é temporário.
- **sources/** — cartelas/arte geradas e referências originais entregues pelo usuário. Não importar como assets de runtime.

## Integração

Todas as coordenadas do manifesto são **locais a cada PNG**, com origem no canto superior esquerdo. Usar `setOrigin(0, 0)` quando posicionar as peças pela grade. Aplicar o mesmo fator de escala à arte, aos pontos de encaixe e aos colliders do terreno.

### Terreno

1. Alinhar módulos de piso em incrementos de 256 px. A superfície lógica está em y=32, com pequenas irregularidades visuais no contorno.
2. A margem esquerda (terra à esquerda, água à direita) encaixa com o centro em sua borda esquerda. Sua face vertical na direção da água fica aproximadamente em x=208. A margem direita é espelhada: face em x=48.
3. Paredões são extensões verticais da mesma margem. Repetir a cada 512 px; preencher fora da área visível com rock-fill, que repete nos dois eixos. O material do chão é contínuo, não são blocos fechados.
4. O leito raso usa a linha de apoio y=32. O canto interno faz a transição de parede para leito, com a saída do leito em y=160.
5. Os desníveis têm dois apoios horizontais, em y=32 e y=160. O trecho inclinado/vertical não deve virar uma superfície caminhável automaticamente.
6. Não derivar colisão da transparência. Usar retângulos sólidos e linhas simples (ou polígonos, se já houver suporte no projeto). O manifesto fornece apoios sugeridos e faces aproximadas; ajuste de malha fina deve ser testado na cena real.

As bordas de repetição foram padronizadas por textura periódica, sobreposição suave e perfil de contato comum. Nos encaixes horizontais de degraus/cantos em alturas diferentes, a continuidade geométrica está prevista, mas o padrão da rocha pode variar de fase. Pequenas pedras de disfarce ficam para a próxima etapa.

### Plataformas

Linha de pouso sugerida: x=22–234, y=33, no canvas de 256 × 160. Os detalhes das gills ficam abaixo da linha; usar colisão fina, de preferência one-way conforme o comportamento já adotado no jogo.

Os pontos de ligação dos caules no manifesto são aproximados. Sobrepor as pontas atrás da arte, ajustar a altura do caule à distância entre prateleira e base, sem criar collider nos suportes. A balsa usa a mesma linha de pouso, mas não necessita de suporte.

### Passagem

Usar y=300 como linha de chão para ambas as versões. O túnel aberto contém região escura opaca, não recorte transparente. A passagem bloqueada possui raízes cruzadas; a condição de passagem e a colisão são controladas pelo jogo, não pelo PNG. O contorno e a escala foram alinhados; pode haver diferenças de 1–2 px no antialiasing entre versões.

### Água

Criar o retângulo/mesh/shader de água separado, controlado pelo código. A face de rocha que contém a água é opaca e não tem furos. Ajustar z-index, transparência, ondas, reflexos e limites de nado/colisão no jogo. O nível de água na montagem é somente demonstrativo.

## Verificação

- 21/21 arquivos de runtime abertos e verificados como PNG RGBA, nas dimensões indicadas.
- Repetição horizontal: bordas do centro, leito e encaixes com margens conferidas pixel a pixel.
- Repetição vertical: conexões de paredão e junções com margens/cantos conferidas pixel a pixel.
- Preenchimento de rocha sem buracos nas regiões sólidas de contenção.
- Composição visual testada em imagem estática usando as peças separadas. Não foi executado dentro do Phaser; ainda falta aprovação em jogo para confirmar proporções, colisões e escala no viewport real.
- A textura repetida fica perceptível em paredões muito extensos; para as próximas salas variar enquadramentos e usar decoração independente quando o kit for aprovado.

Nenhuma alteração no jogo ou no repositório GitHub foi realizada.
