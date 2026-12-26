// Job 13 test tool: node album.js W H [outdir] [sections]    (sections: viewer, album, wall ; default = all that exist)
// Needs the local server (see README). Uses REAL touches (CDP) for swipes. Prints PASS/FAIL lines and ends with ALL OK or FAILED.
const {chromium}=require('playwright');const fs=require('fs');
const W=+process.argv[2]||393,H=+process.argv[3]||852,OUT=process.argv[4]||'/tmp/shots',SEC=(process.argv[5]||'viewer,album,wall').split(',');
fs.mkdirSync(OUT,{recursive:true});
const URL=process.env.URL||'http://localhost:8766/index.html?noflow';
let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const mk=async(o={})=>{const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:2,...o});const p=await c.newPage();const er=[];
  p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|Failed to load resource/.test(m.text()))er.push('console:'+m.text())});
  await p.goto(URL);await p.waitForTimeout(700);const cdp=await c.newCDPSession(p);return{c,p,cdp,er}};
 const swipe=async(cdp,x0,y0,x1,y1,steps=10,dt=14)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0,id:1}]});
  for(let i=1;i<=steps;i++){await sleep(dt);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/steps,y:y0+(y1-y0)*i/steps,id:1}]})}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
 const S=p=>p.evaluate(()=>({on:LB.isOn(),cls:document.querySelector('#lb').className,cur:LB.cur(),n:document.querySelector('#lbn').textContent,
  tx:new DOMMatrix(getComputedStyle(document.querySelector('#lbs')).transform).m41,loved:document.querySelector('#lbh').classList.contains('on')}));
 // a synthetic thumbnail (cover-cropped <img> in a rounded clipping box) so the viewer test does not depend on p7/p14 markup
 const addThumb=(p,i,r)=>p.evaluate(([i,r])=>{let t=document.getElementById('tt');if(t)t.remove();t=document.createElement('div');t.id='tt';
  t.style.cssText=`position:fixed;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;border-radius:${r.rad}px;overflow:hidden;z-index:60`;
  const im=picImg(ALB[i]);im.style.cssText+=';width:100%;height:100%;object-fit:cover;display:block';t.append(im);document.body.append(t);return new Promise(res=>{const f=()=>im.complete&&im.naturalWidth?res(1):setTimeout(f,30);f()})},[i,r]);
 const diff=async(a,bpng,box)=>p_diff(a,bpng,box);
 const shot=(p,n,clip)=>p.screenshot({path:`${OUT}/al_${W}_${n}.png`,...(clip?{clip}:{})});
 let s;
 const {execSync:ex0}=require('child_process');
 const cmp0=(a,b2)=>{try{return +ex0(`python3 -c "from PIL import Image,ImageChops;a=Image.open('${a}').convert('RGB');b=Image.open('${b2}').convert('RGB');d=ImageChops.difference(a,b).convert('L');h=d.histogram();n=sum(h);print(sum(i*v for i,v in enumerate(h))/n)"`).toString().trim()}catch(e){return 999}};

 if(SEC.includes('viewer')){
  console.log('--- VIEWER');
  const {c,p,cdp,er}=await mk();
  await p.evaluate(()=>{started=true;go(7)});await p.waitForTimeout(2500);
  await p.evaluate(()=>{window.__c={};['btn','tap','photo','page','glint','pop','burst'].forEach(k=>{const f=SFX[k];__c[k]=0;SFX[k]=(...a)=>{__c[k]++;return f(...a)}})});
  const R={x:60,y:180,w:150,h:110,rad:14};
  // 1. FLIP start frame == the thumbnail (pixel compare, animation paused at t=0)
  await addThumb(p,1,R);await p.waitForTimeout(200);
  const clip={x:R.x+10,y:R.y+10,width:R.w-20,height:R.h-20};
  await shot(p,'flip_thumb',clip);
  await p.evaluate(([R])=>{const t=document.getElementById('tt');LB.open(ALB,1,t.querySelector('img'),j=>t.querySelector('img'))},[R]);
  await p.waitForTimeout(160);
  await p.evaluate(()=>{document.getAnimations().forEach(a=>{try{a.pause();a.currentTime=0}catch(e){}})});await p.waitForTimeout(120);
  await shot(p,'flip_start',clip);
  const {execSync}=require('child_process');
  const cmp=(a,b2)=>{try{return +execSync(`python3 -c "from PIL import Image,ImageChops;a=Image.open('${a}').convert('RGB');b=Image.open('${b2}').convert('RGB');d=ImageChops.difference(a,b).convert('L');import sys;h=d.histogram();n=sum(h);print(sum(i*v for i,v in enumerate(h))/n)"`).toString().trim()}catch(e){return 999}};
  const d0=cmp(`${OUT}/al_${W}_flip_thumb.png`,`${OUT}/al_${W}_flip_start.png`);
  ok(d0<7,`FLIP start frame matches the thumbnail (mean abs diff ${(+d0).toFixed(2)})`);
  await p.evaluate(()=>{document.getAnimations().forEach(a=>{try{a.play()}catch(e){}})});await p.waitForTimeout(900);
  let s=await S(p);ok(s.on&&s.cur===1&&s.n==='2 / 11',`opened on picture 2: ${s.n}`);
  const g=await p.evaluate(()=>{const lf=document.querySelector('.ls .lf'),r=lf.getBoundingClientRect(),m=document.querySelector('#mus');const hb=document.querySelector('#lbh').getBoundingClientRect(),x=document.querySelector('#lbx').getBoundingClientRect(),cp=document.querySelector('.ls .lcp').getBoundingClientRect();
   return{x:r.x,y:r.y,w:r.width,h:r.height,mus:getComputedStyle(m).visibility,hb:{y:hb.y,b:hb.bottom},x2:{y:x.y,r:x.right},cp:{y:cp.y,b:cp.bottom},vw:innerWidth,vh:innerHeight,nat:ALB[1].w+'x'+ALB[1].h}});
  ok(g.x>=13&&g.x+g.w<=g.vw-13&&g.y>=60&&g.y+g.h<=g.cp.y,`frame inside the safe area ${JSON.stringify([Math.round(g.x),Math.round(g.y),Math.round(g.w),Math.round(g.h)])} (natural ${g.nat})`);
  {const [nw,nh]=g.nat.split('x').map(Number);ok(Math.abs(g.w/g.h-nw/nh)<.01,'frame keeps the picture aspect');}
  ok(g.mus==='hidden','music button hidden while the viewer is open');
  ok(g.hb.b<=g.vh-20&&g.cp.b<g.hb.y,'caption above the heart button, heart button on screen');
  await shot(p,'viewer_open');
  // 2. swipes (real touches)
  await swipe(cdp,W*.82,H*.5,W*.2,H*.5,8,14);await p.waitForTimeout(700);s=await S(p);ok(s.cur===2&&s.n==='3 / 11'&&Math.abs(s.tx+2*W)<2,`swipe left -> next picture (${s.n}, tx ${Math.round(s.tx)})`);
  await shot(p,'viewer_p3');
  await swipe(cdp,W*.2,H*.5,W*.8,H*.5,8,14);await p.waitForTimeout(700);s=await S(p);ok(s.cur===1&&Math.abs(s.tx+W)<2,'swipe right -> previous picture');
  await swipe(cdp,W*.5,H*.5,W*.62,H*.5,5,16);await p.waitForTimeout(600);s=await S(p);ok(s.cur===1&&Math.abs(s.tx+W)<2,'short drag springs back');
  await swipe(cdp,W*.2,H*.5,W*.8,H*.5,8,14);await p.waitForTimeout(700);s=await S(p);ok(s.cur===0,'back to the first picture');
  await swipe(cdp,W*.2,H*.5,W*.9,H*.5,8,14);await p.waitForTimeout(700);s=await S(p);ok(s.cur===0&&Math.abs(s.tx)<2,'rubber band at the first picture (stays, returns to 0)');
  // mid-drag screenshot (finger down, moved half way)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:W*.8,y:H*.5,id:1}]});
  for(let i=1;i<=6;i++){await sleep(16);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:W*.8-W*.07*i,y:H*.5,id:1}]})}
  await sleep(120);await shot(p,'viewer_drag');await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(700);
  s=await S(p);ok(s.cur===1||s.cur===0,'drag released');
  // 3. heart: double tap on the photo
  const fr=await p.evaluate(()=>{const r=document.querySelector('.ls .lf').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
  await p.evaluate(()=>{__c.glint=0});
  const cur0=(await S(p)).cur;
  await p.touchscreen.tap(fr.x,fr.y);await sleep(90);await p.touchscreen.tap(fr.x+4,fr.y+3);await p.waitForTimeout(500);
  s=await S(p);const stored=await p.evaluate(()=>[localStorage.getItem('albLoved'),ALB[LB.cur()].src]);
  ok(s.on&&s.loved&&stored[0]&&stored[0].includes(stored[1]),'double tap on the picture loves it (stored in localStorage)');
  await shot(p,'viewer_loved');
  await p.evaluate(()=>{__c.glint=0});await p.click('#lbh');await p.waitForTimeout(300);s=await S(p);ok(!s.loved,'heart button toggles it off');
  await p.click('#lbh');await p.waitForTimeout(300);s=await S(p);ok(s.loved&&(await p.evaluate(()=>__c.glint))>=1,'heart button on again (+ bell sound)');
  ok((await p.evaluate(()=>__c.btn+__c.tap))===0,'no button/tap sounds inside the viewer');
  // 4. closing: swipe down
  await swipe(cdp,W*.5,H*.4,W*.5,H*.8,8,14);await p.waitForTimeout(900);s=await S(p);ok(!s.on&&!/\bon\b/.test(s.cls),'swipe down closes the viewer');
  ok(await p.evaluate(()=>getComputedStyle(document.querySelector('#tt img')).visibility==='visible'&&getComputedStyle(document.querySelector('#mus')).visibility==='visible'),'thumbnail + music button visible again');
  // 5. tap the dark = close, tap the picture = stays
  await p.evaluate(()=>{const t=document.getElementById('tt');LB.open(ALB,2,t.querySelector('img'),j=>t.querySelector('img'))});await p.waitForTimeout(900);
  await p.touchscreen.tap(fr.x,fr.y);await p.waitForTimeout(500);s=await S(p);ok(s.on,'single tap on the picture does nothing');
  await p.touchscreen.tap(W*.1,H*.9);await p.waitForTimeout(900);s=await S(p);ok(!s.on,"tap on the dark area closes");
  // 6. x button + keys
  await p.evaluate(()=>{const t=document.getElementById('tt');LB.open(ALB,4,t.querySelector('img'),j=>t.querySelector('img'))});await p.waitForTimeout(900);
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(600);s=await S(p);ok(s.cur===5,'ArrowRight = next');
  await p.keyboard.press('ArrowLeft');await p.waitForTimeout(600);s=await S(p);ok(s.cur===4,'ArrowLeft = previous');
  await p.click('#lbx');await p.waitForTimeout(900);s=await S(p);ok(!s.on,'x button closes');
  ok((await p.evaluate(()=>__c.btn+__c.tap))===0,'x button makes no tap sound');
  // 7. page change while open kills the viewer at once
  await p.evaluate(()=>{LB.open(ALB,3,null,null)});await p.waitForTimeout(800);ok((await S(p)).on,'opened without a thumbnail (fade)');
  await shot(p,'viewer_nothumb');
  await p.evaluate(()=>{go(8)});await p.waitForTimeout(700);s=await S(p);ok(!s.on,'go(n) closes an open viewer');
  // 8. extension fallback + missing file
  const fb=await p.evaluate(async()=>{const im=picImg({src:'assets/album/03.JPG',cap:'x',pos:'50% 50%'});await new Promise(r=>setTimeout(r,700));return{w:im.naturalWidth,src:im.currentSrc}});
  ok(fb.w>100&&/03\.jpg$/.test(fb.src),'03.JPG falls back to 03.jpg ('+fb.src.split('/').pop()+')');
  await p.evaluate(()=>{go(7)});await p.waitForTimeout(1500);
  await p.evaluate(()=>{ALB.push({i:ALB.length,src:'assets/album/nope.jpg',cap:'missing picture',when:'Dec 2024',pos:'50% 50%'});LB.open(ALB,ALB.length-1,null,null)});await p.waitForTimeout(1200);
  ok(await p.evaluate(()=>!!document.querySelector('.ls .lf.bad')),'missing picture shows the heart placeholder');
  await shot(p,'viewer_missing');
  await p.evaluate(()=>{LB.kill();ALB.pop()});
  ok(er.length===0,'no page errors '+JSON.stringify(er));
  await c.close();
  // reduced motion
  const rm=await mk({reducedMotion:'reduce'});
  await rm.p.evaluate(()=>{started=true;go(7)});await rm.p.waitForTimeout(2000);
  await rm.p.evaluate(()=>{LB.open(ALB,2,null,null)});await rm.p.waitForTimeout(700);s=await S(rm.p);ok(s.on,'reduced motion: opens');
  await rm.p.keyboard.press('Escape');await rm.p.waitForTimeout(500);s=await S(rm.p);ok(!s.on,'reduced motion: closes');
  ok(rm.er.length===0,'reduced motion: no errors '+JSON.stringify(rm.er));await rm.c.close();
 }

 if(SEC.includes('album')){
  console.log('--- ALBUM');
  const A=p=>p.evaluate(()=>{const c=document.querySelector('#car'),ps=[...c.querySelectorAll('.ap')];return{act:ps.findIndex(e=>e.classList.contains('act')),sl:Math.round(c.scrollLeft),n:ps.length,step:ps[0].offsetWidth+12,
   play:document.querySelector('#apl').classList.contains('on'),lbl:document.querySelector('#apl .pt').textContent,g7:document.querySelector('#g7').className,cl:document.querySelector('#alb').className,
   pv:document.querySelector('#apv').disabled,nx:document.querySelector('#anx').disabled,dots:[...document.querySelectorAll('#adots i')].findIndex(e=>e.classList.contains('a'))}});
  const R=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return{x:r.left,y:r.top,w:r.width,h:r.height,r:r.right,b:r.bottom,disp:cs.display,vis:cs.visibility,op:+cs.opacity}},sel);
  const cnt=p=>p.evaluate(()=>({...__c}));
  const inst=p=>p.evaluate(()=>{window.__c={};window.__o=window.__o||{};['btn','tap','page','cover','glint','chime','burst','photo'].forEach(k=>{__c[k]=0;if(!__o[k]){__o[k]=SFX[k];SFX[k]=(...a)=>{__c[k]++;return __o[k](...a)}}})});
  const {c,p,cdp,er}=await mk();
  await p.evaluate(()=>{started=true;go(7)});await p.waitForTimeout(3200);await inst(p);
  // ---- 1. closed state
  let a=await A(p);const alb=await R(p,'#alb'),cv=await R(p,'#cv'),pg0=await R(p,'#car .ap'),ttl=await R(p,'#t7'),aop=await R(p,'#aop'),ctl=await R(p,'#actl');
  ok(a.cl.includes('cl')&&a.n===12,'closed: book is closed, 12 pages (11 photos + end) '+a.n);
  ok(Math.abs(cv.x-pg0.x)<1&&Math.abs(cv.y-pg0.y)<1&&Math.abs(cv.w-pg0.w)<1&&Math.abs(cv.h-pg0.h)<1,'closed: cover sits exactly on page 1');
  ok(cv.y>=ttl.b&&cv.b<=aop.y+2&&cv.x>=0&&cv.r<=W,`closed: cover between title and button, inside the screen (${Math.round(cv.y)}..${Math.round(cv.b)})`);
  ok(cv.y>=26&&aop.b<=H-26,'closed: top/bottom 26px bar zones stay clear');
  ok(ctl.vis==='hidden'&&a.g7.includes('hid')&&!a.g7.includes('show'),'closed: controls + Keep going hidden');
  ok(await p.evaluate(()=>document.querySelector('#alb .ap:not(:first-child)')&&getComputedStyle(document.querySelector('#car .ap:nth-child(2)')).visibility==='hidden'),'closed: only the first page is visible under the cover');
  await shot(p,'alb_closed');
  // a sideways swipe over the closed book must not open it or scroll the pages
  await swipe(cdp,W*.8,cv.y+cv.h/2,W*.2,cv.y+cv.h/2);await p.waitForTimeout(500);a=await A(p);
  ok(a.cl.includes('cl')&&a.sl===0,'closed: swipe over the cover does nothing');
  // ---- 2. open with the real button
  await p.tap('#aop');await p.waitForTimeout(420);await shot(p,'alb_open_mid');await p.waitForTimeout(1500);
  a=await A(p);let k=await cnt(p);
  ok(!a.cl.includes('cl')&&a.act===0,'open: cover opened, page 1 active');
  ok(k.cover===1&&k.btn===0&&k.tap===0,`open: cover sound once, no extra button sound (cover ${k.cover}, btn ${k.btn}, tap ${k.tap})`);
  ok(await p.evaluate(()=>getComputedStyle(document.querySelector('#cvw')).display==='none'),'open: cover removed after it swung away');
  const c2=await R(p,'#actl');ok(c2.vis==='visible'&&c2.op>.95,'open: controls visible');
  ok(a.g7.includes('hid')&&!a.g7.includes('show'),'open: Keep going still hidden (gate)');
  ok(a.pv===true&&a.nx===false&&a.dots===0,'open: prev disabled on page 1, dot 1 active');
  // ---- 3. frame class per picture shape, nothing cropped
  const fr=await p.evaluate(()=>[...document.querySelectorAll('#car .ap:not(.ap-end)')].map((e,i)=>{const p=ALB[i],ph=e.querySelector('.aph').getBoundingClientRect(),pr=e.getBoundingClientRect(),f=e.querySelector('.afr').getBoundingClientRect(),h=e.querySelector('.ahb').getBoundingClientRect(),cp=e.querySelector('.acp p').getBoundingClientRect(),
    ar=Math.max(.5,Math.min(2,p.w/p.h)),vis=e.querySelector('.aph img').complete;return{i,cls:picClass(p),has:e.classList.contains('ap-'+picClass(p)),ratio:(ph.width/ph.height)/ar,
    inside:f.left>=pr.left+8&&f.right<=pr.right-8&&f.top>=pr.top+8&&f.bottom<=pr.bottom-30,hit:!(f.right<h.left||f.left>h.right||f.bottom<h.top||f.top>h.bottom),cap:cp.bottom<=h.top+4||cp.right<h.left-2||cp.width===0,vis}}));
  ok(fr.every(x=>x.has),'frames: every page has the class of its picture shape '+fr.map(x=>x.cls).join(','));
  ok(new Set(fr.map(x=>x.cls)).size===5,'frames: all 5 shapes (tall/port/sq/land/wide) are present in the dummy set');
  ok(fr.every(x=>Math.abs(x.ratio-1)<.03),'frames: photo box keeps the picture aspect (no crop) '+fr.map(x=>x.ratio.toFixed(2)).join(' '));
  ok(fr.every(x=>x.inside),'frames: every frame stays inside its page with margins');
  ok(fr.every(x=>!x.hit),'frames: the heart button never covers a photo');
  ok(fr.every(x=>x.cap),'frames: caption does not run under the heart button');
  // ---- 4. real swipes: exactly one page per swipe, peek effect, dots
  const yMid=alb.y+alb.h*.45;let prev=0,okSw=true;const pc0=(await cnt(p)).page;
  for(let i=1;i<=3;i++){await swipe(cdp,W*.82,yMid,W*.16,yMid,8,12);await p.waitForTimeout(900);a=await A(p);if(a.act!==i||Math.abs(a.sl-i*a.step)>2)okSw=false;prev=i}
  ok(okSw&&a.act===3&&a.dots===3,`swipe: 3 swipes -> page 4 (act ${a.act}, scrollLeft ${a.sl}, step ${a.step})`);
  k=await cnt(p);ok(k.page-pc0===3,`swipe: one page sound per page turn (${k.page-pc0})`);
  const tf=await p.evaluate(()=>[...document.querySelectorAll('#car .ap')].slice(2,5).map(e=>+(new DOMMatrix(getComputedStyle(e).transform).a).toFixed(3)));
  ok(tf[1]===1&&tf[0]<.98&&tf[2]<.98,'swipe: active page full size, neighbours smaller (peek) '+tf.join('/'));
  await swipe(cdp,W*.16,yMid,W*.82,yMid,8,12);await p.waitForTimeout(800);a=await A(p);ok(a.act===2,'swipe: swipe back goes to the previous page');
  // fast fling must still stop on the next page (scroll-snap-stop)
  await swipe(cdp,W*.8,yMid,W*.22,yMid,4,6);await p.waitForTimeout(1100);a=await A(p);ok(a.act===3,'swipe: a very fast fling (drag < 1 page) moves exactly one page (scroll-snap-stop) '+a.act);
  // ---- 5. buttons: quick double tap = 2 pages (not eaten by the double-tap guard)
  await p.tap('#anx');await p.waitForTimeout(110);await p.tap('#anx');await p.waitForTimeout(1100);a=await A(p);ok(a.act===5,`buttons: two quick taps on next -> 2 pages (act ${a.act})`);
  k=await cnt(p);ok(k.btn===0&&k.tap===0,'buttons: prev/next stay silent apart from the page swish');
  await p.tap('#apv');await p.waitForTimeout(900);a=await A(p);ok(a.act===4,'buttons: prev works');
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(900);a=await A(p);ok(a.act===5,'keys: ArrowRight');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(900);
  // ---- 6. heart button
  const src=await p.evaluate(()=>ALB[4].src);const g0=(await cnt(p)).glint;
  await p.tap('#car .ap:nth-child(5) .ahb');await p.waitForTimeout(500);
  ok(await p.evaluate(s=>document.querySelector('#car .ap:nth-child(5) .ahb').classList.contains('on')&&JSON.stringify(localStorage.getItem('albLoved')).includes(s.split('/').pop()),src),'heart: loved state shown + saved');
  ok((await cnt(p)).glint===g0+1,'heart: bell sound once');
  ok(await p.evaluate(()=>!document.querySelector('#lb').classList.contains('on')),'heart: does not open the viewer');
  // ---- 7a. FLIP start frame == the album photo itself (incl. the slow Ken Burns zoom of the active page)
  {await p.waitForTimeout(1200);const r=await p.evaluate(()=>{const e=document.querySelector('#car .ap.act .aph').getBoundingClientRect();return{x:Math.round(e.x)+8,y:Math.round(e.y)+8,width:Math.round(e.width)-16,height:Math.round(e.height)-16}});
   await shot(p,'flip2_thumb',r);
   await p.tap('#car .ap.act .aph');await p.waitForTimeout(140);
   await p.evaluate(()=>{document.querySelector('#lb').getAnimations({subtree:true}).forEach(a=>{try{a.pause();a.currentTime=0}catch(e){}})});await p.waitForTimeout(120);
   await shot(p,'flip2_start',r);
   const d=cmp0(`${OUT}/al_${W}_flip2_thumb.png`,`${OUT}/al_${W}_flip2_start.png`);ok(d<9,`viewer: FLIP start frame matches the album photo incl. Ken Burns zoom (mean abs diff ${(+d).toFixed(2)})`);
   await p.evaluate(()=>{document.querySelector('#lb').getAnimations({subtree:true}).forEach(a=>{try{a.play()}catch(e){}})});await p.waitForTimeout(900);
   await p.keyboard.press('Escape');await p.waitForTimeout(900)}
  // ---- 7. photo tap -> viewer -> swipe inside -> close: album follows
  await p.tap('#car .ap.act .aph');await p.waitForTimeout(900);s=await S(p);ok(s.on&&s.cur===4,'viewer: tap on the photo opens it on the right picture');
  ok((await cnt(p)).btn===0,'viewer: no button sound');
  await swipe(cdp,W*.8,H*.5,W*.15,H*.5,8,12);await p.waitForTimeout(700);s=await S(p);ok(s.cur===5,'viewer: swipe goes to the next picture');
  await p.keyboard.press('Escape');await p.waitForTimeout(900);s=await S(p);a=await A(p);ok(!s.on&&a.act===5,`viewer: closed, album followed to page 6 (act ${a.act})`);
  // ---- 8. Play story
  await p.evaluate(()=>{window.__st=window.setTimeout;window.setTimeout=(f,t,...r)=>window.__st(f,t===4200?260:t,...r)});
  await p.tap('#apl');await p.waitForTimeout(150);a=await A(p);ok(a.play&&a.lbl==='Pause','play: button turns into Pause');
  await p.waitForTimeout(900);a=await A(p);ok(a.act>=6&&a.play,`play: pages advance by themselves (act ${a.act})`);
  await swipe(cdp,W*.5,yMid,W*.62,yMid,6,10);await p.waitForTimeout(700);a=await A(p);ok(!a.play&&a.lbl==='Play story','play: a touch on the pages pauses it');ok(await p.evaluate(()=>!LB.isOn()),'play: a short drag is not a tap (viewer stays closed)');
  await p.tap('#apl');await p.waitForTimeout(260*8+1500);a=await A(p);ok(a.act===11&&!a.play&&a.lbl==='Play story',`play: runs to the end page and stops (act ${a.act})`);
  ok(a.g7.includes('show'),'gate: Keep going appears at the last page');
  ok(a.nx===true,'end: next disabled on the last page');
  await shot(p,'alb_end');
  await p.evaluate(()=>{window.setTimeout=window.__st});
  // ---- 9. read it again
  await p.tap('.erd');await p.waitForTimeout(1200);a=await A(p);ok(a.act===0,'again: "read it again" jumps back to page 1');
  // ---- 10. rotate / resize keeps the page
  await p.evaluate(()=>{document.querySelector('#car').scrollLeft=3*(document.querySelector('#car .ap').offsetWidth+12)});await p.waitForTimeout(500);
  await p.setViewportSize({width:428,height:926});await p.waitForTimeout(900);a=await A(p);
  const fr2=await p.evaluate(()=>[...document.querySelectorAll('#car .ap:not(.ap-end)')].every(e=>{const f=e.querySelector('.afr').getBoundingClientRect(),pr=e.getBoundingClientRect();return f.left>=pr.left&&f.right<=pr.right&&f.bottom<=pr.bottom}));
  ok(a.act===3&&Math.abs(a.sl-3*a.step)<3&&fr2,`resize: 428x926 keeps page 4 centred and frames inside (act ${a.act}, sl ${a.sl}/${3*a.step})`);
  await p.setViewportSize({width:W,height:H});await p.waitForTimeout(700);
  // ---- 11. replay: opening p7 a second time starts closed again with fresh handlers (no duplicates)
  await p.evaluate(()=>{go(8,true)});await p.waitForTimeout(1500);await p.evaluate(()=>{go(7,true)});await p.waitForTimeout(2200);await inst(p);a=await A(p);
  ok(a.cl.includes('cl')&&a.act===-1&&a.g7.includes('hid'),'replay: page 7 opens closed again');
  ok(await p.evaluate(()=>document.querySelector('#car .ap:nth-child(5) .ahb').classList.contains('on')),'replay: a loved heart is still loved after the page was rebuilt');
  await p.tap('#aop');await p.waitForTimeout(1900);a=await A(p);k=await cnt(p);ok(a.act===0&&k.cover===1,`replay: opens once (cover sounds ${k.cover})`);
  await p.tap('#anx');await p.waitForTimeout(900);k=await cnt(p);a=await A(p);ok(a.act===1&&k.page===1,`replay: next = exactly one page + one swish (act ${a.act}, swish ${k.page}) -> no duplicate handlers`);
  // ---- 12. missing picture -> placeholder, still a page
  await p.evaluate(()=>{ALB.push({i:ALB.length,src:'assets/album/nope.jpg',cap:'Missing one',when:'',pos:'50% 50%',frame:''});go(8,true)});await p.waitForTimeout(1400);
  await p.evaluate(()=>{go(7,true)});await p.waitForTimeout(2600);
  const ms=await p.evaluate(()=>{const e=document.querySelectorAll('#car .ap')[11];return{cls:e.className,bad:e.querySelector('.aph').classList.contains('bad'),w:e.querySelector('.aph').getBoundingClientRect().width}});
  ok(ms.bad&&/ap-port/.test(ms.cls)&&ms.w>60,'missing: a failed picture shows the heart placeholder in a normal frame');
  await p.evaluate(()=>{ALB.pop()});
  // ---- 13. frame override from config
  await p.evaluate(()=>{ALB[0].frame='wide';go(8,true)});await p.waitForTimeout(1400);await p.evaluate(()=>{go(7,true)});await p.waitForTimeout(2600);
  ok(await p.evaluate(()=>document.querySelector('#car .ap').classList.contains('ap-wide')),'config: frame:"wide" overrides the automatic class');
  await p.evaluate(()=>{ALB[0].frame=''});
  ok(er.length===0,'album: no page errors '+JSON.stringify(er));
  await c.close();
  // ---- 14. cover tap (not the button) + reduced motion + 45s gate fallback
  {const t=await mk({reducedMotion:'reduce'});await t.p.evaluate(()=>{started=true;go(7)});await t.p.waitForTimeout(2600);
   await t.p.evaluate(()=>{window.__st=window.setTimeout;window.setTimeout=(f,d,...r)=>window.__st(f,d===45000?900:d,...r)});
   await t.p.tap('#cv');await t.p.waitForTimeout(700);let b2=await A(t.p);ok(!b2.cl.includes('cl')&&b2.act===0,'reduced motion: tap on the cover opens it without the 3D swing');
   ok(await t.p.evaluate(()=>!document.querySelector('#cv').getAnimations().length),'reduced motion: no cover animation');
   await t.p.waitForTimeout(1500);b2=await A(t.p);ok(b2.g7.includes('show'),'gate: Keep going also appears after the time limit (nobody gets stuck)');
   ok(t.er.length===0,'reduced motion: no errors '+JSON.stringify(t.er));await t.c.close()}
  // ---- 15. 4x CPU throttle: frame times while swiping through pages
  {const t=await mk();await t.p.evaluate(()=>{started=true;go(7)});await t.p.waitForTimeout(3000);await t.p.tap('#aop');await t.p.waitForTimeout(2200);
   await t.cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   await t.p.evaluate(()=>{window.__f=[];let l=performance.now();const f=n=>{__f.push(n-l);l=n;requestAnimationFrame(f)};requestAnimationFrame(f)});
   for(let i=0;i<4;i++){await swipe(t.cdp,W*.82,yMid,W*.16,yMid,12,14);await t.p.waitForTimeout(700)}
   const f=await t.p.evaluate(()=>{const a=__f.slice(5).sort((x,y)=>x-y);return{n:a.length,avg:a.reduce((s,v)=>s+v,0)/a.length,p95:a[Math.floor(a.length*.95)],max:a[a.length-1]}});
   console.log('INFO 4x throttle frames while paging',JSON.stringify({n:f.n,avg:+f.avg.toFixed(1),p95:+f.p95.toFixed(1),max:+f.max.toFixed(1)}));
   ok(f.p95<100,'perf: p95 frame time under 100ms at 4x CPU throttle + software canvas ('+f.p95.toFixed(1)+', identical runs vary 50..83)');
   await t.cdp.send('Emulation.setCPUThrottlingRate',{rate:1});await t.c.close()}
 }
 if(SEC.includes('wall')){
  console.log('--- WALL');
  const go14=async t=>{await t.p.evaluate(()=>{started=true;go(14)});await t.p.waitForTimeout(900)};
  // ---- 1. layout + aspect assignment + assembly + gating
  {const t=await mk();await go14(t);
   await t.p.evaluate(()=>{window.__c={};['star','chime','glint','burst'].forEach(k=>{const f=SFX[k];__c[k]=0;SFX[k]=(...a)=>{__c[k]++;return f(...a)}})});
   await t.p.waitForTimeout(600);
   const mid=await t.p.evaluate(()=>({g14:document.querySelector('#g14').className,beat:document.querySelector('#wl').className}));
   ok(!mid.g14.includes('show')&&!mid.beat.includes('beat'),'wall: gate button + beat wait for the assembly ('+mid.g14+' | '+mid.beat+')');
   await t.p.waitForTimeout(5200);
   const L=await t.p.evaluate(()=>{const R=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}};
    const tl=[...document.querySelectorAll('#wall .wt')].map(e=>({id:e.dataset.s||'',r:R(e),ph:!e.classList.contains('wd'),pos:(e.querySelector('img')||{style:{}}).style.objectPosition}));
    return{tl,g14:document.querySelector('#g14').className,wl:document.querySelector('#wl').className,chip:document.querySelector('#wchip').textContent,vw:innerWidth,vh:innerHeight,c:__c,
     chipR:R(document.querySelector('#wchip')),foot:R(document.querySelector('#wfoot'))}});
   ok(L.tl.length===11,'wall: 11 tiles ('+L.tl.length+')');
   ok(L.tl.every(o=>o.r.x>=0&&o.r.x+o.r.w<=L.vw&&o.r.y>=26&&o.r.y+o.r.h<=L.vh-26),'wall: every tile inside the viewport, top/bottom 26px clear');
   let ov=0;for(let i=0;i<L.tl.length;i++)for(let j=i+1;j<L.tl.length;j++){const a=L.tl[i].r,b=L.tl[j].r;if(a.x<b.x+b.w-1&&b.x<a.x+a.w-1&&a.y<b.y+b.h-1&&b.y<a.y+a.h-1)ov++}
   ok(ov===0,'wall: no tiles overlap ('+ov+')');
   ok(L.wl.includes('beat'),'wall: heart beats after assembly');ok(L.g14.includes('show'),'wall: Keep going shown after assembly ('+L.g14+')');
   ok(/0 \/ 11/.test(L.chip),'wall: loved chip "'+L.chip+'"');ok(L.c.star>=8,'wall: rising star notes while tiles land ('+L.c.star+')');ok(L.c.chime>=1,'wall: chime at the end');
   ok(L.chipR.y+L.chipR.h<L.foot.y+2&&L.foot.y+L.foot.h<L.vh-26,'wall: chip + foot line stacked and clear of the bottom strip');
   // tall photos sit in the 1x2 slots: the 4 narrowest tiles must have the 4 narrowest photo aspects
   const as=await t.p.evaluate(()=>[...document.querySelectorAll('#wall .wt:not(.wd)')].map(e=>{const i=e.querySelector('img'),r=e.getBoundingClientRect();return{ta:r.width/r.height,pa:i.naturalWidth/i.naturalHeight}}));
   const narrow=as.filter(o=>o.ta<.75).sort((a,b)=>a.pa-b.pa),rest=as.filter(o=>o.ta>=.75);
   ok(narrow.length>=3&&narrow.every(o=>o.pa<=Math.min(...rest.map(r=>r.pa))+.35),'wall: narrow tiles hold the tallest photos');
   await shot(t.p,'wall_done');ok(t.er.length===0,'wall: no errors '+JSON.stringify(t.er));await t.c.close()}
  // ---- 2. tap a tile -> viewer on the right picture, love -> badge + chip, close -> back
  {const t=await mk();await go14(t);await t.p.waitForTimeout(5800);
   const pick=await t.p.evaluate(()=>{const e=[...document.querySelectorAll('#wall .wt:not(.wd)')][3];const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,lab:e.getAttribute('aria-label')}});
   await t.p.touchscreen.tap(pick.x,pick.y);await t.p.waitForTimeout(900);
   const v=await S(t.p);ok(v.on,'wall: tapping a tile opens the viewer ('+v.n+')');
   await t.p.tap('#lbh');await t.p.waitForTimeout(500);
   await t.p.tap('#lbx');await t.p.waitForTimeout(1000);
   const a=await t.p.evaluate(()=>({on:LB.isOn(),chip:document.querySelector('#wchip').textContent,lv:document.querySelectorAll('#wall .lv').length}));
   ok(!a.on,'wall: viewer closes');ok(/1 \/ 11/.test(a.chip)&&a.lv===1,'wall: loved -> badge + chip ('+a.chip+', '+a.lv+')');
   await t.p.reload();await t.p.waitForTimeout(700);await go14(t);await t.p.waitForTimeout(800);
   ok(await t.p.evaluate(()=>/1 \/ 11/.test(document.querySelector('#wchip').textContent)),'wall: loved state survives a reload');
   ok(t.er.length===0,'wall: no errors '+JSON.stringify(t.er));await t.c.close()}
  // ---- 3. tap during the assembly = skip to the finished heart; decorative tile = no viewer
  {const t=await mk();await go14(t);await t.p.waitForTimeout(900);
   const pt=await t.p.evaluate(()=>{const e=document.querySelector('#wall .wt');const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});
   await t.p.touchscreen.tap(pt[0],pt[1]);await t.p.waitForTimeout(1800);
   const s2=await t.p.evaluate(()=>({on:LB.isOn(),wl:document.querySelector('#wl').className}));
   ok(!s2.on,'wall: tap while assembling does not open the viewer');ok(s2.wl.includes('beat'),'wall: tap while assembling skips to the finished heart ('+s2.wl+')');
   await t.c.close()}
  // ---- 4. fewer photos than tiles -> decorative glass tiles, no viewer
  {const t=await mk();await t.p.evaluate(()=>{ALB.length=6});await go14(t);await t.p.waitForTimeout(5500);
   const d=await t.p.evaluate(()=>({n:document.querySelectorAll('#wall .wt').length,dec:document.querySelectorAll('#wall .wt.wd').length,chip:document.querySelector('#wchip').textContent}));
   ok(d.n===11&&d.dec===5,'wall: 6 photos -> 6 photo tiles + 5 decorative ('+d.dec+' decorative)');ok(/\/ 6/.test(d.chip),'wall: chip counts photos only ('+d.chip+')');
   const dp=await t.p.evaluate(()=>{const e=document.querySelector('#wall .wt.wd');const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});
   await t.p.touchscreen.tap(dp[0],dp[1]);await t.p.waitForTimeout(500);ok(!(await t.p.evaluate(()=>LB.isOn())),'wall: decorative tile never opens the viewer');
   ok(t.er.length===0,'wall: no errors '+JSON.stringify(t.er));await t.c.close()}
  // ---- 5. reduced motion: no flight animation, still finishes
  {const t=await mk({reducedMotion:'reduce'});await go14(t);await t.p.waitForTimeout(3500);
   const r=await t.p.evaluate(()=>({g14:document.querySelector('#g14').className,wl:document.querySelector('#wl').className}));
   ok(r.g14.includes('show')&&r.wl.includes('on'),'wall: reduced motion finishes quickly ('+r.g14+' | '+r.wl+')');await t.c.close()}
  // ---- 6. 4x CPU frame times during the assembly + beat
  {const t=await mk();await t.p.waitForTimeout(100);await t.cdp.send('Emulation.setCPUThrottlingRate',{rate:4});await go14(t);
   await t.p.evaluate(()=>{window.__f=[];let l=performance.now();const f=n=>{__f.push(n-l);l=n;requestAnimationFrame(f)};requestAnimationFrame(f)});
   await t.p.waitForTimeout(7000);
   const f=await t.p.evaluate(()=>{const a=__f.slice(5).sort((x,y)=>x-y);return{n:a.length,avg:a.reduce((s,v)=>s+v,0)/a.length,p95:a[Math.floor(a.length*.95)],max:a[a.length-1]}});
   console.log('INFO 4x throttle wall frames',JSON.stringify({n:f.n,avg:+f.avg.toFixed(1),p95:+f.p95.toFixed(1),max:+f.max.toFixed(1)}));
   ok(f.p95<100,'wall perf: p95 under 100ms at 4x CPU ('+f.p95.toFixed(1)+')');await t.cdp.send('Emulation.setCPUThrottlingRate',{rate:1});await t.c.close()}
 }
 await b.close();console.log(bad?'FAILED '+bad:'ALL OK');process.exit(bad?1:0)})();
