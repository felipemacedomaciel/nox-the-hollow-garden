# Nox: The Hollow Garden

**Beta 0.4.0 — disponível para testes**

Um jogo de plataforma 2D sombrio, ilustrado à mão. Atravesse um jardim consumido pela corrupção, enfrente seus guardiões e encontre quem Nox perdeu. Aprenda os ataques, encontre as aberturas e domine suas novas habilidades.

## Jogar

[**Jogar no navegador**](https://felipemacedomaciel.github.io/nox-the-hollow-garden/) · [**Jogar no celular**](https://felipemacedomaciel.github.io/nox-the-hollow-garden/?mobile=1)


No Windows, abra **`INICIAR-JOGO.cmd`**. Ele abre a versão local atual no navegador, normalmente na porta 8799, e reutiliza o servidor quando possível. Mantenha o servidor aberto enquanto joga.

- No PC: teclado ou controle USB/Bluetooth.
- No celular: selecione **Celular / toque** e jogue preferencialmente na horizontal.
- Recomenda-se tela cheia. O menu de opções oferece volume geral, trilha, efeitos, modo de entrada e efeitos reduzidos.
- Para iniciar pelo terminal: Node.js 20+ e `npm start` (porta 8787 por padrão). Não abra `index.html` diretamente como arquivo.

**Status da publicação:** Beta 0.4.0 disponível no GitHub Pages desde 30/12/2026 (horário de Brasília). O código publicado é o commit 2722153, com o HUD V7 e a revisita de salas pós-vitória.

## A jornada

| Capítulo | Espaços |
| :-- | --: |
| Estufa | 13 |
| Gruta Fúngica | 17 |
| Campanário dos Ecos | 18 |
| Abismo Carmesim | 13 |
| **Total** | **61** |

Quatro capítulos, quatro chefes principais, inimigos e mecanismos próprios de cada ambiente, cálices com novas habilidades, fogueiras e um encerramento completo.

## Controles

| Ação | Teclado | Controle (Xbox / PlayStation) |
| :-- | :-- | :-- |
| Mover | A/D ou ←/→ | Analógico esquerdo ou direcional |
| Pular / salto duplo¹ | Espaço | A / ✕ |
| Dash | Shift | B / ○ ou RB / R1 |
| Descer plataforma | S ou ↓ | Direcional ou analógico para baixo |
| Bolha de sangue¹ | X | X / □ |
| Contra-Maré¹ | C | LB / L1 |
| Pausar | Esc / P | Start / Options |
| Reiniciar do checkpoint | R | Pausa → Voltar ao checkpoint |
| Som | M | Pausa → Opções |
| Tela cheia | F | Pausa → Opções |

¹ As habilidades são desbloqueadas durante a campanha. O salto duplo usa o mesmo botão de pulo no ar. A Contra-Maré rebate projéteis elegíveis, não investidas. O dash para ao acertar um inimigo que sobrevive; no golpe fatal, continua. Controle e teclado podem coexistir; desconectar o controle em uso pausa o jogo. Ative o áudio com uma interação inicial, conforme as regras do navegador.

### Saves e interface

O jogo salva automaticamente em locais seguros: início de capítulo, fogueiras/refúgios, conquistas de cálices e conclusão. **Continuar** restaura o último ponto seguro, com os recursos e habilidades correspondentes; não restaura a posição em meio a um combate. Novo jogo pede confirmação antes de substituir a jornada.

Ao concluir a campanha, **Opções → Revisitar salas** libera os 61 espaços. Revisitas não sobrescrevem o progresso e o desbloqueio permanece mesmo depois de iniciar um novo jogo neste navegador.

O save fica somente no navegador, sem conta ou sincronização entre aparelhos. Limpar dados do site ou trocar de navegador/domínio pode apagar ou separar o progresso. As preferências de áudio também são locais.

O HUD mostra o retrato de Nox conforme sua evolução, escudos, quatro gotas de sangue (25% por gota) e as habilidades já desbloqueadas. Os menus concentram ajustes e controles.

### Celular no Wi-Fi local

`npm run mobile` inicia um servidor separado na rede privada (porta padrão 8800). Abra o endereço exibido no celular conectado ao mesmo Wi-Fi confiável. Ctrl+C encerra. Não encaminhe portas no roteador. Também é possível visualizar no PC com `?mobile=1`.

## Desenvolvimento

Instale as dependências opcionais de testes com `npm ci`; o jogo em si utiliza Phaser incluído localmente.

```sh
npm run check       # referências e integridade dos assets
npm test            # lógica, física, combate, áudio e save
npm run test:browser # Playwright (instale Chromium se necessário)
npm run audit:rooms # auditoria diagnóstica das 61 salas
npm run build:beta  # distribuição estática local em _site/
npm run test:beta   # teste da distribuição em subpasta, como no Pages
```

O launcher usa o servidor local, não o conteúdo de `releases/` nem uma publicação histórica. Os atalhos de desenvolvimento funcionam apenas no checkout local, em loopback; veja o [guia de desenvolvimento](docs/README.md).

## Estrutura

| Pasta | Conteúdo |
| :-- | :-- |
| `assets/` | Arte, sprites, efeitos, áudio, manifestos de assets |
| `src/game/` | Regras, fases, colisões, entrada e salvamento |
| `src/render/` | Cenários, efeitos, personagens e tipografia |
| `src/audio/` | Trilha, efeitos sonoros e mixagem |
| `styles/` | Interface, menus e layout mobile |
| `tools/` | Servidor, validação, auditoria e geração da beta |
| `tests/` | Testes de lógica e de navegador |
| `docs/` | [Índice da documentação](docs/README.md) |
| `vendor/` | Phaser e respectiva licença |
| `assets/pacotes/`, `releases/` | Arquivos de produção e versões históricas preservadas |
| `artifacts/`, `test-results/`, `_site/` | Saídas locais geradas, fora do Git |

A publicação usa somente a distribuição gerada em `_site/`: sem ZIPs de produção, replay de desenvolvimento, testes ou relatórios internos. Consulte [preparação da beta](docs/BETA.md) e [créditos e procedência](docs/CREDITS.md).

---
Projeto de Felipe Macedo · Nox: The Hollow Garden
