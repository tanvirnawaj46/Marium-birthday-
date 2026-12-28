// usage: node journey.js [W H]  (server on :8766) - real start -> memory book end button -> tree page directly -> FLOW order + Up-next titles
const {chromium}=require('playwright');
(async()=>{const W=+process.argv[2]||393,H=+process.argv[3]||852;const b=await chromium.launch();const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true});const p=await c.newPage();const errs=[],bad=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(n,v)=>{console.log((v?'ok   ':'FAIL ')+n);if(!v)bad.push(n)};
await p.goto('http://localhost:8766/index.html');await p.waitForURL(/memories\.html\?first=1/,{timeout:8000});
await p.waitForTimeout(800);await p.locator('#open button, #open [role=button]').first().click();await p.waitForTimeout(2500);
await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(2500);
await Promise.all([p.waitForURL(/index\.html\?game=1/,{timeout:8000}),p.locator('#cont').click()]);await p.waitForTimeout(2500);
const s=await p.evaluate(()=>({cur,on:[...document.querySelectorAll('.pg.on')].map(e=>e.id).join(),rg:!document.querySelector('#rg').hidden,flow:FLOW.join(),nxt:FLOW.map((n,i)=>[n,FLOW[i+1],NXT[n]])}));
ok('tree page opens straight away (cur='+s.cur+', on='+s.on+')',s.cur===3&&s.on==='p3');ok('no welcome screen in between',!s.rg);
ok('journey order '+s.flow,s.flow==='3,2,4,5,19,16,17,20,8,10,11,18,21,22,23,24');
const T=Object.fromEntries(s.nxt.map(a=>[a[0],a[2]]));ok('p19 card names the love meter: '+T[19],/serious question/i.test(T[19]));ok('p16 card names the garden: '+T[16],/planted/i.test(T[16]));
await p.screenshot({path:(process.env.OUT||'/tmp')+'/journey_tree_'+W+'.png'});
await p.touchscreen.tap(W/2,H*.3);await p.waitForTimeout(600);ok('first touch on the tree starts the music',await p.evaluate(()=>started===true));
await p.evaluate(()=>document.querySelector('#g3').click());await p.waitForTimeout(2000);ok('Keep going on the tree opens the wish page',await p.evaluate(()=>cur===2));
ok('no page errors '+JSON.stringify(errs),!errs.length);await b.close();console.log(bad.length?'FAILED '+bad.length:'ALL OK');process.exit(bad.length?1:0)})();
