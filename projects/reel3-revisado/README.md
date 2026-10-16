# Reel 3 — revisão

Revisão do projeto fornecido, preservando as 11 cenas, as fontes Inter/Lora, a paleta e a narração original. Formato: 1080 × 1920, 30 fps, 65,9 segundos.

## Arquivos

- `index.html`, `styles.css`, `engine.js`, `scenes.js`, `player.js`: projeto editável.
- `assets/narration.mp3`: narração original, sem cortes nem mudança de velocidade.
- `assets/mix.m4a`: mixagem comum ao preview e ao MP4.
- `assets/caption-breaks.json`: fronteira de frase revisada manualmente.
- `build/reel-revisado.mp4`: vídeo exportado, quando a renderização termina.
- `ALTERACOES.md`: relação entre as recomendações e a revisão.

## Assistir / revisar

Não é necessário instalar pacotes para assistir ao projeto: fontes, scripts e áudio estão locais. Na pasta do projeto, execute:

```sh
python3 tools/serve.py
```

Abra `index.html` pelo endereço exibido pelo servidor local. O servidor fornecido suporta pedidos por trecho, necessários para buscar o áudio corretamente. O player oferece reprodução, busca, atalhos para as cenas e áreas seguras. Espaço pausa/continua; R reinicia. A imagem final permanece ao terminar. `?render=1` remove os controles e deixa a composição disponível para captura por tempo.

A chamada final usa o direct do Instagram como próximo passo, sem oferta de material gratuito, prazo de atendimento ou desconto não informado. Os perfis e indicadores de avaliações são identificados como ilustrativos.

## Preparar as ferramentas de edição

Requisitos: Node.js 20+, Python 3.11+, FFmpeg e Chromium. Dependências de trabalho em `tools/package-lock.json` e `tools/requirements.txt`.

```sh
npm ci --prefix tools
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r tools/requirements.txt
```

O ambiente em que esta revisão foi feita já possui essas ferramentas. Os scripts procuram o navegador do Playwright e, em seguida, o Chromium do sistema. Para selecionar outro executável, use `REEL_CHROMIUM=/caminho/do/chromium`. Caso não haja um navegador instalado, execute `npx playwright install chromium` dentro de `tools/`.

## Reconstruir áudio e exportar

```sh
node tools/prepare-audio.mjs
node tools/render.mjs 30
```

`scenes.js` contém os eventos sonoros e seus ganhos. A preparação gera `build/cues.json`, `build/meta.json`, o master WAV e `assets/mix.m4a`. O player usa esse AAC; a exportação copia o mesmo áudio para o MP4, sem uma mixagem diferente.

O render é quadro a quadro, espera a pintura do navegador e valida o código de saída do FFmpeg. Padrão: dois workers, H.264 CRF 16, yuv420p, cor BT.709 e AAC 192 kb/s. `REEL_WORKERS=1` reduz o paralelismo. O segundo argumento opcional limita a duração para uma exportação parcial de revisão:

```sh
node tools/render.mjs 30 5
```

A renderização completa deve ser executada novamente antes de entregar o vídeo; a exportação parcial usa o mesmo nome de arquivo.

## Revisar quadros e alinhamento

```sh
node tools/shot.mjs build/shots 0.3 2.9 12.7 31.65 44.85 64.6
bash tools/sheet.sh revisao 2.9 31.65 44.85 64.6
```

Para regenerar tempos estimados sem substituir os tempos curados:

```sh
python3 tools/align.py --out build/alignment-check
```

O script agora gera automaticamente `assets/env.raw` a partir do MP3. Ele estima limites por pausas, sílabas e energia: não é um alinhador fonético. Revise a saída contra a voz antes de substituir `assets/words.json` e `assets/words.js`. A fronteira semântica em “vende / ela precisa” é preservada.

A verificação completa do projeto usa a saída de alinhamento acima e a mixagem preparada:

```sh
node tools/verify.mjs
```

Os resultados e as imagens ficam em `build/review/`. A validação do MP4 exportado está em `tools/check-export.py`.
