import {pages,markup} from './pages.js';
import {buildScene} from './scene.js';
import {drawPage} from './pile.js';
const find=s=>document.querySelector(s), body=document.body;
const panel=find('#panel'),content=find('#content'),status=find('#status'),orbit=find('#orbit');
const audio=find('#audio'),label=find('#audio-label');
const route=()=>{const k=location.pathname.split('/').filter(Boolean)[0]||'home';return Object.hasOwn(pages,k)?k:'home'};
let page=route(),engine,ac,audioOn=false,lastTrigger=null;
function sound(kind,duration=.76){
 if(!ac||!audioOn)return;
 if(ac.state==='suspended')ac.resume();
 // Tiny diegetic mechanical noises. No soundtrack or network assets.
 function tap(offset,duration,frequency,volume,type='sine',end=frequency){
  const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+offset;
  o.type=type;o.frequency.setValueAtTime(frequency,n);o.frequency.exponentialRampToValueAtTime(end,n+duration);
  g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(volume,n+.006);
  g.gain.exponentialRampToValueAtTime(.0001,n+duration);
  o.connect(g).connect(ac.destination);o.start(n);o.stop(n+duration+.01);
 }
 if(kind==='crank'){
  const clicks=Math.round(duration/.076);
  for(let j=0;j<clicks;j++)tap(duration*j/clicks,.056,540-j*15,.038,'triangle',120);
  tap(.015,duration*.68,93,.026,'triangle',30)
 }else if(kind==='roll'){tap(0,.24,287,.057,'triangle',55)}
 else if(kind==='land'){
  tap(0,.22,140,.1,'sine',49);tap(0,1.2,1326,.036);tap(.11,.63,2889,.011)
 }else if(kind==='shine'||kind==='open'){
  tap(0,.8,1041,.023);tap(.016,.43,2325,.011)
 }else tap(0,.20,1250,.013)
}
audio.onclick=()=>{
 try{
  ac??=new (window.AudioContext||window.webkitAudioContext)();
  ac.resume();audioOn=!audioOn;
  audio.setAttribute('aria-pressed',String(audioOn));label.textContent=audioOn?'Sound on':'Sound off';
  sound('shine')
 }catch{label.textContent='Sound unavailable'}
};
let showTimer,hideTimer;
function resetHint(wait=5400){
 clearTimeout(showTimer);clearTimeout(hideTimer);
 orbit.hidden=true;
 if(page!=='home'||document.hidden||!engine)return;
 showTimer=setTimeout(()=>{
   if(page!=='home'||document.hidden)return;
   orbit.hidden=false;
   hideTimer=setTimeout(()=>resetHint(8500),2650);
 },wait)
}
document.addEventListener('visibilitychange',()=>resetHint());

function render(id,drop=false,focus=true){
 const isOpen=id!=='home',wasHome=page==='home';
 if(wasHome&&isOpen)lastTrigger=document.activeElement;
 page=id;resetHint();
 body.classList.toggle('open',isOpen);
 find('#intro').setAttribute('aria-hidden',String(isOpen));
 if(drop) {engine?.finishDrop()}
 else {engine?.setOpen(isOpen)}
 for(const a of document.querySelectorAll('nav a')){
  if(a.dataset.go===(['list','log'].includes(id)?'apps':id))a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current')
 }
 if(isOpen){
   if(!wasHome&&focus&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    panel.animate([{opacity:.25,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'})
   }
   content.innerHTML=markup(id);panel.hidden=false;panel.scrollTop=0;
   const title=find('#page-title');
   let ix=0;
   title.setAttribute('aria-label',pages[id][0]);
   title.replaceChildren();
   for(const word of pages[id][0].split(' ')){
     const part=document.createElement('span');part.style.whiteSpace='nowrap';
     for(const value of word){
       const ch=document.createElement('span');
       ch.textContent=value;ch.style.setProperty('--ix',ix++);part.append(ch)
     }
     title.append(part,' ')
   }
   document.title=pages[id][0]+' — Dear Lumen';
   if(focus)panel.focus({preventScroll:true});
 }else{
   panel.hidden=true;
   document.title='Dear Lumen — Little apps for everyday life';
   if(focus&&!wasHome&&lastTrigger?.isConnected)lastTrigger.focus({preventScroll:true});
 }
}
function enter(id,drop=false){
 if(id!==page)history.pushState({lumen:true},'',id==='home'?'/':'/'+id+'/');
 render(id,drop)
}
window.addEventListener('popstate',()=>render(route()));
document.addEventListener('click',async e=>{
 const a=e.target.closest('[data-go]');
 if(a&&e.button===0&&!e.metaKey&&!e.shiftKey&&!e.ctrlKey&&!e.altKey){
  e.preventDefault();sound('open');enter(a.dataset.go);return;
 }
 if(e.target.id==='copy'){
  const btn=e.target;
  try{await navigator.clipboard.writeText('support@dearlumen.me');btn.textContent='Copied';status.textContent='Email copied'}
  catch{const r=document.createRange();r.selectNodeContents(btn.previousElementSibling);window.getSelection().removeAllRanges();window.getSelection().addRange(r);btn.textContent='Email selected'}
  setTimeout(()=>{btn.textContent='Copy email'},2100)
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){enter('home');return}
 if(e.ctrlKey||e.altKey||e.metaKey||page!=='home')return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();engine?.orbitBy((e.key==='ArrowRight'?1:-1)*Math.PI/2)}
 if((e.key===' '||e.key==='Enter')&&document.activeElement===body){e.preventDefault();engine?.turnDial()}
});
render(page,false,false);

const randomPage=()=>drawPage(page);
buildScene(find('#machine'),find('#sky'),{sound,enter,resetHint,randomPage}).then(x=>{
 engine=x;engine.setOpen(page!=='home');
 resetHint(6500)
}).catch(()=>{
 body.classList.add('static');orbit.hidden=true;
 find('#targets').hidden=true;
 const fallback=document.createElement('button');fallback.className='fallback';fallback.ariaLabel='Draw a random star';
 fallback.innerHTML='<img src="/assets/orb.webp" alt="Star machine">';fallback.onclick=()=>enter(randomPage());
 find('#scene').append(fallback);
});
