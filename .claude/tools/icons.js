// Generates the favicon / Home Screen icons (text-free glossy heart on the pastel gradient) -> assets/icons/
// usage: NODE_PATH=$(npm root -g) node .claude/tools/icons.js     (needs playwright + sharp; no network)
const {chromium}=require('playwright');const sharp=require('sharp');const fs=require('fs');const path=require('path');
const out=path.join(__dirname,'..','..','assets','icons');fs.mkdirSync(out,{recursive:true});
const HEART='M50 88C22 66 4 48 4 28C4 13 15 4 28 4C38 4 46 9 50 18C54 9 62 4 72 4C85 4 96 13 96 28C96 48 78 66 50 88Z';
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>
<linearGradient id="bg" x1="0" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="#fde9f5"/><stop offset=".55" stop-color="#f6c9e6"/><stop offset="1" stop-color="#d7c1f6"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".4" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="hr" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#ff93bc"/><stop offset=".5" stop-color="#e2437f"/><stop offset="1" stop-color="#a31a5c"/></linearGradient>
<radialGradient id="gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#f2b13a"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#bg)"/><circle cx="256" cy="226" r="210" fill="url(#glow)"/>
<ellipse cx="256" cy="436" rx="112" ry="15" fill="#8f2a74" opacity=".16"/>
<g transform="translate(256 252) scale(3.5) translate(-50 -46)"><path d="${HEART}" fill="url(#hr)"/>
<path d="M20 22C20 15 26 11 32 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>
<ellipse cx="30" cy="26" rx="9" ry="5.5" transform="rotate(-38 30 26)" fill="url(#gl)" opacity=".8"/></g>
<path d="M404 98l9 27 27 9-27 9-9 27-9-27-27-9 27-9z" fill="url(#gd)"/><path d="M110 368l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill="#fff" opacity=".9"/></svg>`;
(async()=>{
 fs.writeFileSync(path.join(out,'icon.svg'),svg);
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:512,height:512}});
 await p.setContent(`<body style="margin:0;background:#fff">${svg}</body>`);const buf=await p.screenshot({clip:{x:0,y:0,width:512,height:512}});await b.close();
 for(const [n,s] of [['icon-512.png',512],['icon-192.png',192],['icon-180.png',180],['favicon-32.png',32]])await sharp(buf).resize(s,s).png({compressionLevel:9}).toFile(path.join(out,n));
 for(const f of fs.readdirSync(out))console.log(f,fs.statSync(path.join(out,f)).size+'B');
})();
