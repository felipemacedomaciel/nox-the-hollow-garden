# Ferramentas

Execute na raiz do projeto.

- `launch.cjs` / `serve.cjs`: launcher e servidor local; `--lan` somente para teste em rede privada.
- `check.cjs`: verifica a entrada HTML e os assets usados no jogo.
- `build-beta.cjs`: gera a distribuição em `_site/` sem pacotes originais, replay ou modo de desenvolvimento.
- `smoke-beta.cjs`: smoke test da distribuição em subpasta, sem publicar.
- `audit-rooms.cjs`: varredura visual/estrutural das 61 salas.
- `audit-runtime.cjs`, `audit-fps.cjs`, `perf.cjs`: medições de desempenho (não executar junto de testes de navegador).
- `record-campaign.cjs`: gera replay a partir de comandos reais de teste; refazer somente quando a lógica de gameplay mudar.
- `build-*.py`, `style-nox.py`: produção de assets; não necessários para jogar.
- Scripts de apresentação e ensaios de chefes são históricos/diagnósticos.

Relatórios e capturas ficam em `artifacts/`, ignorados no Git. Nenhuma dessas ferramentas é necessária na hospedagem estática.
