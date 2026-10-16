import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
import {browser,server,sample,command,root} from './common.mjs';
const out=path.join(root,'build/review');await fs.mkdir(out,{recursive:true});
let b,s;const results={};
try{
 s=await server();b=await browser();const page=await b.newPage({viewport:{width:1080,height:1920}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(s.url+'/?render=1');await page.waitForFunction(()=>window.__ready);
 const meta=await page.evaluate(()=>({duration:DURATION,scenes:SCENES.map(s=>({id:s.id,a:s.a,b:s.b})),cues:CUES,words:WORDS,chunks:ENG.chunks.map(c=>({a:c.a,b:c.b,words:c.words.map(w=>w.w)}))}));
 assert.equal(meta.duration,65.9);assert.equal(meta.scenes.length,11);
 assert(!meta.chunks.some(c=>c.words.includes('vende')&&c.words.includes('ela')));
 assert(meta.cues.filter(c=>c.sfx==='alert').every(c=>c.v<=.25));
 assert(!meta.cues.some(c=>c.sfx==='success'&&c.t===25.22));
 assert(meta.cues.some(c=>c.sfx==='success'&&c.t===31.2));
 await sample(page,2.9);assert.equal(await page.evaluate(()=>SCENES[0].S.vn.textContent),'1');
 assert.match(await page.evaluate(()=>SCENES[0].S.vt.textContent),/VENDA DO CONCORRENTE/);
 await sample(page,31.65);
 const structured=await page.evaluate(()=>SCENES.find(s=>s.id==='estruturado').root.textContent);
 assert.match(structured,/CONCORRENTE/);assert.match(structured,/Perfil ilustrativo/);
 assert(!/Atendimento em 24h|Ana|Carlos|Marina|Top!|Nota 10|Ótimo/.test(structured));
 await sample(page,35.65);
 assert.match(await page.evaluate(()=>SCENES.find(s=>s.id==='confianca').S.A.lt.textContent),/SEU NEGÓCIO/);
 assert.match(await page.evaluate(()=>SCENES.find(s=>s.id==='confianca').S.B.lt.textContent),/CONCORRENTE/);
 await sample(page,44.85);assert.equal(await page.evaluate(()=>SCENES.find(s=>s.id==='problema').S.qualifier.textContent),'NEM SEMPRE');
 // Check the word rectangles during the problematic entries, rather than only settled text.
 results.typeBounds=[];
 for(const t of [.29,.32,.4,.5,24.69,24.78,25.24,25.35]){
  await sample(page,t);
  const data=await page.evaluate(t=>{
   const sc=SCENES.find(s=>t>=s.a&&t<s.b);const words=sc.id==='gancho'?sc.S.l1:[...sc.S.b,...sc.S.c];
   return words.filter(w=>+getComputedStyle(w).opacity>.5).map(w=>{const range=document.createRange();range.selectNodeContents(w);const r=range.getBoundingClientRect();return {text:w.textContent,left:r.x,right:r.right};});
  },t);
  for(const w of data)assert(w.left>=-1&&w.right<=1081,`Type clipped at ${t}: ${JSON.stringify(w)}`);
  results.typeBounds.push({t,words:data});
 }
 const times=[.3,2.9,5.55,9.5,12.2,12.7,15.8,23.95,25.45,26.8,28.6,31.65,35.65,40.9,44.85,48.8,52.95,57.5,62,63.5,64.6,65.9];
 for(const t of times){await sample(page,t);await page.screenshot({path:path.join(out,`t${t.toFixed(2)}.jpg`),type:'jpeg',quality:92});}
 const repeat=[2.9,5.55,12.7,23.95,25.45,31.65,35.65,40.9,48.8,52.95,64.6];const snapshots=new Map();
 for(const t of repeat){await sample(page,t);snapshots.set(t,await page.screenshot());}
 for(const t of [...repeat].reverse()){await sample(page,t);assert(snapshots.get(t).equals(await page.screenshot()),'Non-deterministic frame at '+t);}
 await sample(page,65.9);
 const ending=await page.evaluate(()=>{const sc=SCENES.find(s=>s.id==='datas');return {visible:getComputedStyle(sc.root).display!=='none',summaryOpacity:getComputedStyle(sc.S.summary).opacity,cta:sc.S.contact.el.textContent};});
 assert(ending.visible&&Number(ending.summaryOpacity)===0&&ending.cta.includes('FALE NO DIRECT'));
 // Normal preview must play the shared mix and hold the exact last composition.
 await page.setViewportSize({width:540,height:1000});
 await page.goto(s.url+'/');await page.waitForFunction(()=>window.__ready);
 await page.evaluate(()=>REEL.seek(10));await page.evaluate(()=>REEL.play());await page.waitForTimeout(700);
 const sync=await page.evaluate(()=>({t:REEL.time,audio:REEL.audio.currentTime,src:REEL.audio.src,paused:REEL.audio.paused}));
 assert(!sync.paused&&sync.audio>10&&Math.abs(sync.t-sync.audio)<.12&&sync.src.endsWith('/assets/mix.m4a'),JSON.stringify(sync));
 await page.evaluate(()=>REEL.pause());
 await page.evaluate(()=>{REEL.seek(DURATION-.1);return REEL.play();});await page.waitForTimeout(700);
 assert(await page.evaluate(()=>REEL.audio.paused&&getComputedStyle(SCENES.at(-1).root).display!=='none'));
 assert.deepEqual(errors,[]);
 const aligned=JSON.parse(await fs.readFile(path.join(root,'build/alignment-check/words.json'),'utf8'));
 assert.deepEqual(aligned.map(w=>w.w),meta.words.map(w=>w.w));
 assert(aligned.every((w,i)=>w.e>w.s&&(i===0||w.s>=aligned[i-1].e)));
 assert(aligned[36].breakBefore);
 let rejects=false;try{await command('ffmpeg',['-definitely-invalid-reel-test']).done;}catch{rejects=true;}assert(rejects,'FFmpeg failures must not report success');
 results.status='passed';results.sceneCount=meta.scenes.length;results.cueCount=meta.cues.length;results.captionChunks=meta.chunks.length;results.audioClock=sync;results.ending=ending;results.errors=errors;results.deterministicScenes=repeat.length;results.alignmentRegeneration='passed';results.encoderErrorHandling='passed';
 await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(results,null,2));await fs.writeFile(path.join(out,'timeline.json'),JSON.stringify(meta,null,2));
 console.log(JSON.stringify({status:results.status,scenes:results.sceneCount,cues:results.cueCount,captionChunks:results.captionChunks,ending,sync,deterministicScenes:results.deterministicScenes},null,2));
}finally{if(b)await b.close();if(s)await s.close();}
