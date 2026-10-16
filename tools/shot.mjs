// node tools/shot.mjs <outDir> t1 t2 ... — PNGs 1080×1920.
import fs from 'node:fs';
import path from 'node:path';
import {launchBrowser,serve,readyPage,renderAt,capturePng} from './runtime.mjs';
const out=process.argv[2],times=process.argv.slice(3).map(Number);
if(!out||!times.length||times.some(t=>!Number.isFinite(t)||t<0))throw new Error('Uso: npm run shot -- build/shots 0 3 28 48.43 66');
let browser,host;
try{
  host=await serve();browser=await launchBrowser();
  const {page,errors}=await readyPage(browser,host.url);
  const duration=await page.evaluate(()=>DURATION);
  if(times.some(t=>t>duration))throw new Error('Tempo fora da duração do vídeo.');
  fs.mkdirSync(out,{recursive:true});
  for(const t of times){await renderAt(page,t);fs.writeFileSync(path.join(out,`t${t.toFixed(2)}.png`),await capturePng(page));}
  if(errors.length)throw new Error(errors.join('\n'));
  console.log(`OK: ${times.length} quadros em ${out}`);
}finally{await browser?.close();await host?.close();}
