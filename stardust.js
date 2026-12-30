// Times are seconds, coordinates are CSS pixels. Sampling happens once per
// frame, independent of how many events the mouse sends.
export const maxSparks = 20;
const {sin,cos,min,max,exp,hypot,PI} = Math;
const mix = (a,b,t) => a+(b-a)*t;
const clamp = t => min(1,max(0,t));
const smooth = t => {const u=clamp(t);return u*u*(3-2*u)};

export function createStardust(random=Math.random){
  const between=(lo,hi)=>mix(lo,hi,random());
  const sparks=[];
  let x=0,y=0,active=false,head=0,count=0;
  // Long enough for the last straggler's reaction, even at 240 Hz.
  const path=Array.from({length:208},()=>({x:0,y:0,t:0}));
  let next=between(1.05,1.55),paired=false,singles=0;

  function move(px,py){
    x=px;y=py;
    if(active)return;
    active=true;
    for(const s of sparks){
      // Re-enter at the pointer instead of chasing it across the window.
      s.x=s.gx=x;s.y=s.gy=y;
      s.vx=s.vy=s.chase=s.bowX=s.bowY=s.alert=0;
      s.running=false;s.sample=-Infinity;
    }
  }
  function leave(){active=false;count=0}

  function arrive(time){
    // Leave room to see the second pop even when the mouse is still.
    const phase=paired ? sparks[sparks.length-1].phase+between(1.3,2*PI-1.3) : between(0,2*PI);
    const tone=random();
    sparks.push({
      born:time,phase,turn:0,orbit:between(23,71),drift:between(.16,.36)*(random()<.5?-1:1),
      x,y,gx:x,gy:y,vx:0,vy:0,chase:0,bowX:0,bowY:0,alert:0,
      sample:time,delay:between(.23,.69),running:false,launch:-Infinity,
      ramp:.2,rate:20,bend:0,lastMove:time,
      size:between(sparks.length<3 ? 5 : 3.15,6.15),twinkle:between(2,3.5),
      light:tone<.4?'162,205,255':tone<.58?'207,173,255':'255,191,104',
      core:tone>.58?'#fff3cf':'#f4f8ff'
    });
    // Give a pair two distinct pops. Leave some air after the second, and
    // raise the odds of a double if the last few arrivals were all singles.
    if(paired){
      paired=false;singles=0;next=time+between(1.15,2.55);
    }else if(singles>=5||random()<.21+.095*singles){
      paired=true;next=time+between(.125,.215);
    }else{
      singles++;
      next=time+(random()<.36 ? between(.48,.98) : between(1.1,2.65));
    }
  }

  function follow(s,time,step){
    // Each star notices a different instant of the gesture. Never replay
    // stale movement when its reaction time changes between runs.
    const lag=s.delay+.05*sin(time*2.7+s.phase);
    s.sample=max(s.sample,time-lag);
    let a=path[head],b=a;
    for(let j=1;j<count&&a.t>s.sample;j++){
      b=a;a=path[(head-j+path.length)%path.length];
    }
    const f=b.t>a.t ? clamp((s.sample-a.t)/(b.t-a.t)) : 0;
    const tx=mix(a.x,b.x,f),ty=mix(a.y,b.y,f);
    if(hypot(tx-s.gx,ty-s.gy)>1){
      s.lastMove=time;s.gx=tx;s.gy=ty;
      if(!s.running){
        s.running=true;s.launch=time;
        s.ramp=between(.17,.285);s.rate=between(16,22);
        s.bend=between(-48,48);s.turn=between(-1.95,1.95);
      }
    }else if(s.running&&time-s.lastMove>.26&&s.chase<.35){
      s.running=false;
      s.delay=between(.23,.69);
    }

    // A glint while looking up, a slow push-off, then a quick dash.
    // Stretch the final few pixels of the spring for a soft landing.
    const surprise=smooth(hypot(x-tx,y-ty)/130);
    s.alert=mix(s.alert,surprise,1-exp(-step*9));
    const dx=s.x-tx,dy=s.y-ty,dist=hypot(dx,dy);
    const push=smooth((time-s.launch)/s.ramp);
    const brake=mix(.37,.75,smooth(dist/155));
    const dt=step*push*brake;
    const decay=exp(-s.rate*dt);
    const ax=s.vx+s.rate*dx,ay=s.vy+s.rate*dy;
    s.x=tx+(dx+ax*dt)*decay;s.y=ty+(dy+ay*dt)*decay;
    s.vx=(s.vx-s.rate*ax*dt)*decay;s.vy=(s.vy-s.rate*ay*dt)*decay;

    // Bank to either side along the local normal, then fan out again.
    const speed=hypot(s.vx,s.vy)*push*brake;
    const chase=s.chase=mix(s.chase,smooth(speed/560),1-exp(-step*10));
    const bank=s.bend*push*brake/(speed+340),steer=1-exp(-step*10);
    s.bowX=mix(s.bowX,-s.vy*bank,steer);
    s.bowY=mix(s.bowY,s.vx*bank,steer);
    const turn=s.turn*(1-exp(-step*chase*4));
    s.phase+=s.drift*step+turn;s.turn-=turn;
  }

  function update(time,dt){
    if(!active)return;
    if(sparks.length<maxSparks&&time>=next)arrive(time);
    if(!sparks.length)return;
    head=(head+1)%path.length;
    const point=path[head];
    point.x=x;point.y=y;point.t=time;
    count=min(path.length,count+1);
    const step=min(dt,.09);
    for(const s of sparks){
      follow(s,time,step);
      const age=time-s.born,{phase,chase}=s;
      // At rest a few curious stars lean closer, brighten, then drift back.
      const peek=(1-chase)*smooth((sin(phase*2+age*1.62)-.3)/.7);
      const reach=s.orbit*(1-.73*chase)*(1+.1*sin(phase+age*1.2)-.33*peek);
      const rise=smooth(age/.095),pop=rise*(1-smooth((age-.095)/.27));
      const glint=.5+.5*sin(phase+age*s.twinkle);
      s.left=s.x+s.bowX+reach*cos(phase)+14*pop*cos(phase);
      s.top=s.y+s.bowY+reach*sin(phase)*.87-19*pop;
      s.radius=s.size*(.76+.46*glint+.19*chase+.18*s.alert+.2*peek)*rise+5.4*pop;
      s.alpha=min(1,.46+.37*glint+.18*chase+.15*s.alert+.17*peek+.66*pop)*rise;
      s.pop=pop;
    }
  }
  return {move,leave,update,sparks,get active(){return active}}
}
