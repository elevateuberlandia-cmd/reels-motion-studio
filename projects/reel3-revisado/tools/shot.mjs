// node tools/shot.mjs <output directory> t1 t2 ...
import fs from 'node:fs/promises';import path from 'node:path';
import {browser,server,sample} from './common.mjs';
const out=process.argv[2];const times=process.argv.slice(3).map(Number);
if(!out||!times.length||times.some(t=>!Number.isFinite(t)||t<0))throw new Error('Usage: node tools/shot.mjs <output directory> t1 t2 ...');
let b,s;
try{
 s=await server();b=await browser();await fs.mkdir(out,{recursive:true});
 const p=await b.newPage({viewport:{width:1080,height:1920}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(s.url+'/?render=1');await p.waitForFunction(()=>window.__ready);
 for(const t of times){await sample(p,t);await p.screenshot({path:path.join(out,`t${t.toFixed(2)}.png`)});}
 if(errors.length)throw new Error(errors.join('\n'));
 console.log(`Captured ${times.length} frames in ${out}`);
}finally{if(b)await b.close();if(s)await s.close();}
