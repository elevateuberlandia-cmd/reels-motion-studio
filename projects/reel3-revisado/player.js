/* Preview and exported MP4 share the exact same AAC mix. Audio is the master clock. */
const params = new URLSearchParams(location.search), RENDER = params.has('render');
if (RENDER) document.body.classList.add('render');
const stage = document.getElementById('stage');
function fit() {
  if (RENDER) { stage.style.transform = 'none'; return; }
  const vw=innerWidth,vh=innerHeight-86,s=Math.min(vw/1080,vh/1920);
  stage.style.transform=`scale(${s})`;stage.style.left=((vw-1080*s)/2)+'px';stage.style.top=((vh-1920*s)/2)+'px';
}
addEventListener('resize',fit);fit();
const safe=document.getElementById('safe');
[['topo (perfil/UI)',0,0,1080,220],['legenda/UI inferior',0,1560,1080,360],['botões',960,1100,120,460]].forEach(([n,x,y,w,hh])=>{
 const d=document.createElement('div');d.textContent=n;Object.assign(d.style,{left:x+'px',top:y+'px',width:w+'px',height:hh+'px'});safe.appendChild(d);
});
let t=0,playing=false,starting=false;
const $=id=>document.getElementById(id),seek=$('seek');
const mix=new Audio('assets/mix.m4a');mix.preload='auto';
function paint(){renderFrame(t);seek.value=t;$('time').textContent=t.toFixed(2)+' / '+DURATION.toFixed(2);}
function pause(){playing=false;mix.pause();$('play').textContent='▶ Play';$('play').classList.remove('on');}
async function metadataReady(){
 if(mix.readyState>=1&&Number.isFinite(mix.duration))return;
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>finish(new Error('Tempo excedido ao carregar a mixagem')),15000);
  const finish=error=>{clearTimeout(timer);mix.removeEventListener('loadedmetadata',ok);mix.removeEventListener('error',bad);error?reject(error):resolve();};
  const ok=()=>finish(),bad=()=>finish(new Error('Falha ao carregar assets/mix.m4a'));
  mix.addEventListener('loadedmetadata',ok,{once:true});mix.addEventListener('error',bad,{once:true});mix.load();
 });
}
async function play(){
 if(starting||playing)return;starting=true;
 try{
  await metadataReady();
  if(t>=DURATION-.01)t=0;
  mix.currentTime=t;await mix.play();playing=true;
  $('play').textContent='❚❚ Pausar';$('play').classList.add('on');
 }catch(e){console.error('Não foi possível reproduzir assets/mix.m4a',e);pause();}
 finally{starting=false;}
}
function setTime(value){t=clamp(Number(value),0,DURATION);if(!RENDER&&mix.readyState>=1)mix.currentTime=t;paint();}
mix.addEventListener('ended',()=>{t=DURATION;pause();paint();});
function loop(){if(playing)t=Math.min(mix.currentTime,DURATION);paint();requestAnimationFrame(loop);}
async function boot(){
 await Promise.all(['900 20px Display','800 20px Display','700 20px Sans','800 20px Sans','italic 500 20px Serif'].map(f=>document.fonts.load(f)));
 await document.fonts.ready;initEngine();renderFrame(0);
 window.getCues=()=>CUES;window.DURATION=DURATION;
 window.REEL={seek:setTime,play,pause,audio:mix,get time(){return t;}};
 window.__ready=true;
 if(!RENDER){
  $('play').onclick=()=>playing?pause():play();
  $('safeBtn').onclick=e=>{safe.classList.toggle('on');e.target.classList.toggle('on');};
  seek.oninput=()=>setTime(seek.value);
  SCENES.forEach(sc=>{const b=document.createElement('button');b.textContent=sc.a.toFixed(1)+'s '+sc.id;b.onclick=()=>setTime(sc.a+.01);$('chips').appendChild(b);});
  addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();playing?pause():play();}if(e.key.toLowerCase()==='r'){pause();setTime(0);play();}});
  if(params.has('t'))t=clamp(+params.get('t'),0,DURATION);loop();
 }
}
boot().catch(console.error);
