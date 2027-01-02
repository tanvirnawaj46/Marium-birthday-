// Job 22: the 8-photo Art Journal on p26 (composition, frames, whole photos, viewer with thumbnails).
// usage: node .claude/tools/journal.js [W H [outdir]]   (local server on :8766, NODE_PATH=$(npm root -g))
//   phone sizes (W<=760) check the tall one-page composition, bigger sizes the two-page spread with the spiral.
const {chromium}=require('playwright');const {execSync}=require('child_process');const fs=require('fs');const path=require('path');
const W=+process.argv[2]||393,H=+process.argv[3]||664,OUT=process.argv[4]||'/tmp/journal';fs.mkdirSync(OUT,{recursive:true});
const PHONE=W<=760,URL_=process.env.URL||'http://localhost:8766/index.html?noflow';
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// eight test photos of every shape (a number + a "face" near the top, so a bad crop would show)
const SHAPES=[[900,1200],[1200,900],[1000,1000],[900,1600],[1600,900],[960,1200],[1500,1000],[800,1200]];
const TDIR=path.join(OUT,'photos');fs.mkdirSync(TDIR,{recursive:true});
if(!fs.existsSync(path.join(TDIR,'08.jpg')))execSync(`python3 - <<'EOF'
from PIL import Image,ImageDraw,ImageFont
cols=[(199,130,145),(122,150,170),(160,170,120),(185,140,110),(140,120,170),(110,160,150),(190,160,100),(170,110,130)]
for i,(w,h) in enumerate(${JSON.stringify(SHAPES)}):
    im=Image.new('RGB',(w,h),cols[i]);d=ImageDraw.Draw(im)
    for y in range(h):
        d.line([(0,y),(w,y)],fill=tuple(int(c*(1.15-.45*y/h)) for c in cols[i]))
    r=min(w,h)//6;cx,cy=w//2,int(h*.3);d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(248,214,190));d.ellipse([cx-r//2,cy-r//4,cx-r//4,cy],fill=(60,40,40));d.ellipse([cx+r//4,cy-r//4,cx+r//2,cy],fill=(60,40,40))
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',min(w,h)//4);t=str(i+1);tw=d.textlength(t,font=f);d.text((w/2-tw/2,h*.55),t,font=f,fill=(255,255,255))
    d.rectangle([8,8,w-9,h-9],outline=(255,255,255),width=10)
    im.save('${TDIR}/%02d.jpg'%(i+1),quality=86)
EOF`);
const newPage=async(b,{withPhotos=true,vw=W,vh=H,touch=PHONE}={})=>{const c=await b.newContext({viewport:{width:vw,height:vh},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
 if(process.env.FONTS_DIR)await require('./fonts')(c,process.env.FONTS_DIR);
 await c.route('**/assets/journal/**',r=>{const m=/(\d\d)\.jpg$/.exec(new URL(r.request().url()).pathname);const f=m&&path.join(TDIR,m[1]+'.jpg');
  if(withPhotos&&f&&fs.existsSync(f))return r.fulfill({status:200,contentType:'image/jpeg',body:fs.readFileSync(f)});return r.fulfill({status:404,body:''})});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|403|404|Failed to load resource/.test(m.text()))er.push(m.text())});
 await p.goto(URL_);await sleep(900);return {c,p,er}};
const openJ=async p=>{await p.evaluate(()=>{started=true;go(26)});await sleep(3600)};
// rects of the journal parts
const layout=p=>p.evaluate(()=>{const R=e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}};
 const jp=[...document.querySelectorAll('#jr .jp')],txt=[...document.querySelectorAll('#jr .jb-note,#jr .jb-sticky,#jr .jb-label,#jr .jb-script,#jr .jb-quote')].filter(e=>getComputedStyle(e).display!=='none'&&e.textContent.trim());
 const sp=document.querySelector('#jr .jb-spiral'),board=document.querySelector('#jr .jb');
 return {n:jp.length,frames:jp.map(b=>(b.className.match(/jf\d/)||[''])[0]),jp:jp.map(R),ph:jp.map(b=>R(b.querySelector('.jph'))),txt:txt.map(e=>({c:e.className,...R(e)})),
  img:jp.map(b=>{const i=b.querySelector('.jph img');if(!i)return null;const r=i.getBoundingClientRect(),W=i.offsetWidth,H=i.offsetHeight;return {nw:i.naturalWidth,nh:i.naturalHeight,w:W,h:H,src:i.currentSrc||i.src}}),
  miss:jp.map(b=>{const m=b.querySelector('.jmiss');return m?m.textContent:null}),
  cap:jp.map(b=>b.getAttribute('aria-label')),
  spiral:sp&&getComputedStyle(sp).display!=='none'?R(sp):null,board:board&&R(board),
  head:R(document.querySelector('#s26')),btn:R(document.querySelector('#g26')),vw:innerWidth,vh:innerHeight,sw:document.documentElement.scrollWidth,y:scrollY}});
const hit=(a,b,tol=6)=>Math.min(a.r,b.r)-Math.max(a.l,b.l)>tol&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>tol;
(async()=>{
const b=await chromium.launch();
// ---------- 1. config: exactly 8 manual photos ----------
{const {c,p,er}=await newPage(b);
 const j=await p.evaluate(()=>({ph:CONFIG.journal&&CONFIG.journal.photos}));
 ok(Array.isArray(j.ph)&&j.ph.length===8,'config journal.photos has exactly 8 ('+(j.ph&&j.ph.length)+')');
 ok(!!j.ph&&j.ph.every((x,i)=>x.src===`assets/journal/0${i+1}.jpg`),'default paths are assets/journal/01.jpg..08.jpg');
 ok(!!j.ph&&j.ph.every(x=>x.caption&&x.alt!==undefined),'every photo has caption + alt');
 ok(er.length===0,'no console errors '+er.join('|'));await c.close()}
// ---------- 2. composition with real-shaped photos ----------
{const {c,p,er}=await newPage(b);await openJ(p);const L=await layout(p);
 ok(L.n===8,'8 photos on the journal ('+L.n+')');
 ok(new Set(L.frames).size===8&&!L.frames.includes(''),'8 different frame styles '+L.frames.join(' '));
 ok(L.n===8&&L.img.every(i=>i&&i.nw>0),'all 8 photos loaded');
 ok(L.n===8&&L.img.every(i=>i&&Math.abs((i.w/i.h)/(i.nw/i.nh)-1)<.04),'every photo shown whole, frame takes its shape '+JSON.stringify(L.img.map(i=>i&&+((i.w/i.h)/(i.nw/i.nh)).toFixed(2))));
 ok(L.n===8&&L.img.every((i,k)=>i&&i.src.endsWith(`/assets/journal/0${k+1}.jpg`)),'photos come only from config.journal (no gift photos)');
 const out=L.jp.map((r,k)=>(r.l<-1||r.r>L.vw+1||r.t<L.head.b-4||(PHONE&&H>=640&&r.b>L.vh+2))?k+1:0).filter(Boolean);
 ok(L.n===8&&!out.length,'all 8 visible together when it opens (off-screen: '+out.join(',')+') board '+JSON.stringify(L.board));
 const ov=[];for(let i=0;i<L.n;i++)for(let k=i+1;k<L.n;k++)if(hit(L.ph[i],L.ph[k]))ov.push(`${i+1}x${k+1}`);
 ok(L.n===8&&!ov.length,'no photo covers another photo '+ov.join(' '));
 const tv=[];L.txt.forEach(t=>L.ph.forEach((r,k)=>{if(hit(t,r))tv.push(t.c.split(' ')[0]+'/'+(k+1))}));
 ok(L.n===8&&!tv.length,'no journal text on top of a photo '+tv.join(' '));
 ok(L.n===8&&L.ph.every(r=>r.w>=(PHONE?70:90)&&r.h>=(PHONE?60:80)),'no tiny photos (min '+Math.round(Math.min(...L.ph.map(r=>r.w)))+'x'+Math.round(Math.min(...L.ph.map(r=>r.h)))+')');
 ok(L.sw<=L.vw+1,'no sideways overflow ('+L.sw+' <= '+L.vw+')');
 if(!PHONE){ok(!!L.spiral,'desktop: spiral binding visible');ok(!!L.spiral&&L.ph.every(r=>!hit(r,L.spiral,2)),'spiral covers no photo');ok(!!L.board&&Math.abs(L.board.w/L.board.h-1)<.08,'desktop: square two-page board')}
 await p.screenshot({path:`${OUT}/journal_${W}x${H}.png`,fullPage:true});
 // ---------- 3. viewer ----------
 await p.evaluate(()=>scrollTo(0,40));await sleep(300);const y0=await p.evaluate(()=>scrollY);
 const pt=await p.evaluate(()=>{const r=document.querySelectorAll('#jr .jp')[2].querySelector('.jph').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
 if(PHONE){await p.touchscreen.tap(pt[0],pt[1])}else{await p.mouse.click(pt[0],pt[1])}await sleep(1100);
 const v=()=>p.evaluate(()=>({on:LB.isOn(),i:LB.cur(),n:document.querySelector('#lbn').textContent,th:document.querySelectorAll('#lbt button').length,act:[...document.querySelectorAll('#lbt button')].findIndex(x=>x.getAttribute('aria-current')==='true'),
  prev:getComputedStyle(document.querySelector('#lbp')).display!=='none',next:getComputedStyle(document.querySelector('#lbq')).display!=='none',x:getComputedStyle(document.querySelector('#lbx')).display!=='none',cap:document.querySelector('#lbs .ls .lcp p')&&[...document.querySelectorAll('#lbs .ls')].find(s=>s._i===LB.cur())?.querySelector('.lcp p').textContent}));
 let s=await v();ok(s.on&&s.i===2,'tap photo 3 -> viewer on photo 3');ok(s.n==='03 / 08','counter "'+s.n+'"');ok(s.th===8&&s.act===2,'8 thumbnails, 3rd marked ('+s.th+', '+s.act+')');ok(s.prev&&s.next&&s.x,'close + previous + next buttons visible');ok(!!s.cap,'caption shown: '+s.cap);
 await p.screenshot({path:`${OUT}/viewer_${W}x${H}.png`});
 await p.click('#lbq');await sleep(700);s=await v();ok(s.i===3&&s.n==='04 / 08'&&s.act===3,'next button -> 04 / 08');
 await p.click('#lbp');await sleep(700);s=await v();ok(s.i===2,'previous button -> back to 03');
 await p.click('#lbt button:nth-child(8)');await sleep(800);s=await v();ok(s.i===7&&s.n==='08 / 08'&&s.act===7,'thumbnail 8 -> 08 / 08 ('+s.n+')');
 await p.click('#lbt button:nth-child(1)');await sleep(800);s=await v();ok(s.i===0&&s.n==='01 / 08','thumbnail 1 -> 01 / 08');
 await p.keyboard.press('ArrowRight');await sleep(700);s=await v();ok(s.i===1,'right arrow -> 02');
 await p.keyboard.press('ArrowLeft');await sleep(700);s=await v();ok(s.i===0,'left arrow -> 01');
 if(PHONE){const cdp=await c.newCDPSession(p),y=H*.42,tp=(x,y)=>[{x,y,id:1}];await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:tp(W*.75,y)});for(let k=1;k<=10;k++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:tp(W*.75-W*.5*k/10,y)});await sleep(16)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(800);s=await v();ok(s.i===1,'swipe left -> next photo ('+s.i+')')}
 await p.keyboard.press('Escape');await sleep(900);ok(!(await p.evaluate(()=>LB.isOn())),'Escape closes the viewer');
 const y1=await p.evaluate(()=>scrollY);ok(y1===y0,'same scroll position after closing ('+y0+' -> '+y1+')');
 ok((await layout(p)).n===8&&await p.evaluate(()=>[...document.querySelectorAll('#jr .jp')].every(e=>getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e.querySelector('.jph')).visibility!=='hidden')),'journal unchanged: all 8 still there');
 // keyboard: Enter on a photo opens it, focus goes into the dialog and comes back
 await p.evaluate(()=>document.querySelectorAll('#jr .jp')[4].focus());await p.keyboard.press('Enter');await sleep(1100);
 const f1=await p.evaluate(()=>({on:LB.isOn(),i:LB.cur(),inLb:!!document.activeElement.closest('#lb')}));ok(f1.on&&f1.i===4&&f1.inLb,'Enter on photo 5 opens it, focus inside the dialog '+JSON.stringify(f1));
 await p.keyboard.press('Tab');await p.keyboard.press('Tab');await p.keyboard.press('Tab');await p.keyboard.press('Tab');ok(await p.evaluate(()=>!!document.activeElement.closest('#lb')),'Tab stays inside the dialog');
 await p.keyboard.press('Escape');await sleep(900);ok(await p.evaluate(()=>document.activeElement===document.querySelectorAll('#jr .jp')[4]),'focus returns to photo 5');
 // the button after the journal still leads to the birthday page
 await p.evaluate(()=>document.querySelector('#g26').scrollIntoView({block:'center'}));await sleep(700);
 const bt=await p.evaluate(()=>{const e=document.querySelector('#g26'),r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,vis:getComputedStyle(e).visibility==='visible'&&r.bottom<=innerHeight+1}});
 ok(bt.vis,'the "next" button can be reached by scrolling');if(PHONE)await p.touchscreen.tap(bt.x,bt.y);else await p.mouse.click(bt.x,bt.y);await sleep(2500);
 ok(await p.evaluate(()=>cur===24),'button -> birthday page p24');
 ok(er.length===0,'no console errors '+er.join('|'));await c.close()}
// ---------- 4. photos not uploaded yet: 8 tidy placeholders, nothing breaks ----------
{const {c,p,er}=await newPage(b,{withPhotos:false});await openJ(p);const L=await layout(p);
 ok(L.n===8&&L.miss.every(m=>m),'8 placeholders when no files yet '+JSON.stringify(L.miss.map(m=>m&&m.slice(0,18))));
 const ov=[];for(let i=0;i<L.n;i++)for(let k=i+1;k<L.n;k++)if(hit(L.ph[i],L.ph[k]))ov.push(`${i+1}x${k+1}`);ok(L.n===8&&!ov.length,'placeholders do not overlap '+ov.join(' '));
 await p.screenshot({path:`${OUT}/empty_${W}x${H}.png`,fullPage:true});
 await p.evaluate(()=>document.querySelectorAll('#jr .jp')[0].click());await sleep(900);ok(await p.evaluate(()=>LB.isOn()),'viewer opens on a placeholder without errors');
 ok(er.length===0,'no console errors '+er.join('|'));await c.close()}
await b.close();console.log(fails?fails+' FAIL':'ALL OK');process.exit(fails?1:0)})();
