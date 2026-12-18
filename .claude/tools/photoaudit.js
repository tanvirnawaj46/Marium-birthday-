// Photo audit: how do REAL-looking pictures (see photofix.py) look in the memory book, the album (p7), the heart wall (p14) and the viewer?
// usage: node photoaudit.js SET [W H]   SET = land | port | selfie | mixed  (needs /tmp/aud/set_SET from photofix.py; copies the repo to /tmp/aud/site_SET and serves it on :8767)
// Shots: /tmp/aud/shots/SET_W_{mem,alb1..,wall,view}.png
const {chromium}=require('playwright');const fs=require('fs'),cp=require('child_process');
const SET=process.argv[2]||'mixed',W=+process.argv[3]||393,H=+process.argv[4]||852;
const R=process.cwd(),SITE='/tmp/aud/site_'+SET;
cp.execSync(`rm -rf ${SITE} && mkdir -p ${SITE} && cd ${R} && tar cf - --exclude=.git --exclude=assets/birthday.mp4 --exclude=assets/music.mp3 . | (cd ${SITE} && tar xf -) && cp -r /tmp/aud/set_${SET}/album/* ${SITE}/assets/album/ && cp -r /tmp/aud/set_${SET}/pink/* ${SITE}/assets/pink/`);
fs.mkdirSync('/tmp/aud/shots',{recursive:true});
let srv;try{cp.execSync('curl -s -o /dev/null http://localhost:8767/');}catch(e){srv=cp.spawn('python3',['-m','http.server','8767'],{cwd:'/tmp/aud',stdio:'ignore',detached:true});srv.unref();cp.execSync('sleep 1.5')}
(async()=>{const b=await chromium.launch();const U='http://localhost:8767/site_'+SET;
const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:true,isMobile:true});const p=await c.newPage();
const er=[];p.on('pageerror',e=>er.push(e.message));
// ---- memory book
await p.goto(U+'/memories.html');await p.waitForTimeout(800);await p.click('#go');await p.waitForTimeout(2600);
const Hh=await p.evaluate(()=>document.documentElement.scrollHeight);
for(let y=0;y<=Hh;y+=350){await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await p.waitForTimeout(260)}
await p.waitForTimeout(2200);
const info=await p.evaluate(()=>[...document.querySelectorAll('img[data-i]')].map(i=>{const r=i.closest('.ph,.bg').getBoundingClientRect();return [i.dataset.i,i.naturalWidth+'x'+i.naturalHeight,Math.round(r.width)+'x'+Math.round(r.height),(r.width/r.height).toFixed(2)]}));
console.log('memory book frames [idx, photo, frame, frame ar]:',JSON.stringify(info));
await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(600);
await p.screenshot({path:`/tmp/aud/shots/${SET}_${W}_mem.png`,fullPage:true});
// ---- main site: album + wall
const q=await c.newPage();q.on('pageerror',e=>er.push(e.message));
await q.goto(U+'/index.html?noflow');await q.waitForTimeout(900);
await q.evaluate(()=>{started=true;go(7)});await q.waitForTimeout(1800);
await q.click('#aop');await q.waitForTimeout(2600);
for(let i=1;i<=6;i++){await q.waitForTimeout(1300);await q.screenshot({path:`/tmp/aud/shots/${SET}_${W}_alb${i}.png`});await q.click('#anx').catch(()=>{});}
await q.evaluate(()=>{go(14)});await q.waitForTimeout(7500);
await q.screenshot({path:`/tmp/aud/shots/${SET}_${W}_wall.png`});
// viewer from the wall: tap the first tile
const t=await q.evaluate(()=>{const e=document.querySelector('#p14 .wt, #p14 [data-i]');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
if(t){await q.touchscreen.tap(t[0],t[1]);await q.waitForTimeout(1600);await q.screenshot({path:`/tmp/aud/shots/${SET}_${W}_view.png`})}
console.log('errors',er.filter(e=>!/ERR_|googleapis|gstatic/.test(e)));
await b.close();process.exit(0)})();
