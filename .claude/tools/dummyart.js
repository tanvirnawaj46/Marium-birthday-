#!/usr/bin/env node
// Dummy "love" pictures for the album (generated locally, no network, no real photos).
//   NODE_PATH=$(npm root -g) node .claude/tools/dummyart.js [outdir] [only: output numbers e.g. 1,4,7]
// Renders hand-made SVG scenes with Playwright/Chromium -> assets/album/NN.jpg (seeded, so the output is reproducible).
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const OUT=path.resolve(process.argv[2]||path.join(__dirname,'../../assets/album'));
const ONLY=(process.argv[3]||'').split(',').filter(Boolean).map(Number);
const rng=seed=>{let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=(t+Math.imul(t^t>>>7,61|t))^t;return((t^t>>>14)>>>0)/4294967296}};
const f=n=>Math.round(n*100)/100;
const HP='M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
const heart=(cx,cy,w,a='')=>`<path d="${HP}" transform="translate(${f(cx)} ${f(cy)}) scale(${f(w/20)}) translate(-12 -12.2)" ${a}/>`;
const spark=(x,y,r,a='')=>`<path d="M${f(x)} ${f(y-r)}Q${f(x)} ${f(y)} ${f(x+r)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y+r)}Q${f(x)} ${f(y)} ${f(x-r)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y-r)}Z" ${a}/>`;
const lerp=(a,b,t)=>a+(b-a)*t;
// shared defs: blurs, bokeh discs, grain
const DEFS=(w,h)=>`<defs>
<filter id="b2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="b4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="b8" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="b16" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="b32" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="32"/></filter>
${[['W','#ffffff'],['P','#ffb6d4'],['G','#ffd98a'],['L','#cdb8ff'],['R','#ff7aa8']].map(([k,c])=>`<radialGradient id="bk${k}"><stop offset="0" stop-color="${c}" stop-opacity=".08"/><stop offset=".72" stop-color="${c}" stop-opacity=".28"/><stop offset=".92" stop-color="${c}" stop-opacity=".6"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
<filter id="gr" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="11"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .5 -.2"/></filter>
</defs>`;
const bokeh=(R,n,w,h,o={})=>{const {y0=0,y1=1,r0=14,r1=60,cols=['W','P','G'],op=.8}=o;let s='';for(let i=0;i<n;i++){const r=r0+R()*(r1-r0);s+=`<circle cx="${f(R()*w)}" cy="${f((y0+R()*(y1-y0))*h)}" r="${f(r)}" fill="url(#bk${cols[i%cols.length]})" opacity="${f(op*(.4+R()*.6))}"/>`}return s};
const stars=(R,n,w,h,y1=1,col='#fff')=>{let s='';for(let i=0;i<n;i++){const r=.5+R()*1.7;s+=`<circle cx="${f(R()*w)}" cy="${f(R()*h*y1)}" r="${f(r)}" fill="${col}" opacity="${f(.25+R()*.7)}"/>`}return s};
const petal=(x,y,l,rot,fill,op=1)=>`<path d="M0 0C${f(l*.5)} ${f(-l*.45)} ${f(l*.9)} ${f(-l*.1)} ${f(l)} 0C${f(l*.9)} ${f(l*.3)} ${f(l*.4)} ${f(l*.4)} 0 0Z" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" fill="${fill}" opacity="${op}"/>`;
// two people holding hands (silhouette), feet at (x,y), height hh
const couple=(x,y,hh,col='#2a1740')=>`<g transform="translate(${f(x)} ${f(y)}) scale(${f(hh/100)})" fill="${col}" stroke="${col}" stroke-linejoin="round"><circle cx="-10" cy="-91" r="6.4" stroke="none"/><path stroke="none" d="M-19 -80Q-10 -87 -1 -80L1 -52L-3 -50L-3 0L-8 0L-10 -40L-12 0L-17 0L-17 -50L-21 -52Z"/><path fill="none" stroke-width="4.2" stroke-linecap="round" d="M-2 -78Q3 -64 4 -50"/><path stroke="none" d="M7 -96C-1 -96 2 -80 3 -76C6 -74 14 -74 17 -77C19 -82 21 -96 11 -96Z"/><circle cx="10" cy="-88" r="6" stroke="none"/><path stroke="none" d="M3 -80Q10 -85 17 -80L19 -58L28 -6Q10 -1 -6 -6L2 -58Z"/><path stroke="none" d="M7 -8L6 0L10 0L11 -8ZM16 -8L15 0L19 0L20 -8Z"/></g>`;
const wrap=(w,h,body,grain=.55)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${DEFS(w,h)}${body}<rect width="${w}" height="${h}" filter="url(#gr)" opacity="${grain}"/></svg>`;
// smooth hill silhouette; returns {d, y(x)}
const hillf=(w,h,base,amp,fr,ph)=>{const y=x=>base+Math.sin(x*fr+ph)*amp+Math.sin(x*fr*2.3+ph*1.7)*amp*.35;let d=`M0 ${h}L0 ${f(y(0))}`;for(let x=0;x<=w;x+=16)d+=`L${x} ${f(y(x))}`;return {d:d+`L${w} ${h}Z`,y}};
const cloud=(x,y,s,fill='#fff',op=.9)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}" opacity="${op}"><ellipse cx="0" cy="0" rx="120" ry="34"/><circle cx="-50" cy="-22" r="42"/><circle cx="10" cy="-40" r="52"/><circle cx="62" cy="-14" r="38"/></g>`;

const SCENES=[];
// ---------- 1  golden hour hills + couple (landscape) ----------
SCENES.push(()=>{const w=1200,h=900,R=rng(1);let s=`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4a9c"/><stop offset=".3" stop-color="#b56bb0"/><stop offset=".52" stop-color="#ff9b90"/><stop offset=".68" stop-color="#ffcf9a"/><stop offset="1" stop-color="#ffe9bd"/></linearGradient><radialGradient id="sn"><stop offset="0" stop-color="#fffbe8"/><stop offset=".6" stop-color="#ffe4a4"/><stop offset="1" stop-color="#ffc47a"/></radialGradient><radialGradient id="gl"><stop offset="0" stop-color="#ffdca2" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb98e" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a90" stop-opacity="0"/></radialGradient></defs>`;
 s+=`<rect width="${w}" height="${h}" fill="url(#sk)"/><circle cx="760" cy="500" r="480" fill="url(#gl)"/><circle cx="760" cy="500" r="92" fill="url(#sn)"/>`;
 [[230,300,300,20,.5],[560,230,360,24,.42],[930,320,320,20,.5],[420,430,420,16,.4],[1010,450,280,14,.36],[120,470,260,14,.34]].forEach(([x,y,wd,ht,op])=>{s+=`<ellipse cx="${x}" cy="${y}" rx="${wd/2}" ry="${ht}" fill="#ffd4e0" opacity="${op}" filter="url(#b8)"/>`});
 s+=bokeh(R,16,w,h,{y0:.25,y1:.75,r0:10,r1:36,cols:['G','W'],op:.5});
 const hs=[[580,24,.006,1,'#d57aa0',.9],[630,32,.0052,2.2,'#a85690'],[690,38,.0045,4,'#7b4088'],[760,32,.0058,.4,'#4a2a6c']];
 hs.forEach(a=>{s+=`<path d="${hillf(w,h,...a.slice(0,4)).d}" fill="${a[4]}" opacity="${a[5]||1}"/>`});
 const fr=hillf(w,h,825,26,.0063,3.1);s+=`<path d="${fr.d}" fill="#2a1747"/>`;
 // birds
 [[300,190,1],[350,225,.7],[420,170,.8],[880,150,.9],[940,200,.6]].forEach(([x,y,k])=>{s+=`<path d="M${x-14*k} ${y}Q${x-7*k} ${y-9*k} ${x} ${y}Q${x+7*k} ${y-9*k} ${x+14*k} ${y}" fill="none" stroke="#4a2a6c" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`});
 const cx=420;s+=couple(cx,fr.y(cx)+6,150,'#1a0d33');
 s+=heart(cx+8,fr.y(cx)-200,34,'fill="#ffe6f0" opacity=".95"')+heart(cx+8,fr.y(cx)-200,70,'fill="#ff9fc4" opacity=".28" filter="url(#b8)"');
 s+=spark(cx-70,fr.y(cx)-160,10,'fill="#fff" opacity=".9"')+spark(cx+90,fr.y(cx)-230,8,'fill="#fff" opacity=".8"');
 return {w,h,svg:wrap(w,h,s)}});
// ---------- 2  cherry blossoms + umbrella (portrait) ----------
SCENES.push(()=>{const w=900,h=1200,R=rng(2);let s=`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd3e4"/><stop offset=".55" stop-color="#ffe6f0"/><stop offset="1" stop-color="#f2d9f6"/></linearGradient><linearGradient id="rd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2f8"/><stop offset="1" stop-color="#f7c9de"/></linearGradient></defs>`;
 s+=`<rect width="${w}" height="${h}" fill="url(#sk)"/>`;
 s+=bokeh(R,14,w,h,{y0:.05,y1:.6,r0:40,r1:110,cols:['W','P','G'],op:.55});
 // distant canopies
 for(let i=0;i<9;i++){const side=i%2?1:-1,t=i/9,x=450+side*(120+t*300+R()*40),y=640+R()*50-t*30,r=70+t*90;s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#ffb3ce" opacity="${f(.55+R()*.25)}" filter="url(#b16)"/>`}
 // ground + path
 s+=`<path d="M0 700Q450 660 900 700L900 1200L0 1200Z" fill="#f6c3d8"/><path d="M355 690Q450 680 545 690L880 1200L20 1200Z" fill="url(#rd)"/>`;
 for(let i=0;i<150;i++){const t=Math.pow(R(),1.7),y=700+t*500,x=450+(R()-.5)*(60+t*820)*.9;s+=petal(x,y,6+t*18,R()*360,R()<.5?'#ff9ec2':'#ffc6dc',.85)}
 // trees along the path (tapered trunks + blossom canopies)
 [[60,1200,64,560,150],[840,1200,64,560,150],[262,905,26,690,88],[638,905,26,690,88]].forEach(([x,yb,wd,yt,cr])=>{s+=`<path d="M${x-wd/2} ${yb}L${x-wd/5} ${yt}L${x+wd/5} ${yt}L${x+wd/2} ${yb}Z" fill="#7a4d62" opacity=".85"/>`;for(let k=0;k<7;k++){s+=`<circle cx="${f(x+(R()-.5)*cr*1.3)}" cy="${f(yt-cr*.1+(R()-.5)*cr*.7)}" r="${f(cr*(.45+R()*.4))}" fill="${k%2?'#ffb6d0':'#ff9fc2'}" opacity=".9" filter="url(#b8)"/>`}});
 // blossom branches (top)
 const br=(pts,wd)=>{s+=`<path d="${pts}" fill="none" stroke="#5e3b4c" stroke-width="${wd}" stroke-linecap="round"/>`};
 br('M-30 150C180 110 360 230 560 120S820 40 940 90',16);br('M260 160C330 260 420 300 470 380',8);br('M620 110C700 200 760 230 800 330',8);br('M-30 330C120 290 220 360 330 300',10);
 const bl=(x,y,r)=>{let g=`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(R()*72)})">`;for(let k=0;k<5;k++)g+=`<ellipse cx="0" cy="${f(-r*.62)}" rx="${f(r*.5)}" ry="${f(r*.66)}" fill="${R()<.3?'#ffeaf2':'#ffbcd4'}" transform="rotate(${k*72})"/>`;return g+`<circle r="${f(r*.2)}" fill="#e0558a"/></g>`};
 for(let i=0;i<110;i++){const t=R(),x=t*w,y=(t<.5?150+Math.sin(t*5)*40:90+Math.cos(t*4)*30)+(R()-.35)*190;s+=bl(x,Math.max(10,y),20+R()*22)}
 for(let i=0;i<30;i++){s+=bl(R()*w,310+R()*260,14+R()*14).replace('<g ','<g opacity=".8" ')}
 // falling petals
 for(let i=0;i<46;i++){s+=petal(R()*w,R()*h,16+R()*20,R()*360,R()<.5?'#ff9ec2':'#fff',.55+R()*.4)}
 // couple under an umbrella (seen from behind)
 const ux=450,uy=1010;
 s+=couple(ux,uy,250,'#4a2540');
 s+=`<path d="M${ux-120} ${uy-270}a120 120 0 0 1 240 0q-30 -18 -60 0q-30 -18 -60 0q-30 -18 -60 0q-30 -18 -60 0z" fill="#ff5c93"/><path d="M${ux-120} ${uy-270}a120 120 0 0 1 240 0" fill="none" stroke="#ffd3e4" stroke-width="3" opacity=".5"/><path d="M${ux} ${uy-390}L${ux} ${uy-270}" stroke="#4a2540" stroke-width="6" stroke-linecap="round"/><path d="M${ux} ${uy-190}L${ux} ${uy-270}" stroke="#4a2540" stroke-width="4"/>`;
 s+=heart(ux+105,uy-330,34,'fill="#ffd3e4" opacity=".95"')+spark(ux-140,uy-340,12,'fill="#fff"');
 s+=`<rect width="${w}" height="${h}" fill="#ffd1e4" opacity=".08"/>`;
 return {w,h,svg:wrap(w,h,s,.4)}});
// ---------- 3  heart hot-air balloon (portrait) ----------
SCENES.push(()=>{const w=900,h=1200,R=rng(3);let s=`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93b6ff"/><stop offset=".4" stop-color="#cbbcff"/><stop offset=".75" stop-color="#ffc6e0"/><stop offset="1" stop-color="#ffe6d2"/></linearGradient><radialGradient id="bal" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#ff9cbd"/><stop offset=".5" stop-color="#ee4f86"/><stop offset="1" stop-color="#a81b58"/></radialGradient><clipPath id="hc"><path d="${HP}" transform="translate(450 430) scale(24) translate(-12 -12.2)"/></clipPath></defs>`;
 s+=`<rect width="${w}" height="${h}" fill="url(#sk)"/>`;
 s+=bokeh(R,10,w,h,{y0:0,y1:.7,r0:30,r1:90,cols:['W','P','L'],op:.35});
 [[140,300,1.1,.6],[780,200,.9,.55],[700,560,1.3,.7],[120,760,1.5,.8]].forEach(([x,y,k,o])=>{s+=cloud(x,y,k,'#fff',o).replace('<g ','<g filter="url(#b2)" ')});
 // far small balloons
 [[130,200,34],[780,330,28],[690,140,22]].forEach(([x,y,r])=>{s+=heart(x,y,r,'fill="#ff9cbd" opacity=".55" filter="url(#b2)"')});
 // balloon
 s+=`<g><path d="${HP}" transform="translate(450 430) scale(24) translate(-12 -12.2)" fill="#a81b58" opacity=".35" filter="url(#b16)" /><g clip-path="url(#hc)"><rect x="150" y="150" width="600" height="560" fill="url(#bal)"/>`;
 for(let k=-3;k<=3;k++){s+=`<path d="M450 668C${450+k*55} 580 ${450+k*110} 440 ${450+k*74} 230" fill="none" stroke="#fff" stroke-opacity="${k%2?.22:.1}" stroke-width="${k%2?26:14}"/>`}
 s+=`<ellipse cx="350" cy="330" rx="90" ry="46" fill="#fff" opacity=".28" transform="rotate(-38 350 330)" filter="url(#b8)"/></g>`;
 s+=`<path d="${HP}" transform="translate(450 430) scale(24) translate(-12 -12.2)" fill="none" stroke="#ffd0e0" stroke-opacity=".7" stroke-width=".12"/>`;
 [[418,640,428,792],[486,640,474,792],[446,660,440,792],[460,660,462,792]].forEach(([a,b,c,d])=>{s+=`<path d="M${a} ${b}L${c} ${d}" stroke="#7a4a2a" stroke-width="2.4" opacity=".85"/>`});
 s+=`<path d="M404 792h92l-12 66a10 10 0 0 1-10 8h-48a10 10 0 0 1-10-8z" fill="#c68a52"/><path d="M404 792h92" stroke="#8a5a30" stroke-width="6"/>`;
 for(let i=1;i<4;i++)s+=`<path d="M${406+i*3} ${800+i*14}h${88-i*6}" stroke="#8a5a30" stroke-width="2" opacity=".6"/>`;
 s+=`<ellipse cx="450" cy="770" rx="22" ry="38" fill="#ffd27a" opacity=".55" filter="url(#b8)"/></g>`;
 // little hearts + sparkles
 for(let i=0;i<16;i++){const t=R(),x=300+R()*330-t*80,y=880-t*820;if(Math.hypot(x-450,y-430)<200)continue;s+=heart(x,y,10+R()*28,`fill="${R()<.5?'#fff':'#ff8fb5'}" opacity="${f(.45+R()*.4)}"`)}
 for(let i=0;i<14;i++)s+=spark(R()*w,R()*h*.8,5+R()*11,'fill="#fff" opacity=".85"');
 // cloud bank at the bottom
 [[60,1090,1.9,.95],[300,1150,2.3,1],[560,1110,2.1,.95],[820,1160,2.4,1],[1010,1100,1.8,.9],[430,1210,2.6,1],[700,1230,2.4,1]].forEach(([x,y,k,o])=>{s+=cloud(x,y,k,'#fff',o).replace('<g ','<g filter="url(#b4)" ')});
 s+=`<rect x="0" y="1000" width="${w}" height="200" fill="#ffd9ea" opacity=".35" filter="url(#b32)"/>`;
 return {w,h,svg:wrap(w,h,s,.45)}});
// ---------- 4  heart constellation night (landscape) ----------
SCENES.push(()=>{const w=1200,h=900,R=rng(4);let s=`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0a2c"/><stop offset=".5" stop-color="#2b1a60"/><stop offset=".85" stop-color="#8a3d8c"/><stop offset="1" stop-color="#ee7f9c"/></linearGradient><radialGradient id="mg"><stop offset="0" stop-color="#fff1d6" stop-opacity=".5"/><stop offset="1" stop-color="#fff1d6" stop-opacity="0"/></radialGradient><linearGradient id="ss" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="mn"><rect width="1200" height="900" fill="#fff"/><circle cx="1068" cy="144" r="58" fill="#000"/></mask></defs>`;
 s+=`<rect width="${w}" height="${h}" fill="url(#sk)"/>`;
 s+=`<ellipse cx="560" cy="360" rx="720" ry="110" transform="rotate(-24 560 360)" fill="#ffd0f0" opacity=".16" filter="url(#b32)"/>`;
 s+=stars(R,260,w,h,.8);
 for(let i=0;i<26;i++)s+=spark(R()*w,R()*h*.7,3+R()*8,`fill="#fff" opacity="${f(.4+R()*.5)}"`);
 // heart constellation
 const pts=[];const NP=20;for(let i=0;i<NP;i++){const t=Math.PI+(i+.5)/NP*Math.PI*2,x=16*Math.pow(Math.sin(t),3),y=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));pts.push([600+x*17+(R()-.5)*6,300+y*17+(R()-.5)*6])}
 const poly=pts.map(p=>p.join(',')).join(' ');
 s+=`<polygon points="${poly}" fill="#ff9fd0" opacity=".1" filter="url(#b16)"/><polygon points="${poly}" fill="none" stroke="#ffd0ec" stroke-width="2" stroke-opacity=".75" stroke-linejoin="round"/>`;
 pts.forEach(([x,y],i)=>{s+=`<circle cx="${f(x)}" cy="${f(y)}" r="22" fill="#ffc2e6" opacity=".45" filter="url(#b8)"/><circle cx="${f(x)}" cy="${f(y)}" r="${i%3?5:7.5}" fill="#fff"/>`});
 // moon + shooting star
 s+=`<circle cx="1038" cy="160" r="170" fill="url(#mg)"/><circle cx="1038" cy="160" r="62" fill="#fff1d6" mask="url(#mn)"/>`;
 s+=`<path d="M170 120L420 230" stroke="url(#ss)" stroke-width="3.2" stroke-linecap="round" opacity=".9"/><circle cx="421" cy="231" r="5" fill="#fff"/><circle cx="421" cy="231" r="16" fill="#fff" opacity=".4" filter="url(#b4)"/>`;
 // hill + two figures sitting
 const hl=hillf(w,h,780,24,.007,.6);s+=`<path d="${hl.d}" fill="#150f30"/><path d="${hl.d}" fill="#e87f9c" opacity=".12"/>`;
 const sx=470,sy=hl.y(sx);
 s+=`<g fill="#0a0620"><path d="M${sx-28} ${sy+8}Q${sx-30} ${sy-40} ${sx-8} ${sy-52}Q${sx+8} ${sy-56} ${sx+16} ${sy-42}L${sx+24} ${sy+8}Z"/><circle cx="${sx-6}" cy="${sy-70}" r="12"/><path d="M${sx+14} ${sy+8}Q${sx+16} ${sy-34} ${sx+36} ${sy-44}Q${sx+54} ${sy-46} ${sx+60} ${sy-30}L${sx+64} ${sy+8}Z"/><circle cx="${sx+28}" cy="${sy-60}" r="11"/><path d="M${sx+17} ${sy-62}C${sx+10} ${sy-54} ${sx+12} ${sy-40} ${sx+16} ${sy-34}L${sx+26} ${sy-40}Z"/></g>`;
 s+=heart(sx+20,sy-120,26,'fill="#ffd0ec" opacity=".9"')+heart(sx+20,sy-120,56,'fill="#ff9fd0" opacity=".3" filter="url(#b8)"');
 // fireflies
 for(let i=0;i<18;i++){const x=R()*w,y=700+R()*170;s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(2+R()*2.5)}" fill="#ffe9a8"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(9+R()*8)}" fill="#ffe9a8" opacity=".35" filter="url(#b4)"/>`}
 return {w,h,svg:wrap(w,h,s,.5)}});

// roses (shared by 5, 7, 9): layered petal ellipses + spiral core, gradients pt0..pt3 must be in the scene defs
const ROSEP=[['#ffc2d4','#f2557f','#b01450','#7a0f3a'],['#ffdbe6','#ff8fb5','#d63b73','#8f1d4c'],['#ffe5d6','#ffab91','#e4584a','#9d2f2a'],['#fff0f4','#ffb3c8','#ee6a95','#a3265a']];
const ROSE_DEFS=ROSEP.map((p,i)=>`<linearGradient id="pt${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset=".55" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient>`).join('')+`<linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#86d6a2"/><stop offset="1" stop-color="#2f8a63"/></linearGradient>`;
const rose=(R,cx,cy,r,pi)=>{const p=ROSEP[pi];let g=`<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(R()*360)})"><circle r="${f(r*1.04)}" fill="${p[3]}"/>`;
 for(let k=0;k<6;k++)g+=`<ellipse cx="0" cy="${f(-r*.46)}" rx="${f(r*.5)}" ry="${f(r*.6)}" transform="rotate(${f(k*60+R()*8)})" fill="url(#pt${pi})" stroke="${p[3]}" stroke-opacity=".4" stroke-width="2"/>`;
 for(let k=0;k<5;k++)g+=`<ellipse cx="0" cy="${f(-r*.3)}" rx="${f(r*.38)}" ry="${f(r*.44)}" transform="rotate(${f(k*72+30+R()*8)})" fill="url(#pt${pi})" stroke="${p[3]}" stroke-opacity=".45" stroke-width="1.8"/>`;
 for(let k=0;k<4;k++)g+=`<ellipse cx="0" cy="${f(-r*.16)}" rx="${f(r*.24)}" ry="${f(r*.28)}" transform="rotate(${k*90+12})" fill="${p[2]}" stroke="${p[3]}" stroke-opacity=".5" stroke-width="1.5"/>`;
 return g+`<circle r="${f(r*.14)}" fill="${p[3]}"/><path d="M${f(-r*.2)} ${f(-r*.04)}A${f(r*.2)} ${f(r*.2)} 0 1 1 ${f(r*.18)} ${f(r*.1)}" fill="none" stroke="${p[0]}" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/></g>`};
const leaf=(x,y,l,rot)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><path d="M0 0C${f(l*.3)} ${f(-l*.28)} ${f(l*.8)} ${f(-l*.22)} ${l} 0C${f(l*.8)} ${f(l*.22)} ${f(l*.3)} ${f(l*.28)} 0 0Z" fill="url(#lf)"/><path d="M0 0L${f(l*.92)} 0" stroke="#2f8a63" stroke-width="2" opacity=".6"/></g>`;
// ---------- 5  rose bouquet (portrait) ----------
SCENES.push(()=>{const w=900,h=1200,R=rng(5);let s=`<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffeaf0"/><stop offset=".55" stop-color="#ffd2de"/><stop offset="1" stop-color="#f4b9cd"/></linearGradient><linearGradient id="pap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3d2b8"/><stop offset=".5" stop-color="#fff2e6"/><stop offset="1" stop-color="#ecbfa3"/></linearGradient><linearGradient id="rb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7aa8"/><stop offset="1" stop-color="#c2185b"/></linearGradient>${ROSE_DEFS}</defs>`;
 s+=`<rect width="${w}" height="${h}" fill="url(#bg)"/>`+bokeh(R,16,w,h,{r0:30,r1:100,cols:['W','P','G'],op:.5})+`<polygon points="-50,-50 520,-50 220,1250 -50,1250" fill="#fff" opacity=".14" filter="url(#b32)"/>`;
 // baby's breath + leaves behind
 for(let i=0;i<16;i++){const a=(-165+i*10.5+R()*6)*Math.PI/180,L=330+R()*90,ex=450+Math.cos(a)*L,ey=700+Math.sin(a)*L;s+=`<path d="M450 720Q${f(450+Math.cos(a)*L*.5)} ${f(700+Math.sin(a)*L*.4)} ${f(ex)} ${f(ey)}" fill="none" stroke="#8fcf9f" stroke-width="3" opacity=".7"/>`;for(let k=0;k<6;k++)s+=`<circle cx="${f(ex+(R()-.5)*60)}" cy="${f(ey+(R()-.5)*50)}" r="${f(5+R()*7)}" fill="#fff" opacity="${f(.75+R()*.25)}"/>`}
 for(let i=0;i<12;i++){const a=-170+i*13+R()*6;s+=leaf(450,700,250+R()*90,a)}
 // wrapping paper cone + ribbon bow
 s+=`<path d="M190 730Q450 690 710 730L470 1150Q450 1162 430 1150Z" fill="url(#pap)"/><path d="M190 730Q320 760 450 792L430 1150Z" fill="#d9a483" opacity=".45"/><path d="M710 730Q580 760 450 792L470 1150Z" fill="#fff" opacity=".4"/><path d="M450 792L450 1152" stroke="#c99478" stroke-width="3" opacity=".5"/><path d="M190 730Q450 690 710 730" fill="none" stroke="#e8c4a6" stroke-width="6"/>`;
 s+=`<path d="M287 892Q450 932 613 892L613 930Q450 970 287 930Z" fill="url(#rb)"/><path d="M450 925C388 872 296 884 322 944C342 990 416 962 450 925Z" fill="url(#rb)" stroke="#a8124c" stroke-width="2"/><path d="M450 925C512 872 604 884 578 944C558 990 484 962 450 925Z" fill="url(#rb)" stroke="#a8124c" stroke-width="2"/><path d="M438 940L392 1072L424 1058L440 1100L462 952Z" fill="#e0306f"/><path d="M462 940L508 1072L476 1058L460 1100L438 952Z" fill="#c2185b"/><ellipse cx="450" cy="925" rx="22" ry="27" fill="#ff5c93" stroke="#a8124c" stroke-width="2"/>`;
 [[450,500,112,0],[318,582,100,1],[584,586,102,2],[240,690,86,3],[660,692,84,1],[398,700,92,2],[506,702,94,3]].forEach(([x,y,r,p])=>{s+=rose(R,x,y,r,p)});
 for(let i=0;i<10;i++)s+=spark(100+R()*700,80+R()*700,5+R()*10,'fill="#fff" opacity=".9"');
 s+=`<ellipse cx="450" cy="1178" rx="150" ry="16" fill="#8a3050" opacity=".2" filter="url(#b8)"/>`;
 return {w,h,svg:wrap(w,h,s,.4)}});
// ---------- 6  floating lanterns on a lake (landscape) ----------
SCENES.push(()=>{const w=1200,h=900,R=rng(6),hz=560;let s=`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#150f40"/><stop offset=".45" stop-color="#4a2a7c"/><stop offset=".8" stop-color="#c8478a"/><stop offset="1" stop-color="#ffb28a"/></linearGradient><linearGradient id="wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e98a98"/><stop offset=".25" stop-color="#8a3f86"/><stop offset="1" stop-color="#1f1245"/></linearGradient><linearGradient id="lt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4c0"/><stop offset="1" stop-color="#ffa857"/></linearGradient><radialGradient id="mg"><stop offset="0" stop-color="#fff0d2" stop-opacity=".55"/><stop offset="1" stop-color="#fff0d2" stop-opacity="0"/></radialGradient></defs>`;
 const lant=(x,y,k,op)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})" opacity="${f(op)}"><circle r="48" fill="#ffb25e" opacity=".42" filter="url(#b8)"/><path d="M-13 -20L13 -20L16 16L-16 16Z" fill="url(#lt)"/><rect x="-14" y="-24" width="28" height="6" rx="3" fill="#d98a4a"/><rect x="-16" y="14" width="32" height="5" rx="2.5" fill="#d98a4a"/><path d="M-5 -18L-7 14M5 -18L7 14" stroke="#ffe2a8" stroke-width="1.2" opacity=".7"/></g>`;
 s+=`<rect width="${w}" height="${hz}" fill="url(#sk)"/><rect y="${hz}" width="${w}" height="${h-hz}" fill="url(#wt)"/>`+stars(R,110,w,hz*.7);
 s+=`<circle cx="880" cy="190" r="190" fill="url(#mg)"/><circle cx="880" cy="190" r="56" fill="#fff4dc"/><circle cx="866" cy="176" r="10" fill="#f3dfc0" opacity=".6"/><circle cx="894" cy="206" r="14" fill="#f3dfc0" opacity=".5"/>`;
 for(let i=0;i<22;i++){const wd=(40+R()*70)*(1+i*.03);s+=`<rect x="${f(880-wd/2+(R()-.5)*20)}" y="${hz+14+i*13}" width="${f(wd)}" height="3" rx="1.5" fill="#fff0d2" opacity="${f(Math.max(.05,.5-i*.02))}"/>`}
 let d=`M0 ${hz}`;for(let x=0;x<=w;x+=24)d+=`L${x} ${f(hz-12-Math.abs(Math.sin(x*.013))*20-R()*14)}`;s+=`<path d="${d}L${w} ${hz}Z" fill="#241447" opacity=".92"/>`;
 for(let i=0;i<26;i++){const x=R()*w;s+=`<circle cx="${f(x)}" cy="${f(hz-4+R()*6)}" r="${f(3+R()*4)}" fill="#ffd9a0" opacity="${f(.5+R()*.4)}"/><circle cx="${f(x)}" cy="${hz-4}" r="${f(10+R()*8)}" fill="#ffc98a" opacity=".3" filter="url(#b4)"/>`}
 for(let i=0;i<40;i++){const y=hz+16+Math.pow(R(),1.3)*(h-hz-30);s+=`<ellipse cx="${f(R()*w)}" cy="${f(y)}" rx="${f(40+R()*160*(y-hz)/340)}" ry="${f(1.5+R()*3)}" fill="none" stroke="#ffd0e6" stroke-opacity="${f(.08+R()*.14)}" stroke-width="2"/>`}
 const L=[];for(let i=0;i<30;i++){const y=60+Math.pow(R(),.8)*470;L.push([60+R()*1080,y,.55+(y/520)*1.35+R()*.2])}L.sort((a,b)=>a[2]-b[2]);
 L.forEach(([x,y,k])=>{s+=`<ellipse cx="${f(x)}" cy="${f(hz+(hz-y)*.5)}" rx="${f(10*k)}" ry="${f(28*k)}" fill="#ffb25e" opacity="${f(.18+k*.08)}" filter="url(#b4)"/>`});
 L.forEach(([x,y,k])=>{s+=lant(x,y,k,.55+k*.3)});
 // little boat with two people and a lantern
 const bx=560,by=700;s+=`<ellipse cx="${bx}" cy="${by+14}" rx="120" ry="9" fill="#000" opacity=".3" filter="url(#b4)"/><path d="M${bx-96} ${by-8}Q${bx} ${by+34} ${bx+96} ${by-8}L${bx+80} ${by-18}L${bx-80} ${by-18}Z" fill="#26143a"/><g fill="#26143a"><circle cx="${bx-26}" cy="${by-58}" r="10"/><path d="M${bx-44} ${by-18}Q${bx-46} ${by-50} ${bx-26} ${by-46}Q${bx-8} ${by-50} ${bx-6} ${by-18}Z"/><circle cx="${bx+8}" cy="${by-56}" r="9"/><path d="M${bx-8} ${by-18}Q${bx-8} ${by-46} ${bx+8} ${by-44}Q${bx+26} ${by-46} ${bx+30} ${by-18}Z"/></g>`+lant(bx+70,by-46,1.1,1);
 s+=heart(bx-8,by-100,22,'fill="#ffd0ec" opacity=".9"');
 s+=bokeh(R,10,w,h,{y0:.5,y1:1,r0:12,r1:40,cols:['G','P'],op:.4});
 return {w,h,svg:wrap(w,h,s,.5)}});
// ---------- 7  two latte hearts (square) ----------
SCENES.push(()=>{const w=1000,h=1000,R=rng(7);let s=`<defs><linearGradient id="tb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9e8dc"/><stop offset="1" stop-color="#ecc7b4"/></linearGradient><radialGradient id="cf" cx=".4" cy=".35" r=".9"><stop offset="0" stop-color="#9a6a48"/><stop offset=".6" stop-color="#6b3f27"/><stop offset="1" stop-color="#4a2716"/></radialGradient><radialGradient id="cu" cx=".35" cy=".3" r="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ecd9cc"/></radialGradient><radialGradient id="sa" cx=".4" cy=".35" r="1"><stop offset="0" stop-color="#fff"/><stop offset=".8" stop-color="#f3e3d8"/><stop offset="1" stop-color="#e3c9ba"/></radialGradient><linearGradient id="spn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f1ee"/><stop offset="1" stop-color="#b9b2ad"/></linearGradient><pattern id="lin" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="10" height="1.4" fill="#fff" opacity=".1"/></pattern>${ROSE_DEFS}</defs>`;
 s+=`<rect width="${w}" height="${h}" fill="url(#tb)"/><rect width="${w}" height="${h}" fill="url(#lin)"/><polygon points="-80,120 420,-80 1100,420 600,1100" fill="#fff" opacity=".16" filter="url(#b32)"/>`;
 // napkin
 s+=`<g transform="translate(720 330) rotate(18)"><rect x="-170" y="-130" width="340" height="260" rx="10" fill="#ffd9e6"/><rect x="-170" y="-130" width="340" height="260" rx="10" fill="none" stroke="#f6bcd2" stroke-width="3"/><path d="M-170 0H170M0 -130V130" stroke="#f3b3cb" stroke-width="2" opacity=".7"/></g>`;
 const art=r=>{const a=r*1.2;return heart(0,r*.02,a,'fill="#fff2e4"')+heart(0,r*.04,a*.78,'fill="#c99a6e"')+heart(0,r*.06,a*.6,'fill="#fff2e4"')+heart(0,r*.08,a*.38,'fill="#c99a6e"')+heart(0,r*.1,a*.2,'fill="#fff2e4"')};
 const cup=(cx,cy,r,rot)=>`<g transform="translate(${cx} ${cy})"><ellipse cx="${f(r*.2)}" cy="${f(r*.26)}" rx="${f(r*1.3)}" ry="${f(r*1.22)}" fill="#6a2f22" opacity=".28" filter="url(#b16)"/><circle r="${f(r*1.32)}" fill="url(#sa)" stroke="#e6cdbf" stroke-width="2"/><circle r="${f(r*1.1)}" fill="none" stroke="#ead6ca" stroke-width="2.5"/><g transform="rotate(${rot})"><path d="M${f(r*.92)} ${f(-r*.2)}C${f(r*1.7)} ${f(-r*.34)} ${f(r*1.7)} ${f(r*.34)} ${f(r*.92)} ${f(r*.2)}" fill="none" stroke="#e0c6b8" stroke-width="${f(r*.2)}" stroke-linecap="round"/><path d="M${f(r*.92)} ${f(-r*.2)}C${f(r*1.7)} ${f(-r*.34)} ${f(r*1.7)} ${f(r*.34)} ${f(r*.92)} ${f(r*.2)}" fill="none" stroke="#fff" stroke-width="${f(r*.13)}" stroke-linecap="round"/></g><circle r="${r}" fill="url(#cu)" stroke="#e6cdbf" stroke-width="2"/><circle r="${f(r*.88)}" fill="#d9c0b0"/><circle r="${f(r*.84)}" fill="url(#cf)"/>${art(r)}<path d="M${f(-r*.7)} ${f(-r*.5)}A${f(r*.86)} ${f(r*.86)} 0 0 1 ${f(r*.2)} ${f(-r*.84)}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="5" stroke-linecap="round"/></g>`;
 s+=cup(330,430,150,205)+cup(660,500,142,-25);
 // plate with two heart cookies
 s+=`<ellipse cx="392" cy="838" rx="200" ry="186" fill="#6a2f22" opacity=".2" filter="url(#b16)"/><circle cx="380" cy="820" r="188" fill="url(#sa)" stroke="#e6cdbf" stroke-width="2"/><circle cx="380" cy="820" r="150" fill="none" stroke="#ead6ca" stroke-width="2.5"/>`;
 [[330,808,140,-12],[438,842,120,14]].forEach(([x,y,wd,r])=>{s+=`<g transform="rotate(${r} ${x} ${y})">${heart(x+4,y+6,wd,'fill="#8a5a38" opacity=".35"')}${heart(x,y,wd,'fill="#e0a96d"')}${heart(x-3,y-4,wd*.78,'fill="#efc48f"')}${[0,1,2,3,4,5,6].map(()=>`<rect x="${f(x-wd*.3+R()*wd*.6)}" y="${f(y-wd*.3+R()*wd*.5)}" width="9" height="3.2" rx="1.5" fill="${['#ff7aa8','#fff','#c084fc','#ffd36e'][R()*4|0]}" transform="rotate(${f(R()*180)} ${x} ${y})"/>`).join('')}</g>`});
 // spoon, rose, petals
 s+=`<g transform="translate(560 700) rotate(-35)"><ellipse cx="0" cy="0" rx="34" ry="22" fill="url(#spn)"/><rect x="26" y="-5" width="160" height="10" rx="5" fill="url(#spn)"/></g>`;
 s+=leaf(770,830,110,-60)+leaf(770,830,100,-20)+leaf(770,830,96,-110)+rose(R,770,820,70,1);
 for(let i=0;i<14;i++)s+=petal(560+R()*400,560+R()*430,34+R()*22,R()*360,['#ff9ec2','#ffb3c8','#ee6a95'][i%3],.85);
 s+=bokeh(R,8,w,h,{y0:0,y1:.5,r0:30,r1:80,cols:['W','G'],op:.35});
 return {w,h,svg:wrap(w,h,s,.45)}});
// ---------- 8  paper boat with a heart sail (landscape) ----------
SCENES.push(()=>{const w=1200,h=900,R=rng(8),hz=520;let s=`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc9e0"/><stop offset=".6" stop-color="#ffe3d3"/><stop offset="1" stop-color="#fff1d6"/></linearGradient><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9bcd3"/><stop offset=".4" stop-color="#c590d9"/><stop offset="1" stop-color="#6a58c0"/></linearGradient><radialGradient id="sn"><stop offset="0" stop-color="#fffbe8"/><stop offset="1" stop-color="#ffd0a2"/></radialGradient><radialGradient id="gl"><stop offset="0" stop-color="#fff1c8" stop-opacity=".9"/><stop offset="1" stop-color="#ffd0a2" stop-opacity="0"/></radialGradient><linearGradient id="sl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="#f1e3d6"/></linearGradient><linearGradient id="sd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eed9ca"/><stop offset="1" stop-color="#d3b9a8"/></linearGradient></defs>`;
 s+=`<rect width="${w}" height="${hz}" fill="url(#sk)"/><rect y="${hz}" width="${w}" height="${h-hz}" fill="url(#sea)"/>`;
 s+=`<circle cx="600" cy="${hz-10}" r="400" fill="url(#gl)"/><circle cx="600" cy="${hz-6}" r="96" fill="url(#sn)"/>`;
 [[220,170,1.3,.55],[980,230,1.1,.5],[760,120,.9,.5],[120,330,.8,.45]].forEach(([x,y,k,o])=>{s+=cloud(x,y,k,'#fff',o).replace('<g ','<g filter="url(#b4)" ')});
 // sea: wave rows + glitter path
 for(let j=0;j<16;j++){const y=hz+8+Math.pow(j/16,1.35)*(h-hz-10),amp=3+j*1.5,len=60+j*14;let d=`M-40 ${f(y)}`;for(let x=-40;x<=w+80;x+=len)d+=`q${f(len/4)} ${f(-amp)} ${f(len/2)} 0t${f(len/2)} 0`;s+=`<path d="${d}" fill="none" stroke="${j%2?'#fff':'#5a3f9f'}" stroke-opacity="${f(.08+j*.012)}" stroke-width="${f(2+j*.35)}"/>`}
 for(let i=0;i<36;i++){const y=hz+10+i*10.5,wd=24+R()*(30+i*5);s+=`<rect x="${f(600-wd/2+(R()-.5)*30)}" y="${y}" width="${f(wd)}" height="${f(2+i*.08)}" rx="1.5" fill="#fff6d8" opacity="${f(Math.max(.1,.7-i*.017))}"/>`}
 // boat reflection + boat
 const bx=600,by=660;
 const boat=`<path d="M-160 0L160 0L116 54L-116 54Z" fill="url(#sl)"/><path d="M0 0L160 0L116 54L0 54Z" fill="url(#sd)" opacity=".7"/><path d="M-12 -6L-12 -210L132 -6Z" fill="url(#sl)"/><path d="M-12 -6L-12 -210L40 -6Z" fill="#eed9ca" opacity=".55"/><path d="M-26 -6L-26 -140L-140 -6Z" fill="url(#sd)"/><path d="M-26 -6L-26 -140L-84 -6Z" fill="#fff" opacity=".25"/><path d="M-160 0L160 0" stroke="#fff" stroke-width="3" opacity=".6"/>${heart(44,-74,64,'fill="#ff5c93"')}${heart(36,-84,26,'fill="#fff" opacity=".45"')}`;
 s+=`<g transform="translate(${bx} ${by+50}) scale(1 -.5)" opacity=".28" filter="url(#b4)">${boat}</g>`;
 s+=`<ellipse cx="${bx}" cy="${by+58}" rx="150" ry="8" fill="#3a2a80" opacity=".35" filter="url(#b4)"/><g transform="translate(${bx} ${by})">${boat}</g>`;
 // floating hearts / petals + gulls
 for(let i=0;i<10;i++){const y=hz+60+R()*300;s+=heart(R()*w,y,10+R()*20,`fill="${R()<.5?'#fff':'#ff8fb5'}" opacity="${f(.4+R()*.4)}"`)}
 [[300,200,1],[360,240,.7],[900,170,.9],[960,210,.65]].forEach(([x,y,k])=>{s+=`<path d="M${x-16*k} ${y}Q${x-8*k} ${y-10*k} ${x} ${y}Q${x+8*k} ${y-10*k} ${x+16*k} ${y}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>`});
 s+=spark(280,420,10,'fill="#fff"')+spark(930,380,8,'fill="#fff"')+bokeh(R,8,w,h,{y0:.1,y1:.55,r0:14,r1:40,cols:['W','G'],op:.35});
 return {w,h,svg:wrap(w,h,s,.4)}});
// ---------- 9  love letter flat-lay (portrait) ----------
SCENES.push(()=>{const w=900,h=1200,R=rng(9);let s=`<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eebccb"/><stop offset="1" stop-color="#d996ab"/></linearGradient><linearGradient id="env" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff8ee"/><stop offset="1" stop-color="#f3dcc7"/></linearGradient><linearGradient id="flp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3e4"/><stop offset="1" stop-color="#f0d6bf"/></linearGradient><radialGradient id="wx" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ff7a8c"/><stop offset=".55" stop-color="#d1223f"/><stop offset="1" stop-color="#8f0f2c"/></radialGradient><pattern id="lin" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="9" height="1.2" fill="#fff" opacity=".09"/></pattern>${ROSE_DEFS}</defs>`;
 s+=`<rect width="${w}" height="${h}" fill="url(#bg)"/><rect width="${w}" height="${h}" fill="url(#lin)"/><polygon points="-60,200 600,-100 1000,500 300,1300" fill="#fff" opacity=".12" filter="url(#b32)"/>`;
 // dried lavender + petals behind
 for(let i=0;i<5;i++){const x=110+i*16,y=980;s+=`<path d="M${x} ${y}Q${x+30+i*20} ${y-160} ${x+60+i*34} ${y-300}" fill="none" stroke="#7d9a6a" stroke-width="3"/>`;for(let k=0;k<12;k++){const t=k/12,px=x+(60+i*34)*t*1+(R()-.5)*10,py=y-300*t-(R()*10);s+=`<ellipse cx="${f(px)}" cy="${f(py)}" rx="6" ry="11" fill="#9b7bd6" transform="rotate(${f(20+R()*20)} ${f(px)} ${f(py)})" opacity=".95"/>`}}
 // envelope (front), rotated
 s+=`<g transform="translate(450 640) rotate(-7)"><rect x="-290" y="-185" width="580" height="400" rx="10" fill="#7a2a45" opacity=".25" filter="url(#b16)" transform="translate(10 16)"/><rect x="-290" y="-190" width="580" height="380" rx="10" fill="url(#env)"/><path d="M-290 -190L0 40L290 -190" fill="none" stroke="#e6cdb6" stroke-width="3"/><path d="M-290 190L-50 -20M290 190L50 -20" fill="none" stroke="#ecd5bf" stroke-width="3"/><path d="M-290 -190L0 40L290 -190Z" fill="url(#flp)" opacity=".85"/><path d="M-290 -190L0 40L290 -190" fill="none" stroke="#e3c8b0" stroke-width="2.5"/>`;
 // ribbon
 s+=`<rect x="-26" y="-190" width="52" height="380" fill="#ff7aa8" opacity=".92"/><rect x="-26" y="-190" width="14" height="380" fill="#fff" opacity=".22"/>`;
 // stamp + handwriting squiggles
 s+=`<g transform="translate(205 -140) rotate(5)"><rect x="-44" y="-52" width="88" height="104" fill="#fff"/><rect x="-36" y="-44" width="72" height="88" fill="#ffd3e2" stroke="#ff7aa8" stroke-width="2"/>${heart(0,-4,46,'fill="#ff5c93"')}</g>`;
 for(let i=0;i<3;i++){let d=`M${-250+i*14} ${96+i*28}`;for(let x=0;x<200+i*30;x+=18)d+=`q${f(4+R()*4)} ${f(-14-R()*6)} ${f(9)} 0t9 0`;s+=`<path d="${d}" fill="none" stroke="#6a4f9e" stroke-width="3.2" stroke-linecap="round" opacity=".7"/>`}
 // wax seal on the ribbon crossing
 s+=`<circle cx="0" cy="0" r="66" fill="#7a0f26" opacity=".35" filter="url(#b8)" transform="translate(6 10)"/><circle cx="0" cy="0" r="62" fill="url(#wx)"/><circle cx="0" cy="0" r="52" fill="none" stroke="#ff9aa8" stroke-opacity=".5" stroke-width="3" stroke-dasharray="3 5"/><circle cx="0" cy="0" r="42" fill="#b3142f" opacity=".7"/>${heart(1,3,46,'fill="#8a0f26"')}${heart(-1,0,46,'fill="#ff8fa0"')}${heart(0,1,40,'fill="#e2294a"')}<ellipse cx="-22" cy="-26" rx="16" ry="8" fill="#fff" opacity=".35" transform="rotate(-35 -22 -26)"/></g>`;
 // roses + petals + daisy
 s+=leaf(740,970,130,-150)+leaf(740,970,120,-100)+leaf(740,970,110,-60)+rose(R,740,950,84,0)+rose(R,640,1040,60,3);
 for(let i=0;i<16;i++)s+=petal(R()*w,820+R()*360,36+R()*26,R()*360,['#e2294a','#ff6a8a','#ffb3c8'][i%3],.9);
 for(let k=0;k<10;k++)s+=`<ellipse cx="0" cy="-26" rx="9" ry="24" fill="#fff" transform="translate(180 250) rotate(${k*36})"/>`;s+=`<circle cx="180" cy="250" r="15" fill="#ffc94a"/>`;
 s+=bokeh(R,8,w,h,{y0:0,y1:.4,r0:30,r1:70,cols:['W','P'],op:.3});
 return {w,h,svg:wrap(w,h,s,.45)}});
// ---------- 10  two swans making a heart (landscape) ----------
const bez=(a,b,c,d,t)=>{const u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]};
const tube=(P,w0,w1,n=40)=>{const Lp=[],Rp=[];for(let i=0;i<=n;i++){const t=i/n,c=bez(...P,t),nx=bez(...P,Math.min(1,t+.01)),pv=bez(...P,Math.max(0,t-.01));let dx=nx[0]-pv[0],dy=nx[1]-pv[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const hw=lerp(w0,w1,t)/2;Lp.push([c[0]-dy*hw,c[1]+dx*hw]);Rp.push([c[0]+dy*hw,c[1]-dx*hw])}return 'M'+Lp.map(p=>p.map(f).join(' ')).join('L')+'L'+Rp.reverse().map(p=>p.map(f).join(' ')).join('L')+'Z'};
SCENES.push(()=>{const w=1200,h=900,R=rng(10),wl=700;let s=`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d2a66"/><stop offset=".5" stop-color="#8d5aa8"/><stop offset="1" stop-color="#f6a9bb"/></linearGradient><linearGradient id="wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d98aa8"/><stop offset=".4" stop-color="#6e4c99"/><stop offset="1" stop-color="#2a2160"/></linearGradient><linearGradient id="sw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#efe9ff"/><stop offset="1" stop-color="#cfc3ea"/></linearGradient><radialGradient id="hg"><stop offset="0" stop-color="#ffb3d6" stop-opacity=".55"/><stop offset="1" stop-color="#ffb3d6" stop-opacity="0"/></radialGradient></defs>`;
 s+=`<rect width="${w}" height="${wl-90}" fill="url(#sk)"/><rect y="${wl-90}" width="${w}" height="${h-wl+90}" fill="url(#wt)"/>`+stars(R,60,w,380)+`<circle cx="600" cy="500" r="330" fill="url(#hg)"/>`;
 // far shore + lights
 let d=`M0 ${wl-90}`;for(let x=0;x<=w;x+=22)d+=`L${x} ${f(wl-100-Math.abs(Math.sin(x*.01))*34-R()*16)}`;s+=`<path d="${d}L${w} ${wl-90}Z" fill="#241a4c" opacity=".9"/>`;
 for(let i=0;i<22;i++){const x=R()*w,y=wl-92+R()*8;s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(3+R()*3)}" fill="#ffe0a8" opacity=".8"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(12+R()*8)}" fill="#ffc98a" opacity=".3" filter="url(#b4)"/>`}
 const swan=`<path d="M-190 6C-170 -52 -20 -80 92 -36C142 -14 120 42 20 64C-80 82 -180 52 -190 6Z" fill="url(#sw)"/><path d="M-150 2C-110 -34 -30 -46 30 -20M-128 24C-88 -8 -20 -22 44 0M-100 40C-60 18 -10 10 40 22" fill="none" stroke="#d6cdee" stroke-width="3.2" opacity=".8" stroke-linecap="round"/><path d="${tube([[86,-36],[-54,-84],[-96,-290],[112,-296]],46,20)}" fill="url(#sw)"/><path d="${tube([[96,-40],[-30,-86],[-70,-286],[104,-288]],14,6)}" fill="#e4dcf5" opacity=".55"/><ellipse cx="122" cy="-296" rx="25" ry="17" fill="url(#sw)" transform="rotate(18 122 -296)"/><path d="M140 -306L184 -292L142 -284Z" fill="#ffb25e"/><circle cx="142" cy="-298" r="4.5" fill="#2a1d3a"/><circle cx="128" cy="-303" r="3.2" fill="#2a1d3a"/>`;
 const both=`<g transform="translate(428 ${wl-36})">${swan}</g><g transform="translate(1200 0) scale(-1 1)"><g transform="translate(428 ${wl-36})">${swan}</g></g>`;
 s+=`<g transform="translate(0 ${2*wl-2*36+18}) scale(1 -1)" opacity=".25" filter="url(#b4)">${both}</g>`;
 for(let i=0;i<7;i++)s+=`<ellipse cx="600" cy="${wl+14+i*14}" rx="${f(250+i*60)}" ry="${f(6+i*3)}" fill="none" stroke="#ffd9ee" stroke-opacity="${f(.28-i*.03)}" stroke-width="2.2"/>`;
 s+=both;
 for(let i=0;i<20;i++)s+=petal(R()*w,wl+20+R()*160,18+R()*16,R()*360,['#ffb3d1','#fff','#ff8fb5'][i%3],.8);
 s+=heart(600,420,36,'fill="#fff" opacity=".9"')+spark(300,300,12,'fill="#fff"')+spark(900,330,10,'fill="#fff"')+spark(1020,520,8,'fill="#fff"')+bokeh(R,10,w,h,{y0:.45,y1:.9,r0:14,r1:46,cols:['G','P','W'],op:.4});
 // reeds in the corners
 for(let i=0;i<9;i++){const x=(i<5?10+i*26:1190-(i-5)*28),hh=160+R()*150;s+=`<path d="M${x} ${h}Q${x+(i<5?30:-30)+R()*24} ${h-hh*.6} ${x+(i<5?60:-60)} ${h-hh}" fill="none" stroke="#1d1448" stroke-width="5" stroke-linecap="round" opacity=".85"/>`}
 return {w,h,svg:wrap(w,h,s,.45)}});
// ---------- 11  sparkler heart (portrait) ----------
SCENES.push(()=>{const w=900,h=1200,R=rng(11);let s=`<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0618"/><stop offset=".6" stop-color="#241040"/><stop offset="1" stop-color="#4a1a58"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#bg)"/>`;
 s+=stars(R,150,w,h,.7)+bokeh(R,18,w,h,{y0:.55,y1:1,r0:24,r1:80,cols:['G','P','R'],op:.55});
 const hp=`<path d="${HP}" transform="translate(450 560) scale(30) translate(-12 -12.2)"`;
 const stroke=(wd,c,op,fl)=>`<g${fl?` filter="url(#${fl})"`:''}>${hp} fill="none" stroke="${c}" stroke-width="${f(wd/30)}" stroke-opacity="${op}" stroke-linejoin="round" stroke-linecap="round"/></g>`; // the blur sits on a parent group (a filter on the scaled path itself would blur in the 30x scaled space)
 s+=`<g>${stroke(46,'#ff7ac8',.28,'b32')}${stroke(30,'#ff9ad0',.4,'b16')}${stroke(14,'#ffd0ec',.65,'b8')}${stroke(6,'#fff6dc',1,'b2')}${stroke(3,'#ffffff',1)}</g>`;
 // sparkler burst at the bottom tip
 const tx=450,ty=560+9.15*30;s+=`<circle cx="${tx}" cy="${ty}" r="70" fill="#ffd36e" opacity=".5" filter="url(#b16)"/><circle cx="${tx}" cy="${ty}" r="16" fill="#fff"/>`;
 for(let i=0;i<46;i++){const a=R()*Math.PI*2,l=26+R()*90;s+=`<path d="M${tx} ${ty}L${f(tx+Math.cos(a)*l)} ${f(ty+Math.sin(a)*l)}" stroke="${R()<.5?'#ffe9a8':'#fff'}" stroke-width="${f(1+R()*2)}" stroke-linecap="round" opacity="${f(.5+R()*.5)}"/>`}
 // sparkles along the heart
 for(let i=0;i<34;i++){const t=R()*Math.PI*2,x=16*Math.pow(Math.sin(t),3),y=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));const px=450+x*18.75+(R()-.5)*34,py=559+(y-2.5)*18.75+(R()-.5)*34;s+=i%3?`<circle cx="${f(px)}" cy="${f(py)}" r="${f(1.5+R()*3)}" fill="#fff" opacity="${f(.5+R()*.5)}"/>`:spark(px,py,6+R()*14,'fill="#fff6dc" opacity=".95"')}
 // ground + couple
 s+=`<path d="M0 1200V1120Q300 1090 520 1115T900 1105V1200Z" fill="#12091f"/>`+couple(450,1128,170,'#0a0614');
 s+=heart(452,922,24,'fill="#ffd0ec" opacity=".95"')+heart(452,922,56,'fill="#ff9fd0" opacity=".3" filter="url(#b8)"');
 return {w,h,svg:wrap(w,h,s,.5)}});

// ---------- render ----------
// FINAL pictures = [scene number, crop [x,y,w,h] or null] -> 01.jpg ... NN.jpg. On purpose a MIX of every phone-photo shape so the album/wall designs can be judged:
//   land 4:3 (01,07) | tall 9:16 like a mirror selfie / story (02,06) | square (03,09) | portrait 3:4 like a selfie (04,08,11) | wide 16:9 (05,10)
const FINAL=[[1,null],[2,[112,0,675,1200]],[7,null],[5,null],[6,[0,112,1200,675]],[3,[112,0,675,1200]],[4,null],[9,null],[10,[150,0,900,900]],[8,[0,150,1200,675]],[11,null]];
(async()=>{fs.mkdirSync(OUT,{recursive:true});const br=await chromium.launch();const pg=await br.newPage({deviceScaleFactor:1});
 for(let i=0;i<FINAL.length;i++){if(ONLY.length&&!ONLY.includes(i+1))continue;const [sn,crop]=FINAL[i],{w,h,svg}=SCENES[sn-1]();await pg.setViewportSize({width:w,height:h});await pg.setContent(`<!doctype html><html><body style="margin:0;background:#000">${svg}</body></html>`);await pg.waitForTimeout(150);
  const file=path.join(OUT,String(i+1).padStart(2,'0')+'.jpg'),cw=crop?crop[2]:w,ch=crop?crop[3]:h;
  await pg.screenshot({path:file,type:'jpeg',quality:80,...(crop?{clip:{x:crop[0],y:crop[1],width:crop[2],height:crop[3]}}:{})});console.log(file,cw+'x'+ch,'('+(cw/ch).toFixed(2)+')',Math.round(fs.statSync(file).size/1024)+'KB')}
 await br.close()})();
