/* gift3d.js (Job 17) - tiny dependency-free WebGL1 renderer for ONE hero object on the intro page:
   a glossy rounded gift box with a ribbon cross and an inflated-heart topper. ~9 KB, no libraries.
   Look: matcap shading (one 64x64 generated texture per material, no lights, no shadows, no post-processing).
   Cost: 5 draw calls, ~3k vertices, one canvas of ~190x180 css px, DPR <= 2 (auto-lowered when frames are slow).
   Mobile rules (same list as a Three.js performance review): loop only while the page is alive + the tab is visible,
   no per-frame allocations beyond a few tiny matrices, context loss -> onFail (static SVG gift), everything disposed in destroy().
   Input: pointer events only (mouse AND touch): drag = turn the gift with inertia, tap/click = the lid pops and the heart spins (silent).
   Gift3D(canvas,{alive:()=>bool, reduce:bool, dpr:2, onFail:fn, onTap:fn(xCss,yCss), theme:'art', dist:8.1, ty:.2}) -> {start,stop,poke(power),open(on),destroy} or null (unsupported)
   Job 18: theme 'art' = the artist's treasure box (cream box, blush lid, satin rose ribbon, rose-gold heart; the body ribbons stop under the rim so the opening stays clear);
   open(true) = the lid slides off to the side and tips, the heart rises and keeps turning, a velvet inside shows, the camera pulls back (all springs, no extra draw cost besides one 4-vertex quad). */
(function(){
'use strict';
/* ---- tiny column-major mat4 helpers ---- */
const I4=()=>{const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m};
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const T=(x,y,z)=>{const m=I4();m[12]=x;m[13]=y;m[14]=z;return m};
const RX=a=>{const m=I4(),c=Math.cos(a),s=Math.sin(a);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m};
const RY=a=>{const m=I4(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m};
const RZ=a=>{const m=I4(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m};
const PERSP=(fov,asp,n,f)=>{const t=1/Math.tan(fov/2),m=new Float32Array(16);m[0]=t/asp;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m};
const SC=s=>{const m=I4();m[0]=m[5]=m[10]=s;return m};
const nrm3=m=>{const o=new Float32Array(9);for(let c=0;c<3;c++){const x=m[c*4],y=m[c*4+1],z=m[c*4+2],l=Math.hypot(x,y,z)||1;o[c*3]=x/l;o[c*3+1]=y/l;o[c*3+2]=z/l}return o};

/* ---- geometry ---- */
// rounded box: samples a cube surface, clamps to the inner box and pushes out by r (smooth normals for free)
function rbox(hx,hy,hz,r,q){
 const ax=h=>{const a=[];for(let i=0;i<=q;i++)a.push(-h+r*i/q);for(let i=0;i<=q;i++)a.push(h-r+r*i/q);return a};
 const X=ax(hx),Y=ax(hy),Z=ax(hz),pos=[],nor=[],idx=[],cl=(v,h)=>Math.max(-(h-r),Math.min(h-r,v));
 const face=(U,V,mk)=>{const base=pos.length/3,nu=U.length,nv=V.length;
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const p=mk(U[i],V[j]),ix=cl(p[0],hx),iy=cl(p[1],hy),iz=cl(p[2],hz);let dx=p[0]-ix,dy=p[1]-iy,dz=p[2]-iz;const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;pos.push(ix+dx*r,iy+dy*r,iz+dz*r);nor.push(dx,dy,dz)}
  for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const a=base+j*nu+i,b=a+1,c=a+nu,d=c+1;idx.push(a,b,d,a,d,c)}};
 face(X,Y,(u,v)=>[u,v,hz]);face(X,Y,(u,v)=>[u,v,-hz]);face(Y,Z,(u,v)=>[hx,u,v]);face(Y,Z,(u,v)=>[-hx,u,v]);face(X,Z,(u,v)=>[u,hy,v]);face(X,Z,(u,v)=>[u,-hy,v]);
 return {pos,nor,idx};
}
const fanUp=(h,y)=>{const n=(x,yy,z)=>{const l=Math.hypot(x,yy,z);return [x/l,yy/l,z/l]};return {pos:[0,y,0,-h,y,-h,h,y,-h,h,y,h,-h,y,h],nor:[...n(-.15,.2,1),...n(-.6,.5,.45),...n(.65,.4,.45),...n(.6,-.55,.45),...n(-.6,-.55,.45)],idx:[0,2,1,0,3,2,0,4,3,0,1,4]}}; // velvet inside: a fan whose normals are VIEW-space (lit middle, shaded corners) = depth without extra draws
const shift=(g,dx,dy,dz)=>{const p=g.pos.slice();for(let i=0;i<p.length;i+=3){p[i]+=dx;p[i+1]+=dy;p[i+2]+=dz}return {pos:p,nor:g.nor,idx:g.idx}};
const join=l=>{const pos=[],nor=[],idx=[];l.forEach(g=>{const o=pos.length/3;for(let i=0;i<g.pos.length;i++){pos.push(g.pos[i]);nor.push(g.nor[i])}for(let i=0;i<g.idx.length;i++)idx.push(g.idx[i]+o)});return {pos,nor,idx}};
// inflated heart: sphere-like parametrisation (theta from the front pole to the back pole, t around the outline), normals accumulated from the faces
function heart(J,N,th,sc){
 const hx=t=>16*Math.pow(Math.sin(t),3)/16,hy=t=>(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)+2.5)/16,pos=[],R=2*J+1;
 for(let j=0;j<R;j++){const a=j/(R-1)*Math.PI,s=Math.sin(a),z=th*Math.cos(a);for(let i=0;i<N;i++){const t=i/N*Math.PI*2;pos.push(s*hx(t)*sc,s*hy(t)*sc,z*sc)}}
 const idx=[],nor=new Array(pos.length).fill(0);
 const tri=(a,b,c)=>{const ax=pos[a*3],ay=pos[a*3+1],az=pos[a*3+2],ux=pos[b*3]-ax,uy=pos[b*3+1]-ay,uz=pos[b*3+2]-az,vx=pos[c*3]-ax,vy=pos[c*3+1]-ay,vz=pos[c*3+2]-az;
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const cx=ax+pos[b*3]+pos[c*3],cy=ay+pos[b*3+1]+pos[c*3+1],cz=az+pos[b*3+2]+pos[c*3+2];
  if(nx*cx+ny*cy+nz*cz<0){nx=-nx;ny=-ny;nz=-nz;const t=b;b=c;c=t}
  idx.push(a,b,c);for(const k of [a,b,c]){nor[k*3]+=nx;nor[k*3+1]+=ny;nor[k*3+2]+=nz}};
 for(let j=0;j<R-1;j++)for(let i=0;i<N;i++){const i2=(i+1)%N,a=j*N+i,b=j*N+i2,c=(j+1)*N+i,d=(j+1)*N+i2;tri(a,c,d);tri(a,d,b)}
 for(let k=0;k<nor.length;k+=3){const l=Math.hypot(nor[k],nor[k+1],nor[k+2])||1;nor[k]/=l;nor[k+1]/=l;nor[k+2]/=l}
 return {pos,nor,idx};
}
/* ---- matcap textures (generated, 64x64) ---- */
function matcap(base,hi,shade,spec,bounce){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 let r=g.createRadialGradient(24,18,3,32,32,47);r.addColorStop(0,hi);r.addColorStop(.42,base);r.addColorStop(1,shade);g.fillStyle=r;g.fillRect(0,0,64,64);
 r=g.createRadialGradient(47,50,0,47,50,20);r.addColorStop(0,bounce);r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 r=g.createRadialGradient(21,15,0,21,15,11);r.addColorStop(0,'rgba(255,255,255,'+spec+')');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 return c;
}
const VS='attribute vec3 aP;attribute vec3 aN;uniform mat4 uM;uniform mat3 uN;varying vec3 vN;void main(){vN=uN*aN;gl_Position=uM*vec4(aP,1.0);}';
const FS='precision mediump float;uniform sampler2D uT;varying vec3 vN;void main(){vec3 n=normalize(vN);vec3 c=texture2D(uT,n.xy*.5+.5).rgb;float r=1.0-clamp(n.z,0.0,1.0);c+=pow(r,3.0)*.16;gl_FragColor=vec4(min(c,vec3(1.0)),1.0);}';

window.Gift3D=function(cv,opt){
 opt=opt||{};
 let gl=null;try{gl=cv.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:false,premultipliedAlpha:true,powerPreference:'low-power',preserveDrawingBuffer:false})}catch(e){}
 if(!gl)return null;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return gl.getShaderParameter(o,gl.COMPILE_STATUS)?o:null};
 const vs=sh(gl.VERTEX_SHADER,VS),fs=sh(gl.FRAGMENT_SHADER,FS);if(!vs||!fs)return null;
 const pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.bindAttribLocation(pr,0,'aP');gl.bindAttribLocation(pr,1,'aN');gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
 gl.useProgram(pr);const uM=gl.getUniformLocation(pr,'uM'),uN=gl.getUniformLocation(pr,'uN'),uT=gl.getUniformLocation(pr,'uT');gl.uniform1i(uT,0);
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);

 /* ---- scene: body, ribbons, lid, lid ribbons, heart ---- */
 const BODY=[0,-.5,0],LID=[0,.40,0],RW=.17,d=.025;
 const mats={
  body:matcap('#f6a3c6','#ffe6f0','#b24a86',.55,'rgba(255,214,236,.55)'),
  lid:matcap('#ff9fc6','#ffeaf3','#c0568f',.6,'rgba(255,214,236,.55)'),
  rib:matcap('#ffeab8','#ffffff','#d9a64e',.95,'rgba(255,246,214,.6)'),
  hrt:matcap('#e2366f','#ff9fbe','#7a0f3e',1,'rgba(255,170,205,.5)')};
 if(opt.theme==='art'){ /* Job 18: artist's treasure box = cream box, blush lid, satin rose ribbon, rose-gold heart */
  mats.body=matcap('#fff0e2','#ffffff','#d6a78e',.5,'rgba(255,226,214,.6)');
  mats.lid=matcap('#f8c4d2','#fff1f5','#c9788f',.6,'rgba(255,226,236,.55)');
  mats.rib=matcap('#b5687a','#ffc4d6','#8c2f4b',.9,'rgba(255,190,210,.5)');
  mats.hrt=matcap('#e3ad9c','#fff1e8','#a8675f',1,'rgba(255,224,210,.55)')}
 mats.vel=matcap('#9c5565','#f08fb4','#7a1f4e',.12,'rgba(255,170,205,.32)'); // velvet inside the open box
 const mk=(g,tex)=>{const pb=gl.createBuffer(),nb=gl.createBuffer(),ib=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.pos),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.nor),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(g.idx),gl.STATIC_DRAW);
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  return {pb,nb,ib,t,n:g.idx.length}};
 const ART=opt.theme==='art',rH=ART?.6425:.66+d,rY=ART?-.5425:BODY[1]; // art box: the body ribbons end just under the rim, so nothing crosses the opening when the lid is off
 const body=mk(shift(rbox(1,.66,1,.2,3),...BODY),mats.body),
  bribs=mk(join([shift(rbox(RW,rH,1+d,.05,2),0,rY,0),shift(rbox(1+d,rH,RW,.05,2),0,rY,0)]),mats.rib),
  lid=mk(shift(rbox(1.1,.22,1.1,.12,3),...LID),mats.lid),
  lribs=mk(join([shift(rbox(RW,.22+.03,1.1+d,.05,2),...LID),shift(rbox(1.1+d,.22+.03,RW,.05,2),...LID)]),mats.rib),
  hrt=mk(heart(7,40,.42,.78),mats.hrt),
  inner=mk(fanUp(.74,.164),mats.vel); // flat velvet at the rim height: hidden under the lid, shows when the lid is off
 const parts=[body,bribs,lid,lribs,hrt,inner];
 let verts=0;[rbox(1,.66,1,.2,3),heart(7,40,.42,.78)].forEach(g=>verts+=g.pos.length/3);

 /* ---- state ---- */
 let dpr=Math.min(opt.dpr||2,devicePixelRatio||1),asp=1,raf=0,running=false,dead=false,last=0,t=0,slow=0,ema=.016;
 const idle=!opt.reduce;
 let uYaw=0,uPitch=0,vYaw=0,hold=0,dragging=false,px=0,py=0,moved=0,downT=0,lastM=0;
 let lift=0,lv=0,hop=0,hv=0,spin=0,sw=0,op=0,ov=0,opT=0; // op = how far the box is open (0..1, springs a little past 1)
 const ID3=new Float32Array([1,0,0,0,1,0,0,0,1]),P=PERSP(28*Math.PI/180,1,2,20),DIST=opt.dist||8.1,TY=opt.ty!=null?opt.ty:.2,HY=ART?1.38:1.12,HS=ART?.9:1; // art box: the heart floats just above the lid (its point must not sink in)
 const resize=()=>{const w=Math.max(2,Math.round(cv.clientWidth*dpr)),h=Math.max(2,Math.round(cv.clientHeight*dpr));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);asp=w/h;P[0]=1/Math.tan(14*Math.PI/180)/asp};
 const busy=()=>dragging||Math.abs(vYaw)>.02||Math.abs(lift)>.002||Math.abs(lv)>.02||Math.abs(hop)>.002||Math.abs(hv)>.02||Math.abs(sw)>.02||Math.abs(uYaw)>.002||Math.abs(uPitch)>.002||Math.abs(op-opT)>.002||Math.abs(ov)>.02;

 function step(dt){
  t+=dt;
  if(!dragging){ // inertia, then ease back to the idle pose after a short hold
   uYaw+=vYaw*dt;vYaw*=Math.exp(-2.6*dt);if(Math.abs(vYaw)<.02)vYaw=0;
   hold-=dt;if(hold<=0&&vYaw===0){const tg=Math.round(uYaw/6.2832)*6.2832,k=1-Math.exp(-2.2*dt);uYaw+=(tg-uYaw)*k;uPitch-=uPitch*k;if(Math.abs(uYaw-tg)<.002)uYaw=tg}
  }
  // springs: lid lift, body hop, heart spin
  lv+=(-70*lift-6.5*lv)*dt;lift+=lv*dt;
  hv+=(-90*hop-7*hv)*dt;hop+=hv*dt;
  spin+=sw*dt;sw*=Math.exp(-2.2*dt);if(Math.abs(sw)<.02&&sw!==0){sw=0;spin=Math.round(spin/6.2832)*6.2832}
  ov+=(-44*(op-opT)-7.2*ov)*dt;op+=ov*dt;if(Math.abs(op-opT)<.0015&&Math.abs(ov)<.01){op=opT;ov=0} // open/close spring (a little overshoot)
 }
 function draw(){
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const O=op,w=1-Math.max(0,Math.min(1,O)),wy=uYaw-Math.round(uYaw/6.2832)*6.2832; // while it opens, sway + drag ease out so the box ends in ONE known pose (rim() below relies on it)
  const bob=idle?Math.sin(t*1.7)*.035*w:0,yaw=.55+((idle?Math.sin(t*.55)*.3:0)+wy)*w,pitch=.3+((idle?Math.sin(t*.4+1)*.025:0)+uPitch)*w;
  const V=mul(T(0,TY-.7*O,-(DIST+3*O)),mul(RX(pitch),mul(RY(yaw),T(0,-.2+bob+hop,0)))), // model-view of the box (the camera pulls back while it opens)
   Vl0=mul(V,mul(T(0,lift,0),RZ(Math.min(.35,lift*.28)))), // lid as it hops (before the open move)
   Vl=O?mul(Vl0,mul(T(1.7*O,1.55*O,-.6*O),mul(T(0,.4,0),mul(RZ(-.42*O),mul(RX(.85*O),T(0,-.4,0)))))):Vl0, // lid lifts off to the side and leans back (its ribbon cross faces her)
   Vh=mul(Vl0,mul(T(-.45*O,HY+Math.max(0,lift)*.35+O*1.05+(idle?Math.sin(t*2.1)*.025:0),0),mul(SC(HS*(1+.22*O)),mul(RZ((idle?Math.sin(t*1.3)*.06:0)+.1),RY(spin+(idle?Math.sin(t*.9)*.3:0)+O*t*.9-.35))))); // heart (rises out when open)
  const draws=[[body,V],[bribs,V],[inner,V],[lid,Vl],[lribs,Vl],[hrt,Vh]];
  gl.activeTexture(gl.TEXTURE0);
  for(const [m,MV] of draws){
   gl.uniformMatrix4fv(uM,false,mul(P,MV));gl.uniformMatrix3fv(uN,false,m===inner?ID3:nrm3(MV)); // MV is rotation + translation only, so its 3x3 is the normal matrix (the velvet's normals are already in view space)
   gl.bindBuffer(gl.ARRAY_BUFFER,m.pb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
   gl.bindBuffer(gl.ARRAY_BUFFER,m.nb);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);
   gl.bindTexture(gl.TEXTURE_2D,m.t);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}
 }
 // where the front rim of the OPEN box sits on the canvas: [left, front, right] corners as 0..1 fractions (main.js clips the rising art supplies along it)
 function rim(){const m=mul(P,mul(T(0,TY-.7,-(DIST+3)),mul(RX(.3),mul(RY(.55),T(0,-.2,0))))),c=[[-.93,-.93],[.93,-.93],[.93,.93],[-.93,.93]].map(([x,z])=>{const y=.16,cw=m[3]*x+m[7]*y+m[11]*z+m[15];return [((m[0]*x+m[4]*y+m[8]*z+m[12])/cw+1)/2,(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/cw)/2]});
  const byX=[...c].sort((a,b)=>a[0]-b[0]);return [byX[0],[...c].sort((a,b)=>b[1]-a[1])[0],byX[3]]}
 function frame(now){
  raf=0;if(dead||!running)return;
  if(opt.alive&&!opt.alive()){destroy();return}
  if(last&&!busy()&&now-last<30){raf=requestAnimationFrame(frame);return} // idle sway runs at ~30 fps (half the GPU/battery cost); drag + tap springs run at full rate
  const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;
  ema+=(dt-ema)*.08;if(dpr>1&&ema>.034){if(++slow>40){dpr=Math.max(1,dpr-.5);slow=0;resize()}}else slow=0;
  step(dt);draw();
  if(idle||busy())raf=requestAnimationFrame(frame);else last=0;
 }
 const wake=()=>{if(running&&!raf&&!dead&&!document.hidden)raf=requestAnimationFrame(frame)};
 function poke(power){if(dead)return;const p=power||1;lv+=7.5*p;hv-=2.6*p;sw+=(sw>=0?1:-1)*11*p;hold=1.2;wake()}
 function open(on){if(dead)return;opT=on===false?0:1;ov+=opT?1.4:0;hold=1.2;wake()} // true / undefined = open the box, false = close it again

 /* ---- pointer input (mouse + touch) ---- */
 const down=e=>{if(dead)return;dragging=true;moved=0;px=e.clientX;py=e.clientY;downT=performance.now();lastM=downT;vYaw=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}wake()};
 const move=e=>{if(!dragging)return;const dx=e.clientX-px,dy=e.clientY-py,now=performance.now(),dt=Math.max(.008,(now-lastM)/1000);px=e.clientX;py=e.clientY;lastM=now;moved+=Math.abs(dx)+Math.abs(dy);
  uYaw+=dx*.012;uPitch=Math.max(-.4,Math.min(.4,uPitch+dy*.008));vYaw=Math.max(-12,Math.min(12,vYaw*.6+(dx*.012/dt)*.4));wake()};
 const up=e=>{if(!dragging)return;dragging=false;hold=1.6;const now=performance.now();if(now-lastM>90)vYaw=0;
  if(e.type==='pointerup'&&moved<8&&now-downT<420){vYaw=0;poke(1);if(opt.onTap){const r=cv.getBoundingClientRect();opt.onTap(e.clientX-r.left,e.clientY-r.top)}}wake()};
 cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 const vis=()=>{if(document.hidden){if(raf){cancelAnimationFrame(raf);raf=0}last=0}else wake()};document.addEventListener('visibilitychange',vis);
 const lost=e=>{e.preventDefault();if(dead)return;dead=true;if(raf)cancelAnimationFrame(raf);raf=0;opt.onFail&&opt.onFail()};cv.addEventListener('webglcontextlost',lost);
 const rz=()=>{if(!dead){resize();wake()}};addEventListener('resize',rz);

 function destroy(){
  if(dead&&!gl)return;dead=true;running=false;if(raf)cancelAnimationFrame(raf);raf=0;
  cv.removeEventListener('pointerdown',down);cv.removeEventListener('pointermove',move);cv.removeEventListener('pointerup',up);cv.removeEventListener('pointercancel',up);cv.removeEventListener('webglcontextlost',lost);
  document.removeEventListener('visibilitychange',vis);removeEventListener('resize',rz);
  try{parts.forEach(m=>{gl.deleteBuffer(m.pb);gl.deleteBuffer(m.nb);gl.deleteBuffer(m.ib);gl.deleteTexture(m.t)});gl.deleteProgram(pr);gl.deleteShader(vs);gl.deleteShader(fs);const e=gl.getExtension('WEBGL_lose_context');e&&e.loseContext()}catch(_){}
  gl=null;
 }
 return {
  start(){if(dead)return;running=true;resize();step(0);draw();wake()},
  stop(){running=false;if(raf)cancelAnimationFrame(raf);raf=0},
  poke,open,rim,destroy,verts,
  get dpr(){return dpr}
 };
};
})();
