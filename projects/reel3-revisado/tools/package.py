from pathlib import Path
import json,zipfile
R=Path(__file__).resolve().parents[1]
checks=json.loads((R/'build/review/export-verification.json').read_text());assert checks['full_decode']=='passed'
(R/'VALIDACAO.json').write_text(json.dumps({'video':checks,'project':json.loads((R/'build/review/verification.json').read_text())},ensure_ascii=False,indent=2))
path=R/'build/reel3-revisado-projeto.zip'
with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for f in sorted(R.rglob('*')):
        rel=f.relative_to(R)
        if not f.is_file() or any(p in ['build','review','node_modules','.venv','__pycache__'] for p in rel.parts) or f.name=='env.raw':continue
        z.write(f,Path('reel3-revisado')/rel)
    assert z.testzip() is None
print(str(path),path.stat().st_size,'bytes')
