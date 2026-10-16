import {createRequire} from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
const require=createRequire(import.meta.url);
export const {chromium}=require('playwright');
export const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export async function browser(){
 const configured=process.env.REEL_CHROMIUM;
 const candidates=[configured,chromium.executablePath(),'/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'].filter(Boolean);
 const executablePath=candidates.find(p=>fs.existsSync(p));
 if(configured&&!fs.existsSync(configured))throw new Error('REEL_CHROMIUM does not exist: '+configured);
 if(!executablePath)throw new Error('Install Chromium or run: npx playwright install chromium. Alternatively set REEL_CHROMIUM.');
 return chromium.launch({executablePath,headless:true,args:['--autoplay-policy=no-user-gesture-required']});
}
export async function server(){
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.otf':'font/otf','.ttf':'font/ttf','.mp3':'audio/mpeg','.m4a':'audio/mp4','.wav':'audio/wav','.json':'application/json','.mp4':'video/mp4'};
 const srv=http.createServer((q,r)=>{
  let file;try{const rel=decodeURIComponent(new URL(q.url,'http://localhost').pathname);file=path.resolve(root,'.'+(rel==='/'?'/index.html':rel));}catch{r.writeHead(400);return r.end();}
  if(!file.startsWith(root+path.sep)){r.writeHead(403);return r.end();}
  fs.stat(file,(e,st)=>{
   if(e||!st.isFile()){r.writeHead(404);return r.end();}
   let start=0,end=st.size-1,status=200;
   if(q.headers.range){
    const m=/^bytes=(\d*)-(\d*)$/.exec(q.headers.range);
    if(!m){r.writeHead(416,{'Content-Range':`bytes */${st.size}`});return r.end();}
    if(m[1]){start=Number(m[1]);end=m[2]?Math.min(Number(m[2]),end):end;}
    else{start=Math.max(0,st.size-Number(m[2]));}
    if(start>end||start>=st.size){r.writeHead(416,{'Content-Range':`bytes */${st.size}`});return r.end();}status=206;
   }
   const headers={'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','Accept-Ranges':'bytes','Content-Length':end-start+1};
   if(status===206)headers['Content-Range']=`bytes ${start}-${end}/${st.size}`;
   r.writeHead(status,headers);if(q.method==='HEAD')return r.end();
   fs.createReadStream(file,{start,end}).on('error',()=>r.destroy()).pipe(r);
  });
 });
 await new Promise((resolve,reject)=>{srv.once('error',reject);srv.listen(0,'127.0.0.1',resolve);});
 return {url:`http://127.0.0.1:${srv.address().port}`,close:()=>new Promise(r=>srv.close(r))};
}
export async function sample(page,t){await page.evaluate(async t=>{renderFrame(t);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));},t);}
export function command(exe,args,options={}){
 const proc=spawn(exe,args,{stdio:['ignore','pipe','pipe'],...options});let log='';
 if(proc.stderr)proc.stderr.on('data',d=>log=(log+d).slice(-12000));
 if(proc.stdout)proc.stdout.on('data',d=>process.stdout.write(d));
 const done=new Promise((resolve,reject)=>{proc.once('error',reject);proc.once('close',(code,signal)=>code===0?resolve():reject(new Error(`${exe} failed (${code??signal}): ${log}`)));});
 done.catch(()=>{});return {proc,done};
}
