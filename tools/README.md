# Ferramentas

Execute na raiz do projeto.

- `launch.cjs` / `serve.cjs`: launcher e servidor local; `--lan` somente para teste em rede privada.
- `check.cjs`: verifica a entrada HTML e os assets usados no jogo.
- `build-beta.cjs`: gera a distribuição em `_site/` sem pacotes originais, replay ou modo de desenvolvimento.
- `smoke-beta.cjs`: smoke test da distribuição em subpasta, sem publicar.
- `audit-rooms.cjs`: varredura visual/estrutural das 61 salas.
- `audit-runtime.cjs`, `audit-fps.cjs`, `perf.cjs`: medições de desempenho (não executar junto de testes de navegador).
- `record-campaign-model.cjs --write`: regrava a campanha por comandos do modelo; execute com Node após alterações de gameplay. `record-campaign.cjs` é o gravador de navegador anterior.
- `build-mobile-art.py`: gera texturas compactas durante a construção da beta (Python 3 e Pillow).
- Demais `build-*.py` e `style-nox.py`: ferramentas de produção de arte e áudio.
- Scripts de apresentação e ensaios de chefes são históricos/diagnósticos.

Relatórios e capturas ficam em `artifacts/`, ignorados no Git. Nenhuma dessas ferramentas é necessária na hospedagem estática.
