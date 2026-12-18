#!/usr/bin/env python3
"""Test photos that look like real phone pictures (used by photoaudit.js).
usage: photofix.py OUTDIR SET   SET = land (4:3) | port (3:4) | selfie (9:16) | mixed
Every picture has a thick coloured border, a 'face' in the upper third, a horizon and its own size printed,
so any crop (cut border / cut face) is easy to see in screenshots."""
import sys,os,random
from PIL import Image,ImageDraw,ImageFont
out,sset=sys.argv[1],sys.argv[2]
os.makedirs(out+'/album',exist_ok=True);os.makedirs(out+'/pink',exist_ok=True)
SZ={'land':(1600,1200),'port':(1200,1600),'selfie':(900,1600),'sq':(1200,1200),'wide':(1600,900)}
def shape(i):
    if sset in SZ:return SZ[sset]
    return [SZ['land'],SZ['port'],SZ['selfie'],SZ['land'],SZ['sq'],SZ['port'],SZ['wide'],SZ['land'],SZ['selfie'],SZ['port'],SZ['land'],SZ['sq'],SZ['land'],SZ['port'],SZ['wide']][i%15]
def font(n):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(p):return ImageFont.truetype(p,n)
    return ImageFont.load_default()
def make(i,ext,dst):
    w,h=shape(i);rnd=random.Random(i*7+3)
    im=Image.new('RGB',(w,h));d=ImageDraw.Draw(im)
    c1=(rnd.randint(150,240),rnd.randint(120,220),rnd.randint(120,230));c2=(rnd.randint(60,200),rnd.randint(90,200),rnd.randint(140,240))
    for y in range(h):
        t=y/h;d.line([(0,y),(w,y)],fill=tuple(int(c1[k]*(1-t)+c2[k]*t) for k in range(3)))
    d.rectangle([0,int(h*.68),w,h],fill=(70,110,80))           # ground / horizon
    r=int(min(w,h)*.13);cx,cy=w//2,int(h*.3)                   # the 'face' in the upper third
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(255,224,196),outline=(120,70,50),width=max(4,r//14))
    d.ellipse([cx-r*.45-r*.14,cy-r*.2,cx-r*.45+r*.14,cy+r*.08],fill=(60,40,40));d.ellipse([cx+r*.45-r*.14,cy-r*.2,cx+r*.45+r*.14,cy+r*.08],fill=(60,40,40))
    d.arc([cx-r*.5,cy-r*.1,cx+r*.5,cy+r*.55],20,160,fill=(160,50,60),width=max(4,r//12))
    d.rectangle([cx-r*.9,cy+r,cx+r*.9,int(h*.72)],fill=(200,70,110))   # body
    b=max(14,min(w,h)//36)
    d.rectangle([0,0,w-1,h-1],outline=(255,0,90),width=b)                 # border = shows every cut edge
    d.line([(0,0),(w,h)],fill=(255,255,255),width=3);d.line([(w,0),(0,h)],fill=(255,255,255),width=3)
    d.text((w//2,int(h*.86)),'%02d  %dx%d'%(i+1,w,h),fill='white',font=font(max(40,min(w,h)//9)),anchor='mm')
    if ext=='webp':im.save(dst,'WEBP',quality=80)
    else:im.save(dst,'JPEG',quality=82)
for i in range(11):make(i,'jpg','%s/album/%02d.jpg'%(out,i+1))
for i in range(15):make(i,'webp','%s/pink/%02d.webp'%(out,i+1))
print('ok',out,sset)
