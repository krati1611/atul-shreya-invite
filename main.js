(() => {
'use strict';
const C = window.INVITE, $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TAU = Math.PI*2, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return '#'+a.map((v,i)=>Math.round(lerp(v,b[i],t)).toString(16).padStart(2,'0')).join('')};
const GOLD='#e3b04b', LEAF='#ffe7a6', RANI='#a90f4b';
const PETAL=['#d81e5e','#f08413','#ffc02e','#ff7ba6'];
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ── canvas helpers ─────────────────────────────────────── */
function fit(cv){
  const r=cv.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2);
  cv.width=Math.round(cv.offsetWidth*d); cv.height=Math.round(cv.offsetHeight*d);
  const c=cv.getContext('2d'); c.d=d; c.w=cv.offsetWidth; c.h=cv.offsetHeight; return c;
}
const reset=c=>c.setTransform(c.d,0,0,c.d,0,0);
function sprite(w,h,draw,k=3){const v=document.createElement('canvas');v.width=w*k;v.height=h*k;const c=v.getContext('2d');c.scale(k,k);draw(c,w,h);v.lw=w;v.lh=h;return v}
function metal(c,x0,y0,x1,y1){const g=c.createLinearGradient(x0,y0,x1,y1);
  [[0,'#a26a1b'],[.18,'#ffeeb4'],[.34,'#d59c36'],[.52,'#fff6cf'],[.68,'#c1852a'],[.84,'#ffe9a4'],[1,'#a26a1b']].forEach(s=>g.addColorStop(...s));return g}

/* Mughal cusped arch, as path data. Used for walls, windows and the mandap. */
function arch(cx,base,hw,spring,top,n=4,bulge=.42){
  const ry=(spring-top)*.86, P=[];
  for(let k=0;k<=n;k++){const a=Math.PI-(Math.PI/2)*(k/n)*.93; P.push([Math.cos(a)*hw,spring-Math.sin(a)*ry])}
  const seg=[];
  for(let k=1;k<=n;k++){const [x0,y0]=P[k-1],[x1,y1]=P[k],mx=(x0+x1)/2,my=(y0+y1)/2,l=Math.hypot(x1-x0,y1-y0);
    let nx=mx,ny=my-spring;const m=Math.hypot(nx,ny)||1; seg.push([mx+nx/m*l*bulge*1.5,my+ny/m*l*bulge*1.5,x1,y1])}
  const f=v=>v.toFixed(2); let d=`M${f(cx-hw)} ${f(base)}L${f(cx-hw)} ${f(spring)}`;
  seg.forEach(s=>d+=`Q${f(cx+s[0])} ${f(s[1])} ${f(cx+s[2])} ${f(s[3])}`);
  const L=P[n]; d+=`Q${f(cx+L[0]*.3)} ${f(L[1]-(L[1]-top)*.35)} ${f(cx)} ${f(top)}Q${f(cx-L[0]*.3)} ${f(L[1]-(L[1]-top)*.35)} ${f(cx-L[0])} ${f(L[1])}`;
  for(let k=n;k>=1;k--){const s=seg[k-1],p=P[k-1]; d+=`Q${f(cx-s[0])} ${f(s[1])} ${f(cx-p[0])} ${f(p[1])}`}
  return d+`L${f(cx+hw)} ${f(base)}`;
}

/* enamel flower */
function flower(c,x,y,r,n,col,core=GOLD,rot=0){
  c.save();c.translate(x,y);c.rotate(rot);
  for(let i=0;i<n;i++){c.rotate(TAU/n);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(r*.5,-r*.35,r*.42,-r*.95,0,-r);c.bezierCurveTo(-r*.42,-r*.95,-r*.5,-r*.35,0,0);
    c.fillStyle=col;c.fill();c.strokeStyle=GOLD;c.lineWidth=r*.07;c.stroke()}
  c.beginPath();c.arc(0,0,r*.24,0,TAU);c.fillStyle=core;c.fill();c.restore();
}
function leaf(c,x,y,l,a,col){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.5,-l*.34,l,0);c.quadraticCurveTo(l*.5,l*.34,0,0);c.fillStyle=col;c.fill();c.restore()}
const marigold=(a,b)=>sprite(40,40,c=>{c.translate(20,20);
  [[18,a,17],[14,b,14],[9.5,a,11],[5,b,8]].forEach(([r,col,n],j)=>{c.fillStyle=col;c.strokeStyle='#8f3a0555';c.lineWidth=.7;for(let i=0;i<n;i++){const t=TAU*i/n+j*.3;c.beginPath();c.ellipse(Math.cos(t)*r*.68,Math.sin(t)*r*.68,r*.36,r*.27,t,0,TAU);c.fill();c.stroke()}})});
const MG=[marigold('#ef7d10','#ffa42b'),marigold('#f6b413','#ffd34d')];
const LEAFS=sprite(22,40,c=>{c.beginPath();c.moveTo(11,0);c.quadraticCurveTo(25,17,11,40);c.quadraticCurveTo(-3,17,11,0);c.fillStyle='#2f8a4c';c.fill();c.strokeStyle='#bfe08a';c.lineWidth=1;c.beginPath();c.moveTo(11,2);c.lineTo(11,36);c.stroke()});
const GLOW=sprite(100,100,c=>{const g=c.createRadialGradient(50,50,0,50,50,50);g.addColorStop(0,'#ffdf8acc');g.addColorStop(.25,'#ffb54066');g.addColorStop(1,'#ff9a2000');c.fillStyle=g;c.fillRect(0,0,100,100)},1);
const JAALI=sprite(40,40,c=>{c.strokeStyle='#ffe7a6';c.lineWidth=1.1;const star=(x,y)=>{c.beginPath();for(let i=0;i<16;i++){const r=i%2?7.6:14,a=TAU*i/16;c[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();c.stroke()};star(20,20);[[0,0],[40,0],[0,40],[40,40]].forEach(p=>star(...p))},4);

/* strings of marigold in still scenes: round dashes */
function beads(c,pts,w,cols=['#f08413','#ffc02e']){cols.forEach((col,i)=>{c.save();c.lineCap='round';c.lineWidth=w;c.strokeStyle=col;c.setLineDash([0,w*1.8]);c.lineDashOffset=-i*w*.9;c.beginPath();c.moveTo(...pts[0]);pts.length===3?c.quadraticCurveTo(...pts[1],...pts[2]):c.lineTo(...pts[1]);c.stroke();c.restore()})}

/* ── media slots ────────────────────────────────────────── */
const media={};
for(const [k,src] of Object.entries(C.media)){
  if(!src||k==='music'||k==='couple')continue;
  const vid=/\.(mp4|webm|mov)$/i.test(src), el=document.createElement(vid?'video':'img');
  if(vid){Object.assign(el,{muted:true,loop:true,playsInline:true,autoplay:true,preload:'auto'});el.setAttribute('muted','');el.setAttribute('playsinline','');el.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1';document.body.append(el)}
  el.src=src; media[k]={el,vid};
}
function drawMedia(c,k,x,y,w,h,a=1){
  const m=media[k]; if(!m)return false; const e=m.el, mw=m.vid?e.videoWidth:e.naturalWidth, mh=m.vid?e.videoHeight:e.naturalHeight;
  if(!mw||(m.vid&&e.readyState<2))return false;
  if(m.vid&&e.paused)e.play().catch(()=>{});
  const s=Math.max(w/mw,h/mh); c.save();c.globalAlpha*=a;c.beginPath();c.rect(x,y,w,h);c.clip();c.drawImage(e,x+(w-mw*s)/2,y+(h-mh*s)/2,mw*s,mh*s);c.restore();return true;
}
if(C.media.couple){const p=$('#portrait'),v=/\.(mp4|webm|mov)$/i.test(C.media.couple),e=document.createElement(v?'video':'img');
  if(v)Object.assign(e,{muted:true,loop:true,playsInline:true,autoplay:true});else e.alt='Atul and Shreya';e.src=C.media.couple;p.append(e);p.hidden=false}
if(C.media.couple)$('#couple').hidden=true;

/* ── skies and skyline ──────────────────────────────────── */
/* top, middle, horizon, page colour, sun x, sun y, night */
const SKY={
  ganpati:['#4aa6ad','#f7c9a0','#ffe4b0','#0c4a50',.24,.50,0],
  haldi:  ['#f19a12','#ffc93c','#fff0a8','#7a4100',.52,.17,0],
  sangeet:['#1b1450','#6a2580','#f0688a','#26144f',.76,.24,1],
  nikasi: ['#3c8fc0','#a9d8dc','#ffe9c4','#0e4360',.24,.44,0],
  blessings:['#0f8f8c','#7fd0b4','#f5efb0','#0a4a40',.42,.24,0],
  lagna:  ['#c21e5f','#f5789a','#ffd98c','#6f0b36',.60,.18,0],
  dawn:   ['#24407c','#e9899a','#ffd39a','#0b565a',.5,.52,.25],
  dark:   ['#060a2c','#141047','#2c1a5c','#062f33',.5,.95,1]};
const mixSky=(a,b,t)=>a.map((v,i)=>typeof v==='string'?mix(v,b[i],t):lerp(v,b[i],t));
const STARS=Array.from({length:90},()=>[rnd(),rnd()*.62,rnd()*1.3+.4,rnd()*6]);
function dome(c,x,y,w){ // onion dome on a drum, sitting on y
  const r=w/2; c.rect(x-r*.86,y-w*.22,r*1.72,w*.24);
  c.moveTo(x-r*.8,y-w*.2);c.bezierCurveTo(x-r*1.35,y-w*.62,x-r*.5,y-w*.86,x,y-w*1.18);c.bezierCurveTo(x+r*.5,y-w*.86,x+r*1.35,y-w*.62,x+r*.8,y-w*.2);
  c.rect(x-w*.018,y-w*1.42,w*.036,w*.3);
}
function chhatri(c,x,y,w){const h=w*.7;c.rect(x-w*.62,y-h*1.02,w*1.24,h*.12);for(const k of[-.46,-.15,.15,.46])c.rect(x+w*k-w*.04,y-h,w*.08,h);dome(c,x,y-h,w)}
function palace(c,w,hz,k,col,shift,lit){
  c.save();c.translate(shift,0);const u=w/100*k; c.fillStyle=col;c.beginPath();
  c.rect(-w*.4,hz-9*u,w*1.8,9.5*u); c.rect(w*.5-23*u,hz-20*u,46*u,20*u); c.rect(w*.5-12*u,hz-27*u,24*u,27*u);
  dome(c,w*.5,hz-27*u,17*u); [-18,18].forEach(d=>chhatri(c,w*.5+d*u,hz-20*u,7*u)); [-36,36].forEach(d=>{c.rect(w*.5+(d-5)*u,hz-15*u,10*u,15*u);chhatri(c,w*.5+d*u,hz-15*u,9*u)});
  [-52,52].forEach(d=>chhatri(c,w*.5+d*u,hz-9*u,6*u)); c.fill();
  c.fillStyle=lit; for(let i=-4;i<=4;i++){const x=w*.5+i*4.7*u,t=Math.abs(i)<3?1:0;for(let j=0;j<=t;j++){const y=hz-(5+j*9)*u;c.beginPath();c.moveTo(x-1.1*u,y);c.lineTo(x-1.1*u,y-3.4*u);c.quadraticCurveTo(x-u,y-5*u,x,y-5.8*u);c.quadraticCurveTo(x+u,y-5*u,x+1.1*u,y-3.4*u);c.lineTo(x+1.1*u,y);c.fill()}}
  c.restore();
}
function sky(c,w,h,S,t,par=0,k=1){
  const hz=h*.7, g=c.createLinearGradient(0,0,0,hz); g.addColorStop(0,S[0]);g.addColorStop(.62,S[1]);g.addColorStop(1,S[2]); c.fillStyle=g;c.fillRect(0,0,w,h);
  const m=Math.min(w,h), n=S[6];
  if(n>.02){c.fillStyle='#fff6d8';for(const s of STARS){c.globalAlpha=n*(.45+.5*Math.sin(t*1.6+s[3]));c.beginPath();c.arc(s[0]*w,s[1]*h,s[2]*Math.max(1,m/520),0,TAU);c.fill()}c.globalAlpha=1}
  const sx=S[4]*w,sy=S[5]*h,r=m*.085;
  c.drawImage(GLOW,sx-r*4,sy-r*4,r*8,r*8);
  // the sun as painted in court miniatures: a disc with fine gold rays
  if(n<.6){c.save();c.translate(sx,sy);c.rotate(t*.03);c.strokeStyle='#fff2b8';c.lineWidth=Math.max(1,r*.05);c.beginPath();for(let i=0;i<32;i++){const a=TAU*i/32,q=i%2?1.55:1.95;c.moveTo(Math.cos(a)*r*1.18,Math.sin(a)*r*1.18);c.lineTo(Math.cos(a)*r*q,Math.sin(a)*r*q)}c.globalAlpha=1-n/.6;c.stroke();c.restore()}
  c.fillStyle=mix('#fff0a6','#fdf6e0',n);c.beginPath();c.arc(sx,sy,r,0,TAU);c.fill();
  const far=mix(S[2],S[3],.38), near=mix(S[1],S[3],.72), lit=mix(near,'#ffd873',.25+n*.7);
  palace(c,w,hz,.62*k,far,-w*.24+par*w*.05,far); palace(c,w,hz,.62*k,far,w*.3+par*w*.05,far);
  palace(c,w,hz,k,near,par*w*.12,lit);
  // lake
  const l=c.createLinearGradient(0,hz,0,h);l.addColorStop(0,mix(S[2],S[3],.3));l.addColorStop(1,mix(S[0],S[3],.75));c.fillStyle=l;c.fillRect(0,hz,w,h-hz+1);
  c.strokeStyle='#fff3c4';c.lineWidth=Math.max(1,m*.003);for(let i=0;i<16;i++){const q=i/16,y=hz+(h-hz)*(.05+q*.9),ww=w*(.05+.12*q)*(1+.4*Math.sin(t*1.3+i*2));const x=sx+(i%2?1:-1)*w*.05*q*Math.sin(t+i);c.globalAlpha=.55*(1-q*.6);c.beginPath();c.moveTo(x-ww/2,y);c.lineTo(x+ww/2,y);c.stroke()}
  c.globalAlpha=1;
}

/* ── six props, drawn in units of 1/100 window width, y=0 is the sill ── */
const ol=(c,f,w=.5)=>{c.fillStyle=f;c.fill();c.strokeStyle='#ffe7a6';c.lineWidth=w;c.stroke()};
function pot(c,x,y,r,col,band){c.save();c.translate(x,y);
  c.beginPath();c.moveTo(-r*.45,0);c.bezierCurveTo(-r*1.35,-r*.25,-r*1.2,-r*1.25,-r*.42,-r*1.45);c.lineTo(-r*.42,-r*1.65);c.lineTo(r*.42,-r*1.65);c.lineTo(r*.42,-r*1.45);c.bezierCurveTo(r*1.2,-r*1.25,r*1.35,-r*.25,r*.45,0);c.closePath();ol(c,col);
  c.save();c.clip();c.fillStyle=band;c.fillRect(-r*2,-r*1,r*4,r*.34);c.strokeStyle=LEAF;c.lineWidth=.45;c.beginPath();for(let i=-8;i<8;i++){c.moveTo(i*r*.2,-r*.66);c.lineTo((i+.5)*r*.2,-r);c.lineTo((i+1)*r*.2,-r*.66)}c.stroke();
  c.fillStyle='#ffffff26';c.beginPath();c.ellipse(-r*.55,-r*.8,r*.16,r*.5,.25,0,TAU);c.fill();c.restore();
  c.beginPath();c.ellipse(0,-r*1.65,r*.55,r*.12,0,0,TAU);ol(c,mix(col,'#ffffff',.2));c.restore()}
function diya(c,x,y,r,t){c.drawImage(GLOW,x-r*4,y-r*5.2,r*8,r*8);const f=1+.12*Math.sin(t*9+x)+.08*Math.sin(t*17+x*3);
  c.beginPath();c.moveTo(x,y-r*.5);c.quadraticCurveTo(x-r*.55,y-r*.9,x+r*.06*Math.sin(t*7+x),y-r*2.1*f);c.quadraticCurveTo(x+r*.55,y-r*.9,x,y-r*.5);c.fillStyle='#ffb52e';c.fill();
  c.beginPath();c.moveTo(x,y-r*.5);c.quadraticCurveTo(x-r*.25,y-r*.8,x,y-r*1.3*f);c.quadraticCurveTo(x+r*.25,y-r*.8,x,y-r*.5);c.fillStyle='#fff6c8';c.fill();
  c.beginPath();c.moveTo(x-r*1.1,y-r*.55);c.quadraticCurveTo(x-r*.7,y+r*.35,x,y+r*.35);c.quadraticCurveTo(x+r*.7,y+r*.35,x+r*1.1,y-r*.55);c.quadraticCurveTo(x,y-r*.25,x-r*1.1,y-r*.55);ol(c,'#c8571b',r*.12)}
const PROP={
  ganpati(c,t){ // chaak: pots from the wheel, and a kalash
    c.beginPath();c.ellipse(0,-1,33,5,0,0,TAU);ol(c,'#7c3b1c');
    pot(c,-21,-1,8.5,'#b5461f','#0b565a');pot(c,-21,-15,6,'#d9772c',RANI);pot(c,21,-1,8.5,'#b5461f','#0b565a');pot(c,21,-15,6,'#d9772c',RANI);
    for(let i=-3;i<=3;i++)leaf(c,i*1.4,-24.5,13-Math.abs(i)*.6,-Math.PI/2+i*.36,i%2?'#2f8a4c':'#3fa35c');
    c.beginPath();c.moveTo(-4.6,-24);c.quadraticCurveTo(-6,-34,0,-41);c.quadraticCurveTo(6,-34,4.6,-24);c.closePath();ol(c,'#8a4b22');
    pot(c,0,-1,14.4,'#d8a033',RANI); flower(c,0,-12.6,4.2,8,'#fff3d2',RANI,t*.2);
    diya(c,-36,1,3,t);diya(c,36,1,3,t+3)},
  haldi(c,t){
    [-38,-27,-16,16,27,38].forEach((x,i)=>{const n=[13,10,7,7,10,13][i];for(let j=0;j<n;j++){const y=-128+j*5.6;c.drawImage(MG[j%2],x-4+Math.sin(t+i)*j*.12,y,8,8)}leaf(c,x+Math.sin(t+i)*n*.12,-126+n*5.6,8,Math.PI/2,'#d81e5e')});
    c.beginPath();c.moveTo(-23,-19);c.bezierCurveTo(-14,-35,-6,-37,0,-38);c.bezierCurveTo(8,-37,15,-34,23,-19);c.closePath();ol(c,'#ffb400');
    c.fillStyle='#ffd34d';for(let i=0;i<14;i++){c.beginPath();c.arc(-14+i*2.1,-23-7*Math.sin(i/13*Math.PI)+((i*7)%5)*.6,.9,0,TAU);c.fill()}
    c.beginPath();c.moveTo(-29,-20);c.bezierCurveTo(-27,2,-12,-1,-9,-1);c.lineTo(9,-1);c.bezierCurveTo(12,-1,27,2,29,-20);c.closePath();ol(c,'#c47a1a',.7);
    c.beginPath();c.ellipse(0,-20,29,3.2,0,0,Math.PI);c.strokeStyle=LEAF;c.lineWidth=1;c.stroke();for(let i=-3;i<=3;i++)flower(c,i*7,-10.5+Math.abs(i)*.4,2.7,6,RANI);
    for(let i=0;i<7;i++){const q=(t*.22+i/7)%1,a=-Math.PI/2+(i-3)*.27;c.globalAlpha=1-q;c.fillStyle='#ffe066';c.beginPath();c.arc(Math.cos(a)*q*42,-34+Math.sin(a)*q*34,1.8*(1-q)+.4,0,TAU);c.fill()}c.globalAlpha=1;
    [[-32,.4],[32,2.7]].forEach(([x,a])=>{for(let k=-1;k<=1;k++)leaf(c,x,-2,12,-Math.PI/2+k*.6+(a-1.5)*.2,'#2f8a4c');c.drawImage(MG[1],x-6,-12,12,12)})},
  sangeet(c,t){
    for(let r=0;r<3;r++)for(let i=0;i<=12;i++){const x=-60+i*10,y=-118+r*13+Math.sin(i/12*Math.PI*3+r)*5,b=.55+.45*Math.sin(t*3+i*1.7+r*2);c.globalAlpha=b;c.drawImage(GLOW,x-6,y-6,12,12);c.fillStyle=['#ffe7a6','#ff9ac0','#8ff0e4'][(i+r)%3];c.beginPath();c.arc(x,y,1.1,0,TAU);c.fill()}c.globalAlpha=1;
    c.save();c.translate(0,-18+Math.abs(Math.sin(t*4))*-1.1);c.rotate(-.12+Math.sin(t*2)*.02);
    c.beginPath();c.moveTo(-27,-12);c.quadraticCurveTo(0,-23,27,-12);c.lineTo(27,12);c.quadraticCurveTo(0,23,-27,12);c.closePath();ol(c,'#a8331c',.7);
    c.strokeStyle=LEAF;c.lineWidth=.9;c.beginPath();for(let i=0;i<9;i++){const x=-25+i*5.6,q=1-(Math.abs(i-4.5)/4.5)**2;c.moveTo(x,-12-q*5);c.lineTo(x+2.8,12+q*5);c.lineTo(x+5.6,-12-q*4.5)}c.stroke();
    c.fillStyle='#17857f';c.fillRect(-3,-17.4,6,34.8);
    [-27,27].forEach(x=>{c.beginPath();c.ellipse(x,0,5,13,0,0,TAU);ol(c,'#f3dfb2',1.4);c.beginPath();c.ellipse(x,0,2.2,6,0,0,TAU);c.fillStyle='#3a1a14';c.fill()});
    c.restore();
    for(let i=0;i<5;i++){const q=(t*.16+i/5)%1,x=-32+i*16+Math.sin(t*1.5+i)*3,y=-36-q*40;c.globalAlpha=Math.sin(q*Math.PI);c.fillStyle=c.strokeStyle=LEAF;c.beginPath();c.ellipse(x,y,2.3,1.7,-.4,0,TAU);c.fill();c.lineWidth=.9;c.beginPath();c.moveTo(x+2,y-.5);c.lineTo(x+2,y-10);c.quadraticCurveTo(x+6,y-8,x+5,y-4.5);c.stroke()}c.globalAlpha=1;
    diya(c,-37,1,3,t);diya(c,37,1,3,t+2)},
  nikasi(c,t){ // the groom's safa beneath the royal umbrella
    c.save();c.translate(0,-92);c.rotate(Math.sin(t*1.1)*.02);
    c.fillStyle=metal(c,-2,0,2,0);c.fillRect(-1,-4,2,96);
    c.beginPath();c.moveTo(-40,10);c.bezierCurveTo(-34,-22,-12,-29,0,-31);c.bezierCurveTo(12,-29,34,-22,40,10);c.quadraticCurveTo(0,-4,-40,10);ol(c,RANI,.8);
    c.strokeStyle=GOLD;c.lineWidth=.7;[-26,-12,0,12,26].forEach(x=>{c.beginPath();c.moveTo(0,-31);c.quadraticCurveTo(x*1.05,-20,x,3+Math.abs(x)*.13);c.stroke()});
    c.beginPath();c.moveTo(0,-31);c.lineTo(-2.5,-35);c.lineTo(0,-41);c.lineTo(2.5,-35);c.closePath();ol(c,GOLD);
    for(let i=0;i<=14;i++){const x=-40+i*80/14,y=10-13.6*(1-(x/40)**2)*.5,s=Math.sin(t*2.4+i*.8)*1.2;c.strokeStyle=GOLD;c.lineWidth=.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+s,y+7);c.stroke();c.fillStyle=i%2?'#ffc02e':'#fff3d2';c.beginPath();c.arc(x+s,y+8,1.5,0,TAU);c.fill()}
    c.restore();
    // cushion and turban
    c.beginPath();c.moveTo(-31,-1);c.quadraticCurveTo(-36,-6,-30,-12);c.quadraticCurveTo(0,-8,30,-12);c.quadraticCurveTo(36,-6,31,-1);c.quadraticCurveTo(0,3,-31,-1);ol(c,'#0b565a',.8);
    c.beginPath();c.moveTo(15,-14);c.bezierCurveTo(26,-16,27,-6,33,2);c.lineTo(25,4);c.bezierCurveTo(20,-4,18,-8,11,-11);c.closePath();ol(c,'#d93b20');
    c.beginPath();c.moveTo(-21,-14);c.bezierCurveTo(-28,-32,-12,-45,3,-45);c.bezierCurveTo(22,-45,27,-27,21,-14);c.quadraticCurveTo(0,-6,-21,-14);ol(c,'#e8501f',.7);
    c.save();c.clip();c.lineWidth=2.6;[['#ffb52e',0],['#c4263f',1]].forEach(([col,o])=>{c.strokeStyle=col;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-28,-16-i*8-o*4);c.quadraticCurveTo(-2,-14-i*4-o*2,26,-30-i*7-o*3);c.stroke()}});c.strokeStyle='#ffe7a6';c.lineWidth=.4;for(let i=0;i<9;i++){c.beginPath();c.moveTo(-28,-14-i*4);c.quadraticCurveTo(-2,-13-i*2,26,-28-i*3.6);c.stroke()}c.restore();
    c.save();c.translate(-3,-33);c.rotate(Math.sin(t*2)*.05);for(let k=-3;k<=3;k++){c.strokeStyle='#fff8e4';c.lineWidth=.8;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(k*1.2,-12,k*3.2+2,-21+Math.abs(k));c.stroke()}c.restore();
    flower(c,-3,-29,5.4,8,'#0f8f8c',RANI);c.fillStyle='#fff';for(let i=0;i<5;i++){c.beginPath();c.arc(-3,-23+i*2,0.9,0,TAU);c.fill()}},
  blessings(c,t){ // the feast, a silver thali
    c.save();c.translate(0,-37);
    for(let i=0;i<20;i++){const a=TAU*i/20+t*.05;c.drawImage(MG[i%2],Math.cos(a)*36-4.6,Math.sin(a)*36-4.6,9.2,9.2)}
    c.beginPath();c.arc(0,0,32,0,TAU);ol(c,'#c9d3d1',1.2);c.beginPath();c.arc(0,0,28.5,0,TAU);ol(c,'#e9efec',.5);
    const B=['#f3a712','#8c2f16','#3f8f3e','#fff4da','#d5511e','#f6c945'];B.forEach((col,i)=>{const a=-Math.PI+i*Math.PI/5,x=Math.cos(a)*20,y=Math.sin(a)*20-1;c.beginPath();c.arc(x,y,6.1,0,TAU);ol(c,'#aebab8',.7);c.beginPath();c.arc(x,y,4.7,0,TAU);c.fillStyle=col;c.fill();c.fillStyle='#ffffff55';c.beginPath();c.arc(x-1.4,y-1.4,1,0,TAU);c.fill()});
    [[-9,8,8.6],[-3,13,8.6]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,TAU);ol(c,'#eebf6d',.4);c.fillStyle='#b5702a';[[-3,-2],[2,-4],[3,2],[-1,3],[-5,2]].forEach(p=>{c.beginPath();c.arc(x+p[0],y+p[1],.8,0,TAU);c.fill()})});
    [[12,7],[17.5,11],[11.5,15]].forEach(p=>{c.beginPath();c.arc(...p,4,0,TAU);ol(c,'#f39a1c',.4);c.fillStyle='#4b8f3f';c.fillRect(p[0]-.7,p[1]-1.6,1.4,1)});
    flower(c,0,-3,4,8,RANI);c.restore();
    for(let k=0;k<3;k++){c.strokeStyle='#ffffff88';c.lineWidth=1;c.beginPath();for(let i=0;i<=12;i++){const y=-70-i*2.2,x=(k-1)*9+Math.sin(i*.6+t*1.6+k)*2.2;c[i?'lineTo':'moveTo'](x,y)}c.stroke()}},
  lagna(c,t){ // the mandap and the sacred fire
    c.beginPath();c.moveTo(-43,-86);c.quadraticCurveTo(-20,-93,0,-112);c.quadraticCurveTo(20,-93,43,-86);c.closePath();ol(c,'#0b565a',.8);
    c.beginPath();c.moveTo(0,-112);c.lineTo(-2,-116);c.lineTo(0,-122);c.lineTo(2,-116);c.closePath();ol(c,GOLD);
    for(let i=0;i<6;i++){const x=-42+i*14;c.beginPath();c.moveTo(x,-86);c.quadraticCurveTo(x+7,-70,x+14,-86);c.closePath();ol(c,i%2?'#ffc02e':'#d81e5e',.5)}
    c.beginPath();c.rect(-44,-89,88,4);ol(c,metal(c,-44,0,44,0),.4);
    [-40,40].forEach(x=>{c.beginPath();c.rect(x-2.4,-85,4.8,85);ol(c,'#0f8f8c',.5);for(let i=0;i<11;i++)c.drawImage(MG[i%2],x-4.2,-86+i*7.8,8.4,8.4);
      const s=Math.sign(x);c.beginPath();c.moveTo(x-s*2,-85);c.bezierCurveTo(x-s*20,-76,x-s*14,-50,x-s*2.4,-42);c.bezierCurveTo(x-s*8,-56,x-s*8,-72,x-s*2,-85);ol(c,'#fff0d0',.5)});
    c.beginPath();c.moveTo(-15,-13);c.lineTo(15,-13);c.lineTo(11,-7);c.lineTo(14,0);c.lineTo(-14,0);c.lineTo(-11,-7);c.closePath();
    c.drawImage(GLOW,-38,-66,76,76);
    [[13,'#ff6a13',0],[9,'#ffa724',2],[5,'#fff2b0',4]].forEach(([r,col,o])=>{const f=1+.12*Math.sin(t*8+o)+.07*Math.sin(t*15+o),w=Math.sin(t*5+o)*1.6;c.fillStyle=col;const p=new Path2D();p.moveTo(-r,-11);p.bezierCurveTo(-r*1.2,-11-r,-r*.4,-11-r*1.4,w*1.4,-11-r*2.6*f);p.bezierCurveTo(r*.3,-11-r*1.6,r*1.3,-11-r,r,-11);c.fill(p)});
    ol(c,'#b5461f',.7);
    [[-26,RANI],[26,'#e8501f']].forEach(([x,col])=>{c.beginPath();c.roundRect(x-9,-7,18,7,2.5);ol(c,col,.6);c.beginPath();c.roundRect(x-8,-21,16,14,[8,8,2,2]);ol(c,col,.6);flower(c,x,-13,3.4,8,LEAF,GOLD)})}
};

/* ── 1. the palace walk ─────────────────────────────────── */
const deep=$('#deep'),front=$('#front'),doors=$('#doors'),root=document.body;
let D,F,G={},opened=false,cam=0,push=0,cords=[],lastW=0;
const WALLS=[['#0d6266','#052c30'],['#b3124f','#5c0628'],['#27307f','#0f1240'],['#0e6b52','#04302a']];
const Z=[1,1.95,2.9,3.85], END=3.75;
const floorTone=['#083c40','#6a0a31','#171b52','#07443a'];
function geo(){
  const W=D.w,H=D.h; const hw=Math.min(W*.405,H*.36), top=H*.055;
  G={W,H,cx:W/2,vy:H*.54,hw,top,spring:top+hw*1.12,base:H*1.06};
  G.d=arch(G.cx,G.base,hw,G.spring,top); G.p=new Path2D(G.d);
  G.full=new Path2D(G.d+'Z'); G.full.rect(-3*W,-3*H,7*W,3*H+G.base);
}
function wall(c,i,s,t){
  const {W,H,cx,vy,hw,top,spring,base}=G,u=hw/100,[a,b]=WALLS[i];
  c.save();c.translate(cx,vy);c.scale(s,s);c.translate(-cx,-vy);
  // floor in front of this wall
  const fg=c.createLinearGradient(0,base,0,base+H*.6);fg.addColorStop(0,mix(floorTone[i],'#ffd98c',.22));fg.addColorStop(1,floorTone[i]);c.fillStyle=fg;c.fillRect(-3*W,base-1,7*W,H*3);
  c.strokeStyle=GOLD;c.globalAlpha=.55;c.lineWidth=u;for(let k=-8;k<=8;k++){c.beginPath();c.moveTo(cx+k*hw*.34,base);c.lineTo(cx+k*hw*.62,base+H*.6);c.stroke()}c.globalAlpha=1;
  const g=c.createRadialGradient(cx,spring,hw*.6,cx,spring,hw*3.2);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fill(G.full,'evenodd');
  const gold=metal(c,cx-hw*1.4,top,cx+hw*1.4,base*.8);
  // jaali field beyond the frame
  const fx=hw*1.2,fy=top-hw*.16; const pt=c.createPattern(JAALI,'repeat'),k=u*.62/4*1.0;pt.setTransform(new DOMMatrix([k,0,0,k,cx,fy]));
  c.save();const j=new Path2D();j.rect(cx-hw*3.4,-H,hw*6.8,base+H);j.rect(cx-fx-u*7,fy-u*7,fx*2+u*14,base);c.clip(j,'evenodd');c.globalAlpha=.34;c.fillStyle=pt;c.fillRect(cx-hw*3.4,-H,hw*6.8,base+H);c.restore();
  // rectangular frame
  c.strokeStyle=gold;c.lineWidth=u*2;c.strokeRect(cx-fx,fy,fx*2,base*2);c.lineWidth=u;c.strokeRect(cx-fx-u*7,fy-u*7,fx*2+u*14,base*2);
  c.save();c.lineCap='round';c.strokeStyle='#fff8e6';c.lineWidth=u*2.6;c.setLineDash([0,u*5]);c.strokeRect(cx-fx-u*3.5,fy-u*3.5,fx*2+u*7,base*2);c.restore();
  // spandrels
  const accent=['#d81e5e','#0f8f8c','#f0931f','#d81e5e'][i];
  for(const q of[-1,1]){c.save();c.translate(cx+q*hw*.93,fy+hw*.25);c.scale(q,1);
    c.strokeStyle=GOLD;c.lineWidth=u*1.1;c.beginPath();c.moveTo(0,u*8);c.bezierCurveTo(u*18,u*30,u*4,u*46,u*14,u*66);c.moveTo(-u*8,0);c.bezierCurveTo(-u*24,u*8,-u*34,-u*12,-u*54,-u*7);c.stroke();
    [[7,26,.4],[9,42,2.6],[7,52,.5]].forEach(p=>leaf(c,p[0]*u,p[1]*u,u*9,p[2],'#3fa35c'));[[-22,2,2.4],[-34,-5,-2.4],[-42,-9,2.2]].forEach(p=>leaf(c,p[0]*u,p[1]*u,u*8,p[2],'#3fa35c'));
    flower(c,14*u,68*u,u*5.5,6,'#ffc02e',RANI);flower(c,-56*u,-7*u,u*5,6,'#ffc02e',RANI);
    flower(c,0,0,u*14,10,accent);flower(c,0,0,u*7,8,LEAF,accent,.3);c.restore()}
  // arch mouldings
  c.lineJoin='round';c.strokeStyle='#021c1f66';c.lineWidth=u*13;c.stroke(G.p);
  c.strokeStyle=gold;c.lineWidth=u*9.5;c.stroke(G.p);c.strokeStyle=b;c.lineWidth=u*6.4;c.stroke(G.p);
  c.save();c.lineCap='round';c.strokeStyle='#fff8e6';c.lineWidth=u*3;c.setLineDash([0,u*4.9]);c.stroke(G.p);c.restore();
  c.restore();
  // lamps at its feet
  const bx=cx+0,by=vy+(base-vy)*s; for(const q of[-1,1])diya(c,bx+q*hw*.84*s,by-2*u*s,u*5.4*s,t+i*2+q);
}
const scaleAt=z=>{const d=z-cam;return d>.02?1/d:1e3};
function drawWalk(t){
  const c=D,{W,H,cx,vy}=G; reset(c); c.clearRect(0,0,W,H);
  const out=smooth(1.5,3.6,cam); // night outside turns to dawn as you approach
  if(!drawMedia(c,'courtyard',0,0,W,H))sky(c,W,H,mixSky(SKY.dark,SKY.dawn,out),t,0,lerp(.5,1.1,smooth(0,END,cam))*(W>H?.62:1));
  for(let i=3;i>=1;i--){const s=scaleAt(Z[i]);if(s>9)continue;c.globalAlpha=1;wall(c,i,s,t);
    if(i>1||s<1){c.fillStyle=`rgba(3,14,34,${.26*clamp(1.3-s)})`;c.fillRect(0,0,W,H)}}
  const f=F,s0=scaleAt(Z[0]);reset(f);f.clearRect(0,0,W,H);
  if(s0<9){wall(f,0,s0,t);garlands(f,s0,t)}
  put('#t-names',1.5,.02,.62);put('#t-date',2.5,.95,1.62);
  doors.style.transform=`scale(${Math.min(s0,20)})`;doors.style.visibility=s0>8?'hidden':'';
}
function put(sel,z,a,b){const e=$(sel),s=scaleAt(z)*.72;const o=opened?smooth(a-.02,a+.18,cam)*(1-smooth(b-.12,b+.22,cam)):0;
  e.style.opacity=o;e.style.visibility=o?'visible':'hidden';e.style.transform=`translateY(-50%) scale(${Math.min(s,8)})`}

/* marigold cords, hanging from the first arch, that move when touched */
function hang(){cords=[];const {cx,hw,top,spring,H}=G,ry=(spring-top)*.86;
  const n=9;for(let i=0;i<n;i++){const q=-0.93+1.86*i/(n-1),x=cx+q*hw,y=spring-Math.sqrt(1-q*q)*ry-hw*.05;const m=Math.abs(q);
    const len=[.05,.1,.17,.25,.36][Math.round(m/.2325)]*H, step=hw*.088,k=Math.max(2,Math.round(len/step)),N=[];for(let j=0;j<=k;j++)N.push({x,y:y+j*step,px:x,py:y+j*step});cords.push({N,step,i})}}
const ptr={x:-1e4,y:-1e4,vx:0,vy:0};
addEventListener('pointermove',e=>{ptr.vx=e.clientX-ptr.x;ptr.vy=e.clientY-ptr.y;if(Math.abs(ptr.vx)>200)ptr.vx=ptr.vy=0;ptr.x=e.clientX;ptr.y=e.clientY},{passive:true});
function garlands(c,s,t){const {cx,vy,hw}=G,R=hw*.2;
  const mx=(ptr.x-cx)/s+cx,my=(ptr.y-vy)/s+vy;
  for(const o of cords){const N=o.N;if(!calm){for(let j=1;j<N.length;j++){const p=N[j],vx=(p.x-p.px)*.985,vyy=(p.y-p.py)*.985;p.px=p.x;p.py=p.y;p.x+=vx+Math.sin(t*1.1+o.i*.7)*.006*hw/100;p.y+=vyy+hw*.0016;
      const dx=p.x-mx,dy=p.y-my;if(dx*dx+dy*dy<R*R){p.x+=clamp(ptr.vx/s,-30,30)*.2;p.y+=clamp(ptr.vy/s,-30,30)*.08}}
    for(let k=0;k<8;k++)for(let j=1;j<N.length;j++){const a=N[j-1],b=N[j],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,f=(l-o.step)/l;if(j===1){b.x-=dx*f;b.y-=dy*f}else{a.x+=dx*f/2;a.y+=dy*f/2;b.x-=dx*f/2;b.y-=dy*f/2}}}
    c.save();c.translate(cx,vy);c.scale(s,s);c.translate(-cx,-vy);const r=hw*.066;
    for(const q of[-.5,.5]){c.save();c.translate(N[0].x,N[0].y);c.rotate(q);c.drawImage(LEAFS,-r*.7,0,r*1.4,r*3);c.restore()}
    for(let j=1;j<N.length;j++){const p=N[j];c.drawImage(MG[(j+o.i)%2],p.x-r,p.y-r,r*2,r*2)}
    const e=N[N.length-1];c.fillStyle='#fff8e6';for(let j=1;j<=3;j++){c.beginPath();c.arc(e.x+(e.x-e.px)*j,e.y+r*.8+j*r*.55,r*.3,0,TAU);c.fill()}c.fillStyle='#d81e5e';c.beginPath();c.ellipse(e.x,e.y+r*3.2,r*.32,r*.6,0,0,TAU);c.fill();
    c.restore()}
  ptr.vx*=.8;ptr.vy*=.8;
}
/* door leaf, drawn to the exact opening */
function petals(cx,cy,r,n,col,w=1){let d='';for(let i=0;i<n;i++)d+=`<path transform="translate(${cx} ${cy}) rotate(${360*i/n})" d="M0 0C${r*.42} ${-r*.35} ${r*.36} ${-r*.92} 0 ${-r}C${-r*.36} ${-r*.92} ${-r*.42} ${-r*.35} 0 0" fill="${col}" stroke="#e3b04b" stroke-width="${w}"/>`;return d}
function door(){const {hw,H,top}=G,w=hw,h=H-top+4,u=hw/100;
  Object.assign(doors.style,{left:G.cx-hw+'px',top:top+'px',width:hw*2+'px',height:h+'px',transformOrigin:`50% ${G.vy-top}px`});
  const cell=(w-u*22)/2; let o='';
  const rows=Math.ceil(h/cell),low=Math.max(1,Math.round(h*.13/cell)),high=low+Math.round(h*.52/cell);
  o+=`<rect x="${u*13.5}" y="${h-u*8-high*cell+u*2.5}" width="${w-u*27}" height="${(high-low)*cell-u*5}" fill="url(#pn)" stroke="#e3b04b" stroke-width="${u*1.4}"/><rect x="${u*18}" y="${h-u*8-high*cell+u*7}" width="${w-u*36}" height="${(high-low)*cell-u*14}" fill="none" stroke="#fff8e6" stroke-width="${u*1.6}" stroke-linecap="round" stroke-dasharray="0 ${u*4.4}" opacity=".7"/>`;
  for(let r=0;r<rows;r++)for(let k=0;k<2;k++){if(r>=low&&r<high)continue;const x=u*11+k*cell,y=h-u*8-(r+1)*cell;
    o+=`<rect x="${x+u*2.5}" y="${y+u*2.5}" width="${cell-u*5}" height="${cell-u*5}" fill="url(#pn)" stroke="#e3b04b" stroke-width="${u*.9}"/>`;
    o+=petals(x+cell/2,y+cell/2,cell*.3,8,'#a90f4b',u*.5)+`<circle cx="${x+cell/2}" cy="${y+cell/2}" r="${cell*.075}" fill="#ffe7a6"/>`;
    [[0,0],[1,0],[0,1],[1,1]].forEach(([a,b])=>o+=`<circle cx="${x+a*cell}" cy="${y+b*cell}" r="${u*2.7}" fill="url(#st)"/>`)}
  const svg=`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="bg" x1="0" x2="1"><stop offset="0" stop-color="#04282b"/><stop offset=".7" stop-color="#0b4d51"/><stop offset="1" stop-color="#083a3e"/></linearGradient><linearGradient id="pn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a4549"/><stop offset="1" stop-color="#05292d"/></linearGradient><radialGradient id="st" cx=".35" cy=".3"><stop offset="0" stop-color="#fff6cf"/><stop offset=".5" stop-color="#e3b04b"/><stop offset="1" stop-color="#7d4d0f"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#bg)"/>${o}<rect x="${w-u*3}" width="${u*3}" height="${h}" fill="#d59c36"/><rect x="${w-u*.6}" width="${u*.6}" height="${h}" fill="#1a0f02"/></svg>`;
  doors.querySelectorAll('.door').forEach(e=>e.innerHTML=svg);
}
$('#open').insertAdjacentHTML('afterbegin',`<svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="70" fill="#7c0836"/>${petals(0,0,98,16,'#a90f4b',2)}${petals(0,0,80,16,'#e3b04b',1)}<circle r="62" fill="#7c0836" stroke="#ffe7a6" stroke-width="2.5"/><circle r="56" fill="none" stroke="#fff8e6" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 8.8"/></svg>`);

const to=new URLSearchParams(location.search).get('to');
if(to){const g=$('#guest');g.textContent='For '+to.slice(0,80);g.hidden=false}
const gateIn=()=>{ if(opened)return; opened=true;root.classList.add('open');root.classList.remove('shut');$('#sound').hidden=false;
  if(!calm)burst(innerWidth/2,innerHeight*.2,90,1);
  const t0=performance.now();(function go(n){const p=clamp((n-t0)/3200);push=.2*p*p*(3-2*p);if(p<1)requestAnimationFrame(go);else if(scrollY<20)$('#hint').classList.add('on')})(t0);};
const openDoors=()=>{if(opened)return;gateIn();music(true)};
document.addEventListener('click',openDoors,{once:true});
if(!calm)history.scrollRestoration='manual'; scrollTo(0,0);

/* ── petals and rice ────────────────────────────────────── */
let X,bits=[];
function burst(x,y,n,kind){for(let i=0;i<n&&bits.length<420;i++){const rice=kind===2&&Math.random()<.72,a=kind===2?-Math.PI/2+(Math.random()-.5)*1.5:Math.random()*TAU,v=kind===2?5+Math.random()*8:Math.random()*7;
  bits.push({x:x+(Math.random()-.5)*(kind===1?innerWidth*.7:20),y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a:Math.random()*TAU,w:(Math.random()-.5)*.2,r:rice?3.4:5+Math.random()*5,rice,c:rice?(Math.random()<.4?'#ffd977':'#fffbe9'):PETAL[Math.random()*4|0]})}}
let fxOn=false;
function drawFx(t){if(!bits.length){if(fxOn){reset(X);X.clearRect(0,0,X.w,X.h);fxOn=false}return}fxOn=true;const c=X;reset(c);c.clearRect(0,0,c.w,c.h);
  bits=bits.filter(b=>b.y<c.h+20);for(const b of bits){const term=b.rice?9:2.4;b.vx*=.97;b.vy=b.vy<0?b.vy*.95+.3:Math.min(term,b.vy+(b.rice?.3:.09));b.x+=b.vx+(b.rice?0:Math.sin(t*2+b.a)*.9);b.y+=b.vy;b.a+=b.w;
    c.save();c.translate(b.x,b.y);c.rotate(b.a);c.scale(1,b.rice?1:.45+.55*Math.abs(Math.sin(b.a*1.4)));c.fillStyle=b.c;c.beginPath();if(b.rice)c.ellipse(0,0,b.r,1.25,0,0,TAU);else{c.moveTo(0,b.r);c.bezierCurveTo(b.r*1.3,b.r*.2,b.r*.6,-b.r,0,-b.r*.6);c.bezierCurveTo(-b.r*.6,-b.r,-b.r*1.3,b.r*.2,0,b.r)}c.fill();c.restore()}}

/* ── 2. the vine that grows as you read ─────────────────── */
let vines=[];
function vine(){vines=[];const sec=$('#letter'),H=sec.offsetHeight;document.querySelectorAll('.vine').forEach(v=>{const W=v.getBoundingClientRect().width,x0=W*.45,amp=W*.24,step=W<80?120:190;let d=`M${x0} 0`,o='';const fl=[];
  for(let y=0,i=0;y<H+step;y+=step,i++){const s=i%2?1:-1;d+=`C${x0+s*amp*1.6} ${y+step*.3} ${x0+s*amp*1.6} ${y+step*.7} ${x0} ${y+step}`;
    [[.24,-1],[.5,1],[.76,-1]].forEach(([q,z],k)=>{const yy=y+step*q,xx=x0+s*amp*1.2*Math.sin(q*Math.PI);
      if(k===1)fl.push([yy,`<g class="b" transform="translate(${xx} ${yy}) scale(0)">${petals(0,0,W*.2,8,i%2?'#a90f4b':'#d9781a',1)}<circle r="${W*.045}" fill="#e3b04b"/></g>`,xx]);
      else fl.push([yy,`<g class="b" transform="translate(${xx} ${yy}) scale(0)"><path transform="rotate(${z*s>0?-25:205})" d="M0 0Q${W*.13} ${-W*.11} ${W*.27} 0Q${W*.13} ${W*.11} 0 0" fill="#0b6e60"/></g>`,xx])})}
  v.innerHTML=`<path class="stem" d="${d}" fill="none" stroke="#0b565a" stroke-width="${W<80?2:3}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`+fl.map(f=>f[1]).join('');
  const len=Math.ceil(H/step)*step+(H%step===0?step:0);vines.push({stem:v.querySelector('.stem'),len,b:[...v.querySelectorAll('.b')].map((e,i)=>({e,y:fl[i][0],x:fl[i][2],s:0}))})})}
function growVine(){const r=$('#letter').getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;const y=innerHeight*.86-r.top;for(const v of vines){v.stem.style.strokeDashoffset=clamp(1-y/v.len);for(const b of v.b){const g=y>b.y?1:0;if(Math.abs(g-b.s)>.004){b.s+=(g-b.s)*.09;b.e.setAttribute('transform',`translate(${b.x} ${b.y}) scale(${b.s.toFixed(3)})`)}}}}

/* Atul and Shreya, drawn. Units: 1/100 of half the window; y=0 is the sill. */
const INK='#4a1a12',SKIN_A='#ddb084',SKIN_S='#e7bd94',RED='#8a0d22',RED_D='#5f0616',CREAM='#f8ecd0',CREAM_D='#e6d2a6';
let joy=-9,NOW=0;
const pth=(c,d,fill,stroke=INK,w=.8)=>{const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}return p};
const dots=(c,list,r,col)=>{c.fillStyle=col;for(const [x,y] of list){c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}};
function eye(c,x,y,blink,happy,look,lash){
  c.lineCap='round';c.strokeStyle='#23100c';
  if(happy||blink<.15){c.lineWidth=1.5;c.beginPath();happy?c.arc(x,y+2,3.9,Math.PI*1.12,Math.PI*1.88):c.arc(x,y-1,3.8,Math.PI*.15,Math.PI*.85);c.stroke()}
  else{c.save();c.translate(x,y);c.scale(1,blink);c.fillStyle='#fffaf2';c.beginPath();c.ellipse(0,0,4.5,5.2,0,0,TAU);c.fill();c.fillStyle='#2b130d';c.beginPath();c.ellipse(look,.3,3.7,4.6,0,0,TAU);c.fill();c.fillStyle='#7a4124';c.beginPath();c.ellipse(look,2.3,2.3,1.9,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(look-1.2,-1.8,1.45,0,TAU);c.arc(look+1.5,1.6,.7,0,TAU);c.fill();c.restore();
    c.lineWidth=1.3;c.beginPath();c.arc(x,y+.6,5.3,Math.PI*1.14,Math.PI*1.86);c.stroke()}
  if(lash){c.lineWidth=1;c.beginPath();c.moveTo(x+lash*4.6,y-1.8);c.lineTo(x+lash*7,y-3.6);c.moveTo(x+lash*4.9,y-.2);c.lineTo(x+lash*7.2,y-1.2);c.stroke()}
}
const FACE='M-22-6C-22-31 22-31 22-6C22 9 13 22 0 23C-13 22-22 9-22-6Z';
const FACE_G='M-18-3C-18-24 18-24 18-3C18 11 10 19 0 19C-10 19-18 11-18-3Z';
function blush(c,y,a){for(const x of[-14,14]){const g=c.createRadialGradient(x,y,0,x,y,6);g.addColorStop(0,`rgba(228,72,74,${a})`);g.addColorStop(1,'rgba(228,72,74,0)');c.fillStyle=g;c.fillRect(x-6,y-6,12,12)}}
function groom(c,t,happy,bl){
  // sherwani
  const s=pth(c,'M-8-103C-20-101-25-95-26-82L-23-25L-24.5 6L24.5 6L23-25L26-82C25-95 20-101 8-103Z',CREAM);
  c.save();c.clip(s);const g=c.createLinearGradient(-26,0,26,0);g.addColorStop(0,'#c9a96a66');g.addColorStop(.3,'#ffffff00');g.addColorStop(.75,'#ffffff00');g.addColorStop(1,'#c9a96a77');c.fillStyle=g;c.fillRect(-30,-106,60,114);
  for(let r=0;r<9;r++)for(let i=-3;i<=3;i++){const x=i*8.5+(r%2)*4.2,y=-92+r*11;if(Math.abs(x)<5.5)continue;c.fillStyle='#d2a24a';for(let k=0;k<4;k++){const a=k*Math.PI/2;c.beginPath();c.ellipse(x+Math.cos(a)*1.3,y+Math.sin(a)*1.3,1.2,.6,a,0,TAU);c.fill()}}
  c.fillStyle='#f1ddb0';c.fillRect(-4.5,-104,9,112);c.strokeStyle=GOLD;c.lineWidth=1;c.strokeRect(-4.5,-104,9,112);c.restore();
  for(let i=0;i<7;i++){c.fillStyle='#b8831f';c.beginPath();c.arc(0,-84+i*10,1.6,0,TAU);c.fill();c.fillStyle='#ffe7a6';c.beginPath();c.arc(-.5,-84.5+i*10,.65,0,TAU);c.fill()}
  // stole
  const st=pth(c,'M12-102C19-100 24-95 25-88L27 6L14 6L11-84Z','#a5122c');c.save();c.clip(st);c.strokeStyle='#e9bd5c';c.lineWidth=1.5;c.beginPath();c.moveTo(12.5,-100);c.lineTo(15.5,8);c.moveTo(23,-97);c.lineTo(26,8);c.stroke();for(let i=0;i<9;i++)flower(c,19+i*.25,-86+i*11,2.1,6,'#f3cf78',RED);c.restore();
  // outer arm
  pth(c,'M-25-88C-33-82-36-65-33-49C-32-42-25-41-23-47C-22-58-22-69-20-80Z',CREAM);pth(c,'M-33.6-51C-31-54-25-54-22.6-50L-23-44C-26-40-31-41-33-45Z','#e9bd5c');
  pth(c,'M-32-44C-34-37-30-32-27-33C-23-33-22-38-24-43Z',SKIN_A,'#703d25',.65);
  // neck and collar
  pth(c,'M-7-112L7-112L7.5-100L-7.5-100Z','#c6976c',null);pth(c,'M-9.5-105C-5-100 5-100 9.5-105L9.5-97C4-92-4-92-9.5-97Z','#f1ddb0');c.strokeStyle='#d2a24a';c.lineWidth=1;c.beginPath();c.moveTo(-9,-98.6);c.quadraticCurveTo(0,-92,9,-98.6);c.stroke();
  // pearl mala
  for(const [d,k] of[[15,17],[23,21]]){const L=[];for(let i=0;i<=k;i++){const q=i/k*2-1;L.push([q*11,-97+(1-q*q)*d])}dots(c,L,1.05,'#fffdf3')}dots(c,[[0,-72]],2.5,'#c3163a');dots(c,[[0,-68]],1.2,'#fffdf3');
  // head
  c.save();c.translate(0,-104);c.rotate(.05+Math.sin(t*1.15)*.03);c.translate(0,-19);
  for(const x of[-18.2,18.2]){c.beginPath();c.ellipse(x,0,2.7,4.4,0,0,TAU);c.fillStyle=SKIN_A;c.fill();c.strokeStyle='#703d25';c.lineWidth=.65;c.stroke()}
  const fg=pth(c,FACE_G,SKIN_A,'#703d25',.65);
  // blush and soft, well-groomed beard and moustache clipped cleanly to circular face
  c.save();c.clip(fg);
  blush(c,4.2,.26);
  c.globalAlpha=.5;pth(c,'M-18.5-3C-18 8-13 15.5-7 18.2C-3 19.6 3 19.6 7 18.2C13 15.5 18 8 18.5-3C16.2 2.5 13.5 6.8 9.2 9.8C7 12.2 5.2 13.8 2.8 14.2C1 14.5-1 14.5-2.8 14.2C-5.2 13.8-7 12.2-9.2 9.8C-13.5 6.8-16.2 2.5-18.5-3Z','#2c1a14',null);
  c.globalAlpha=.38;pth(c,'M-1.8 13.2Q0 15.2 1.8 13.2L1.2 14.8L-1.2 14.8Z','#2c1a14',null);
  c.globalAlpha=.58;pth(c,'M0 6.2C-2.8 5.7-6.2 6.8-8.8 9.8C-5.8 8.2-2.6 8.1 0 8.6C2.6 8.1 5.8 8.2 8.8 9.8C6.2 6.8 2.8 5.7 0 6.2Z','#2c1a14',null);
  c.restore();
  if(happy)pth(c,'M-5 10C-2.2 11.2 2.2 11.2 5 10C4 15.2-4 15.2-5 10Z','#fffaf2','#82382b',.9);
  else{c.strokeStyle='#82382b';c.lineWidth=1.25;c.lineCap='round';c.beginPath();c.moveTo(-4.6,10);c.quadraticCurveTo(0,12.8,4.6,10);c.stroke();c.strokeStyle='#b46a54';c.lineWidth=.75;c.beginPath();c.moveTo(-2,12.2);c.quadraticCurveTo(0,12.9,2,12.2);c.stroke()}
  pth(c,'M-18-2C-20-12-18-23-10-29C-1-34 12-33 18.5-26C20.5-22 20-16 18.8-11C18.5-7 18.3-4 18-2C16.2-7 15.5-11.5 13.5-15C5-13.5-3.5-14.5-9.5-17.2C-13.5-13.5-16-8-16.8-2Z','#1c1210',null);
  c.strokeStyle='#3d2923';c.lineWidth=.9;c.lineCap='round';c.beginPath();c.moveTo(-9.5,-21);c.bezierCurveTo(-2,-29,7,-29.5,15,-23.5);c.moveTo(-6,-18.5);c.bezierCurveTo(1,-23.5,8.5,-23.5,14,-19.5);c.stroke();
  c.strokeStyle='#1d1210';c.lineWidth=1.4;c.beginPath();c.moveTo(-11.8,-9.8);c.quadraticCurveTo(-7.6,-11.6,-3.6,-10);c.moveTo(3.6,-10);c.quadraticCurveTo(7.6,-11.6,11.8,-9.8);c.stroke();
  for(const x of[-7.6,7.6]){c.save();c.translate(x,-2.6);c.scale(.82,.78);eye(c,0,0,bl,happy,.45,0);c.restore()}
  c.strokeStyle='#1e1513';c.lineWidth=1.2;c.fillStyle='#ffffff1a';for(const x of[-7.6,7.6]){c.beginPath();c.moveTo(x-5.2,-7);c.lineTo(x+5.2,-7);c.quadraticCurveTo(x+5.8,-7,x+5.7,-5.6);c.lineTo(x+5.2,-.8);c.quadraticCurveTo(x+4.8,1.8,x+2,1.8);c.lineTo(x-2,1.8);c.quadraticCurveTo(x-4.8,1.8,x-5.2,-.8);c.lineTo(x-5.7,-5.6);c.quadraticCurveTo(x-5.8,-7,x-5.2,-7);c.closePath();c.fill();c.stroke()}
  c.beginPath();c.moveTo(-1.8,-5);c.quadraticCurveTo(0,-5.6,1.8,-5);c.moveTo(-13.4,-5.8);c.lineTo(-17.6,-4.2);c.moveTo(13.4,-5.8);c.lineTo(17.6,-4.2);c.stroke();
  dots(c,[[-12.4,-5.8],[12.4,-5.8]],.48,'#e8cfa0');
  c.strokeStyle='#a56a46';c.lineWidth=.95;c.beginPath();c.arc(0,2,1.7,Math.PI*.18,Math.PI*.82);c.stroke();
  c.restore();
}
function bride(c,t,happy,bl){
  const sw=Math.sin(t*1.05);
  // veil behind
  pth(c,`M0-153C-22-153-30-134-29-112C-29-84-40-50 ${-46+sw*1.5} 4L${46+sw*1.5} 4C40-50 29-84 29-112C30-134 22-153 0-153Z`,'#a01630');
  c.save();c.setLineDash([0,3.2]);c.lineCap='round';c.lineWidth=1.8;c.strokeStyle='#f3cf78';c.beginPath();c.moveTo(-27,-110);c.bezierCurveTo(-27,-84,-37,-50,-43+sw*1.5,2);c.moveTo(27,-110);c.bezierCurveTo(27,-84,37,-50,43+sw*1.5,2);c.stroke();c.restore();
  // hair behind
  pth(c,'M-19-124C-24-106-23-90-25-76C-21-68-12-70-9-78L11-78C14-68 23-68 25-77C23-92 24-106 19-124Z','#1d1110',null);
  // lehenga
  const sk=pth(c,`M-13-66C-24-52-37-24 ${-42+sw} 6L${42+sw} 6C37-24 24-52 13-66Z`,RED);
  c.save();c.clip(sk);c.strokeStyle='#5f061699';c.lineWidth=1.6;for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(i*2.6,-66);c.quadraticCurveTo(i*6,-40,i*10+sw,8);c.stroke()}
  for(let r=0;r<3;r++)for(let i=-3;i<=3;i++){const y=-54+r*11,sp=(5.4+r*2.6);flower(c,i*sp+(r%2)*sp/2,y,1.9+r*.35,6,'#f3cf78','#fff')}
  c.fillStyle='#d9a441';c.fillRect(-50,-22,100,30);c.fillStyle=RED_D;c.fillRect(-50,-19.6,100,8);for(let i=-6;i<=6;i++)flower(c,i*7.4+sw,-15.6,2.9,8,'#f3cf78','#e2264a');c.restore();
  // blouse
  const b=pth(c,'M-10-98C-19-96-22-90-21-80L-14-64C-6-61 6-61 14-64L21-80C22-90 19-96 10-98C6-92-6-92-10-98Z',RED);c.save();c.clip(b);for(let r=0;r<4;r++)for(let i=-3;i<=3;i++)dots(c,[[i*6+(r%2)*3,-86+r*7]],1,'#f3cf78');c.fillStyle='#d9a441';c.fillRect(-20,-67.5,40,6);c.restore();dots(c,Array.from({length:9},(_,i)=>[-12+i*3,-64.6]),.8,'#fffdf3');
  // outer arm, bangles, hand on the skirt
  pth(c,'M19-91C28-87 32-76 29-66L21-68C22-74 20-80 17-83Z',RED);pth(c,'M21-68L29-66C28-59 23-52 17-47L12-52C16-57 20-62 21-68Z',SKIN_S);
  [['#c3163a',0],['#f3cf78',1.7],['#c3163a',3.4],['#f3cf78',5.1]].forEach(([k,o])=>{c.strokeStyle=k;c.lineWidth=1.7;c.beginPath();c.moveTo(13.6+o,-53.6-o*.9);c.lineTo(18.6+o,-48.4-o*.9);c.stroke()});
  pth(c,'M13-53C8-52 4-48 5-45C7-42 14-43 17.4-47Z',SKIN_S);
  // neck, necklace
  pth(c,'M-7.5-108L7.5-108L10-97C5-90-5-90-10-97Z','#d2a479',null);
  pth(c,'M-9-100C-5-95 5-95 9-100L10.5-96C5-86-5-86-10.5-96Z','#e9b84f',INK,.6);dots(c,[-7,-3.6,0,3.6,7].map(x=>[x,-94.6+(1-x*x/60)*1.8]),1.25,'#c3163a');dots(c,[-9,-5.4,-1.8,1.8,5.4,9].map(x=>[x,-91+(1-x*x/90)*3.6]),1,'#fffdf3');
  // locks over the shoulders
  for(const q of[-1,1]){c.save();c.scale(q,1);pth(c,'M17-114C23-102 18-95 22-86C24-79 20-73 15-72C18-80 12-87 14-97C15-103 15.5-109 17-114Z','#241513',null);c.strokeStyle='#5a3b34';c.lineWidth=.9;c.beginPath();c.moveTo(18,-108);c.bezierCurveTo(20,-99,16,-94,19,-82);c.stroke();c.restore()}
  // head
  c.save();c.translate(0,-98);c.rotate(-.075+Math.sin(t*1.15+1.1)*.032);c.translate(0,-19);c.scale(.84,.84);
  pth(c,FACE,SKIN_S);blush(c,5,.5);
  pth(c,'M-24.5 9C-31-22-17-33.5 0-33.5C17-33.5 31-22 24.5 9C21.5 0 20-14.5 0-22.5C-20-14.5-21.5 0-24.5 9Z','#1d1110',null);
  c.strokeStyle='#54382f';c.lineWidth=1;c.lineCap='round';for(const q of[-1,1]){c.beginPath();c.moveTo(q*3,-27);c.quadraticCurveTo(q*19,-22,q*23,-4);c.stroke()}
  c.strokeStyle='#2a1511';c.lineWidth=1.4;c.beginPath();c.moveTo(-13.6,-10.8);c.quadraticCurveTo(-9,-13.6,-5,-11.4);c.moveTo(5,-11.4);c.quadraticCurveTo(9,-13.6,13.6,-10.8);c.stroke();
  eye(c,-9,-2.6,bl,happy,-.9,-1);eye(c,9,-2.6,bl,happy,-.9,1);
  c.strokeStyle='#9c5f3b';c.lineWidth=1.1;c.beginPath();c.arc(0,4,1.8,Math.PI*.15,Math.PI*.85);c.stroke();c.strokeStyle=GOLD;c.lineWidth=.9;c.beginPath();c.arc(-3.4,5.6,2.6,-.6,Math.PI*1.35);c.stroke();dots(c,[[-3.4,8.3]],.8,'#fffdf3');
  pth(c,happy?'M-6.4 11C-3 12.4 3 12.4 6.4 11C5.4 18.6-5.4 18.6-6.4 11Z':'M-5.8 11.4C-2.6 12.8 2.6 12.8 5.8 11.4C4.6 16.4-4.6 16.4-5.8 11.4Z','#fffaf2','#b3173a',1.5);
  dots(c,[[0,-14]],1.6,'#c3163a');
  c.strokeStyle='#f3cf78';c.lineWidth=1.3;c.beginPath();c.moveTo(0,-34);c.lineTo(0,-23);c.stroke();dots(c,[[0,-20.6]],3.2,'#e9b84f');dots(c,[[0,-20.6]],1.6,'#c3163a');dots(c,[[0,-16.8]],.9,'#fffdf3');
  // veil over the crown
  pth(c,'M-30 14C-40-24-22-43 0-43C22-43 40-24 30 14C29.5-14 18-35.5 0-35.5C-18-35.5-29.5-14-30 14Z','#a01630');
  c.save();c.setLineDash([0,3]);c.lineWidth=2;c.strokeStyle='#ffdf8f';c.beginPath();c.moveTo(-29.6,10);c.bezierCurveTo(-29.5,-15,-18,-36.6,0,-36.6);c.bezierCurveTo(18,-36.6,29.5,-15,29.6,10);c.stroke();c.restore();
  // jhumkas
  for(const q of[-1,1]){c.save();c.translate(q*22.6,8);c.rotate(Math.sin(t*2.3+q)*.14);dots(c,[[0,0]],1.7,'#e9b84f');pth(c,'M-3.4 6.4C-3.4 1.6 3.4 1.6 3.4 6.4Z','#e9b84f',INK,.5);dots(c,[[-2.5,8],[0,8.4],[2.5,8]],.95,'#fffdf3');c.restore()}
  c.restore();
}
function heart(c,x,y,r,col){c.beginPath();c.moveTo(x,y+r);c.bezierCurveTo(x-r*1.9,y-r*.3,x-r*.9,y-r*1.5,x,y-r*.45);c.bezierCurveTo(x+r*.9,y-r*1.5,x+r*1.9,y-r*.3,x,y+r);c.fillStyle=col;c.fill()}
function drawPair(c,t){
  const since=NOW-joy,happy=since<2.2,hop=happy&&!calm?Math.abs(Math.sin(since*5.2))*5*Math.exp(-since*.9):0;
  const wink=o=>{const q=(t+o)%4.3;return calm||q>.2?1:Math.abs(q-.1)/.1};
  c.lineJoin='round';
  c.save();c.translate(35,-hop*.8);c.rotate(-.012+Math.sin(t*1.05)*.008);bride(c,t,happy,wink(1.6));c.restore();
  c.save();c.translate(-36,-hop);c.rotate(.012+Math.sin(t*1.05+.5)*.008);groom(c,t,happy,wink(0));c.restore();
  // hand in hand
  c.save();c.translate(0,-hop*.9);
  pth(c,'M17-88C8-86 7-74 6-66L13-62C15-70 19-76 21-80Z',RED);pth(c,'M6-66L13-62C12-56 8-52 3-50L-2-55C3-58 5-61 6-66Z',SKIN_S);
  [['#c3163a',0],['#f3cf78',1.6],['#c3163a',3.2]].forEach(([k,o])=>{c.strokeStyle=k;c.lineWidth=1.6;c.beginPath();c.moveTo(1+o,-57.4-o*.8);c.lineTo(6+o*.9,-51.4-o*.9);c.stroke()});
  pth(c,'M-14-86C-8-82-6-72-8-60C-9-53-13-49-18-50C-21-58-19-68-22-78Z',CREAM);pth(c,'M-19.6-56C-17-59-11-59-8-57L-9.6-51C-12-47.6-17-48-18.8-50Z','#e9bd5c');
  pth(c,'M-17-50C-15-46-10-44-5-46C-1-47 0-52-3-54C-6-55-8-54-10-52Z',SKIN_A);pth(c,'M3-51C-1-54-6-53-6-50C-5-47 0-46.6 3.4-48.6Z',SKIN_S);
  c.restore();
  const N=happy?6:2;for(let i=0;i<N;i++){const q=((happy?since*.55:t*.2)+i/N)%1,x=Math.sin(i*2.4+t*.9)*(happy?26:7),y=-150-q*42;c.globalAlpha=Math.sin(q*Math.PI)*.95;heart(c,x,y,3.4+2.2*q,i%2?'#ffdf8f':'#e2264a')}c.globalAlpha=1;
}

/* ── the couple, in a window that opens as you reach it ─── */
const elC=$('#couple'),lids=new Image();if(C.media.cutout==='media/couple-cutout.png')lids.src='media/couple-lids.png';
let Q,rv=0,mxS=0,myS=0;
const DUSK=['#0f7f86','#f0a08c','#ffdca0','#0b565a',.5,.36,0];
const DRIFT=Array.from({length:22},()=>({x:rnd(),y:rnd(),v:.025+rnd()*.04,r:.012+rnd()*.013,p:rnd()*6,c:PETAL[rnd()*4|0]}));
function petal(c,x,y,r,a,col){c.save();c.translate(x,y);c.rotate(a);c.scale(1,.5+.5*Math.abs(Math.sin(a*1.7)));c.fillStyle=col;c.beginPath();c.moveTo(0,r);c.bezierCurveTo(r*1.3,r*.2,r*.6,-r,0,-r*.6);c.bezierCurveTo(-r*.6,-r,-r*1.3,r*.2,0,r);c.fill();c.restore()}
function drawCouple(t){
  const r=elC.getBoundingClientRect(),c=Q,W=c.w,H=c.h;if(!W)return;
  const im=media.cutout&&media.cutout.el,ready=im&&im.naturalWidth;
  if(r.top<innerHeight*.62)rv+=(1-rv)*(calm?1:.026);
  const fine=ptr.x>-1e3&&matchMedia('(hover:hover)').matches;
  const tx=fine?clamp((ptr.x-r.left-W/2)/W,-1,1):Math.sin(t*.7)*.55,ty=clamp((r.top+H/2-innerHeight/2)/innerHeight,-1,1);
  mxS+=(tx-mxS)*.06;myS+=(ty-myS)*.1; const px=calm?0:mxS,py=calm?0:myS;
  const hw=W*.4,cx=W/2,u=hw/100,top=H*.085,base=H*.9,spring=top+hw*.98;
  reset(c);c.clearRect(0,0,W,H);
  const d=arch(cx,base,hw,spring,top),P=new Path2D(d),C2=new Path2D(d+'Z');
  // wall plate, so the arch reads as a window on the pale page
  const fx=hw*1.17,fy=top-u*15;c.fillStyle='#0b565a';c.fillRect(cx-fx,fy,fx*2,base-fy);
  const pt=c.createPattern(JAALI,'repeat'),kk=u*.5/4;pt.setTransform(new DOMMatrix([kk,0,0,kk,cx,fy]));c.save();c.globalAlpha=.25;c.fillStyle=pt;c.fillRect(cx-fx,fy,fx*2,base-fy);c.restore();
  const gold=metal(c,cx-fx,fy,cx+fx,base);c.strokeStyle=gold;c.lineWidth=u*3;c.strokeRect(cx-fx,fy,fx*2,base-fy);
  for(const q of[-1,1]){flower(c,cx+q*hw*.93,fy+u*24,u*13,10,'#d81e5e');flower(c,cx+q*hw*.93,fy+u*24,u*6.5,8,LEAF,RANI,.3)}
  c.save();c.clip(C2);
  const o=smooth(.12,.85,rv);
  // far: sky, sun and palace
  c.save();const z=1.14-.06*o,sw=hw*2.2*z,sh=(base-top)*z;c.translate(cx-sw/2-px*u*5,top-(sh-(base-top))/2-py*u*8);sky(c,sw,sh,DUSK,t,0,.92);c.restore();
  const fall=(from,to,s)=>{for(let i=from;i<to;i++){const b=DRIFT[i],y=(b.y+t*b.v*s)%1.1-.05,x=(from?(b.x<.5?b.x*.2:.8+b.x*.2):b.x)+Math.sin(t*.8+b.p)*.035;petal(c,cx-hw+x*hw*2-px*u*7*s,top+y*(base-top),b.r*W*s,t*.7+b.p,b.c)}};
  fall(0,12,.8);
  // middle: marigolds behind them
  [-.84,-.66,.66,.84].forEach((q,i)=>{const n=[15,10,10,15][i];for(let j=0;j<n;j++){const s=Math.sin(t*1.1+i*1.4)*j*u*.28;c.drawImage(MG[(i+j)%2],cx+q*hw-u*5.5+s-px*u*2,top+u*34+j*u*8.2,u*11,u*11)}});
  // near: Atul and Shreya
  c.save();c.globalAlpha=smooth(.1,.4,rv);
  if(ready){
    const since=NOW-joy,happy=since<2.2,hop=happy&&!calm?Math.abs(Math.sin(since*5.2))*5*Math.exp(-since*.9)*u:0;
    const wink=o=>{const q=(t+o)%4.3;return calm||q>.22?1:Math.abs(q-.11)/.11};
    const w=hw*2.1*(1+(calm?0:.006*Math.sin(t*1.1))),h=w*im.naturalHeight/im.naturalWidth;
    const x0=cx-w/2+px*u*5,y0=base-h+u*7+(1-o)*h*.35+py*u*3-hop,sx=w/780,sy=h/702;
    c.drawImage(im,x0,y0,w,h);
    if(lids.naturalWidth){
      const eyes=[[257,138,16,9.5,0,0],[323,142,15,9.5,0,0],[439,180,17,10.5,-1,1],[503,177,17,10.5,1,1]];
      if(happy){
        const f=since<1.8?1:clamp((2.2-since)/.4);
        c.save();c.globalAlpha*=f;
        c.drawImage(lids,x0+225*sx,y0+115*sy,315*sx,85*sy);
        for(const [bx,by] of[[244,164],[338,167],[425,198],[517,198]]){
          const rg=c.createRadialGradient(x0+bx*sx,y0+by*sy,0,x0+bx*sx,y0+by*sy,18*sx);
          rg.addColorStop(0,'rgba(232,74,88,.28)');rg.addColorStop(1,'rgba(232,74,88,0)');
          c.fillStyle=rg;c.fillRect(x0+(bx-18)*sx,y0+(by-18)*sy,36*sx,36*sy);
        }
        c.strokeStyle='#2b130d';c.lineWidth=2.6*sx;c.lineCap='round';
        for(const [ex,ey,rx,ry,lash] of eyes){
          c.beginPath();c.ellipse(x0+ex*sx,y0+(ey+3)*sy,rx*sx,ry*sy,0,Math.PI*1.12,Math.PI*1.88);c.stroke();
          if(lash){c.lineWidth=1.8*sx;c.beginPath();c.moveTo(x0+(ex+lash*rx*.93)*sx,y0+(ey-.9)*sy);c.lineTo(x0+(ex+lash*(rx+4.5))*sx,y0+(ey-4.5)*sy);c.stroke();c.lineWidth=2.6*sx}
        }
        c.restore();
      }else{
        const bA=1-wink(0),bS=1-wink(1.6);
        for(const [sh,bx,by,bw,bh,ox,sub] of[[bA,225,118,129,40,0,eyes.slice(0,2)],[bS,408,155,132,44,183,eyes.slice(2,4)]]){
          if(sh<.02)continue;
          c.save();c.beginPath();c.rect(x0+bx*sx,y0+by*sy,bw*sx,bh*sh*sy);c.clip();
          c.drawImage(lids,ox,0,bw,85,x0+bx*sx,y0+115*sy,bw*sx,85*sy);
          c.restore();
          c.save();c.globalAlpha*=smooth(.25,.9,sh);c.strokeStyle='#2b130d';c.lineWidth=2.3*sx;c.lineCap='round';
          for(const [ex,ey,rx,ry] of sub){
            c.beginPath();c.ellipse(x0+ex*sx,y0+(ey-ry*.55+ry*.9*sh)*sy,rx*sx,ry*.45*sy,0,Math.PI*.12,Math.PI*.88);c.stroke();
          }
          c.restore();
        }
      }
    }
    const N=happy?6:2;
    for(let i=0;i<N;i++){
      const q=((happy?since*.55:t*.2)+i/N)%1,hx=cx+px*u*4+Math.sin(i*2.4+t*.9)*(happy?30:8)*u,hy=y0+(24-q*42)*sy;
      c.globalAlpha=Math.sin(q*Math.PI)*.95;heart(c,hx,hy,(3.8+2.4*q)*u,i%2?'#ffdf8f':'#e2264a');
    }
    c.globalAlpha=1;
  }
  else{const k=u*1.13;c.translate(cx+px*u*4,base+u*2+(1-o)*u*50+py*u*3);c.scale(k,k);drawPair(c,t)}
  c.restore();
  fall(12,22,1.25);
  c.strokeStyle='#02282c44';c.lineWidth=u*16;c.stroke(C2);
  // shutters
  const a=smooth(.05,.8,rv)*Math.PI*.5,k=Math.cos(a);
  if(k>.01)for(const q of[-1,1]){c.save();c.translate(cx+q*hw,0);c.scale(-q*k,1);
    c.fillStyle=mix('#a90f4b','#3d0219',a/1.6);c.fillRect(0,top-2,hw+1,base-top+4);c.strokeStyle=GOLD;c.lineWidth=u*2;const ph=(base-top)/4;for(let j=0;j<4;j++){c.strokeRect(u*9,top+j*ph+u*5,hw-u*18,ph-u*10);flower(c,hw*.5,top+(j+.5)*ph,u*18,10,'#0f8f8c',LEAF)}c.fillStyle=GOLD;c.fillRect(hw-u*3,top,u*3,base-top);c.restore()}
  c.restore();
  // frame mouldings
  c.lineJoin='round';c.strokeStyle=gold;c.lineWidth=u*9;c.stroke(P);c.strokeStyle='#7c0836';c.lineWidth=u*5.8;c.stroke(P);c.save();c.lineCap='round';c.strokeStyle='#fff8e6';c.lineWidth=u*2.7;c.setLineDash([0,u*4.7]);c.stroke(P);c.restore();
  // sill, lotus base and a bank of flowers
  const m=11,pw=fx*2/m;c.beginPath();for(let i=0;i<m;i++){const x=cx-fx+i*pw;c.moveTo(x,base+u*6);c.quadraticCurveTo(x+pw*.06,base+u*19,x+pw/2,base+u*23);c.quadraticCurveTo(x+pw*.94,base+u*19,x+pw,base+u*6)}c.fillStyle='#7c0836';c.fill();c.strokeStyle=GOLD;c.lineWidth=u*1.5;c.stroke();
  c.fillStyle=gold;c.fillRect(cx-fx-u*6,base-u,fx*2+u*12,u*8);
  for(let i=0;i<19;i++){const q=i/18*2-1,s=u*(17+4*Math.sin(i*2.3));c.drawImage(MG[i%2],cx+q*hw*.99-s/2,base-u*7-s/2+Math.sin(i*1.9)*u*2,s,s)}
  for(const q of[-1,1])diya(c,cx+q*hw*1.06,base-u*3,u*4.6,t+q);
}
elC.addEventListener('click',e=>{rv=Math.max(rv,.2);joy=NOW;burst(e.clientX,e.clientY,46,2)});

/* ── 3. two days through one window ─────────────────────── */
const E=C.events,abs=E.map((e,i)=>e.at+(e.day!==E[0].day?24:0));let V,dp=0,cur=-1;
const clock=(h,exact)=>{let m=Math.round(h*60);if(!exact)m=Math.round(m/15)*15;m%=1440;const H=m/60|0,q=m%60;return `${H%12||12}:${String(q).padStart(2,'0')} <small>${H<12?'am':'pm'}</small>`};
E.forEach((e,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`${e.title}, ${e.day}`);b.title=e.title;b.onclick=()=>{const s=$('#days');scrollTo({top:s.offsetTop+(s.offsetHeight-innerHeight)*(i+.3)/E.length,behavior:calm?'auto':'smooth'})};$('#rail').append(b);
  const li=document.createElement('li');li.innerHTML=`${e.title}, ${e.day}, ${clock(e.at,1)}${e.onwards?' onwards':''}. ${e.note}`;$('#plain').append(li)});
function drawDays(t){
  const n=E.length,x=clamp(dp*n,0,n-.001),k=x|0,f=x-k,b=k<n-1?smooth(.62,1,f):0,A=E[k],B=E[Math.min(k+1,n-1)];
  let S=mixSky(SKY[A.key],SKY[B.key],b);
  if(k===2&&b>0&&b<1){const dark=Math.sin(b*Math.PI);S=mixSky(S,[...SKY.dark.slice(0,3),S[3],S[4],S[5],1],dark*.85)} // the night between
  if(b>0){S[5]=S[5]+Math.sin(b*Math.PI)*.42} // sun dips behind the palace between ceremonies
  const c=V,W=c.w,H=c.h;reset(c);c.clearRect(0,0,W,H);
  $('#days .stage').style.background=S[3];
  const wide=innerWidth>=900&&innerWidth>=innerHeight, hw=Math.min(W*(wide?.31:.38),H*(wide?.33:.36)),u=hw/100,cx=W/2,top=wide?H*.22:58+u*36,base=H*(wide?.87:.9),spring=top+hw*1.05;
  const p=new Path2D(arch(cx,base,hw,spring,top)+'Z');
  c.save();c.clip(p);const x0=cx-hw*1.05,w=hw*2.1,h=base-top;
  c.save();c.translate(x0,top);const mA=media[A.key],mB=media[B.key];
  if(!(mA&&mB))sky(c,w,h,S,t,Math.sin(t*.1)*.2+(b-.5)*.2);
  c.restore();
  const prop=(ev,off,al)=>{if(al<.01)return;if(drawMedia(c,ev.key,x0,top,w,h,al))return;c.save();c.translate(cx,base-u*7+off*h*.75);const q=Math.min(w/100*.9,h/118);c.scale(q,q);c.globalAlpha=al;PROP[ev.key](c,t);c.restore()};
  prop(A,smooth(0,.62,b),mA?1:1-smooth(.4,.7,b)); if(b>0)prop(B,1-smooth(.42,1,b),smooth(.3,.62,b));
  // inner shade
  c.strokeStyle='#00000038';c.lineWidth=u*22;c.stroke(p);c.restore();
  // the jharokha itself
  const gold=metal(c,cx-hw*1.3,top,cx+hw*1.3,base),mouth=new Path2D(arch(cx,base,hw,spring,top)+'Z'),fx=hw*1.2,fy=top-u*20;mouth.rect(cx-fx,fy,fx*2,base-fy);
  const tone=mix(S[3],'#000000',.25);c.fillStyle=tone;c.fill(mouth,'evenodd');
  const pt=c.createPattern(JAALI,'repeat'),kk=u*.5/4;pt.setTransform(new DOMMatrix([kk,0,0,kk,cx,fy]));c.save();c.globalAlpha=.22;c.fillStyle=pt;c.fill(mouth,'evenodd');c.restore();
  c.strokeStyle=gold;c.lineWidth=u*3;c.strokeRect(cx-fx,fy,fx*2,base-fy);
  const P=new Path2D(arch(cx,base,hw,spring,top));c.lineJoin='round';c.lineWidth=u*9;c.stroke(P);c.strokeStyle=tone;c.lineWidth=u*5.6;c.stroke(P);c.save();c.lineCap='round';c.strokeStyle='#fff8e6';c.lineWidth=u*2.6;c.setLineDash([0,u*4.6]);c.stroke(P);c.restore();
  for(const q of[-1,1]){flower(c,cx+q*hw*.98,fy+u*24,u*12,10,'#d81e5e');flower(c,cx+q*hw*.98,fy+u*24,u*6,8,LEAF,RANI,.3)}
  // domes over the eave
  c.fillStyle=tone;c.strokeStyle=GOLD;c.lineWidth=u*1.4;for(const [q,z] of[[-.86,17],[.86,17],[-.45,13],[.45,13],[0,27]]){c.beginPath();dome(c,cx+q*hw,fy-u*13,u*z);c.stroke();c.fill()}
  // eave
  c.beginPath();c.moveTo(cx-fx-u*13,fy);c.lineTo(cx+fx+u*13,fy);c.quadraticCurveTo(cx+fx,fy-u*5,cx+fx-u*4,fy-u*14);c.lineTo(cx-fx+u*4,fy-u*14);c.quadraticCurveTo(cx-fx,fy-u*5,cx-fx-u*13,fy);c.closePath();c.fillStyle=gold;c.fill();
  c.fillStyle='#fff8e6';for(let i=0;i<=26;i++){const xx=cx-fx-u*10+i*(fx*2+u*20)/26;c.beginPath();c.arc(xx,fy+u*2.6+Math.sin(t*2+i)*u*.4,u*1.7,0,TAU);c.fill()}
  // sill and lotus base, as on the printed card
  c.fillStyle=gold;c.fillRect(cx-fx-u*10,base-u*2,fx*2+u*20,u*9);const lb=new Path2D();const m=11,pw=(fx*2)/m;for(let i=0;i<m;i++){const xx=cx-fx+i*pw;lb.moveTo(xx,base+u*7);lb.quadraticCurveTo(xx+pw*.06,base+u*22,xx+pw/2,base+u*27);lb.quadraticCurveTo(xx+pw*.94,base+u*22,xx+pw,base+u*7)}c.fillStyle=tone;c.fill(lb);c.strokeStyle=GOLD;c.lineWidth=u*1.5;c.stroke(lb);
  // words
  const i=b>.5?k+1:k;$('#time').innerHTML=(b>0&&b<1)?clock(lerp(abs[k],abs[k+1]||abs[k],smooth(.1,.9,b))):clock(A.at,1)+(A.onwards?' <small>onwards</small>':'');
  $('#what').style.opacity=b?Math.abs(b-.5)*2:1;
  if(i!==cur){cur=i;$('#day').textContent=E[i].day;$('#title').textContent=E[i].title;$('#note').textContent=E[i].note;[...$('#rail').children].forEach((e,j)=>j===i?e.setAttribute('aria-current','step'):e.removeAttribute('aria-current'))}
}

/* ── 4. the peacock ─────────────────────────────────────── */
const EYE=sprite(60,96,c=>{c.translate(30,34);
  c.strokeStyle='#2f9e6f';c.lineWidth=1;for(let i=0;i<26;i++){const q=i/25,y=56-q*66,l=8+20*Math.sin(Math.min(1,q*1.25)*Math.PI*.62);for(const s of[-1,1]){c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(s*l*.6,y-3,s*l,y-12);c.stroke()}}
  [[21,28,'#1f8a5b'],[18,24,'#c9a227'],[15,20,'#0f8f8c'],[11.5,14.5,'#18c0c4']].forEach(([a,b,col])=>{c.beginPath();c.ellipse(0,0,a,b,0,0,TAU);c.fillStyle=col;c.fill()});
  c.beginPath();c.moveTo(0,12);c.bezierCurveTo(-12,4,-9,-9,0,-5);c.bezierCurveTo(9,-9,12,4,0,12);c.fillStyle='#14206b';c.fill()});
let K,fan=0,goal=.12,holding=null,done=false;
function drawPeacock(t){const c=K,W=c.w,H=c.h;reset(c);c.clearRect(0,0,W,H);fan+=(goal-fan)*.05;
  const by=H*(W<H*.8?.73:.79),R=Math.min(W*.47,H*.43,460),cx=W/2,o=fan,oy=by-R*.24;
  c.save();c.translate(cx,oy);
  const sp=.1+o*1.42, br=calm?0:Math.sin(t*1.4)*.008*o;
  c.globalAlpha=.9;c.beginPath();c.moveTo(0,0);c.arc(0,0,R*.9,-Math.PI/2-sp-.03,-Math.PI/2+sp+.03);c.closePath();const g=c.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'#0b4a3c');g.addColorStop(1,'#0c5f55');c.fillStyle=g;c.fill();c.globalAlpha=1;
  [[1,19],[.82,17],[.64,13],[.47,9]].forEach(([q,n],k)=>{for(let i=0;i<n;i++){const v=(i/(n-1))*2-1,a=v*(sp+br*k)*(1-k*.015)+Math.sin(t*2.2+i*1.3+k)*.007*o,r=R*q*(1-.05*(1-o)*Math.abs(v));c.save();c.rotate(a);c.strokeStyle='#d9b04a';c.lineWidth=R*.004;c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*.8);c.stroke();const w=R*(.165-k*.012);c.drawImage(EYE,-w/2,-r,w,w*1.6);c.restore()}});
  c.restore();
  // plinth
  const pw=R*.36;c.fillStyle=metal(c,cx-pw,0,cx+pw,0);c.beginPath();c.roundRect(cx-pw,by,pw*2,R*.045,4);c.fill();for(let i=0;i<7;i++){const x=cx-pw+i*pw*2/7,q=pw*2/7;c.beginPath();c.moveTo(x,by+R*.045);c.quadraticCurveTo(x+q*.1,by+R*.12,x+q/2,by+R*.135);c.quadraticCurveTo(x+q*.9,by+R*.12,x+q,by+R*.045);c.fillStyle='#7c0836';c.fill();c.strokeStyle=GOLD;c.lineWidth=1.5;c.stroke()}
  // legs, body, neck, head
  const s=R/100;c.save();c.translate(cx,by);c.scale(s,s);c.strokeStyle='#e3b04b';c.lineWidth=1.5;c.lineCap='round';c.beginPath();[-4,4].forEach(x=>{c.moveTo(x,-12);c.lineTo(x*1.1,0);c.moveTo(x*1.1-3,0);c.lineTo(x*1.1+3,0)});c.stroke();
  const n=Math.sin(t*1.2)*.8;const bg=c.createLinearGradient(-14,0,14,0);bg.addColorStop(0,'#0a2a78');bg.addColorStop(.45,'#1d74d8');bg.addColorStop(1,'#0b3590');
  c.beginPath();c.moveTo(0,-9);c.bezierCurveTo(-19,-12,-17,-33,-8,-42);c.bezierCurveTo(-3,-49,-5+n,-58,-5+n,-65);c.bezierCurveTo(-5+n,-74,7+n,-74,7+n,-65.5);c.bezierCurveTo(6+n,-57,4,-50,9,-41);c.bezierCurveTo(18,-32,18,-12,0,-9);c.closePath();c.fillStyle=bg;c.fill();c.strokeStyle=LEAF;c.lineWidth=.7;c.stroke();
  c.save();c.clip();c.strokeStyle='#6fd0ff';c.globalAlpha=.55;c.lineWidth=.5;for(let r=0;r<7;r++)for(let i=-4;i<=4;i++){c.beginPath();c.arc(i*4.4+(r%2)*2.2,-12-r*4.6,2.2,0,Math.PI);c.stroke()}c.restore();
  c.beginPath();c.moveTo(6.6+n,-68);c.lineTo(13+n,-65.6);c.lineTo(6.6+n,-64);c.closePath();c.fillStyle='#ffd873';c.fill();
  c.fillStyle='#fff';c.beginPath();c.ellipse(2.4+n,-67.4,2.7,1.8,0,0,TAU);c.fill();c.fillStyle='#0b0b2a';c.beginPath();c.arc(2.9+n,-67.4,1.25,0,TAU);c.fill();
  for(let i=-2;i<=2;i++){const a=-Math.PI/2+i*.24+Math.sin(t*2)*.03,x=1+n+Math.cos(a)*13,y=-71+Math.sin(a)*13;c.strokeStyle='#ffd873';c.lineWidth=.6;c.beginPath();c.moveTo(1+n,-71);c.lineTo(x,y);c.stroke();c.fillStyle='#18c0c4';c.beginPath();c.arc(x,y,1.7,0,TAU);c.fill()}
  c.strokeStyle='#ffd873';c.lineWidth=1.6;c.beginPath();c.moveTo(-6.2,-46);c.quadraticCurveTo(0,-39,6.6,-46);c.stroke();c.fillStyle='#d81e5e';c.beginPath();c.arc(.2,-40.5,2.1,0,TAU);c.fill();
  c.restore();
}
function bless(x,y,n,amt){burst(x,y,n,2);if(done)return;goal=Math.min(1,goal+amt);if(goal>=1){done=true;$('#bless-h').textContent='Thank you, that was beautiful';$('#bless-p').textContent='Atul and Shreya are grateful for your love and blessings.'}}
const bl=$('#bless');bl.addEventListener('pointerdown',e=>{if(e.target.closest('.btn'))return;holding={x:e.clientX,y:e.clientY,t:0};bless(e.clientX,e.clientY,14,.05)});
addEventListener('pointermove',e=>{if(holding){holding.x=e.clientX;holding.y=e.clientY}},{passive:true});
['pointerup','pointercancel','blur'].forEach(n=>addEventListener(n,()=>holding=null));bl.addEventListener('contextmenu',e=>e.preventDefault());
$('#toss').onclick=()=>{const r=bl.getBoundingClientRect();bless(r.width/2,r.top+r.height*.8,34,.15)};

/* ── 5. constellation: A and S ──────────────────────────── */
(()=>{let o='';for(let i=0;i<120;i++)o+=`<circle cx="${rnd()*1000|0}" cy="${rnd()*400|0}" r="${(rnd()*1.3+.4).toFixed(1)}" fill="#fff6d8" opacity="${(rnd()*.6+.25).toFixed(2)}"/>`;
  const A=[[372,300],[398,232],[430,140],[464,232],[490,300]],S=[[632,166],[600,140],[562,152],[556,192],[594,220],[632,248],[624,290],[584,304],[548,280]];
  const line=(p,cl='')=>`<polyline class="con" points="${p.map(q=>q.join()).join(' ')}" fill="none" stroke="#e3b04b" stroke-width="1.8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
  o+=line(A)+line([A[1],A[3]])+line(S)+[...A,...S].map((p,i)=>`<g transform="translate(${p})"><circle r="9" fill="#ffe7a6" opacity=".16"/><path d="M0-9L1.8-1.8 9 0 1.8 1.8 0 9-1.8 1.8-9 0-1.8-1.8Z" fill="#fff6d8"/></g>`).join('');$('#stars').innerHTML=o})();
const cons=[...document.querySelectorAll('.con')];
{const ms=Date.parse('2027-01-24T13:30:00+05:30')-Date.now(),d=Math.floor((Date.parse('2027-01-24T00:00:00+05:30')-Date.now())/864e5)+1;$('#togo').textContent=ms<0?'Married on 24 January 2027':d<=0?'It’s today!':d===1?'It’s tomorrow!':'Only '+d+' days to go'}

/* ── music: your file, or a small tanpura and santoor ───── */
let ac,gain,timer,on=false;const aud=C.media.music?Object.assign(new Audio(C.media.music),{loop:true,preload:'auto'}):null;
function pluck(f,dur,bright){const r=ac.sampleRate,n=r*dur|0,b=ac.createBuffer(1,n,r),d=b.getChannelData(0),P=Math.round(r/f);let lp=0;for(let i=0;i<P;i++){lp+=((Math.random()*2-1)-lp)*bright;d[i]=lp}const g=Math.pow(.001,1/(f*dur));for(let i=P;i<n;i++)d[i]=(d[i-P]+d[i-P+(i>P?-1:0)])*.5*Math.min(.9995,g*1.0008);const e=Math.min(n,r*.4|0);for(let i=0;i<e;i++)d[n-1-i]*=i/e;return b}
function music(want){on=want;$('#sound').setAttribute('aria-pressed',on);$('#sound').setAttribute('aria-label',on?'Turn music off':'Turn music on');
  if(aud){clearInterval(timer);if(!on){aud.pause();return}aud.volume=0;aud.play().catch(e=>{if(e.name!=='AbortError')music(false)});timer=setInterval(()=>{aud.volume=Math.min(.7,aud.volume+.035);if(aud.volume>=.7)clearInterval(timer)},100);return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(!ac){ac=new AC();gain=ac.createGain();gain.gain.value=0;const dl=ac.createDelay(1),fb=ac.createGain(),wet=ac.createGain();dl.delayTime.value=.37;fb.gain.value=.42;wet.gain.value=.4;gain.connect(ac.destination);gain.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(ac.destination);
    const sa=146.83,buf={};const get=(f,d,b)=>buf[f+'|'+d]||(buf[f+'|'+d]=pluck(f,d,b));
    const play=(f,at,v,d,b)=>{const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=v;s.buffer=get(f,d,b);s.connect(g);g.connect(gain);s.start(at)};
    const sc=[0,2,4,7,9,12,14,16,19].map(n=>sa*2*Math.pow(2,n/12)); // Bhoopali
    const lines=[[0,1,2,3,2,1,2,-1],[3,4,5,-1,4,3,2,-1],[2,3,4,5,6,5,4,3],[5,-1,4,3,2,1,0,-1],[7,6,5,4,5,-1,3,-1],[2,1,0,-1,1,2,3,-1]];
    let bar=0,next=ac.currentTime+.2;const beat=.42;
    const go=()=>{while(next<ac.currentTime+2.5){[sa*.75,sa,sa,sa/2].forEach((f,i)=>play(f,next+i*beat*2,.5,4,.35));if(bar>0&&bar%4!==3){const L=lines[(bar*5+(bar>>2))%6];L.forEach((n,i)=>{if(n>=0){play(sc[n],next+i*beat,.34,2,.8);if(i%4===0)play(sc[n],next+i*beat+.07,.16,2,.8)}})}bar++;next+=beat*8}};
    timer={go};setInterval(()=>{if(on&&ac.state==='running'){if(next<ac.currentTime)next=ac.currentTime+.1;go()}},700);go()}
  if(on){ac.resume();gain.gain.cancelScheduledValues(ac.currentTime);gain.gain.linearRampToValueAtTime(.34,ac.currentTime+2)}else{gain.gain.cancelScheduledValues(ac.currentTime);gain.gain.setValueAtTime(0,ac.currentTime);setTimeout(()=>on||ac.suspend(),1500)}
}
$('#sound').onclick=()=>music(!on);
document.addEventListener('visibilitychange',()=>{if(document.hidden){aud&&aud.pause();ac&&ac.suspend()}else if(on){aud?aud.play().catch(()=>{}):ac&&ac.resume()}});

/* ── run ────────────────────────────────────────────────── */
function size(force){const w=innerWidth;const tall=Math.abs((G.H||0)-deep.offsetHeight)>1;if(!force&&w===lastW&&!tall)return;lastW=w;D=fit(deep);F=fit(front);V=fit($('#window'));K=fit($('#peacock'));if(!elC.hidden)Q=fit(elC);X=fit($('#fx'));geo();hang();door();vine()}
size(true);addEventListener('resize',()=>size());document.fonts&&document.fonts.ready.then(vine);addEventListener('load',vine);
const prog=(el)=>{const r=el.getBoundingClientRect();return -r.top/(r.height-innerHeight)};
const vis=el=>{const r=el.getBoundingClientRect();return r.bottom>-30&&r.top<innerHeight+30};
const elW=$('#walk'),elD=$('#days'),elV=$('#venue');let drift=0;
function frame(ms){NOW=ms/1000;const t=calm?0:ms/1000;
  if(vis(elW)){const goal=push+clamp(prog(elW))*(END-push);cam+=(goal-cam)*(calm?1:.12);drawWalk(t);if(scrollY>30)$('#hint').classList.remove('on');
    if(opened&&!calm&&++drift%26===0&&bits.length<30&&cam>.15&&cam<3.3)bits.push({x:Math.random()*innerWidth,y:-12,vx:0,vy:1,a:Math.random()*6,w:.02,r:5+Math.random()*4,c:PETAL[Math.random()*4|0]})}
  growVine();if(!elC.hidden&&vis(elC))drawCouple(t);
  if(vis(elD)){const g=clamp(prog(elD));dp+=(g-dp)*(calm||Math.abs(g-dp)>.4?1:.14);drawDays(t)}
  if(vis(bl)){if(holding&&++holding.t%5===0)bless(holding.x,holding.y,6,.012);drawPeacock(t)}
  if(vis(elV)){const r=elV.getBoundingClientRect(),p=clamp((innerHeight*.9-r.top)/(innerHeight*.75));cons.forEach((e,i)=>e.style.strokeDashoffset=1-smooth(i*.18,i*.18+.6,p))}
  drawFx(t);requestAnimationFrame(frame)}
requestAnimationFrame(frame);
})();
