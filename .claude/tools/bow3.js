// Job 12 Step 3 (MOMENT) test for p1 "Cupid's Bow".  usage: node .claude/tools/bow3.js W H [outdir]   (server: cd repo && python3 -m http.server 8766)
// Real mouse events on #arena + the ?dbg hook window.__bow. Prints OK/FAIL lines, exit code 1 on any FAIL. Shots (device scale 2): OUT/bow3_W_<name>.png -> READ them.
// Covers: finale (hit-stop class, flash/rays/rings/orb, 2 halves, toast copy, sound order, iris starts from the heart, p3), decoy love note (text from bowNotes,
// glint, one at a time, inside the viewport, never over the big heart, removed after ~3.5s), streak help (3 misses = pulse ring + hint, 5 = #bhelp, auto-shot lands in
// the big heart and goes to p3), coach ghost (silent, draws once, cancelled by the first touch, 2nd play after ~9s, never after a touch), haptics stub (vibrate calls, off with
// haptics:false), reduced motion (no halves / rays), resize guard (scene rebuilt after a real viewport change, only while the bow is idle), no console errors.
const {chromium}=require('playwright');
const W=+process.argv[2]||393,H=+process.argv[3]||852,OUT=process.argv[4]||'/tmp/shots';
let bad=0;const ck=(ok,msg,x='')=>{console.log((ok?'OK   ':'FAIL ')+msg+(x?'  '+x:''));if(!ok)bad++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const br=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
const er=[];
const fresh=async(opts={},wait=3300,goTo=1)=>{const c=await br.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:true,isMobile:true,...opts});
 await c.addInitScript(()=>{window.__vib=[];try{Object.defineProperty(navigator,'vibrate',{value:p=>{__vib.push(p);return true},configurable:true})}catch(e){}});
 const p=await c.newPage();
 p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|googleapis|fonts/.test(m.text()))er.push('console:'+m.text())});
 await p.goto('http://localhost:8766/index.html?dbg');await sleep(700);
 await p.evaluate(()=>{started=true;window.__s=[];window.__t0=0;Object.keys(SFX).forEach(k=>{const f=SFX[k];SFX[k]=(...a)=>{__s.push(k);return f(...a)}});go(1)});
 await sleep(wait);return{c,p}};
const sx=W/2,sy=H*.84;
const drag=async(p,dx,dy,steps=14)=>{await p.mouse.move(sx,sy);await p.mouse.down();for(let i=1;i<=steps;i++)await p.mouse.move(sx+dx*i/steps,sy+Math.max(0,dy)*i/steps)};
const vec=(a,pw)=>{const d=pw*150,r=a*Math.PI/180;return[-Math.sin(r)*d,Math.cos(r)*d]};
const sfx=p=>p.evaluate(()=>__s.slice());
const shot=(p,n)=>p.screenshot({path:`${OUT}/bow3_${W}_${n}.png`});
const waitState=(p,s,t=4000)=>p.waitForFunction(s=>__bow.state()===s,s,{timeout:t}).then(()=>1,()=>0);
const rect=(p,q)=>p.evaluate(q=>{const e=document.querySelector(q);if(!e)return null;const b=e.getBoundingClientRect();return{l:b.left,t:b.top,r:b.right,b:b.bottom,cx:b.left+b.width/2,cy:b.top+b.height/2}},q);

// ---- find vectors with the debug planner (same sweep as bow.js)
let {c,p}=await fresh({},3300);
const sw=await p.evaluate(()=>{const o=[];for(let a=-45;a<=45;a++){const d=.8*150,r=a*Math.PI/180,q=__bow.plan(-Math.sin(r)*d,Math.cos(r)*d);o.push({a,raw:q.raw,hit:q.hit})}return o});
const mid=a=>a.length?a[(a.length/2)|0].a:0;
const aMain=sw.filter(r=>r.raw==='main').sort((x,y)=>Math.abs(x.a)-Math.abs(y.a))[0].a,
 aDecL=mid(sw.filter(r=>r.a<0&&r.hit==='decoy')),aDecR=mid(sw.filter(r=>r.a>0&&r.hit==='decoy')),
 aMiss=sw.find(r=>r.a<-9&&r.a>-16&&r.hit==='miss').a;
console.log(`     vectors: main ${aMain}  decoyL ${aDecL}  decoyR ${aDecR}  miss ${aMiss}`);
const sv=await p.evaluate(()=>__bow.solve());ck(sv&&sv.d<30,'solve(): the help shot passes within 30px of the big heart centre',JSON.stringify(sv));
await c.close();

// ================= 1. finale =================
({c,p}=await fresh({},3300));
const HC0=await rect(p,'.hrt.main');
await drag(p,...vec(aMain,.8));await p.mouse.up();
await p.waitForFunction(()=>__bow.state()===4,null,{timeout:4000,polling:10}).then(()=>1,()=>0);
const tHit=Date.now();
const seen={hs:0,fx:0,go:0};
// poll fast: hit-stop class, the fx container, .go
while(Date.now()-tHit<260){const r=await p.evaluate(()=>({hs:document.querySelector('#p1').classList.contains('hs'),fx:!!document.querySelector('.hrt.main .bfx'),go:!!document.querySelector('.hrt.main .bfx.go')}));if(r.hs)seen.hs=1;if(r.fx)seen.fx=1;if(r.go)seen.go=1;if(seen.go)break;await sleep(8)}
ck(seen.fx,'finale: fx container (.bfx) is built inside the big heart');
ck(seen.hs,'finale: 70ms hit-stop class (#p1.hs) was seen');
ck(seen.go,'finale: .bfx.go starts after the hit-stop');
const parts=await p.evaluate(()=>({rays:document.querySelectorAll('.bfx .brays b').length,rings:document.querySelectorAll('.bfx .brg').length,orb:!!document.querySelector('.bfx .borb'),fl:!!document.querySelector('.bfx .bfl'),hsOff:!document.querySelector('#p1').classList.contains('hs')}));
ck(parts.rays===14&&parts.rings===2&&parts.orb&&parts.fl,'finale: 14 rays + 2 rings + flash + orb',JSON.stringify(parts));
ck(parts.hsOff,'finale: hit-stop released (animations run again)');
await sleep(90);await shot(p,'impact');
await sleep(180);await shot(p,'rays');
const tx=await p.evaluate(()=>document.querySelector('#toast').textContent);
ck(/bullseye|right in the heart/.test(tx),'finale: toast copy',tx);
await p.waitForFunction(()=>document.querySelectorAll('.hrt.main .hf').length===2,null,{timeout:2000}).then(()=>ck(true,'finale: heart splits into 2 halves (.hf x2)'),()=>ck(false,'finale: heart splits into 2 halves (.hf x2)'));
await sleep(250);await shot(p,'split');
const sp=await p.evaluate(()=>{const o=document.querySelector('.hrt.main .borb');const s=document.querySelector('.hrt.main svg:not(.stk)');return{orbOn:o&&o.classList.contains('on'),svOp:s&&getComputedStyle(s).opacity,sp:document.querySelector('.hrt.main').classList.contains('sp')}});
ck(sp.orbOn&&sp.sp&&+sp.svOp===0,'finale: orb on, target hidden under the halves',JSON.stringify(sp));
await sleep(250);await shot(p,'orb');
await p.waitForFunction(()=>cur===3,null,{timeout:4000}).then(()=>ck(true,'finale: goes to the tree page (p3)'),()=>ck(false,'finale: goes to the tree page (p3)'));
const tp=await p.evaluate(()=>tapPt.slice());
ck(Math.hypot(tp[0]-HC0.cx,tp[1]-(HC0.t+(HC0.b-HC0.t)*.46))<40,'finale: the iris wipe starts from the heart',`tapPt ${tp.slice(0,2).map(Math.round)} vs heart ${Math.round(HC0.cx)},${Math.round(HC0.t+(HC0.b-HC0.t)*.46)}`);
const ss=await sfx(p),ix=n=>ss.indexOf(n);
ck(ix('thunk')>=0&&ix('burst')>ix('thunk')&&ix('perfect')>ix('burst'),'finale: sound order thunk -> burst -> perfect',ss.filter(k=>k!=='bwTick').join(','));
const vb=await p.evaluate(()=>__vib.slice());
ck(vb.length>=6&&vb.some(v=>Array.isArray(v)),'haptics: vibrate called for power ticks, shot and impact (pattern)',JSON.stringify(vb));
await c.close();

// ================= 2. decoy love notes =================
({c,p}=await fresh({},3300));
const notes=await p.evaluate(()=>__bow.notes);
await drag(p,...vec(aDecL,.8));await p.mouse.up();
await p.waitForFunction(()=>!!document.querySelector('.bnote'),null,{timeout:3000}).then(()=>1,()=>0);
await sleep(350);await shot(p,'note');
let nb=await rect(p,'.bnote'),mh=await rect(p,'.hrt.main');
ck(!!nb,'decoy: love note appears');
const nt=await p.evaluate(()=>document.querySelector('.bnote').textContent.replace(/^♡\s*/,''));
ck(nt===notes[0],'decoy: note text = bowNotes[0]',nt);
ck(nb.l>=0&&nb.r<=W,'decoy: note inside the viewport',`${Math.round(nb.l)}..${Math.round(nb.r)} of ${W}`);
ck(nb.t>=mh.b-4,'decoy: note never covers the big heart (note top >= heart bottom)',`${Math.round(nb.t)} >= ${Math.round(mh.b)}`);
ck((await sfx(p)).includes('glint')&&(await sfx(p)).includes('pop2'),'decoy: pop2 + glint played');
await waitState(p,0,3000);
// second decoy while the first note is still alive: only one note at a time, next text
await drag(p,...vec(aDecR,.8));await p.mouse.up();
await p.waitForFunction(()=>document.querySelectorAll('.hrt.gone').length>=1&&document.querySelectorAll('.bnote').length>=1,null,{timeout:3000}).then(()=>1,()=>0);
await sleep(450);
const n2=await p.evaluate(()=>[...document.querySelectorAll('.bnote')].map(e=>e.textContent.replace(/^♡\s*/,'')));
ck(n2.length===1&&n2[0]===notes[1],'decoy: only one note at a time, next line follows',JSON.stringify(n2));
nb=await rect(p,'.bnote');mh=await rect(p,'.hrt.main');
ck(nb.l>=0&&nb.r<=W&&nb.t>=mh.b-4,'decoy 2: note inside the viewport and clear of the big heart',`${Math.round(nb.l)}..${Math.round(nb.r)}  top ${Math.round(nb.t)} vs ${Math.round(mh.b)}`);
await shot(p,'note2');
await p.waitForFunction(()=>!document.querySelector('.bnote'),null,{timeout:5000}).then(()=>ck(true,'decoy: note is removed after ~3.5s'),()=>ck(false,'decoy: note is removed after ~3.5s'));
await c.close();

// ================= 3. streak help =================
({c,p}=await fresh({},3300));
ck(await p.evaluate(()=>!document.querySelector('#bhelp').classList.contains('vis')&&getComputedStyle(document.querySelector('#bhelp')).pointerEvents==='none'),'help: #bhelp hidden + not clickable at the start');
ck(await p.evaluate(()=>document.querySelector('#bhelp').textContent)==='let love aim it ♡','help: button text from config bowHelp');
await p.evaluate(()=>__bow.setMiss(2));
await drag(p,...vec(aMiss,.8));await p.mouse.up();
await waitState(p,0,4000);
ck(await p.evaluate(()=>!!document.querySelector('.hrt.main .bpr')),'3 misses: the big heart pulses a ring (.bpr)');
ck((await p.evaluate(()=>document.querySelector('#toast').textContent)).includes('golden heart'),'3 misses: toast tells her to aim for the big golden heart');
await shot(p,'pulse');
ck(await p.evaluate(()=>!document.querySelector('#bhelp').classList.contains('vis')),'3 misses: no help button yet');
await p.evaluate(()=>__bow.setMiss(4));
await sleep(900);
await drag(p,...vec(aMiss,.8));await p.mouse.up();
await waitState(p,0,4000);await sleep(800);
ck(await p.evaluate(()=>document.querySelector('#bhelp').classList.contains('vis')),'5 misses: #bhelp appears');
const hb=await rect(p,'#bhelp');ck(hb&&hb.l>=0&&hb.r<=W&&hb.b<=H-26&&hb.t>0,'help: button inside the viewport, clear of the bottom 26px',JSON.stringify(hb&&{l:Math.round(hb.l),r:Math.round(hb.r),t:Math.round(hb.t),b:Math.round(hb.b)}));
await shot(p,'help');
await p.mouse.click(hb.cx,hb.cy);
ck(await waitState(p,5,1500),'help: tap -> auto-shot (state 5, the bow draws itself)');
await sleep(300);await shot(p,'help_draw');
ck(await waitState(p,4,5000),'help: the auto-shot lands in the big heart (state 4)');
await p.waitForFunction(()=>cur===3,null,{timeout:4500}).then(()=>ck(true,'help: goes to the tree page (p3)'),()=>ck(false,'help: goes to the tree page (p3)'));
const s3=await sfx(p);ck(s3.includes('shoot')&&s3.includes('thunk'),'help: shoot + thunk played',s3.filter(k=>k!=='bwTick').join(','));
await c.close();

// ================= 4. coach ghost =================
({c,p}=await fresh({},0));
await p.waitForFunction(()=>window.__bow,null,{timeout:6000,polling:10});
const c0=Date.now();
let seenCo=0,seenPv=0,seenOn=0;
while(Date.now()-c0<4800){const r=await p.evaluate(()=>({co:__bow.co(),st:__bow.state(),on:document.querySelector('.bgh')&&document.querySelector('.bgh').classList.contains('on'),pv:getComputedStyle(document.querySelector('#pv')).display!=='none'}));if(r.co&&r.st===6)seenCo=1;if(r.on)seenOn=1;if(r.pv&&r.co)seenPv=1;if(seenCo&&seenPv&&Date.now()-c0>2400)break;await sleep(60)}
ck(seenCo&&seenOn,'coach: the ghost appears by itself (state 6, .bgh.on)');
ck(seenPv,'coach: the aim preview hearts show while the ghost draws the bow');
await shot(p,'coach');
const gr=await rect(p,'.bgh');ck(gr&&gr.l>=0&&gr.r<=W&&gr.t>0&&gr.b<=H-26,'coach: ghost inside the viewport',JSON.stringify(gr&&{l:Math.round(gr.l),t:Math.round(gr.t),b:Math.round(gr.b)}));
const sNames=(await sfx(p)).filter(k=>k!=='btn');ck(sNames.length===0,'coach: totally silent (no ticks, no shot)',sNames.join(','));
await waitState(p,0,4000);
ck(await p.evaluate(()=>__bow.coN())===1&&!(await sfx(p)).includes('shoot'),'coach: first play ended without a shot, bow idle again');
await waitState(p,6,12000).then(ok=>ck(ok,'coach: plays a 2nd time after ~9s of idle'));
// first touch cancels it
await sleep(300);await p.mouse.move(sx,sy);await p.mouse.down();
ck(await p.evaluate(()=>__bow.co()===0&&!document.querySelector('.bgh').classList.contains('on')&&__bow.state()===1),'coach: her first touch cancels the ghost and she takes over');
await p.mouse.up();await sleep(500);
ck(await p.evaluate(()=>__bow.coN())===2,'coach: max 2 plays');
await c.close();
// touched before it starts -> never plays
({c,p}=await fresh({},0));
await p.waitForFunction(()=>window.__bow,null,{timeout:6000,polling:10});
await sleep(300);await p.mouse.move(sx,sy);await p.mouse.down();await sleep(150);await p.mouse.up();await sleep(3500);
ck(await p.evaluate(()=>__bow.coN())===0,'coach: never plays once she has touched');
await c.close();

// ================= 5. haptics off =================
({c,p}=await fresh({},3300));
await p.evaluate(()=>{CONFIG.haptics=false;__vib.length=0});
await drag(p,...vec(aMiss,.8));await p.mouse.up();await waitState(p,0,4000);
ck((await p.evaluate(()=>__vib.length))===0,'haptics: config haptics:false = no vibration at all');
await c.close();

// ================= 6. reduced motion finale =================
({c,p}=await fresh({reducedMotion:'reduce'},3300));
await drag(p,...vec(aMain,.8));await p.mouse.up();
await waitState(p,4,4000);await sleep(900);
const rm=await p.evaluate(()=>({rays:document.querySelectorAll('.bfx .brays b').length,hf:document.querySelectorAll('.hf').length,orb:!!document.querySelector('.bfx .borb.on'),hs:document.querySelector('#p1').classList.contains('hs')}));
ck(rm.rays===0&&rm.hf===0&&rm.orb&&!rm.hs,'reduced motion: no rays / halves / hit-stop, just the orb',JSON.stringify(rm));
await p.waitForFunction(()=>cur===3,null,{timeout:4000}).then(()=>ck(true,'reduced motion: still goes to p3'),()=>ck(false,'reduced motion: still goes to p3'));
await c.close();

// ================= 7. resize robustness: a real size change re-lays the scene out once the bow is idle =================
({c,p}=await fresh({},3300));
await p.mouse.move(sx,sy);await p.mouse.down();await p.mouse.up();await sleep(500);   // a touch: the coach ghost is out of the way (it would delay the rebuild)
const geo=()=>p.evaluate(()=>{const R=e=>{const b=e.getBoundingClientRect();return[b.left,b.top,b.right,b.bottom]},b=window.__bow,pl=b.plan(0,120);return{w:b.w,h:b.h,bow:R(document.querySelector('#bwL')),hearts:[...document.querySelectorAll('.hrt')].map(e=>R(e)),iw:innerWidth,ih:innerHeight,raw:pl.raw}});
await p.setViewportSize({width:W,height:H-70});await sleep(900);
let g=await geo();
ck(g.h===H-70&&g.w===W,'resize: scene rebuilt for the new viewport height',`arena ${g.w}x${g.h} (viewport ${g.iw}x${g.ih})`);
ck(g.bow[3]<=g.ih-26&&g.hearts.every(r=>r[3]<=g.ih-30&&r[1]>=30&&r[0]>=0&&r[2]<=g.iw),'resize: bow + hearts inside the smaller viewport',JSON.stringify({bow:g.bow.map(Math.round),hearts:g.hearts.map(r=>r.map(Math.round))}));
ck(g.raw==='main','resize: straight shot still hits the big heart');
// busy bow: the resize waits until she lets go
await p.setViewportSize({width:W,height:H});await sleep(100);
await p.mouse.move(sx,sy);await p.mouse.down();await p.mouse.move(sx,sy+30);await sleep(700);
ck((await geo()).h===H-70,'resize: not rebuilt while the string is drawn');
await p.mouse.up();await p.waitForFunction(h=>window.__bow&&window.__bow.h===h,H,{timeout:5000}).then(()=>ck(true,'resize: rebuilt once the string springs back'),()=>ck(false,'resize: rebuilt once the string springs back'));
await c.close();

ck(er.length===0,'no console / page errors',JSON.stringify(er));
console.log(bad?`\n${bad} FAIL`:'\nALL OK');await br.close();process.exit(bad?1:0)})();
