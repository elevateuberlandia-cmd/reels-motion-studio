"""Valida os tempos da narração original e sincroniza words.js.

Uso: python3 tools/align.py --write (normaliza os dados revisados)
     python3 tools/align.py --check (somente valida, não modifica arquivos)

Os tempos de words.json são a fonte editorial; uma nova locução exige novo
alinhamento. Não usa divisão por sílabas como substituto de transcrição.
"""
from pathlib import Path
import argparse
import json

ROOT = Path(__file__).resolve().parents[1]

def validate(words):
    for i, w in enumerate(words):
        if not 0 <= w['s'] < w['e'] <= 64.6:
            raise ValueError(f'Tempo inválido na palavra {i}: {w}')
        if i and words[i-1]['e'] > w['s'] + 1e-6:
            raise ValueError(f'Palavras sobrepostas: {i-1}/{i}')

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--write', action='store_true')
    p.add_argument('--check', action='store_true')
    a = p.parse_args()
    words = json.loads((ROOT/'assets/words.json').read_text())
    phrases = json.loads((ROOT/'assets/caption-groups.json').read_text())
    expected = ' '.join(phrases).split()
    if expected != [w['w'] for w in words]:
        raise ValueError('Os grupos editoriais não correspondem à narração.')
    if a.write:
        # Só resolve bordas conflitantes. Preserva os demais marcos originais.
        for i in range(1, len(words)):
            words[i]['s'] = round(max(words[i]['s'], words[i-1]['s'] + .035), 3)
        for i, w in enumerate(words):
            nxt = words[i+1]['s'] if i+1 < len(words) else 64.44
            w['e'] = round(min(max(w['e'], w['s']+.02), nxt), 3)
        idx = 0
        for group, phrase in enumerate(phrases):
            for _ in phrase.split():
                words[idx]['group'] = group
                idx += 1
        validate(words)
        data = json.dumps(words, ensure_ascii=False, separators=(',', ':'))
        (ROOT/'assets/words.json').write_text(json.dumps(words, ensure_ascii=False, indent=2)+'\n')
        (ROOT/'assets/words.js').write_text('window.WORDS='+data+';\n')
    else:
        validate(words)
        js = (ROOT/'assets/words.js').read_text().removeprefix('window.WORDS=').strip().rstrip(';')
        if json.loads(js) != words:
            raise ValueError('words.js não está sincronizado; execute --write.')
        if not all(isinstance(w.get('group'), int) for w in words):
            raise ValueError('Faltam grupos de legenda; execute --write.')
    print(f'OK: {len(words)} palavras, {len(phrases)} grupos, nenhuma sobreposição.')

if __name__ == '__main__':
    main()
