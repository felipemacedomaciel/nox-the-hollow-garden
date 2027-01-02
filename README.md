<p align="center">
  <img src="assets/ui/app-icon-192.png" width="112" alt="Nox">
</p>

# Nox: The Hollow Garden

Nox é um pequeno morcego que atravessa um jardim corrompido em busca da sua companheira. O jogo mistura plataformas 2D, combate baseado em esquivas e aberturas, desafios de precisão e exploração.

**Beta 0.4.0** · [Jogar agora](https://felipemacedomaciel.github.io/nox-the-hollow-garden/) · [Versão mobile](https://felipemacedomaciel.github.io/nox-the-hollow-garden/?mobile=1)

## O jogo

São quatro capítulos e 61 salas, com inimigos, mecanismos e chefes próprios. Novas habilidades são desbloqueadas ao longo da campanha e mudam a maneira de enfrentar os próximos desafios.

- **Estufa:** o início da jornada.
- **Gruta Fúngica:** cavernas inundadas e criaturas do lago.
- **Campanário dos Ecos:** plataformas suspensas, sinos e escaladas.
- **Abismo Carmesim:** ruínas, lava e o último confronto.

A beta já inclui a campanha e o final. Ainda estamos ajustando dificuldade, controles e desempenho com o feedback de quem joga.

## Como jogar

Não é necessário instalar nada. Abra o link acima no computador ou celular.

| Ação | Teclado | Controle Xbox / PlayStation |
| --- | --- | --- |
| Mover | A/D ou ←/→ | Analógico esquerdo / direcional |
| Pular | Espaço | A / × |
| Dash | Shift | B / ○ ou RB / R1 |
| Descer de plataformas | S ou ↓ | ↓ |
| Bolha de sangue¹ | X | X / □ |
| Contra-Maré¹ | C | LB / L1 |
| Pausar | Esc ou P | Start / Options |
| Voltar ao checkpoint | R | Menu de pausa |
| Som | M | Opções |
| Tela cheia | F | Opções |

¹ Desbloqueada durante a campanha. O segundo salto usa o mesmo botão de pulo; a Contra-Maré rebate projéteis, não investidas.

### Celular

Jogue na horizontal. Os botões de toque aparecem no modo celular e podem ter tamanho visual e opacidade ajustados em **Pausa → Opções → Botões na tela**.

No iPhone, abra pelo Safari e use **Compartilhar → Adicionar à Tela de Início** para jogar sem as barras do navegador. Ative “Abrir como App Web” se a opção aparecer. No Android, use o atalho de instalação do navegador quando disponível. É necessário estar conectado à internet.

### Progresso

O jogo salva automaticamente nos pontos seguros. Use **Continuar** para retomar a campanha. O save fica no navegador, não em uma conta; outro aparelho, navegador ou modo aplicativo pode ter um save separado. Depois de zerar, é possível revisitar as salas sem alterar a campanha salva.

## Executar localmente

É necessário ter Node.js 20 ou superior.

```sh
git clone https://github.com/felipemacedomaciel/nox-the-hollow-garden.git
cd nox-the-hollow-garden
npm start
```

Abra `http://localhost:8787/`. No Windows, também é possível usar `INICIAR-JOGO.cmd`, que abre o navegador automaticamente (normalmente na porta 8799). Não abra `index.html` diretamente.

Para testar no celular pela mesma rede Wi-Fi, use `npm run mobile` e abra o endereço indicado no terminal. Para reproduzir a distribuição mobile otimizada, siga o [guia da beta](docs/BETA.md).

## Desenvolvimento

JavaScript, Phaser 3, HTML, CSS e Web Audio. A campanha é executada no navegador, sem servidor de jogo ou conta de usuário.

```sh
npm ci
npm run check
npm test
npx playwright install chromium webkit
npm run test:browser
```

| Pasta | Conteúdo |
| --- | --- |
| `src/game/` | Física, combate, salas, entrada e save |
| `src/render/` | Personagens, cenários e efeitos |
| `src/audio/` | Reprodução, trilhas e efeitos sonoros |
| `assets/` | Arte, animações e áudio |
| `styles/` | Interface e controles de toque |
| `tests/` e `tools/` | Testes, servidor e ferramentas de produção |
| `docs/` | Documentação e histórico |

A distribuição do GitHub Pages é gerada separadamente em `_site/` com `npm run build:beta` (Python 3 e Pillow). Os pacotes de trabalho e versões antigas não são necessários para jogar.

[Documentação](docs/README.md) · [Atualizações](docs/CHANGELOG.md) · [Playtest](docs/PLAYTEST-CEGO.md) · [Créditos e licenças](docs/CREDITS.md)

Projeto de Felipe Macedo.
