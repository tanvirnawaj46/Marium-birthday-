// Job 15: the memory book is part of the flow. p18 'Keep going' -> memories.html?flow=1 -> 'One more surprise' (#cont) -> index.html?back=12 -> welcome-back screen (#rg) -> tap -> p12 final card. Usage: node pinkflow.js (393 + 428). Shots /tmp/mb_end_W.png /tmp/rg_W.png /tmp/p12b_W.png
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
for(const [W,H] of [[393,852],[428,926]]){
const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await c.newPage();
const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|googleapis|gstatic|Failed to load/.test(m.text()))er.push(m.text())});
await p.goto('http://localhost:8766/index.html?noflow');await p.waitForTimeout(900);
await p.evaluate(()=>{started=true;go(18)});await p.waitForTimeout(1500);
const nt=await p.evaluate(()=>NXT[18]);
await p.evaluate(()=>{const g=document.querySelector('#g18');g.classList.remove('hid');g.style.display='';g.click()});
await p.waitForURL(/memories\.html\?flow=1/,{timeout:4000}).catch(()=>{});
console.log(W,'p18 next ->',p.url(),'| card title:',nt);
await p.waitForTimeout(800);await p.click('#go');await p.waitForTimeout(2800);
await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await p.waitForTimeout(2200);
const cont=await p.evaluate(()=>{const a=document.querySelector('#cont');const r=a.getBoundingClientRect();return {hidden:a.hidden,txt:a.textContent,href:a.getAttribute('href'),r:[r.x|0,r.y|0,r.width|0,r.height|0],vi:a.classList.contains('vi'),ih:innerHeight}});
console.log(W,'memory book end:',JSON.stringify(cont));
await p.screenshot({path:`/tmp/mb_end_${W}.png`});
await p.tap('#cont');await p.waitForURL(/index\.html\?back=12/,{timeout:4000}).catch(()=>{});await p.waitForTimeout(1500);
console.log(W,'back ->',p.url(),'rg visible:',await p.evaluate(()=>!document.querySelector('#rg').hidden));
await p.screenshot({path:`/tmp/rg_${W}.png`});
await p.tap('#rgb');await p.waitForTimeout(2500);
console.log(W,'after tap: cur=',await p.evaluate(()=>cur),'p12 on:',await p.evaluate(()=>document.querySelector('#p12').classList.contains('on')),'rg hidden:',await p.evaluate(()=>document.querySelector('#rg').hidden));
await p.waitForTimeout(6000);await p.screenshot({path:`/tmp/p12b_${W}.png`});
console.log(W,'errors',er);
await c.close()}
await b.close()})();
