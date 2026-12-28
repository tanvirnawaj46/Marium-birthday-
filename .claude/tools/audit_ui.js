// UI audit: tap targets (>=44px), text contrast (WCAG AA), tiny text, off-screen / clipped text, per page of FLOW.
// usage: node .claude/tools/audit_ui.js [W H] [pages...]   (server on :8766; env URL, OUT for json)
// Contrast method: screenshot with all text made transparent -> sample the real background behind every text box -> WCAG ratio with the
// computed text colour (alpha + ancestor opacity applied). Gradient text (transparent fill) is skipped. Large text = >=24px or >=18.66px bold -> 3:1.
const {chromium}=require('playwright');const fs=require('fs');
const a=process.argv.slice(2);const W=+a[0]||393,H=+a[1]||852;let pages=a.slice(2).map(Number);
const URL=process.env.URL||'http://localhost:8766/index.html?noflow';
const WAIT={4:6000,5:2500,6:3500,7:3500,8:2500,10:9000,11:2500,12:7000,14:3500,2:4500,3:6500,13:3500,17:2500,21:5500,23:3500,24:11000};
const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const ratio=(c1,c2)=>{const l1=lum(c1),l2=lum(c2);return (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)};
(async()=>{
 const b=await chromium.launch();const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto(URL);await p.waitForTimeout(800);
 if(!pages.length)pages=await p.evaluate(()=>typeof FLOW!=='undefined'?FLOW:[0,1,3,2,4,5,6,7,14,8,10,11,12]);
 const rep={};
 for(const n of pages){
  await p.evaluate(n=>{started=true;go(n)},n);await p.waitForTimeout(WAIT[n]||3000);
  // 1) collect candidates (visible interactive elements + visible text leaves)
  const info=await p.evaluate(()=>{
   const vis=e=>{const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return null;let o=1;for(let x=e;x&&x!==document.documentElement;x=x.parentElement){const s=getComputedStyle(x);if(s.display==='none'||s.visibility==='hidden')return null;o*=+s.opacity}
    if(o<.15)return null;if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return null;return {r,o}};
   const page=document.querySelector('.pg.on,.pg.cur,.pg.show')||document.body;
   const sel='button,a[href],input,[role=button],.btn,.skip,.chit,.ev,.rh';
   const taps=[];document.querySelectorAll(sel).forEach(e=>{const v=vis(e);if(!v)return;const cs=getComputedStyle(e);if(cs.pointerEvents==='none')return;
     taps.push({id:e.id||'',cls:(e.className&&e.className.baseVal===undefined?e.className:'').toString().slice(0,30),txt:(e.textContent||'').trim().slice(0,22),w:Math.round(v.r.width),h:Math.round(v.r.height)})});
   const texts=[],grad=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;let k=0;
   while(t=w.nextNode()){const s=t.textContent.replace(/\s+/g,' ').trim();if(s.length<1)continue;if(/^[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200d\s♪♡♥✦✧★☆·•]+$/u.test(s))continue;const e=t.parentElement;if(!e||/SCRIPT|STYLE|NOSCRIPT/.test(e.tagName))continue;const v=vis(e);if(!v)continue;
     const cs=getComputedStyle(e);if(cs.webkitTextFillColor==='rgba(0, 0, 0, 0)'||cs.color==='rgba(0, 0, 0, 0)')continue;
     // gradient headings (background-clip:text on the element or a close ancestor) cannot be measured per letter -> counted, check by eye
     let gr=false;for(let x=e,i=0;x&&i<4;x=x.parentElement,i++){const c=getComputedStyle(x);if((c.webkitBackgroundClip||c.backgroundClip)==='text'){gr=true;break}}
     if(gr){grad.push(s.slice(0,22));continue}
     const rg=document.createRange();rg.selectNodeContents(t);const r=rg.getBoundingClientRect();if(r.width<2||r.height<2)continue;
     texts.push({k:k++,s:s.slice(0,28),x:r.left,y:r.top,w:r.width,h:r.height,col:cs.webkitTextFillColor&&cs.webkitTextFillColor!=='rgba(0, 0, 0, 0)'?cs.webkitTextFillColor:cs.color,o:v.o,fs:parseFloat(cs.fontSize),fw:+cs.fontWeight||400,cls:(e.className&&e.className.baseVal===undefined?e.className:'').toString().slice(0,24),id:e.id||''})}
   return {taps,texts,grad:grad.length?[...new Set(grad)].slice(0,4):[]}});
  // 2) screenshot with text hidden -> background samples
  await p.addStyleTag({content:'*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}',});
  await p.waitForTimeout(120);
  const buf=await p.screenshot();await p.evaluate(()=>{const s=[...document.querySelectorAll('style')].pop();s&&s.remove()});
  const png=await p.evaluate(async b64=>{const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);return {w:im.width,h:im.height,d:Array.from(x.getImageData(0,0,im.width,im.height).data)}},buf.toString('base64'));
  const px=(x,y)=>{x=Math.max(0,Math.min(png.w-1,Math.round(x)));y=Math.max(0,Math.min(png.h-1,Math.round(y)));const i=(y*png.w+x)*4;return [png.d[i],png.d[i+1],png.d[i+2]]};
  const fails=[];
  for(const t of info.texts){
   // median of 9 samples across the box
   const S=[];for(const fx of [.1,.5,.9])for(const fy of [.2,.5,.8])S.push(px(t.x+t.w*fx,t.y+t.h*fy));
   const bg=[0,1,2].map(i=>S.map(v=>v[i]).sort((x,y)=>x-y)[4]);
   const m=t.col.match(/[\d.]+/g).map(Number);const al=(m[3]===undefined?1:m[3])*t.o;
   const fg=[0,1,2].map(i=>Math.round(m[i]*al+bg[i]*(1-al)));
   const cr=ratio(fg,bg);const large=t.fs>=24||(t.fs>=18.66&&t.fw>=700);const need=large?3:4.5;
   if(cr<need)fails.push({s:t.s,cr:+cr.toFixed(2),need,fs:Math.round(t.fs),id:t.id,cls:t.cls});
  }
  const small=info.taps.filter(t=>t.w<44||t.h<44);
  const tiny=info.texts.filter(t=>t.fs<11).map(t=>({s:t.s,fs:t.fs}));
  rep[n]={texts:info.texts.length,taps:info.taps.length,smallTaps:small,contrastFails:fails,tinyText:tiny,gradientText:info.grad};
  console.log(`p${n}: texts ${info.texts.length}, contrast fails ${fails.length}, taps ${info.taps.length} (<44px: ${small.length}), tiny text ${tiny.length}`);
  fails.slice(0,6).forEach(f=>console.log('   contrast',f.cr,'<',f.need,JSON.stringify(f.s),f.id||f.cls,f.fs+'px'));
  small.slice(0,6).forEach(t=>console.log('   tap',t.w+'x'+t.h,t.id||t.cls,JSON.stringify(t.txt)));
  if(info.grad.length)console.log('   gradient text (not measured, check by eye):',info.grad.join(' | '));
 }
 const tot=(k)=>Object.values(rep).reduce((s,r)=>s+r[k].length,0);
 console.log(`TOTAL @${W}x${H}: contrast fails ${tot('contrastFails')}, small taps ${tot('smallTaps')}, tiny text ${tot('tinyText')}; errors`,er);
 if(process.env.OUT){fs.mkdirSync(process.env.OUT,{recursive:true});fs.writeFileSync(`${process.env.OUT}/audit_${W}.json`,JSON.stringify(rep,null,1))}
 await b.close();
})();
