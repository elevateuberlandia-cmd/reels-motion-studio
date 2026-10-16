import fs from 'node:fs/promises';import path from 'node:path';
import {browser,server,command,root} from './common.mjs';
let b,s;
try{
 await fs.mkdir(path.join(root,'build'),{recursive:true});s=await server();b=await browser();
 const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto(s.url+'/?render=1');await p.waitForFunction(()=>window.__ready);
 const meta=await p.evaluate(()=>({duration:DURATION,cues:getCues()}));
 await fs.writeFile(path.join(root,'build/cues.json'),JSON.stringify(meta.cues));await fs.writeFile(path.join(root,'build/meta.json'),JSON.stringify({duration:meta.duration}));
 await command('python3',['-I',path.join(root,'tools/mix.py')]).done;
}finally{if(b)await b.close();if(s)await s.close();}
