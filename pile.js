// Five pieces of frosted glass. The radius represents the inset between the
// tips of each star, so neighbouring rounded tips can nest together.
const layout = [
  ['about',   'About',           0,    2, 463, 132,  .12, 3],
  ['list',    'My Little List!', 3, -107, 452, 125, -.26, 1],
  ['log',     'My Little Log!',  1,   63, 368, 121,  .24, 0],
  ['support', 'Support',         2,  112, 450, 130, -.32, 2],
  ['privacy', 'Privacy Policy',  4,  -49, 363, 117, -.13,-1]
];
// Only the five pieces in the globe can come out of the machine.
export function drawPage(current, chance=Math.random()){
 const options=layout.filter(([id])=>id!==current);
 return options[Math.floor(chance*options.length)][0]
}
const {min,max,hypot,sin}=Math;
const cap=(x,m)=>max(-m,min(x,m));
export const step=1/120;
const gravity=1120;
const glass=218;
const rim=524;

export function makePile(){
 const pieces=layout.map(([id,name,colour,x,y,d,a,z])=>({
   id,name,colour,x,y,d,a,z,roll:0,r:d*.434,mass:d*d,
   vx:0,vy:0,hover:0,view:null,gust:135
 }));
 // Pre-roll, so even a cold start shows a settled pile.
 for (let i=0;i<240;i++)advance(pieces);
 return pieces;
}

export function advance(pieces){
 for(const p of pieces){
   // Trackpad bursts should never hold a star aloft. Replenish the impulse
   // allowance in physical time, independently of the input event rate.
   p.gust=min(135,p.gust+step*310);
   p.x0=p.x;p.y0=p.y;
   p.vy+=gravity*step;
   p.x+=p.vx*step;p.y+=p.vy*step;
 }
 for(let pass=0;pass<9;pass++){
   for(let i=0;i<pieces.length;i++){
     const a=pieces[i];
     for(let j=i+1;j<pieces.length;j++){
       const b=pieces[j],dx=a.x-b.x,dy=a.y-b.y;
       const d=hypot(dx,dy)||.001,depth=a.r+b.r-d;
       if(depth<=0)continue;
       const push=depth/d,share=b.mass/(a.mass+b.mass);
       a.x+=dx*push*share;a.y+=dy*push*share;
       b.x-=dx*push*(1-share);b.y-=dy*push*(1-share);
     }
   }
   for(const p of pieces){
     // Curved outer wall and the concave metal seat at the foot of the globe.
     const dy=p.y-350,d=hypot(p.x,dy),limit=glass-p.r;
     if(d>limit){p.x*=limit/d;p.y=350+dy*limit/d}
     p.y=min(p.y,rim-p.r-.00142*p.x*p.x);
   }
 }
 for (const p of pieces){
   const dx=p.x-p.x0;
   p.vx=cap(.91*dx/step,92);p.vy=cap(.965*(p.y-p.y0)/step,200);
   p.roll=cap((p.roll+dx/p.r*.6)*.969,.24);
 }
}
export function breeze(pieces,px,py,strength){
 if (hypot(px,py-350)>221)return;
 for(const p of pieces){
   const dx=p.x-px,dy=p.y-py,d=hypot(dx,dy);
   const push=min(p.gust,max(0,1-d/(p.r*2.65))**1.65*strength);
   p.gust-=push;
   p.vx=cap(p.vx+push*dx/(d+6),66);
   // A short gust can lift a piece at most a small fraction of its diameter.
   p.vy=max(-133,p.vy-push*(.95-.52*dy/(d+6)))
 }
}
export function rock(pieces,impulse){
 for(const p of pieces){
   const kick=cap(impulse,min(52,p.gust));
   p.gust-=Math.abs(kick);
   p.vx=cap(p.vx+kick*(.76+sin(p.x*.04)*.24),64);
   p.vy=max(-94,p.vy-Math.abs(cap(kick,46))*(p.y<420?1.25:.74))
 }
}
