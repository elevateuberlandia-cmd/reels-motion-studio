# reels-motion-studio

Base para criação de Reels com HTML, CSS, JavaScript e motion design.

Esta versão evolui diretamente os arquivos de `reel3-projeto.zip`. Mantém as 11 cenas,
a narração original, as fontes, a paleta preto/verde/branco/vermelho e o motor de
animação por tempo. O vídeo tem **1080 × 1920, 30 fps e 67 segundos**: a voz mantém
seus tempos originais; o encerramento ganhou 2,4 segundos para leitura.

## Assistir à entrega

- `build/reel.mp4`: vídeo final H.264/AAC, com cores BT.709.
- `build/mix.wav`: master usado tanto pela prévia quanto pela exportação.
- `build/validation.json`: resultado das verificações funcionais.

O ZIP de entrega contém o master e o MP4. Não precisa de uma conexão externa para
carregar fontes, efeitos ou narração.

## Prévia simples

Com Python 3 disponível, na pasta deste projeto:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Abra a página local no navegador. Clique em **Play**. Use a barra para navegar, os
botões de cenas para saltar e **Áreas seguras** para conferir as margens. Espaço
alterna play/pause; as setas avançam ou recuam um segundo. O guia é aproximado:
as interfaces do Instagram variam por aparelho, formato e contexto de exibição.

## Instalar ferramentas para editar e renderizar

Requer Node.js 20+, Python 3.11+, FFmpeg/ffprobe e Chromium. Versões de dependências
estão fixadas em `package-lock.json` e `requirements.txt`.

```sh
npm ci
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
```

Use a venv nas ferramentas Python:

```sh
export PYTHON_BIN="$PWD/.venv/bin/python"
```

O runtime procura primeiro `CHROMIUM_PATH`, depois Chromium/Chrome do sistema e,
por fim, o navegador instalado pelo Playwright. Se necessário:

```sh
npx playwright install chromium
```

Para indicar um navegador já instalado:

```sh
export CHROMIUM_PATH=/usr/bin/chromium
```

No ambiente de nuvem usado para a entrega, Python/numpy, FFmpeg e Chromium já estão
disponíveis. Para sistemas com a pasta pessoal somente para leitura, npm aceita
`--cache /tmp/reels-npm-cache`.

## Executar e exportar

```sh
npm run audio                 # regenera a paleta sonora e o master de 67 s
npm start                     # servidor local, porta 8000; PORT altera a porta
npm test                      # valida timeline, legendas, layout, seek e prévia
npm run render                # MP4 completo em build/reel.mp4
npm run render -- 30 5         # trecho de 5 s em build/reel-preview.mp4
npm run shot -- build/shots 0 3 28 48.43 66
bash tools/sheet.sh revisao 0 3 28 48.43 66
```

A exportação regenera o áudio antes de capturar os quadros. Usa PNG sem perdas
como intermediário e codifica H.264 em CRF 17, yuv420p, BT.709 e AAC de 192 kb/s.
Cada execução usa intermediários exclusivos. O script interrompe diante de falhas
no navegador ou FFmpeg e só publica o arquivo após decodificá-lo inteiro sem erros. `RENDER_WORKERS=1`
reduz o paralelismo; o padrão é 2 e o limite é 4. O arquivo de prévia não sobrescreve
o MP4 final.

## Onde editar

- `scenes.js`: mesmas 11 cenas, textos, entradas, enquadramentos e 26 eventos sonoros.
- `engine.js`: easing, desenho temporal, componentes e regras de legendas.
- `styles.css`: identidade, fontes, componentes e áreas de leitura.
- `player.js`: reprodução sincronizada ao master de áudio e controles de revisão.
- `assets/words.json`: palavras e tempos editoriais da voz original.
- `assets/caption-groups.json`: agrupamento por sentido, com exatamente as mesmas palavras.
- `tools/align.py`: valida os tempos e sincroniza `words.js` com `--write`.
- `tools/make_sfx.py`: paleta ativa de seis texturas discretas, sem alarmes ou moedas.
- `tools/mix.py`: mixagem linear, redução dos efeitos durante fala e loudness em duas passagens.

Depois de ajustar palavras ou grupos, execute:

```sh
python3 tools/align.py --write
npm run audio
npm test
```

Os tempos atuais correspondem à narração incluída. Ao trocar a voz, faça um novo
alinhamento editorial; o validador não reconhece fala nem estima sincronização
por quantidade de sílabas. Regenerar `words.js` é necessário para a prévia usar os
mesmos dados de `words.json`.

As avaliações e o exemplo de retratos profissionais são **ilustrativos**, conforme
indicado na cena. Não representam depoimentos ou resultados comerciais reais.
O encerramento usa **“Salve este checklist”**, pois não foi fornecido um destino
comercial de contato. O trecho de Black Friday/Natal/Ano Novo foi preservado e
deve ser usado em uma janela de publicação compatível com essa sazonalidade.

Os WAVs antigos permanecem no diretório original para preservar o material de
origem, mas não são referenciados pela timeline da revisão. A seleção ativa usa
apenas `air`, `glide`, `touch`, `body`, `settle` e `resolve`.
