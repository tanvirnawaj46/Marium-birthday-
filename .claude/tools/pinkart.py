# Pink Elegance placeholder photos (NOT photographs): soft pearl/blush/rose-gold canvases with a small "your photo NN" mark.
# Run: python3 .claude/tools/pinkart.py   -> assets/pink/01.webp .. 15.webp . Replace each file with a real photo (same name, any shape) .
import numpy as np, random, os
from PIL import Image, ImageDraw, ImageFilter, ImageFont
OUT='assets/pink';os.makedirs(OUT,exist_ok=True)
SIZES=[(1200,1500),(900,1125),(900,1200),(900,900),(800,1000),(1200,800),(800,1200),(800,1000),(900,1125),(900,1125),(900,1200),(1000,1000),(900,1125),(800,1200),(1200,800)]
PAL=[((251,247,244),(246,214,222),(217,150,160)),((246,223,227),(238,190,200),(183,110,121)),((253,240,238),(244,205,205),(214,163,143)),((248,232,236),(232,176,190),(157,43,80)),((252,244,240),(240,200,205),(201,138,148))]
def font(sz):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf']:
        if os.path.exists(p): return ImageFont.truetype(p,sz)
    return ImageFont.load_default()
for n,(w,h) in enumerate(SIZES,1):
    r=random.Random(n*77);a,b,c=PAL[n%len(PAL)]
    yy,xx=np.mgrid[0:h,0:w].astype('float32');t=(yy/h*.75+xx/w*.25)
    t=np.clip(t,0,1)[...,None];A,B,C=[np.array(v,'float32') for v in (a,b,c)]
    img=np.where(t<.55,A+(B-A)*(t/.55),B+(C-B)*((t-.55)/.45)*.55)
    im=Image.fromarray(np.clip(img,0,255).astype('uint8'))
    bk=Image.new('RGBA',(w,h),(0,0,0,0));d=ImageDraw.Draw(bk)
    for _ in range(14):
        rad=r.randint(int(min(w,h)*.06),int(min(w,h)*.22));x=r.randint(0,w);y=r.randint(0,h)
        col=r.choice([(255,255,255,120),(255,236,232,110),(233,178,160,90),(255,214,224,100)]);d.ellipse((x-rad,y-rad,x+rad,y+rad),fill=col)
    bk=bk.filter(ImageFilter.GaussianBlur(min(w,h)*.035));im=Image.alpha_composite(im.convert('RGBA'),bk)
    d=ImageDraw.Draw(im);m=int(min(w,h)*.05);d.rectangle((m,m,w-m,h-m),outline=(183,110,121,150),width=max(2,w//400))
    cx,cy=w//2,int(h*.34);s=int(min(w,h)*.045)  # tiny heart + caption
    d.ellipse((cx-s*1.6,cy-s*2.3,cx,cy-s*.7),fill=(183,110,121,200));d.ellipse((cx,cy-s*2.3,cx+s*1.6,cy-s*.7),fill=(183,110,121,200));d.polygon([(cx-s*1.55,cy-s*1.3),(cx+s*1.55,cy-s*1.3),(cx,cy+s*.5)],fill=(183,110,121,200))
    f=font(max(14,int(min(w,h)*.026)));tx='YOUR PHOTO  %02d'%n;tw=d.textlength(tx,font=f)
    d.text((cx-tw/2,cy+s*1.1),tx,font=f,fill=(140,47,75,215))
    im.convert('RGB').save('%s/%02d.webp'%(OUT,n),'WEBP',quality=80,method=6)
print('ok')
