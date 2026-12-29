# Caranguejo do Sino Partido — versão local para homologação

- Rota normal: sala 15 (Vigília do Último Sino) → sala 16 (arena inferior) → sala 17 (perseguição) → sala 18 (arena superior).
- Panel 2702: fase 3, entradas 16–18; acesso direto preserva checkpoint 15.
- Arena inferior: duas pinças, dois pisões por membro. Martelada, varredura, onda. Após a quebra de ambas, aviso e transição para perseguição.
- Fuga: 17 saltos, pêndulos, pistões, apoios consumidos depois de o chefe passar; sprites exclusivos de perseguição, sem pinças. Falha consome escudo, reinicia apenas a fuga; derrota total recomeça na vigília.
- Arena superior: duas patas, dois pisões por membro; corrente, onda seguida de impacto, golpe duplo, varredura. Perda de membro altera apoio lateral. Núcleo protegido por aura padrão, rompida por sangue; recarga permanente em ambas as margens. Pisão no núcleo finaliza.
- Colisão: máscara de opacidade em células de 16 pixels de origem (aprox. 6,7 unidades lógicas durante combate), hitbox ofensiva só ativa no golpe, superfície vulnerável distal baseada no sprite de recuperação. Máscaras e arte usam as mesmas transformações; módulos quebrados não colidem. URL de diagnóstico: http://localhost:8796/?tower=16&crabDebug=1
- Os 88 PNGs de produção foram conferidos pelo manifest; quatro referências adicionais são preservadas e não carregadas como texturas. ZIP original: assets/pacotes/Nox-Caranguejo-Sino-Assets-V1-Rig.zip. Fonte da máscara: tools/build-crab-rig.py (Pillow).

## Testes

- npm test: suite de regressão, incluindo 17 testes específicos do Caranguejo (12 posições de pisão + aproximação pelos dois lados + contato transparente/antecipação + reinício/queda + recarga a zero e tiro errado).
- npm run check: PNGs do pacote por dimensão e canal alfa, sintaxe dos scripts e assets anteriormente existentes.
- node tools/crab-browser.cjs: simulação no Chromium local com eventos de teclado e avanço da mesma função de input; não altera progresso nem HP diretamente. Percorre caminho natural a partir da sala 15, nove pisões, duas arenas e fuga, núcleo, vitória e saída. Resultado final observado: 3 escudos normais restantes, 4 danos, 9 pisões, sem erros JS/HTTP.
- node tools/crab-fps.cjs: medição de 3 segundos por sala em Chromium headless, sem overlay de hitbox. A taxa observada depende do processo e da carga; não garante desempenho no navegador em primeiro plano.
- Não houve publicação, merge ou modificação do design dos inimigos das fases anteriores. Música de boss e efeitos existentes foram reutilizados; o kit não inclui som exclusivo.
- Resultado da última regressão: 191/191 automatizados, 88/88 PNGs de produção válidos.
- Medição local de FPS Phaser (3 s): sala 15 (referência) 67,4; arena inferior 69,5; perseguição 69,9; arena superior 67,1. Em uma repetição anterior, arena inferior 59,4, perseguição 65,3, arena superior 69,0. Estes valores são amostras do teste headless, não garantia contínua.
