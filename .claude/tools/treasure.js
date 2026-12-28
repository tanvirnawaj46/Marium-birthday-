// Job 18: the four closing gift pages (step 13-16): intro p21 -> 3D treasure box p22 -> painting reveal p23 -> final message p24.
// usage: node .claude/tools/treasure.js [W H [outdir]]   (needs the local server on :8766, NODE_PATH=$(npm root -g))
const {chromium}=require('playwright');const {execSync}=require('child_process');const fs=require('fs');
const W=+process.argv[2]||393,H=+process.argv[3]||852,OUT=process.argv[4]||'/tmp/treasure';fs.mkdirSync(OUT,{recursive:true});
const URL=process.env.URL||'http://localhost:8766/index.html?noflow';
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const px=(file,x,y)=>JSON.parse(execSync(`python3 -c "from PIL import Image;im=Image.open('${file}').convert('RGB');print(list(im.getpixel((${x},${y}))))"`).toString());
(async()=>{
const b=await chromium.launch();
const mk=async(pre)=>{const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 await c.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>6})}); // headless reports 2 cores = "low-end" -> would skip the 3D box
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|403|Failed to load resource/.test(m.text()))er.push(m.text())});
 await p.goto(URL);await sleep(900);if(pre)await p.evaluate(pre);return {c,p,er}};
const cur=p=>p.evaluate(()=>cur);
const waitCur=async(p,n,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(await cur(p)===n)return true;await sleep(100)}return false};

// ---------- 1. journey order ----------
{const {c,p,er}=await mk();
 const f=await p.evaluate(()=>({FLOW:FLOW.slice(),n18:nextOf(18),n21:nextOf(21),n22:nextOf(22),n23:nextOf(23),n24:nextOf(24)}));
 ok(JSON.stringify(f.FLOW)==='[2,4,5,19,16,17,20,8,10,11,18,21,22,23,24]','FLOW = '+JSON.stringify(f.FLOW));
 ok(f.n18===21&&f.n21===22&&f.n22===23&&f.n23===24,'nextOf chain 18->21->22->23->24 ('+[f.n18,f.n21,f.n22,f.n23]+')');
 ok(!f.FLOW.some(n=>[0,1,3,6,7,12,14].includes(n)),'removed pages (0 1 3 6 7 12 14) are not in the journey');
 const pg=await p.evaluate(()=>[21,22,23,24].map(n=>{const e=document.querySelector('#p'+n);return !!e&&e.classList.contains('pst')&&!!e.querySelector('.edge.eT')&&!!e.querySelector('.edge.eB')}));
 ok(pg.every(Boolean),'p21..p24 exist as .pg.pst with top + bottom edge strips '+pg);
 const th=await p.evaluate(()=>[21,22,23,24].map(n=>!!THEME[n]));ok(th.every(Boolean),'THEME has 21..24');
 ok(er.length===0,'no console errors (journey) '+er.join('|'));await c.close()}

// ---------- 2. p21 intro ----------
{const {c,p,er}=await mk();
 await p.evaluate(()=>{started=true;go(21)});await sleep(1500);
 const t=await p.evaluate(()=>({on:document.querySelector('#p21')?.classList.contains('on'),h:document.querySelector('#t21h')?.textContent,t:document.querySelector('#t21t')?.textContent,cfgH:CONFIG.treasure.introHead,cfgT:CONFIG.treasure.introText,btn:document.querySelector('#g21')?.textContent,hid:document.querySelector('#g21')?.classList.contains('hid')||getComputedStyle(document.querySelector('#g21')).visibility==='hidden'||+getComputedStyle(document.querySelector('#g21')).opacity===0,dg:document.documentElement.classList.contains('dg')}));
 ok(t.on,'p21 is the current page');ok(t.h===t.cfgH&&!!t.h,'p21 head = config introHead ("'+t.h+'")');ok(t.t===t.cfgT&&!!t.t,'p21 text = config introText');
 ok(t.hid,'p21 button waits (not clickable in the first 1.5s)');ok(t.dg,'p21 scrolls the document (Safari bar collapse, dg mode)');
 await sleep(3600);await p.screenshot({path:`${OUT}/p21_${W}.png`});
 const shown=await p.evaluate(()=>{const e=document.querySelector('#g21');const s=getComputedStyle(e);return s.visibility!=='hidden'&&+s.opacity>.9&&e.getBoundingClientRect().height>=44});
 ok(shown,'p21 button visible + >=44px after ~5s');
 const bx=await p.evaluate(()=>{const r=document.querySelector('#g21').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
 await p.mouse.click(bx[0],bx[1]);ok(await waitCur(p,22,4000),'p21 button -> p22');ok(er.length===0,'no errors p21 '+er.join('|'));await c.close()}

// ---------- 3. p22 treasure box (3D) ----------
{const {c,p,er}=await mk();
 await p.evaluate(()=>{started=true;go(22)});await sleep(2200);
 const s=await p.evaluate(()=>{const cv=document.querySelector('#g3t'),w=document.querySelector('#tbx');const r=cv&&cv.getBoundingClientRect();return {cv:!!cv,nog:w&&w.classList.contains('nog3d'),w:r&&r.width,h:r&&r.height,top:r&&r.top,bot:r&&r.bottom,title:document.querySelector('#t22')?.textContent,hint:document.querySelector('#tbh')?.textContent,cfgHint:CONFIG.treasure.boxHint,cfgTitle:CONFIG.treasure.boxTitle,paint:document.querySelectorAll('#p22 .pdab').length}});
 ok(s.cv&&!s.nog,'p22 has a live 3D canvas (no fallback) w='+Math.round(s.w)+' h='+Math.round(s.h));
 ok(s.w>=200&&s.h>=200,'p22 box canvas is big enough (>=200px)');ok(s.top>=26&&s.bot<=H-26,'p22 canvas stays out of the top/bottom 26px bar strips');
 ok(s.title===s.cfgTitle,'p22 title = config boxTitle');ok(s.hint===s.cfgHint,'p22 hint = config boxHint');ok(s.paint>=4,'p22 has acrylic paint decorations ('+s.paint+')');
 await p.screenshot({path:`${OUT}/p22_idle_${W}.png`});
 const cc=await p.evaluate(()=>{const r=document.querySelector('#g3t').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.55]});
 await p.mouse.click(cc[0],cc[1]);await sleep(900);
 ok(await p.evaluate(()=>document.querySelector('#p22').classList.contains('open')),'tap on the box -> #p22.open');
 await p.screenshot({path:`${OUT}/p22_open_${W}.png`});await sleep(500);await p.screenshot({path:`${OUT}/p22_open2_${W}.png`});
 ok(await waitCur(p,23,5000),'opened box -> p23 by itself');ok(er.length===0,'no errors p22 '+er.join('|'));await c.close()}

// ---------- 3b. p22 fallback (no 3D) still opens ----------
{const {c,p,er}=await mk(()=>{CONFIG.gift3d=false});
 await p.evaluate(()=>{started=true;go(22)});await sleep(1800);
 ok(await p.evaluate(()=>document.querySelector('#tbx').classList.contains('nog3d')),'gift3d:false -> 2D box fallback');
 const cc=await p.evaluate(()=>{const r=document.querySelector('#tbx').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
 await p.mouse.click(cc[0],cc[1]);await sleep(500);
 ok(await p.evaluate(()=>document.querySelector('#p22').classList.contains('open')),'2D fallback box opens on tap');
 ok(await waitCur(p,23,5000),'2D fallback -> p23');ok(er.length===0,'no errors fallback '+er.join('|'));await c.close()}

// ---------- 4. p23 reveal, 5 photos then 4 photos ----------
for(const N of [5,4]){
 const {c,p,er}=await mk(N===4?()=>{CONFIG.treasure.photos=CONFIG.treasure.photos.slice(0,4)}:null);
 await p.evaluate(()=>{started=true;go(23)});await sleep(2600);
 const s=await p.evaluate(()=>({dots:document.querySelectorAll('#tdots .tdot').length,cap:document.querySelector('#tcp')?.textContent,cfg:CONFIG.treasure.photos[0].cap,title:document.querySelector('#t23')?.textContent,cfgT:CONFIG.treasure.revealTitle,img:(()=>{const i=document.querySelector('#tfr img');return i&&{w:i.naturalWidth,h:i.naturalHeight}})(),btnHid:(()=>{const e=document.querySelector('#g23'),s=getComputedStyle(e);return s.visibility==='hidden'||+s.opacity===0||e.classList.contains('hid')})()}));
 ok(s.dots===N,`p23 (${N} photos): ${N} paint-dab dots (${s.dots})`);ok(s.cap===s.cfg,'p23 first caption = config cap[0] ("'+s.cap+'")');ok(s.title===s.cfgT,'p23 title = config revealTitle');
 ok(!!s.img&&s.img.w>0,'p23 first photo loaded '+JSON.stringify(s.img));ok(s.btnHid,'p23 final button hidden until the last photo');
 if(N===5){await p.screenshot({path:`${OUT}/p23_1_${W}.png`})}
 // tap the frame = next photo (also auto-advance exists, tested by waiting)
 const fr=await p.evaluate(()=>{const r=document.querySelector('#tfr').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
 await p.mouse.click(fr[0],fr[1]);await sleep(1600);
 const idx=await p.evaluate(()=>[...document.querySelectorAll('#tdots .tdot')].findIndex(d=>d.classList.contains('on')));ok(idx===1,'tap on the frame -> photo 2 (active dot '+idx+')');
 const cap2=await p.evaluate(()=>document.querySelector('#tcp').textContent);ok(cap2===(await p.evaluate(()=>CONFIG.treasure.photos[1].cap)),'caption follows the photo ('+cap2+')');
 if(N===5){await p.mouse.click(fr[0],fr[1]);await sleep(1500);await p.screenshot({path:`${OUT}/p23_3_${W}.png`})}
 for(let k=(N===5?3:2);k<N;k++){await p.mouse.click(fr[0],fr[1]);await sleep(1500)}
 await sleep(1200);
 const last=await p.evaluate(()=>({idx:[...document.querySelectorAll('#tdots .tdot')].findIndex(d=>d.classList.contains('on')),vis:(()=>{const e=document.querySelector('#g23'),s=getComputedStyle(e);return s.visibility!=='hidden'&&+s.opacity>.9&&!e.classList.contains('hid')})(),txt:document.querySelector('#g23').textContent,cfg:CONFIG.treasure.revealNext}));
 ok(last.idx===N-1,'reached the last photo ('+last.idx+')');ok(last.vis&&last.txt===last.cfg,'final button appears after the last photo ("'+last.txt+'")');
 if(N===5)await p.screenshot({path:`${OUT}/p23_last_${W}.png`});
 const bb=await p.evaluate(()=>{const r=document.querySelector('#g23').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
 await p.mouse.click(bb[0],bb[1]);ok(await waitCur(p,24,4000),`p23 (${N}) button -> p24`);ok(er.length===0,'no errors p23 '+er.join('|'));await c.close()}

// ---------- 5. p24 final message ----------
{const {c,p,er}=await mk(()=>{CONFIG.treasure.finalMessage=['First line of the message.','Second line of the message.','Third line.'];CONFIG.treasure.finalSign='Test Sign'});
 await p.evaluate(()=>{started=true;go(24)});await sleep(6500);
 await p.screenshot({path:`${OUT}/p24_mid_${W}.png`}); // reveal still running (message lines appear one by one)
 await p.waitForFunction(()=>document.querySelector('#fa24')?.getBoundingClientRect().height>=44,null,{timeout:14000}).catch(()=>{}); // Start again appears only after the signature
 const s=await p.evaluate(()=>({on:document.querySelector('#p24').classList.contains('on'),head:document.querySelector('#fh24')?.textContent,name:document.querySelector('#fn24')?.textContent,cfgName:CONFIG.name,msg:[...document.querySelectorAll('#fm24 p')].map(e=>e.textContent),sign:document.querySelector('#fs24')?.textContent,wt:document.querySelector('#fw24')?.textContent,again:(()=>{const a=document.querySelector('#fa24');return a&&{t:a.textContent,h:a.getAttribute('href'),r:a.getBoundingClientRect().height}})(),ovf:document.documentElement.scrollWidth>innerWidth+1}));
 ok(s.on,'p24 is the current page');ok(s.head===(await p.evaluate(()=>CONFIG.treasure.finalHead)),'p24 head = finalHead');ok(s.name===s.cfgName,'p24 name = config name');
 ok(JSON.stringify(s.msg)===JSON.stringify(['First line of the message.','Second line of the message.','Third line.']),'p24 message = 3 paragraphs from config');
 ok(s.sign==='Test Sign','p24 signature = config finalSign ('+s.sign+')');ok(!!s.wt,'p24 "with all my love" line');
 ok(!!s.again&&s.again.r>=44&&/index\.html|^\.?\/?$/.test(s.again.h||''),'p24 start-again button >=44px, href '+(s.again&&s.again.h));ok(!s.ovf,'p24 no horizontal overflow');
 await p.screenshot({path:`${OUT}/p24_${W}.png`});
 // the end card (scroll gate): scroll up -> "THE END" card whose button says finalAgain, tapping it restarts the journey (memory book)
 const card=await p.evaluate(async()=>{scrollTo(0,9999);await new Promise(r=>setTimeout(r,900));const c=document.querySelector('.upn .upc');const k=c&&c.querySelector('.upk');const r=k&&k.getBoundingClientRect();return c&&{k:c.querySelector('small').textContent,lab:k.textContent,cfg:CONFIG.treasure.finalAgain,x:r.left+r.width/2,y:r.top+r.height/2,h:r.height,in:r.top>=0&&r.bottom<=innerHeight}});
 ok(!!card&&card.k==='THE END ♡'&&card.lab===card.cfg,'p24 end card: THE END + button = finalAgain ('+(card&&card.lab)+')');
 ok(!!card&&card.in&&card.h>=44,'p24 end card button on screen and >=44px');
 await p.screenshot({path:`${OUT}/p24_card_${W}.png`});
 if(card){await Promise.all([p.waitForURL(/memories\.html/,{timeout:8000}).catch(()=>{}),p.mouse.click(card.x,card.y)]);ok(/memories\.html\?first=1/.test(p.url()),'p24 Start again -> the memory book opening ('+p.url().replace(/^.*\//,'')+')')}
 // top/bottom 26px bar strips stay pastel (page background colour, no card / decoration painted there)
 const f=`${OUT}/p24_${W}.png`;const top=px(f,3,2),bot=px(f,3,H-3);
 ok(top[0]>240&&top[1]>215&&top[2]>225,'p24 top bar strip is pastel '+top);ok(bot[0]>235&&bot[1]>215&&bot[2]>225,'p24 bottom bar strip is pastel '+bot);
 ok(er.length===0,'no errors p24 '+er.join('|'));await c.close()}

// ---------- 5b. default config still renders (placeholder message) ----------
{const {c,p,er}=await mk();
 await p.evaluate(()=>{started=true;go(24)});await sleep(3500);
 ok((await p.evaluate(()=>document.querySelectorAll('#fm24 p').length))>=1,'p24 default placeholder message renders');ok(er.length===0,'no errors p24 default');await c.close()}

// ---------- 6. bars: new pages keep the pastel strips (p21 p22 p23) ----------
{const {c,p}=await mk();
 for(const n of [21,22,23]){await p.evaluate(n=>{started=true;go(n)},n);await sleep(1800);const f=`${OUT}/bar${n}_${W}.png`;await p.screenshot({path:f});
  const t=px(f,3,2),bm=px(f,3,H-3);ok(t[0]>240&&t[1]>215&&t[2]>225&&bm[0]>235&&bm[1]>215&&bm[2]>225,`p${n} top/bottom 26px stay pastel ${t} ${bm}`)}
 await c.close()}

await b.close();console.log(fails?`\n${fails} FAILED`:'\nALL OK');process.exit(fails?1:0)})();
