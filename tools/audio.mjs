/** Usa a mesma timeline das cenas; não depende de abrir um navegador. */
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context=vm.createContext({window:{}});
for(const file of ['engine.js','scenes.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
const meta=vm.runInContext('({duration:DURATION,cues:CUES})',context);
fs.mkdirSync(path.join(root,'build'),{recursive:true});
fs.writeFileSync(path.join(root,'build/meta.json'),JSON.stringify({duration:meta.duration},null,2));
fs.writeFileSync(path.join(root,'build/cues.json'),JSON.stringify(meta.cues,null,2));
const python=process.env.PYTHON_BIN||'python3';
execFileSync(python,[path.join(root,'tools/align.py'),'--check'],{stdio:'inherit'});
execFileSync(python,[path.join(root,'tools/make_sfx.py')],{stdio:'inherit'});
execFileSync(python,[path.join(root,'tools/mix.py')],{stdio:'inherit'});
