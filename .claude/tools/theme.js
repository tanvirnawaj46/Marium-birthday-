// Look check for the "Pink Elegance / Art of Love" design system on every journey page.
// usage: node .claude/tools/theme.js [W H]   (server on :8766). Checks pearl ground, rosewood serif titles, rosewood DM Sans buttons,
// no emoji in page text or floating layer, matching Safari edge strips + theme-color, script font on the final page.
const {chromium}=require('playwright');
const W=+process.argv[2]||393,H=+process.argv[3]||852,URL_=process.env.URL||'http://localhost:8766/index.html?noflow';
const PEARL='rgb(255, 248, 244)',WOOD='rgb(113, 59, 74)',BOTTOM='rgb(245, 223, 227)';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true});
if(process.env.FONTS_DIR)await require('./fonts')(c,process.env.FONTS_DIR);
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL_);await p.waitForTimeout(700);
const flow=await p.evaluate(()=>FLOW);const bad=[];const fail=(n,m)=>bad.push(`p${n}: ${m}`);
const meta=await p.evaluate(()=>document.querySelector('meta[name=theme-color]').content);if(meta.toLowerCase()!=='#fff8f4')bad.push('theme-color is '+meta);
for(const n of flow){await p.evaluate(n=>{started=true;go(n)},n);await p.waitForTimeout(n===4?2600:1500);
 const r=await p.evaluate(n=>{const pg=document.querySelector('#p'+n),bgOf=e=>{if(!e)return'';const s=getComputedStyle(e),t=s.backgroundImage+' '+s.backgroundColor;return t==='none rgba(0, 0, 0, 0)'?'':t};
  const o={bg:bgOf(pg)||(document.documentElement.classList.contains('dg')?bgOf(document.querySelector('#dgbg')):'')||bgOf(document.body)||bgOf(document.documentElement),titles:[],btns:[],emoji:[],fl:[],edge:[]};
  pg.querySelectorAll('.top').forEach(t=>{const s=getComputedStyle(t);if(t.textContent.trim())o.titles.push([t.textContent.trim().slice(0,30),s.color,s.fontFamily])});
  pg.querySelectorAll('.btn').forEach(t=>{const s=getComputedStyle(t);o.btns.push([t.textContent.trim().slice(0,30),s.backgroundImage,s.fontFamily])});
  const allowed=new Set(['♡','♥','✦','✿','❚','↺','♪','✕','✧','❀','❤','️','∞']);
  const scan=root=>{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode())){const el=t.parentElement;if(!el||el.closest('script,style,svg'))continue;let h=el;while(h&&getComputedStyle(h).display!=='none')h=h.parentElement;if(h)continue;
    if(parseFloat(getComputedStyle(el).fontSize)===0)continue;for(const ch of t.textContent)if(/\p{Extended_Pictographic}/u.test(ch)&&!allowed.has(ch))o.emoji.push(ch+' in "'+t.textContent.trim().slice(0,40)+'"')}};
  scan(pg);for(const s of ['#nxd','#mus']){const e=document.querySelector(s);if(e)scan(e)}
  pg.querySelectorAll('.fl span').forEach(s=>{if(s.textContent.trim())o.fl.push(s.textContent)});
  for(const s of ['.eT','.eB']){const e=pg.querySelector(':scope>'+s)||document.querySelector(s);if(e){const x=getComputedStyle(e);o.edge.push(s+' '+x.backgroundImage+' '+x.backgroundColor)}}
  const h=document.querySelector('#fh24');o.script=n===24&&h?getComputedStyle(h).fontFamily:'';return o},n);
 if(n!==3&&!r.bg.includes(PEARL))fail(n,'ground is not pearl: '+r.bg.slice(0,90));
 for(const [tx,col,fam] of r.titles){if(col!==WOOD)fail(n,`title "${tx}" colour ${col}`);if(!/Cormorant|Galada/.test(fam))fail(n,`title "${tx}" font ${fam.slice(0,30)}`)}
 for(const [tx,bg,fam] of r.btns){if(!bg.includes(WOOD))fail(n,`button "${tx}" not rosewood`);if(!/DM Sans/.test(fam))fail(n,`button "${tx}" font ${fam.slice(0,30)}`)}
 if(r.emoji.length)fail(n,'emoji '+[...new Set(r.emoji)].slice(0,4).join(' | '));
 if(r.fl.length)fail(n,'floating layer still shows text: '+r.fl.slice(0,4).join(''));
 for(const e of r.edge){const want=e.startsWith('.eT')?PEARL:BOTTOM;if(!e.includes(want))fail(n,'edge strip '+e.slice(0,80))}
 if(n===24&&!/Allura/.test(r.script))fail(n,'final heading is not in the script font: '+r.script.slice(0,40));
}
console.log(bad.length?bad.join('\n'):'ALL OK',`\n${flow.length} pages, ${W}x${H}, errors:`,errs);await b.close();process.exit(bad.length||errs.length?1:0)})();
