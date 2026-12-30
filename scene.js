import {engrave} from './signature.js';
import {makePile,advance,step,rock,breeze} from './pile.js';
import {createStardust} from './stardust.js';
// Model coordinates measured from the top of the glass-and-enamel housing.
// Stars and the ring live in a right-handed system with +z facing the lens.
const {min,max,round,cos,sin,abs,exp,PI}=Math, TAU=PI*2;
const clamp=(n,l=0,h=1)=>min(h,max(l,n)), mix=(a,b,u)=>a+(b-a)*u;
const smooth=(l,h,n)=>{let q=clamp((n-l)/(h-l));return q*q*(3-2*q)};
const fall=(l,h,n)=>clamp((n-l)/(h-l))**2;
const gold='255,184,85',frost='154,200,255';
const colours=[gold,'201,149,255','94,167,255','255,141,117','89,239,195'];
const highlights=['#fff4bd','#f5e2ff','#ddf2ff','#ffe0d5','#dcfff2'];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
export const portrait=matchMedia('(max-aspect-ratio:9/10), (max-width:680px) and (orientation:portrait)');
const img=src=>{let i=new Image();i.src=src;return i.decode().then(()=>i)};
function surface(w,h=w){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
}
function ellipse(c,x,y,rx,ry,col){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
}
function grad(g,stops){for(const [p,c] of stops)g.addColorStop(p,c);return g}
const glowCache=new Map();
function glow(c,x,y,rx,ry,color,power){
 if(rx<390){
  if(power<=.001||rx<=0||ry<=0)return;
  let pic=glowCache.get(color);
  if(!pic){const tmp=surface(192);makeGlow(tmp,96,96,96,96,color,1);pic=tmp.canvas;glowCache.set(color,pic)}
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=min(power,1);c.drawImage(pic,x-rx,y-ry,rx*2,ry*2);c.restore();return;
 }
 makeGlow(c,x,y,rx,ry,color,power)
}
function makeGlow(c,x,y,rx,ry,color,power){
 if(power<=.001||rx<=0||ry<=0)return;
 c.save();c.translate(x,y);c.scale(rx,ry);c.globalCompositeOperation='lighter';
 const r=c.createRadialGradient(0,0,0,0,0,1);
 for(const [t,a] of [[0,1],[.16,.68],[.4,.31],[.7,.073],[1,0]])r.addColorStop(t,'rgba('+color+','+power*a+')');
 c.fillStyle=r;c.fillRect(-1,-1,2,2);c.restore()
}
function gem(c,x,y,s,col,light=gold,shine=true){
 if(shine){glow(c,x,y,s*2.7,s*2.7,light,.28);glow(c,x,y,s*1.8,s*.075,light,.48)}
 c.save();c.translate(x,y);c.scale(s,s);
 c.beginPath();c.moveTo(0,-1);c.bezierCurveTo(.095,-.18,.17,-.10,.81,0);c.bezierCurveTo(.17,.09,.09,.16,0,1);
 c.bezierCurveTo(-.09,.16,-.17,.09,-.81,0);c.bezierCurveTo(-.17,-.10,-.095,-.18,0,-1);
 c.fillStyle=col;c.fill();c.restore()
}
function seed(n){return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}}
const random=seed(482);
function hardware(shell){
 // Separate the crank joint from the still casing. Its handle is lit in world
 // space, so the specular highlight stays up as the grip rotates.
 const c=surface(1024,1536),u=1.536;c.scale(u,u);c.drawImage(shell,0,0,1000/1.5,1000);
 for(let x=258;x<444;x++){
   const y0=649,y1=692;
   c.drawImage(shell,x*u,622*u,u,24*u,x,y0,1,y1-y0);
 }
 engrave(c);
 // Recessed circular mounting plate.
 const x=337,y=671;
 for(const [r,colors] of [[49,['#372021','#b98143','#361704']],[47,['#ffecce','#bc7833','#582502','#ffbc5a']],[44,['#3d1b0d','#faab5c','#582902']],[42,['#fff1cb','#c99059','#4e2814','#bd7c36']],[39,['#eeba79','#985d29','#382017']],[25,['#6e330b','#190f0a']],[23,['#ffe9a8','#95511c','#ffc067']]]){
   const g=c.createLinearGradient(x-7,y-r,x+7,y+r);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));ellipse(c,x,y,r,r,g)
 }

 c.globalCompositeOperation='destination-in';
 c.fillStyle=grad(c.createLinearGradient(0,921,0,999),[[0,'#000'],[1,'#0000']]);c.fillRect(0,0,667,1000);
 return c.canvas
}
function metal(c,x,y,r){
 const g=grad(c.createRadialGradient(x-r*.23,y-r*.56,.04*r,x,y,r),[[0,'#fff'],[.18,'#fff3d7'],[.37,'#ffd297'],[.58,'#bc7432'],[.79,'#6d370f'],[.92,'#a45e22'],[1,'#ffc783']]);
 ellipse(c,x,y,r,r,g);glow(c,x-.2*r,y-.7*r,1.25*r,.83*r,'255,209,153',.17);
}
function crank(c,angle,intensity){
 const x=3.7,y=671;
 c.save();c.translate(x,y);
 glow(c,0,0,135,110,gold,intensity*.26);
 c.save();c.rotate(angle);
 const g=grad(c.createLinearGradient(0,-8,0,9),[[0,'#a2581a'],[.17,'#ffdeab'],[.29,'#fffbe1'],[.48,'#e7a35b'],[.67,'#8d4b16'],[.87,'#6a310e'],[1,'#ffcd80']]);
 c.shadowColor='#0e0301bb';c.shadowBlur=8;c.shadowOffsetY=4;c.fillStyle=g;c.fillRect(-70,-8,145,17);c.restore();
 metal(c,0,0,19);metal(c,-60*cos(angle),-60*sin(angle),14.5);metal(c,83*cos(angle),83*sin(angle),15.5);
 glow(c,83*cos(angle)-3,83*sin(angle)-9,40,38,gold,intensity*.4);
 if(intensity>.2)gem(c,83*cos(angle)-4,83*sin(angle)-10,intensity*13,'#fffbdb');
 c.restore();
}
function atmosphere(canvas,w,h,x,y,u,mobile){
 const c=canvas.getContext('2d');c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
 c.fillStyle='#020513';c.fillRect(0,0,w,h);
 const floor=y+898*u;
 // Analytic penumbra, built once per viewport to avoid quantising a stack
 // of dim translucent beams into visible horizontal stripes.
 const column=surface(500,512),pixels=column.createImageData(500,512);
 for(let row=0;row<512;row++){
   const t=row/511,beam=(85+526*t),intensity=.16*(.14+.86*smooth(0,.69,t))*(1-smooth(.58,.98,t));
   for(let col=0;col<500;col++){
     const dx=abs((col-249.5)*2.6),i=4*(500*row+col);
     const power=intensity*(1-smooth(beam*.25,beam,dx));
     pixels.data[i]=118*power;pixels.data[i+1]=179*power;pixels.data[i+2]=255*power;pixels.data[i+3]=255;
   }
 }
 column.putImageData(pixels,0,0);
 c.save();c.globalCompositeOperation='lighter';c.drawImage(column.canvas,x-650*u,y-170*u,1300*u,floor-y+170*u);c.restore();
 glow(c,x,y+525*u,426*u,402*u,'114,173,255',.52);
 glow(c,x,y+438*u,595*u,215*u,'106,147,251',.23);
 glow(c,x,y+356*u,1040*u,845*u,'22,56,136',.71);
 glow(c,x-130*u,y+371*u,580*u,627*u,'36,82,178',.53);
 glow(c,x+144*u,y+233*u,345*u,500*u,'53,95,171',.26);
 glow(c,x-60*u,y+420*u,380*u,400*u,'187,119,67',.19);
 glow(c,x-115*u,y+753*u,335*u,190*u,'34,70,171',.18);
 glow(c,w*.03,h*.61,w*.51,h*.94,'19,37,82',.30);
 // Wide light pool, contact shadow and broken reflections on a satin floor.
 glow(c,x,floor-38*u,780*u,130*u,'26,81,192',.62);
 glow(c,x,floor-10*u,476*u,71*u,'67,109,186',.7);
 glow(c,x+40*u,floor-4*u,409*u,32*u,'242,155,89',.35);
 c.save();c.translate(x,floor);c.scale(u,u);
 const rng=seed(377);
 for(let i=0;i<2900;i++){
   const xx=(rng()-.5)*1320,yy=(rng()-.49)*202;
   c.fillStyle='rgba(128,171,244,'+(.18*rng()*exp(-(xx*xx/270000+yy*yy/3900)))+')';
   c.fillRect(xx,yy,1+27*rng(),.14+.85*rng())
 }
 c.scale(1,.126);
 const shade=grad(c.createRadialGradient(0,-62,0,0,-62,389),[[0,'#020413'],[.5,'#01020afc'],[.67,'#030611ba'],[1,'#03031000']]);
 c.fillStyle=shade;c.fillRect(-390,-455,780,787);c.restore();
 glow(c,x,floor+17*u,70*u,153*u,'255,174,80',.18);
 for(let j of [-1,1])glow(c,x+j*161*u,floor+26*u,57*u,140*u,'250,164,87',.1);
 // Background stars stay fixed as the pool of light shifts with the machine.
 for(let i=0;i<(mobile?75:155);i++){
  let px=rng()*w,py=rng()*h;
  if(px<0||py<0)continue;
  let z=rng()**4;
  ellipse(c,px,py,.33+z*.74,.33+z*.74,'rgba(204,225,255,'+(.12+rng()*.51)+')');
  if(z>.76)glow(c,px,py,5,5,frost,.2);
 }
}
// Keep the original glass reflections. Tint only the cool midtones of the
// blue glass once, so Privacy has its own colour even on a tiny screen.
function starTextures(source){
 const size=source.width/2,ctx=surface(size);
 ctx.drawImage(source,0,size,size,size,0,0,size,size);
 const pixels=ctx.getImageData(0,0,size,size),p=pixels.data;
 for(let i=0;i<p.length;i+=4){
   const cool=max(0,p[i+2]-p[i]);
   p[i]-=.32*cool;p[i+1]+=.62*cool;p[i+2]-=.21*cool;
 }
 ctx.putImageData(pixels,0,0);
 return {source,size,mint:ctx.canvas}
}
function star(c,atlas,s,x,y,d,a,energy){
 if(d<2)return;
 const {size}=atlas;
 c.save();c.translate(x,y);c.rotate(a);
 glow(c,0,0,d*1.08,d*1.08,colours[s],.205+energy*.17);
 glow(c,0,-.12*d,.74*d,.73*d,colours[s],.07);
 c.globalCompositeOperation='screen';
 const radius=d*.70;
 if(s===4)c.drawImage(atlas.mint,-radius,-radius,radius*2,radius*2);
 else c.drawImage(atlas.source,(s%2)*size,(s>>1)*size,size,size,-radius,-radius,radius*2,radius*2);
 glow(c,0,-.04*d,.55*d,.55*d,colours[s],.058+.11*energy);
 if(energy>.1)gem(c,-.28*d,-.19*d,d*.115*energy,'#fffadd',colours[s]);
 c.restore()
}
// A thin 3D hoop. The join between the far and near arcs is at the tangent
// to the view. One luminous four-pointed star rides this hoop at all times.
function hoop(c,front,yaw,tilt,phase,blink,time){
 const rot=-.325+.025*sin(yaw)+.009*cos(.45*time),sr=sin(rot),cr=cos(rot);
 const point=q=>{
   const z=sin(q)*301,sc=1240/(1240-z);
   const ax=cos(q)*328,ay=sin(q)*(63+tilt*15+4*sin(yaw));
   return {x:sc*(ax*cr-ay*sr),y:350+sc*(ax*sr+ay*cr),z}
 };
 const q0=front?0:PI;
 let pts=Array.from({length:121},(_,j)=>point(q0+j*PI/120));
 c.save();c.beginPath();pts.forEach(({x,y})=>c.lineTo(x,y));
 const g=c.createLinearGradient(-350,0,350,0);
 for(let [p,col] of [[0,'#edb57a'],[.1,'#ffeda2'],[.25,'#bf783a'],[.35,'#fff7dd'],[.55,'#d68f46'],[.72,'#fff9e9'],[.9,'#bb742d'],[1,'#ffe6b6']])g.addColorStop(p,col);
 c.lineJoin='round';c.lineCap='round';c.strokeStyle='#371e0d';c.lineWidth=front?5:3;c.stroke();
 c.strokeStyle=g;c.lineWidth=front?3.75:2.35;c.stroke();
 c.translate(0,-.95);c.lineWidth=1.12;c.strokeStyle='#fff7c8df';c.stroke();c.restore();
 for(let i=0;i<13;i++){
   const p=point(q0+i*.235+.13);glow(c,p.x,p.y,47,29,gold,.045+.05*cos(time+i*2))
 }
 if((sin(phase)>=0)!==front)return;
 if(blink>.001){
   for(let j=1;j<=26;j++){
     const a=phase-j*.022,p=point(a),fade=(1-j/27)**1.6*blink;
     if((p.z>=0)!==front)continue;
     glow(c,p.x,p.y,12,12,gold,.31*fade);
     ellipse(c,p.x,p.y,2.9*fade,2.9*fade,'rgba(255,237,181,'+fade+')')
   }
 }
 const pt=point(phase),{x,y,z}=pt,r=(28+5*sin(1.54*time)+blink*13)*(1+z/1200);
 glow(c,x,y,r*3,r*3,gold,.36);
 c.save();c.translate(x,y);c.rotate(-.18+sin(time*.9)*.15);
 // A fine amber rim separates Lumen from the five paler glass stars.
 gem(c,0,0,r*1.18,'#ae601d');gem(c,0,0,r*1.04,'#fff4b9',gold,false);gem(c,0,0,r*.75,'#fffffa',gold,false);c.restore();
 return pt
}
export async function buildScene(canvas,sky,actions){
 const [casing,lights]=await Promise.all([img('/assets/orb.webp'),img('/assets/lights.webp')]);
 const atlas=starTextures(lights);
 const shell=hardware(casing),stars=makePile(),targets=document.getElementById('targets');
 let boot=!document.body.classList.contains('open')&&!motion.matches;
 let room=boot?0:Number(document.body.classList.contains('open')&&!portrait.matches),carry=0,ready=false,aimed=false;
 let skyWidth,windX,windY;
 const c=canvas.getContext('2d',{alpha:false}),tip=document.getElementById('tip');
 const controls=new Map([...document.querySelectorAll('[data-key]')].map(el=>[el.dataset.key,el]));
 let width,height,ratio,bx,by,scale,mobile,frame,open=false,paused=false;
 let alpha=0,time=0,last=performance.now(),elapsed=0,pressed='',hover='',turn=-1,flash=-1,lastWind=0;
 let target=0,orbit=0,screenX=0,screenY=0,mx=0,my=0,dragging=false,started=null,activeTip='';
 let trail=null,draw=null;
 let needle=0,halo=0,turnSound=0;
 const dust=Array.from({length:88},()=>({x:random(),y:random(),p:random()*TAU,s:random(),k:random()}));
 const dropBits=Array.from({length:74},()=>({n:random(),a:random()*TAU,s:.1+.9*random()}));
 const reduced=()=>motion.matches;
 const mouse=matchMedia('(hover: hover) and (pointer: fine)');
 let followers;
 function trackPointer(e){
   if(e.pointerType!=='mouse'||!mouse.matches||reduced()){
     followers?.leave();
     return
   }
   followers??=createStardust();
   followers.move(e.clientX,e.clientY);
   request()
 }
 function losePointer(){followers?.leave();request()}
 window.addEventListener('pointerout',e=>{if(!e.relatedTarget)losePointer()});
 window.addEventListener('blur',losePointer);
 window.addEventListener('pointerdown',trackPointer,{passive:true});
 mouse.addEventListener('change',losePointer);
 motion.addEventListener('change',losePointer);
 function resize(){
   width=sky.clientWidth;height=sky.clientHeight;mobile=portrait.matches;
   ratio=min(2,window.devicePixelRatio||1,Math.sqrt(3800000/(width*height)));
   canvas.width=round(width*ratio);canvas.height=round(height*ratio);
   skyWidth=mobile?width:width*1.40;
   sky.width=round(skyWidth*ratio);sky.height=canvas.height;
   scale=(mobile?min(width*1.28,height*.856):min(width*.889,height*.862))/1000;
   bx=width*.5;by=height*.483-scale*466;
   atmosphere(sky,skyWidth,height,skyWidth/2,by,scale,mobile);
   if(!frame)request();
 }
 function request(){if(!frame&&!paused){if(performance.now()-last>250)last=performance.now();frame=requestAnimationFrame(render)}}
 function coord(id,x,y,d,h=d,z=2){
   const el=controls.get(id);
   const left=cx+x*u,top=cy+y*u;
   el.style.transform='translate3d('+left.toFixed(1)+'px,'+top.toFixed(1)+'px,0) translate(-50%,-50%)';
   const dim=max(38,round(d*u)),high=max(38,round(h*u));
   if(el._dim!==dim){el.style.width=dim+'px';el._dim=dim}
   if(el._high!==high){el.style.height=high+'px';el._high=high}
   if(el._depth!==z){el.style.zIndex=z;el._depth=z}
   if(id===hover&&turn<0&&id!=='lumen'&&id!=='dial'&&ready){
     const label=stars.find(s=>s.id===id).name;
     if(activeTip!==label){activeTip=label;tip.textContent=label;tip.classList.add('on')}
     tip.style.left=clamp(left,76,width-76)+'px';tip.style.top=clamp(top-h*u*.55-9,86,height-30)+'px';tip.style.zIndex=520
   }
 }
 function hoverKey(key){
   if(hover!==key) {
     hover=key;activeTip='';tip.textContent='';tip.classList.remove('on');
     if(key&&turn<0)actions.sound('touch');
     request()
   }
 }
 function wind(px,py,force){
  if(reduced()||turn>=0||!ready||!u)return;
  breeze(stars,(px-cx)/u,(py-cy)/u,force)
 }
 function turnDial(selected){
  if(turn>=0||mobile&&open)return;
  const id=selected||actions.randomPage();
  if(reduced()){actions.sound('open');actions.enter(id);return}
  // Decide once. A direct pick starts falling just after the first click
  // of the ratchet. A blind draw waits for the handle to turn.
  draw={piece:stars.find(s=>s.id===id),start:selected ? .08 : .73,crank:selected ? .51 : .76};
  turn=0;turnSound=0;trail=null;actions.resetHint();
  hoverKey('');actions.sound('crank',draw.crank);request()
 }
 function cancel(){trail=null;draw=null;turn=-1;flash=-1;hoverKey('');request()}
 function press(key){
  if(turn>=0)return;
  if(key==='dial')turnDial();
  else if(key==='lumen'){actions.resetHint();if(flash<0){flash=0;actions.sound('shine');request()}}
  else turnDial(key)
 }
 function trace(x,y,key,colour){
   if(reduced())return;
   const anchor=document.querySelector('nav [data-go="'+(['list','log'].includes(key)?'apps':key)+'"]');
   if(!anchor)return;
   const r=anchor.getBoundingClientRect();
   trail={x,y,toX:r.left+r.width/2,toY:r.bottom-4,age:0,colour};request()
 }
 function setOpen(value){
   open=value;if(open)boot=false;cancel();
   for(const el of controls.values())el.disabled=mobile&&open
 }
 function orbitBy(delta){
   if(turn>=0||mobile&&open)return;
   actions.resetHint();
   if(reduced())return;
   target=orbit+clamp(target-orbit+delta,-TAU,TAU);
   rock(stars,delta*64);request()
 }
 for(const [key,el] of controls){
   el.addEventListener('pointerenter',e=>{if(aimed&&e.pointerType!=='touch')hoverKey(key)});
   el.addEventListener('pointerleave',()=>{if(key===hover)hoverKey('')});
   el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))hoverKey(key)});
   el.addEventListener('blur',()=>hoverKey(''));
   el.addEventListener('click',e=>{if(!dragging||e.detail===0)press(key)});
 }
 const scene=canvas.parentNode;
 scene.addEventListener('pointerdown',e=>{
  dragging=false;started={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY};
  pressed=e.target.dataset.key||'';wind(e.clientX,e.clientY,60);actions.resetHint();
 });
 window.addEventListener('pointermove',e=>{
  trackPointer(e);
  if(open&&mobile)return;
  let dx=e.clientX,dy=e.clientY;
  mx=clamp(dx/width*2-1,-1,1);my=clamp(dy/height*2-1,-1,1);
  if(started){
   const ax=dx-started.lastX,ay=dy-started.lastY;
   if(Math.hypot(dx-started.x,dy-started.y)>9)dragging=true;
   if(dragging&&pressed!=='dial')orbitBy((abs(ax)>abs(ay)?ax:-ay)*.009);
   started.lastX=dx;started.lastY=dy
  }

  const moved=windX===undefined?18:Math.hypot(dx-windX,dy-windY);
  if(moved>0){
    aimed=true;
    if(!started&&e.pointerType!=='touch'&&e.target?.dataset?.key)hoverKey(e.target.dataset.key);
    if(e.timeStamp-lastWind>=7){
      wind(dx,dy,min(56,10+1.32*moved));windX=dx;windY=dy;lastWind=e.timeStamp
    }
  }
 },{passive:true});
 const release=e=>{
  if(dragging&&pressed==='dial'&&e.type==='pointerup')turnDial();
  started=null;pressed='';request()
 };
 window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
 document.addEventListener('wheel',e=>{
   if(e.ctrlKey||e.target.closest('#panel'))return;
   if(!e.deltaY&&!e.deltaX)return;
   const delta=abs(e.deltaX)>abs(e.deltaY)?e.deltaX:e.deltaY;
   orbitBy(clamp(delta*(e.deltaMode?.125:.0057),-.8,.8))
 },{passive:true});
 document.addEventListener('visibilitychange',()=>{
  paused=document.hidden;
  if(paused)followers?.leave();
  else {last=performance.now();request()}
 });
 function particles(){
   for(let p of dust){
    const a=.5+.5*sin(p.p+time*p.s),t=p.p+time*.13;
    const x=width*p.x+14*cos(t)*p.s-17*screenX*p.s,y=height*p.y+22*sin(t)*p.s-14*screenY*p.s;
    if(abs(x-cx)<190*scale&&y>by+555*scale&&y<by+900*scale)continue;
    if(open&&!mobile&&x<width*.46&&y>height*.18&&y<height*.82)continue;
    const clr=p.k>.54?frost:gold;
    if(p.k<.11&&p.s>.48)glow(c,x,y,p.s*16,p.s*16,clr,.19*a);
    else{
     c.globalAlpha=.2+.65*a;
     if(p.s>.92)gem(c,x,y,(2.4+p.k*3.5)*(.65+a),'#ffefd5',clr);
     else{ellipse(c,x,y,.5+p.s,.5+p.s,'rgba('+clr+',.75)');if(p.s>.55)glow(c,x,y,p.s*8,p.s*8,clr,.35)}
    }
   }
   c.globalAlpha=1
 }
 let cx,cy,u,firstFrame=true;
 function render(now){
   frame=0;
   const realDt=firstFrame?0:max(0,(now-last)/1000),dt=min(.065,realDt);last=now;firstFrame=false;
   const still=reduced();
   elapsed+=realDt;if(!still)time+=min(realDt,.12);
   const t=time;
   screenX=mix(screenX,still?0:mx,1-exp(-dt*4));
   screenY=mix(screenY,still?0:my,1-exp(-dt*4));
   if(abs(orbit)>TAU*2){
      const full=Math.trunc(orbit/TAU)*TAU;orbit-=full;target-=full;
   }

   orbit=mix(orbit,target,still?1:1-exp(-min(realDt,.125)*4.8));
   const speed=abs(target-orbit);
   const theta=orbit;
   const dropTime=draw?turn-draw.start:-1;
   const intro=boot&&!still;
   const clock=intro?elapsed:4;
   const back=smooth(.50,.565,clock);
   const kick=back*(1-smooth(.58,1.00,clock));
   alpha=smooth(.545,.83,clock);
   const needRoom=Number(open&&!mobile);
   room=still?needRoom:mix(room,needRoom,1-exp(-min(.13,realDt)*5.5));
   if(abs(room-needRoom)<.0003)room=needRoom;
   u=scale;cx=bx+width*.189*room;cy=by;
   c.setTransform(ratio,0,0,ratio,0,0);
   c.globalAlpha=1;c.fillStyle='#020411';c.fillRect(0,0,width,height);
   if(back>0){
     c.globalAlpha=back;c.drawImage(sky,cx-skyWidth/2,0,skyWidth,height);c.globalAlpha=1;
   }
   particles();
   if(kick>.001){
     glow(c,cx,cy+454*u,610*u,544*u,'153,202,255',.86*kick);
     glow(c,cx,cy+691*u,800*u,64*u,'150,222,255',.29*kick);
   }
   if(alpha<=0){request();return}
   if(!ready&&alpha>.67){ready=true;targets.classList.add('ready')}
   if(clock>=3.08)boot=false;
   c.translate(cx,cy);c.scale(u,u);
   const lap=smooth(.79,3.01,clock);
   const flashPower=flash<0?sin(PI*lap)*.94:sin(PI*clamp(flash/1.35));
   const tilt=screenY*.22;
   // The first light makes exactly one circuit, finishing beside the sphere.
   const phase=.62+TAU*lap+sin(max(0,t-3.01)*.36)*.09+orbit+(flash<0?0:TAU*smooth(0,1.28,flash));
   c.globalAlpha=alpha;
   let guard=hoop(c,false,theta,tilt,phase,flashPower,t);c.globalAlpha=1;
   c.save();
   // Darken the interior and mask the opaque housing against the pool of light.
   c.fillStyle='rgba(0,1,9,'+(.79*alpha)+')';
   c.beginPath();
   c.moveTo(-139,548);c.lineTo(139,548);c.bezierCurveTo(191,624,181,788,219,837);
   c.lineTo(229,873);c.quadraticCurveTo(0,911,-232,874);c.lineTo(-219,837);
   c.bezierCurveTo(-181,788,-191,624,-139,548);c.fill();
   ellipse(c,0,351,226,221,'rgba(1,6,20,'+(.55*alpha)+')');
   ellipse(c,0,137,122,43,'rgba(0,3,12,'+(.68*alpha)+')');
   c.globalCompositeOperation='screen';
   // Cast the studio key from above on the first visit.
   c.globalAlpha=alpha;
   c.drawImage(shell,-1000/3,0,2000/3,1000);
   c.restore();
   c.save();c.beginPath();c.arc(0,352,222,0,TAU);c.clip();c.beginPath();c.rect(-230,171,460,357);c.clip();
   ellipse(c,0,351,225,225,'rgba(3,8,26,'+(.71-.28*alpha)+')');

   c.globalAlpha=alpha;
   const focusPoint=sin(t*.38)*16+screenX*37+sin(theta)*18;
   glow(c,focusPoint,435,235,206,'90,137,251',.25*alpha);
   glow(c,-35,512,214,60,'255,171,106',.37*alpha);

   // Integrate at 120 Hz. The five stars stay in contact with the bowl
   // even when the frame rate changes. No idle oscillators on the contents.
   carry=still?0:min(.11,carry+realDt);
   while(carry>=step){advance(stars);carry-=step}
   // Draw the chosen piece in front as it rises free of its neighbours.
   const front=dropTime>=0&&dropTime<.45?draw.piece:null;
   for(const s of [...stars].sort((a,b)=>a===front?1:b===front?-1:a.z-b.z)){
    const dropping=draw?.piece===s;
    const pull=dropping?smooth(.065,.44,dropTime):0;
    const lift=dropping?sin(PI*smooth(0,.24,dropTime)):0;
    const refill=dropping?smooth(.86,1.19,dropTime):0;
    s.hover=mix(s.hover,hover===s.id?1:0,1-exp(-dt*9));
    const v={x:refill?s.x:mix(s.x,0,pull),
      y:refill?s.y-24*(1-refill):mix(s.y,554,pull*pull)-22*lift,
      d:s.d*(refill ? .6+.4*refill : 1+.09*lift-.56*pull),
      angle:s.a+s.roll+(refill?-.32*(1-refill):pull*.67)};
    const visible=dropping?1-smooth(.31,.44,dropTime)+refill:1;
    const light=smooth(.57+s.z*.017,.97+s.z*.015,clock);
    s.view=v;
    c.save();
    c.globalAlpha=visible*light;
    if(s.y>420)glow(c,v.x*.76,516,75,13,colours[s.colour],.17*visible);
    star(c,atlas,s.colour,v.x,v.y,v.d,v.angle,s.hover+(s===front ? .5+.7*lift : 0));
    c.restore();
    coord(s.id,s.x,s.y,s.d*.85,s.d*.85,300+s.z);
   }
   // Sweep a soft secondary studio reflection over the sphere as the pointer moves.
   c.save();c.translate(focusPoint,0);c.rotate(.06*screenX);
   const g=grad(c.createLinearGradient(-134,180,44,325),[[0,'#accbff00'],[.33,'#b5ddff15'],[.59,'#ffffff00'],[1,'#fff0']]);
   c.fillStyle=g;c.fillRect(-310,90,630,498);c.restore();c.restore();
   c.globalAlpha=alpha;
   for(let k=0;k<26;k++){
    let a=k*2.4,r=63+sin(k*35.24)*120;
    let x=r*sin(a+.03*t),y=350+r*cos(a+.03*t);
    let l=.54+.52*sin(k*3.79+t*.98);
    if(k%5===0)gem(c,x,y,1.2+4*abs(l),'#ffffe8');
    else ellipse(c,x,y,1,1,'rgba(255,225,155,'+l+')')
   }
   // The handle catches the spotlight without a text prompt.
   halo=mix(halo,hover==='dial'?1:0,1-exp(-dt*7));
   const pulse=still?0:(.5+.5*cos(3*t))**5;
   needle=draw?TAU*smooth(0,draw.crank,turn)+.12*sin(PI*clamp((turn-draw.crank)*6)):0;
   c.save();c.globalAlpha=alpha;
   if(!still)needle+=.051*sin(time*4)*halo;
   crank(c,needle,draw?1:halo*.9+pulse*.64);c.restore();
   coord('dial',7,671,202,110,5);
   c.globalAlpha=alpha;guard=hoop(c,true,theta,tilt,phase,flashPower,t)||guard;c.globalAlpha=1;
   // Keep the underlying pages clickable even if the orbit stops above one.
   if(guard)coord('lumen',guard.x,guard.y,75,75,1);
   if(flash>=0){
    if(!still)for(let p of dropBits){
     let j=clamp(flash*1.1-p.n*.3),q=phase-p.s*.55;
     let x=(cos(q)*310+sin(q)*100)*(1-j)+guard.x*j;
     c.globalAlpha=sin(PI*j);ellipse(c,x+cos(p.a)*42*j,guard.y+sin(p.a)*39*j,1.9,1.9,'#ffdfa0');
    }
    c.globalAlpha=1;flash+=min(realDt,.1);if(flash>1.37)flash=-1
   }
   if(draw){
     const {id,colour}=draw.piece,tint=colours[colour];
     const shimmer=smooth(.28,.57,dropTime)*(1-smooth(.91,1.21,dropTime));
     glow(c,0,803,198,130,tint,.46*shimmer);
     if(shimmer>.01){
       const land=clamp((dropTime-.62)*3.5);
       const y=686+fall(.37,.62,dropTime)*104-32*sin(land*PI)*(1-land);
       c.save();c.globalAlpha=shimmer;
       c.beginPath();c.roundRect(-93,735,190,106,[50,50,8,8]);c.clip();
       glow(c,0,835,87,12,tint,.72*land);
       star(c,atlas,colour,0,y,94,mix(-.55,.15,land),1.1);c.restore();
       for(let p of dropBits){
         const j=clamp((dropTime-.60)*2.15-p.n*.24);
         if(j<=0||j===1)continue;
         c.globalAlpha=sin(j*PI);
         const x=cos(p.a)*p.s*(40+170*j);
         const by=796+sin(p.a)*p.s*156*j-120*j+64*j*j;
         gem(c,x,by,1+p.n*3,highlights[colour],tint)
       }
       c.globalAlpha=1
     }
     if(turnSound===0&&dropTime>=.36){if(!still)rock(stars,36);actions.sound('roll');turnSound=1}
     if(turnSound===1&&dropTime>=.62){actions.sound('land');turnSound=2}
     if(turnSound===2&&dropTime>=.91){turnSound=3;actions.enter(id,true);trace(cx,cy+u*788,id,colour)}
     turn+=min(realDt,.15)*(still?7:1);
     if(dropTime>=1.21){turn=-1;draw=null}
   }
   if(trail){
     const {x,y,toX,toY,age,colour}=trail;
     const left=toX<x;
     c.setTransform(ratio,0,0,ratio,0,0);
     for(let i=28;i>=0;i--){
       const l=clamp((age-i*.009)/.61),t=smooth(0,1,l);
       const px=mix(x,toX,t)+(left?-1:1)*sin(PI*t)*min(117,width*.095);
       const py=mix(y,toY,t)-sin(t*PI)*height*.064;
       c.globalAlpha=clamp(1-i/29)*clamp(sin(PI*l)*3.5);
       if(!i)gem(c,px,py,16,highlights[colour],colours[colour]);
       else {ellipse(c,px,py,1.36,1.36,highlights[colour]);glow(c,px,py,8,8,colours[colour],.3)}
     }
     c.globalAlpha=1;trail.age+=realDt;
     if(age>.94)trail=null
   }
   // Reuse the scene's canvas, clock and cached glow textures. Page text,
   // tooltips and the actual cursor always sit in front of the stardust.
   if(!still&&followers?.active){
     followers.update(elapsed,realDt);
     c.setTransform(ratio,0,0,ratio,0,0);
     for(const s of followers.sparks){
       const {left:x,top:y,radius:r,light}=s;
       if(r<.1)continue;
       c.globalAlpha=s.alpha*(open&&(mobile||x<width*.49) ? .5 : 1);
       if(s.pop>.02)glow(c,x,y,26*s.pop,22*s.pop,light,.45*s.pop);
       gem(c,x,y,r,s.core,light);
       ellipse(c,x,y,min(1.1,r*.3),min(1.1,r*.3),s.core);
     }
     c.globalAlpha=1
   }
   if((!still&&(!mobile||!open||followers?.active))||turn>=0||flash>=0||speed>.02||boot||room!==needRoom||trail)request()
 }
 window.addEventListener('resize',()=>{resize();for(const el of controls.values())el.disabled=mobile&&open});
 resize();
 return {cancel,setOpen,turnDial,orbitBy,finishDrop(){open=true;boot=false;for(const el of controls.values())el.disabled=mobile}}
}
