/* PLAYER — prévia da mesma mixagem usada na exportação. */
const params=new URLSearchParams(location.search),RENDER=params.has('render');
if(RENDER)document.body.classList.add('render');
const $=id=>document.getElementById(id),stage=$('stage'),seek=$('seek'),safe=$('safe');
function fit(){
  if(RENDER){stage.style.transform='none';stage.style.left='0';stage.style.top='0';return;}
  const vw=innerWidth,vh=Math.max(1,innerHeight-86),s=Math.min(vw/1080,vh/1920);
  stage.style.transform=`scale(${s})`;stage.style.left=(vw-1080*s)/2+'px';stage.style.top=(vh-1920*s)/2+'px';
}
addEventListener('resize',fit);fit();
[['topo / perfil',0,0,1080,220],['legenda / UI inferior',0,1560,1080,360],['botões',960,1100,120,460]].forEach(([n,x,y,w,hh])=>{
  const d=document.createElement('div');d.textContent=n;Object.assign(d.style,{left:x+'px',top:y+'px',width:w+'px',height:hh+'px'});safe.appendChild(d);
});
let t=0,playing=false,loading=false,lastDraw=-1;
const audio=RENDER?null:new Audio('build/mix.wav');
if(audio)audio.preload='metadata';
function pause(){if(audio)audio.pause();playing=false;$('play').textContent='▶ Play';$('play').classList.remove('on');}
async function play(){
  if(loading||!audio)return;
  loading=true;$('play').disabled=true;
  try{
    if(t>=DURATION-.04)t=0;
    audio.currentTime=t;await audio.play();playing=true;
    $('play').textContent='❚❚ Pausar';$('play').classList.add('on');$('status').textContent='';
  }catch(e){pause();$('status').textContent='Áudio indisponível. Gere a mixagem com npm run audio e recarregue.';}
  finally{loading=false;$('play').disabled=false;}
}
function setTime(value){t=clamp(Number(value)||0,0,DURATION);if(audio)audio.currentTime=t;lastDraw=-1;}
function loop(){
  if(playing)t=clamp(audio.currentTime,0,DURATION);
  if(t!==lastDraw){renderFrame(t);seek.value=t;$('time').textContent=t.toFixed(2)+' / '+DURATION.toFixed(2);lastDraw=t;}
  requestAnimationFrame(loop);
}
async function boot(){
  await Promise.all(['900 20px "Display"','800 20px "Display"','700 20px "Sans"','800 20px "Sans"','italic 500 20px "Serif"'].map(f=>document.fonts.load(f)));
  await document.fonts.ready;initEngine();renderFrame(0);
  window.getCues=()=>CUES;window.DURATION=DURATION;window.__ready=true;
  if(RENDER)return;
  seek.max=DURATION;
  $('play').onclick=()=>playing?pause():play();
  $('safeBtn').onclick=e=>{const on=safe.classList.toggle('on');e.target.setAttribute('aria-pressed',on);e.target.classList.toggle('on',on);};
  seek.oninput=()=>setTime(seek.value);
  SCENES.forEach(sc=>{const b=document.createElement('button');b.textContent=sc.a.toFixed(1)+'s '+sc.id;b.onclick=()=>setTime(sc.a+.01);$('chips').appendChild(b);});
  audio.onended=()=>{t=DURATION;pause();lastDraw=-1;};
  audio.onerror=()=>{$('status').textContent='A mixagem não foi encontrada. Execute npm run audio e recarregue.';};
  addEventListener('keydown',e=>{
    if(e.target instanceof HTMLInputElement||e.target instanceof HTMLButtonElement)return;
    if(e.code==='Space'){e.preventDefault();playing?pause():play();}
    if(e.code==='ArrowRight'){e.preventDefault();setTime(t+1);}
    if(e.code==='ArrowLeft'){e.preventDefault();setTime(t-1);}
  });
  if(params.has('t'))setTime(params.get('t'));
  loop();
}
boot().catch(e=>{console.error(e);$('status').textContent='Não foi possível inicializar a prévia.';});
