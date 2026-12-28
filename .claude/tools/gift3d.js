// Test for the 3D gift on the intro page (Job 17 S1, module gift3d.js + wiring in main.js init[0]).
// usage: NODE_PATH=$(npm root -g) node .claude/tools/gift3d.js [W H] [outdir]      (server on :8766, env URL overrides the page)
// Contract it checks: #g3d canvas renders a real picture inside the page (never in the 26px bar strips), idle sway runs (not under reduced motion),
// mouse drag AND real touch drag turn it, tap = lid pops then settles, WebGL missing / script missing / context lost -> static SVG gift (.g2d, .gift.nog3d),
// leaving p0 frees the GL context, no page errors, frame times under 4x CPU throttle, tap on the gift is silent + changes no page.
const {chromium}=require('playwright');const sharp=require('sharp');const fs=require('fs');
const W=+process.argv[2]||393,H=+process.argv[3]||852,OUT=process.argv[4]||'/tmp/gift3d_shots';fs.mkdirSync(OUT,{recursive:true});
const URL=process.env.URL||'http://localhost:8766/index.html?noflow&p=0'; // p0 is no longer in the journey: open it directly
const res=[];const ok=(n,c,d)=>{res.push({n,ok:!!c});console.log((c?'OK   ':'FAIL ')+n+(d?'   '+d:''))};
const raw=async buf=>sharp(buf).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const diff=(a,b,th=36)=>{let n=0;for(let i=0;i<a.data.length;i+=4){if(Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2])>th)n++}return n};
const IGNORE=/fonts\.g|ERR_|403|Failed to load resource/;
let browser;
async function open(ctxOpts,init,route){
 const ctx=await browser.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:true,isMobile:true,...ctxOpts});
 await ctx.addInitScript("Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>6})"); // headless sandbox reports 2 cores = 'low-end' path; iPhones report 6
 if(init)await ctx.addInitScript(init);if(route)await ctx.route(route,r=>r.abort());
 const page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!IGNORE.test(m.text()))errs.push(m.text())});
 await page.goto(URL,{waitUntil:'domcontentloaded'});await page.waitForTimeout(2400);return {ctx,page,errs};
}
const rect=p=>p.evaluate(()=>{const c=document.querySelector('#g3d');if(!c)return null;const r=c.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
const clipOf=r=>({x:Math.max(0,r.x),y:Math.max(0,r.y),width:Math.min(W-Math.max(0,r.x),r.w),height:Math.min(H-Math.max(0,r.y),r.h)});
const shot=async(p,r)=>raw(await p.screenshot({clip:clipOf(r)}));
// pixels that belong to the gift = canvas visible vs hidden (page must be static: reduced motion)
async function giftMask(p,r){const a=await shot(p,r);await p.evaluate(()=>{document.querySelector('#g3d').style.visibility='hidden'});const b=await shot(p,r);await p.evaluate(()=>{document.querySelector('#g3d').style.visibility=''});
 let n=0,x0=1e9,y0=1e9,x1=-1,y1=-1,sx=0;const w=a.info.width;for(let i=0;i<a.data.length;i+=4){if(Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2])>30){const k=i/4,x=k%w,y=(k/w)|0;n++;sx+=x;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
 return {n,area:w*a.info.height,w,h:a.info.height,bbox:[x0,y0,x1,y1],cx:n?sx/n/w:0}}
const touch=async(cdp,type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x,y,id:1}]});

(async()=>{
 browser=await chromium.launch();

 // ---------- A. reduced motion = fully static pose, deterministic ----------
 {const {ctx,page,errs}=await open({reducedMotion:'reduce'});
  const hasFactory=await page.evaluate(()=>typeof window.Gift3D);ok('gift3d.js loaded (window.Gift3D)',hasFactory==='function',hasFactory);
  const r=await rect(page);ok('#g3d canvas exists inside #p0 .gift',!!r&&await page.evaluate(()=>!!document.querySelector('#p0 .gift #g3d')));
  if(r){
   ok('canvas lies inside the page, clear of the 26px bar strips',r.y>=30&&r.y+r.h<=H-30&&r.x>=0&&r.x+r.w<=W,JSON.stringify(r));
   ok('canvas is not collapsed (>=140x130 css px)',r.w>=140&&r.h>=130);
   ok('gift is NOT showing the fallback while WebGL works',await page.evaluate(()=>!document.querySelector('#p0 .gift').classList.contains('nog3d')));
   const m=await giftMask(page,r);const frac=m.n/m.area;
   ok('canvas renders a real picture (8%..85% of its pixels)',frac>.08&&frac<.85,'coverage '+(frac*100).toFixed(1)+'%');
   ok('picture is centred horizontally',m.cx>.38&&m.cx<.62,'cx '+m.cx.toFixed(2));
   ok('picture stays inside the canvas (no clipping at the edges)',m.bbox[0]>2&&m.bbox[2]<m.w-3&&m.bbox[1]>2&&m.bbox[3]<m.h-3,'bbox '+m.bbox.join(','));
   const s1=await shot(page,r);await page.waitForTimeout(600);const s2=await shot(page,r);
   ok('reduced motion: idle pose is static (no sway)',diff(s1,s2)<s1.info.width*s1.info.height*.001,'diff '+diff(s1,s2));
   fs.writeFileSync(OUT+'/idle_'+W+'.png',await page.screenshot({clip:clipOf(r)}));
   // mouse drag
   const cx=r.x+r.w/2,cy=r.y+r.h/2;const before=await shot(page,r);
   await page.mouse.move(cx-30,cy);await page.mouse.down();for(let i=1;i<=8;i++){await page.mouse.move(cx-30+i*9,cy+i*1.5);await page.waitForTimeout(16)}await page.mouse.up();await page.waitForTimeout(180);
   const after=await shot(page,r);ok('mouse drag turns the gift',diff(before,after)>after.info.width*after.info.height*.02,'diff '+(diff(before,after)/(after.info.width*after.info.height)*100).toFixed(1)+'%');
   fs.writeFileSync(OUT+'/drag_'+W+'.png',await page.screenshot({clip:clipOf(r)}));
   await page.waitForTimeout(4200); // eases back to the idle pose
   const back=await shot(page,r);ok('after a drag it eases back to the idle pose',diff(before,back)<back.info.width*back.info.height*.01,'diff '+(diff(before,back)/(back.info.width*back.info.height)*100).toFixed(2)+'%');
   // real touch drag
   const cdp=await ctx.newCDPSession(page);await touch(cdp,'touchStart',cx-30,cy);for(let i=1;i<=8;i++){await touch(cdp,'touchMove',cx-30+i*9,cy+i);await page.waitForTimeout(16)}await touch(cdp,'touchEnd');await page.waitForTimeout(180);
   const afterT=await shot(page,r);ok('real touch drag turns the gift',diff(back,afterT)>afterT.info.width*afterT.info.height*.02,'diff '+(diff(back,afterT)/(afterT.info.width*afterT.info.height)*100).toFixed(1)+'%');
   ok('touch drag did not change the page or start anything',await page.evaluate(()=>document.querySelector('#p0').classList.contains('on')&&!document.querySelector('#p1').classList.contains('on')));
   await page.waitForTimeout(4200);
   // tap = lid pops, then settles
   const rest=await shot(page,r);await page.mouse.click(cx,cy);await page.waitForTimeout(170);const pop=await shot(page,r);
   ok('tap makes the lid pop',diff(rest,pop)>pop.info.width*pop.info.height*.01,'diff '+(diff(rest,pop)/(pop.info.width*pop.info.height)*100).toFixed(1)+'%');
   fs.writeFileSync(OUT+'/tap_'+W+'.png',await page.screenshot({clip:clipOf(r)}));
   await page.waitForTimeout(2600);const settled=await shot(page,r);ok('after the pop it settles back',diff(rest,settled)<settled.info.width*settled.info.height*.01,'diff '+(diff(rest,settled)/(settled.info.width*settled.info.height)*100).toFixed(2)+'%');
   ok('tap on the gift changes no page',await page.evaluate(()=>document.querySelector('#p0').classList.contains('on')&&!document.querySelector('#p1').classList.contains('on')));
  }
  ok('no page errors (reduced motion run)',errs.length===0,errs.join(' | ').slice(0,200));await ctx.close()}

 // ---------- B. normal motion: idle sway, lifecycle, perf, full page shot ----------
 {const {ctx,page,errs}=await open({});const r=await rect(page);
  if(r){const a=await shot(page,r);await page.waitForTimeout(700);const b=await shot(page,r);ok('idle sway runs (picture changes over time)',diff(a,b)>a.info.width*a.info.height*.003,'diff '+(diff(a,b)/(a.info.width*a.info.height)*100).toFixed(2)+'%');
   fs.writeFileSync(OUT+'/page_'+W+'.png',await page.screenshot());
   // perf under 4x CPU throttle (software GL here, a phone GPU is far faster)
   const cdp=await ctx.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});await page.waitForTimeout(1500);
   const st=await page.evaluate(()=>new Promise(res=>{const d=[];let l=performance.now();const t0=l;function f(n){d.push(n-l);l=n;if(n-t0<2200)requestAnimationFrame(f);else{d.sort((x,y)=>x-y);res({avg:d.reduce((x,y)=>x+y,0)/d.length,p95:d[Math.floor(d.length*.95)],n:d.length})}}requestAnimationFrame(f)}));
   ok('frame times with the gift under 4x CPU throttle (avg<52ms, p95<95ms; software GL, ~2x a phone)',st.avg<52&&st.p95<95,'avg '+st.avg.toFixed(1)+' p95 '+st.p95.toFixed(1)+' frames '+st.n);
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
   // lifecycle: the GL context is released after leaving p0
   await page.evaluate(()=>{window.__gl=document.querySelector('#g3d').getContext('webgl')});
   ok('GL context alive while p0 is open',await page.evaluate(()=>!!window.__gl&&!window.__gl.isContextLost()));
   await page.evaluate(()=>go(1));await page.waitForTimeout(2200);
   ok('leaving p0 frees the GL context (no hidden render loop)',await page.evaluate(()=>window.__gl.isContextLost()));
  }
  ok('no page errors (normal run)',errs.length===0,errs.join(' | ').slice(0,200));await ctx.close()}

 // ---------- C. fallbacks ----------
 const svgShown=p=>p.evaluate(()=>{const g=document.querySelector('#p0 .gift'),s=g&&g.querySelector('.g2d'),c=g&&g.querySelector('#g3d');if(!g||!s)return {svg:false};const rs=s.getBoundingClientRect(),cs=getComputedStyle(s),cc=c?getComputedStyle(c):null;return {svg:rs.width>60&&rs.height>60&&+cs.opacity>.9&&cs.visibility!=='hidden'&&cs.display!=='none',nog:g.classList.contains('nog3d'),canvasHidden:!c||+cc.opacity<.05||cc.display==='none'}});
 {const {ctx,page,errs}=await open({reducedMotion:'reduce'},()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){if(/webgl/i.test(t))return null;return g.call(this,t,...a)}});
  const s=await svgShown(page);ok('no WebGL: static SVG gift is shown, canvas hidden',s.svg&&s.nog&&s.canvasHidden,JSON.stringify(s));ok('no WebGL: no page errors',errs.length===0,errs.join(' | ').slice(0,200));await ctx.close()}
 {const {ctx,page,errs}=await open({reducedMotion:'reduce'},null,'**/gift3d.js*');
  const s=await svgShown(page);ok('gift3d.js missing: static SVG gift is shown',s.svg&&s.nog&&s.canvasHidden,JSON.stringify(s));ok('gift3d.js missing: no page errors',errs.length===0,errs.join(' | ').slice(0,200));await ctx.close()}
 {const {ctx,page,errs}=await open({reducedMotion:'reduce'});
  await page.evaluate(()=>{const c=document.querySelector('#g3d');const gl=c&&c.getContext('webgl');if(gl)gl.getExtension('WEBGL_lose_context').loseContext()});await page.waitForTimeout(500);
  const s=await svgShown(page);ok('GL context lost: falls back to the static SVG gift',s.svg&&s.nog&&s.canvasHidden,JSON.stringify(s));ok('GL context lost: no page errors',errs.length===0,errs.join(' | ').slice(0,200));await ctx.close()}

 await browser.close();
 const bad=res.filter(x=>!x.ok);console.log('\n'+(bad.length?'FAILED '+bad.length+' of '+res.length+':\n - '+bad.map(x=>x.n).join('\n - '):'ALL OK ('+res.length+' checks) at '+W+'x'+H));
 process.exit(bad.length?1:0);
})().catch(e=>{console.error('TEST CRASH',e);process.exit(2)});
