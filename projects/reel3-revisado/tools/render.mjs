// node tools/render.mjs [fps=30] [maxSeconds]; REEL_WORKERS=2, REEL_CHROMIUM=/path/to/chromium
import fs from 'node:fs/promises';import path from 'node:path';import {once} from 'node:events';
import {browser,server,sample,command,root} from './common.mjs';
const FPS=Number(process.argv[2]||30),LIM=Number(process.argv[3]||0),WORKERS=Number(process.env.REEL_WORKERS||2);
if(!(FPS>0&&FPS<=60&&WORKERS>=1&&WORKERS<=4))throw new Error('FPS must be 1-60; REEL_WORKERS must be 1-4.');
const build=path.join(root,'build');await fs.mkdir(build,{recursive:true});
let b,s;const running=new Set();
try{
 s=await server();b=await browser();const probe=await b.newPage({viewport:{width:1080,height:1920}});
 await probe.goto(s.url+'/?render=1');await probe.waitForFunction(()=>window.__ready);
 const meta=await probe.evaluate(()=>({duration:DURATION,cues:getCues()}));await probe.close();
 await fs.writeFile(path.join(build,'cues.json'),JSON.stringify(meta.cues));await fs.writeFile(path.join(build,'meta.json'),JSON.stringify({duration:meta.duration}));
 await command('python3',['-I',path.join(root,'tools/mix.py')]).done;
 const duration=Math.min(LIM||meta.duration,meta.duration),total=Math.round(duration*FPS),parts=[];let completed=0;
 console.log(`Rendering ${total} frames @ ${FPS} fps; ${WORKERS} workers; ${duration}s`);
 await Promise.all(Array.from({length:WORKERS},async(_,worker)=>{
  const start=Math.floor(total*worker/WORKERS),end=Math.floor(total*(worker+1)/WORKERS),part=path.join(build,`part-${worker}.mp4`);parts[worker]=part;
  const page=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(s.url+'/?render=1');await page.waitForFunction(()=>window.__ready);
  const {proc,done}=command('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','pipe:0','-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-an','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-threads','2',part],{stdio:['pipe','ignore','pipe']});running.add(proc);
  for(let frame=start;frame<end;frame++){
   await sample(page,frame/FPS);
   const image=await page.screenshot({type:'jpeg',quality:98});
   if(!proc.stdin.write(image))await once(proc.stdin,'drain');
   completed++;if(completed%120===0)console.log(`${completed}/${total} (${Math.round(completed/total*100)}%)`);
  }
  proc.stdin.end();await done;running.delete(proc);await page.close();
  if(errors.length)throw new Error(errors.join('\n'));
 }));
 const list=path.join(build,'concat.txt');await fs.writeFile(list,parts.map(p=>`file '${p.replaceAll("'","'\\''")}'`).join('\n')+'\n');
 const out=path.join(build,'reel-revisado.mp4');
 await command('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',list,'-i',path.join(root,'assets/mix.m4a'),'-map','0:v:0','-map','1:a:0','-c','copy','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-t',String(duration),'-movflags','+faststart+write_colr',out]).done;
 for(const p of parts)await fs.unlink(p);await fs.unlink(list);
 console.log('OK -> '+out);
}finally{for(const p of running)p.kill('SIGTERM');if(b)await b.close();if(s)await s.close();}
