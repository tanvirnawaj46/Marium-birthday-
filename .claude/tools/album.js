// Job 13 test tool: node album.js W H [outdir] [sections]    (sections: viewer, album, wall ; default = all that exist)
// Needs the local server (see README). Uses REAL touches (CDP) for swipes. Prints PASS/FAIL lines and ends with ALL OK or FAILED.
const {chromium}=require('playwright');const fs=require('fs');
const W=+process.argv[2]||393,H=+process.argv[3]||852,OUT=process.argv[4]||'/tmp/shots',SEC=(process.argv[5]||'viewer,album,wall').split(',');
fs.mkdirSync(OUT,{recursive:true});
const URL=process.env.URL||'http://localhost:8766/index.html';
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
 await b.close();console.log(bad?'FAILED '+bad:'ALL OK');process.exit(bad?1:0)})();
