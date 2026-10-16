# Evolução do projeto original

## Preservado

- Mesmos `index.html`, `styles.css`, `engine.js`, `scenes.js` e `player.js` evoluídos.
- As 11 cenas e a sequência do argumento.
- Arquivo original de narração, 190 palavras, fontes e paleta.
- Telas de anúncio/perfil, comparação A/B, confiança, atração/compra e checklist sazonal.

## Corrigido e refinado

1. Oito bordas conflitantes de palavras normalizadas; legendas limitadas a um bloco
   por posição, com frases editoriais e varredura a 30 fps mais limites de entrada/saída.
2. Conflito com o concorrente visível antes de 3 s; primeiro quadro já apresenta o título.
3. Entradas tipográficas sem os crescimentos que aproximavam excessivamente palavras.
4. Enquadramentos de busca/perfil e escolha do cliente ligados ao argumento da cena.
5. Cabeçalhos protegidos dos movimentos de câmera e área própria para as legendas.
6. Informações concretas no exemplo de retratos profissionais; depoimentos identificados
   como ilustrativos, sem sobreposição às assinaturas.
7. Barras arbitrárias de confiança substituídas por critérios de clareza; checks de
   aprovação em anúncio/produto/preço substituídos por perguntas, preservando a hipótese.
8. Marcador de início separado do mês, rótulos mais afastados das bordas e final com
   checklist reaproveitado, CTA de salvamento e tempo de leitura até 67 s.
9. Sound design reduzido de 144 a 26 eventos. Paleta nova de movimentos e contatos
   filtrados, sem sequências de recompensa, buzzer ou moedas; voz em primeiro plano.
10. Master único na prévia e exportação; mix linear, ducking dos efeitos e loudness
    normalizado a aproximadamente -16 LUFS, teto de -1,5 dBTP no master WAV.
11. Ferramentas portáveis, navegador configurável, dependências fixadas, captura PNG,
    erros fatais, intermediários exclusivos, validação integral antes da publicação
    do arquivo e sinalização/conversão BT.709 na exportação.
12. Verificação funcional de legendas, margens, cabeçalhos, depoimentos, seek determinístico,
    fontes, áudio da prévia e leitura parcial HTTP para navegação no WAV.

A narração não foi regravada nem acelerada. Os efeitos novos são gerados localmente
pelo script incluído; não dependem de uma biblioteca externa ou serviço pago.
