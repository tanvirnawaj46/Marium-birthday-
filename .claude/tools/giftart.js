#!/usr/bin/env node
// Placeholder gift pictures (hand-drawn art, generated locally, no stock photos). The owner replaces each file with a real photo of the same name.
//   NODE_PATH=$(npm root -g) FONTS_DIR=<dir with node_modules/@fontsource> node .claude/tools/giftart.js [outdir] [only,ids]
//   -> assets/treasure/<id>.jpg
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const OUT=path.resolve(process.argv[2]||path.join(__dirname,'../../assets/treasure'));
const ONLY=(process.argv[3]||'').split(',').filter(Boolean);
const f=n=>Math.round(n*10)/10;
const font=(pkg,w)=>{const d=process.env.FONTS_DIR;if(!d)return '';const p=path.join(d,'node_modules/@fontsource',pkg,'files',`${pkg}-latin-${w}-normal.woff2`);return fs.existsSync(p)?fs.readFileSync(p).toString('base64'):''};
const sans=font('dm-sans',500),serif=font('cormorant-garamond',600);
const FACE=`<style>${sans?`@font-face{font-family:U;src:url(data:font/woff2;base64,${sans})}`:''}${serif?`@font-face{font-family:D;src:url(data:font/woff2;base64,${serif})}`:''}</style>`;
const grad=(id,x2,y2,stops)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!=null?` stop-opacity="${a}"`:''}/>`).join('')}</linearGradient>`;
const DEFS=`<defs>${FACE}
<linearGradient id="bg" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fdf9f5"/><stop offset=".6" stop-color="#f6ede5"/><stop offset="1" stop-color="#ecded2"/></linearGradient>
<radialGradient id="sun" cx=".18" cy=".08" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<pattern id="linen" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 1.5H7M0 5H7" stroke="#a8826e" stroke-opacity=".07"/><path d="M2 0V7M5.5 0V7" stroke="#fff" stroke-opacity=".34"/></pattern>
<filter id="drop" x="-30%" y="-30%" width="170%" height="180%"><feDropShadow dx="16" dy="24" stdDeviation="18" flood-color="#6b3f36" flood-opacity=".22"/></filter>
<filter id="drops" x="-30%" y="-30%" width="170%" height="180%"><feDropShadow dx="6" dy="9" stdDeviation="7" flood-color="#6b3f36" flood-opacity=".2"/></filter>
<filter id="blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="22"/></filter>
${grad('silver','1','0',[[0,'#8f8b88'],[.28,'#f4f2f0'],[.5,'#c9c5c2'],[.72,'#eeebe9'],[1,'#8a8582']])}
${grad('gold','1','0',[[0,'#8d6a2c'],[.3,'#f6e2a8'],[.55,'#c6a26b'],[.8,'#efd9a0'],[1,'#84611f']])}
${grad('wood','1','0',[[0,'#8a4d3a'],[.35,'#d79a76'],[.65,'#b9745a'],[1,'#6f3a2c']])}
${grad('rosewood','1','0',[[0,'#5a2c3a'],[.35,'#a86879'],[.6,'#86485a'],[1,'#4a2230']])}
${grad('gloss','1','0',[[0,'#fff',0],[.18,'#fff',.75],[.3,'#fff',0],[1,'#fff',0]])}
</defs>`;
const label=(w,h,id)=>{const u=Math.min(w,h)/900,pw=420*u,ph=96*u,x=(w-pw)/2,y=h-ph-34*u;
 return `<g filter="url(#drops)"><rect x="${f(x)}" y="${f(y)}" width="${f(pw)}" height="${f(ph)}" rx="${f(ph/2)}" fill="#fffaf7" stroke="#c6a26b" stroke-width="${f(2*u)}"/></g>
<text x="${f(w/2)}" y="${f(y+44*u)}" text-anchor="middle" font-family="D,Georgia,serif" font-size="${f(38*u)}" fill="#713b4a">Add your photo</text>
<text x="${f(w/2)}" y="${f(y+74*u)}" text-anchor="middle" font-family="U,sans-serif" font-size="${f(19*u)}" fill="#7d655b">${id}.jpg</text>`};
const scene=(w,h,id,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${DEFS}<rect width="${w}" height="${h}" fill="url(#bg)"/><rect width="${w}" height="${h}" fill="url(#linen)"/><rect width="${w}" height="${h}" fill="url(#sun)"/>${body}${label(w,h,id)}</svg>`;
// a soft paint smear with ridges (impasto), centred at (x,y)
const smear=(x,y,len,th,rot,col,lite)=>{let s=`<g transform="translate(${x} ${y}) rotate(${rot})">`;
 s+=`<path d="M${-len/2} 0C${-len*.44} ${-th*.62} ${-len*.1} ${-th*.5} ${len*.16} ${-th*.46}S${len*.46} ${-th*.2} ${len/2} ${-th*.04}C${len*.44} ${th*.32} ${len*.18} ${th*.5} ${-len*.08} ${th*.48}S${-len*.46} ${th*.42} ${-len/2} 0Z" fill="${col}"/>`;
 for(let i=0;i<7;i++){const yy=-th*.32+i*th*.11,x0=-len*.42+(i%3)*len*.05,x1=len*.34-(i%2)*len*.12;s+=`<path d="M${f(x0)} ${f(yy)}Q${f((x0+x1)/2)} ${f(yy-th*.07)} ${f(x1)} ${f(yy+th*.02)}" fill="none" stroke="${i%2?lite:'#000'}" stroke-opacity="${i%2?.7:.08}" stroke-width="${f(th*(i%2?.035:.05))}" stroke-linecap="round"/>`}
 return s+'</g>'};
// an aluminium paint tube standing up: (x,y)=bottom centre, L long, w wide
const tube=(x,y,L,w,rot,col)=>{const h=w/2,top=-L;let s=`<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#drop)">`;
 s+=`<path d="M${-h} -30L${-h*.86} ${top+90}Q${-h*.72} ${top+58} ${-h*.3} ${top+54}H${h*.3}Q${h*.72} ${top+58} ${h*.86} ${top+90}L${h} -30Z" fill="url(#silver)"/>`;
 s+=`<rect x="${-h-3}" y="-34" width="${w+6}" height="34" rx="3" fill="url(#silver)"/>`;
 for(let k=-h+6;k<h;k+=10)s+=`<path d="M${f(k)} -30V-4" stroke="#6d6864" stroke-opacity=".35" stroke-width="2"/>`;
 s+=`<path d="M${-h*.94} ${top+150}H${h*.94}L${h*.98} -78H${-h*.98}Z" fill="${col}"/><path d="M${-h*.94} ${top+150}H${h*.94}L${h*.98} -78H${-h*.98}Z" fill="url(#gloss)"/>`;
 s+=`<rect x="${-h*.95}" y="${top+185}" width="${w*.95}" height="${L*.2}" fill="#fffaf6"/><circle cx="0" cy="${top+185+L*.1}" r="${w*.16}" fill="${col}"/><path d="M${-h*.6} ${top+196}h${h*1.2}M${-h*.45} ${top+170+L*.2}h${h*.9}" stroke="#7d655b" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>`;
 s+=`<rect x="${-h*.3}" y="${top+34}" width="${h*.6}" height="24" fill="url(#silver)"/><rect x="${-h*.46}" y="${top-6}" width="${h*.92}" height="44" rx="8" fill="${col}"/><rect x="${-h*.46}" y="${top-6}" width="${h*.92}" height="44" rx="8" fill="url(#gloss)"/>`;
 for(let k=-h*.32;k<h*.4;k+=9)s+=`<path d="M${f(k)} ${top}V${top+30}" stroke="#000" stroke-opacity=".16" stroke-width="3"/>`;
 return s+'</g>'};
// a long artist brush lying along the x axis from x=0 (handle end) ; tip: 'round' | 'flat' | 'liner'
const brush=(x,y,rot,L,tip,paint,handle='url(#wood)')=>{const hl=L*.64,fl=L*.15,bl=L*.2;let s=`<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#drop)">`;
 const hg=handle==='url(#wood)'?'url(#wood2)':'url(#rose2)';
 s+=`<path d="M0 0C10 -11 ${hl*.35} -20 ${hl*.62} -19S${hl} -13 ${hl} -13V13C${hl} 13 ${hl*.9} 19 ${hl*.62} 19S10 11 0 0Z" fill="${hg}"/><path d="M14 -5C${hl*.3} -13 ${hl*.7} -13 ${hl-8} -9" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>`;
 s+=`<rect x="${hl}" y="-15" width="${fl}" height="30" rx="3" fill="url(#goldv)"/><path d="M${hl+fl*.3} -15V15M${hl+fl*.45} -15V15" stroke="#7a5a20" stroke-opacity=".45" stroke-width="3"/>`;
 const bx=hl+fl;
 if(tip==='flat')s+=`<path d="M${bx} -15L${bx+bl*.3} -22H${bx+bl*.86}Q${bx+bl} 0 ${bx+bl*.86} 22H${bx+bl*.3}L${bx} 15Z" fill="#6b4a3b"/><path d="M${bx+bl*.55} -22H${bx+bl*.86}Q${bx+bl} 0 ${bx+bl*.86} 22H${bx+bl*.55}Q${bx+bl*.66} 0 ${bx+bl*.55} -22Z" fill="${paint}"/>`;
 else if(tip==='liner')s+=`<path d="M${bx} -7C${bx+bl*.4} -6 ${bx+bl*.8} -3 ${bx+bl} 0C${bx+bl*.8} 3 ${bx+bl*.4} 6 ${bx} 7Z" fill="#5c3f33"/><path d="M${bx+bl*.6} -4C${bx+bl*.8} -3 ${bx+bl*.9} -2 ${bx+bl} 0C${bx+bl*.9} 2 ${bx+bl*.8} 3 ${bx+bl*.6} 4Z" fill="${paint}"/>`;
 else s+=`<path d="M${bx} -15C${bx+bl*.45} -28 ${bx+bl*.72} -12 ${bx+bl} 0C${bx+bl*.72} 12 ${bx+bl*.45} 28 ${bx} 15Z" fill="#6b4a3b"/><path d="M${bx+bl*.52} -17C${bx+bl*.7} -11 ${bx+bl*.86} -6 ${bx+bl} 0C${bx+bl*.86} 6 ${bx+bl*.7} 11 ${bx+bl*.52} 17Q${bx+bl*.62} 0 ${bx+bl*.52} -17Z" fill="${paint}"/>`;
 for(let k=-9;k<=9;k+=6)s+=`<path d="M${bx+4} ${k}Q${bx+bl*.4} ${k*1.3} ${bx+bl*.56} ${k*.7}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>`;
 return s+'</g>'};
const BRUSHDEFS=`<defs>${grad('wood2','0','1',[[0,'#c98a68'],[.35,'#e8b592'],[.7,'#a8664c'],[1,'#7a4534']])}${grad('rose2','0','1',[[0,'#a86576'],[.35,'#d9a3b0'],[.7,'#86485a'],[1,'#5a2c3a']])}${grad('goldv','0','1',[[0,'#9a7430'],[.3,'#fbe8b0'],[.62,'#c6a26b'],[1,'#7d5b1e']])}</defs>`;

const SCENES={
 acrylic:[1200,900,()=>{const cols=['#c0475a','#e07a4a','#e8b23c','#5f9a6a','#3f7fae','#6d5aa6','#b5688b','#f3eee8'];let s=smear(330,690,330,120,-7,'#c0475a','#ffd9df')+smear(760,702,300,105,5,'#3f7fae','#d8ecf7')+smear(560,720,220,86,-2,'#e8b23c','#fff0c4');
   cols.forEach((c,i)=>{s+=tube(208+i*112,628+Math.abs(i-3.5)*9,430-(i%2)*14,96,(i-3.5)*2.3,c)});return s}],
 brush:[900,1200,()=>BRUSHDEFS+smear(520,780,520,190,-36,'#d99aa9','#fff1f4')+brush(150,1010,-58,860,'round','#c0475a')+brush(285,1040,-62,800,'flat','#6d5aa6','url(#rosewood)')+brush(420,1056,-66,740,'liner','#3f7fae')],
 knife:[1000,1000,()=>{let s=smear(470,600,690,270,-24,'#cf8092','#ffe4ea')+smear(350,720,330,130,12,'#e8b23c','#fff3cf');
   s+=`<g transform="translate(520 480) rotate(-36)" filter="url(#drop)"><path d="M-330 -6C-270 -46 -40 -74 40 -52C80 -40 108 -16 128 -7V7C108 16 80 40 40 52C-40 74 -270 46 -330 6Q-344 0 -330 -6Z" fill="url(#silverv)"/><path d="M-290 -14C-200 -44 -60 -56 30 -36" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/><path d="M120 -8L188 -9L204 -24H232V24H204L188 9L120 8Z" fill="url(#silverv)"/><rect x="232" y="-30" width="44" height="60" rx="8" fill="url(#goldv)"/><path d="M276 -28C330 -40 430 -44 466 -26Q486 0 466 26C430 44 330 40 276 28Z" fill="url(#wood2)"/><path d="M290 -14C340 -24 410 -26 452 -14" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="7" stroke-linecap="round"/></g>`;
   return BRUSHDEFS+`<defs>${grad('silverv','0','1',[[0,'#8f8b88'],[.3,'#fbfaf9'],[.55,'#c4bfbb'],[.8,'#eae7e4'],[1,'#7f7a77']])}</defs>`+s}],
 gloss:[900,1125,()=>`<defs>${grad('gel','1','0',[[0,'#e9d6bd',.95],[.35,'#fbf3e4',.9],[.7,'#f0ddc2',.92],[1,'#cdb294',.98]])}</defs>`+smear(470,890,520,110,-3,'#f4e6d4','#fff')+
   `<g filter="url(#drop)"><path d="M352 250H548V300C548 326 620 338 632 390V820C632 858 606 878 566 878H334C294 878 268 858 268 820V390C280 338 352 326 352 300Z" fill="#fff" fill-opacity=".55" stroke="#d9c6b6" stroke-width="4"/><path d="M288 400H612V818C612 846 592 860 560 860H340C308 860 288 846 288 818Z" fill="url(#gel)"/><path d="M300 402Q450 424 600 402" fill="none" stroke="#fff" stroke-width="6" opacity=".9"/>
   <rect x="300" y="500" width="300" height="240" rx="14" fill="#fffaf6"/><rect x="316" y="516" width="268" height="208" rx="9" fill="none" stroke="#c6a26b" stroke-width="3"/><path d="M370 572H530M392 606H508" stroke="#713b4a" stroke-width="12" stroke-linecap="round"/><path d="M360 668H540M384 694H516" stroke="#7d655b" stroke-opacity=".55" stroke-width="7" stroke-linecap="round"/><circle cx="450" cy="638" r="11" fill="#c98291"/>
   <path d="M302 340C300 420 298 700 306 838" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" opacity=".85"/><path d="M606 420V820" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>
   <rect x="336" y="150" width="228" height="104" rx="16" fill="#fbf7f3" stroke="#d9c6b6" stroke-width="3"/>${[0,1,2,3,4,5,6,7,8,9,10].map(i=>`<path d="M${356+i*19} 164V240" stroke="#c9b4a4" stroke-width="6" stroke-linecap="round"/>`).join('')}</g>`],
 palette:[1200,900,()=>{const dabs=[[410,270,'#c0475a'],[560,225,'#e8b23c'],[715,235,'#5f9a6a'],[850,300,'#3f7fae'],[905,430,'#6d5aa6'],[330,370,'#f3eee8']];
   let s=`<defs>${grad('pw','1','1',[[0,'#e8bd93'],[.5,'#cf9a70'],[1,'#a8714d']])}</defs><g filter="url(#drop)"><path d="M620 130C330 120 150 270 180 450C208 636 420 752 660 724C792 708 802 636 742 596C688 558 706 494 822 500C970 508 1060 440 1046 332C1030 204 842 140 620 130Z" fill="url(#pw)"/></g>
   <path d="M620 156C356 148 196 284 206 448C232 612 424 722 652 696" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="10" stroke-linecap="round"/><ellipse cx="420" cy="560" rx="70" ry="56" fill="url(#bg)"/><ellipse cx="420" cy="560" rx="70" ry="56" fill="none" stroke="#8a5636" stroke-opacity=".55" stroke-width="7"/>`;
   dabs.forEach(([x,y,c],i)=>{s+=`<g filter="url(#drops)"><path d="M${x-52} ${y}C${x-54} ${y-44} ${x+14} ${y-56} ${x+42} ${y-30}S${x+56} ${y+34} ${x+12} ${y+40}S${x-50} ${y+38} ${x-52} ${y}Z" fill="${c}" transform="rotate(${i*37} ${x} ${y})"/></g><path d="M${x-26} ${y-18}Q${x-4} ${y-34} ${x+18} ${y-24}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="9" stroke-linecap="round"/>`});
   return BRUSHDEFS+s+smear(640,430,250,96,-14,'#d99aa9','#fff1f4')+brush(250,742,-19,860,'round','#c0475a')}],
 washer:[1000,1000,()=>`<defs>${grad('cer','1','0',[[0,'#d9b8b0'],[.3,'#fbece7'],[.65,'#f0d3cc'],[1,'#b98d86']])}${grad('wat','0','1',[[0,'#cfe4ee',.95],[1,'#8fb9cf',.95]])}</defs>`+BRUSHDEFS+
   brush(690,620,-118,520,'round','#6d5aa6','url(#rosewood)')+
   `<g filter="url(#drop)"><path d="M208 520C208 680 260 790 500 790S792 680 792 520Z" fill="url(#cer)"/><ellipse cx="500" cy="520" rx="292" ry="112" fill="url(#cer)"/></g><ellipse cx="500" cy="522" rx="262" ry="93" fill="url(#wat)"/>${[-4,-3,-2,-1,0,1,2,3,4].map(i=>`<path d="M${500+i*50} ${560-Math.abs(i)*3}q10 -26 22 0" fill="none" stroke="#6f9bb2" stroke-width="9" stroke-linecap="round" opacity=".55"/>`).join('')}<path d="M300 494Q380 462 460 490T640 486" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/><ellipse cx="500" cy="520" rx="292" ry="112" fill="none" stroke="#fff" stroke-width="9" opacity=".7"/><path d="M240 590C262 700 330 752 430 766" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" opacity=".55"/><path d="M262 656C400 704 600 704 738 656" fill="none" stroke="#c6a26b" stroke-width="8" opacity=".85"/>`+
   brush(300,545,-66,520,'flat','#c0475a')],
 varnish:[810,1440,()=>`<defs>${grad('liq','1','0',[[0,'#e6d2b4'],[.3,'#fdf6e8'],[.6,'#f3e2c6'],[1,'#c9ab86']])}</defs>`+smear(430,1150,420,100,-4,'#f2e2cd','#fff')+
   `<g filter="url(#drop)"><path d="M345 330H465V420C465 470 566 494 566 580V1080C566 1116 540 1136 500 1136H310C270 1136 244 1116 244 1080V580C244 494 345 470 345 420Z" fill="#fff" fill-opacity=".55" stroke="#d9c6b6" stroke-width="4"/><path d="M262 600H548V1076C548 1100 530 1118 496 1118H314C280 1118 262 1100 262 1076Z" fill="url(#liq)"/>
   <rect x="262" y="690" width="286" height="310" rx="12" fill="#713b4a"/><rect x="278" y="706" width="254" height="278" rx="8" fill="none" stroke="#c6a26b" stroke-width="3"/><path d="M322 778H488M346 816H464" stroke="#fff6ee" stroke-width="13" stroke-linecap="round"/><circle cx="405" cy="882" r="30" fill="none" stroke="#c6a26b" stroke-width="5"/><path d="M330 940H480" stroke="#f2d5dc" stroke-width="7" stroke-linecap="round" opacity=".8"/>
   <path d="M278 570C272 680 272 960 282 1094" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" opacity=".8"/><rect x="326" y="232" width="158" height="108" rx="12" fill="url(#gold)"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${342+i*18} 244V328" stroke="#8d6a2c" stroke-opacity=".45" stroke-width="5"/>`).join('')}<rect x="338" y="340" width="134" height="20" rx="6" fill="#f4ece4" stroke="#d9c6b6" stroke-width="2"/></g>`],
 canvas:[900,1200,()=>`<defs>${grad('leg','1','0',[[0,'#8d5a3f'],[.4,'#d2a07c'],[1,'#7a4a33']])}</defs><g filter="url(#drop)"><path d="M424 90H458L500 420H470Z" fill="url(#leg)"/><path d="M236 1040L372 170H412L280 1040Z" fill="url(#leg)"/><path d="M664 1040L528 170H488L620 1040Z" fill="url(#leg)"/><path d="M432 180H468L474 960H426Z" fill="url(#leg)"/></g>
   <g filter="url(#drop)"><rect x="190" y="220" width="520" height="640" rx="6" fill="#fffdf9"/></g><rect x="190" y="220" width="520" height="640" rx="6" fill="url(#linen)"/><rect x="200" y="230" width="500" height="620" fill="none" stroke="#e3d5c8" stroke-width="3"/>
   ${smear(372,690,230,74,-18,'#d99aa9','#fff1f4')}${smear(512,742,170,56,-12,'#c6a26b','#fff3cf')}<path d="M560 300c-24-34-74-16-70 24c3 34 46 52 70 74c24-22 67-40 70-74c4-40-46-58-70-24z" fill="none" stroke="#c98291" stroke-width="5" stroke-linecap="round" opacity=".75"/>
   <g filter="url(#drops)"><rect x="160" y="852" width="580" height="44" rx="8" fill="url(#wood)"/><rect x="380" y="180" width="140" height="34" rx="8" fill="url(#wood)"/></g>`],
 notebook:[900,1200,()=>`<defs>${grad('cov','1','1',[[0,'#c98a99'],[.55,'#a76274'],[1,'#83475a']])}</defs><g filter="url(#drop)"><rect x="182" y="148" width="492" height="840" rx="22" fill="#f7efe6"/><rect x="168" y="136" width="488" height="836" rx="22" fill="url(#cov)"/></g>
   <rect x="168" y="136" width="488" height="836" rx="22" fill="url(#linen)"/><path d="M214 140V968" stroke="#000" stroke-opacity=".16" stroke-width="5"/><path d="M222 140V968" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>
   <rect x="560" y="132" width="34" height="846" rx="6" fill="#5f2f3d"/><path d="M566 140V970" stroke="#fff" stroke-opacity=".18" stroke-width="4"/>
   <g filter="url(#drops)"><rect x="272" y="330" width="240" height="150" rx="10" fill="#fffaf6"/></g><rect x="284" y="342" width="216" height="126" rx="6" fill="none" stroke="#c6a26b" stroke-width="3"/><path d="M322 388H462M346 424H438" stroke="#713b4a" stroke-width="9" stroke-linecap="round" opacity=".8"/>
   <path d="M500 968L494 1062L510 1046L526 1064L522 968Z" fill="#c6a26b"/>
   <g transform="translate(736 1010) rotate(-86)" filter="url(#drops)"><rect x="0" y="-16" width="600" height="32" fill="#d8a85a"/><rect x="0" y="-16" width="600" height="10" fill="#fff" opacity=".25"/><rect x="0" y="6" width="600" height="10" fill="#000" opacity=".12"/><path d="M600 -16L668 0L600 16Z" fill="#e9c6a0"/><path d="M642 -6L668 0L642 6Z" fill="#4a3a36"/><rect x="-34" y="-16" width="34" height="32" rx="6" fill="#e59aa8"/><rect x="-6" y="-16" width="14" height="32" fill="url(#silver)"/></g>`],
};
(async()=>{
 fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch();
 for(const [id,[w,h,draw]] of Object.entries(SCENES)){if(ONLY.length&&!ONLY.includes(id))continue;
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
  await p.setContent(`<!doctype html><meta charset="utf-8"><body style="margin:0">${scene(w,h,id,draw())}</body>`);
  await p.evaluate(()=>document.fonts.ready);await new Promise(r=>setTimeout(r,120));
  const out=path.join(OUT,id+'.jpg');await p.screenshot({path:out,type:'jpeg',quality:84});console.log(out,w+'x'+h,Math.round(fs.statSync(out).size/1024)+' KB');await p.close()}
 await b.close()})();
