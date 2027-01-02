# Áudio do Nox

Trilhas originais produzidas para cada região e chefe. O primeiro pacote reúne dez faixas Ogg Vorbis em estéreo e 47 efeitos sonoros. Os instrumentos foram renderizados com o soundfont General MIDI TimGM6mb; os efeitos foram sintetizados localmente. A reprodução carrega as faixas conforme necessário e faz transições de volume. O sintetizador original continua como fallback.

As músicas e efeitos ficam no próprio projeto, sem serviço de streaming. A origem e as condições de redistribuição dos instrumentos devem ser conferidas na revisão de licenças.

## Vesper V3
O duelo final inclui a trilha original vesper.wav (48 s estéreo) e oito efeitos WAV próprios, gerados deterministicamente por tools/build-vesper-audio.py, sem gravações ou samples externos. A exploração silencia ao iniciar a cena; aproximação e rugido são sincronizados com a simulação. A música retorna como um tema original dedicado durante o confronto, e ataques têm efeitos pela técnica.
## Polimento musical e de combate V4

A trilha original permanece como primeiro movimento de cada área. Nove segundos
movimentos originais foram compostos para Jardim, Corrupção, Gruta, Campanário,
Abismo, Jardineiro, Axolote, Caranguejo e Vesper: piano abafado e cordas no jardim;
malhete/harpa e eco na gruta; órgão e pequenos sinos no campanário; cordas graves
e percussão no abismo; duelos com assinaturas rítmicas distintas. Cada movimento
tem quatro seções harmônicas, tímbricas e rítmicas, entre 47,6 e 64,72 segundos.

As segundas faixas são WAV estéreo de 22,05 kHz, reproduzidas somente perto do
fim natural do loop, com crossfade e pré-busca de uma única faixa. A primeira
faixa Ogg não depende da alternativa; em falha, o loop original continua.
Os controles individuais Geral/Música/Efeitos e o ganho baixo do sino foram
mantidos. Nenhuma faixa é buscada de serviço externo.

Sete famílias de SFX autorais de combate (pisão/impacto seco, choque metálico,
sangue, dano, ruptura, morte e esporo), três variantes cada, têm picos controlados.
Contatos importantes recebem prioridade de mix, sem elevar o volume geral.

Reprodução integral: `python tools/build-audio-polish.py` na raiz.
O manifesto `audio-polish-manifest.json` registra duração/RMS/pico/SHA-256.
Teste: `node --test tests/audio-polish.test.cjs`.
