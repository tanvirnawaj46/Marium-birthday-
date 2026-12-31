// Job 21: the gift finale. p21 "Wait..." -> p22 3D box -> p25 art studio -> p23 one gift at a time -> p26 the whole collection -> p24 birthday reveal.
// usage: node .claude/tools/treasure.js [W H [outdir]]   (needs the local server on :8766, NODE_PATH=$(npm root -g))
const {chromium}=require('playwright');const {execSync}=require('child_process');const fs=require('fs');
const W=+process.argv[2]||393,H=+process.argv[3]||852,OUT=process.argv[4]||'/tmp/treasure';fs.mkdirSync(OUT,{recursive:true});
const URL_=process.env.URL||'http://localhost:8766/index.html?noflow';
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const px=(file,x,y)=>JSON.parse(execSync(`python3 -c "from PIL import Image;im=Image.open('${file}').convert('RGB');print(list(im.getpixel((${x},${y}))))"`).toString());
const CONFIRMED=['Mont Marte Acrylic Paint Collection','Keep Smiling Artist Brush','Palette Knife','Gloss Medium'];
(async()=>{
const b=await chromium.launch();
const mk=async(pre)=>{const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 if(process.env.FONTS_DIR)await require('./fonts')(c,process.env.FONTS_DIR);
 await c.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>6})}); // headless reports 2 cores = "low-end" -> would skip the 3D box
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|403|404|Failed to load resource/.test(m.text()))er.push(m.text())});
 await p.goto(URL_);await sleep(900);if(pre)await p.evaluate(pre);return {c,p,er}};
const cur=p=>p.evaluate(()=>cur);
const waitCur=async(p,n,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(await cur(p)===n)return true;await sleep(100)}return false};
const center=(p,sel)=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},sel);
const click=async(p,sel)=>{const [x,y]=await center(p,sel);await p.mouse.click(x,y)};
const visible=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>.9&&r.width>0},sel);

// ---------- 1. journey order + default inventory ----------
{const {c,p,er}=await mk();
 const f=await p.evaluate(()=>({FLOW:FLOW.slice(),gifts:(CONFIG.treasure.gifts||[]).map(g=>({id:g.id,name:g.name,show:g.show!==false,text:g.text,photo:g.photo})),th:[21,22,23,24,25,26].map(n=>!!THEME[n]),edges:[21,22,23,24,25,26].map(n=>{const e=document.querySelector('#p'+n);return !!e&&e.classList.contains('pst')&&!!e.querySelector('.edge.eT')&&!!e.querySelector('.edge.eB')})}));
 ok(JSON.stringify(f.FLOW)==='[3,2,4,5,19,16,17,20,8,10,11,18,21,22,25,23,26,24]','FLOW = '+JSON.stringify(f.FLOW));
 ok(f.th.every(Boolean),'THEME has 21..26 '+f.th);ok(f.edges.every(Boolean),'p21..p26 are pastel pages with top+bottom edge strips '+f.edges);
 ok(JSON.stringify(f.gifts.filter(g=>g.show).map(g=>g.name))===JSON.stringify(CONFIRMED),'default shown gifts = the 4 confirmed ones ('+f.gifts.filter(g=>g.show).map(g=>g.name).join(' | ')+')');
 ok(f.gifts.some(g=>!g.show&&/Mixing Palette/.test(g.name))&&f.gifts.some(g=>!g.show&&/Brush Washer/.test(g.name))&&f.gifts.some(g=>!g.show&&/Varnish/.test(g.name)),'optional gifts listed but hidden until he confirms');
 ok(f.gifts.every(g=>g.id&&g.name&&g.text&&g.photo),'every gift has id, name, text, photo');
 ok(er.length===0,'no console errors (load) '+er.join('|'));await c.close()}

// ---------- 2. p22 box opens into the art studio ----------
{const {c,p,er}=await mk();
 await p.evaluate(()=>{started=true;go(22)});await sleep(2200);
 const cc=await p.evaluate(()=>{const r=document.querySelector('#g3t').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.55]});
 await p.mouse.click(cc[0],cc[1]);ok(await waitCur(p,25,6000),'opened box -> art studio p25 (cur='+(await cur(p))+')');ok(er.length===0,'no errors p22 '+er.join('|'));await c.close()}

// ---------- 3. p25 art studio ----------
{const {c,p,er}=await mk();
 await p.evaluate(()=>{started=true;go(25)});await sleep(4200);
 const s=await p.evaluate(()=>({on:document.querySelector('#p25')?.classList.contains('on'),h:document.querySelector('#t25')?.textContent,t:document.querySelector('#s25')?.textContent,cfgH:CONFIG.treasure.studioTitle,cfgT:CONFIG.treasure.studioText,cfgB:CONFIG.treasure.studioBtn,b:document.querySelector('#g25')?.textContent,strokes:[...document.querySelectorAll('#p25 img.stroke')].filter(i=>i.complete&&i.naturalWidth>0).length}));
 ok(s.on,'p25 is current');ok(s.h&&s.h===s.cfgH,'p25 title = config studioTitle ("'+s.h+'")');ok(s.t&&s.t===s.cfgT,'p25 text = config studioText');
 ok(s.strokes>=3,'p25 paints at least 3 brush strokes ('+s.strokes+')');ok(s.b===s.cfgB&&await visible(p,'#g25'),'p25 button visible: "'+s.b+'"');
 await p.screenshot({path:`${OUT}/p25_${W}.png`});
 await click(p,'#g25');ok(await waitCur(p,23,5000),'p25 button -> p23');ok(er.length===0,'no errors p25 '+er.join('|'));await c.close()}

// ---------- 4. p23 one gift at a time (4 confirmed, then 5 with an optional one switched on) ----------
const state=p=>p.evaluate(()=>{const im=document.querySelector('#tfr img.tim');const r=im&&im.getBoundingClientRect();return {count:document.querySelector('#t23')?.textContent,no:document.querySelector('#gno')?.textContent,name:document.querySelector('#gnm')?.textContent,text:document.querySelector('#gtx')?.textContent,
  dots:document.querySelectorAll('#tdots .tdot').length,on:[...document.querySelectorAll('#tdots .tdot')].findIndex(d=>d.classList.contains('on')),img:im&&{nw:im.naturalWidth,nh:im.naturalHeight,w:r.width,h:r.height,fit:getComputedStyle(im).objectFit}}});
for(const N of [4,5]){
 const {c,p,er}=await mk(N===5?()=>{CONFIG.treasure.gifts.find(g=>g.id==='palette').show=true}:null);
 await p.evaluate(()=>{started=true;go(23)});await sleep(2600);
 const want=await p.evaluate(()=>CONFIG.treasure.gifts.filter(g=>g.show!==false));
 let s=await state(p);
 ok(s.dots===N,`p23 (${N}): ${N} progress dabs (${s.dots})`);ok(s.count===`Gift 1 of ${N}`,`p23 counter "${s.count}"`);ok(s.no==='01','p23 number 01 ("'+s.no+'")');
 ok(s.name===want[0].name&&s.text===want[0].text,'p23 first gift name + line from config ("'+s.name+'")');
 ok(!!s.img&&s.img.nw>0,'p23 first photo loaded');
 ok(!!s.img&&(s.img.fit==='contain'||Math.abs(s.img.w/s.img.h-s.img.nw/s.img.nh)<.03),'p23 photo is shown whole (not cut) '+JSON.stringify(s.img));
 ok(await visible(p,'#g23n')&&!(await visible(p,'#g23')),'p23 shows "Next gift", not the last button yet');
 if(N===4){await p.screenshot({path:`${OUT}/p23_1_${W}.png`});
  // the photo opens the full-screen viewer
  await click(p,'#tfr .tsl:last-child .tpic');await sleep(900);ok(await p.evaluate(()=>LB.isOn()),'p23 tap on the photo -> full screen viewer');
  await p.screenshot({path:`${OUT}/p23_viewer_${W}.png`});await p.keyboard.press('Escape');await sleep(700);ok(!(await p.evaluate(()=>LB.isOn())),'viewer closes')}
 for(let k=1;k<N;k++){await click(p,'#g23n');await sleep(1300);s=await state(p);
  ok(s.on===k&&s.no===String(k+1).padStart(2,'0')&&s.name===want[k].name&&s.text===want[k].text,`p23 Next gift -> ${k+1}: ${s.name}`)}
 await sleep(900);
 ok(!(await visible(p,'#g23n'))&&await visible(p,'#g23'),'p23 last gift: the collection button replaces Next gift');
 ok((await p.evaluate(()=>document.querySelector('#g23').textContent))===(await p.evaluate(()=>CONFIG.treasure.lastGift)),'p23 last button text = config lastGift');
 if(N===4){await p.screenshot({path:`${OUT}/p23_last_${W}.png`});
  // swipe back to the previous gift
  const [x,y]=await center(p,'#tfr');await p.mouse.move(x-60,y);await p.mouse.down();await p.mouse.move(x+60,y,{steps:6});await p.mouse.up();await sleep(1200);
  ok((await state(p)).on===N-2,'p23 swipe right -> previous gift');await click(p,'#g23n');await sleep(1200)}
 await click(p,'#g23');ok(await waitCur(p,26,5000),`p23 (${N}) -> collection p26`);ok(er.length===0,'no errors p23 '+er.join('|'));await c.close()}

// ---------- 4b. a missing photo does not break the reveal; an empty list still lets her continue ----------
{const {c,p,er}=await mk(()=>{CONFIG.treasure.gifts=CONFIG.treasure.gifts.map((g,i)=>i===1?Object.assign({},g,{photo:'assets/treasure/not-here.jpg'}):g)});
 await p.evaluate(()=>{started=true;go(23)});await sleep(2600);await click(p,'#g23n');await sleep(1500);
 const s=await p.evaluate(()=>({dots:document.querySelectorAll('#tdots .tdot').length,fb:!!document.querySelector('#tfr .tsl:last-child .tmiss'),broken:[...document.querySelectorAll('#tfr .tsl:last-child img')].some(i=>i.complete&&!i.naturalWidth&&i.getAttribute('src'))}));
 ok(s.dots===4&&s.fb&&!s.broken,'missing photo -> gentle card, still 4 gifts '+JSON.stringify(s));ok(er.length===0,'no errors missing photo '+er.join('|'));await c.close()}
{const {c,p,er}=await mk(()=>{CONFIG.treasure.gifts.forEach(g=>g.show=false)});
 await p.evaluate(()=>{started=true;go(23)});await sleep(2000);ok(await visible(p,'#g23'),'no gifts listed -> she can still continue');ok(er.length===0,'no errors empty list '+er.join('|'));await c.close()}

// ---------- 5. p26 the whole collection (default 4, then everything on) ----------
for(const all of [false,true]){
 const {c,p,er}=await mk(all?()=>{CONFIG.treasure.gifts.forEach(g=>g.show=true)}:null);
 await p.evaluate(()=>{started=true;go(26)});await sleep(3000);
 const N=await p.evaluate(()=>CONFIG.treasure.gifts.filter(g=>g.show!==false).length);
 const s=await p.evaluate(()=>{const cards=[...document.querySelectorAll('#cgrid .cg')],imgs=cards.map(c=>c.querySelector('img')),btn=document.querySelector('#g26').getBoundingClientRect(),g=document.querySelector('#cgrid').getBoundingClientRect(),s26=document.querySelector('#s26').getBoundingClientRect();
  return {h:document.querySelector('#t26').textContent,t:document.querySelector('#s26').textContent,cfgH:CONFIG.treasure.collectionTitle,cfgT:CONFIG.treasure.collectionText,n:cards.length,loaded:imgs.filter(i=>i&&i.naturalWidth>0).length,
   fit:imgs.every(i=>i&&getComputedStyle(i).objectFit==='contain'),inside:cards.every(c=>{const r=c.getBoundingClientRect();return r.left>=4&&r.right<=innerWidth-4&&r.top>=26&&r.bottom<=btn.top+2}),below:g.top>=s26.bottom-2,btnIn:btn.bottom<=innerHeight-26,ovf:document.documentElement.scrollWidth>innerWidth+1}});
 ok(s.h===s.cfgH&&s.t===s.cfgT,'p26 headline + line from config');ok(s.n===N&&s.loaded===N,`p26 shows all ${N} gift photos (${s.n}/${s.loaded})`);
 ok(s.fit,'p26 photos are shown whole (object-fit contain)');ok(s.below&&s.inside&&s.btnIn&&!s.ovf,`p26 (${N}) fits one screen: cards inside, above the button, no sideways scroll ${JSON.stringify({below:s.below,inside:s.inside,btnIn:s.btnIn,ovf:s.ovf})}`);
 await p.screenshot({path:`${OUT}/p26_${N}_${W}.png`});
 if(!all){await click(p,'#cgrid .cg:nth-child(2)');await sleep(900);ok(await p.evaluate(()=>LB.isOn()),'p26 tap a gift -> viewer');await p.keyboard.press('Escape');await sleep(700);
  await click(p,'#g26');ok(await waitCur(p,24,5000),'p26 button -> p24')}
 ok(er.length===0,'no errors p26 '+er.join('|'));await c.close()}

// ---------- 6. p24 birthday reveal ----------
{const {c,p,er}=await mk(()=>{CONFIG.treasure.finalMessage=['First line of the message.','Second line of the message.','Third line.'];CONFIG.treasure.finalSign='Test Sign'});
 await p.evaluate(()=>{started=true;go(24)});await sleep(3000);await p.screenshot({path:`${OUT}/p24_mid_${W}.png`});
 await p.waitForFunction(()=>{const a=document.querySelector('.upn .upc'),s=document.querySelector('#fs24');return s&&+getComputedStyle(s).opacity>.9&&a},null,{timeout:16000}).catch(()=>{});await sleep(1200);
 const s=await p.evaluate(()=>({head:document.querySelector('#fh24')?.textContent,cfgHead:CONFIG.treasure.finalHead,sub:document.querySelector('#fsub24')?.textContent,cfgSub:CONFIG.treasure.finalSub,msg:[...document.querySelectorAll('#fm24 p')].map(e=>e.textContent),wt:document.querySelector('#fw24')?.textContent,sign:document.querySelector('#fs24')?.textContent,flr:[...document.querySelectorAll('#p24 img.flr')].filter(i=>i.complete&&i.naturalWidth>0).length,ovf:document.documentElement.scrollWidth>innerWidth+1}));
 ok(s.head===s.cfgHead&&/Happy Birthday, My Love\./.test(s.head),'p24 title "'+s.head+'"');ok(s.sub===s.cfgSub&&!!s.sub,'p24 supporting line');
 ok(JSON.stringify(s.msg)===JSON.stringify(['First line of the message.','Second line of the message.','Third line.']),'p24 message = 3 lines from config');
 ok(s.wt==='With all my love.'&&s.sign==='Test Sign','p24 signature "'+s.wt+'" / "'+s.sign+'"');ok(s.flr>=2,'p24 has floral details ('+s.flr+')');ok(!s.ovf,'p24 no sideways scroll');
 await p.screenshot({path:`${OUT}/p24_${W}.png`});
 const card=await p.evaluate(async()=>{scrollTo(0,9999);await new Promise(r=>setTimeout(r,900));const k=document.querySelector('.upn .upc .upk');const r=k&&k.getBoundingClientRect();return r&&{x:r.left+r.width/2,y:r.top+r.height/2,h:r.height,in:r.top>=0&&r.bottom<=innerHeight,lab:k.textContent}});
 ok(!!card&&card.in&&card.h>=44&&card.lab==='Start again','p24 end card with Start again '+JSON.stringify(card));
 if(card){await Promise.all([p.waitForURL(/memories\.html/,{timeout:8000}).catch(()=>{}),p.mouse.click(card.x,card.y)]);ok(/memories\.html\?first=1/.test(p.url()),'p24 Start again -> the opening memory book')}
 ok(er.length===0,'no errors p24 '+er.join('|'));await c.close()}

// ---------- 7. bars: every gift page keeps the pastel strips ----------
{const {c,p}=await mk();
 for(const n of [21,22,25,23,26,24]){await p.evaluate(n=>{started=true;go(n)},n);await sleep(1900);const f=`${OUT}/bar${n}_${W}.png`;await p.screenshot({path:f});
  const t=px(f,3,2),bm=px(f,3,H-3);ok(t[0]>240&&t[1]>215&&t[2]>225&&bm[0]>235&&bm[1]>215&&bm[2]>225,`p${n} top/bottom 26px stay pastel ${t} ${bm}`)}
 await c.close()}

await b.close();console.log(fails?`\n${fails} FAILED`:'\nALL OK');process.exit(fails?1:0)})();
