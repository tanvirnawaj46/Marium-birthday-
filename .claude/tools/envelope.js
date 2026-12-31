// Job 21 S3: p8 secret invitation (blush envelope, champagne seal) -> p10 letter on ivory stationery -> video.
// usage: node .claude/tools/envelope.js [W H [outdir]]  (server :8766)
const {chromium}=require('playwright');const fs=require('fs');
const W=+process.argv[2]||393,H=+process.argv[3]||852,OUT=process.argv[4]||'/tmp/envelope';fs.mkdirSync(OUT,{recursive:true});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();
for(const via of ['#g8','#env1']){
 const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true});if(process.env.FONTS_DIR)await require('./fonts')(c,process.env.FONTS_DIR);
 const p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto('http://localhost:8766/index.html?noflow');await sleep(900);
 await p.evaluate(()=>{CONFIG.letter='A short test letter.';started=true;go(8)});await sleep(1800);
 const s=await p.evaluate(()=>{const q=x=>document.querySelector(x),r=x=>q(x)&&q(x).getBoundingClientRect(),g=r('#g8'),e=r('#env1'),t=r('#h8');return {h:q('#h8').textContent,t:q('#s8').textContent,b:q('#g8')&&q('#g8').textContent,bh:g&&g.height,order:g&&t.bottom<e.top&&e.bottom<g.top&&g.bottom<=innerHeight-26,cfg:CONFIG.invite||{},seal:getComputedStyle(q('#seal s')).backgroundImage}});
 ok(s.h===s.cfg.title&&/made with all my love/.test(s.h),'invitation title: '+s.h);ok(s.t===s.cfg.text&&/waiting for you/.test(s.t),'invitation line: '+s.t);
 ok(s.b==='Open your surprise'&&s.bh>=44&&s.order,'button under the envelope, on screen: '+s.b+' '+s.bh);ok(/198, 162, 107|226, 198, 143/.test(s.seal),'champagne-gold wax seal');
 await p.screenshot({path:`${OUT}/p8_${W}.png`});
 await p.click(via,{force:true});await sleep(2000);await p.screenshot({path:`${OUT}/p8_open_${W}.png`});
 ok(await p.evaluate(()=>document.querySelector('#env1').classList.contains('run')),via+' opens the envelope');
 await p.waitForFunction(()=>cur===10,null,{timeout:8000}).catch(()=>{});ok(await p.evaluate(()=>cur===10),via+' -> the letter');
 await p.waitForSelector('#g10.show',{timeout:20000}).catch(()=>{});await sleep(1200);
 const l=await p.evaluate(()=>{const q=x=>document.querySelector(x),f=x=>getComputedStyle(q(x)).fontFamily;return {btn:q('#g10').textContent,cfg:CONFIG.letterBtn,dear:f('#ldear'),body:f('#ltxt'),italic:getComputedStyle(q('#ltxt')).fontStyle,sign:f('#lsign'),txt:q('#ltxt').textContent,r:q('#g10').getBoundingClientRect().bottom<=innerHeight-26}});
 ok(l.btn===l.cfg&&/something more/.test(l.btn),'letter button: '+l.btn);ok(/Allura/.test(l.dear)&&/Allura/.test(l.sign),'Dear + signature handwritten (Allura)');
 ok(/Cormorant/.test(l.body)&&l.italic==='italic','letter body = Cormorant italic');ok(/A short test letter\./.test(l.txt)&&l.r,'letter typed, button on screen');
 await p.screenshot({path:`${OUT}/p10_${W}.png`});
 const k=await p.evaluate(async()=>{scrollTo(0,9999);await new Promise(r=>setTimeout(r,900));const k=document.querySelector('.upn .upk'),r=k.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,lab:k.textContent}});
 ok(/something more/.test(k.lab),'end card button: '+k.lab);await p.mouse.click(k.x,k.y);await p.waitForFunction(()=>cur===11,null,{timeout:5000}).catch(()=>{});ok(await p.evaluate(()=>cur===11),'letter button -> video');
 ok(!er.length,'no errors '+er.join('|'));await c.close()}
await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
