/** Utilitários compartilhados pela prévia, validação e renderização. */
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export async function launchBrowser() {
  const choices = [process.env.CHROMIUM_PATH, '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', chromium.executablePath()].filter(Boolean);
  const executablePath = choices.find(p => fs.existsSync(p));
  if (!executablePath) throw new Error('Chromium ausente. Defina CHROMIUM_PATH ou execute npx playwright install chromium.');
  return chromium.launch({ headless:true, executablePath });
}
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.otf':'font/otf','.ttf':'font/ttf','.mp3':'audio/mpeg','.wav':'audio/wav','.mp4':'video/mp4','.png':'image/png'};
export async function serve(port=0) {
  const server=http.createServer((req,res)=>{
    let url;
    try { url=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname); } catch {res.writeHead(400).end();return;}
    const file=path.resolve(ROOT,'.'+(url==='/'?'/index.html':url));
    if (!file.startsWith(ROOT+path.sep) || url.split('/').some(s=>s.startsWith('.')) || /\/node_modules\//.test(url)) {res.writeHead(403).end();return;}
    if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405).end();return;}
    fs.stat(file,(error,stat)=>{
      if(error||!stat.isFile()){res.writeHead(404).end();return;}
      const headers={'Content-Type':MIME[path.extname(file)]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-cache'};
      let start=0,end=stat.size-1,status=200;
      if(req.headers.range){
        const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
        if(!match){res.writeHead(416,{'Content-Range':`bytes */${stat.size}`}).end();return;}
        start=+match[1];end=match[2]?Math.min(+match[2],end):end;
        if(start>end||start>=stat.size){res.writeHead(416,{'Content-Range':`bytes */${stat.size}`}).end();return;}
        headers['Content-Range']=`bytes ${start}-${end}/${stat.size}`;status=206;
      }
      res.writeHead(status,{...headers,'Content-Length':end-start+1});
      if(req.method==='HEAD'){res.end();return;}
      const stream=fs.createReadStream(file,{start,end});stream.on('error',()=>res.destroy());stream.pipe(res);
    });
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
  return {server,url:`http://127.0.0.1:${server.address().port}`,close:()=>new Promise(resolve=>server.close(resolve))};
}
export async function readyPage(browser,url) {
  const page=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(`${r.status()} ${new URL(r.url()).pathname}`);});
  await page.goto(url+'/?render=1',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>window.__ready===true);
  await page.evaluate(()=>document.fonts.ready);
  if(errors.length)throw new Error(errors.join('\n'));
  return {page,errors};
}
/** Aguarda a composição do Chromium após o seek, mantendo t fixo. */
export async function renderAt(page,t) {
  await page.evaluate(async t=>{
    renderFrame(t);
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  },t);
}
const captureSessions=new WeakMap();
/** PNG lossless com compressão rápida; os pixels são idênticos à captura padrão. */
export async function capturePng(page) {
  let session=captureSessions.get(page);
  if(!session){session=await page.context().newCDPSession(page);captureSessions.set(page,session);}
  const {data}=await session.send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false,optimizeForSpeed:true});
  return Buffer.from(data,'base64');
}
