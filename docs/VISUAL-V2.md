# Nox - polimento visual V2

Quatro fundos autorais ilustrados com base em capturas do jogo e no traço 2D aprovado. Arquivos ativos em assets/cenarios/polimento (1440 x 810, PNG). Os originais compactados estão em assets/pacotes/Nox-Visual-Backgrounds-V2.zip.

- Jardim: arquitetura desenhada, vegetação e piso de alvenaria, sem deslocar as superfícies físicas.
- Gruta: paredes orgânicas, fungos e ruínas distantes. Variação de enquadramento por sala, caverna do boss preservada.
- Campanário: pintura única com parallax vertical lento e antiga moldura lateral; não há duplicação dos vitrais.
- Abismo: reino em ruínas ao fundo, parallax horizontal e assets de plataforma, mecanismos e lava preservados.
- Nox: respiração e inclinação discretas no idle; colisão, direção e controles não mudam.

Use ?classic=1 (ou &classic=1) para comparar com fundos anteriores. Os fundos novos são carregados como texturas; não se pinta o cenário novamente a cada quadro.

## Repouso e abertura

Os sprites originais e desgastados permaneceram intactos. Em repouso, Nox pisca e respira discretamente; apos 12 segundos parado, um unico bocejo curto usa a arte original com uma boca desenhada por codigo em textura cacheada. A rotina e interrompida imediatamente por movimento, dano ou ataque. Aterrissagem usa a quarta pose de salto existente. A abertura conserva os personagens originais e utiliza o novo fundo do Jardim. As folhas experimentais de personalidade continuam no arquivo de backup, sem carregamento no jogo.
