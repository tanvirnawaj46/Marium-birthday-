// Job 21 S4: calm-motion switch + keyboard access on every game.  usage: node .claude/tools/a11y.js [W H]  (server :8766)
const {chromium}=require('playwright');const W=+process.argv[2]||393,H=+process.argv[3]||852;
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true}),p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));
const load=async()=>{await p.goto('http://localhost:8766/index.html?noflow');await sleep(900)};const at=async(n,ms=1800)=>{await p.evaluate(n=>{started=true;go(n)},n);await sleep(ms)};
const running=()=>p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getComputedTiming().iterations===Infinity&&a.effect.target&&a.effect.target.closest('.pg.on')).length);
await load();await at(16);
ok(await p.evaluate(()=>getComputedStyle(document.querySelector('#calm')).display==='none'),'calm button stays off the titled pages');
await at(3);
const k=await p.evaluate(()=>{const e=document.querySelector('#calm');if(!e)return null;const r=e.getBoundingClientRect(),m=document.querySelector('#mus').getBoundingClientRect();return {w:r.width,h:r.height,clear:r.right<=m.left||r.top>=m.bottom,pr:e.getAttribute('aria-pressed')}});
ok(k&&k.w>=44&&k.h>=44&&k.clear&&k.pr==='false','calm button, 44px, not over the music button '+JSON.stringify(k));
if(k){ok(await running()>0,'motion runs by default');await p.click('#calm');await sleep(700);
 ok(await running()===0,'calm on: no looping animation');ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.pg>.fl')).display==='none'&&getComputedStyle(document.querySelector('#fx')).display==='none'),'calm on: no floating petals / confetti');
 await at(19);await sleep(1500);ok(await running()===0,'calm stays on the next page');
 await load();ok(await p.evaluate(()=>document.querySelector('#calm').getAttribute('aria-pressed')==='true'),'calm is remembered');
 await at(3);await p.click('#calm');await at(19);ok(await running()>0,'calm off: motion is back')}
const press=async(sel,key)=>{const f=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;e.focus();return document.activeElement===e},sel);if(f)await p.keyboard.press(key);return f};
await load();
await at(19);ok(await press('#mbx','Enter'),'music box focusable');ok(await p.evaluate(()=>parseFloat(document.querySelector('#mbf').style.transform.slice(7))>0),'Enter plays a note');
await at(16);ok(await press('#lmw','ArrowRight'),'love meter focusable');ok(await p.evaluate(()=>document.querySelector('#lmv').textContent==='10%'),'arrow key moves the love meter');
await at(17);ok(await press('#gst','Enter'),'garden focusable');ok(await p.evaluate(()=>/^1 /.test(document.querySelector('#fcn').textContent)),'Enter plants a flower');
await at(20);ok(await press('#rjh .rh','Enter'),'jar heart focusable');await sleep(1600);ok(await p.evaluate(()=>document.querySelector('#rjo').classList.contains('on')),'Enter opens the reason');
 await p.keyboard.press('Escape');await sleep(1500);ok(await p.evaluate(()=>!document.querySelector('#rjo').classList.contains('on')),'Escape closes it');
await at(18);const lit=()=>p.evaluate(()=>document.querySelectorAll('#cst .on').length),was=await lit();ok(await press('#cst','Enter'),'stars focusable');await p.keyboard.press('Enter');await sleep(300);ok(await lit()>was,'Enter connects a star');
await at(18);ok(await p.evaluate(()=>[...document.querySelectorAll('.cstar')].every(e=>{const r=e.getBoundingClientRect();return r.top>0&&r.bottom<innerHeight-30&&r.left>0&&r.right<innerWidth})),'all stars on screen');
ok(!er.length,'no errors '+er.join('|'));await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
