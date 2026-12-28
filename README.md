# Nox: The Hollow Garden

**Demo 0.4.0 · PC com teclado · estufa em corrupção · um boss**

**[▶ Jogar no navegador](https://felipemacedomaciel.github.io/nox-the-hollow-garden/)** · [Código-fonte](https://github.com/felipemacedomaciel/nox-the-hollow-garden)

Um pequeno Nox atravessa os canteiros de uma estufa subterrânea. O antigo guardião foi tomado pela corrupção — sua flor luminosa é a única abertura.

## Jogar agora

No Windows, dê dois cliques em **`INICIAR-JOGO.cmd`**. A janela inicia o servidor e abre **http://localhost:8787**. Mantenha a janela aberta enquanto joga; feche-a ou use `Ctrl+C` para encerrar.

É necessário **Node.js 20 ou superior apenas para iniciar o servidor de desenvolvimento**. Já está disponível no ambiente em que esta demo foi criada. Não é preciso instalar pacotes para jogar.

Alternativa pelo terminal, dentro desta pasta:

```sh
npm start
```

Se o PowerShell bloquear `npm.ps1`, use **`npm.cmd start`**. Outra opção, com Python instalado:

```sh
python -m http.server 8787 --bind 127.0.0.1
```

Depois abra http://localhost:8787. Não abra `index.html` com `file://`: o carregamento de assets da engine exige HTTP.

**Quem acessar a versão publicada só precisa de um navegador.** Não há instalação, conta, backend, CDN ou requisições externas durante o jogo.

## Tela inicial

Após o tutorial, uma abertura curta mostra o rapto da companheira de Nox e
a perseguição até a grade da estufa. Enter/Espaço avança as cenas; segurar
Esc por um segundo ou clicar em “Pular abertura” inicia a primeira sala.
A missão não simula durante a cena; perder foco congela a abertura.
A sequência não se repete ao morrer ou reiniciar na mesma sessão.
Personagens secundários usam arte procedural provisória, sem dublagem.

A tela inicial tem arte própria de uma antecâmara da estufa, com Nox sob a luz,
raízes e partículas discretas. Há apenas três opções: **Começar jornada**,
**Controles** e **Ouvir o jardim / Som**. As setas ↑/↓ escolhem as opções;
Enter ou Espaço confirma. H abre os controles e M alterna o som.

O menu tem um tema original mais lento e sem percussão, distinto da música
da fase. **O navegador exige uma interação para liberar áudio:** clique no
cenário ou em “Ouvir o jardim”. Isso liga a música sem começar a missão.
Não há tentativa de autoplay antes do gesto. Mute e perda de foco silenciam
o menu; a escolha de som é mantida ao entrar na fase.

“Controles” permite ler e voltar ao menu. “Começar jornada” oferece o tutorial
antes da primeira tentativa; Esc retorna ao menu sem iniciar a fase. Não há
simulação de inimigos nem avanço do tempo enquanto estiver na tela inicial.

## Controles

| Ação | Tecla |
| --- | --- |
| Andar | A/D ou ←/→ |
| Descer de uma plataforma | S ou ↓ |
| Pular | Espaço, W ou ↑ |
| Dash | Shift |
| Cuspir sangue após obter o cálice | X |
| Pausar / continuar | Esc ou P |
| Recomeçar do checkpoint (ou do início, antes de ativá-lo) | R |
| Ativar / desativar som | M |
| Tela cheia | F |
| Rever tutorial de controles | H ou botão ? |
| Confirmar no menu | Enter |

Segure o salto para ir mais alto; solte cedo para um salto curto. O dash funciona no chão ou no ar e oferece proteção durante o deslocamento. Aguarde a barra recarregar para usá-lo novamente.

Antes da primeira fase aparece um **tutorial de controles**, sem inimigos atacando e sem o tempo da partida correr. Confirme com o botão ou Enter. Durante o jogo, H ou ? reabre o tutorial e pausa a ação. Ele não se repete a cada morte.

O som fica **habilitado por padrão, mas só começa após clicar para entrar**, respeitando a política de áudio do navegador. É possível desativá-lo no tutorial, pelo botão “SOM ON” ou com M. A exploração tem uma mini trilha original de aproximadamente 27 segundos em loop; ao avançar, entra uma camada de tensão. Na chegada ao boss há um breve silêncio, uma revelação com rugido e **uma composição diferente**, com cordas graves, percussão e pulsação mais rápida. Trilha e efeitos são sintetizados localmente, sem arquivos ou serviços externos. Pausa/perda de foco silencia a saída; reiniciar não duplica a música.

O Jardineiro tem uma voz rouca própria na revelação, investidas, segunda fase e intervalos de combate. Os rugidos usam pulsos vocais, sopro e filtros de ressonância, não samples de outros jogos. Os efeitos estão mais presentes que na 0.3.0, incluindo passos, arrasto da semente, placas e impactos; um compressor na saída controla picos de sons simultâneos.

Há um botão **Reduzir efeitos** para desativar tremores e reduzir partículas; a preferência de movimento reduzido do sistema também é respeitada. Ao trocar de janela, o jogo pausa automaticamente.

## Campanha e atalhos de teste

A entrada normal inicia o capítulo um. Após derrotar o Jardineiro, absorva o cálice e siga pela direita para entrar na Gruta Fúngica do Lago Submerso. A gruta tem 17 salas e termina na arena do Axolote Ancestral.

- `http://localhost:8787/?chalice=1`: aquisição do cálice e teste do sangue.
- `http://localhost:8787/?lagoon=1`: entrada direta na primeira sala da gruta para testes.
- Regras e próximos passos em `docs/BLOOD.md` e `docs/LAGOON.md`.

## O combate

Antes do Jardineiro, o caminho passa por dez salas curtas. A arquitetura, raízes, cristais e rachaduras ficam progressivamente mais roxos conforme a corrupção aumenta:

1. **Canteiro esquecido:** Broto de 2 vidas. Provoque a investida e ataque a cabeça na recuperação; a carapaça fechada bloqueia o salto.
2. **Galeria dos esporos:** Mariposa de 1 vida. A mira fica fixa antes do disparo. Use as plataformas para alcançá-la.
3. **Comporta das raízes:** ative os três bulbos na ordem **I → III → II**. Os símbolos são pistas visíveis; não precisa adivinhar. Uma ativação errada reinicia o circuito, sem dano.
4. **Viveiro corrompido:** os dois inimigos juntos. As saídas de combate abrem após derrotar todos os inimigos.
5. **Berçário afogado:** Fungo Oco, 2 vidas. Mira um salto e espalha esporos rasteiros ao pousar. Ataque a cabeça durante patrulha ou recuperação.
6. **Raízes em alerta:** checkpoint intermediário de seiva, seguido da Larva Espinhosa, com 3 vidas e duas investidas. A cabeça só abre depois da segunda.
7. **Contrapeso das raízes:** empurre uma semente pesada para a placa, mantenha o peso lá, suba pelo elevador e quebre o núcleo elevado para liberar a passagem. Nox sozinho não aciona a placa. Não há ordem de bulbos nem cronômetro; é um desafio físico diferente da primeira comporta.
8. **Pátio do Carcereiro:** elite de 4 vidas. Protege a cabeça, anuncia a mira, arremessa uma adaga e abre a guarda na recuperação.
9. **Coração do viveiro:** Fungo e Mariposa juntos, na região mais tomada pela corrupção.
10. **Última luz:** checkpoint automático com vida e dash restaurados. Depois dele, morrer ou usar R retorna a poucos passos do boss, sem repetir os mobs.

Os checkpoints valem **somente durante a partida aberta**; recarregar a página recomeça o caminho. “Jogar novamente” após vencer também inicia uma campanha nova.

Os mobs com mais de uma vida **reagem a cada acerto**: protegem a cabeça, recuam e preparam outro ataque antes de oferecer uma nova abertura. Um salto seguido de nenhuma ação não encadeia vários danos automaticamente.

Ao entrar na estufa há uma revelação de 3,6 segundos: a saída se fecha, a trilha recua, a silhueta surge e o tema do Jardineiro toma o lugar da música de exploração. Não há dano ou ataques durante essa apresentação. Ela pausa normalmente e dura apenas 1,5 segundo nas novas tentativas pelo checkpoint final. Efeitos reduzidos removem o tremor e o crescimento da silhueta.

- **Nox:** 5 pontos de vida, recuo e invulnerabilidade temporária ao sofrer dano.
- **Boss — O Jardineiro Oco:** 8 pontos de vida. Acerte a **flor aberta no topo enquanto cai**; Nox rebate automaticamente. Encostar nas laterais causa dano.
- **Reação aos golpes:** depois de cada acerto, ele fecha a flor e recua rapidamente antes de contra-atacar. Não é mais possível vencer deixando Nox rebater parado.
- **Defesa:** durante a preparação e execução dos ataques, a flor fica protegida por um símbolo roxo. Pular nela nessa hora rebate Nox para o lado, sem causar dano ao boss. O contorno claro indica que ela abriu novamente.
- **Avanço:** o boss anuncia a direção antes de correr. Salte sobre ele ou atravesse a investida com o dash.
- **Salto e impacto:** o boss salta em sua direção; ao pousar, cria duas ondas rasteiras. Pule as ondas ou use dash no momento certo.
- **Segunda fase:** com metade da vida, o guardião fica mais rápido. Ainda há aviso e recuperação entre ataques.
- As duas plataformas podem ser atravessadas por baixo e servem de apoio.
- Há telas de vitória, derrota, pausa e reinício.
- Antes da tela de vitória, o boss treme, desaba e se desfaz em partículas numa animação de aproximadamente 2 segundos. Ela respeita pausa e efeitos reduzidos.

É um primeiro trecho linear jogável, não uma campanha completa. Não há inventário, salvamento permanente, retorno às salas anteriores, multiplayer ou suporte a controles de celular nesta versão. O balanceamento de duração e dificuldade ainda precisa de playtest humano.

## Publicar no navegador

A demo **já é estática e não precisa de build**. A raiz publicada deve conter:

```text
index.html
assets/
src/
styles/
vendor/
```

Uma cópia pronta desses arquivos está em **`releases/Nox-The-Hollow-Garden-v1.zip`**. Esse ZIP pode ser enviado diretamente ao itch.io como jogo HTML. Ele representa a versão entregue; depois de alterar código ou assets, gere um novo ZIP com os cinco itens acima.

Opções:

- **itch.io:** compacte esses itens com `index.html` na raiz do ZIP. Crie um projeto “HTML”, envie o ZIP e marque “This file will be played in the browser”. Use proporção 16:9 e permita fullscreen.
- **GitHub Pages:** coloque esses itens na pasta escolhida como origem do Pages e ative a publicação.
- **Netlify ou hospedagem estática semelhante:** envie a pasta com esses itens. Sem comando de build.

Não envie `node_modules`, `tests`, `test-results`, `artifacts` ou os utilitários locais. Os caminhos são relativos, portanto a demo também funciona em subpastas. A engine está incluída em `vendor`, sem depender da internet após baixar os arquivos.

### Publicação automática pelo GitHub

O workflow `.github/workflows/pages.yml` valida a demo e publica **somente os arquivos do jogo**. No repositório, selecione **Settings → Pages → Source: GitHub Actions**. A cada push na branch `main`, os testes são executados antes da publicação. Pull requests executam os testes, mas não publicam.

O código-fonte e o site são coisas diferentes: a visibilidade do repositório controla quem vê o código; o endereço do Pages deve ser tratado como público. A disponibilidade de Pages para repositórios privados depende do plano do GitHub.

## Organização

```text
assets/
  mobs/                  Inimigos por fase, cada mob em sua pasta
  bosses/                Chefes organizados por personagem
  personagens/           Nox e personagens da abertura
  cenarios/              Kits e decoração dos cenários
  habilidades/           Sangue corrompido e outros efeitos
  pacotes/               ZIPs originais recebidos
  ui/                    Emblema / favicon
src/
  game/model.js          Física, colisões e regras — independente da renderização
  render/arena.js        Arte original do cenário em Canvas
  render/journey.js      Salas, saídas, mecanismos e animação dos inimigos
  render/title.js        Arte própria da tela inicial e ambientação suave
  audio/sound.js         Temas do menu, exploração, corrupção, boss e efeitos
  main.js                Cena Phaser, teclado, partículas e interface
styles/main.css          Interface responsiva
vendor/                  Phaser 3.90.0 e licença MIT
tools/                   Servidor local e verificador de arquivos
tests/                   Testes de regras, servidor e navegador
docs/                    Notas de arte, créditos e decisões técnicas
  art/enemies/           Conceito, cartelas-fonte e documentação do pacote recebido
  art/enemies-v2/        Fontes, conceitos, manifesto e ZIP original do segundo pacote
```

O playground anterior em `../Nox-Assets-v1` foi preservado. Esta pasta é independente: os sprites necessários foram copiados para cá.

O Nox anterior está preservado em **`assets/personagens/nox/original/`**. Os testes verificam seus checksums. `tools/style-nox.py` reproduz o retoque a partir dessa cópia sem alterá-la; esse utilitário opcional exige Python/Pillow, mas **o jogo não exige Python**. Silhuetas, quadros e âncoras foram mantidos para não alterar o combate.

## Desenvolvimento e testes

```sh
npm run check
npm test
```

Esses comandos usam apenas Node, sem dependências. Para os testes de navegador:

```sh
npm ci
npm run test:browser
```

O Playwright usa o Chrome instalado no Windows quando disponível. Em outros ambientes, execute `npx playwright install chromium` antes dos testes. As capturas vão para `artifacts/`, que não faz parte da publicação.

Veja [docs/TECHNICAL.md](docs/TECHNICAL.md) para detalhes e [docs/CREDITS.md](docs/CREDITS.md) para os créditos.
