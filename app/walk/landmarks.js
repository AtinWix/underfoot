// The important buildings, modelled one by one. Positions and plans come from the 1890s map.
// Every measurement of height is an estimate. x runs east, z runs south, in metres.
(()=>{
const CW=256,CH=512,NAMES=['lancet','tracery','round','sash','belfry','slit','diamond','gothicdoor','archdoor','door','louvre','clock','rose','balus','triple','segment'];
const ST='#d9d2c0',SH='#a9a18f',GL='#2b343b';
// ---- painted sheets
function sheets(paint,rnd,bricks){
 const rub=(x,w,h)=>{x.fillStyle='#8f8b7e';x.fillRect(0,0,w,h);const rh=14;for(let r=0;r*rh<h;r++){let c=-(rnd()*20);while(c<w){const bw=16+rnd()*26,k=.78+rnd()*.34,b=rnd()<.25?[196,186,160]:[178,176,164];x.fillStyle=`rgb(${b.map(v=>Math.min(255,v*k)|0)})`;x.fillRect(c+1,r*rh+1+rnd()*1.5,bw-2,rh-2-rnd()*2);c+=bw}}};
 const ash=(x,w,h)=>{x.fillStyle='#b9b2a0';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=-1;c<5;c++){const k=.94+rnd()*.1;x.fillStyle=`rgb(${[214,207,190].map(v=>Math.min(255,v*k)|0)})`;x.fillRect(c*64+(r%2)*32+1,r*32+1,62,30)}};
 const arch=(x,a,b,w,h,p)=>{x.beginPath();x.moveTo(a,b+h);if(p==='p'){x.lineTo(a,b+w*.8);x.quadraticCurveTo(a+w*.06,b+w*.25,a+w/2,b);x.quadraticCurveTo(a+w*.94,b+w*.25,a+w,b+w*.8)}else if(p==='f'){x.lineTo(a,b+w*.34);x.quadraticCurveTo(a+w*.08,b+w*.06,a+w/2,b);x.quadraticCurveTo(a+w*.92,b+w*.06,a+w,b+w*.34)}else if(p==='s'){x.lineTo(a,b+w*.16);x.quadraticCurveTo(a+w/2,b-w*.12,a+w,b+w*.16)}else{x.lineTo(a,b+w/2);x.arc(a+w/2,b+w/2,w/2,Math.PI,0)}x.lineTo(a+w,b+h);x.closePath()};
 const frame=(x,p,m,inner)=>{x.fillStyle=ST;arch(x,4,4,CW-8,CH-8,p);x.fill();x.strokeStyle=SH;x.lineWidth=4;x.stroke();x.save();arch(x,m,m+4,CW-2*m,CH-2*m,p);x.fillStyle=GL;x.fill();x.clip();inner();x.restore();x.fillStyle=ST;x.fillRect(0,CH-20,CW,20)};
 const lead=(x,s)=>{x.strokeStyle='#5d6a70';x.lineWidth=2;for(let i=-CH;i<CW;i+=s){x.beginPath();x.moveTo(i,0);x.lineTo(i+CH,CH);x.moveTo(i+CH,0);x.lineTo(i,CH);x.stroke()}};
 const bars=(x,c,r)=>{x.fillStyle='#e6e0d0';for(let i=1;i<c;i++)x.fillRect(CW*i/c-4,0,8,CH);for(let i=1;i<r;i++)x.fillRect(0,CH*i/r-4,CW,8)};
 const lights=(x,n,top,p)=>{x.fillStyle=ST;for(let i=1;i<n;i++)x.fillRect(CW*i/n-9,top*.5,18,CH)};
 const slats=(x,s)=>{for(let i=0;i<CH;i+=s){x.fillStyle='#4a4a44';x.fillRect(0,i,CW,s*.55);x.fillStyle='#1c1d1c';x.fillRect(0,i+s*.55,CW,s*.45)}};
 const planks=(x,c)=>{x.fillStyle=c;x.fillRect(0,0,CW,CH);x.fillStyle='#0005';for(let i=0;i<CW;i+=26)x.fillRect(i,0,4,CH);x.fillRect(CW/2-3,0,6,CH)};
 const face=(x,r,dark)=>{x.beginPath();x.arc(0,0,r,0,7);x.fillStyle=dark?'#1d2a33':'#efe8d4';x.fill();x.strokeStyle=dark?'#d9b45a':'#2b2b28';x.lineWidth=6;x.stroke();for(let i=0;i<12;i++){x.save();x.rotate(i*Math.PI/6);x.fillStyle=x.strokeStyle;x.fillRect(-4,-r+8,8,18);x.restore()}x.lineWidth=8;x.beginPath();x.moveTo(0,0);x.lineTo(r*.35,-r*.35);x.moveTo(0,0);x.lineTo(-r*.1,-r*.72);x.stroke()};
 const D={
  lancet:x=>frame(x,'p',44,()=>lead(x,30)),
  tracery:x=>frame(x,'p',26,()=>{lead(x,26);lights(x,3,240);x.strokeStyle=ST;x.lineWidth=14;for(const[a,b,r]of[[CW/2,95,38],[78,165,36],[178,165,36]]){x.beginPath();x.arc(a,b,r,0,7);x.stroke()}}),
  round:x=>frame(x,'r',30,()=>bars(x,3,5)),
  sash:x=>{x.fillStyle=ST;x.fillRect(0,0,CW,CH);x.fillStyle=SH;x.fillRect(0,34,CW,5);x.fillStyle=GL;x.fillRect(28,42,CW-56,CH-72);x.save();x.beginPath();x.rect(28,42,CW-56,CH-72);x.clip();bars(x,3,5);x.fillRect(28,42,10,CH);x.fillRect(CW-38,42,10,CH);x.restore()},
  belfry:x=>frame(x,'f',24,()=>{slats(x,30);lights(x,3,120);x.strokeStyle=ST;x.lineWidth=13;for(let i=0;i<3;i++){x.beginPath();x.arc(24+34.6+i*69.3,118,30,Math.PI,0);x.stroke()}}),
  slit:x=>frame(x,'r',62,()=>{}),
  diamond:x=>{x.save();x.scale(1,2);x.translate(128,128);x.beginPath();x.moveTo(0,-126);x.lineTo(126,0);x.lineTo(0,126);x.lineTo(-126,0);x.closePath();x.fillStyle='#cfc7b2';x.fill();x.lineWidth=7;x.strokeStyle='#57534a';x.stroke();face(x,76,true);x.restore()},
  gothicdoor:x=>frame(x,'f',36,()=>planks(x,'#5a4330')),
  archdoor:x=>frame(x,'r',36,()=>{planks(x,'#33291f');x.fillStyle='#56636a';x.fillRect(0,0,CW,150);x.fillStyle=ST;x.fillRect(0,146,CW,10)}),
  door:x=>{x.fillStyle=ST;x.fillRect(0,0,CW,CH);x.fillStyle=SH;x.fillRect(0,46,CW,7);x.fillRect(38,60,4,CH);x.fillRect(CW-42,60,4,CH);x.save();x.beginPath();x.rect(52,70,CW-104,CH);x.clip();planks(x,'#3a2a20');x.fillStyle='#56636a';x.fillRect(0,70,CW,60);x.restore()},
  louvre:x=>frame(x,'r',34,()=>slats(x,26)),
  clock:x=>{x.save();x.scale(1,2);x.translate(128,128);x.beginPath();x.arc(0,0,126,0,7);x.fillStyle=ST;x.fill();face(x,104);x.restore()},
  rose:x=>{x.save();x.scale(1,2);x.translate(128,128);x.beginPath();x.arc(0,0,126,0,7);x.fillStyle=ST;x.fill();x.beginPath();x.arc(0,0,98,0,7);x.fillStyle=GL;x.fill();x.strokeStyle=ST;x.lineWidth=9;for(let i=0;i<6;i++){x.beginPath();x.arc(58*Math.cos(i*1.0472),58*Math.sin(i*1.0472),29,0,7);x.stroke()}x.restore()},
  balus:x=>{x.fillStyle=ST;x.fillRect(0,0,CW,80);x.fillRect(0,CH-80,CW,80);for(let i=0;i<4;i++){x.fillRect(i*64+18,80,28,CH-160);x.fillRect(i*64+8,CH*.5,48,110)}},
  triple:x=>{x.fillStyle=ST;x.beginPath();x.moveTo(0,110);x.lineTo(CW/2,6);x.lineTo(CW,110);x.lineTo(CW,CH);x.lineTo(0,CH);x.closePath();x.fill();x.strokeStyle=SH;x.lineWidth=6;x.stroke();x.fillStyle=SH;x.fillRect(0,128,CW,6);for(const[a,w]of[[14,50],[82,92],[192,50]]){x.save();arch(x,a,150,w,CH-190,'r');x.fillStyle=GL;x.fill();x.clip();x.fillStyle='#e6e0d0';x.fillRect(a+w/2-2,150,5,CH);x.fillRect(a,300,w,6);x.restore()}},
  segment:x=>{x.fillStyle='#b9b2a0';arch(x,4,14,CW-8,CH-14,'s');x.fill();x.save();arch(x,40,50,CW-80,CH-74,'s');x.fillStyle=GL;x.fill();x.clip();bars(x,2,2);x.restore()}};
 const el=paint(CW*8,CH*2,x=>NAMES.forEach((n,i)=>{x.save();x.translate(i%8*CW,(i>>3)*CH);x.beginPath();x.rect(0,0,CW,CH);x.clip();D[n](x);x.restore()}));
 return{rag:paint(512,256,rub),ashlar:paint(256,256,ash),stock:paint(256,192,bricks),el}}

// ---- a small building kit, working in a local frame turned by an angle
const SZ={rag:[5,2.5],ashlar:[3,3],stock:[3,2.6],brick:[3,2.6],roof:[3,3]};
const RAG=[.96,.95,.9],STONE=[1,.98,.92],PALE=[1.08,1.06,1],STOCK=[.98,.92,.8],RED=[.9,.6,.48],SLATE=[.95,.95,.95],LEAD=[1.25,1.3,1.35],TILE=[1.5,.95,.75],DARK=[.35,.38,.36],IRON=[.42,.5,.46];
function kit(put,id,ox,oz,ang=0){
 const co=Math.cos(ang),si=Math.sin(ang),K={ang,ox,oz};
 const P=K.P=(u,y,v)=>[ox+u*co-v*si,y,oz+u*si+v*co];
 K.at=(u,v,a=0)=>{const q=P(u,0,v);return kit(put,id,q[0],q[2],ang+a)};
 // a four-cornered face: bottom left, bottom right, top right, top left
 K.face=(k,q,c)=>{const w=q.map(a=>P(...a)),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),[su,sv]=SZ[k];
  const L=d(w[0],w[1])||d(w[2],w[3]),ux=w[0].map((_,i)=>((d(w[0],w[1])?w[1][i]-w[0][i]:w[2][i]-w[3][i]))/L),o=w[0];
  const uv=w.map(a=>{const e=a.map((s,i)=>s-o[i]),s=e[0]*ux[0]+e[1]*ux[1]+e[2]*ux[2],r=e.map((t,i)=>t-ux[i]*s);return[s/su,Math.hypot(...r)/sv]});
  put(k,w,uv,c,id)};
 K.tri=(k,a,b,c,col)=>K.face(k,[a,b,c,c],col);
 K.box=(k,u0,u1,v0,v1,y0,y1,c,top=k,i=0,tc=c)=>{const a=[u0,v0],b=[u1,v0],e=[u1,v1],f=[u0,v1],A=[u0+i,v0+i],Bb=[u1-i,v0+i],E=[u1-i,v1-i],F=[u0+i,v1-i];
  for(const[p,q,r,s]of[[b,a,A,Bb],[e,b,Bb,E],[f,e,E,F],[a,f,F,A]])K.face(k,[[p[0],y0,p[1]],[q[0],y0,q[1]],[r[0],y1,r[1]],[s[0],y1,s[1]]],c);
  if(top)K.face(top,[[A[0],y1,A[1]],[Bb[0],y1,Bb[1]],[E[0],y1,E[1]],[F[0],y1,F[1]]],tc)};
 // pitched roof, ridge along u; the gable ends are filled with the wall material
 K.roof=(k,u0,u1,v0,v1,y,r,c,{o=.35,hip0=0,hip1=0,rc=SLATE,cope}={})=>{const m=(v0+v1)/2,s=r/((v1-v0)/2),a=v0-o,b=v1+o,yo=y-o*s,U0=hip0?u0-o:u0-.1,U1=hip1?u1+o:u1+.1,t=y+r;
  K.face('roof',[[U1,yo,a],[U0,yo,a],[U0+hip0,t,m],[U1-hip1,t,m]],rc);K.face('roof',[[U0,yo,b],[U1,yo,b],[U1-hip1,t,m],[U0+hip0,t,m]],rc);
  if(hip0)K.tri('roof',[U0,yo,a],[U0,yo,b],[U0+hip0,t,m],rc);else K.tri(k,[u0,y,v0],[u0,y,v1],[u0,t,m],c);
  if(hip1)K.tri('roof',[U1,yo,b],[U1,yo,a],[U1-hip1,t,m],rc);else K.tri(k,[u1,y,v1],[u1,y,v0],[u1,t,m],c);
  if(cope)for(const u of[...(hip0?[]:[u0]),...(hip1?[]:[u1])])for(const e of[-1,1]){const w=(v1-v0)/2+.3,z=m+e*w;const q=(du,dy,f)=>[u+du,(f?t:t-s*w)+dy,f?m:z];K.face('ashlar',[q(-.3,.05,0),q(.3,.05,0),q(.3,.45,1),q(-.3,.45,1)],cope);for(const d of[-.3,.3])K.face('ashlar',[q(d,-.35,0),q(d,-.35,1),q(d,.45,1),q(d,.05,0)],cope)}};
 K.roofV=(k,u0,u1,v0,v1,...a)=>{const q=K.at((u0+u1)/2,(v0+v1)/2,Math.PI/2),L=(v1-v0)/2,w=(u1-u0)/2;q.roof(k,-L,L,-w,w,...a)};
 K.cyl=(k,u,v,r0,r1,y0,y1,n,c,{a0=0,a1=Math.PI*2,cap}={})=>{for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,p=(r,t,y)=>[u+r*Math.cos(t),y,v+r*Math.sin(t)];K.face(k,[p(r0,a,y0),p(r0,b,y0),p(r1,b,y1),p(r1,a,y1)],c);if(cap)K.tri(cap,p(r1,a,y1),p(r1,b,y1),[u,y1,v],c)}};
 // a painted window, door or clock standing just proud of a wall that faces angle f (0 is +u, a quarter turn is +v)
 K.el=(n,u,v,f,y,w,h,c=[1,1,1])=>{const i=NAMES.indexOf(n),nu=Math.cos(f),nv=Math.sin(f),a=u+nu*.13,b=v+nv*.13,e=1/2048,x0=(i%8)/8+e*3,x1=(i%8+1)/8-e*3,y1=1-(i>>3)/2-e*4,y0=y1-.5+e*8;
  put('el',[P(a+nv*w/2,y,b-nu*w/2),P(a-nv*w/2,y,b+nu*w/2),P(a-nv*w/2,y+h,b+nu*w/2),P(a+nv*w/2,y+h,b-nu*w/2)],[[x1,y0],[x0,y0],[x0,y1],[x1,y1]],c,id)};
 K.battle=(k,hw,y,c,hv=hw,n=5)=>{for(const[s,L,W]of[[0,hw,hv],[1,hv,hw]])for(const e of[-1,1]){const g=(a,b,z0,z1)=>s?K.box(k,e*W-(e>0?.4:0),e*W+(e>0?0:.4),a,b,z0,z1,c):K.box(k,a,b,e*W-(e>0?.4:0),e*W+(e>0?0:.4),z0,z1,c);g(-L,L,y,y+.8);const w=2*L/(2*n-1);for(let i=0;i<n;i++)g(-L+i*2*w,-L+(i*2+1)*w,y+.8,y+1.6)}};
 K.vane=(u,v,y,h)=>{K.box('ashlar',u-.05,u+.05,v-.05,v+.05,y,y+h,DARK);K.box('ashlar',u-.7,u+.5,v-.03,v+.03,y+h*.8,y+h*.8+.3,[1.2,.9,.4])};
 return K}
// a gable that climbs in steps, standing across the line u
function steps(K,k,u,v0,v1,y,r,c,n=6){const m=(v0+v1)/2,w=(v1-v0)/2;for(let i=0;i<n;i++){const h=w*(1-i/n)+.15,a=y+r*i/n,b=y+r*(i+1)/n+.35;K.box(k,u-.28,u+.28,m-h,m+h,a,b,c,null);K.box('ashlar',u-.36,u+.36,m-h-.08,m+h+.08,b-.02,b+.16,STONE)}}
const HP=Math.PI/2,W=Math.PI,N=-HP,S=HP,E=0;

// ---- a church or chapel with a known plan: from A (the front) to B, W metres wide
function church(put,id,A,B,wd,o){
 const L=Math.hypot(B[0]-A[0],B[1]-A[1]),K=kit(put,id,A[0],A[1],Math.atan2(B[1]-A[1],B[0]-A[0])),k=o.k||'rag',c=o.c||RAG,h=o.h||6,w=wd/2,win=o.win||'lancet',nw=o.aisles?w*.54:w,nh=o.aisles?o.nh||11:h,rise=o.rise||nw*1.15,n=Math.max(2,Math.round(L/4.2));
 if(o.aisles){for(const s of[-1,1]){const a=s*w,b=s*nw;K.box(k,0,L,Math.min(a,b),Math.max(a,b),0,h,c,null);if(o.gab){K.roof(k,0,L,Math.min(a,b),Math.max(a,b),h,(w-nw)*.95,c,{cope:STONE});continue}const t=Math.min(nh-1.6,h+(w-nw)*.75);K.face('roof',s<0?[[L+.1,h-.2,a-.3],[-.1,h-.2,a-.3],[-.1,t,b],[L+.1,t,b]]:[[-.1,h-.2,a+.3],[L+.1,h-.2,a+.3],[L+.1,t,b],[-.1,t,b]],SLATE);for(const u of[0,L])K.tri(k,[u,h,a],[u,h,b],[u,t,b],c)}}
 K.box(k,0,L,-nw,nw,0,nh,c,null);K.roof(k,0,L,-nw,nw,nh,rise,c,{cope:STONE});
 for(let i=0;i<n;i++){const u=L*(i+.5)/n;for(const s of[-1,1]){K.el(win,u,s*w,s*S,h*.25,1.5,h*.6);if(o.aisles&&nh-h>3)K.el(win==='tracery'?'lancet':win,u,s*nw,s*S,nh-2.5,1.1,2);if(o.butt!==0)K.box(k,L*i/n+.05,L*i/n+.7,s>0?w:-w-.8,s>0?w+.8:-w,0,h*.8,c,'ashlar',0,STONE)}}
 K.box('ashlar',-.12,L+.12,-w-.12,w+.12,0,.7,STONE,null);
 if(o.front)o.front(K,{L,w,nw,nh,rise,h});else{K.el('gothicdoor',0,0,W,.2,2.4,3.6);K.el('tracery',0,0,W,nh*.45,nw*.9,nh*.62);if(o.aisles)for(const s of[-1,1])K.el('lancet',0,s*(w+nw)/2,W,2,1.3,3.2)}
 if(o.chancel){const[l,cw,ap]=o.chancel,q=cw/2,H=o.ch||nh*.8;K.box(k,L,L+l,-q,q,0,H,c,null);K.roof(k,L,L+l,-q,q,H,q*1.15,c,{cope:ap?0:STONE});if(ap){K.cyl(k,L+l,0,q,q,0,H,6,c,{a0:-HP,a1:HP});K.cyl('roof',L+l,0,q+.3,.05,H-.2,H+q*1.15,6,SLATE,{a0:-HP,a1:HP});for(const a of[-1,0,1])K.el('lancet',L+l+q*.97*Math.cos(a),q*.97*Math.sin(a),a,H*.35,1.1,H*.5)}else K.el('tracery',L+l,0,E,H*.3,cw*.45,H*.75)}
 if(o.trans){const[u,l,tw]=o.trans;K.box(k,u-tw/2,u+tw/2,-l/2,l/2,0,nh,c,null);K.roofV(k,u-tw/2,u+tw/2,-l/2,l/2,nh,tw/2*1.15,c,{cope:STONE});for(const s of[-1,1])K.el('tracery',u,s*l/2,s*S,nh*.3,tw*.5,nh*.8)}
 if(o.tower){const[u,v,t,H,sp,pin]=o.tower,q=K.at(u,v);q.box(k,-t,t,-t,t,0,H*.55,c,null);q.box(k,-t+.15,t-.15,-t+.15,t-.15,H*.55,H,c,'roof');for(const y of[H*.3,H*.55,H])q.box('ashlar',-t-.15,t+.15,-t-.15,t+.15,y-.18,y+.18,STONE);
  for(const f of[E,S,W,N]){q.el('louvre',t*Math.cos(f),t*Math.sin(f),f,H*.63,t*.75,H*.27);q.el('lancet',t*Math.cos(f),t*Math.sin(f),f,H*.35,.9,H*.14)}
  for(const a of[1,3,5,7]){const g=q.at(t*1.41*Math.cos(a*W/4),t*1.41*Math.sin(a*W/4),a*W/4);g.box(k,-.5,.7,-.45,.45,0,H*.62,c,'ashlar',0,STONE);if(pin!==0)g.cyl('ashlar',-.6,0,.42,.05,H,H+3,4,STONE)}
  if(sp)q.cyl('ashlar',0,0,t*1.02,.06,H,H+sp,8,o.sc||[.92,.9,.84],{a0:W/8,a1:W/8+W*2}),q.vane(0,0,H+sp-.2,1.6)}
 if(o.cote){K.box(k,-.1,.8,-.8,.8,nh+rise-.4,nh+rise+2.2,c);K.el('slit',-.1,0,W,nh+rise-.1,1,1.9);K.roof(k,-.1,.8,-.8,.8,nh+rise+2.2,1.1,c,{o:.15})}
 return K}
// the front of a classical chapel: a pediment on pilasters
function pedi(K,{w,nh,rise},o={}){const c=o.c||PALE,d=o.d||.35;K.box('ashlar',-d,0,-w-.15,w+.15,0,nh,c);K.box('ashlar',-d-.35,.1,-w-.45,w+.45,nh-.9,nh,c);const r=o.rise||rise;K.tri('ashlar',[-d-.02,nh,-w-.3],[-d-.02,nh,w+.3],[-d-.02,nh+r+.2,0],c);for(const s of[-1,1])K.face('ashlar',[[-d-.4,nh-.05,s*(w+.45)],[.2,nh-.05,s*(w+.45)],[.2,nh+r+.45,0],[-d-.4,nh+r+.45,0]],c);
 const n=o.n||4;for(let i=0;i<n;i++){const v=-w+.6+(2*w-1.2)*i/(n-1);K.box('ashlar',-d-.3,-d,v-.45,v+.45,.4,nh-.9,PALE);K.box('ashlar',-d-.4,-d,v-.6,v+.6,nh-1.5,nh-.9,PALE)}
 for(let i=0;i<n-1;i++){const v=-w+.6+(2*w-1.2)*(i+.5)/(n-1);K.el(o.win||'round',-d,v,W,nh*.52,1.5,nh*.3);K.el(i===(n-2)/2||n===4&&i===1?(o.door||'door'):o.lowwin||'sash',-d,v,W,i===1&&n===4?.1:nh*.13,i===1&&n===4?2.4:1.4,nh*.33)}}

// ---- the walls of any traced outline, with windows on each side, and a pitched roof over the middle
function poly(put,id,q,o){const k=o.k||'stock',c=o.c||STOCK,H=o.H||q[1],rows=o.rows||Math.max(1,Math.round(H/4.2)),K=kit(put,id,0,0);
 q[3].forEach(([v],ri)=>{const n=v.length/2,p=[...Array(n)].map((_,i)=>[v[i*2]/10,v[i*2+1]/10]);let ar=0;p.forEach((a,i)=>{const b=p[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1]});
  p.forEach((a,i)=>{const b=p[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)return;K.face(k,[[a[0],0,a[1]],[b[0],0,b[1]],[b[0],H,b[1]],[a[0],H,a[1]]],c);const f=Math.atan2(b[1]-a[1],b[0]-a[0])-(ar>0?HP:-HP),m=Math.floor((L-.8)/(o.gap||3.2));if(o.win)for(let j=0;j<m;j++)for(let r=0;r<rows;r++){const t=(j+.5)/m,rh=H/rows;K.el(r===0&&o.low||o.win,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,f,rh*r+rh*.24,o.ww||1.2,Math.min(rh*.62,o.wh||9))}
   if(o.par){const g=kit(put,id,a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]));g.box('ashlar',-.15,L+.15,-.2,.2,H-.35,H+.1,STONE)}})});
 const R=q[3].map(([v])=>{const a=[];for(let i=0;i<v.length;i+=2)a.push(new THREE.Vector2(v[i]/10,v[i+1]/10));return a}),fl=R.flat();for(const t of THREE.ShapeUtils.triangulateShape(R[0],R.slice(1)))K.tri('roof',...t.map(i=>[fl[i].x,H,fl[i].y]),SLATE);
 // the tightest box round the outline gives the line of the ridge
 const p=R[0];let best;p.forEach((a,i)=>{const b=p[(i+1)%p.length];if(a.distanceTo(b)<2)return;const t=Math.atan2(b.y-a.y,b.x-a.x),co=Math.cos(t),si=Math.sin(t),U=p.map(e=>e.x*co+e.y*si),V=p.map(e=>-e.x*si+e.y*co),b4=[Math.min(...U),Math.max(...U),Math.min(...V),Math.max(...V)],A=(b4[1]-b4[0])*(b4[3]-b4[2]);if(!best||A<best.A)best={A,t,b4}});if(!best)return;
 const ar=Math.abs(THREE.ShapeUtils.area(p)),fill=ar/best.A,{t,b4:[u0,u1,v0,v1]}=best;let L=u1-u0,w=v1-v0,a=t;if(w>L){[L,w]=[w,L];a+=HP}const U=(u0+u1)/2,V=(v0+v1)/2,cx=U*Math.cos(t)-V*Math.sin(t),cz=U*Math.sin(t)+V*Math.cos(t),s=fill>.88?1:Math.sqrt(fill)*.94;
 const G=kit(put,id,cx,cz,a);if(o.rise!==0&&fill>.5&&w>4)G.roof(k,-L*s/2,L*s/2,-w*s/2,w*s/2,H,o.rise||Math.min(6,w*s*.36),c,{o:s===1?.3:0,hip0:o.hip?w*s/2:0,hip1:o.hip?w*s/2:0});return{G,L:L*s,w:w*s}}

// ---- the buildings themselves
const at=(cx,cz,r)=>(x,y)=>[cx-r+x*r/300,cz-r+y*r/300];
const LAND={
 "St Augustine's Tower"(put,id){const K=kit(put,id,95,-871.5,-.253),ST=[[0,1.3,4],[1.3,9.2,3.75],[9.2,15.2,3.65],[15.2,20.6,3.55],[20.6,26,3.4]];
  for(const[a,b,h]of ST){K.box('rag',-h,h,-h,h,a,b,RAG,'ashlar');K.box('ashlar',-h-.14,h+.14,-h-.14,h+.14,b-.16,b+.14,STONE);for(const s of[-1,1])for(const e of[-1,1])if(b>20.6)K.box('ashlar',s*h-.32,s*h+.32,e*h-.32,e*h+.32,a,b,STONE)}
  for(const[s,e]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const g=K.at(s*3.5,e*3.5,Math.atan2(e,s));for(const[a,b,l]of[[0,5.2,s>0?2.5:1.9],[5.2,10.6,1.4],[10.6,15.6,1],[15.6,20.4,.7]]){g.box('rag',-.6,l,-.55,.55,a,b,RAG,null);g.box('ashlar',l-.3,l+.04,-.6,.6,a,b,STONE,null);g.face('ashlar',[[l+.06,b,.6],[l+.06,b,-.6],[-.1,b+.9,-.6],[-.1,b+.9,.6]],STONE);for(const z of[-.6,.6])g.tri('ashlar',[l+.06,b,z],[-.1,b,z],[-.1,b+.9,z],STONE)}}
  // stair turret on the south-east corner
  K.cyl('rag',3,3,1.35,1.35,20,28.3,8,RAG,{cap:'ashlar'});K.cyl('ashlar',3,3,1.5,1.5,27.6,27.9,8,STONE);
  K.battle('rag',3.55,26,RAG);K.battle('ashlar',3.62,27.45,STONE,3.62,5);K.cyl('roof',0,0,4.2,.1,26.2,27.3,4,LEAD,{a0:W/4,a1:W/4+W*2});K.vane(0,0,27.2,4.2);
  for(const f of[E,S,W,N])K.el('belfry',3.4*Math.cos(f),3.4*Math.sin(f),f,21.3,2.5,3.7);
  K.el('tracery',-3.75,0,W,2.8,2.7,5.2);K.el('slit',-3.65,0,W,10.6,.9,2);K.el('diamond',-3.55,0,W,16,3,3);K.el('diamond',0,3.55,S,16,3,3);
  for(const y of[5.5,11,16.6])K.el('slit',0,y<9?-3.75:y<15?-3.65:-3.55,N,y,.8,1.9);for(const y of[5.5,11])K.el('slit',0,y<9?3.75:3.65,S,y,.8,1.9);
  K.el('gothicdoor',3.75,0,E,.1,2.5,3.9);K.el('slit',3.65,0,E,11,.9,2);K.el('slit',3.55,0,E,16.6,.9,2)},
 "St John's Church"(put,id){const K=kit(put,id,181.7,-1011.6,-.329),h=12.2,c=[.96,.9,.76];
  K.box('stock',-10.2,10.2,-21.3,22,0,h,c,null);K.box('stock',-16,16.7,-10,9.8,0,h,c,null);K.roofV('stock',-10.2,10.2,-21.3,22,h,4,c,{o:.9,cope:STONE});K.roof('stock',-16,16.7,-10,9.8,h,3.9,c,{o:.9,cope:STONE});
  for(const y of[0,6.2,h-.7]){const d=y?.22:.3,t=y?y===6.2?.35:.7:1;K.box('ashlar',-10.2-d,10.2+d,-21.3-d,22+d,y,y+t,STONE);K.box('ashlar',-16-d,16.7+d,-10-d,9.8+d,y,y+t,STONE)}
  for(const[u,v]of[[-10.6,-18.6],[10.6,-18.6],[-10.6,19.3],[10.6,19.3]]){K.cyl('stock',u,v,2.9,2.9,0,8.6,14,c);K.cyl('ashlar',u,v,3.1,3.1,8.2,8.7,14,STONE);K.cyl('roof',u,v,3,.1,8.7,10.2,14,LEAD)}
  for(const s of[-1,1]){const u=s<0?-16:16.7;for(const v of[-6.6,0,6.6]){K.el('round',u,v,s<0?W:E,7,2,4.2);K.el('sash',u,v,s<0?W:E,2.2,1.7,2.9)}for(const v of[-14,14])K.el('round',s*10.2,v,s<0?W:E,7,1.7,3.8);for(const u2 of[-13.3,13.6])for(const e of[-1,1])K.el('round',u2,e<0?-10:9.8,e*S,7,1.7,3.8)}
  for(const u of[-6.4,0,6.4]){K.el('round',u,22,S,7,2,4.2);K.el('round',u,-21.3,N,7,u?1.7:2.6,4.4)}for(const u of[-6.6,6.6])K.el('archdoor',u,-21.3,N,.3,1.9,3.8);K.el('archdoor',0,-21.3,N,.3,2.6,4.6);
  // half-round porch with stone columns
  K.cyl('ashlar',0,-21.3,4.6,4.6,0,.5,14,STONE,{a0:W,a1:2*W,cap:'ashlar'});for(let i=0;i<6;i++){const a=W+W*(i+.5)/6;K.cyl('ashlar',4*Math.cos(a),-21.3+4*Math.sin(a),.36,.3,.5,5,10,PALE)}K.cyl('ashlar',0,-21.3,4.4,4.4,5,5.9,14,PALE,{a0:W,a1:2*W,cap:'ashlar'});K.cyl('ashlar',0,-21.3,3.6,3.6,5,5.1,14,PALE,{a0:W,a1:2*W,cap:'ashlar'});
  // the stone tower and its steeple
  const T=K.at(0,-17.2);T.box('ashlar',-3.7,3.7,-3.7,3.7,h,18.4,STONE);T.box('ashlar',-3.2,3.2,-3.2,3.2,18.4,26.4,STONE);for(const[y,d,t]of[[18.2,4,.5],[26,3.7,.6]])T.box('ashlar',-d,d,-d,d,y,y+t,PALE);
  for(const f of[E,S,W,N]){const u=Math.cos(f),v=Math.sin(f);T.el('louvre',3.2*u,3.2*v,f,19.6,1.9,4.6);T.el('clock',2.62*u,2.62*v,f,27.5,2.5,2.5);for(const s of[-1,1]){const g=T.at(3.2*u-s*2.6*v,3.2*v+s*2.6*u,f);g.box('ashlar',0,.25,-.4,.4,18.9,26,PALE)}}
  T.box('ashlar',-2.6,2.6,-2.6,2.6,26.6,30.6,STONE);T.box('ashlar',-3,3,-3,3,30.4,30.8,PALE);for(const s of[-1,1])for(const e of[-1,1]){T.cyl('ashlar',s*2.8,e*2.8,.45,.1,26.6,28.6,6,PALE);T.cyl('ashlar',s*2.5,e*2.5,.4,.1,30.8,32.4,6,PALE)}
  T.cyl('ashlar',0,0,2.5,1.8,30.8,33,8,STONE);T.cyl('ashlar',0,0,1.7,1.5,33,35.4,8,STONE);T.cyl('ashlar',0,0,1.9,1.9,35.2,35.6,8,PALE,{cap:'ashlar'});for(let i=0;i<4;i++)T.el('slit',1.52*Math.cos(i*HP+W/8),1.52*Math.sin(i*HP+W/8),i*HP+W/8,33.2,1,1.9);
  T.cyl('roof',0,0,1.6,1.35,35.6,36.5,10,LEAD);T.cyl('roof',0,0,1.35,.25,36.5,37.7,10,LEAD);T.vane(0,0,37.6,2.8)},
 'Old Town Hall'(put,id){const K=kit(put,id,80.7,-865.9,-.25),c=[1.14,1.13,1.08],p=[1.2,1.19,1.15];K.box('ashlar',-5.3,5.3,-7.2,7.2,0,9.4,c,null);K.box('ashlar',-5.65,-5.3,-2.9,2.9,0,9.4,c);K.roofV('ashlar',-4.6,4.6,-6.5,6.5,9.3,2.2,c,{hip0:5,hip1:5,o:0});
  for(let i=0;i<7;i++){const y=.35+i*.6;K.box('ashlar',-5.42,5.36,-7.3,7.3,y,y+.46,c,null);K.box('ashlar',-5.77,-5.3,-3,3,y,y+.46,c,null)}
  for(const[y,t,d]of[[0,.35,.2],[4.55,.4,.22],[8.6,.6,.4],[9.2,.25,.55]]){K.box('ashlar',-5.3-d,5.3+d*.4,-7.2-d,7.2+d,y,y+t,p,y>9?'ashlar':null);K.box('ashlar',-5.65-d,-5.3,-2.9-d,2.9+d,y,y+t,p,y>9?'ashlar':null)}
  for(const s of[-1,1]){K.box('ashlar',-5.5,-5.1,s*5-2.1,s*5+2.1,10.5,10.75,p,'ashlar');for(const e of[-1.05,1.05])K.el('balus',-5.35,s*5+e,W,9.5,2.1,1.05);K.box('ashlar',-5.55,-5,s*7-.35,s*7+.35,9.4,10.9,p,'ashlar')}
  K.roof('ashlar',-5.95,-1,-3.2,3.2,9.4,1.9,p,{o:.1,cope:p});
  for(const v of[-5,5]){K.el('round',-5.44,v,W,1,1.6,2.9);K.el('sash',-5.32,v,W,5.4,1.4,2.7)}for(const v of[-1.4,1.4])K.el('sash',-5.67,v,W,5.4,1.4,2.7);K.el('archdoor',-5.8,0,W,.1,2,3.7);
  for(const u of[-3,0,3])for(const s of[-1,1])K.el('sash',u,s*7.2,s*S,5.4,1.3,2.5),K.el('sash',u,s*7.32,s*S,1.1,1.3,2.5);for(const v of[-4.5,0,4.5])K.el('sash',5.32,v,E,5.4,1.3,2.5);for(const s of[-1,1])K.box('ashlar',-1,1,s*6.2-.4,s*6.2+.4,9.4,12.8,c)},
 'Hackney Town Hall'(put,id){const K=kit(put,id,12.7,-564.2,.0526),c=STONE,b=STOCK;
  K.box('ashlar',-8.2,6.5,-15,15.4,0,10,c,'roof',0,LEAD);K.box('ashlar',-7,9.4,-7.6,9.4,0,12.6,c,'roof',0,LEAD);K.cyl('stock',-8,.9,8.6,8.6,0,10.4,18,b,{a0:HP,a1:3*HP,cap:'roof'});K.cyl('ashlar',-8,.9,8.8,8.8,10,10.5,18,c,{a0:HP,a1:3*HP});
  for(const y of[5.1,9.5])K.box('ashlar',-8.4,6.8,-15.25,15.65,y,y+.5,PALE,null);for(const y of[5.1,11.8])K.box('ashlar',-7.1,9.9,-8,9.8,y,y+.8,PALE);
  const V=[-6.1,-3,.9,4.8,7.9];V.forEach((v,i)=>{K.el(i===2?'triple':'round',9.4,v,E,6.7,i===2?3.2:1.7,i===2?4.6:3.9);if(i!==2)K.el('sash',9.4,v,E,1.5,1.6,3)});
  for(const v of[-7.3,-6.9,-4.6,-1.4,3.2,6.4,8.7,9.1]){K.box('ashlar',9.4,9.8,v-.2,v+.2,.6,5.1,PALE);K.box('ashlar',9.4,9.8,v-.2,v+.2,5.9,11.8,PALE)}
  for(const v of[-11.4,12.4]){K.el('triple',6.5,v,E,6,3.4,3.3);for(const e of[-1.1,0,1.1])K.el('sash',6.5,v+e,E,1.4,1,2.9)}
  for(let i=0;i<8;i++)K.el('balus',9.5,-7.6+1.06+i*2.125,E,12.6,2.1,1.3);K.box('ashlar',9,9.6,-7.6,9.4,13.8,14,PALE);for(const s of[-7.5,9.3])for(let i=0;i<7;i++)K.el('balus',8.4-i*2.1,s,s<0?N:S,12.6,2.1,1.3);
  K.box('ashlar',9,9.7,-.9,2.7,12.6,15,PALE);K.cyl('ashlar',9.35,.9,1.2,.1,15,17,6,PALE);K.el('clock',9.7,.9,E,12.9,1.9,1.9);
  K.box('ashlar',9.4,12.6,-1.9,3.8,0,.5,c);for(const v of[-1.6,-.9,2.8,3.5])K.cyl('ashlar',12.1,v,.3,.27,.5,4.4,10,PALE);K.box('ashlar',9.4,12.7,-2,3.9,4.4,5.4,PALE);K.el('archdoor',9.4,.9,E,.5,2.4,3.8);
  for(const s of[-1,1]){for(let i=0;i<4;i++)for(const y of[1.4,6.1])K.el('sash',-6+i*3.4,s<0?-15:15.4,s*S,y,1.3,2.8);for(const y of[1.4,6.1])for(const e of[9.8,13])K.el('sash',-8.2,s*e+(s>0?.4:0),W,y,1.3,2.8);K.box('stock',-4,-2,s*6.4+.9-.6,s*6.4+.9+.6,12.6,16.6,b)}
  for(let i=0;i<5;i++){const a=HP+W*(i+.5)/5;for(const y of[1.4,6])K.el('round',-8+8.5*Math.cos(a),.9+8.5*Math.sin(a),a,y,1.5,3)}},
 'Hackney Station'(put,id){const K=kit(put,id,0,-795.7,-.02),c=[1.02,.92,.68];
  // booking office: yellow brick with bands of pale stone, two floors, facing Mare Street
  K.box('stock',21,38.8,-11.4,-.6,0,10.6,c,'roof',0,LEAD);K.box('stock',4,21,-7.4,-.6,0,10,c,null);K.roof('stock',4,21,-7.4,-.6,10,1.8,c,{hip0:3});
  for(const[y,t,d]of[[0,.8,.15],[5.2,.45,.18],[7,.25,.1],[10,.7,.35]])K.box('ashlar',21-d,38.8+d,-11.4-d,-.6+d,y,y+t,STONE,y?'ashlar':null);K.box('stock',38.2,38.9,-9,-3,10.7,12.2,c);K.box('ashlar',38,39.1,-9.2,-2.8,12,12.4,STONE);K.box('ashlar',38.85,39,-8,-4,10.9,11.8,PALE);
  K.el('archdoor',38.8,-6,E,.1,3.4,4.7);for(const v of[-9.8,-2.2]){K.el('round',38.8,v,E,1.4,1.5,3);K.el('round',38.8,v,E,6.1,1.5,3.2)}for(const v of[-7.3,-6,-4.7])K.el('round',38.8,v,E,6.1,1.25,3.3);
  for(let i=0;i<5;i++)for(const y of[1.2,6])K.el('round',23+i*3.3,-11.4,N,y,1.4,3.1);for(let i=0;i<4;i++)for(const y of[1.2,6])K.el('round',6.5+i*4,-7.4,N,y,1.4,3);
  // platforms on each side of the line, with their waiting rooms
  const pf=(u0,u1,v0,v1,w0,w1)=>{K.box('stock',u0,u1,v0,v1,0,6.3,[.8,.74,.62],null);K.box('ashlar',u0,u1,v0,v1,6.3,6.55,[.86,.84,.78]);const m=w1<v0+2;K.box('stock',-50.6,-21,w0,w1,0,9.8,c,null);K.roof('stock',-50.6,-21,w0,w1,9.8,1.7,c,{hip0:2,hip1:2});const f=m?S:N,e=m?w1:w0;for(let i=0;i<8;i++)K.el(i%3===1?'archdoor':'round',-49+i*3.75,e,f,i%3===1?6.6:7.1,1.3,i%3===1?2.7:2);for(let i=0;i<8;i++)K.el('sash',-49+i*3.75,m?w0:w1,-f,2,1.2,2.2);
   // timber canopy on iron posts
   const a=m?w1:w0-2.6,b=m?w1+2.6:w0;K.face('roof',m?[[-51,9,b],[-20,9,b],[-20,9.6,a],[-51,9.6,a]]:[[-51,9.6,b],[-20,9.6,b],[-20,9,a],[-51,9,a]],SLATE);for(let i=0;i<8;i++)K.cyl('ashlar',-50+i*4.2,m?b-.2:a+.2,.09,.07,6.5,9.05,6,IRON);K.box('ashlar',-51,-20,m?b-.06:a-.06,m?b+.06:a+.06,8.6,9.05,PALE)};
  pf(-58,4,-.4,5,-6.4,-.8);pf(-58,13,10.4,16.2,16.6,22)},
 'Sutton House'(put,id,q){poly(put,id,q,{H:9.8,k:'stock',c:RED,win:'sash',rows:3,gap:2.6,ww:1.15,rise:0,par:1});const p=at(375,-938,32),K=(a,b)=>{const A=p(...a),B=p(...b);return kit(put,id,A[0],A[1],Math.atan2(B[1]-A[1],B[0]-A[0]))},len=(a,b)=>Math.hypot(...[0,1].map(i=>p(...a)[i]-p(...b)[i]));
  const R=(a,b,w,h)=>K(a,b).roof('stock',0,len(a,b),-w/2,w/2,9.8,h,RED,{o:.1,rc:TILE});R([287,165],[283,268],8.2,3.4);R([415,195],[415,385],8,3.4);R([300,212],[410,232],8,3.2);R([282,262],[252,355],6,2.6);
  {const g=kit(put,id,...p(352,186),.15);g.el('door',0,-.35,N,.1,1.7,3)}
  for(const[x,y]of[[258,215],[262,320],[345,250],[462,300]]){const g=kit(put,id,...p(x,y),.1);g.box('stock',-.6,.6,-1.1,1.1,8,15,RED);g.box('stock',-.75,.75,-1.25,1.25,14.3,14.8,RED);for(const e of[-.6,.6])g.cyl('stock',0,e,.2,.17,15,15.7,6,[1.1,.6,.4],{})}},
 'Britannia Theatre'(put,id,q){poly(put,id,q,{H:9,rise:0,win:'sash',gap:7,rows:2,ww:1.1,wh:2});const p=at(-1722.7,1084.8,40),a=p(530.5,259),b=p(528,378),L=Math.hypot(b[0]-a[0],b[1]-a[1]),K=kit(put,id,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[1]-a[1],b[0]-a[0])-HP),h=L/2,c=PALE;
  // the stone front on Hoxton Street: iron and glass below, three storeys and dormers above
  K.box('stock',-12,-.5,-h,h,0,14.4,STOCK,'roof');K.box('ashlar',-.6,0,-h,h,4.4,14.4,c);K.box('ashlar',-.6,.05,-h,h,0,4.4,[.3,.2,.16]);K.box('ashlar',-.6,.5,-h,h,4.2,4.9,PALE);K.box('ashlar',0,.9,-h,h,13.6,14.4,PALE);K.box('ashlar',0,.2,-h,h,9.2,9.5,PALE);
  const X=[-h+.4,-h*.4,h*.4,h-.4],V=[[-.82,-.58],[-.24,0,.24],[.58,.82]].flat().map(v=>v*h);for(const v of X){K.box('ashlar',0,.35,v-.4,v+.4,4.9,13.6,PALE);K.cyl('ashlar',.25,v,.4,.1,4.9,6.6,6,c);K.cyl('ashlar',.3,v,.55,.1,14.4,16.2,6,c)}for(const v of V){K.el('segment',.0,v,E,5.6,1.25,3.1);K.el('segment',0,v,E,10,1.2,2.8)}
  K.box('ashlar',-6,-.4,-h*.4,h*.4,14.4,18,c,'roof');for(const v of[-.24,0,.24])K.el('segment',-.4,v*h,E,15,1.1,2.4);K.box('ashlar',-6.2,-.2,-h*.44,h*.44,17.7,18.2,PALE);for(const s of[-1,1]){K.box('ashlar',-2,-.4,s*h*.7-1.1,s*h*.7+1.1,14.4,16.8,c);K.el('segment',-.4,s*h*.7,E,14.8,1.4,1.9)}
  for(let i=0;i<9;i++)K.el(i%3===1?'door':'sash',.05,-h+L*(i+.5)/9,E,.2,1.45,3.7,[.55,.42,.34]);K.face('roof',[[2.6,4.3,h],[2.6,4.3,-h],[0,5,-h],[0,5,h]],LEAD);for(const v of X)K.cyl('ashlar',2.4,v,.1,.08,0,4.3,8,IRON);K.box('ashlar',2.55,2.65,-h,h,4,4.4,[.45,.28,.22]);K.tri('ashlar',[2.7,4.3,2.6],[2.7,4.3,-2.6],[2.7,5.7,0],[.45,.28,.22]);
  // the auditorium and stage behind
  const o=p(120,140),e=p(436,140),f=p(120,372),G=kit(put,id,o[0],o[1],Math.atan2(e[1]-o[1],e[0]-o[0])),l=Math.hypot(e[0]-o[0],e[1]-o[1]),w=Math.hypot(f[0]-o[0],f[1]-o[1]);G.box('stock',4,l-1,2.5,w-2,8,14.5,STOCK,null);G.roof('stock',4,l-1,2.5,w-2,14.5,5.4,STOCK,{hip0:6,hip1:6});G.box('ashlar',l/2-2,l/2+2,w/2-1.2,w/2+1.2,19.2,21.2,LEAD)},
 "St Luke's Church"(put,id){const p=at(435,-706,32);church(put,id,p(155,320),p(415,280),17.4,{aisles:1,h:5.5,nh:10.5,win:'tracery',chancel:[9.2,8.2],tower:[3.6,9.6,2.75,17,17]})},
 'Christ Church'(put,id){const p=at(190,456,32);church(put,id,p(188,340),p(385,278),18.6,{k:'stock',c:[1,.8,.62],aisles:1,h:5,nh:10.5,win:'tracery',chancel:[4.6,9.4,1],cote:1})},
 "St Michael and All Angels' Church"(put,id){const p=at(-214,2,32);church(put,id,p(108,302),p(385,290),17.6,{aisles:1,h:5.4,nh:10.4,chancel:[11,9.6],cote:0})},
 'Unitarian chapel'(put,id){const p=at(395,-521,32),K=church(put,id,p(165,336),p(392,284),11.8,{h:6.8,win:'tracery',rise:6,trans:[20.2,23,8],chancel:[2,8]});const t=K.at(1,5.4);t.box('rag',-1.2,1.2,-1.2,1.2,0,11,RAG,'ashlar');t.cyl('rag',0,0,1.25,1.1,11,14,8,RAG);t.cyl('ashlar',0,0,1.35,.05,14,21,8,STONE);K.box('rag',26,38,-5,5,0,4.2,RAG,null);K.roof('rag',26,38,-5,5,4.2,3,RAG)},
 "St John the Baptist's Church"(put,id){const p=at(-31,201,25);church(put,id,p(190,298),p(412,290),13.4,{aisles:1,h:4.8,nh:8.8,chancel:[8.2,7.6],tower:[-.6,-6,2.1,13.5,12]})},
 'Trinity Congregational Chapel'(put,id){const p=at(227,-410,32);church(put,id,p(328,452),p(276,158),16,{k:'stock',c:STOCK,h:9.8,rise:3.8,win:'sash',butt:0,front:(K,o)=>pedi(K,o,{win:'sash',n:6})})},
 'Cambridge Heath Congregational Chapel'(put,id){const p=at(-63,373,32);church(put,id,p(318,160),p(297,402),15.6,{aisles:1,h:6.4,nh:11.2,win:'tracery',tower:[1.6,6.4,2.5,19,19]})},
 'Mare Street Baptist Chapel'(put,id){const p=at(-79,87,32);church(put,id,p(416,338),p(152,232),17,{k:'stock',c:STOCK,h:10.4,rise:4,win:'round',butt:0,front:(K,o)=>{pedi(K,o,{n:6,win:'round',door:'archdoor'});const w=5.4;K.box('ashlar',-5,0,-w,w,0,1.2,STONE);for(let i=0;i<5;i++)K.box('ashlar',-5.2-i*.42,-5,-w,w,0,1.2-(i+1)*.2,STONE);for(let i=0;i<4;i++)K.cyl('ashlar',-4.3,-4.5+i*3,.5,.42,1.2,8.2,12,PALE);K.box('ashlar',-5,0,-w,w,8.2,9.4,PALE);K.roof('ashlar',-5,0,-w,w,9.4,2.2,PALE)}})},
 'Wesleyan Chapel'(put,id){const p=at(-63,-356,32);church(put,id,p(275,165),p(320,395),15.2,{k:'stock',c:STOCK,h:9.4,rise:3.8,win:'sash',butt:0,front:(K,o)=>{pedi(K,o,{win:'sash',n:4,c:STOCK.map(v=>v*1.05)});for(const v of[-1.8,1.8])K.cyl('ashlar',-1,v,.32,.28,.2,4.4,10,PALE);K.box('ashlar',-1.5,0,-2.4,2.4,4.4,5.2,PALE)}})},
 "St Thomas's Square Chapel"(put,id){const p=at(71,-200,25);church(put,id,p(160,298),p(445,300),14,{k:'stock',c:STOCK,h:8.6,rise:3.6,win:'round',butt:0,front:(K,o)=>pedi(K,o,{n:4,win:'round',door:'archdoor',c:[1.12,1.06,.92]})})},
 "Ram's Chapel"(put,id,q){const r=poly(put,id,q,{H:7.2,k:'stock',c:[1,.8,.62],win:'round',rows:2,gap:3,ww:1.2,hip:1,rise:2.8,par:1}),G=r.G,s=Math.cos(G.ang)>0?-1:1,T=G.at(s*(r.L/2-2.4),0);T.box('ashlar',-1.2,1.2,-1.2,1.2,7.2,11.4,PALE);for(const f of[E,S,W,N])T.el('louvre',1.2*Math.cos(f),1.2*Math.sin(f),f,9,1,2.1);T.cyl('roof',0,0,1.5,.1,11.4,13.2,8,LEAD);T.vane(0,0,13,1.5)},
 // ---- Haggerston, Hackney Road and Kingsland Road
 'Gasholder'(put,id,q){const v=q[3][0][0],n=v.length/2;let x=0,z=0;for(let i=0;i<n;i++){x+=v[i*2]/10/n;z+=v[i*2+1]/10/n}const r=Math.hypot(v[0]/10-x,v[1]/10-z)-.6,H=q[1],K=kit(put,id,x,z),m=Math.max(10,Math.round(r*.62)),f=.3+.55*Math.abs(Math.sin(x*3.7+z)),c=[.4,.42,.46],I=[.36,.4,.38],h=H*f,N=Math.max(20,m*2);
  K.cyl('stock',0,0,r+.5,r+.5,0,1.1,N,STOCK,{});K.cyl('ashlar',0,0,r-.9,r-.9,0,h,N,c);K.cyl('ashlar',0,0,r-.9,.1,h,h+r*.1,N,c);for(const y of[h*.5,h])K.cyl('ashlar',0,0,r-.8,r-.8,y-.25,y,N,[.32,.34,.38]);
  const L=r>20?[.34,.67,1]:[.5,1];for(let i=0;i<m;i++){const a=i*2*W/m,b=(i+1)*2*W/m,g=K.at(r*Math.cos(a),r*Math.sin(a),a);g.cyl('ashlar',0,0,.42,.26,0,H,6,I);g.box('ashlar',-.6,.6,-.6,.6,0,1.6,STONE);g.box('ashlar',-.45,.45,-.45,.45,H-.4,H+.5,I);const e=K.at(r*Math.cos(W/m)*Math.cos((a+b)/2),r*Math.cos(W/m)*Math.sin((a+b)/2),(a+b)/2),w=r*Math.sin(W/m);for(const y of L)e.box('ashlar',-.12,.12,-w,w,H*y-.75,H*y-.1,I)}},
 "St Mary's Church"(put,id){const c=[1.02,.98,.88];church(put,id,[-1070.7,624.8],[-1038.3,621.9],22.1,{k:'ashlar',c,aisles:1,h:6.6,nh:9.6,rise:4.2,chancel:[2.4,8],front:(K,o)=>{const t=K.at(1.6,0);
   t.box('ashlar',-3.6,3.6,-3.5,3.5,0,14,c,null);t.box('ashlar',-3.3,3.3,-3.2,3.2,14,31,c);for(const y of[7.4,14,22,30.7])t.box('ashlar',-3.75,3.75,-3.65,3.65,y,y+.35,STONE);
   for(const f of[E,S,W,N]){const a=Math.cos(f),b=Math.sin(f);t.el('lancet',3.3*a,3.2*b,f,16,1.1,4);t.el('lancet',3.3*a,3.2*b,f,8.6,1.2,4);t.el('clock',3.3*a,3.2*b,f,26.6,2.5,2.5);t.el('lancet',1.75*a,1.75*b,f,33,1.4,4.6)}t.el('gothicdoor',-3.6,0,W,.2,3,5.4);
   for(const u of[-3.1,3.1])for(const v of[-3,3]){t.cyl('ashlar',u,v,.62,.55,24,38,8,c);t.cyl('ashlar',u,v,.75,.05,38,42,8,STONE);const l=Math.atan2(-v,-u),g=t.at(u,v,l);g.face('ashlar',[[0,33.4,.15],[2.4,36.6,.15],[2.4,37.2,.15],[0,34.2,.15]],STONE);g.face('ashlar',[[0,33.4,-.15],[2.4,36.6,-.15],[2.4,37.2,-.15],[0,34.2,-.15]],STONE)}
   t.box('ashlar',-1.75,1.75,-1.75,1.75,31,38.4,c);for(const u of[-1.6,1.6])for(const v of[-1.6,1.6])t.cyl('ashlar',u,v,.35,.05,38.4,42.8,6,STONE);t.cyl('ashlar',0,0,1.5,.1,38.4,40,4,STONE);
   for(const v of[-10.6,10.6]){const g=K.at(.4,v);g.cyl('ashlar',0,0,2.7,2.5,0,14,8,c,{cap:'ashlar'});for(const y of[7,13.6])g.cyl('ashlar',0,0,2.8,2.8,y,y+.35,8,STONE);for(let i=0;i<8;i++){const a=(i+.5)*W/4;g.el('lancet',2.42*Math.cos(a),2.42*Math.sin(a),a,8.4,.95,4);g.cyl('ashlar',2.5*Math.cos(i*W/4),2.5*Math.sin(i*W/4),.22,.04,13.9,16,4,STONE)}g.cyl('ashlar',0,0,1.6,.1,14,17.4,8,STONE);g.vane(0,0,17.2,1.4)}
   for(const v of[-6.6,6.6]){K.roof('ashlar',-1.3,1,v-1.9,v+1.9,5.4,2.2,c,{cope:STONE});K.box('ashlar',-1.3,1,v-1.9,v+1.9,0,5.4,c,null);K.el('gothicdoor',-1.3,v,W,.2,1.7,3.6)}}})},
 "St Chad's Church"(put,id){const K=church(put,id,[-1223.2,926.2],[-1194.3,928.3],14.4,{k:'brick',c:[1,.56,.44],aisles:1,h:4.6,nh:11,rise:7,win:'lancet',butt:0,ch:10.6,chancel:[1.6,8.6,1],trans:[21.5,16.4,7.6]});K.box('ashlar',17,19.4,-1.2,1.2,16.6,19.2,LEAD);K.cyl('roof',18.2,0,1.9,.05,19.2,25.4,4,SLATE,{a0:W/4,a1:W/4+W*2});K.vane(18.2,0,25.2,1.5);for(const s of[-1,1])K.el('rose',21.5,s*8.2,s*S,10.4,3.2,3.2)},
 "St Columba's Church"(put,id){const K=church(put,id,[-1518.8,635.4],[-1496,635.1],16.6,{k:'brick',c:[1,.56,.44],aisles:1,h:5,nh:12,rise:6.8,win:'lancet',butt:0,ch:12,chancel:[5.4,9]});K.box('brick',13.6,21.6,-4.6,4.6,12,20,[1,.56,.44],null);K.cyl('roof',17.6,0,6.9,.05,19.9,26,4,SLATE,{a0:W/4,a1:W/4+W*2});for(const f of[E,S,W,N])for(const e of[-1.4,1.4])K.el('louvre',17.6+4*Math.cos(f)-e*Math.sin(f),4.6*Math.sin(f)+e*Math.cos(f),f,15.6,1.1,3)},
 "St Augustine's Church"(put,id){church(put,id,[-863.4,936.9],[-836,936.9],22.4,{k:'stock',c:STOCK,aisles:1,h:5,nh:12,rise:6.6,win:'lancet',chancel:[5.2,9.6],cote:1})},
 "St Paul's Church"(put,id){church(put,id,[-738.1,283],[-717.6,283],17.8,{aisles:1,h:5,nh:10,win:'tracery',chancel:[4.4,8],cote:1})},
 "St Thomas's Church"(put,id){church(put,id,[-1136.9,1215],[-1116,1213],14.4,{aisles:1,h:4.8,nh:9.4,win:'lancet',chancel:[3.6,7],cote:1})},
 "St Stephen's Church"(put,id){church(put,id,[-511.5,519.9],[-490.6,530.2],18.5,{aisles:1,h:5,nh:10,win:'tracery',chancel:[4.4,8.4],cote:1})},
 "St Anne's Church"(put,id){church(put,id,[-1751.4,620.6],[-1733,613.3],16.6,{k:'stock',c:STOCK,aisles:1,h:4.8,nh:9.8,win:'lancet',chancel:[5,8],cote:1})},
 "Queen's Road Baptist Chapel"(put,id){church(put,id,[-957.2,352.2],[-979.7,352.2],14.1,{k:'stock',c:STOCK,h:8.8,rise:3.6,win:'round',butt:0,front:(K,o)=>pedi(K,o,{n:4,win:'round',door:'archdoor'})})},
 'Methodist chapel'(put,id){church(put,id,[-1191.4,1094.5],[-1205,1071.1],12.6,{k:'stock',c:STOCK,h:8.8,rise:3.6,win:'round',butt:0,front:(K,o)=>pedi(K,o,{n:4,win:'round',door:'archdoor'})})},
 'Congregational chapel'(put,id){church(put,id,[-636.6,971.6],[-632.9,995],14,{k:'stock',c:STOCK,h:9,rise:3.6,win:'round',butt:0,front:(K,o)=>pedi(K,o,{n:4,win:'round',door:'archdoor'})})},
 // the almshouses round their garden: the chapel stands in the middle of the long range
 "Ironmongers' Almshouses"(put,id,q){const v=q[3][0][0],X=v.filter((_,i)=>i%2<1).map(a=>a/10),Z=v.filter((_,i)=>i%2).map(a=>a/10),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z),c=[.88,.76,.62],h=6.6,main=z1-z0>50;
  // f: the wall that looks on to the garden
  const K=main?kit(put,id,x0+.6,(z0+z1)/2):z0<900?kit(put,id,(x0+x1)/2,z1,-HP):kit(put,id,(x0+x1)/2,z0,HP),L=(main?z1-z0:x1-x0)/2,D=main?6.6:z1-z0;
  K.box('stock',0,D,-L,L,0,h,c,null);K.roofV('stock',0,D,-L,L,h,3.2,c,{o:.4,hip0:main?0:2.6,hip1:main?0:2.6,rc:[1.1,.98,.86]});K.box('ashlar',-.3,D+.3,-L-.3,L+.3,h-.45,h,PALE,null);
  const n=Math.round(L/1.75);for(let i=0;i<n;i++){const v=-L+2*L*(i+.5)/n;if(main&&Math.abs(v)<6.6)continue;for(const u of[0,D]){K.el('sash',u,v,u?E:W,3.9,1.15,1.95);K.el(i%4===1&&!u?'door':'sash',u,v,u?E:W,i%4===1&&!u?.1:.9,1.15,i%4===1&&!u?2.7:1.95)}}
  for(let i=0;i<=n/4;i++){const v=-L+.8+(2*L-1.6)*i/Math.floor(n/4);if(main&&Math.abs(v)<7)continue;K.box('stock',D/2-1,D/2+1,v-.45,v+.45,h+1.4,h+5.2,c);K.box('ashlar',D/2-1.1,D/2+1.1,v-.55,v+.55,h+4.9,h+5.2,STONE)}
  if(!main)return;const C=K.at(0,0),w=5.8,H=7.4;C.box('stock',-1.4,D+.8,-w,w,0,H,c,null);C.roof('stock',-1.4,D+.8,-w,w,H,3.4,c,{cope:PALE,rc:[1.1,.98,.86]});C.box('ashlar',-1.7,D+1,-w-.3,w+.3,H-.5,H,PALE,null);C.box('ashlar',-1.5,D+.9,-w-.1,w+.1,0,.8,PALE,null);
  for(const s of[-1,1]){for(let i=0;i<9;i++)C.box('ashlar',-1.5,-1,s*w-(s>0?(i%2?.5:.8):0),s*w+(s>0?.06:i%2?.5:.8)-(s<0?.06:0),.8+i*.68,.8+i*.68+.6,PALE);C.el('round',-1.4,s*3.3,W,1.9,2,4)}
  C.box('ashlar',-1.6,-1.3,-1.2,1.2,0,3.9,PALE);C.el('door',-1.6,0,W,.1,1.5,3.2);C.box('ashlar',-1.9,-1.3,-1.4,1.4,3.9,4.2,PALE);C.el('slit',-1.4,0,W,4.4,1.3,2.5);C.box('ashlar',-1.75,-1.45,-.22,.22,4.5,6.2,PALE);C.el('clock',-1.4,0,W,7.8,1.5,1.5);
  const T=C.at(1.6,0);T.box('ashlar',-1.1,1.1,-1.1,1.1,H+2,H+4.6,LEAD);for(const u of[-.75,.75])for(const v of[-.75,.75])T.box('ashlar',u-.16,u+.16,v-.16,v+.16,H+4.6,H+6.6,PALE);T.box('ashlar',-1.05,1.05,-1.05,1.05,H+6.6,H+6.9,PALE);T.cyl('roof',0,0,.95,.6,H+6.9,H+7.7,8,LEAD);T.cyl('roof',0,0,.6,.05,H+7.7,H+8.1,8,LEAD);T.vane(0,0,H+8,1.2)},
 // Columbia Market: a great gothic hall on the north, wings of shops and homes, a gatehouse tower on the south
 'Columbia Market'(put,id){const K=kit(put,id,-1249.2,1239.4,-.1107),c=[1,.93,.76],k='stock';
  for(const[u0,u1,g]of[[0,12.4,-1],[63.6,76.2,1]]){K.box(k,u0,u1,0,62,0,14.6,c,null);K.roofV(k,u0,u1,0,62,14.6,5,c,{cope:STONE,o:.4});for(const y of[3.6,14.1])K.box('ashlar',u0-.2,u1+.2,-.2,62.2,y,y+.4,STONE,null);
   for(let i=0;i<17;i++)for(const u of[u0,u1])for(let r=0;r<4;r++)K.el(r?'sash':'lancet',u,2+i*3.62,u===u0?W:E,r?1+r*3.45:.5,1.25,r?2.3:2.7);
   for(const v of[7,31,55])for(const u of[u0,u1]){const s=u===u0?-1:1;K.box(k,Math.min(u,u+s*.5),Math.max(u,u+s*.5),v-2.6,v+2.6,0,16,c,null);K.roof(k,Math.min(u-s*4,u+s*.5),Math.max(u-s*4,u+s*.5),v-2.6,v+2.6,16,3.8,c,{cope:STONE,o:.2});for(let r=0;r<4;r++)for(const e of[-1,1])K.el(r?'lancet':'gothicdoor',u+s*.5,v+e*1.2,s<0?W:E,r?1+r*3.5:.1,1.1,r?2.4:2.9)}
   for(const v of[0,62])for(let r=0;r<4;r++)for(const e of[-3.6,0,3.6])K.el(r?'sash':'lancet',(u0+u1)/2+e,v,v?S:N,r?1+r*3.45:.5,1.3,r?2.3:2.7);for(const v of[0,62])K.el('tracery',(u0+u1)/2,v,v?S:N,15,2,3.4);
   for(let i=0;i<6;i++)K.box(k,(u0+u1)/2-1,(u0+u1)/2+1,5+i*10.3,6+i*10.3,17.5,22,c)}
  // the hall
  const h0=20,h1=56,z0=-2.6,z1=13;K.box(k,h0,h1,z0,z1,0,7,c,'roof',0,LEAD);K.box(k,h0,h1,0,10.6,0,17.5,c,null);K.roof(k,h0,h1,0,10.6,17.5,9.5,c,{cope:STONE,o:.4});K.box('ashlar',h0-.2,h1+.2,-.2,10.8,17,17.5,STONE,null);K.box('ashlar',h0-.2,h1+.2,z0-.2,z1+.2,6.7,7.2,STONE,null);
  for(let i=0;i<8;i++){const u=h0+(h1-h0)*(i+.5)/8;for(const[v,f,s]of[[0,N,-1],[10.6,S,1]]){K.el('tracery',u,v,f,7.8,2.6,9);K.roofV(k,u-1.7,u+1.7,s<0?-.2:7.6,s<0?3:10.8,17.4,3.6,c,{cope:STONE,o:.15});K.el('gothicdoor',u,s<0?z0:z1,f,.3,2.6,5.4)}for(const v of[z0,z1]){const e=h0+(h1-h0)*i/8,s=v===z0?-1:1;K.box(k,e-.4,e+.4,Math.min(v,v+s*1),Math.max(v,v+s*1),0,8.6,c,'ashlar',0,STONE);K.cyl('ashlar',e,v+s*.5,.5,.05,8.6,12,4,STONE)}}
  for(const u of[h0,h1])K.el('tracery',u,5.3,u===h0?W:E,8.5,4.6,11);
  for(const[a,b]of[[12.4,20],[56,63.6]]){K.box(k,a,b,1,10,0,12,c,null);K.roof(k,a,b,1,10,12,4.4,c,{});for(const v of[1,10])K.el('gothicdoor',(a+b)/2,v,v>1?S:N,.1,3.4,5.6),K.el('tracery',(a+b)/2,v,v>1?S:N,6.4,2.4,4.6)}
  // its tower and spire
  {const t=K.at(38,14.4);t.box(k,-3.4,3.4,-3.4,3.4,0,24,c,null);t.box('ashlar',-3,3,-3,3,24,33,STONE);for(const y of[8,17,23.7,32.6])t.box('ashlar',-3.6,3.6,-3.6,3.6,y,y+.4,STONE);for(const f of[E,S,W,N]){const a=Math.cos(f),b=Math.sin(f);t.el('belfry',3*a,3*b,f,25,3.6,6.8);t.el('tracery',3.4*a,3.4*b,f,17.6,2.2,5.4);t.el('lancet',3.4*a,3.4*b,f,9,1.2,4)}t.el('gothicdoor',0,3.4,S,.1,3,5.4);
   for(const u of[-3.1,3.1])for(const v of[-3.1,3.1]){t.cyl('ashlar',u,v,.8,.7,20,34.5,8,STONE);t.cyl('ashlar',u,v,.95,.05,34.5,39,8,STONE)}t.cyl('ashlar',0,0,3,1.3,33,41,8,[.92,.9,.84]);t.cyl('ashlar',0,0,1.6,.05,41,48,8,STONE);t.vane(0,0,47.8,1.8)}
  // the covered walk round the court, open to it
  const A=(u,v)=>K.box('ashlar',u-.3,u+.3,v-.3,v+.3,0,4.4,STONE);for(let i=0;i<13;i++){const v=12+i*3.7;for(const u of[16,60])A(u,v)}for(const[a,b,s]of[[12.4,16.3,1],[59.7,63.6,-1]]){K.face('roof',[[a,s>0?6.4:4.9,11],[b,s>0?4.9:6.4,11],[b,s>0?4.9:6.4,58],[a,s>0?6.4:4.9,58]],SLATE);const u=s>0?16:60;K.box('ashlar',u-.25,u+.25,11,58,4.3,4.95,STONE)}
  // the south side: railings on a low wall, with the gatehouse in the middle
  for(const[a,b]of[[12.4,33],[43,63.6]]){K.box('ashlar',a,b,61.3,61.8,0,1,STONE);const n=Math.round((b-a)/3);for(let i=0;i<=n;i++)K.box(k,a+(b-a)*i/n-.35,a+(b-a)*i/n+.35,61.1,62,0,3.6,c,'ashlar',0,STONE);for(let i=0;i<n*8;i++)K.box('ashlar',a+(b-a)*(i+.5)/n/8-.04,a+(b-a)*(i+.5)/n/8+.04,61.5,61.58,1,3,DARK,null);K.box('ashlar',a,b,61.48,61.6,2.7,2.8,DARK)}
  for(const[a,b]of[[33,36],[40,43]])K.box(k,a,b,53,62,0,10,c,null);K.box(k,33,43,53,62,6,17,c,null);for(const v of[53,62])K.el('gothicdoor',38,v,v>53?S:N,.1,3.8,6),K.el('tracery',38,v,v>53?S:N,8.6,3,6.4);for(const u of[33,43])K.el('tracery',u,57.5,u<40?W:E,8.6,3,6.4);
  {const t=K.at(38,57.5);t.box('ashlar',-5.3,5.3,-4.8,4.8,16.8,17.3,STONE);t.box(k,-3.6,3.6,-3.6,3.6,17.3,25,c);for(const f of[E,S,W,N]){t.el('belfry',3.6*Math.cos(f),3.6*Math.sin(f),f,18.6,3.4,5.4)}for(const u of[-3.5,3.5])for(const v of[-3.5,3.5]){t.cyl('ashlar',u,v,.7,.6,17,26.4,8,STONE);t.cyl('ashlar',u,v,.85,.05,26.4,29.6,8,STONE)}t.box('ashlar',-3.9,3.9,-3.9,3.9,24.7,25.2,STONE);t.cyl('roof',0,0,4.6,1,25.2,30.6,4,SLATE,{a0:W/4,a1:W/4+W*2});t.cyl('ashlar',0,0,.9,.05,30.6,34,8,STONE);t.vane(0,0,33.8,1.4)}},
 // two platforms up on the viaduct
 'Haggerston Station'(put,id){const p=(x,y)=>[-1414+x*.27143,204+y*.27143],K=kit(put,id,...p(166,0),HP),c=[.95,.88,.7],Y=6.6;K.box('stock',.3,98,-3.4,3.4,5.5,Y,[.7,.66,.58],'ashlar');K.box('stock',.3,98,-13.6,-9.6,5.5,Y,[.7,.66,.58],'ashlar');K.box('stock',.3,98,-14,-13.6,5.5,9.4,c);
  for(const[a,b]of[[6,16.5],[22,31],[37,46],[66,76]]){K.box('stock',a,b,-1.8,1.6,Y,9.8,c,null);K.roof('stock',a,b,-1.8,1.6,9.8,1.4,c,{hip0:1.4,hip1:1.4});for(const v of[-1.8,1.6])for(let i=0;i<3;i++)K.el(i===1?'archdoor':'round',a+(b-a)*(i+.5)/3,v,v>0?S:N,i===1?Y+.05:Y+.7,1.3,i===1?2.6:1.9)}
  K.face('roof',[[4,9.6,-3.2],[78,9.6,-3.2],[78,10.1,0],[4,10.1,0]],SLATE);K.face('roof',[[4,9.6,3.2],[78,9.6,3.2],[78,10.1,0],[4,10.1,0]],SLATE);for(let i=0;i<13;i++)for(const v of[-2.8,2.8])K.cyl('ashlar',4.4+i*6.1,v,.09,.07,Y,9.65,6,IRON);
  K.face('roof',[[4,9.5,-10],[60,9.5,-10],[60,10,-13.6],[4,10,-13.6]],SLATE);for(let i=0;i<10;i++)K.cyl('ashlar',4.4+i*6.1,-10.2,.09,.07,Y,9.55,6,IRON);},
 // ---- Dalston, De Beauvoir and Kingsland
 "St Jude's Church"(put,id){const K=church(put,id,[-1693.7,-989.4],[-1666,-986.5],18,{aisles:1,nh:11,trans:[22,22,8.6],chancel:[10.5,10]});
  // the slim stone tower and spire on the south side
  const T=K.at(16,9.6);T.box('rag',-2.5,2.5,-2.5,2.5,0,14,RAG,null);T.box('rag',-2.3,2.3,-2.3,2.3,14,20,RAG,'ashlar');for(const y of[7,13.8,19.7])T.box('ashlar',-2.7,2.7,-2.7,2.7,y,y+.35,STONE);for(const f of[E,S,W,N]){const a=Math.cos(f),b=Math.sin(f);T.el('belfry',2.3*a,2.3*b,f,14.8,1.9,4.4);T.el('lancet',2.5*a,2.5*b,f,8.4,1,3.4);T.el('lancet',1.5*a,1.5*b,f,22.6,.8,2.6)}T.el('gothicdoor',0,2.5,S,.1,1.8,3.2);T.cyl('ashlar',0,0,2.25,.08,20,36.5,8,[1,.97,.88],{a0:W/8,a1:W/8+W*2});for(const u of[-2.1,2.1])for(const v of[-2.1,2.1])T.cyl('ashlar',u,v,.4,.05,20,22.6,4,STONE);T.vane(0,0,36.3,1.4)},
 "St Andrew's Church"(put,id){church(put,id,[-1669,416],[-1643.2,420.4],18.6,{k:'stock',c:STOCK,aisles:1,nh:11,cote:1})},
 'Holy Trinity Church'(put,id){const K=church(put,id,[-1194.1,-490.5],[-1175,-490.4],15,{k:'brick',c:RED,aisles:1,nh:11.5,rise:6.5,butt:0,trans:[23.8,15,7.4],chancel:[10,9],ch:11.5});const T=K.at(23.8,0);T.box('brick',-4,4,-4,4,0,22.5,RED,null);for(const y of[17,22.1])T.box('ashlar',-4.12,4.12,-4.12,4.12,y,y+.3,[.9,.62,.5]);T.cyl('roof',0,0,6.1,.2,22.3,31,4,[1.05,1.05,.95],{a0:W/4,a1:W/4+W*2});T.vane(0,0,30.8,1.4);for(const f of[E,S,W,N])for(const s of[-1,1])T.el('louvre',4*Math.cos(f)-s*1.7*Math.sin(f),4*Math.sin(f)+s*1.7*Math.cos(f),f,17.7,1.7,4.1);
  for(const s of[-1,1])K.el('rose',23.8,s*7.5,s*S,10.2,2.8,2.8);T.cyl('brick',4.2,-4.2,1.25,1.25,0,26,10,RED);T.cyl('ashlar',4.2,-4.2,1.4,1.4,25.6,26,10,STONE);T.cyl('ashlar',4.2,-4.2,1.35,.05,26,30,10,[.95,.8,.68])},
 "All Saints' Church, Haggerston"(put,id){const K=church(put,id,[-1227.2,102.3],[-1200,104.7],17,{aisles:1,gab:1,win:'tracery',nh:9.4,h:6.4,chancel:[4.5,8.6]});const p=K.at(4.2,10);p.box('rag',-1.9,1.9,-1.9,1.9,0,3.4,RAG,null);p.roofV('rag',-1.9,1.9,-1.9,1.9,3.4,2.2,RAG,{cope:STONE});p.el('gothicdoor',0,1.9,S,.1,2,3.4)},
 "St Mark's Church, Dalston"(put,id){const c=[.92,.88,.78],Q=[1.06,.98,.8];const K=church(put,id,[-1026.2,-1049.5],[-987.7,-1050.6],23,{k:'rag',c,aisles:1,nh:14.5,h:7,rise:8,trans:[30,27,9],chancel:[.6,10.5,1]});
  // small gables along the high windows, and the tall banded tower
  for(let i=0;i<5;i++)for(const s of[-1,1]){const u=3+i*4.6,a=s>0?2.5:-6.9;K.roofV('rag',u-1.4,u+1.4,a,a+4.4,14.4,2.4,c,{cope:STONE,o:.15})}
  const T=K.at(2.7,10.2);T.box('rag',-3.9,3.9,-3.9,3.9,0,21,c,null);T.box('rag',-3.6,3.6,-3.6,3.6,21,31,c,'ashlar');for(const y of[4.6,8,11.4,14.6,17.8,20.8,23.4,30.6])T.box('ashlar',-4.03+(y>21?.3:0),4.03-(y>21?.3:0),-4.03+(y>21?.3:0),4.03-(y>21?.3:0),y,y+.4,Q);
  for(const f of[E,S,W,N]){const a=Math.cos(f),b=Math.sin(f);for(const s of[-1,1])T.el('belfry',3.6*a-s*1.35*b,3.6*b+s*1.35*a,f,23.9,2,6.2);T.el('lancet',3.9*a,3.9*b,f,12,1.2,2.5);T.el('rose',3.9*a,3.9*b,f,8.5,2.2,2.2);T.el('lancet',3.9*a,3.9*b,f,15.1,1.2,2.6)}T.el('gothicdoor',0,3.9,S,.1,2.4,4.2);
  for(const u of[-3.4,3.4])for(const v of[-3.4,3.4]){T.cyl('ashlar',u,v,1,.95,21,33.4,8,Q);T.cyl('ashlar',u,v,1.2,.05,33.4,37.4,8,STONE)}
  T.cyl('ashlar',0,0,2.5,2.4,31,37.2,8,Q);T.cyl('ashlar',0,0,2.65,2.65,36.9,37.3,8,STONE);for(let i=0;i<8;i++){const a=(i+.5)*W/4;T.el('lancet',2.27*Math.cos(a),2.27*Math.sin(a),a,31.8,1.05,4.6)}T.cyl('ashlar',0,0,2.6,.08,37.2,44,8,[.92,.9,.84]);T.vane(0,0,43.8,1.6)},
 "St Bartholomew's Church, Dalston"(put,id){church(put,id,[-977.4,-730.2],[-959,-742.3],17.8,{k:'stock',c:STOCK,aisles:1,nh:11.5,cote:1})},
 "St Philip's Church, Dalston"(put,id){const K=church(put,id,[-831.4,-370.3],[-808.5,-370.9],16.4,{k:'stock',c:STOCK,h:9.5,rise:4.5,chancel:[3.5,8],tower:[-2.7,0,2.6,20,15]});for(const u of[0,22.9])for(const v of[-8.2,8.2]){K.cyl('stock',u,v,.9,.9,0,12.4,8,STOCK);K.cyl('ashlar',u,v,1,.05,12.4,15.2,8,STONE)}},
 "St Peter's Church, De Beauvoir Town"(put,id){const K=church(put,id,[-1691.4,-92.5],[-1665.2,-90.4],13.6,{k:'stock',c:STOCK,h:9.5,rise:4,chancel:[5.5,8]});const T=K.at(-2.7,0);T.box('stock',-2.7,2.7,-2.7,2.7,0,26,STOCK,'roof');for(const y of[6,12,18.6,25.6])T.box('ashlar',-2.85,2.85,-2.85,2.85,y,y+.35,STONE);T.battle('stock',2.8,26,STOCK,2.8,4);for(const f of[E,S,W,N])T.el('belfry',2.7*Math.cos(f),2.7*Math.sin(f),f,19.4,1.8,5),T.el('lancet',2.7*Math.cos(f),2.7*Math.sin(f),f,13,1,4);T.el('gothicdoor',-2.7,0,W,.1,2,3.4);for(const u of[-2.7,2.7])for(const v of[-2.7,2.7]){T.cyl('ashlar',u,v,.6,.55,0,27.6,8,STONE);T.cyl('ashlar',u,v,.65,.05,27.6,30.4,8,STONE)}for(const s of[-1,1])K.box('stock',-2.6,0,s>0?2.7:-5.6,s>0?5.6:-2.7,0,6.6,STOCK,'roof')},
 'Hackney Downs Congregational Chapel'(put,id){church(put,id,[-285.9,-1084.4],[-308.4,-1087.5],14,{aisles:1,nh:10.5,tower:[-3.3,-5.6,1.8,15,11]})},
 'Hamburg Lutheran Church'(put,id){const c=[1,.9,.66],K=church(put,id,[-813,-784],[-813.6,-757],10.4,{k:'stock',c,h:9,rise:8,trans:[19.5,16.5,8],front:(K,{w})=>{
   // the stone front: a deep arch with a round window, a gabled door and two spired turrets
   K.box('ashlar',-.3,0,-3.4,3.4,0,11,PALE);K.el('rose',-.3,0,W,6,4.4,4.4);K.roof('ashlar',-1.5,0,-1.9,1.9,3.6,2.6,PALE,{o:.1,rc:[1.3,1.3,1.25]});K.box('ashlar',-1.5,0,-1.9,1.9,0,3.6,PALE,null);K.el('gothicdoor',-1.5,0,W,.1,2,3.7);for(const v of[-1.1,0,1.1])K.el('lancet',0,v,W,11.4,.8,3);
   for(const s of[-1,1]){K.box('ashlar',-.7,.9,s*(w-.6)-.8,s*(w-.6)+.8,0,5.4,PALE);K.box('stock',-.4,.9,s*(w-.6)-.7,s*(w-.6)+.7,5.4,13,c);K.cyl('ashlar',.25,s*(w-.6),1,1,13,15.6,8,PALE);K.cyl('ashlar',.25,s*(w-.6),1.15,.05,15.6,20,8,STONE)}K.vane(0,0,17,1.4)}});
  // the tall spire on the west side, seen beside the hospital on a 1906 postcard
  const T=K.at(17,7);T.box('stock',-2.2,2.2,-2.2,2.2,0,19,c,'ashlar');for(const y of[6,12.4,18.7])T.box('ashlar',-2.35,2.35,-2.35,2.35,y,y+.35,STONE);for(const f of[E,S,W,N]){const a=Math.cos(f),b=Math.sin(f);T.el('belfry',2.2*a,2.2*b,f,13.2,2.2,5);T.el('lancet',2.2*a,2.2*b,f,7.4,.9,3);T.el('lancet',1.55*a,1.55*b,f,20.6,.9,3)}T.cyl('ashlar',0,0,2.3,.08,19,38,8,[.92,.9,.84],{a0:W/8,a1:W/8+W*2});for(const u of[-2,2])for(const v of[-2,2])T.cyl('ashlar',u,v,.45,.05,19,23,6,STONE);T.vane(0,0,37.8,1.4)},
 'German Hospital'(put,id,q){poly(put,id,q,{H:3.2,k:'brick',c:RED,rise:0});const c=RED,wn=(K,u0,u1,v,f,ys,g=2.9)=>{const n=Math.max(1,Math.round((u1-u0)/g));for(let i=0;i<n;i++)for(const y of ys)K.el('sash',u0+(u1-u0)*(i+.5)/n,v,f,y,1.35,2.3)};
  const K=kit(put,id,0,0),st=(u,m,y,h=4.6)=>{K.box('brick',u-.9,u+.9,m-.45,m+.45,y,y+h,c);K.box('ashlar',u-1,u+1,m-.55,m+.55,y+h-.5,y+h-.2,STONE)};
  // the long ward block: three floors and an attic with little gables, a curved gable in the middle
  const a=-794.6,b=-728.2,n=-782.7,z=-772.4,H=11.6;K.box('brick',a,b,n,z,0,H,c,null);K.roof('brick',a+7,b-7,n,z,H,5,c,{o:.3});for(const[u,e]of[[a,a+7],[b-7,b]])K.box('brick',u,e,n-.3,z+.3,0,H+1.4,c,'roof');for(const y of[3.9,7.8,H-.3])K.box('ashlar',a-.1,b+.1,n-.12,z+.12,y,y+.3,STONE,null);
  for(const u of[a+7,b-7])steps(K,'brick',u,n,z,H,5.2,c,7);wn(K,a,b,n,N,[1,4.8,8.6]);wn(K,a,b,z,S,[1,4.8,8.6]);for(const u of[a,b])for(const m of[n+2.6,z-2.6])for(const y of[1,4.8,8.6])K.el('sash',u,m,u===a?W:E,y,1.35,2.3);
  for(let i=0;i<9;i++){const u=a+12+i*(b-a-24)/8;if(i===4)continue;for(const s of[-1,1]){const v=s<0?n:z;K.roofV('brick',u-1.3,u+1.3,s<0?n-.05:z-3,s<0?n+3:z+.05,H,2.8,c,{cope:STONE,o:.1});K.el('sash',u,v+s*.05,s*S,H-.1,.9,1.7)}}
  {const u=(a+b)/2;for(const s of[-1,1]){const v=s<0?n-.4:z+.4;K.box('brick',u-3.4,u+3.4,Math.min(v,v-s*3),Math.max(v,v-s*3),0,14.4,c,'roof');K.cyl('brick',u,v-s*.3,2.6,2.6,14.4,14.4,12,c);for(const[w,y0,y1]of[[2.7,14.4,15.6],[2,15.6,16.8],[1.2,16.8,17.8]])K.box('brick',u-w,u+w,v-.35,v+.35,y0,y1,c,'ashlar',0,STONE);K.el('rose',u,v+s*.36,s*S,14.6,1.6,1.6);for(const e of[-1.8,0,1.8])for(const y of[4.8,8.6])K.el('sash',u+e,v,s*S,y,1.25,2.3)}}
  for(const u of[a+5,-778,-768.5,-754,-745,b-5])st(u,(n+z)/2,H+2.4);
  // the entrance block to the north: two wings with stepped gables and a stone balcony between them
  K.box('brick',-775.7,-745.7,-802.4,-790.4,0,7.4,c,null);K.roof('brick',-775.7,-745.7,-802.4,-790.4,7.4,5,c,{cope:STONE});K.box('brick',-762.9,-756,-790.4,n,0,7.4,c,'roof');K.box('brick',-767,-753,z,-763.8,0,H,c,'roof');wn(K,-767,-753,-763.8,S,[1,4.8,8.6],3.4);
  for(const[u0,u1]of[[-775.6,-768.3],[-752.9,-745.6]]){const m=(u0+u1)/2;K.box('brick',u0,u1,-812.7,-802,0,7.8,c,null);K.roofV('brick',u0,u1,-812.7,-799,7.8,4.6,c,{o:.2});const g=K.at(m,-812.7,HP);steps(g,'brick',0,-3.65,3.65,7.8,4.9,c,7);for(const y of[1.1,4.8]){K.el('sash',m,-812.7,N,y,2.6,2.5);for(const v of[-809,-805])for(const[w,f]of[[u0,W],[u1,E]])K.el('sash',w,v,f,y,1.3,2.3)}K.el('clock',m,-813,N,9,1.2,1.2)}
  K.box('brick',-768.3,-752.9,-804.6,-802.4,0,4.4,c,'roof');for(let i=0;i<7;i++)K.el('balus',-767.2+i*2.2,-804.6,N,4.4,2.2,1.1);K.box('ashlar',-768.3,-752.9,-804.75,-804.5,4.1,4.4,PALE);K.box('ashlar',-762.1,-759.1,-805.6,-804.6,0,4.6,PALE);K.el('archdoor',-760.6,-805.6,N,.1,1.9,3.8);for(const u of[-766,-764,-757.2,-755.2])K.el('sash',u,-804.6,N,1.1,1.3,2.4);
  for(const u of[-765.5,-760.6,-755.7]){K.roofV('brick',u-1.4,u+1.4,-802.6,-799,7.2,3,c,{cope:STONE,o:.1});K.el('sash',u,-802.6,N,5.6,1.2,2.2)}for(const u of[-770,-751.4])st(u,-796.4,10,5)},
 'Metropolitan Hospital'(put,id,q){const big=q[3][0][0].length>60;poly(put,id,q,{H:16.8,k:'stock',c:[.86,.72,.58],win:'sash',rows:5,gap:2.7,ww:1.2,wh:2.1,par:1,hip:1,rise:big?0:3});if(!big)return;
  // the red front block on Kingsland Road, with stone bays, a balcony and a gabled porch. K faces the road along +u
  const K=kit(put,id,-1446.35,-41.8,.092),c=[1,.56,.44],P2=PALE;K.box('brick',-9,.35,-6.2,6.2,0,20,c,'roof');for(const[y,t]of[[4.6,.7],[8.6,.3],[12.4,.3],[16.2,.5],[19.6,.5]])K.box('ashlar',-9.1,.6,-6.35,6.35,y,y+t,P2,null);
  for(const v of[-3.6,3.6]){for(const y of[5.5,9.1]){K.box('ashlar',.3,1.5,v-1.7,v+1.7,y,y+3.2,P2);K.el('sash',1.5,v-.75,E,y+.5,1.2,2.4);K.el('sash',1.5,v+.75,E,y+.5,1.2,2.4)}K.el('balus',1.5,v,E,12.3,3.2,1);for(const e of[-.8,.8]){K.el('sash',.35,v+e,E,13.1,1.1,2.4);K.el('sash',.35,v+e,E,16.9,1.1,2.2);K.el('lancet',.35,v+e*1.2,E,.9,1.3,3.4)}}
  for(const y of[5.7,9.3,13.1,16.9])K.el('sash',.35,0,E,y,1.2,2.4);K.box('ashlar',.3,1.8,-1.5,1.5,0,3.8,P2,null);K.roof('ashlar',.3,1.8,-1.5,1.5,3.8,2,P2,{o:.1});K.el('gothicdoor',1.8,0,E,.6,1.7,3.2);for(let i=0;i<4;i++)K.box('ashlar',1.8,3.4-i*.4,-1.5,1.5,i*.18,(i+1)*.18,STONE);
  for(const v of[-3.6,3.6]){K.box('brick',-.1,.5,v-1.5,v+1.5,20,21.8,c);K.tri('ashlar',[.55,21.8,-1.7+v],[.55,21.8,1.7+v],[.55,23.2,v],P2);K.tri('ashlar',[-.1,21.8,1.7+v],[-.1,21.8,-1.7+v],[-.1,23.2,v],P2)}for(let i=0;i<8;i++)K.box('ashlar',.2,.5,-6+i*1.7,-5.7+i*1.7,20,20.9,P2);for(const v of[-5.4,5.4])K.box('brick',-5,-3.6,v-.6,v+.6,20,24,c);
  for(const s of[-1,1])for(const u of[-7,-4.2,-1.6])for(const y of[1,5.5,9.3,13.1,16.9])K.el('sash',u,s*6.2,s*S,y,1.2,2.2)},
 'Colosseum and Amphitheatre'(put,id,q){poly(put,id,q,{H:10,k:'stock',c:STOCK,win:'round',low:'archdoor',rows:2,gap:4.2,ww:1.6,wh:2.8,par:1,hip:1,rise:6.5})},
 // ---- Bethnal Green
 "St Peter's Church, Bethnal Green"(put,id){const F=[.62,.63,.6];const K=church(put,id,[-610.6,1094.2],[-581.7,1087.3],15,{k:'rag',c:F,win:'round',h:9,rise:3.4,front:(K,{w})=>{for(const s of[-1,1])K.el('round',0,s*5,W,3.4,1.2,3.6),K.box('ashlar',-.3,.2,s*7.1-.5,s*7.1+.5,0,9,[1,.9,.7])}});
  // flint tower with a clock, then an eight-sided belfry and a short stone spire
  const T=K.at(-1.4,0),B=[1,.9,.7];T.box('rag',-2.7,2.7,-2.7,2.7,0,15.4,F,'ashlar');for(const u of[-2.7,2.7])for(const v of[-2.7,2.7]){T.box('ashlar',u-.3,u+.3,v-.3,v+.3,0,15.4,B);T.cyl('ashlar',u,v,.5,.05,15.4,19.4,6,B)}for(const y of[6.4,11,15])T.box('ashlar',-2.88,2.88,-2.88,2.88,y,y+.35,B);
  T.box('ashlar',-3.7,-2.6,-1.9,1.9,0,3.6,B,null);T.roof('ashlar',-3.7,-2.6,-1.9,1.9,3.6,2.4,B,{o:.1});T.el('archdoor',-3.7,0,W,.1,2.1,3.7);for(const f of[S,W,N]){const a=Math.cos(f),b=Math.sin(f);T.el('round',2.7*a,2.7*b,f,7.2,1,3);T.el('clock',2.7*a,2.7*b,f,12,2.3,2.3)}
  T.cyl('ashlar',0,0,2.3,2.2,15.4,22.4,8,B);for(let i=0;i<8;i++){const a=(i+.5)*W/4;T.el('louvre',2.12*Math.cos(a),2.12*Math.sin(a),a,16.4,1.05,5.2)}T.cyl('ashlar',0,0,2.5,2.5,22.2,22.6,8,STONE);T.cyl('ashlar',0,0,2.35,.06,22.6,31.4,8,[.82,.78,.68]);T.vane(0,0,31.2,1.2)},
 "St Jude's Church, Bethnal Green"(put,id){church(put,id,[-204.4,1139],[-178.6,1127],12.4,{k:'stock',c:STOCK,win:'round',h:9.5,rise:4,trans:[23,25,8],chancel:[.6,9,1],cote:1})},
 'St James the Less'(put,id){const c=[1.02,.9,.66],K=church(put,id,[542.5,912.6],[568.4,903.3],17.4,{k:'stock',c,win:'round',h:9.5,rise:4.4,chancel:[.6,9,1]});
  // the tall banded tower with rows of small arches and a four-sided spire
  const T=K.at(27,-8.6),D=[.74,.68,.56];T.box('stock',-2.9,2.9,-2.9,2.9,0,11,D,null);T.box('stock',-2.7,2.7,-2.7,2.7,11,23,D,'ashlar');for(const y of[6.4,10.8,13.4,16.4,22.6])T.box('ashlar',-3.05,3.05,-3.05,3.05,y,y+.4,STONE);
  for(const f of[E,S,W,N]){const a=Math.cos(f),b=Math.sin(f);for(const e of[-1.7,-.57,.57,1.7]){T.el('slit',2.7*a-e*b,2.7*b+e*a,f,11.4,.9,1.8);T.el('slit',2.7*a-e*b,2.7*b+e*a,f,14.1,.9,2.1)}for(const e of[-1.35,1.35])T.el('louvre',2.7*a-e*b,2.7*b+e*a,f,17.2,1.8,5);T.el('round',2.9*a,2.9*b,f,7,1.1,3)}
  T.cyl('ashlar',0,0,4.1,.08,23,34.5,4,[.86,.8,.66],{a0:W/4,a1:W/4+W*2});for(const u of[-2.6,2.6])for(const v of[-2.6,2.6])T.cyl('ashlar',u,v,.45,.05,23,25.6,4,STONE);T.vane(0,0,34.3,1.4)},
 'Approach Road Congregational Chapel'(put,id){church(put,id,[362.6,920.8],[394.6,936.3],17,{aisles:1,nh:11.5,tower:[1.2,-9.5,2.6,21,16]})},
 'Bethnal Green Museum'(put,id){const K=kit(put,id,42.4,1225.9,-.27),L=60.6,c=[1,.56,.44],w=19.4,h=10.6;K.box('brick',0,L,-w,w,0,h,c,null);for(const y of[4.9,h-.4])K.box('ashlar',-.2,L+.2,-w-.2,w+.2,y,y+.4,[.95,.62,.5],null);
  // three long roofs over the iron frame, each ending in a pointed brick gable with a wide arched window
  for(const m of[-12.93,0,12.93]){K.roof('brick',0,L,m-6.45,m+6.45,h,4.8,c,{o:0});K.box('ashlar',1,L-1,m-1.3,m+1.3,h+4.2,h+5,LEAD);for(const[u,f,s]of[[0,W,-1],[L,E,1]]){K.el('round',u,m,f,6.4,8.6,6);for(const e of[-1,1])K.face('brick',[[u+s*.25,h-.3,m+e*6.6],[u+s*.25,h+.4,m+e*6.6],[u+s*.25,h+5.3,m],[u+s*.25,h+4.6,m]],[.82,.44,.34])}}
  for(const v of[-w,-6.47,6.47,w])for(const[u,s]of[[0,-1],[L,1]])K.box('brick',Math.min(u,u+s*.6),Math.max(u,u+s*.6),Math.max(-w,v-.7),Math.min(w,v+.7),0,h+1.4,c,'ashlar',0,STONE);
  for(let i=0;i<14;i++)for(const s of[-1,1]){const u=L*(i+.5)/14;K.el('sash',u,s*w,s*S,1,2.2,3.4);K.box('ashlar',u-1.3,u+1.3,s>0?w:-w-.1,s>0?w+.1:-w,6.4,8.8,[1.05,.98,.84]);K.box('brick',u-2.35,u-1.95,s>0?w:-w-.3,s>0?w+.3:-w,0,h,c)}
  for(let i=0;i<12;i++){const v=-w+2*w*(i+.5)/12;for(const[u,f]of[[0,W],[L,E]])K.el(i===5||i===6?'door':'sash',u,v,f,i===5||i===6?.1:1,1.9,i===5||i===6?3.6:3.2)}},
 'City of London Chest Hospital'(put,id,q){const c=[1,.6,.46];poly(put,id,q,{H:13.2,k:'brick',c,win:'sash',rows:3,gap:3,ww:1.5,wh:2.7,par:1,rise:0});const K=kit(put,id,437.7,865.7,1.41);K.roof('brick',-34,30,-5,5,13.2,3.8,c,{hip0:4,hip1:4});
  // the square brick turret with stone corners and a domed lead top
  const T=K.at(-2,-1);T.box('brick',-2.3,2.3,-2.3,2.3,13.2,21,c,'ashlar');for(const u of[-2.1,2.1])for(const v of[-2.1,2.1])T.box('ashlar',u-.4,u+.4,v-.4,v+.4,13.2,21,PALE);for(const y of[16.4,20.6])T.box('ashlar',-2.65,2.65,-2.65,2.65,y,y+.5,PALE);for(const f of[E,S,W,N])T.el('round',2.3*Math.cos(f),2.3*Math.sin(f),f,17.3,1.7,3);T.cyl('roof',0,0,3.2,2.7,21.1,22.6,4,LEAD,{a0:W/4,a1:W/4+W*2});T.cyl('roof',0,0,2.7,.8,22.6,24.2,4,LEAD,{a0:W/4,a1:W/4+W*2});T.cyl('ashlar',0,0,.7,.1,24.2,25.6,8,PALE);T.vane(0,0,25.4,1.6);
  for(const u of[-26,-13,10,22]){K.box('brick',u-.6,u+.6,-.9,.9,15,19.8,c);K.box('ashlar',u-.7,u+.7,-1,1,19.2,19.5,PALE)}for(const[x,z,l]of[[459.3,836.9,11],[462.9,889.7,17]])kit(put,id,x,z,-.26).roof('brick',-l,l,-5,5,13.2,3.6,c,{hip1:4})},
 'Guinness Trust Buildings'(put,id,q){poly(put,id,q,{H:16.4,k:'brick',c:[.98,.78,.6],win:'sash',rows:6,gap:2.7,ww:1.1,par:1,hip:1,rise:2.6})},
 // the tall brick schools of the London School Board, with a little bell turret on the roof
 'Board school'(put,id,q){const r=poly(put,id,q,{H:13.4,k:'stock',c:STOCK,win:'sash',rows:3,gap:3.1,ww:1.7,wh:3.1,hip:1,rise:5,par:1});if(!r)return;const T=r.G;T.box('ashlar',-1,1,-1,1,16.6,20.2,PALE);for(const f of[E,S,W,N])T.el('louvre',Math.cos(f),Math.sin(f),f,18.2,1,1.8);T.cyl('roof',0,0,1.6,.05,20.2,23,4,SLATE,{a0:W/4,a1:W/4+W*2});T.vane(0,0,22.8,1.4);for(const s of[-1,1])T.box('stock',s*r.L*.28-.6,s*r.L*.28+.6,-r.w*.3-.8,-r.w*.3+.8,14,20,STOCK)},
 'Columbia Square flats'(put,id,q){poly(put,id,q,{H:15.4,k:'stock',c:[1,.93,.76],win:'sash',rows:5,gap:2.8,ww:1.15,par:1,hip:1,rise:3.6})}};
 LAND.any=(name)=>/(Road|Street|Crescent|Grove) School$/.test(name)?LAND['Board school']:/Church|Chapel|chapel|church|Synagogue|Tabernacle|Citadel/.test(name)?(put,id,q)=>poly(put,id,q,{H:Math.min(q[1],8.5),win:/chapel|Chapel|Citadel|Synagogue/.test(name)?'round':'lancet',rows:1,gap:3.6,ww:1.4,wh:4.6,par:1}):/School|school|Almshouses|Lodge|Asylum|Institut|Workhouse|Hospital|Priory|Vicarage|Home|Refuge/.test(name)?(put,id,q)=>poly(put,id,q,{win:'sash',gap:2.7,ww:1.15,par:1,hip:1,rise:Math.min(5,3.4)}):/Hall|Buildings|station|Club|baths/.test(name)?(put,id,q)=>poly(put,id,q,{win:'round',low:'sash',gap:3,ww:1.25,par:1,hip:1}):null;
window.LANDMARKS={sheets,get:n=>n&&(Object.prototype.hasOwnProperty.call(LAND,n)&&n!=='any'?LAND[n]:LAND.any(n)),names:Object.keys(LAND)};
})();
