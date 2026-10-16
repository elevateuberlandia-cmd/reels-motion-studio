// Mesma captura quadro a quadro do projeto original, com PNG lossless,
// navegador configurável, erros fatais, cores BT.709 e master de áudio único.
// npm run render -- [fps=30] [maxSeconds] — trecho escreve reel-preview.mp4.
import fs from 'node:fs';
import path from 'node:path';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {ROOT,launchBrowser,serve,readyPage,renderAt,capturePng} from './runtime.mjs';
const fps=Number(process.argv[2]||30),limit=Number(process.argv[3]||0);
if(!Number.isFinite(fps)||fps<1||fps>60||!Number.isFinite(limit)||limit<0)throw new Error('FPS ou duração inválidos.');
const workers=Number(process.env.RENDER_WORKERS||2);
if(!Number.isInteger(workers)||workers<1||workers>4)throw new Error('RENDER_WORKERS deve estar entre 1 e 4.');
execFileSync(process.execPath,[path.join(ROOT,'tools/audio.mjs')],{stdio:'inherit'});
// Cada execução possui seu próprio intermediário. Uma renderização cancelada
// nunca pode reposicionar o mdat de outra durante a finalização do MP4.
const job=fs.mkdtempSync(path.join(ROOT,'build','.render-'));
function checkedFFmpeg(args) {
  try {execFileSync('ffmpeg',args,{stdio:['ignore','pipe','pipe'],maxBuffer:4*1024*1024});}
  catch(e){throw new Error('FFmpeg: '+(e.stderr?.toString().split('\n').slice(0,10).join('\n')||e.message));}
}
let browser,host,encoder;
try{
  host=await serve();browser=await launchBrowser();
  const pages=await Promise.all(Array.from({length:workers},()=>readyPage(browser,host.url)));
  const duration=await pages[0].page.evaluate(()=>DURATION);
  const seconds=limit?Math.min(limit,duration):duration,total=Math.round(seconds*fps);
  if(total<1)throw new Error('Duração menor que um quadro.');
  const video=path.join(job,'video.mp4');
  encoder=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(fps),'-c:v','png','-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','medium','-crf','17','-threads','2','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv',video],{stdio:['pipe','inherit','inherit']});
  let failure;
  const finished=new Promise(resolve=>{encoder.once('error',e=>{failure=e;resolve();});encoder.once('close',code=>{if(code!==0)failure=new Error(`FFmpeg encerrou com código ${code}`);resolve();});});
  encoder.stdin.on('error',e=>{failure=e;});
  const started=Date.now();
  for(let i=0;i<total;i+=workers){
    if(failure)throw failure;
    const count=Math.min(workers,total-i);
    const shots=await Promise.all(pages.slice(0,count).map(async({page,errors},k)=>{
      await renderAt(page,(i+k)/fps);
      const png=await capturePng(page);
      if(errors.length)throw new Error(errors.join('\n'));
      return png;
    }));
    for(const png of shots){
      if(failure)throw failure;
      if(!encoder.stdin.write(png))await once(encoder.stdin,'drain');
    }
    if(i%120===0)console.log(`Quadro ${i}/${total} · ${((Date.now()-started)/1000).toFixed(0)}s`);
  }
  encoder.stdin.end();await finished;if(failure)throw failure;
  const output=path.join(ROOT,'build',limit?'reel-preview.mp4':'reel.mp4');
  const pending=path.join(job,'reel.mp4');
  checkedFFmpeg(['-y','-v','error','-xerror','-i',video,'-i',path.join(ROOT,'build/mix.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','192k','-ar','48000','-t',String(total/fps),'-movflags','+faststart',pending]);
  checkedFFmpeg(['-v','error','-xerror','-i',pending,'-f','null','-']);
  const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',pending]));
  const stream=probe.streams.find(s=>s.codec_type==='video');
  if(Number(stream.nb_frames)!==total)throw new Error(`Exportação incompleta: ${stream.nb_frames}/${total} quadros.`);
  if(!['color_space','color_primaries','color_transfer'].every(k=>stream[k]==='bt709'))throw new Error('Sinalização BT.709 incompleta.');
  fs.renameSync(pending,output); // Só expõe a entrega depois de validar todos os quadros.
  fs.writeFileSync(path.join(ROOT,'build/render.json'),JSON.stringify({fps,frames:total,duration:total/fps,resolution:[1080,1920],color:'bt709',audio:'mix.wav',output:path.basename(output)},null,2)+'\n');
  console.log('OK → '+output);
  fs.rmSync(job,{recursive:true,force:true});
}catch(e){encoder?.kill('SIGTERM');throw e;}
finally{await browser?.close();await host?.close();}
