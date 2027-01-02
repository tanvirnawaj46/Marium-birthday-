// Screenshots only: fonts.googleapis.com is blocked in the dev sandbox, so serve the same families from a local @fontsource install.
// setup:  cd <any dir> && npm i @fontsource/cormorant-garamond @fontsource/dm-sans @fontsource/allura @fontsource/playfair-display @fontsource/hind-siliguri @fontsource/caveat
// usage:  const fonts=require('./fonts'); await fonts(context, process.env.FONTS_DIR)   (no-op when FONTS_DIR is unset / missing)
const fs=require('fs'),path=require('path');
const FACES=[['Cormorant Garamond','cormorant-garamond',[500,600],['normal','italic']],['DM Sans','dm-sans',[400,500,600],['normal']],
 ['Allura','allura',[400],['normal']],['Caveat','caveat',[600,700],['normal']],['Playfair Display','playfair-display',[500,600],['normal','italic']],['Hind Siliguri','hind-siliguri',[400,500,600],['normal']]];
module.exports=async function(ctx,dir){const root=dir&&path.join(dir,'node_modules','@fontsource');if(!root||!fs.existsSync(root))return false;
 let css='';for(const [fam,pkg,ws,sts] of FACES)for(const w of ws)for(const st of sts)for(const sub of ['latin','latin-ext','bengali']){
  const f=`${pkg}-${sub}-${w}-${st}.woff2`;if(!fs.existsSync(path.join(root,pkg,'files',f)))continue;
  const range=sub==='bengali'?'U+0964-0965,U+0980-09FF,U+200C-200D':sub==='latin-ext'?'U+0100-02AF,U+1E00-1EFF':'U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2191,U+2193';
  css+=`@font-face{font-family:'${fam}';font-style:${st};font-weight:${w};font-display:swap;src:url('https://fonts.local/${pkg}/${f}') format('woff2');unicode-range:${range}}`}
 await ctx.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,contentType:'text/css',headers:{'access-control-allow-origin':'*'},body:css}));
 await ctx.route('https://fonts.local/**',r=>{const [pkg,f]=new URL(r.request().url()).pathname.slice(1).split('/');r.fulfill({status:200,contentType:'font/woff2',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(path.join(root,pkg,'files',f))})});
 return true};
