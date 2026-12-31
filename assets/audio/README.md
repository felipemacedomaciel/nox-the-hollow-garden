# Nox — Audio V2
Original procedural compositions rendered offline with the installed General MIDI instrument soundfont (TimGM6mb), not borrowed tracks or recordings. 10 stereo Ogg Vorbis tracks, 42–87 seconds. Music for menu, garden, corruption, lagoon, tower, abyss, gardener, axolotl, crab and chase. 47 original synthesized noise, impacts, calls and interface effects. No copyrighted game music or recognizable melodies used. Audio core remains local and does not use an external service. Tracks are loaded on demand and crossfaded; short clips have variation and per-event volumes. Existing original synth retained as emergency music fallback.
Source code authored for assets/audio, can be kept in project. Run integration/install-audio.cjs only on verified current checkout; --dry-run validates anchors first. It modifies only audio wiring, script tag, test command and static MIME if required. No gameplay model changes. Test media, sound toggle, phase routing, spatial volume, visibility/mute, transitions and performance in Chromium. Do not publish without approval.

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
