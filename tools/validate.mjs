/** Verificação funcional da timeline, regressões de legenda, seek e áudio da prévia. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {ROOT,serve,launchBrowser,readyPage,renderAt,capturePng} from './runtime.mjs';
const words=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/words.json')));
const groups=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/caption-groups.json')));
assert.equal(words.map(w=>w.w).join(' '),groups.join(' '),'O agrupamento mudou palavras da locução.');
execFileSync(process.env.PYTHON_BIN||'python3',[path.join(ROOT,'tools/align.py'),'--check'],{stdio:'inherit'});
let browser,host;
const results=[];
function passed(name){results.push(name);console.log('PASS: '+name);}
try{
  host=await serve();browser=await launchBrowser();
  const {page,errors}=await readyPage(browser,host.url);
  const meta=await page.evaluate(()=>({duration:DURATION,scenes:SCENES.map(s=>({id:s.id,a:s.a,b:s.b})),cues:CUES,fonts:[...document.fonts].map(f=>({family:f.family,status:f.status})),chunks:ENG.chunks.map(c=>({a:c.a,end:c.end}))}));
  assert.equal(meta.scenes.length,11,'As 11 cenas originais devem ser preservadas.');
  assert.equal(meta.duration,67);
  assert(meta.fonts.every(f=>f.status==='loaded'),'Fonte local não carregada.');
  assert(meta.cues.length===26,'Mapa sonoro diferente da revisão de 26 eventos.');
  for(let i=1;i<meta.scenes.length;i++)assert.equal(meta.scenes[i].a,meta.scenes[i-1].b,'Lacuna na timeline.');
  for(let i=1;i<meta.chunks.length;i++)assert(meta.chunks[i-1].end<=meta.chunks[i].a,'Intervalos de legenda sobrepostos.');
  passed('11 cenas contínuas, 190 palavras preservadas, fontes locais carregadas');
  const scan=await page.evaluate(()=>{
    const failures=[];let examined=0,maxCaptionLines=0;
    const times=new Set(Array.from({length:Math.round(DURATION*30)},(_,i)=>i/30));
    for(const c of ENG.chunks)for(const t of [c.a,c.a+.02,c.end-.001,c.end,c.end+.02])times.add(t);
    for(const t of times){
      renderFrame(t);examined++;
      const active=SCENES.filter(s=>s.root.style.display!=='none');
      if(active.length!==1)failures.push({t,problem:'roots de cenas sobrepostos ou ausentes'});
      if(active[0]?.id==='perfil'){
        const s=active[0].S;
        if([s.sA,s.sB,s.sC,s.sD].filter(el=>el.style.display!=='none').length!==1)failures.push({t,problem:'telas do celular simultâneas'});
      }
      if(active[0]?.id==='datas'){
        const s=active[0].S;
        if(+s.save.style.opacity>0&&+s.v.el.style.opacity>0)failures.push({t,problem:'CTA cruza o texto do fluxo de vendas'});
      }
      const visible=ENG.chunks.filter(c=>c.el.style.display!=='none');
      if(visible.length>1)failures.push({t,problem:'legendas simultâneas'});
      for(const c of visible){
        const rect=c.el.getBoundingClientRect();maxCaptionLines=Math.max(maxCaptionLines,Math.round(rect.height/(66*1.16)));
        if(rect.bottom>1535)failures.push({t,problem:'legenda fora da área de leitura',bottom:rect.bottom,text:c.el.textContent});
        for(const s of c.spans){const r=s.getBoundingClientRect();if(r.left<88||r.right>952)failures.push({t,problem:'palavra fora da largura segura',text:s.textContent,left:r.left,right:r.right});}
      }
    }
    return {examined,maxCaptionLines,failures};
  });
  assert.deepEqual(scan.failures,[],JSON.stringify(scan.failures.slice(0,10)));
  passed(`legendas exclusivas e dentro da área segura em ${scan.examined} instantes (30 fps + bordas)`);
  const layout=await page.evaluate(()=>{
    renderFrame(3);const hook=SCENES[0].S;
    const hookVisible=+hook.turn2.style.opacity>.99&&hook.turn2.textContent.includes('CONCORRENTE');
    renderFrame(60);const s=SCENES.at(-1).S;
    const a=s.hoje.el.getBoundingClientRect(),b=s.nodes[0].mo.getBoundingClientRect();
    const todaySeparated=a.top>b.bottom;
    renderFrame(66);const r=s.save.getBoundingClientRect();
    return {hookVisible,todaySeparated,ctaVisible:+s.save.style.opacity>.99,ctaInside:r.left>=70&&r.right<=960&&r.top>=220&&r.bottom<=1560,finalScene:SCENES.at(-1).root.style.display};
  });
  assert(layout.hookVisible,'Gancho não revela o conflito aos 3 segundos.');
  assert(layout.todaySeparated,'Marcador HOJE colide com o mês.');
  assert(layout.ctaVisible&&layout.ctaInside,'CTA final ilegível ou fora da área segura.');
  assert.equal(layout.finalScene,'block');
  passed('conflito visível aos 3 s, HOJE separado do mês e CTA final dentro da área segura');
  const detail=await page.evaluate(()=>{
    const failures=[];
    renderFrame(31.8);
    for(const {el} of SCENES.find(s=>s.id==='estruturado').S.rev){
      const [stars,quote,name]=el.children;
      if(quote.getBoundingClientRect().bottom>name.getBoundingClientRect().top-3)failures.push('Depoimento colide com assinatura');
    }
    renderFrame(40.9);const s=SCENES.find(s=>s.id==='seguranca').S;
    const range=document.createRange();range.selectNodeContents(s.title);const title=range.getBoundingClientRect();
    if(title.left<60||title.right>1020)failures.push('Título cortado pelo enquadramento');
    if(s.av.getBoundingClientRect().bottom>1290)failures.push('Avatar cortado pelo limite da cena');
    return failures;
  });
  assert.deepEqual(detail,[]);
  passed('depoimentos separados das assinaturas, título e avatar inteiros no enquadramento');
  // O mesmo tempo deve produzir o mesmo quadro após qualquer percurso de seek.
  const hash=b=>createHash('sha256').update(b).digest('hex');
  for(const t of [9.25,18.5,28,48.43,66]){
    await renderAt(page,t);const first=await capturePng(page),before=hash(first);
    await page.evaluate(()=>{renderFrame(66);renderFrame(0);renderFrame(14);});await renderAt(page,t);
    const second=await capturePng(page);
    if(hash(second)!==before){fs.writeFileSync(path.join(ROOT,'build/seek-before.png'),first);fs.writeFileSync(path.join(ROOT,'build/seek-after.png'),second);}
    assert.equal(hash(second),before,'Seek alterou o quadro em '+t);
  }
  passed('quadros idênticos após seek fora de ordem nos cinco pontos de regressão');
  const preview=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
  preview.on('pageerror',e=>errors.push(e.message));
  await preview.goto(host.url);await preview.waitForFunction(()=>window.__ready===true);
  await preview.waitForFunction(()=>Number.isFinite(audio.duration));
  assert(Math.abs(await preview.evaluate(()=>audio.duration)-67)<.02);
  await preview.locator('#play').click();await preview.waitForFunction(()=>playing&&audio.currentTime>.15);
  await preview.locator('#play').click();const paused=await preview.evaluate(()=>({paused:audio.paused,t}));assert(paused.paused&&paused.t>.1);
  await preview.evaluate(()=>setTime(48.43));assert(Math.abs(await preview.evaluate(()=>audio.currentTime)-48.43)<.03);
  await preview.locator('#play').click();await preview.waitForFunction(()=>playing&&audio.currentTime>48.5);
  await preview.locator('#play').click();
  const range=await fetch(host.url+'/build/mix.wav',{headers:{Range:'bytes=44-143'}});assert.equal(range.status,206);assert.equal((await range.arrayBuffer()).byteLength,100);
  const button=preview.locator('#safeBtn');await button.click();assert.equal(await button.getAttribute('aria-pressed'),'true');
  passed('prévia móvel: áudio de 67 s, play/pause, seek, retomada, HTTP Range e guia de segurança');
  assert.deepEqual(errors,[]);
  passed('nenhum erro JavaScript ou recurso obrigatório ausente');
  fs.mkdirSync(path.join(ROOT,'build'),{recursive:true});
  fs.writeFileSync(path.join(ROOT,'build/validation.json'),JSON.stringify({passed:true,checks:results,timelineScan:scan,layout},null,2)+'\n');
  console.log(`OK: ${results.length} verificações funcionais concluídas.`);
}finally{await browser?.close();await host?.close();}
