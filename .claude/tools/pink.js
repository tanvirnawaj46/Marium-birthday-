// Pink Elegance (memories.html) test: node .claude/tools/pink.js W H [outdir] [rm]
const {chromium}=require('playwright');
const W=+process.argv[2]||393,H=+process.argv[3]||852,OUT=process.argv[4]||'/tmp/pink',RM=process.argv[5]==='rm';
require('fs').mkdirSync(OUT,{recursive:true});
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:W,height:H},hasTouch:W<700,isMobile:W<700,deviceScaleFactor:W<700?2:1,reducedMotion:RM?'reduce':'no-preference'});
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_TUNNEL|Failed to load resource/.test(m.text()))er.push(m.text())});
let audioReq=0;p.on('request',r=>{if(/music\.mp3/.test(r.url()))audioReq++});
await p.goto('http://localhost:8766/memories.html');await p.waitForTimeout(RM?300:2600);
await p.screenshot({path:OUT+`/01_open_${W}.png`});
ok(audioReq===0,'no audio requested before a tap (no autoplay)');
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'opening: no horizontal overflow');
ok(await p.evaluate(()=>document.querySelector('#main').hasAttribute('inert')),'site inert while the opening screen is up');
await p.click('#go');await p.waitForTimeout(RM?300:700);await p.screenshot({path:OUT+`/02_transition_${W}.png`});await p.waitForTimeout(RM?200:2200);
ok(await p.evaluate(()=>document.querySelector('#open').hidden),'opening overlay removed');
ok(await p.evaluate(()=>!document.querySelector('#main').hasAttribute('inert')&&!document.documentElement.classList.contains('locked')),'site unlocked');
await p.screenshot({path:OUT+`/03_hero_${W}.png`});
// scroll through every section in steps, screenshot each section
const secs=['moments','adventures','joys','archive','final'];
for(const id of secs){
  await p.evaluate(id=>{const e=document.getElementById(id);scrollTo({top:e.offsetTop-0,behavior:'instant'})},id);await p.waitForTimeout(RM?200:700);
  const h=await p.evaluate(id=>document.getElementById(id).offsetHeight,id);
  // step through the section so every reveal fires
  for(let y=0;y<h;y+=Math.round(H*.6)){await p.evaluate(([id,y])=>{const e=document.getElementById(id);scrollTo({top:e.offsetTop+y,behavior:'instant'})},[id,y]);await p.waitForTimeout(RM?60:420)}
  await p.waitForTimeout(RM?100:1800);
}
await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(300);
// full page screenshot after reveals
await p.screenshot({path:OUT+`/04_full_${W}.png`,fullPage:true});
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal overflow after open ('+await p.evaluate(()=>document.documentElement.scrollWidth)+')');
const st=await p.evaluate(()=>({imgs:[...document.querySelectorAll('img[data-i]')].map(i=>[i.complete&&i.naturalWidth>0,i.loading]),vis:[...document.querySelectorAll('.rv,.fw,.poly,#msg')].filter(e=>!e.hidden&&!e.classList.contains('vi')).length}));
ok(st.imgs.length===15&&st.imgs.every(a=>a[0]),'15 photos loaded (WebP)');
ok(st.imgs.slice(1).every(a=>a[1]==='lazy'),'all but the hero are lazy-loaded');
ok(st.vis===0,'every reveal fired after scrolling ('+st.vis+' left)');
// lightbox
await p.evaluate(()=>{const e=document.getElementById('archive');scrollTo({top:e.offsetTop+300,behavior:'instant'})});await p.waitForTimeout(900);
const idx=await p.evaluate(()=>{const r=[...document.querySelectorAll('.poly .ph')][1];r.scrollIntoView({block:'center'});return 11});
await p.waitForTimeout(600);
await p.click('.poly:nth-of-type(2) .ph');await p.waitForTimeout(RM?200:300);await p.screenshot({path:OUT+`/05_lb_opening_${W}.png`});await p.waitForTimeout(RM?200:800);
let s=await p.evaluate(()=>__pink.state());ok(s.isOpen&&s.cur===11,'lightbox opens on the tapped photo (index '+s.cur+')');
await p.screenshot({path:OUT+`/06_lb_${W}.png`});
ok(await p.evaluate(()=>document.querySelector('#lbc').textContent.trim()==='12 / 15'),'counter shows 12 / 15');
await p.click('#lbn');await p.waitForTimeout(700);s=await p.evaluate(()=>__pink.state());ok(s.cur===12,'next button -> 13');
await p.click('#lbp');await p.waitForTimeout(700);s=await p.evaluate(()=>__pink.state());ok(s.cur===11,'previous button -> 12');
await p.keyboard.press('ArrowRight');await p.waitForTimeout(700);s=await p.evaluate(()=>__pink.state());ok(s.cur===12,'arrow key right');
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(700);
// swipe with real touch / mouse
async function swipe(dx,dy){const x0=W/2,y0=H*.45;if(W<700){const cd=await c.newCDPSession(p);const t=(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});await t('touchStart',x0,y0);for(let i=1;i<=8;i++){await t('touchMove',x0+dx*i/8,y0+dy*i/8);await p.waitForTimeout(16)}await t('touchEnd',0,0)}else{await p.mouse.move(x0,y0);await p.mouse.down();for(let i=1;i<=8;i++){await p.mouse.move(x0+dx*i/8,y0+dy*i/8);await p.waitForTimeout(16)}await p.mouse.up()}await p.waitForTimeout(700)}
await swipe(-W*.45,0);s=await p.evaluate(()=>__pink.state());ok(s.cur===12,'swipe left -> next photo ('+s.cur+')');
await swipe(W*.45,0);s=await p.evaluate(()=>__pink.state());ok(s.cur===11,'swipe right -> previous photo ('+s.cur+')');
await swipe(0,-H*.3);await p.waitForTimeout(800);s=await p.evaluate(()=>__pink.state());ok(!s.isOpen,'swipe up/down closes the viewer');
ok(await p.evaluate(()=>[...document.querySelectorAll('.ph')].every(x=>x.style.visibility==='')),'thumbnails visible again after closing');
// open from hero-sized first section photo, Esc closes
await p.evaluate(()=>{document.querySelector('.m1 .ph').scrollIntoView({block:'center'})});await p.waitForTimeout(700);
await p.click('.m1 .ph');await p.waitForTimeout(900);s=await p.evaluate(()=>__pink.state());ok(s.isOpen&&s.cur===1,'photo in Little moments opens the same viewer (index '+s.cur+')');
ok(await p.evaluate(()=>document.querySelector('#lbp').disabled===false),'prev enabled on photo 2');
await p.keyboard.press('Escape');await p.waitForTimeout(900);s=await p.evaluate(()=>__pink.state());ok(!s.isOpen,'Escape closes');
ok(await p.evaluate(()=>document.activeElement&&document.activeElement.classList.contains('ph')),'focus returns to the photo');
// first/last end controls
await p.evaluate(()=>__pink.open(0));await p.waitForTimeout(900);ok(await p.evaluate(()=>document.querySelector('#lbp').disabled),'previous disabled on first photo');
await p.evaluate(()=>{__pink.close()});await p.waitForTimeout(900);
// music: only after a tap
await p.click('#music');await p.waitForTimeout(500);
ok(audioReq>=1,'music loads only after the button is tapped');
ok(await p.evaluate(()=>document.querySelector('#music').getAttribute('aria-pressed')!==null),'music button exposes aria-pressed');
await p.click('#music');await p.waitForTimeout(300);
ok(er.length===0,'no console/page errors '+JSON.stringify(er));
await p.evaluate(()=>scrollTo({top:document.getElementById('final').offsetTop,behavior:'instant'}));await p.waitForTimeout(4200);await p.screenshot({path:OUT+`/07_final_${W}.png`});
await b.close();console.log(bad?'FAILED '+bad:'ALL OK');process.exit(bad?1:0)})();
