const C=CONFIG,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
// older iPhones (no dvh): keep --vh equal to the visible height
if(!(window.CSS&&CSS.supports&&CSS.supports('height','1dvh'))){const sv=()=>document.documentElement.style.setProperty('--vh',innerHeight*.01+'px');sv();addEventListener('resize',sv);addEventListener('orientationchange',()=>setTimeout(sv,300))}
// status-bar / address-bar tint follows each page's background (no stray bar colour)
let THEME={"0":["#fbe0f1","#f2dff3"],"1":["#fbe0f1","#f2dff3"],"2":["#fbe0f1","#f2dff3"],"3":["#fbe0f1","#f2dff3"],"4":["#fbe0f1","#f2dff3"],"5":["#fbe0f1","#f2dff3"],"6":["#fbe0f1","#f2dff3"],"7":["#fbe0f1","#f2dff3"],"8":["#fbe0f1","#f2dff3"],"9":["#fbe0f1","#f2dff3"],"10":["#fbe0f1","#f2dff3"],"11":["#fbe0f1","#f2dff3"],"12":["#fbe0f1","#f2dff3"],"13":["#fbe0f1","#f2dff3"],"14":["#fbe0f1","#f2dff3"],"15":["#fbe0f1","#f2dff3"],"16":["#fbe0f1","#f2dff3"],"17":["#fbe0f1","#f2dff3"],"18":["#fbe0f1","#f2dff3"],"19":["#fbe0f1","#f2dff3"],"20":["#fbe0f1","#f2dff3"],"21":["#fbe0f1","#f2dff3"],"22":["#fbe0f1","#f2dff3"],"23":["#fbe0f1","#f2dff3"],"24":["#fbe0f1","#f2dff3"]},TM=document.querySelector('meta[name=theme-color]');
function setTheme(n){const t=THEME[n]||['#fbe0f2','#d9dfff'];if(TM)TM.setAttribute('content',t[0]);const g=`linear-gradient(${t[0]},${t[1]})`;
 [document.documentElement,document.body].forEach(el=>{el.style.backgroundImage=g;el.style.backgroundColor=t[0]});}
// Safari tints its status bar / bottom bar from solid fixed elements sitting on the screen edges (and from theme-color).
// Every page gets a solid top strip + bottom strip in that page's real edge colour, painted under the page content.
$$('.pg').forEach(pg=>{const t=THEME[+pg.id.slice(1)];if(!t)return;['T','B'].forEach((k,i)=>{const s=document.createElement('i');s.className='edge e'+k;s.style.setProperty('--ec',t[i]);pg.append(s)})});
let cur=0,timers=[];const later=(f,t)=>timers.push(setTimeout(f,t));
// ---------- stars ----------
for(let i=0;i<34;i++){const s=document.createElement('i');s.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:${Math.random()*3}s;opacity:${.3+Math.random()*.7}`;$('#stars').append(s)}
// ---------- audio ----------
const AC=new(window.AudioContext||window.webkitAudioContext)();
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){} // iPhone: play even with silent switch on
// ================= MIXER =================
// priority: voice > scratch > typing > arrow/heart/click > music
// effects -> SB -> compressor ; music -> MG ; voice -> VG ; all -> sum -> hard limiter -> speakers
const SB=AC.createGain();SB.gain.value=1.5;
const CP=AC.createDynamicsCompressor();CP.threshold.value=-5;CP.knee.value=10;CP.ratio.value=2.5;CP.attack.value=.002;CP.release.value=.16;
const MG=AC.createGain();MG.gain.value=.26;
const VG=AC.createGain();VG.gain.value=5.5;
const VC=AC.createDynamicsCompressor();VC.threshold.value=-26;VC.knee.value=10;VC.ratio.value=5;VC.attack.value=.003;VC.release.value=.15;
const MXB=AC.createGain();
const LM=AC.createDynamicsCompressor();LM.threshold.value=-2;LM.knee.value=0;LM.ratio.value=20;LM.attack.value=.001;LM.release.value=.08;
SB.connect(CP);CP.connect(MXB);MG.connect(MXB);VG.connect(VC);VC.connect(MXB);const PG=AC.createGain();PG.gain.value=.5;
const SAT=AC.createWaveShaper();(()=>{const N=4096,c=new Float32Array(N);for(let i=0;i<N;i++){const x=(i/(N-1)*2-1)*2,a=Math.abs(x);c[i]=Math.sign(x)*(a<=.6?a:.6+.4*Math.tanh((a-.6)/.4))}SAT.curve=c})();
MXB.connect(LM);LM.connect(PG);PG.connect(SAT);SAT.connect(AC.destination);
const RV=AC.createConvolver(),RG=AC.createGain();RG.gain.value=.5;
(()=>{const n=Math.floor(AC.sampleRate*1.8),b=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}RV.buffer=b})();
RV.connect(RG);RG.connect(SB);
const NB=(()=>{const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b})();
let LVL=1;
function out(g,rv){g.connect(SB);if(rv){const s=AC.createGain();s.gain.value=rv;g.connect(s);s.connect(RV)}}
function tone(f,d,type='sine',v=.12,sl=0,dl=0,rv=.25){if(AC.state!=='running')return;v*=LVL;const t=AC.currentTime+dl,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(sl,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);out(g,rv);o.start(t);o.stop(t+d+.03)}
function noise(d,v=.2,o={}){if(AC.state!=='running')return;v*=LVL;const t=AC.currentTime+(o.dl||0),s=AC.createBufferSource(),g=AC.createGain();s.buffer=NB;s.loop=true;let n=s;
 if(o.hp){const f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=o.hp;n.connect(f);n=f}
 if(o.bp){const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(o.bp,t);if(o.bp2)f.frequency.exponentialRampToValueAtTime(o.bp2,t+d);f.Q.value=o.q||1;n.connect(f);n=f}
 if(o.lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;n.connect(f);n=f}
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(g);out(g,o.rv||0);s.start(t,Math.random()*1.5);s.stop(t+d+.03)}
// ---- music level state: voice/video push music way down, effects dip it briefly ----
const WA=/^https?:/.test(location.protocol); // WebAudio routing needs same-origin (https / localhost)
const MIXS={voice:0,video:0,dip:1,base:.3,vduck:.035,dt:0};
let MUSIC_WA=false;
function musicLevel(){return !musOn?0:MIXS.voice?MIXS.vduck:MIXS.video?.03:MIXS.base*MIXS.dip}
function applyMix(tc=.25){const t=AC.currentTime,v=musicLevel();
 if(MUSIC_WA)MG.gain.setTargetAtTime(v,t,tc);else if(typeof bgm!=='undefined')bgm.volume=Math.min(1,v*2.4);
 SB.gain.setTargetAtTime(MIXS.voice?.6:1.5,t,.12)}
function dip(d,ms){if(MIXS.voice||MIXS.video)return;MIXS.dip=d;applyMix(.04);clearTimeout(MIXS.dt);MIXS.dt=setTimeout(()=>{MIXS.dip=1;applyMix(.35)},ms)}
const KP=[.9,1,1.09,1.2];
// mechanical-keyboard "thock": click transient + resonant body + plate noise, then a quieter key-up tick; varied per key
function kbHit(o){if(AC.state!=='running')return;const t=AC.currentTime,V=(o.v||1)*LVL,p=o.p||1,d=o.d||.085,mk=()=>{const g=AC.createGain();let n=g;if(AC.createStereoPanner){const sp=AC.createStereoPanner();sp.pan.value=o.pan||0;g.connect(sp);n=sp}out(n,.07);return g};
 const nz=(at,len,v,f,q,hp)=>{const s=AC.createBufferSource(),g=mk(),b=AC.createBiquadFilter();s.buffer=NB;b.type='bandpass';b.frequency.value=f;b.Q.value=q;let n=s;if(hp){const h=AC.createBiquadFilter();h.type='highpass';h.frequency.value=hp;s.connect(h);n=h}n.connect(b);b.connect(g);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),at+.0012);g.gain.exponentialRampToValueAtTime(.0001,at+len);s.start(at,Math.random()*1.5);s.stop(at+len+.02)};
 const ts=(at,f0,f1,len,v,type)=>{const os=AC.createOscillator(),g=mk();os.type=type||'sine';os.frequency.setValueAtTime(f0,at);os.frequency.exponentialRampToValueAtTime(f1,at+len);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+.003);g.gain.exponentialRampToValueAtTime(.0001,at+len);os.start(at);os.stop(at+len+.02)};
 nz(t,.014,.55*V,3300*p,1.1,2200);                 // top-out click
 ts(t,185*p,92*p,d,.62*V);ts(t,430*p,250*p,.03,.14*V,'triangle');  // thock body
 nz(t+.002,.04,.26*V,1050*p,2.2);nz(t,.022,.3*V,420,.7);           // case + plate
 if(o.sp){nz(t+.007,.012,.2*V,2600,1.4,1800);nz(t+.017,.012,.16*V,3100,1.4,1800)}  // spacebar stabiliser rattle
 if(o.up!==0){const u=t+.058+Math.random()*.035;nz(u,.01,.22*V*(o.sp?1.3:1),4300,1.6,3000);ts(u,520*p,380*p,.022,.05*V)}   // key-up
};
const MEL=[[392,.75],[392,.25],[440,1],[392,1],[523,1],[494,2],[392,.75],[392,.25],[440,1],[392,1],[587,1],[523,2],[392,.75],[392,.25],[784,1],[659,1],[523,1],[494,1],[440,1],[698,.75],[698,.25],[659,1],[523,1],[587,1],[523,2]];
const PENT=[523,587,659,784,880,1047,1175,1319,1568,1760,1976,2349,2637,3136];
const SFX={
 tap(){tone(680,.14,'sine',.2,980,0,.15);tone(1360,.07,'triangle',.06,0,0,.1);tone(150,.14,'sine',.22,55,0,0)},
 btn(){tone(130,.28,'sine',.36,46,0,0);noise(.04,.1,{hp:3500});tone(880,.4,'sine',.14,0,.02,.35);tone(1320,.5,'sine',.1,0,.07,.4);tone(1760,.6,'triangle',.05,0,.12,.4)},
 photo(){noise(.03,.32,{bp:3800,q:.8});noise(.04,.28,{bp:2400,q:.8,dl:.07});tone(1760,.4,'sine',.16,0,.1,.4);tone(2349,.5,'sine',.1,0,.16,.4)},
 pop(){noise(.1,.5,{hp:900,lp:9000});tone(320,.12,'square',.12,60,0,.05);tone(90,.16,'sine',.3,40,0,0)},
 pop2(){noise(.08,.35,{hp:700});tone(260,.18,'sine',.2,90,0,.2);tone(520,.1,'triangle',.07,260,0,.1)},
 good(){SFX.pop();[784,988,1175,1568].forEach((f,i)=>tone(f,.45,'triangle',.11,0,.08+i*.07,.45))},
 burst(){tone(70,.7,'sine',.5,28,0,0);noise(.6,.3,{bp:900,bp2:200,q:.7});tone(600,.5,'triangle',.12,150,0,.3);[1046,1318,1568,2093].forEach((f,i)=>tone(f,.8,'sine',.08,0,.05+i*.06,.5))},
 cake(){tone(520+Math.random()*200,.25,'triangle',.18,0,0,.25)},
 open(){noise(.5,.32,{bp:1800,bp2:600,q:.6,a:.1,rv:.2});tone(200,.6,'sawtooth',.09,500,0,.1);tone(800,.8,'sine',.11,0,0,.4);tone(1320,.9,'sine',.08,0,.25,.5)},
 chime(){[660,880,1100].forEach((f,i)=>tone(f,.6,'sine',.17,0,i*.09,.4))},
 shoot(p=.6){tone(130+140*p,.3,'triangle',.24,58,0,.1);tone(520+300*p,.12,'sine',.1,250,0,.2);noise(.05,.3,{bp:3000,q:1.1,a:.002});noise(.42,.24,{bp:700,bp2:3200,q:.6,a:.07,rv:.12})}, // bow release: string twang + arrow whoosh (stronger pull = higher twang)
 stretch(p){tone(150+p*2.2,.09,'sawtooth',.03,0,0,0);noise(.1,.1,{bp:650+p*7,q:2.2,a:.01})},
 bwTick(i=0){const f=[392,466,523,587,698,880][Math.max(0,Math.min(5,i|0))];tone(f,.16,'triangle',.12,0,0,.15);noise(.025,.14,{bp:3200,q:1.2,a:.001});if(i>=4){tone(f*2,.55,'sine',.07,0,.03,.5);tone(f*3,.4,'sine',.03,0,.06,.5)}}, // power heart lights up (pentatonic ladder, the last one shimmers)
 thunk(){tone(160,.24,'sine',.5,55,0,0);noise(.07,.3,{bp:1100,q:.9,a:.002});tone(2093,.5,'sine',.07,0,.03,.5)}, // arrow sticks into the target
 glint(k=0){const f=PENT[[3,5,6,8,10][((k|0)%5+5)%5]];tone(f,1,'sine',.12,0,0,.55);tone(f*2.01,.6,'sine',.05,0,.02,.5);tone(f*3,.35,'sine',.025,0,.04,.4);noise(.02,.08,{bp:6500,q:2,a:.001})},   // love-note bell (gem heart hit)
 perfect(){[1046,1318,1568,2093,2637].forEach((f,i)=>{tone(f,.9,'sine',.1,0,i*.09,.5);tone(f*2,.4,'triangle',.025,0,i*.09,.3)})},   // arpeggio after the arrow lands in the big heart
 scrF(sp,pr){const c=2800+pr*3200+Math.random()*600;noise(.17,.2+.22*sp,{bp:c,q:1.1,a:.03,hp:1400});noise(.15,.16+.16*sp,{bp:1100+Math.random()*500,q:.8,a:.03});if(Math.random()<.4)tone(3200+Math.random()*2800,.09,'sine',.05,0,0,.3)},
 scrM(sp){ // watery: soft liquid swish over wet glass + bubbly water droplets + faint glass squeak
  noise(.26,.14+.2*sp,{bp:1500+Math.random()*700,bp2:900+Math.random()*500,q:.5,lp:4200,hp:350,a:.09});
  noise(.22,.08+.1*sp,{bp:380+Math.random()*120,q:.7,lp:900,a:.08});
  noise(.1,.03+.05*sp,{hp:7000,lp:11000,a:.05});
  const n=1+(Math.random()<.5)+(sp>.5&&Math.random()<.5);
  for(let i=0;i<n;i++){const f=500+Math.random()*900,dl=Math.random()*.16;tone(f,.07+Math.random()*.05,'sine',.07+.09*sp,f*(1.8+Math.random()*1.2),dl,.15);if(Math.random()<.5)tone(f*2.4,.04,'sine',.025,f*3.5,dl+.01,.1)}
  if(Math.random()<.35)noise(.03,.16,{bp:1300+Math.random()*900,q:3,a:.002,dl:Math.random()*.15});
  if(sp>.4&&Math.random()<.25){const f=2000+Math.random()*1200;tone(f,.09,'sine',.03+.04*sp,f*1.12,0,.4)}},
 foilDone(){tone(80,.9,'sine',.45,30,0,0);noise(.9,.3,{bp:500,bp2:5000,q:.6,a:.25,rv:.35});[1046,1318,1568,2093,2637].forEach((f,i)=>tone(f,.9,'triangle',.11,0,.1+i*.07,.55));tone(3136,1.2,'sine',.06,0,.5,.6)},
 key(c){kbHit({p:KP[(c?c.charCodeAt(0):Math.random()*4|0)%4]*(.96+Math.random()*.08),v:.82+Math.random()*.3,pan:(Math.random()-.5)*.5,up:1})},
 keyS(){kbHit({p:.6+Math.random()*.04,v:1.05,d:.15,pan:(Math.random()-.5)*.2,up:1,sp:1})},
 enter(){kbHit({p:.52,v:1.2,d:.18,pan:0,up:1,sp:1})},
 back(){kbHit({p:.82,v:.8,pan:(Math.random()-.5)*.3,up:0})},
 scribble(){noise(.8,.2,{bp:3300,bp2:2300,q:.8,a:.12,hp:1600,rv:.1});[.1,.26,.42,.58].forEach(d=>noise(.05,.1,{hp:5000,dl:d}))},
 sign(){noise(.3,.28,{bp:2500,bp2:6500,q:.9,a:.05,rv:.2});[1568,2093,2637].forEach((f,i)=>tone(f,.5,'sine',.1,0,.12+i*.08,.5))},
 seal(){noise(.07,.5,{hp:1500});tone(240,.22,'sine',.4,70,0,0);tone(1800,.16,'triangle',.12,900,0,.2);noise(.25,.2,{bp:3000,bp2:1500,q:.6,dl:.05})},
 whoosh(){noise(.7,.32,{bp:400,bp2:3200,q:.5,a:.18,rv:.3});tone(300,.6,'sine',.1,900,0,.3)},
 flap(){noise(.26,.42,{bp:2000,bp2:800,q:.5,a:.02,rv:.15});noise(.05,.3,{hp:4500,dl:.04});tone(120,.16,'sine',.4,58,.78,0);noise(.04,.3,{bp:1500,q:.8,dl:.8})},
 star(i){const f=PENT[Math.max(0,Math.min(13,i|0))];tone(f,.9,'sine',.12,0,0,.5);tone(f*2,.5,'sine',.04,0,0,.4)},
 meter(){tone(300,1.6,'sine',.12,1400,0,.3)},
 mb(f=0){if(f<60)f=MEL[f%MEL.length][0];tone(f,1.2,'sine',.14,0,0,.5);tone(f*3,.4,'sine',.035,0,0,.3);tone(f*2,.6,'sine',.05,0,0,.4)},
 puff(){noise(.5,.3,{bp:500,bp2:1400,q:.4,a:.1})},
 plant(k){const f=PENT[Math.max(0,Math.min(13,k|0))];tone(f,.6,'sine',.1,0,0,.4);noise(.05,.12,{bp:1800,q:.6})},
 meteor(){tone(3520,.9,'sine',.07,700,0,.5);noise(.8,.16,{bp:5200,bp2:1400,q:.7,a:.06,rv:.25});[2093,2637,3136,3951].forEach((f,i)=>tone(f,.55,'sine',.045,0,.2+i*.09,.5))},
 slide(){noise(1,.34,{bp:2300,bp2:4300,q:.45,a:.28,hp:900,rv:.1});noise(.5,.2,{bp:3600,q:.6,a:.1,dl:.45})},
 unfold(){[0,45,100,160,230,320,420].forEach((ms,i)=>noise(.035+Math.random()*.03,.3-i*.02,{bp:2600+Math.random()*3000,q:.7,a:.002,dl:ms/1000}));noise(.4,.28,{bp:700,bp2:2200,q:.4,a:.08,rv:.1})},
 paper(){noise(.4,.34,{bp:2600,bp2:1200,q:.4,a:.05});noise(.28,.24,{hp:5000,dl:.12})},
 page(){noise(.2,.26,{bp:2400,bp2:4200,q:.5,a:.05,hp:900,rv:.1});noise(.05,.12,{hp:6000,dl:.09});tone(1568,.18,'sine',.035,0,.03,.3)},   // soft page / picture swish (album page turn, viewer swipe)
 cover(){noise(.55,.26,{bp:420,bp2:1500,q:.5,a:.14,rv:.12});tone(96,.34,'sine',.36,52,.02,0);noise(.05,.22,{bp:1800,q:.8,a:.002,dl:.5});[1318,1760,2349,3136].forEach((f,i)=>tone(f,.8,'sine',.055,0,.5+i*.07,.5))},   // hardcover album opens: leather rustle + soft thud + sparkle
 frostDone(){noise(.55,.2,{bp:2600,bp2:900,q:.4,hp:600,a:.12,rv:.3});noise(.4,.1,{hp:6000,a:.1,dl:.05});[1318,1976,2637,3322].forEach((f,i)=>tone(f,1.4,'sine',.07/(1+i*.3),0,.12+i*.09,.7));[0,.17,.31].forEach(d=>noise(.012,.18,{bp:5200,q:2,a:.001,dl:.25+d}))}
};
// priority: scratch (loudest effect) > typing > arrow/heart > ui clicks ; each effect also dips the music briefly so it always cuts through
const CAT={star:1.3,puff:1.2,mb:1.2,meter:1.2,plant:1.2,meteor:1.2,ret:1.1,scrF:6.5,scrM:6.5,foilDone:.9,frostDone:.9,key:1.5,keyS:1.4,enter:1.4,back:1.3,scribble:1.6,sign:1,shoot:1.1,stretch:9,bwTick:1.2,thunk:1.2,glint:1.3,perfect:1.1,pop:1.1,pop2:1.1,good:1.05,burst:.8,btn:.95,seal:.9,photo:1.4,chime:1.2,open:1.4,whoosh:1.4,paper:1.3,page:1.2,cover:1.3,sign:1.4,flap:1.5,slide:1.5,unfold:1.5};
const DIP={star:[.6,400],puff:[.6,600],mb:[.55,700],meter:[.6,1700],plant:[.6,350],meteor:[.55,1000],ret:[.55,500],scrF:[.5,380],scrM:[.5,380],foilDone:[.45,1400],frostDone:[.5,1200],key:[.55,420],keyS:[.55,420],enter:[.55,500],back:[.6,300],scribble:[.6,900],sign:[.55,800],shoot:[.5,600],stretch:[.6,300],bwTick:[.7,220],thunk:[.5,600],glint:[.6,500],perfect:[.45,1400],pop:[.5,600],pop2:[.55,500],good:[.5,900],burst:[.45,1200],tap:[.6,450],btn:[.55,550],photo:[.6,500],cake:[.7,300],open:[.55,900],chime:[.6,700],seal:[.5,600],whoosh:[.55,800],paper:[.6,500],page:[.7,260],cover:[.6,900],flap:[.6,700],slide:[.6,1100],unfold:[.6,900]};
Object.keys(SFX).forEach(k=>{const f=SFX[k],g=CAT[k]||1,d=DIP[k];SFX[k]=(...a)=>{const o=LVL;LVL=g;try{if(d)dip(d[0],d[1]);return f(...a)}finally{LVL=o}}});
const bgm=new Audio(C.music);bgm.loop=true;bgm.preload='auto';let musOn=true,started=false,bgmOk=true,hold=0;
bgm.onerror=()=>bgmOk=false;
if(WA){try{AC.createMediaElementSource(bgm).connect(MG);MG.gain.value=0;MUSIC_WA=true}catch(e){MUSIC_WA=false}}
if(!MUSIC_WA)bgm.volume=Math.min(1,MIXS.base*2.4);
function startMusic(){if(started)return;started=true;AC.resume();if(musOn){bgm.play().catch(()=>{});applyMix(.9)}}
const wake=()=>{if(AC.state!=='running')AC.resume().catch(()=>{})};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){wake();if(started&&musOn&&!hold&&bgm.paused)bgm.play().catch(()=>{})}});
addEventListener('pointerdown',startMusic,{once:true});
// iOS only accepts audio from touchend/click, not pointerdown: keep retrying on every gesture until the music is really playing
(()=>{const ev=['pointerdown','touchstart','touchend','click'],f=()=>{AC.resume().catch(()=>{});if(musOn&&!hold&&bgm.paused){started=true;const p=bgm.play();if(p&&p.then)p.then(()=>applyMix(.9)).catch(()=>{})}if(AC.state==='running'&&!bgm.paused)ev.forEach(t=>removeEventListener(t,f,true))};ev.forEach(t=>addEventListener(t,f,true))})();
// buttons and real objects get a tap sound (bow, balloons and scratch cards have their own); taps on empty screen are silent
let lastTapSnd=0;
addEventListener('pointerdown',e=>{const t=e.target;if(!t||!t.closest)return;if(t.closest('[data-ns]'))return;const kind=t.closest('#arena,.bal,canvas,#cst')?0:t.closest('#mus')?'tap':t.closest('.btn,button')?'btn':t.closest('.rh,.ev')?'tap':0;if(!kind)return;const now=performance.now();if(now-lastTapSnd<80)return;lastTapSnd=now;const go_=()=>SFX[kind]();if(AC.state!=='running'){AC.resume().then(go_).catch(()=>{})}else go_()},true);
function bgmResume(){if(musOn&&started&&!hold&&bgm.paused)bgm.play().catch(()=>{});applyMix(.5)}
const VS=[].concat(C.voice||[]);let vi=0,voiceOk=false;const voice=new Audio();voice.preload='auto';
let VOICE_WA=false;if(WA){try{AC.createMediaElementSource(voice).connect(VG);VOICE_WA=true}catch(e){VOICE_WA=false}}
function vtry(){if(vi<VS.length)voice.src=VS[vi++]}voice.onerror=()=>{voiceOk=false;vtry()};voice.oncanplay=()=>voiceOk=true;vtry();
$('#mus').onclick=e=>{e.stopPropagation();musOn=!musOn;$('#mus').textContent=musOn?'♪ On':'♪ Off';if(musOn){if(started&&!hold)bgm.play().catch(()=>{});applyMix(.4)}else{applyMix(.12);setTimeout(()=>{if(!musOn)bgm.pause()},600)}};
// ---------- particles ----------
const cv=$('#fx'),cx=cv.getContext('2d');let P=[],W,H;
function rs(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*d);cv.height=Math.round(H*d);cx.setTransform(d,0,0,d,0,0)}rs();let rt;const rsd=()=>{clearTimeout(rt);rt=setTimeout(()=>{if(Math.abs(innerWidth-W)>2||Math.abs(innerHeight-H)>140)rs()},200)};addEventListener('resize',rsd);addEventListener('orientationchange',()=>setTimeout(rs,300));
const COL=['#f472b6','#fbbf24','#fff','#818cf8','#22d3ee','#fb923c'];
function burst(x,y,n=60,hearts=false){if(RM)n=15;for(let i=0;i<n;i++){const a=Math.random()*6.28,s=2+Math.random()*7;P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:.12,l:1,d:.014+Math.random()*.01,r:3+Math.random()*5,c:COL[i%6],h:hearts&&i%2==0})}kick()}
function rain(n,hearts){for(let i=0;i<n;i++)P.push({x:Math.random()*W,y:-10,vx:Math.random()*2-1,vy:1+Math.random()*2.5,g:0,l:1,d:.003,r:4+Math.random()*4,c:COL[i%6],h:hearts,rect:!hearts});kick()}
let rainOn=null;
function heartPath(x,y,r){cx.beginPath();cx.moveTo(x,y+r*.4);cx.bezierCurveTo(x-r,y-r*.4,x-r*.5,y-r*1.1,x,y-r*.4);cx.bezierCurveTo(x+r*.5,y-r*1.1,x+r,y-r*.4,x,y+r*.4);cx.fill()}
// the particle loop only runs while there is something to draw: a rAF loop that never stops forces a style recalc of every running CSS animation each frame
let dirty=0,lpOn=0;function kick(){if(!lpOn){lpOn=1;requestAnimationFrame(loop)}}
function loop(){if(P.length||dirty){cx.clearRect(0,0,W,H);dirty=P.length>0;P=P.filter(p=>p.l>0&&p.y<H+20);if(P.length>420)P=P.slice(-420);for(const p of P){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.l-=p.d;cx.globalAlpha=Math.max(0,Math.min(1,p.l));cx.fillStyle=p.c;if(p.h)heartPath(p.x,p.y,p.r*1.6);else if(p.rect)cx.fillRect(p.x,p.y,p.r,p.r*1.6);else if(p.st){const r=p.r*1.7;cx.beginPath();cx.moveTo(p.x,p.y-r);cx.quadraticCurveTo(p.x,p.y,p.x+r,p.y);cx.quadraticCurveTo(p.x,p.y,p.x,p.y+r);cx.quadraticCurveTo(p.x,p.y,p.x-r,p.y);cx.quadraticCurveTo(p.x,p.y,p.x,p.y-r);cx.fill()}else{cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.28);cx.fill()}}requestAnimationFrame(loop)}else lpOn=0}
// one sparkle of the arrow trail (gold / pink stars + a few hearts), drawn on the particle canvas
function spark(x,y,vx,vy){P.push({x,y,vx,vy,g:.025,l:1,d:.045,r:1.5+Math.random()*2.1,c:['#ffd36e','#ff8fb5','#fff3b0','#ffffff','#ff5c93'][Math.random()*5|0],h:Math.random()<.25,st:Math.random()<.55});kick()}
function startRain(hearts,rate=400){stopRain();rainOn=setInterval(()=>rain(1,hearts&&Math.random()<.7),RM?900:rate*.4)}
function stopRain(){clearInterval(rainOn);rainOn=null}
let QUIET=0; // 1 while the microphone listens (no chimes then, they would be heard as a blow)
function fireworks(){const i=setInterval(()=>{if(!rainOn&&cur!==12&&cur!==5)return clearInterval(i);if(QUIET)return;burst(W*(.15+Math.random()*.7),H*(.1+Math.random()*.4),40);SFX.chime()},1500);timers.push(i)}
// ---------- floating dreamy layer (per page) ----------
const FLT={
 0:{e:['🦋','🎀','⭐','🫧','🌸','💗','✨'],m:['bob'],o:['#ff9ec9','#b9a3ff','#9fd2ff']},
 1:{e:['💗','🫧','✨','🦋','💕'],m:['rise'],n:6,o:['#ffb3d1','#cfe3ff','#e3d1ff']},   // p1 has its own rich scene: fewer floaters
 2:{e:['🫧','✨','💖','🌟','🎀'],m:['rise','bob'],o:['#ffb8dc','#c4b5fd','#ff9ed1']},
 3:{e:['🌸','🦋','🌷','🍃','✨','💮'],m:['fall','bob'],o:['#ffd9a8','#ffb8d9','#fff0b8']},
 4:{e:['✨','💫','⭐','🫧','💗'],m:['rise','bob'],o:['#ff7ab8','#ffa05a','#a78bfa']},
 6:{e:['🎈','🫧','✨','🎀','💗','🦋'],m:['rise'],o:['#ffcfa0','#c084fc','#7aa2ff']},
 7:{e:['✨','💗','🫧','🌸','💕'],m:['rise','bob'],n:5,o:['#ff8fb8','#a78bfa','#ffd27a']},   // album page: the pages are the stars, few floaters
 8:{e:['✨','⭐','🌙','💫','🫧'],m:['bob','fall'],o:['#8aa0ff','#c4a1ff','#6ee7f9']},
 10:{e:['🌸','💌','💗','🎀','✨','🌷'],m:['fall'],o:['#ff9ec6','#f0abfc','#fcd5a5']},
 11:{e:['🎉','✨','🎈','⭐','🫧'],m:['rise'],o:['#f472b6','#818cf8','#fbbf24']},
 12:{e:['🎈','🌷','🌸','🦋','✨','💖','🎀','⭐','🫧'],m:['rise','bob'],n:10,o:['#6366f1','#ec4899','#22d3ee']},
 13:{e:['🎵','🎶','💗','✨','🫧','🎀'],m:['rise'],o:['#ff9ed1','#a78bfa','#7dd3fc']},
 14:{e:['🦋','🌸','💗','✨','🎀','🌷'],m:['bob','fall'],n:6,o:['#ffb4a8','#f9a8d4','#c4b5fd']}
};FLT[5]=FLT[4];FLT[9]=FLT[8];
(function(){const R=(a,b)=>a+Math.random()*(b-a);
 $$('.pg').forEach(pg=>{const t=FLT[+pg.id.slice(1)];if(!t)return;const L=document.createElement('div');L.className='fl';
  t.o.forEach((c,i)=>{const o=document.createElement('b');o.className='orb';o.style.cssText=`--c:${c};--t:${R(14,22).toFixed(1)}s;left:${[8,92,45][i]}%;top:${[8,45,100][i]}%;animation-delay:-${R(0,10).toFixed(1)}s`;L.append(o)});
  const n=RM?6:(t.n||9);
  for(let i=0;i<n;i++){const s=document.createElement('span'),m=t.m[i%t.m.length];s.className=m;s.textContent=t.e[i%t.e.length];
   const T=m==='bob'?R(5,9):R(11,20);
   s.style.cssText=`left:${R(2,94).toFixed(1)}%;${m==='bob'?`top:${R(4,92).toFixed(1)}%;`:''}--z:${R(17,36).toFixed(0)}px;--t:${T.toFixed(1)}s;--w:${R(2.5,5).toFixed(1)}s;--dl:-${R(0,T).toFixed(1)}s;--dx:${R(-40,40).toFixed(0)}px;--op:${R(.6,.92).toFixed(2)}`;L.append(s)}
  pg.prepend(L)})})();
// ---------- navigation ----------
/* Job 18: memory book (memories.html) is the opening, then this journey */
// journey: memory book -> 2 wish+voice -> 4 cake -> 5 candle -> 19 music box -> 16 love meter -> 17 garden -> 20 jar -> 8 envelope -> 10 letter -> 11 video -> 18 stars -> 21 "Wait..." -> 22 3D treasure box -> 23 painting reveal -> 24 final message (the end).
// p12 (old final card) stays in the DOM but is not in the journey. Keep this comment ABOVE the line: a trailing // comment would swallow nextOf.
const FLOW=[2,4,5,19,16,17,20,8,10,11,18,21,22,23,24];
const nextOf=n=>{const i=FLOW.indexOf(n);return i<0?n+1:(FLOW[i+1]??n)};
// ---- S1 perf: pages that are not showing neither render nor run their infinite animations (SVG ones force a layout every frame) ----
const parkT=new WeakMap(),isInf=a=>{try{return a.effect.getComputedTiming().iterations===Infinity}catch(e){return false}};
function pgPark(p,ms){clearTimeout(parkT.get(p));parkT.set(p,setTimeout(()=>{if(p.classList.contains('on'))return;p.classList.add('off');p.getAnimations({subtree:true}).forEach(a=>{if(a.playState==='running'&&isInf(a)){a._pk=1;a.pause()}})},ms==null?1300:ms))}
function pgWake(p){clearTimeout(parkT.get(p));p.classList.remove('off');p.getAnimations({subtree:true}).forEach(a=>{if(a._pk){a._pk=0;a.play()}})}
setTimeout(()=>$$('.pg').forEach(p=>{if(!p.classList.contains('on'))pgPark(p,0)}),500);
function go0(n,seam,fast){LB.kill();g3kill();if(n>24)n=24;const old=seam?$$('.pg.on'):[];voice.pause();$('#vid').pause();hold=0;bgmResume();timers.forEach(t=>{clearTimeout(t);clearInterval(t)});timers=[];stopRain();$$('.pg').forEach(p=>{if(!old.includes(p)){if(p.classList.contains('on'))pgPark(p);p.classList.remove('on')}});if(seam)setTimeout(()=>old.forEach(p=>{p.classList.remove('on');pgPark(p,400)}),900);cur=n;setTheme(n);document.documentElement.classList.remove('ds');const frz=!fast&&document.documentElement.classList.contains('dg')&&scrollY>2; // direct switch (no iris) away from a SCROLLED page: keep it frozen while it fades out
 if(!frz)scrollTo(0,0);sxArm(n,frz?1000:0);$('#chd').classList.remove('show');
 later(()=>{pgWake($('#p'+n));$('#p'+n).classList.add('on');(init[n]||(()=>{}))();tagBn($('#p'+n));wrapEmoji($('#p'+n))},seam||cur===0&&!started?0:fast?40:350)}
// ---- N8d: iris wipe between pages (pink circle grows from the last tap, page swaps under it, then it fades) ----
let tapPt=[0,0,0],irisOn=0;addEventListener('pointerdown',e=>{tapPt=[e.clientX,e.clientY,performance.now()]},true);
function go(n,seam){const ir=$('#iris');if(n>24)n=24;if(irisOn&&!seam)return; // ignore double taps while the wipe runs
 if(!seam&&started&&n===cur)return; // the page we are already on: nothing happens (no accidental replay / double init)
 if(!ir||seam||RM||!started||n===5||n===8||n===10)return go0(n,seam);
 irisOn=1;setTimeout(()=>{irisOn=0},2500);const t=performance.now()-tapPt[2]<2000,x=t?tapPt[0]:innerWidth/2,y=t?tapPt[1]:innerHeight*.6,sz=Math.max(innerWidth,innerHeight)*.4,
  sc=(2*Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))/sz*1.08).toFixed(2);
 ir.style.translate=x+'px '+y+'px';
 ir.animate([{transform:'scale(0)',opacity:1},{transform:'scale('+sc+')',opacity:1}],{duration:520,easing:'cubic-bezier(.45,0,.75,.55)',fill:'forwards'}).onfinish=()=>{go0(n,seam,1);
  ir.animate([{transform:'scale('+sc+')',opacity:1},{transform:'scale('+sc+')',opacity:0}],{duration:420,easing:'ease-out',fill:'forwards'}).onfinish=()=>{ir.getAnimations().forEach(a=>a.cancel());irisOn=0}}}
$$('.go').forEach(b=>{const id=+b.closest('.pg').id.slice(1);b.addEventListener('click',()=>{if(cur===id)go(nextOf(id))})});
// ---- scroll-to-continue 3.0 (Job 10): once a page's own job is done the DOCUMENT scrolls (html.dg), so Safari collapses its bottom bar into the small pill like on any normal website.
// On pages with a "Keep going" button the real button is hidden; when the job is done a chevron MARK (no text) hints at scrolling and an "Up next" glass card
// (next page title + progress ring + the button) sits in the document right below the scene and rises as the page scrolls natively with the finger (NO JS-driven
// scroll transforms). The scene (.pg.sc) becomes an absolute 100svh box, its background moves to the fixed layer #dgbg (bar colours never move), decor stays fixed.
// Progress = scrollY / D with a CONSTANT D (Safari's bar collapse changes innerHeight mid-gesture). The card's button presses the page's real button. Stray taps do nothing. ----
// Job 11 (owner: "cake page and every page after it has no scroll"): every page from the tree on is document-scrollable FROM THE MOMENT IT OPENS (dgOn in sxArm), not only after its
// job is done, so Safari can collapse its bar everywhere. Ready (job done) only adds html.sxr + the Up-next card + the chevron. p0/p1 = intro, p2/p13 = chapter (html.ds) stay as they are.
const UDP=[3,4,5,19,6,16,7,14,17,20,8,10,11,18,12,21,22,23,24];
const ROOT=document.documentElement,DGB=$('#dgbg');
// ---- Job 15: memory book (memories.html) is part of the flow: p18 -> memories.html?flow=1 -> 'One more surprise' -> index.html?back=12 (welcome-back screen) -> p12 final card ----
const PK=C.pink||{},PKF=PK.enabled!==false&&PK.inFlow!==false&&!/[?&]noflow\b/.test(location.search); // ?noflow = test/preview switch: p18 goes straight to the final card
function pinkFlow(){if(!PKF)return false;try{SFX.chime()}catch(e){}document.body.style.transition='opacity .45s';document.body.style.opacity=0;setTimeout(()=>{location.href='memories.html?flow=1'},480);return true}
addEventListener('pageshow',e=>{if(e.persisted){document.body.style.transition='none';document.body.style.opacity=''}});
const NXB={3:'#g3',6:'#p6 .go',7:'#g7',10:'#p10 .go',11:'#g11',14:'#g14',16:'#g16',17:'#g17',18:'#g18',19:'#g19',20:'#g20',12:'#replay',24:'#fa24'};
// title shown on the card = the page that comes NEXT (key = page you are on). Override in config.js: nextTitles:{3:"..."}
const NXT={3:'A little wish ✨',19:'Pop the balloons 🎈',6:'A very serious question 🧐',16:'Our love album 💞',7:'All of us, together 💗',14:'Planted just for you 🌷',17:'A jar full of reasons 💌',20:'A letter, just for you 💌',10:'A wish in motion 🎬',11:'Connect our stars ✨',18:PKF?(PK.nextTitle||'Our memory book 📖'):((C.treasure&&C.treasure.nextTitle)||'One more surprise 🎁'),24:(C.treasure&&C.treasure.againTitle)||'Watch it all again'};
const SX={n:-1,b:null,pg:null,card:null,u:null,ring:null,mk:null,mo:null,rdy:0,raf:0,live:0,full:0,mkOn:0,t1:0,t2:0,force:0,D:0,ud:0,hold:0,ft:0};
const RING=125.66; // circumference of the r=20 progress ring
// document-scroll mode on/off. dgOn copies the page's background onto the fixed layer #dgbg BEFORE the page loses it (.pg.sc{background:none}); a page without its own
// background (p16-p20) shows the html gradient (setTheme), which is copied instead, so nothing changes visually when the mode switches on.
function dgOn(pg){if(scrollY>0)scrollTo(0,0);const cs=getComputedStyle(pg),own=cs.backgroundImage!=='none'||!/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(cs.backgroundColor),s=own?cs:getComputedStyle(ROOT);
 DGB.style.cssText='background-image:'+s.backgroundImage+';background-color:'+s.backgroundColor+';background-size:'+s.backgroundSize+';background-position:'+s.backgroundPosition+';background-repeat:'+s.backgroundRepeat+';z-index:'+(own?1:0);
 pg.classList.add('sc');ROOT.classList.add('dg')}
function dgOff(){ROOT.classList.remove('dg','sxr')}
function sxClear(frz){const pg=SX.pg,card=SX.card;if(SX.mo){SX.mo.disconnect();SX.mo=null}
 removeEventListener('scroll',sxOnScroll);if(SX.raf){cancelAnimationFrame(SX.raf);SX.raf=0}clearTimeout(SX.ft);SX.ft=0;
 if(frz&&SX.hold){frz=0;scrollTo(0,0)} // a 2nd switch while the 1st freeze still runs: nothing worth keeping any more
 // leaving: back to the normal fixed-page layout at once (the iris wipe covers the switch; go0 already did scrollTo(0,0)); whatever an earlier freeze left behind goes too.
 // frz = direct switch (no iris: ->5 ->8 ->10, seam, reduced motion) away from a SCROLLED page: that page stays scrolled while it fades out and its card fades; the new page opens in
 // the normal layout meanwhile and enters document-scroll mode (sxStart) when the freeze is over, so a scrolled old page never jumps and a new page never starts scrolled.
 $$('.pg.sc').forEach(p=>{if(!(frz&&p===pg))p.classList.remove('sc')});$$('.upn').forEach(u=>{if(!(frz&&u===card))u.remove()});
 if(frz&&pg){if(card)card.classList.add('bye');SX.ft=setTimeout(()=>{SX.ft=0;pg.classList.remove('sc');if(card)card.remove();dgOff();scrollTo(0,0);sxStart()},frz)}
 else dgOff();
 const mk=$('#mark');if(mk)mk.classList.remove('on');
 Object.assign(SX,{n:-1,b:null,pg:null,card:null,u:null,ring:null,mk:mk,rdy:0,live:0,full:0,mkOn:0,t1:0,t2:0,force:0,D:0,ud:0,hold:0});return frz&&pg?1:0}
function sxArm(n,frz){const fz=sxClear(frz);SX.n=n;if(C.scrollNext===false)return;const pg=$('#p'+n);if(!pg)return;const ud=UDP.includes(n),q=NXB[n],b=q&&$(q);if(!ud&&!b)return;
 SX.pg=pg;SX.ud=ud?1:0;if(ud){if(fz)SX.hold=1;else dgOn(pg)} // document scroll from the moment the page opens (Job 11); after a freeze sxStart does it
 if(!b)return; // p4 p5 p8: just the scroll range (bar collapse), no card
 SX.b=b;b.classList.add('nxh');
 const nt=C.nextTitles||{},end=n===12||n===24,kick=end?'THE END ♡':'UP NEXT',ttl=end?(nt[n]||NXT[n]||'Watch it all again'):(nt[n]||NXT[n]||'Keep going'),lab=n===12?'Play again ✨':n===24?((C.treasure&&C.treasure.finalAgain)||'↺ Start again'):(b.textContent.trim()||'Keep going ✨');
 const el=document.createElement('div');el.className='upn';
 el.innerHTML='<div class="upc"><div class="upt"><svg class="upr" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="upg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff7aa8"/><stop offset="1" stop-color="#9b6dff"/></linearGradient></defs><circle class="upb" cx="24" cy="24" r="20"/><circle class="upf" cx="24" cy="24" r="20"/><path class="upm" d="M16.5 28.5l7.5-7.5 7.5 7.5"/><path class="upv" d="M16 24.5l5.6 5.6L32.5 19"/></svg><div class="upx"><small></small><b></b></div></div><button class="btn upk" type="button"></button></div>';
 const u=el.firstChild;u.querySelector('small').textContent=kick;u.querySelector('b').textContent=ttl;const k=u.querySelector('.upk');k.textContent=lab;k.setAttribute('aria-label',lab.replace(/[^\w\s,.!'’-]/g,'').trim()+': '+ttl.replace(/[^\w\s,.!'’-]/g,'').trim());
 k.onclick=()=>{if(!SX.live||cur!==SX.n)return;const r=k.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,24);try{k.animate([{transform:'scale(.95)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:280,easing:'cubic-bezier(.3,1.6,.5,1)'})}catch(e){}SX.b.click()};
 document.body.appendChild(el);SX.card=el;SX.u=u;SX.ring=u.querySelector('.upf'); // body level: it must sit OUTSIDE the clipped scene so it extends the document's scroll range
 SX.mo=new MutationObserver(sxCheck);SX.mo.observe(b,{attributes:true,attributeFilter:['class','style']});later(sxCheck,n===3?5200:n===12?6500:1100)}
function sxStart(){if(!SX.pg||cur!==SX.n)return;SX.hold=0;if(SX.ud)dgOn(SX.pg);sxCheck()} // end of a freeze (see sxClear): the new page enters document-scroll mode now
function sxCheck(){const b=SX.b,pg=SX.pg;if(!b||cur!==SX.n||SX.hold)return;const r=getComputedStyle(b).display!=='none';if(r===!!SX.rdy)return;SX.rdy=r?1:0;
 if(r){if(!SX.ud)dgOn(pg);ROOT.classList.add('sxr');addEventListener('scroll',sxOnScroll,{passive:true});
  requestAnimationFrame(()=>{if(cur!==SX.n||!SX.rdy)return;const se=document.scrollingElement;SX.D=Math.max(60,(SX.card.offsetTop||innerHeight)*.34); // full = 34% of a screen of scrolling
   if(se.scrollHeight-innerHeight<24){SX.force=1;SX.card.classList.add('force')}sxProg();later(()=>{if(cur===SX.n&&SX.rdy&&!SX.force&&document.scrollingElement.scrollTop<14)sxMark(1)},650)})} // the page scrolls from the moment it opens (Job 11): no chevron when she is already scrolled
 else{removeEventListener('scroll',sxOnScroll);ROOT.classList.remove('sxr');sxMark(0);SX.live=SX.full=0;if(SX.u){SX.u.classList.remove('live','full');SX.u.style.opacity=''}}}
function sxMark(on){if(!SX.mk||on===SX.mkOn)return;SX.mkOn=on;SX.mk.classList.toggle('on',!!on)}
function sxOnScroll(){if(!SX.raf)SX.raf=requestAnimationFrame(sxProg)}
function sxProg(){SX.raf=0;const pg=SX.pg,u=SX.u;if(!pg||!u||cur!==SX.n||!SX.rdy)return;
 const se=document.scrollingElement,st=se.scrollTop,mx=Math.max(1,se.scrollHeight-innerHeight),D=Math.max(1,Math.min(SX.D||mx,mx*.98)), // constant D; mx only guards a tiny scroll range
  p=SX.force?1:Math.max(0,Math.min(1,st/D));
 u.style.opacity=Math.max(0,Math.min(1,(p-.03)/.45)).toFixed(3);
 u.style.transform='translate3d(0,'+((1-p)*30).toFixed(1)+'px,0) scale('+(.94+.06*p).toFixed(3)+')';
 SX.ring.style.strokeDashoffset=(RING*(1-p)).toFixed(1);
 sxMark(st<14&&!SX.force?1:0);
 const live=p>.5?1:0;if(live!==SX.live){SX.live=live;u.classList.toggle('live',!!live);if(live&&started)SFX.pop()}
 const full=p>.96?1:0;if(full!==SX.full){SX.full=full;u.classList.toggle('full',!!full);if(full&&started)SFX.chime()}
 if(p>.33&&!SX.t1){SX.t1=1;if(started)SFX.star(3)}else if(p<.22)SX.t1=0;
 if(p>.66&&!SX.t2){SX.t2=1;if(started)SFX.star(5)}else if(p<.55)SX.t2=0}
const init={};
// ---------- 1: Cupid's Bow v4 (aim at the hearts) - Job 12 ----------
const HRT='M50 88C10 55 0 35 0 22 0 9 10 0 24 0c11 0 21 6 26 15C55 6 65 0 76 0c14 0 24 9 24 22 0 13-10 33-50 66z'; // 100x88 heart
const hsc=(s,cx=50,cy=42)=>`transform="translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})"`;
const GLOSS='<path d="M14 21c0-8 5-13 13-13" stroke="#fff" stroke-opacity=".9" stroke-width="5.5" fill="none" stroke-linecap="round"/><ellipse cx="36" cy="14" rx="8" ry="3.5" fill="#fff" opacity=".45" transform="rotate(-20 36 14)"/><path d="M73 20c3 3 5 6 5 10" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>';
const STAR5='M50 30l3.4 7.2 7.8 1-5.7 5.3 1.6 7.7L50 47.4l-7.1 3.8 1.6-7.7-5.7-5.3 7.8-1z'; // 5-point star centred on (50,41)
// main target = heart-shaped archery target: rose rim, cream / rose / cream rings, gold bullseye heart with a star
const TGTSVG=()=>`<svg viewBox="-6 -6 112 100"><defs><radialGradient id="tg0" cx="34%" cy="24%" r="85%"><stop offset="0" stop-color="#ff9fc0"/><stop offset=".55" stop-color="#ff4d84"/><stop offset="1" stop-color="#b3125c"/></radialGradient><radialGradient id="tg1" cx="35%" cy="30%"><stop offset="0" stop-color="#fff6c2"/><stop offset=".55" stop-color="#f7bf3f"/><stop offset="1" stop-color="#b9770e"/></radialGradient></defs><path d="${HRT}" fill="url(#tg0)" stroke="#ffd36e" stroke-width="3.6" stroke-linejoin="round"/>${[[.8,'#fff4e8'],[.6,'#e8336f'],[.4,'#fff4e8']].map(([s,c])=>`<path d="${HRT}" ${hsc(s)} fill="${c}" stroke="#ffffffb3" stroke-width="${(1.1/s).toFixed(2)}" stroke-linejoin="round"/>`).join('')}<path d="${HRT}" ${hsc(.23)} fill="url(#tg1)" stroke="#fff" stroke-width="${(1.8/.23).toFixed(1)}" stroke-linejoin="round"/><path d="${STAR5}" ${hsc(.42,50,41)} fill="#fff" opacity=".95"/>${GLOSS}</svg>`;
// decoys = glossy gem hearts (each one hides a love note)
const GEMSVG=(i,c)=>`<svg viewBox="-4 -4 108 98"><defs><radialGradient id="hg${i}" cx="34%" cy="24%" r="85%"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient></defs><path d="${HRT}" fill="url(#hg${i})" stroke="${c[2]}" stroke-opacity=".4" stroke-width="1.6" stroke-linejoin="round"/><path d="${HRT}" ${hsc(.66)} fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.5" stroke-linejoin="round"/>${GLOSS}</svg>`;
let T1=0; // run token of the bow page: a re-opened page kills the old rAF loop
// haptics (config haptics:false = off). Android: navigator.vibrate. iPhone (iOS 18 Safari): click on a hidden <input type=checkbox switch> label inside a touch handler. Silent no-op anywhere else.
let hapL=null,rz1=null;   // rz1 = the resize guard of the bow page
function hap(k){if(C.haptics===false)return;try{
 if(navigator.vibrate){navigator.vibrate(k===3?[16,40,26]:k===2?14:9);return}
 if(!hapL){hapL=document.createElement('label');hapL.setAttribute('aria-hidden','true');hapL.style.cssText='position:fixed;left:-9px;top:0;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none';const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');hapL.appendChild(i);document.body.appendChild(hapL)}
 hapL.click();if(k===3)setTimeout(()=>{try{hapL.click()}catch(_){}},70)}catch(_){}}
init[1]=()=>{const A=$('#arena'),p1=$('#p1'),svg=$('#aim'),tt=$('#toast'),pm=$('#pm'),pmh=[...pm.children],hint=$('#bhint'),bh=$('#bhelp');
 ['#bsc','#bsig','#btg','#brib'].forEach(q=>{$(q).innerHTML=''});svg.innerHTML='';pm.className='';hint.classList.remove('off');pmh.forEach(e=>e.className='');A.style.cssText='';p1.classList.remove('slow','hs');
 A.querySelectorAll('.bgh,.bnote').forEach(e=>e.remove());tt.classList.remove('show');bh.classList.remove('vis');
 $('#bt').textContent=C.bowTitle||'a little something, for you';hint.textContent=C.bowHint||'pull back · aim · let go';bh.textContent=C.bowHelp||'let love aim it ♡';
 const notes=Array.isArray(C.bowNotes)&&C.bowNotes.length?C.bowNotes:['you make ordinary days feel special','thank you for being you',"I'm so lucky it's you",'you deserve every good thing','my favourite person, always'];
 const w=A.clientWidth,h=A.clientHeight,bx=w/2,by=h*.74,HW=Math.min(100,w*.245),gy=by-50,rest=[bx,by+18],L=104,MAXP=150,MINP=52,K=[bx-31,gy+1];
 const f1=v=>v.toFixed(1),pf=p=>f1(p[0])+' '+f1(p[1]);
 // ---- scene: soft clouds, bokeh, mist, the magic circle under the bow, ribbon tails
 let sd=1411;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 $('#bsc').innerHTML='<i class="bcl c1"></i><i class="bcl c2"></i><i class="bcl c3"></i><i id="bmist"></i>'+Array.from({length:14},(_,i)=>{const s=5+rn()*10;return`<i class="bk${i%3===0?' t':''}" style="left:${(rn()*96+2).toFixed(1)}%;top:${(9+rn()*76).toFixed(1)}%;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;animation-delay:${(rn()*3).toFixed(1)}s"></i>`}).join('');
 const sg=$('#bsig'),hm=(a,r,s)=>`<path d="${HRT}" transform="translate(${(Math.cos(a)*r).toFixed(1)} ${(Math.sin(a)*r).toFixed(1)}) rotate(${(a*57.29578+90).toFixed(0)}) scale(${s}) translate(-50 -44)" fill="#ec5aa0" opacity=".55"/>`,tri=o=>[0,2,4].map(i=>{const a=(i+o)/6*6.2832-1.5708;return(Math.cos(a)*80).toFixed(1)+','+(Math.sin(a)*80).toFixed(1)}).join(' ');
 sg.style.cssText=`left:${bx}px;top:${by+66}px`;
 sg.innerHTML=`<svg viewBox="-130 -130 260 260"><defs><radialGradient id="sgG"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle r="127" fill="url(#sgG)"/><circle r="124" fill="none" stroke="#ec5aa0" stroke-opacity=".78" stroke-width="2.2"/><circle r="113" fill="none" stroke="#ec5aa0" stroke-opacity=".42" stroke-width="1.2"/>${Array.from({length:12},(_,i)=>hm(i/12*6.2832,119,.1)).join('')}</svg><div class="rot"><svg viewBox="-130 -130 260 260"><circle r="96" fill="none" stroke="#f0b73b" stroke-opacity=".8" stroke-width="2.6" stroke-dasharray="1 9.5" stroke-linecap="round"/><polygon points="${tri(0)}" fill="none" stroke="#f0b73b" stroke-opacity=".6" stroke-width="1.5" stroke-linejoin="round"/><polygon points="${tri(1)}" fill="none" stroke="#f0b73b" stroke-opacity=".6" stroke-width="1.5" stroke-linejoin="round"/><circle r="40" fill="none" stroke="#ec5aa0" stroke-opacity=".35" stroke-width="1.2"/></svg></div>`;
 $('#brib').innerHTML=[['26deg',0],['-8deg',1.7]].map(([a,dl])=>`<div class="rt" style="left:${f1(K[0]-10)}px;top:${f1(K[1]+1)}px;--a:${a};animation-delay:-${dl}s"><svg viewBox="0 0 20 44"><path d="M3 0h12c-1 12 1 26 3 40l-9-6-8 6C3 26 2 12 3 0z" fill="#e8408a" stroke="#ffd0e3" stroke-width=".9" stroke-linejoin="round"/><path d="M6 2c-.6 12 0 24-1.6 34" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1" stroke-linecap="round"/></svg></div>`).join('');
 pm.style.cssText=`left:${f1(bx+HW+24)}px;top:${f1(by-50)}px`;
 // ---- hearts: 1 big golden archery target (goes to the next page) + 2 gem decoys (just pop)
 const HD=[{m:1,cx:.5,cy:.24,w:Math.min(w*.4,180),g:'#ff3d7f',s:TGTSVG()},{cx:.17,cy:.46,w:Math.min(w*.18,80),g:'#b78cff',s:GEMSVG(1,['#f3e6ff','#b78cff','#5b2fa0'])},{cx:.84,cy:.36,w:Math.min(w*.2,88),g:'#ff9a76',s:GEMSVG(2,['#ffe3d1','#ff9a76','#c2410c'])}];
 const hearts=HD.map((d,i)=>{const el=document.createElement('div'),ht=d.w*(d.m?100/112:98/108);el.className='hrt'+(d.m?' main':'');el.style.cssText=`width:${d.w}px;left:${f1(d.cx*w-d.w/2)}px;top:${f1(d.cy*h-ht/2)}px;--g:${d.g};--d:${(2.6+i*.7).toFixed(1)}s`;el.innerHTML='<i class="hgl"></i>'+(d.m?'<div class="hor"><b>✦</b><b>✦</b><b>✦</b></div>':'')+d.s;$('#btg').appendChild(el);return{el,m:!!d.m}});
 // ---- bow + arrow art (rendering layer: renderBow(string nock) flexes the limbs, the arrow is one rigid group)
 const defs=`<defs><linearGradient id="bwG" gradientUnits="userSpaceOnUse" x1="${f1(bx-HW)}" y1="0" x2="${f1(bx+HW)}" y2="0"><stop offset="0" stop-color="#b9675f"/><stop offset=".22" stop-color="#e9a78a"/><stop offset=".5" stop-color="#ffe9d8"/><stop offset=".78" stop-color="#e9a78a"/><stop offset="1" stop-color="#b9675f"/></linearGradient><radialGradient id="gdG" cx="35%" cy="30%"><stop offset="0" stop-color="#fff6c2"/><stop offset=".6" stop-color="#f7bf3f"/><stop offset="1" stop-color="#b9770e"/></radialGradient><linearGradient id="gpG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0689c"/><stop offset="1" stop-color="#a81456"/></linearGradient><radialGradient id="rbG" cx="35%" cy="28%"><stop offset="0" stop-color="#ffa3c2"/><stop offset=".55" stop-color="#ff3d7f"/><stop offset="1" stop-color="#8f0e48"/></radialGradient><linearGradient id="shG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf2"/><stop offset=".5" stop-color="#f6dcb8"/><stop offset="1" stop-color="#d9a96c"/></linearGradient><linearGradient id="fdG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff7fae"/><stop offset="1" stop-color="#ffd6e5"/></linearGradient><clipPath id="gpC"><rect x="-27" y="-10" width="54" height="20" rx="10"/></clipPath></defs>`;
 const body='<path id="bwS" fill="#8a2a5a" opacity=".16" transform="translate(3 7)"/><path id="bwS2" fill="none" stroke="#8a2a5a" stroke-opacity=".07" stroke-width="9" stroke-linejoin="round" transform="translate(2 5)"/><path id="bwL" fill="url(#bwG)" stroke="#9c5550" stroke-width=".9" stroke-linejoin="round"/><path id="bwH" fill="none" stroke="#fff" stroke-opacity=".62" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle id="tpL" r="5.2" fill="url(#gdG)" stroke="#b9770e" stroke-width=".8"/><circle id="tpR" r="5.2" fill="url(#gdG)" stroke="#b9770e" stroke-width=".8"/>';
 const grip=`<g transform="translate(${f1(bx)} ${f1(gy)})"><rect x="-27" y="-10" width="54" height="20" rx="10" fill="url(#gpG)" stroke="#f7bf3f" stroke-width="1.3"/><g clip-path="url(#gpC)"><path d="M-26 11l10-22M-14 11l10-22M-2 11l10-22M10 11l10-22M22 11l10-22" stroke="#ffd0e3" stroke-opacity=".5" stroke-width="2.6"/></g><rect x="-25" y="-8" width="50" height="16" rx="8" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".7" stroke-dasharray="1.4 2.6"/><circle cx="-13" cy="0" r="2.4" fill="url(#gdG)" stroke="#b9770e" stroke-width=".6"/><path d="${HRT}" transform="translate(14 -.5) scale(.215) translate(-50 -44)" fill="url(#rbG)" stroke="#ffe6a8" stroke-width="5" stroke-linejoin="round"/><ellipse cx="11.6" cy="-3.2" rx="2.2" ry="1.1" fill="#fff" opacity=".85" transform="rotate(-25 11.6 -3.2)"/></g><g transform="translate(${f1(K[0])} ${f1(K[1])})"><path d="M0 0C-4-9-15-10-15-3-15 3-6 3 0 0Z" fill="#ec4f8f" stroke="#ffd0e3" stroke-width=".7"/><path d="M0 0C4-9 15-10 15-3 15 3 6 3 0 0Z" fill="#ec4f8f" stroke="#ffd0e3" stroke-width=".7"/><circle r="3.2" fill="#c0286e" stroke="#ffd0e3" stroke-width=".7"/></g>`;
 const strS='<polyline id="strG" fill="none" stroke="#ff7aa8" stroke-opacity="0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><polyline id="str" fill="none" stroke="#6e3d2e" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/><polyline id="strH" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".6" stroke-linejoin="round"/>';
 const feath=[2,15].map(k=>`M${k} -2L${k+13} -11.5L${k+26} -11.5L${k+12} -2ZM${k} 2L${k+13} 11.5L${k+26} 11.5L${k+12} 2Z`).join('');
 const arrow=`<g id="arrow"><rect x="-3" y="-7" width="${L-8}" height="14" rx="7" fill="#ff7aa8" opacity=".2"/><path d="${feath}" fill="url(#fdG)" stroke="#fff" stroke-width=".9" stroke-linejoin="round"/><rect x="0" y="-1.9" width="${L-15}" height="3.8" rx="1.9" fill="url(#shG)" stroke="#c98a55" stroke-width=".6"/><rect x="${L-34}" y="-2.2" width="2.4" height="4.4" fill="#ff7aa8"/><rect x="${L-29}" y="-2.2" width="1.6" height="4.4" fill="#ffd36e"/><circle cx="1.6" cy="0" r="3.1" fill="url(#gdG)" stroke="#b9770e" stroke-width=".6"/><path d="${HRT}" transform="translate(${L} 0) rotate(-90) scale(.245) translate(-50 -88)" fill="url(#gdG)" stroke="#fff" stroke-width="4.5" stroke-linejoin="round"/></g>`;
 const pvh=Array.from({length:16},(_,k)=>k%2?'<path d="M50 0Q54 40 100 44Q54 48 50 88Q46 48 0 44Q46 40 50 0Z"/>':`<path d="${HRT}"/>`).join('');
 svg.innerHTML=defs+'<g id="pv" style="display:none">'+pvh+'</g>'+body+grip+strS;
 {const o=$('#arw');if(o)o.remove();const d=document.createElement('div');d.id='arw';d.innerHTML=`<svg width="${L+36}" height="44" viewBox="-14 -22 ${L+36} 44">${arrow}</svg>`;svg.after(d)}   // the arrow = its own layer: moved by transform only (no SVG repaint per frame)
 const bwL=$('#bwL'),bwS=$('#bwS'),bwS2=$('#bwS2'),bwH=$('#bwH'),tpL=$('#tpL'),tpR=$('#tpR'),str=$('#str'),strG=$('#strG'),strH=$('#strH'),arw=$('#arrow'),aw=$('#arw');
 const cub=(a,b,c,d,t)=>{const m=1-t,m3=m*m*m,a3=3*m*m*t,b3=3*m*t*t,c3=t*t*t;return[m3*a[0]+a3*b[0]+b3*c[0]+c3*d[0],m3*a[1]+a3*b[1]+b3*c[1]+c3*d[1]]};
 const NS=13;
 const renderBow=(Pn,fx)=>{const p=Math.max(-.35,Math.min(1,fx===undefined?Math.hypot(Pn[0]-rest[0],Pn[1]-rest[1])/MAXP:fx)),ty=by+18+18*p,xi=8*p,tl=[bx-HW+xi,ty],tr=[bx+HW-xi,ty],g=[bx,gy],
   l1=[tl[0]-14+16*p,ty-44+10*p],l2=[bx-HW*.55,gy],r2=[bx+HW*.55,gy],r1=[tr[0]+14-16*p,ty-44+10*p],pts=[];
  for(let i=0;i<=NS;i++)pts.push(cub(tl,l1,l2,g,i/NS));for(let i=1;i<=NS;i++)pts.push(cub(g,r2,r1,tr,i/NS));
  const n=pts.length,o=[],q=[],hl=[];
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;const t=1-Math.abs(i-NS)/NS,wd=2.6+5.6*Math.pow(t,1.3);o.push([pts[i][0]+dy*wd,pts[i][1]-dx*wd]);q.push([pts[i][0]-dy*wd,pts[i][1]+dx*wd]);if(i>1&&i<n-2)hl.push([pts[i][0]+dy*wd*.5,pts[i][1]-dx*wd*.5])}
  const d='M'+o.map(pf).join('L')+'L'+q.reverse().map(pf).join('L')+'Z';
  bwL.setAttribute('d',d);bwS.setAttribute('d',d);bwS2.setAttribute('d',d);bwH.setAttribute('d','M'+hl.map(pf).join('L'));
  tpL.setAttribute('cx',f1(tl[0]));tpL.setAttribute('cy',f1(tl[1]));tpR.setAttribute('cx',f1(tr[0]));tpR.setAttribute('cy',f1(tr[1]));
  const sp=pf(tl)+' '+pf(Pn)+' '+pf(tr);str.setAttribute('points',sp);strH.setAttribute('points',sp);strG.setAttribute('points',sp);strG.setAttribute('stroke-opacity',(.05+.3*Math.max(0,p)).toFixed(2))};
 // ---- physics: launch speed grows with the pull, gravity bends the flight. The path is an exact parabola of time, so the aim preview,
 //      the (invisible) aim assist and the real flight always agree. Arena coordinates in px, t in seconds.
 const V0=720,V1=900,GR=900,TMAX=1.1,EMB=0,rad=Math.PI/180;
 let P=rest.slice(),u=[0,-1],state=0,sx=0,sy=0,lit=0,miss=0,asc=1,raf=0,last=0,fl=null,vib=null,np=null,stk=null,dirty=0,pvOn=0,T=[],au=null,co=null,coN=0,touched=0,nk=0,noteEl=null;   // state: 0 idle, 1 drawing, 2 string springs back (no shot), 3 arrow flying, 4 arrow stuck (finale), 5 auto-shot (help button), 6 coach ghost
 const tok=++T1;
 const toast=t=>{tt.textContent=t;tt.classList.remove('show');void tt.offsetWidth;tt.classList.add('show')};
 const angOf=v=>Math.atan2(v[1],v[0])/rad;
 const setArrow=(x,y,a,s)=>{aw.style.transform=`translate(${f1(x)}px,${f1(y)}px) rotate(${a.toFixed(2)}deg)${s===1?'':' scale('+s.toFixed(3)+')'}`};
 const draw=(sp,a,fx)=>{renderBow(sp,fx);setArrow(sp[0],sp[1],a,asc)};
 const aim=()=>{const vx=rest[0]-P[0],vy=rest[1]-P[1],vm=Math.hypot(vx,vy);u=vm>4?[vx/vm,vy/vm]:[0,-1]};
 const pull=()=>Math.hypot(P[0]-rest[0],P[1]-rest[1]);
 const setLit=n=>{if(n===lit)return;lit=n;pmh.forEach((e,i)=>{e.classList.toggle('on',i<n);e.classList.toggle('full',n===5)});pm.classList.toggle('on',n>0)};
 const lau=(Pn,uu)=>{const p=Math.min(1,Math.hypot(Pn[0]-rest[0],Pn[1]-rest[1])/MAXP),s=V0+V1*p;return{x:Pn[0]+uu[0]*L,y:Pn[1]+uu[1]*L,vx:uu[0]*s,vy:uu[1]*s,p}};   // tip start + velocity
 const at=(l,t)=>[l.x+l.vx*t,l.y+l.vy*t+.5*GR*t*t];
 const rot=(v,d)=>{const c=Math.cos(d),s=Math.sin(d);return[v[0]*c-v[1]*s,v[0]*s+v[1]*c]};
 const sgd=(a,b,c)=>{const dx=b[0]-a[0],dy=b[1]-a[1],m=dx*dx+dy*dy,t=m?Math.max(0,Math.min(1,((c[0]-a[0])*dx+(c[1]-a[1])*dy)/m)):0;return Math.hypot(a[0]+dx*t-c[0],a[1]+dy*t-c[1])};
 // hit circles of the live hearts, read at release (the 9px bob is ignored while the arrow flies)
 const readT=()=>{const ab=A.getBoundingClientRect();T=hearts.filter(q=>!q.dead).map(q=>{const r=q.el.getBoundingClientRect(),R=Math.min(r.width,r.height)*.47;return{h:q,c:[r.left+r.width/2-ab.left,r.top+r.height*.46-ab.top],R,Rh:R*(q.m?1:1.1)}})};
 // first heart the path enters (exact segment/circle test on 8ms slices)
 const scan=l=>{const H=.008;for(let t=0;t<TMAX;t+=H){const a=at(l,t),b=at(l,t+H);if(a[1]>h+400||a[0]<-300||a[0]>w+300)break;let best=null;
   for(const q of T){const dx=a[0]-q.c[0],dy=a[1]-q.c[1],ex=b[0]-a[0],ey=b[1]-a[1],A2=ex*ex+ey*ey,B=dx*ex+dy*ey,C2=dx*dx+dy*dy-q.Rh*q.Rh;let s;if(C2<=0)s=0;else{const D=B*B-A2*C2;if(!A2||D<0)continue;s=(-B-Math.sqrt(D))/A2;if(s<0||s>1)continue}if(!best||s<best.s)best={q,s}}
   if(best){let tt=t+best.s*H;
    if(best.q.h.m){const c=best.q.c;let dm=1e9;for(let v=tt;v<=tt+.16;v+=.004){const pp=at(l,v),d=Math.hypot(pp[0]-c[0],pp[1]-c[1]);if(d<dm){dm=d;tt=v}else if(d>dm+1)break}}   // the big heart: the arrow keeps flying until it is as close to the centre as its path gets (a bullseye ends dead centre)
    return{q:best.q,t:tt,pt:at(l,tt)}}}return null};
 const near=(l,c)=>{let m=1e9;for(let t=0;t<TMAX;t+=.008){const d=sgd(at(l,t),at(l,t+.008),c);if(d<m)m=d}return m};
 // invisible "love guides the arrow": a near miss of the big heart is nudged (<= 7 degrees) so it still lands; more help after 3 / 5 misses (config bowAssist:false = off)
 const assist=(Pn,uu)=>{const l=lau(Pn,uu),M=T.find(q=>q.h.m);if(!M||C.bowAssist===false)return{l,uu,as:0};
  const mul=miss>=5?1.5:miss>=3?1.25:1,d0=near(l,M.c);if(d0<=M.R*.5||d0>=M.R*1.55*mul)return{l,uu,as:0};
  let bd=d0,bu=uu,got=0;
  for(let k=1;k*.5<=7*mul&&!got;k++)for(const sgn of[-1,1]){const u2=rot(uu,sgn*k*.5*rad),d=near(lau(Pn,u2),M.c);if(d<bd){bd=d;bu=u2}if(d<=M.R*.5){got=1;break}}
  return bd<M.R*.9?{l:lau(Pn,bu),uu:bu,as:1}:{l,uu,as:0}};
 // aim preview: 16 little hearts / stars on the predicted path (raw path, no assist), one every 45ms of flight
 const pv=$('#pv'),pvk=[...pv.children];
 const preview=()=>{const p=pull()/MAXP;if(p<.2){if(pvOn){pv.style.display='none';pvOn=0}return}
  if(!pvOn){pv.style.display='';pvOn=1}pv.classList.toggle('full',p>=.98);const l=lau(P,u),ht=scan(l),te=ht?ht.t:9;   // the dots stop where the path reaches a heart
  for(let k=0;k<16;k++){if((k+1)*.045>te){pvk[k].setAttribute('opacity',0);continue}const q=at(l,(k+1)*.045),r=6.6-3.6*k/15;pvk[k].setAttribute('transform',`translate(${f1(q[0])} ${f1(q[1])}) scale(${(r/50).toFixed(3)}) translate(-50 -44)`);pvk[k].setAttribute('opacity',(1-.85*k/15).toFixed(2))}};
 // slow-mo finish: the arena pushes in 6% about the big heart + a soft rose vignette (not with reduced motion)
 const camera=c=>{A.style.transformOrigin=f1(c[0])+'px '+f1(c[1])+'px';A.style.transition='transform .6s cubic-bezier(.2,.7,.2,1)';A.style.transform='scale(1.06)';p1.classList.add('slow')};
 const uncam=()=>{A.style.cssText='';p1.classList.remove('slow')};
 // the arrow sticks in the heart (a clone inside the heart element, so it bobs / squashes / pulses with it) and wobbles
 const stkT=th=>`translate(${f1(stk.x)} ${f1(stk.y)}) rotate(${(stk.a+th).toFixed(2)}) translate(${EMB-L} 0)`;
 const stkStep=now=>{const k=Math.max(0,(now-stk.t0)/1000);if(k>.8){stk.g.setAttribute('transform',stkT(0));stk=null;return}stk.g.setAttribute('transform',stkT(7*Math.exp(-5*k)*Math.sin(k*44)))};
 const stick=(q,pt,a)=>{const ab=A.getBoundingClientRect(),sA=ab.width/A.offsetWidth||1,r=q.el.getBoundingClientRect(),sH=r.width/q.el.offsetWidth||1,cl=arw.cloneNode(true),s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  cl.removeAttribute('id');s.setAttribute('class','stk');s.appendChild(cl);q.el.appendChild(s);
  stk={g:cl,x:(ab.left+pt[0]*sA-r.left)/sH,y:(ab.top+pt[1]*sA-r.top)/sH,a,t0:performance.now()};stkStep(stk.t0)};
 const squash=el=>{try{el.animate([{scale:1},{scale:1.2},{scale:.93},{scale:1.07},{scale:1}],{duration:520,easing:'ease-out'})}catch(_){}};
 const nock=first=>{P=rest.slice();u=[0,-1];fl=null;vib=null;stk=null;state=0;setLit(0);uncam();aw.style.display='';
  if(first===1){asc=1;aw.style.opacity=1;draw(P,-90,0);return}
  asc=.6;aw.style.opacity=0;np={t0:performance.now()};draw(P,-90,0);
  if(!RM){const ab=A.getBoundingClientRect();burst(ab.left+rest[0],ab.top+rest[1]-L/2,6)}kickLoop()};
 // ---- love note (gem heart hit): a cream paper note rises from the gem; one at a time, never lower than the big heart's bottom edge
 const note=(x,y)=>{if(noteEl)noteEl.remove();const e=document.createElement('div'),ab=A.getBoundingClientRect(),mb=hearts[0].el.getBoundingClientRect().bottom-ab.top;
  e.className='bnote';e.textContent=notes[nk++%notes.length];A.appendChild(e);const nw=e.offsetWidth;
  e.style.left=Math.max(16+nw/2,Math.min(w-16-nw/2,x-ab.left)).toFixed(0)+'px';e.style.top=Math.max(y-ab.top-22,mb+14).toFixed(0)+'px';noteEl=e;later(()=>{if(noteEl===e){e.remove();noteEl=null}},3500)};
 // ---- streak help: 3 misses = the big heart pulses + a hint, 5 misses = the "let love aim it" button (tap = the bow draws itself and lands in the big heart)
 const pulse=()=>{const m=hearts[0].el;m.querySelectorAll('.bpr').forEach(e=>e.remove());const e=document.createElement('i');e.className='bpr';m.appendChild(e);later(()=>e.remove(),3600)};
 const streak=()=>{if(miss===3)pulse();if(miss>=5&&state!==5)bh.classList.add('vis')};
 const solve=()=>{readT();const M=T.find(q=>q.h.m);if(!M)return null;let best=null;   // launch angle (deg from straight up) at 90% pull that passes closest to the big heart's centre
  for(let a=-35;a<=35;a+=.25){const uu=[Math.sin(a*rad),-Math.cos(a*rad)],Pn=[rest[0]-uu[0]*MAXP*.9,rest[1]-uu[1]*MAXP*.9],d=near(lau(Pn,uu),M.c);if(!best||d<best.d)best={d,uu,Pn,a}}
  return best};
 const autoShot=()=>{if(state===2){vib=null;P=rest.slice();state=0}if(state)return;const s=solve();if(!s)return;bh.classList.remove('vis');hint.classList.add('off');state=5;au={t0:performance.now(),Pn:s.Pn,uu:s.uu};kickLoop()};
 const auStep=now=>{const k=(now-au.t0)/1000;
  if(k<.7){const e=k<.5?1-Math.pow(1-k/.5,3):1;P=[rest[0]+(au.Pn[0]-rest[0])*e,rest[1]+(au.Pn[1]-rest[1])*e];u=au.uu;draw(P,angOf(u));preview();   // 0-.5s the string draws back, .5-.7s she holds, then it lets go
   const p=pull()/MAXP,n=p<.2?0:p<.4?1:p<.6?2:p<.8?3:p<.98?4:5;if(n!==lit){if(n>lit){SFX.bwTick(n-1);hap(n===5?2:1)}setLit(n)}return}
  const Pn=P.slice(),uu=u.slice();au=null;pv.style.display='none';pvOn=0;setLit(0);fire(Pn,uu)};
 // ---- coach: a ghost finger draws the bow once (silent, only before her first touch, at most twice)
 const gh=document.createElement('div');gh.className='bgh';gh.innerHTML='<i></i>';A.appendChild(gh);
 const ez=x=>1-Math.pow(1-x,3),gP=y=>{gh.style.transform=`translate(${f1(rest[0])}px,${f1(y)}px)`};
 const coachGo=()=>{if(tok!==T1||cur!==1||touched||state||coN>=2)return;coN++;state=6;co={t0:performance.now()};gP(rest[1]+10);gh.classList.remove('rp');void gh.offsetWidth;gh.classList.add('on','rp');readT();kickLoop()};
 const coStep=now=>{const k=(now-co.t0)/1000;
  if(k<.55)return;   // the ghost fades in, then it pulls the string straight down (the big heart is straight above the bow)
  if(k<2.2){const e=ez(Math.min(1,(k-.55)/.95));P=[rest[0],rest[1]+92*e];aim();gP(rest[1]+10+92*e);draw(P,angOf(u));preview();const p=pull()/MAXP;setLit(p<.2?0:p<.4?1:p<.6?2:3);return}
  co=null;gh.classList.remove('on','rp');pv.style.display='none';pvOn=0;setLit(0);state=2;   // lets go: the string springs back, no shot
  vib={t0:now,p0:P.slice(),f0:pull()/MAXP,a0:angOf(u),arrow:1,after:()=>{P=rest.slice();u=[0,-1];state=0;draw(P,-90,0);if(coN<2&&!touched)later(coachGo,9000)}}};
 const stopCoach=()=>{if(!co)return;co=null;gh.classList.remove('on','rp');pv.style.display='none';pvOn=0;setLit(0);P=rest.slice();u=[0,-1];state=0;draw(P,-90,0)};
 // ---- the finale: hit-stop, white flash, light rays, shock rings, the target splits in two and leaves a glowing orb, the iris wipe grows from the heart
 const split=(el,fx)=>{const sv=el.querySelector('svg:not(.stk)'),st=el.querySelector('.stk');el.classList.add('sp');fx.querySelector('.borb').classList.add('on');
  if(st){st.style.transition='opacity .3s';st.style.opacity=0}
  if(!sv)return;
  if(RM){sv.style.transition='opacity .6s';sv.style.opacity=0;return}
  const sc=getComputedStyle(sv).scale;
  [['polygon(0 0,53% 0,47% 16%,55% 33%,45% 50%,54% 67%,46% 84%,52% 100%,0 100%)',-1],['polygon(53% 0,100% 0,100% 100%,52% 100%,46% 84%,54% 67%,45% 50%,55% 33%,47% 16%)',1]].forEach(([c,s])=>{
   const hd=document.createElement('div'),cl=sv.cloneNode(true);hd.className='hf';hd.style.clipPath=hd.style.webkitClipPath=c;cl.style.scale=sc;hd.appendChild(cl);el.insertBefore(hd,fx);
   try{hd.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:`translate(${s*36}px,12px) rotate(${s*20}deg)`,opacity:0}],{duration:700,easing:'cubic-bezier(.25,.7,.3,1)',fill:'forwards'})}catch(_){hd.style.opacity=0}});
  sv.style.opacity=0};
 const finale=(hit,a)=>{const q=hit.q.h,el=q.el,r=el.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height*.46,bull=Math.hypot(hit.pt[0]-hit.q.c[0],hit.pt[1]-hit.q.c[1])<.35*hit.q.R,fx=document.createElement('div');
  stick(q,hit.pt,a);aw.style.display='none';state=4;SFX.thunk();hap(3);
  fx.className='bfx';fx.innerHTML=RM?'<i class="borb"></i>':'<i class="bfl"></i><div class="brays">'+Array.from({length:14},(_,i)=>`<b style="rotate:${(i*360/14).toFixed(1)}deg;--l:${i%2?84:112}px;animation-delay:${(i%3)*.03}s"></b>`).join('')+'</div><i class="brg"></i><i class="brg b2"></i><i class="borb"></i>';
  el.appendChild(fx);
  if(!RM){p1.classList.add('hs');if(stk)stk.t0+=70}   // 70ms hit-stop: everything freezes for a beat
  later(()=>{p1.classList.remove('hs');fx.classList.add('go');if(!RM)squash(el);burst(X,Y,130,true);burst(X,Y,50);rain(30,true)},RM?0:70);
  later(()=>SFX.burst(),120);later(()=>SFX.perfect(),330);later(()=>toast(bull?(C.bowPerfect||'bullseye 💘'):'right in the heart ✨'),330);
  later(()=>split(el,fx),650);
  later(()=>{tapPt=[X,Y,performance.now()];go(3)},RM?1300:1500)};
 const onHit=(hit,a)=>{const q=hit.q.h;
  if(q.m){finale(hit,a);return}
  const r=q.el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.45,k=nk;
  q.dead=true;q.el.classList.add('gone');aw.style.display='none';miss++;burst(x,y,45,true);SFX.pop2();later(()=>SFX.glint(k),90);hap(2);note(x,y);streak();later(nock,600);
  later(()=>{q.el.classList.remove('gone');q.el.classList.add('spawn');q.dead=false},3000)};
 const onMiss=()=>{aw.style.display='none';miss++;toast(miss===3?'aim for the big golden heart 💘':['so close 💫','try again ✨','almost! 💕'][Math.random()*3|0]);streak();later(nock,450)};
 // ---- own rAF loop: runs ONLY while drawing / flying / settling, dies with the page
 const kickLoop=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}};
 const vibStep=now=>{const k=Math.max(0,(now-vib.t0)/1000);
  if(k>=.4){const a=vib.after;vib=null;if(a)a();else renderBow(rest,0);return}
  const q=Math.exp(-7*k)*Math.cos(6.2832*k/.16),pn=[rest[0]+(vib.p0[0]-rest[0])*q,rest[1]+(vib.p0[1]-rest[1])*q];   // damped string, limbs overshoot with it
  renderBow(pn,vib.f0*q);if(vib.arrow)setArrow(pn[0],pn[1],-90+(vib.a0+90)*q,asc)};
 const npStep=now=>{const k=(now-np.t0)/1000,D=.36;
  if(k>=D){np=null;asc=1;aw.style.opacity=1;if(state!==1&&!vib)setArrow(P[0],P[1],angOf(u),1);return}
  const e=k/D;asc=e<.6?.6+.48*(1-Math.pow(1-e/.6,2)):1.08-.08*(1-Math.pow(1-(e-.6)/.4,2));aw.style.opacity=Math.min(1,k/.12).toFixed(2);if(state!==1&&!vib)setArrow(P[0],P[1],angOf(u),asc)};
 const stepFlight=dt=>{const f=fl;let pos=at(f.l,f.t);
  if(f.slow&&f.M){const d=Math.hypot(pos[0]-f.M.c[0],pos[1]-f.M.c[1]);if(d<f.M.R*3.4){f.tsT=.3;if(!f.cam){f.cam=1;camera(f.M.c)}}}   // last stretch to the big heart plays at ~1/3 speed
  f.ts+=(f.tsT-f.ts)*Math.min(1,dt*18);
  const nt=f.t+dt*f.ts,hit=f.hit&&nt>=f.hit.t,t2=hit?f.hit.t:nt;pos=at(f.l,t2);f.t=t2;
  const va=Math.atan2(f.l.vy+GR*t2,f.l.vx);let da=va-f.ang;da=Math.atan2(Math.sin(da),Math.cos(da));f.ang+=da*Math.min(1,dt*30);   // arrow turns with its velocity
  const dx=Math.cos(f.ang),dy=Math.sin(f.ang);setArrow(pos[0]-dx*L,pos[1]-dy*L,f.ang/rad,1);
  if(f.cam){const b=A.getBoundingClientRect();f.sA=b.width/A.offsetWidth||1;f.ox=b.left;f.oy=b.top}
  for(let i=f.ts<.6?1:2;i>0;i--){const j=Math.random()*26;spark(f.ox+(pos[0]-dx*j+(Math.random()-.5)*5)*f.sA,f.oy+(pos[1]-dy*j+(Math.random()-.5)*5)*f.sA,(Math.random()-.5)*1.4-dx*.6,(Math.random()-.5)*1.4-dy*.6+.1)}   // sparkle trail
  if(hit){fl=null;onHit(f.hit,f.ang/rad);return 0}
  if(t2>=TMAX||pos[0]<-L-40||pos[0]>w+L+40||pos[1]<-L-20||pos[1]>h+L+60){fl=null;onMiss();return 0}
  return 1};
 const frame=now=>{raf=0;if(tok!==T1||cur!==1)return;const dt=Math.min(.05,Math.max(.001,(now-last)/1000));last=now;let busy=0;
  if(state===1){busy=1;if(dirty){dirty=0;draw(P,angOf(u));preview()}}
  if(vib){busy=1;vibStep(now)}
  if(np){busy=1;npStep(now)}
  if(fl&&stepFlight(dt))busy=1;
  if(stk){busy=1;stkStep(now)}
  if(co){busy=1;coStep(now)}
  if(au){busy=1;auStep(now)}
  if(busy)raf=requestAnimationFrame(frame)};
 const fire=(Pn,uu)=>{readT();const as=assist(Pn,uu),hit=scan(as.l),M=T.find(q=>q.h.m),ab=A.getBoundingClientRect();
  state=3;fl={l:as.l,t:0,ts:1,tsT:1,hit,M,slow:!!(hit&&hit.q.h.m)&&!RM,ang:Math.atan2(uu[1],uu[0]),ox:ab.left,oy:ab.top,sA:1};
  vib={t0:performance.now(),p0:Pn,f0:as.l.p};SFX.shoot(as.l.p);hap(2);kickLoop()};
 const release=cancel=>{if(state!==1)return;const pw=pull();pv.style.display='none';pvOn=0;setLit(0);
  if(pw<6){state=0;draw(rest,-90,0);return}
  if(cancel||pw<MINP){state=2;vib={t0:performance.now(),p0:P.slice(),f0:pw/MAXP,a0:angOf(u),arrow:1,after:()=>{P=rest.slice();u=[0,-1];state=0;draw(P,-90,0)}};kickLoop();return}
  fire(P.slice(),u.slice())};
 nock(1);later(()=>toast('hit the big golden heart 💘'),900);later(coachGo,1100);
 bh.onclick=autoShot;
 // resize guard: a real size change (rotation, Safari toolbar after a replay) re-lays the scene out as soon as the bow is idle
 if(rz1)removeEventListener('resize',rz1);let rzp=0;
 rz1=()=>{if(rzp)return;rzp=1;later(()=>{rzp=0;if(tok!==T1||cur!==1)return;if(state){rz1();return}if(Math.abs(A.clientWidth-w)>24||Math.abs(A.clientHeight-h)>24)init[1]()},300)};addEventListener('resize',rz1);
 A.onpointerdown=e=>{touched=1;if(co)stopCoach();if(state===2){vib=null;P=rest.slice();state=0}if(state)return;startMusic();readT();state=1;sx=e.clientX;sy=e.clientY;hint.classList.add('off');try{A.setPointerCapture(e.pointerId)}catch(_){}kickLoop()};
 A.onpointermove=e=>{if(state!==1)return;let dx=e.clientX-sx,dy=Math.max(0,e.clientY-sy),m=Math.hypot(dx,dy);if(m>MAXP){dx*=MAXP/m;dy*=MAXP/m}P=[rest[0]+dx,rest[1]+dy];aim();dirty=1;
  const p=pull()/MAXP,n=p<.2?0:p<.4?1:p<.6?2:p<.8?3:p<.98?4:5;if(n!==lit){if(n>lit){SFX.bwTick(n-1);hap(n===5?2:1)}setLit(n)}};
 A.onpointerup=()=>release(0);A.onpointercancel=()=>release(1);
 // test hook (only with ?dbg in the address): what would a drag of (dx,dy) do?
 if(/[?&]dbg\b/.test(location.search))window.__bow={rest,w,h,MAXP,MINP,L,state:()=>state,miss:()=>miss,setMiss:n=>{miss=n},co:()=>co?1:0,coN:()=>coN,au:()=>au?1:0,notes,solve:()=>{const s=solve();return s&&{d:s.d,a:s.a}},
  plan:(dx,dy)=>{dy=Math.max(0,dy);const m=Math.hypot(dx,dy),k=m>MAXP?MAXP/m:1,Pn=[rest[0]+dx*k,rest[1]+dy*k],vx=rest[0]-Pn[0],vy=rest[1]-Pn[1],vm=Math.hypot(vx,vy),uu=vm>4?[vx/vm,vy/vm]:[0,-1];readT();
   const nm=x=>x?(x.q.h.m?'main':'decoy'):'miss',raw=scan(lau(Pn,uu)),as=assist(Pn,uu),hit=scan(as.l);return{p:Math.hypot(Pn[0]-rest[0],Pn[1]-rest[1])/MAXP,raw:nm(raw),hit:nm(hit),as:as.as,t:hit&&hit.t}}};};
// ---------- 2: HB ----------
init[2]=()=>{const e=$('#hb');e.innerHTML='';'Happy|Birthday'.split('|').forEach((w,i,a)=>{[...w].forEach((c,j)=>{const s=document.createElement('span');s.textContent=c;s.style.setProperty('--d',(i*.7+j*.08).toFixed(2)+'s');s.style.setProperty('--i',i*5+j);e.append(s)});if(!i)e.append(document.createElement('br'))});SFX.chime();chapter()};
// ---------- 3: tree ----------
const HG=[['#ff9db3','#f0365f','#9f1239'],['#ffc2d4','#f43f78','#be185d'],['#ffd9e6','#f472b6','#c026a3'],['#ffb8a6','#fb5470','#be123c'],['#fff1a8','#fbbf24','#d97706']];
const HP='M50 88C10 55 0 35 0 22 0 9 10 0 24 0c11 0 21 6 26 15C55 6 65 0 76 0c14 0 24 9 24 22 0 13-10 33-50 66z';
function treeBuild(n){
 // original procedural sakura: twisted tapered trunk on a rocky ledge, recursive limbs, dense blossom clusters (seeded = same tree every time)
 let sd=20261114;const rnd=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+rnd()*(b-a);
 const f1=v=>v.toFixed(1);
 const cr=(P,seg)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let s=0;s<seg;s++){const t=s/seg,t2=t*t,t3=t2*t;o.push([0,1].map(k=>.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3)))}}o.push(P[P.length-1]);return o};
 const taper=(P,w0,w1,cv,bump)=>{const m=P.length,L=[],R=[];for(let i=0;i<m;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(m-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const t=i/(m-1);let w=(w0+(w1-w0)*Math.pow(t,cv||1))/2;if(bump)w*=1+bump*Math.sin(i*1.9)*.5+bump*.4*Math.sin(i*.7+1);L.push([P[i][0]-dy*w,P[i][1]+dx*w]);R.push([P[i][0]+dy*w,P[i][1]-dx*w])}const q=A=>A.map(p=>f1(p[0])+' '+f1(p[1])).join('L');return 'M'+q(L)+'L'+q(R.reverse())+'Z'};
 const cols=['#fff0f5','#ffdbe8','#ffc6da','#ffb0cb','#ffc6da','#f8a0c0','#ffb0cb'];
 let wood='',fl='',clouds='',tw=0;const groups=[];
 const trunkPts=cr([[110,436],[128,408],[152,386],[146,358],[116,336],[126,308],[160,292],[190,268],[197,238],[191,208],[201,176]],6);
 wood+=`<path class="br" style="--ox:118px;--oy:436px;--bd:.15s;--bl:1.5s" fill="url(#skW)" d="${taper(trunkPts,52,15,.55,.12)}"/>`;
 // bark grooves
 let bark='';for(let k=0;k<9;k++){const off=(k-4)*.16,P=trunkPts.filter((_,i)=>i%2===0&&i>2&&i<trunkPts.length-8).map((p,i,A)=>{const q=A[Math.min(A.length-1,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,t=i/A.length,w=(52-(52-15)*Math.pow(t*.8,.55))*off*.5;return[p[0]-dy/l*w+rr(-1,1),p[1]+dx/l*w+rr(-1,1)]});if(P.length>3)bark+=`<path d="M${P.map(p=>f1(p[0])+' '+f1(p[1])).join('L')}" fill="none" stroke="#2a1a1d" stroke-opacity="${rr(.25,.5).toFixed(2)}" stroke-width="${rr(.7,1.5).toFixed(1)}" stroke-linecap="round"/>`}
 wood+=`<g class="br" style="--ox:118px;--oy:436px;--bd:.9s;--bl:1s">${bark}<path d="M${trunkPts.slice(2,10).map(p=>f1(p[0]-6)+' '+f1(p[1])).join('L')}" fill="none" stroke="#d9a58e" stroke-opacity=".35" stroke-width="2.2" stroke-linecap="round"/></g>`;
 // roots over the rock
 [[[110,436],[88,430],[60,436],[34,452]],[[116,430],[136,438],[166,436],[196,448]],[[122,424],[146,424],[172,418],[204,424]],[[108,430],[92,422],[72,414],[50,414]]].forEach((r,i)=>{wood+=`<path class="br" style="--ox:${r[0][0]}px;--oy:${r[0][1]}px;--bd:${(.5+i*.1).toFixed(2)}s;--bl:.8s" fill="url(#skW)" d="${taper(cr(r,5),i<2?17:11,3,.8,.1)}"/>`});
 const limbs=[
  {p:[[168,298],[204,292],[246,298],[286,314],[322,338]],w:[15,5],g:.9,d:3,at:.9},
  {p:[[192,252],[228,236],[262,206],[300,184],[336,176]],w:[13,4],g:.3,d:3,at:1.1},
  {p:[[195,226],[172,198],[152,164],[150,124],[168,90]],w:[12,4],g:0,d:3,at:1.3},
  {p:[[200,188],[212,152],[234,120],[262,94]],w:[10,3],g:.1,d:3,at:1.5},
  {p:[[128,308],[102,296],[80,288],[58,292]],w:[10,3],g:.5,d:3,at:1.0},
  {p:[[160,292],[142,266],[118,250],[96,236]],w:[9,3],g:.2,d:3,at:1.2}];
 const spawn=(P,w0,w1,g,depth,t0,gi)=>{ // P polyline; returns nothing, appends wood + clusters
  const C=cr(P,5);const id=tw++;
  wood+=`<path class="br" style="--ox:${f1(C[0][0])}px;--oy:${f1(C[0][1])}px;--bd:${t0.toFixed(2)}s;--bl:${(.5+.1*(4-depth)).toFixed(2)}s" fill="url(#skW)" d="${taper(C,w0,w1,.9,depth>2?.08:0)}"/>`;
  const tip=C[C.length-1];
  if(depth<=1||C.length<5){groups[gi].push([tip[0],tip[1],1.2,t0+.5])}
  if(depth>=1){const kids=depth===3?3:2;for(let k=0;k<kids;k++){const ti=Math.min(C.length-2,Math.floor(C.length*(.3+.7*(k+1)/(kids+1)*(k%2?1:.9))));const a0=C[Math.max(0,ti-1)],b0=C[Math.min(C.length-1,ti+1)];let ang=Math.atan2(b0[1]-a0[1],b0[0]-a0[0])+(k%2?1:-1)*rr(.5,1.0);const len=rr(.28,.55)*Math.hypot(tip[0]-C[0][0],tip[1]-C[0][1])+14;const q=[C[ti]];let cx=C[ti][0],cy=C[ti][1];for(let s=0;s<3;s++){ang+=(Math.PI/2-ang%(Math.PI*2)>0?0:0);cx+=Math.cos(ang)*len/3;cy+=Math.sin(ang)*len/3+g*(s+1)*2.2;q.push([cx,cy]);ang+=rr(-.35,.35)}const wk=w0*(1-ti/C.length*.5);spawn(q,Math.max(1.4,wk*.55),Math.max(.7,w1*.5),g,depth-1,t0+.25+ti/C.length*.4,gi)}}
  if(depth===2&&rnd()<.5)groups[gi].push([C[C.length>>1][0],C[C.length>>1][1],.7,t0+.4]);
 };
 limbs.forEach((L,gi)=>{groups.push([]);const C=cr(L.p,5);wood+=`<path class="br" style="--ox:${L.p[0][0]}px;--oy:${L.p[0][1]}px;--bd:${L.at}s;--bl:1.1s" fill="url(#skW)" d="${taper(C,L.w[0],L.w[1],.85,.06)}"/>`;
  const tip=C[C.length-1];groups[gi].push([tip[0],tip[1],1.9,L.at+1],[tip[0]-16,tip[1]+12,1.2,L.at+1.2],[tip[0]+10,tip[1]-14,1.1,L.at+1.3]);
  for(let k=1;k<=3;k++){const ti=Math.min(C.length-2,Math.floor(C.length*(.3+.2*k)));const a0=C[Math.max(0,ti-1)],b0=C[Math.min(C.length-1,ti+1)];let ang=Math.atan2(b0[1]-a0[1],b0[0]-a0[0])+(k%2?-1:1)*rr(.45,.9);const len=rr(34,58);const q=[C[ti]];let cx=C[ti][0],cy=C[ti][1];for(let s=0;s<3;s++){cx+=Math.cos(ang)*len/3;cy+=Math.sin(ang)*len/3+L.g*(s+1)*2.4;q.push([cx,cy]);ang+=rr(-.3,.3)}spawn(q,Math.max(2,L.w[0]*.5),1,L.g,L.d-1,L.at+.5+k*.14,gi)}});
 // blossoms
 const dens=n>150?1:.6;const CL=[]; // CL[group] = clusters {x,y,R,t,fl:[[x,y,rot,scale,colour]]} (same seeded random order as before)
 groups.forEach((G,gi)=>{const arr=[];G.forEach(([x,y,sz,t])=>{const cnt=Math.round((5+rnd()*3)*sz*dens),R=7+sz*5,fl=[];
   for(let i=0;i<cnt;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*R,fx=x+Math.cos(a)*d,fy=y+Math.sin(a)*d*.85,sc=rr(.5,.92),rot=+(rnd()*72).toFixed(0),ci=Math.floor(rnd()*cols.length);fl.push([fx,fy,rot,sc,ci])}
   arr.push({x,y,R:R*1.3,t:t+.3,fl})});CL.push(arr)});
 const lf=Array.from({length:18},(_,i)=>{const x=40+rnd()*320,y=70+rnd()*230,s=3.4+rnd()*3.6;return{x,y,s,c:cols[i%cols.length],fd:rnd()*7,fs:5+rnd()*5,dx:rnd()*90-30,r:rnd()*90-45}});
 const hr=Array.from({length:5},()=>({x:60+rnd()*280,y:90+rnd()*180,fz:9+rnd()*5,fd:2+rnd()*6,fs:5+rnd()*5,dx:rnd()*80-30}));
 // rocky ledge (jagged, faceted, original shape)
 const rk0=[[14,380],[44,364],[86,374],[118,398],[160,418],[212,434],[264,444],[316,452],[250,460],[120,460],[40,456],[10,434]],rk=[];rk0.forEach((q,i)=>{const z=rk0[(i+1)%rk0.length];rk.push([q[0],q[1]]);const m=[(q[0]+z[0])/2+rr(-5,5),(q[1]+z[1])/2+rr(-4,4)];rk.push([+m[0].toFixed(1),+m[1].toFixed(1)])});
 let rock=`<mask id="skM"><rect width="400" height="460" fill="url(#skFd)"/></mask><clipPath id="skK"><path d="M${rk.map(p=>p.join(' ')).join('L')}Z"/></clipPath><g mask="url(#skM)"><path d="M${rk.map(p=>p.join(' ')).join('L')}Z" fill="url(#skR)"/><g clip-path="url(#skK)">`;
 for(let i=0;i<14;i++){const bx=rr(0,300),by=rr(380,456),w=rr(30,70);rock+=`<path d="M${f1(bx)} ${f1(by)}q${f1(w*.4)} ${f1(-rr(4,10))} ${f1(w)} ${f1(rr(-3,6))}" fill="none" stroke="${i%2?'#2f2022':'#b08c84'}" stroke-opacity="${rr(.18,.4).toFixed(2)}" stroke-width="${rr(1,2.2).toFixed(1)}" stroke-linecap="round"/>`}
 for(let i=0;i<7;i++){const bx=rr(30,250),by=rr(396,448);rock+=`<path d="M${f1(bx)} ${f1(by)}l${f1(rr(6,14))} ${f1(rr(12,26))}" stroke="#2a1b1e" stroke-opacity=".35" stroke-width="1.2" fill="none" stroke-linecap="round"/>`}
 rock+=`</g><path d="M14 380L44 364L86 374L118 398L160 418L212 434L264 444L316 452" fill="none" stroke="#d1aea2" stroke-width="2" stroke-opacity=".6" stroke-linejoin="round" stroke-linecap="round"/></g>`;
 let ground='';for(let i=0;i<26;i++){const x=rr(20,330),y=rr(392,448);ground+=`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${rr(2.4,4.6).toFixed(1)}" ry="${rr(1.4,2.6).toFixed(1)}" fill="${cols[i%cols.length]}" transform="rotate(${(rnd()*180).toFixed(0)} ${f1(x)} ${f1(y)})"/>`}
  // ---- assemble: 2 static SVG layers (rock+ground, wood grow-in) + canvas blossom layers + HTML petals.
  // Nothing inside an SVG loops: the only infinite motion is transform/opacity on wrappers (GPU only) ----
  const NB=3,pct=(v,o,sz)=>(((v-o)/sz)*100).toFixed(3)+'%',bbx=(l,pad)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;l.forEach(([x,y])=>{a=Math.min(a,x-pad);c=Math.max(c,x+pad);b=Math.min(b,y-pad);d=Math.max(d,y+pad)});return[a,b,c-a,d-b]};
  let gh='';const cvs=[];
  CL.forEach((cs,gi)=>{
   cs.sort((p,q)=>p.t-q.t);const per=Math.ceil(cs.length/NB),bks=[];for(let i=0;i<cs.length;i+=per)bks.push(cs.slice(i,i+per));
   const bbs=bks.map(bk=>bbx(bk.flatMap(c=>c.fl),10)),G=bbx(bbs.flatMap(r=>[[r[0],r[1]],[r[0]+r[2],r[1]+r[3]]]),0),o=limbs[gi].p[0];
   let inner='';bks.forEach((bk,bi)=>{const r=bbs[bi],id=cvs.length;cvs.push({bk,r});const d=bk.reduce((u,c)=>u+c.t,0)/bk.length;
    inner+=`<canvas class="tC" data-i="${id}" style="left:${pct(r[0],G[0],G[2])};top:${pct(r[1],G[1],G[3])};width:${(r[2]/G[2]*100).toFixed(3)}%;height:${(r[3]/G[3]*100).toFixed(3)}%;--bd:${d.toFixed(2)}s"></canvas>`});
   gh+=`<div class="tG" style="left:${(G[0]/4).toFixed(3)}%;top:${(G[1]/4.6).toFixed(3)}%;width:${(G[2]/4).toFixed(3)}%;height:${(G[3]/4.6).toFixed(3)}%;--ox:${pct(o[0],G[0],G[2])};--oy:${pct(o[1],G[1],G[3])};--sd:${(-gi*1.1).toFixed(1)}s">${inner}</div>`});
  const cb=bbx(CL.flatMap(cs=>cs.map(c=>[c.x,c.y])),0),cR=Math.max(...CL.flatMap(cs=>cs.map(c=>c.R))),cBB=[cb[0]-cR,cb[1]-cR,cb[2]+2*cR,cb[3]+2*cR];
  const cloudH=`<canvas class="tCl" style="left:${(cBB[0]/4).toFixed(3)}%;top:${(cBB[1]/4.6).toFixed(3)}%;width:${(cBB[2]/4).toFixed(3)}%;height:${(cBB[3]/4.6).toFixed(3)}%"></canvas>`;
  const ptH=lf.slice(0,13).map(p=>`<i class="pt" style="left:${(p.x/4).toFixed(2)}%;top:${(p.y/4.6).toFixed(2)}%;width:${(p.s*1.24/4).toFixed(2)}%;height:${(p.s*2.6/4.6).toFixed(2)}%;--c:${p.c};--fd:${p.fd.toFixed(2)}s;--fs:${p.fs.toFixed(2)}s;--dx:${p.dx.toFixed(1)}px;--r:${p.r.toFixed(0)}deg"></i>`).join('')
   +hr.slice(0,4).map(h=>`<b class="hh" style="left:${(h.x/4).toFixed(2)}%;top:${(h.y/4.6).toFixed(2)}%;--fz:${h.fz.toFixed(0)}px;--fd:${h.fd.toFixed(2)}s;--fs:${h.fs.toFixed(2)}s;--dx:${h.dx.toFixed(1)}px">♡</b>`).join('');
  const html=`<div class="tAura"></div>
  <svg class="tL" viewBox="0 0 400 460" role="img" aria-label="A blooming Japanese cherry blossom tree on a rocky ledge with drifting petals"><defs>
   <linearGradient id="skR" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#8d6b66"/><stop offset=".6" stop-color="#5e4244"/><stop offset="1" stop-color="#3c292d"/></linearGradient>
   <linearGradient id="skFd" x1="0" y1="0" x2="0" y2="1"><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient></defs>${rock}${ground}</svg>
  <svg class="tL" viewBox="0 0 400 460" aria-hidden="true"><defs><linearGradient id="skW" x1="0" x2="1" y1="0" y2=".3"><stop stop-color="#3b2326"/><stop offset=".5" stop-color="#6a403d"/><stop offset="1" stop-color="#4a2c2e"/></linearGradient></defs><g class="trunk">${wood}</g></svg>
  ${cloudH}${gh}<div class="tP">${ptH}</div>`;
  const paint=root=>{ // draw every blossom once into small canvases; they are then plain GPU bitmaps
   const W0=root.clientWidth||Math.min(innerWidth*.92,430),dpr=Math.min(window.devicePixelRatio||1,3),ppu=W0/400*dpr;
   const S=Math.ceil(22*ppu),petal=new Path2D('M0 0C-5-2-6.4-8.2-2.4-9.8L0-8.4L2.4-9.8C6.4-8.2 5-2 0 0Z');
   const spr=cols.map(col=>{const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.translate(S/2,S/2);g.scale(ppu,ppu);g.fillStyle=col;g.strokeStyle='rgba(229,121,159,.3)';g.lineWidth=.5;for(let i=0;i<5;i++){g.save();g.rotate(i*1.25664);g.fill(petal);g.stroke(petal);g.restore()}g.fillStyle='#e0527f';g.beginPath();g.arc(0,0,1.5,0,6.2832);g.fill();g.fillStyle='#ffd36b';g.beginPath();g.arc(.3,-.3,.55,0,6.2832);g.fill();return c});
   root.querySelectorAll('canvas.tC').forEach(cv=>{const{bk,r}=cvs[+cv.dataset.i];cv.width=Math.max(1,Math.ceil(r[2]*ppu));cv.height=Math.max(1,Math.ceil(r[3]*ppu));const g=cv.getContext('2d');g.imageSmoothingQuality='high';
    bk.forEach(c=>c.fl.forEach(([fx,fy,rot,sc,ci])=>{const a=rot*Math.PI/180,co=Math.cos(a)*sc,si=Math.sin(a)*sc;g.setTransform(co*ppu,si*ppu,-si*ppu,co*ppu,(fx-r[0])*ppu,(fy-r[1])*ppu);g.drawImage(spr[ci],-11,-11,22,22)}))});
   const cl=root.querySelector('canvas.tCl');if(cl){const q=Math.min(dpr,1.5)*W0/400;cl.width=Math.ceil(cBB[2]*q);cl.height=Math.ceil(cBB[3]*q);const g=cl.getContext('2d');g.scale(q,q);g.translate(-cBB[0],-cBB[1]);
    CL.forEach(cs=>cs.forEach(c=>{const gr=g.createRadialGradient(c.x,c.y,0,c.x,c.y,c.R);gr.addColorStop(0,'rgba(255,182,208,.62)');gr.addColorStop(.6,'rgba(255,196,216,.3)');gr.addColorStop(1,'rgba(255,196,216,0)');g.fillStyle=gr;g.beginPath();g.arc(c.x,c.y,c.R,0,6.2832);g.fill()}))}
  };
  return{html,paint};
}
init[3]=()=>{const p3=$('#p3');p3.classList.remove('in');void p3.offsetWidth;p3.classList.add('in');$('#g3').onclick=()=>go(2);{const T=treeBuild(RM?110:210),tr=$('#tree');tr.classList.remove('grown');tr.innerHTML=T.html;T.paint(tr);let mx=0;tr.querySelectorAll('.br').forEach(e=>{mx=Math.max(mx,parseFloat(e.style.getPropertyValue('--bd'))+parseFloat(e.style.getPropertyValue('--bl')||.9))});later(()=>tr.classList.add('grown'),(mx+.4)*1000)}$('#t3n').innerHTML=`Happy<br>Birthday, ${C.name}`;$('#t3a').textContent=`and just like that, you're turning ${C.age} ✨`;startRain(true,300);later(SFX.chime,1200)};
// ---------- cake ----------
const dripsRow=(y,xs,hs,d)=>xs.map((x,i)=>`<rect class="dr" style="animation-delay:${d+i*.12}s" x="${x}" y="${y}" width="9" height="${hs[i]}" rx="4.5" fill="#fff"/>`).join('');
const cakeSVG=(c)=>`<svg class="cake${c?' static':''}" viewBox="0 0 260 210"><defs>
<linearGradient id="a${c}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9a8d4"/><stop offset="1" stop-color="#e8559a"/></linearGradient>
<linearGradient id="b${c}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbcfe8"/><stop offset="1" stop-color="#f08cbc"/></linearGradient></defs>
<ellipse cx="130" cy="197" rx="122" ry="9" fill="#fdf2f8" opacity=".95"/>
<g class="l" style="animation-delay:.2s"><rect x="28" y="144" width="204" height="52" rx="10" fill="url(#a${c})"/><rect x="28" y="162" width="204" height="5" fill="#fff" opacity=".18"/><rect x="28" y="180" width="204" height="5" fill="#fff" opacity=".18"/><circle cx="52" cy="174" r="3" fill="#fde68a"/><circle cx="98" cy="188" r="3" fill="#a5f3fc"/><circle cx="150" cy="172" r="3" fill="#fde68a"/><circle cx="200" cy="186" r="3" fill="#c4b5fd"/></g>
<g class="l" style="animation-delay:1s"><rect x="50" y="102" width="160" height="46" rx="10" fill="url(#b${c})"/><rect x="50" y="120" width="160" height="5" fill="#fff" opacity=".25"/><circle cx="78" cy="132" r="3" fill="#fff"/><circle cx="130" cy="138" r="3" fill="#fde68a"/><circle cx="180" cy="130" r="3" fill="#fff"/></g>
<g class="l" style="animation-delay:1.8s"><rect x="72" y="66" width="116" height="42" rx="10" fill="url(#a${c})"/><rect x="72" y="86" width="116" height="5" fill="#fff" opacity=".2"/></g>
<g class="ic" style="animation-delay:2.6s"><rect x="26" y="140" width="208" height="12" rx="6" fill="#fff"/><rect x="48" y="98" width="164" height="12" rx="6" fill="#fff"/><rect x="70" y="62" width="120" height="12" rx="6" fill="#fff"/></g>
${dripsRow(148,[40,82,125,168,205],[16,10,22,12,18],2.9)}${dripsRow(106,[62,100,140,185],[14,20,12,18],3.1)}${dripsRow(70,[80,112,150,172],[16,10,20,12],3.3)}
<g class="pop" style="animation-delay:3.7s"><circle cx="96" cy="58" r="7" fill="#e11d48"/><circle cx="164" cy="58" r="7" fill="#e11d48"/><path d="M96 51q3-8 8-9M164 51q-3-8-8-9" stroke="#4d7c0f" stroke-width="2" fill="none"/></g>
${c?`<rect x="124" y="22" width="12" height="42" rx="3" fill="#fff"/><path d="M124 32l12-5M124 42l12-5M124 52l12-5" stroke="#f472b6" stroke-width="3"/>
<circle class="chit" cx="130" cy="20" r="38" fill="#0000"/><g class="fl"><path class="flame" d="M130 0c11 11 7 21 0 21s-11-10 0-21z" fill="#ffb347"/><path class="flame" d="M130 8c5 5 3 11 0 11s-5-6 0-11z" fill="#fff6c8"/></g>
${[[40,40,0],[220,30,.4],[24,110,.8],[238,96,.2],[60,8,1],[200,6,.6]].map(([x,y,d])=>`<path class="spk" style="animation-delay:${d}s" d="M${x} ${y-8}l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fde68a"/>`).join('')}`:''}</svg>`;
let tapOk=false;
init[4]=()=>{$('#cake1').innerHTML=cakeSVG(0);[300,1100,1900,2700,3900].forEach(t=>later(SFX.cake,t));later(()=>go(nextOf(4)),5300)};
// ---- microphone "blow" detector: low-band level of the mic (never connected to the speakers) ----
let micStop=null;
function listenBlow(onBlow,onFail){
 let stream=null,src=null,lp=null,an=null,done=false,raf=0;
 const stop=()=>{if(done)return;done=true;cancelAnimationFrame(raf);try{src&&src.disconnect();lp&&lp.disconnect()}catch(e){}try{stream&&stream.getTracks().forEach(t=>t.stop())}catch(e){}stream=src=lp=an=null;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}try{AC.resume()}catch(e){}dip(1,40);bgmResume();applyMix(.9);micStop=null};
 micStop=stop;
 const md=navigator.mediaDevices;if(!md||!md.getUserMedia){stop();later(onFail,0);return}
 later(()=>{if(!done&&!stream){stop();onFail()}},20000); // permission prompt never answered
 md.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}).then(s=>{
  if(done||cur!==5){s.getTracks().forEach(t=>t.stop());return}
  stream=s;try{AC.resume()}catch(e){}
  src=AC.createMediaStreamSource(s);lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;an=AC.createAnalyser();an.fftSize=512;an.smoothingTimeConstant=0;
  src.connect(lp);lp.connect(an);
  const fb=new Float32Array(an.fftSize),bb=new Uint8Array(an.fftSize),t0=performance.now();let base=0,nb=0,ema=0,above=0,thr=.05,armed=false;
  const step=now=>{if(done)return;if(cur!==5){stop();return}
   let q=0;if(an.getFloatTimeDomainData){an.getFloatTimeDomainData(fb);for(let i=0;i<fb.length;i++)q+=fb[i]*fb[i]}else{an.getByteTimeDomainData(bb);for(let i=0;i<bb.length;i++){const v=(bb[i]-128)/128;q+=v*v}}
   const rms=Math.sqrt(q/fb.length);ema=ema*.6+rms*.4;const el=now-t0;
   if(el<500){base+=rms;nb++}else{if(!armed){armed=true;thr=Math.max((base/Math.max(1,nb))*3,.05)}
    if(ema>thr){if(!above)above=now;if(now-above>=300){stop();onBlow();return}}else above=0;
    if(el>10500){stop();onFail();return}}
   raf=requestAnimationFrame(step)};
  raf=requestAnimationFrame(step)
 }).catch(()=>{if(!done){stop();onFail()}})}
init[5]=()=>{if(micStop)micStop();QUIET=0;$('#cake2').innerHTML=cakeSVG(1);$('#hb5').textContent=`Happy Birthday, ${C.name}!`;
 const hb=$('#hb5'),wi=$('#wish'),bl=$('#blow'),tp=$('#tap'),mic=C.blowMic!==false&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
 [hb,wi,bl,tp].forEach(x=>x.classList.remove('vis'));bl.classList.remove('on');bl.style.display=mic?'':'none';bl.textContent='🎤 blow here';
 wi.textContent=mic?'Make a wish… then blow out the candle 🕯️':'Make a wish… then tap the candle to blow it out 🕯️';
 tapOk=false;let lit=true,listening=false;
 const enableTap=()=>{if(tapOk)return;tapOk=true;tp.classList.add('vis')};
 later(()=>{SFX.chime();burst(W/2,H*.45,90)},700);later(()=>{startRain(false,300);fireworks()},1500);
 later(()=>hb.classList.add('vis'),1200);later(()=>wi.classList.add('vis'),2200);later(()=>{if(mic&&lit)bl.classList.add('vis')},3000);
 later(()=>{if(lit)enableTap()},12000); // fallback: the Continue button appears (only that button moves on)
 const smoke=()=>{const sv=$('#cake2 .cake'),pr=$('#p5').getBoundingClientRect(),r=sv.getBoundingClientRect(),sc=Math.min(r.width/260,r.height/210),x=r.left+(r.width-260*sc)/2+130*sc-pr.left,y=r.top+(r.height-210*sc)/2+8*sc-pr.top;
  for(let k=0;k<5;k++){const e=document.createElement('i');e.className='smk';$('#p5').appendChild(e);const dx=(Math.random()-.5)*60;
   const a=e.animate([{transform:`translate(${x}px,${y}px) scale(.6)`,opacity:0},{transform:`translate(${x+dx*.4}px,${y-40}px) scale(1.3)`,opacity:.85,offset:.25},{transform:`translate(${x+dx}px,${y-110-Math.random()*50}px) scale(2.8)`,opacity:0}],{duration:1800+Math.random()*700,delay:k*140,easing:'ease-out',fill:'backwards'});a.onfinish=()=>e.remove()}};
 const blowOut=()=>{if(!lit)return;lit=false;if(micStop)micStop();QUIET=0;bl.style.display='none';bl.classList.remove('vis');
  const sv=$('#cake2 .cake');if(sv)sv.classList.add('out');SFX.puff();smoke();
  later(()=>{burst(W/2,H*.4,80,true);SFX.good();wi.textContent='…and your wish is on its way ✨'},600);later(()=>SFX.chime(),1150);
  later(enableTap,1700);later(()=>{if(cur===5&&tapOk){tapOk=false;go(nextOf(5))}},3200)};
 const fail=()=>{listening=false;QUIET=0;if(!lit)return;bl.classList.remove('on');bl.style.display='none';wi.textContent='tap the candle to blow it out ✨'};
 bl.onclick=e=>{e.stopPropagation();if(!lit||listening)return;listening=true;QUIET=1;bl.classList.add('on');bl.textContent='🎤 now blow on your phone 💨';dip(.25,12000);listenBlow(blowOut,fail)};
 $('#p5').onclick=e=>{if(lit&&e.target.closest('.chit'))blowOut()};
 tp.onclick=e=>{e.stopPropagation();if(tapOk){tapOk=false;go(nextOf(5))}}};
// ---------- 6: balloon game (many drifting balloons, only some hold a reason) ----------
const balSVG=(c,i)=>`<svg viewBox="0 0 100 160"><defs><radialGradient id="bg${i}" cx="34%" cy="26%" r="78%"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient></defs><path class="body" d="M50 2C21 2 4 27 4 54c0 31 26 58 46 62C70 112 96 85 96 54 96 27 79 2 50 2z" fill="url(#bg${i})"/><path d="M41 121l9-9 9 9z" fill="${c[2]}"/><path class="str" d="M50 121c-9 9 9 17 0 27s-7 9-2 12" stroke="#fffb" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="29" cy="30" rx="8" ry="15" fill="#fff" opacity=".6" transform="rotate(25 29 30)"/><ellipse cx="72" cy="88" rx="7" ry="3" fill="#fff" opacity=".22" transform="rotate(-30 72 88)"/></svg>`;
let balRAF=0;
init[6]=()=>{cancelAnimationFrame(balRAF);const f=$('#bfield'),cd=$('#cards'),R=C.balloons,n=R.length,dn=C.decoyBalloons==null?5:C.decoyBalloons,tot=n+dn;
 f.innerHTML=cd.innerHTML='';$('#g6').classList.remove('show');$('#bsub').textContent=C.balloonTitle+' 🎈';
 let found=0,sayT=0;const cnt=$('#bcnt'),count=()=>{cnt.textContent=`💗 ${found} / ${n} found`};count();
 const say=t=>{cnt.textContent=t;clearTimeout(sayT);sayT=setTimeout(count,1400)};
 const BC=[['#ffc1d6','#f2457f','#a3124a'],['#bdeeff','#1fb5d9','#0a6a8a'],['#ffe08a','#f5a623','#b5640a'],['#e2d4ff','#8b5cf6','#4c1d95'],['#c9f7d4','#34c77b','#14693f']];
 const real=[...Array(tot).keys()].sort(()=>Math.random()-.5).slice(0,n),FW=f.clientWidth,FH=f.clientHeight,bs=[];
 for(let i=0;i<tot;i++){const w=64+Math.random()*42,h=w*1.6,el=document.createElement('div');el.className='bal mv';el.style.width=w+'px';el.style.zIndex=i;el.innerHTML=balSVG(BC[i%5],i);
  const s={el,w,h,x:Math.random()*(FW-w),y:Math.random()*(FH-h),vx:0,vy:0,tx:0,ty:0,nt:0,ph:Math.random()*6,real:real.includes(i)};bs.push(s);f.append(el);
  el.onpointerdown=e=>{e.preventDefault();if(s.dead)return;s.dead=true;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.35,c=BC[i%5];burst(x,y,25);for(let k=0;k<26;k++){const a=Math.random()*6.28,sp=2+Math.random()*6;P.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:.16,l:1,d:.018,r:3+Math.random()*4,c:c[1],rect:true})}
   el.style.display='none';later(()=>el.remove(),900); // NOT removed inside pointerdown: touch events of a removed target never reach window, so the double-tap guard (end of file) would not see this tap
   if(s.real){SFX.good();found++;const d=document.createElement('div');d.className='card';d.innerHTML=`<small>REASON NO.${found} ❤️</small><div>${R[found-1]}</div>`;cd.prepend(d);tagBn(cd);count();if(found===n)later(()=>$('#g6').classList.add('show'),700)}
   else{SFX.pop2();say(['empty one 🎈 keep looking','nothing inside! try another','oops, just air 💨','not this one — keep going ✨'][Math.random()*4|0])}}}
 let last=performance.now();
 (function tick(t){const dt=Math.min(.05,(t-last)/1000);last=t;
  bs.forEach(s=>{if(s.dead)return;s.nt-=dt;if(s.nt<=0){s.nt=1+Math.random()*2;const sp=55+Math.random()*95,a=Math.random()*6.283;s.tx=Math.cos(a)*sp;s.ty=Math.sin(a)*sp}
   s.vx+=(s.tx-s.vx)*Math.min(1,dt*2.2);s.vy+=(s.ty-s.vy)*Math.min(1,dt*2.2);s.x+=s.vx*dt;s.y+=s.vy*dt;
   if(s.x<0){s.x=0;s.tx=Math.abs(s.tx);s.vx=Math.abs(s.vx)}if(s.x>FW-s.w){s.x=FW-s.w;s.tx=-Math.abs(s.tx);s.vx=-Math.abs(s.vx)}
   if(s.y<0){s.y=0;s.ty=Math.abs(s.ty);s.vy=Math.abs(s.vy)}if(s.y>FH-s.h){s.y=FH-s.h;s.ty=-Math.abs(s.ty);s.vy=-Math.abs(s.vy)}
   s.el.style.translate=`${s.x.toFixed(1)}px ${s.y.toFixed(1)}px`;s.el.style.rotate=`${(Math.sin(t/600+s.ph)*6).toFixed(1)}deg`});
  if(cur===6)balRAF=requestAnimationFrame(tick)})(last)};
// ================= Job 13: ALBUM DATA + picture loader + loved hearts + shared VIEWER (#lb) =================
// Every picture comes from config.js `album` (old photos/photos2 keys are only a fallback). A file is tried as written first, then with the other
// extensions (jpg/jpeg/png/webp, any case): the owner can drop 01.png where 01.jpg was and nothing else has to change.
const PIC_EXT=['jpg','jpeg','png','webp','JPG','JPEG','PNG','WEBP'];
function picList(src){src=String(src||'');const m=/^(.*?)(?:\.([A-Za-z0-9]{2,5}))?$/.exec(src),b=m[1],e=m[2],L=[src];PIC_EXT.forEach(x=>{if(x!==e){const u=b+'.'+x;if(!L.includes(u))L.push(u)}});return L}
const ALB=(()=>{const raw=Array.isArray(C.album)&&C.album.length?C.album:[].concat(C.photos||[],C.photos2||[]);
 return raw.map(p=>typeof p==='string'?{src:p}:p).filter(p=>p&&p.src).map((p,i)=>({i,src:String(p.src),cap:String(p.cap!=null?p.cap:p.caption!=null?p.caption:''),when:p.when?String(p.when):'',pos:String(p.pos||'50% 50%'),pos0:p.pos?String(p.pos):'',frame:/^(tall|port|sq|land|wide)$/.test(p.frame)?p.frame:''}))})();
// <img> for one picture (cover-cropped through object-position); walks the extension list on error; p.url / p.w / p.h are filled in when it loads
function picImg(p,cls){const im=new Image(),L=picList(p.url||p.src);let k=0;im.decoding='async';im.draggable=false;if(cls)im.className=cls;im.alt=p.cap||'';im.style.objectPosition=p.pos||'50% 50%';
 im.onload=()=>{p.url=p.url||im.currentSrc||im.src;p.w=im.naturalWidth||p.w;p.h=im.naturalHeight||p.h;im.classList.add('ld')};
 im.onerror=()=>{if(++k<L.length)im.src=L[k];else{im.onerror=null;p.bad=1;im.removeAttribute('src');im.classList.add('bad');if(im.parentNode)im.parentNode.classList.add('bad')}};
 im.src=L[0];return im}
function picInfo(p){if(p.w||p.bad)return Promise.resolve(p);return p._pi||(p._pi=new Promise(res=>{const im=new Image(),L=picList(p.url||p.src);let k=0;
 im.onload=()=>{p.url=p.url||im.currentSrc||im.src;p.w=im.naturalWidth||4;p.h=im.naturalHeight||3;res(p)};
 im.onerror=()=>{if(++k<L.length)im.src=L[k];else{p.bad=1;res(p)}};im.src=L[0]}))}
// frame class from the picture's REAL shape (w/h): tall = mirror selfie / story / full body, port = normal selfie 3:4 / 4:5, sq, land = casual 4:3 / 3:2, wide = 16:9 panorama. config `frame:` overrides.
function picClass(p){if(p.frame)return p.frame;const a=p.w&&p.h?p.w/p.h:.75;return a<.68?'tall':a<.92?'port':a<1.15?'sq':a<1.7?'land':'wide'}
// hearts she gave to pictures (kept on this phone; the album + heart wall show the count)
const LOVED=(()=>{let s=new Set();try{s=new Set(JSON.parse(localStorage.getItem('albLoved')||'[]'))}catch(e){}
 return{has:k=>s.has(k),set(k,on){on?s.add(k):s.delete(k);try{localStorage.setItem('albLoved',JSON.stringify([...s]))}catch(e){}dispatchEvent(new Event('albloved'))},count:()=>ALB.filter(p=>s.has(p.src)).length}})();
// ---- the viewer: opens from the tapped thumbnail (FLIP: transform + one-shot clip-path), swipe left/right = next/previous (follows the finger, rubber band, spring),
// swipe up/down or tap the dark = close (picture follows the finger), glass x / counter / heart, double-tap the picture = love it, keys: arrows + Esc.
// LB.open(list,index,thumbBox,getThumb(i)) ; thumbBox = element whose rect is the visible crop of that picture (an <img> or its clipping frame) ----
const LB=(()=>{
 const root=$('#lb'),bk=$('#lbb'),st=$('#lbs'),ui=$('#lbui'),xb=$('#lbx'),cn=$('#lbn'),hb=$('#lbh'),pb=$('#lbp'),nb=$('#lbq'),sa=$('#lbsa'),de=document.documentElement;
 let L=[],cur=0,getT=null,onS=null,isOn=0,busy=0,closing=0,VW=0,VH=0,SAT=0,SAB=0,tx=0,anim=null,an2=null,g=null,raf=0,bxh=null,tok=0,lt=null,rzt=0;
 const slides=new Map(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),n2=v=>Math.round(v*100)/100,rub=d=>Math.sign(d)*(1-1/(Math.abs(d)*.55/VW+1))*VW;
 const ppos=s=>{const t=String(s||'').trim().split(/\s+/),kw={left:0,top:0,center:.5,right:1,bottom:1},f=v=>v==null?.5:/%$/.test(v)?clamp(parseFloat(v)/100,0,1):kw[v]!=null?kw[v]:.5;let a=t[0],b=t[1];if(a==='top'||a==='bottom'||b==='left'||b==='right'){const x=a;a=b;b=x}return[f(a),f(b)]};
 function measure(){VW=root.clientWidth||innerWidth;VH=root.clientHeight||innerHeight;const cs=getComputedStyle(sa);SAT=parseFloat(cs.paddingTop)||0;SAB=parseFloat(cs.paddingBottom)||0}
 // frame + caption block, centred between the top chips and the heart button
 function lay(p){const top=SAT+62,bot=SAB+106,cap=88,gap=14,aw=VW-28,ah=Math.max(140,VH-top-bot-cap-gap);let iw=p.w,ih=p.h;if(p.bad||!iw){iw=4;ih=5}
  const k=Math.min(aw/iw,ah/ih),w=Math.round(iw*k),h=Math.round(ih*k),gy=Math.round(top+Math.max(0,(VH-top-bot-(h+gap+cap))/2));return{x:Math.round((VW-w)/2),y:gy,w,h,cy:gy+h+gap}}
 function place(s){const f=lay(L[s._i]);s.style.left=s._i*VW+'px';
  [s.sh,s.lf].forEach(e=>{e.style.left=f.x+'px';e.style.top=f.y+'px';e.style.width=f.w+'px';e.style.height=f.h+'px'});
  s.cp.style.cssText=`left:14px;width:${VW-28}px;top:${f.cy}px`;s.lg.style.transformOrigin=`${f.x+f.w/2}px ${f.y+f.h/2}px`;s._f=f}
 function mk(i,fd){const p=L[i],s=document.createElement('div');s.className='ls';
  s.innerHTML='<div class="lg"><i class="lsh"></i><div class="lf"></div><div class="lcp"><p></p><small></small></div></div>';
  s.lg=s.firstChild;[s.sh,s.lf,s.cp]=s.lg.children;s.cp.firstChild.textContent=p.cap;s.cp.lastChild.textContent=p.when;s._i=i;
  if(fd)s.lf.classList.add('fd');s.lf.append(picImg(p));tagBn(s);slides.set(i,s);st.append(s);place(s);
  if(!p.w&&!p.bad)picInfo(p).then(()=>{if(s.isConnected)place(s)});return s}
 function show(i,defer){cur=i;if(onS&&!defer)try{onS(i)}catch(e){}const p=L[i],lv=LOVED.has(p.src);cn.textContent=`${i+1} / ${L.length}`;hb.classList.toggle('on',lv);hb.setAttribute('aria-pressed',lv);pb.disabled=i<=0;nb.disabled=i>=L.length-1;
  [i,i-1,i+1].forEach(k=>{if(defer&&k!==i)return;if(k>=0&&k<L.length&&!slides.has(k))mk(k,k!==i)});slides.forEach((s,k)=>{if(Math.abs(k-i)>1){s.remove();slides.delete(k)}})}
 // shared-element start state: where the thumbnail's crop sits, expressed as transform + clip-path of the (final-size) frame
 function flipFrom(box,p,f){if(!box||!box.isConnected)return null;const r=box.getBoundingClientRect();if(r.width<10||r.height<10)return null;
  const ix=Math.max(0,Math.min(r.right,VW)-Math.max(r.left,0)),iy=Math.max(0,Math.min(r.bottom,VH)-Math.max(r.top,0));if(ix*iy<r.width*r.height*.35)return null;
  const iw=p.w||4,ih=p.h||5,im=box.tagName==='IMG'?null:box.querySelector('img'),ie=box.tagName==='IMG'?box:im,k=im&&parseFloat(getComputedStyle(im).scale)||1,c0=Math.max(r.width/iw,r.height/ih),c=c0*k,s=c*iw/f.w,[px,py]=ppos(ie?getComputedStyle(ie).objectPosition:p.pos),cx0=r.left+r.width/2,cy0=r.top+r.height/2,
   X0=cx0+(r.left+(r.width-iw*c0)*px-cx0)*k,Y0=cy0+(r.top+(r.height-ih*c0)*py-cy0)*k,rad=parseFloat(getComputedStyle(box).borderTopLeftRadius)||0; // k = current zoom of the picture inside its frame (Ken Burns), about the frame centre
  return{tf:`translate(${n2(X0-f.x)}px,${n2(Y0-f.y)}px) scale(${s.toFixed(5)})`,clip:`inset(${n2((r.top-Y0)/s)}px ${n2(f.w-(r.right-X0)/s)}px ${n2(f.h-(r.bottom-Y0)/s)}px ${n2((r.left-X0)/s)}px round ${n2(rad/s)}px)`}}
 const END_CLIP='inset(0px 0px 0px 0px round 18px)',hideBox=b=>{if(bxh&&bxh!==b)showBox();bxh=b;b.style.visibility='hidden'},showBox=()=>{if(bxh){bxh.style.visibility='';bxh=null}};
 async function open(list,i,box,gt,os){if(isOn||!list||!list.length)return;isOn=1;busy=1;closing=0;const T=++tok;L=list;getT=gt||null;onS=typeof os==='function'?os:null;i=clamp(i|0,0,L.length-1);
  await picInfo(L[i]);if(T!==tok)return;
  measure();slides.forEach(s=>s.remove());slides.clear();tx=-i*VW;st.style.transform=`translate3d(${tx}px,0,0)`;
  root.classList.add('on');de.classList.add('lbo');root.setAttribute('aria-hidden','false');bk.style.opacity='';ui.style.opacity='';
  show(i,1);const s=slides.get(i),im=s.lf.firstChild;
  try{await Promise.race([im.decode?im.decode():0,new Promise(r=>setTimeout(r,350))])}catch(e){}
  if(T!==tok)return;
  const D=RM?220:560,fl=RM?null:flipFrom(box,L[i],s._f),fade=(el,dl)=>el.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:340,delay:dl,easing:'ease-out',fill:'backwards'});
  SFX.photo();bk.animate([{opacity:0},{opacity:1}],{duration:D*.8,easing:'ease-out'});fade(ui,RM?0:D*.55);fade(s.cp,RM?0:D*.6);
  if(fl){hideBox(box);s.sh.animate([{opacity:0},{opacity:1}],{duration:D,easing:'ease-out',fill:'backwards'});
   anim=s.lf.animate([{transform:fl.tf,clipPath:fl.clip},{transform:'translate(0px,0px) scale(1)',clipPath:END_CLIP}],{duration:D,easing:'cubic-bezier(.22,.9,.24,1)'})}
  else anim=s.lg.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:RM?200:320,easing:'ease-out'});
  anim.onfinish=()=>{anim=null;busy=0;showBox();setTimeout(()=>{if(T===tok&&isOn&&!closing)show(cur)},60)}}
 function close(drag){if(!isOn||busy||closing)return;closing=1;busy=1;const s=slides.get(cur);if(!s){fin();return}
  const ds=s._drag||{dy:0,sc:1},box=getT?getT(cur):null,fl=RM?null:flipFrom(box,L[cur],s._f),D=RM?200:440,o1=parseFloat(bk.style.opacity)||1,o2=ui.style.opacity===''?1:+ui.style.opacity;
  bk.style.opacity='';ui.style.opacity='';bk.animate([{opacity:o1},{opacity:0}],{duration:D,easing:'ease-in',fill:'forwards'});ui.animate([{opacity:o2},{opacity:0}],{duration:160,fill:'forwards'});
  if(fl){hideBox(box);const f=s._f,cx=f.w/2,cy=f.h/2,sc=ds.sc,tr=s.lg.style.transform;
   if(tr){s.lg.style.transform='';s._drag=null;s.sh.style.transformOrigin=`${cx}px ${cy}px`;s.cp.style.transformOrigin=`${f.x+cx-14}px ${f.y+cy-f.cy}px`;s.sh.style.transform=s.cp.style.transform=tr}
   s.cp.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'});s.sh.animate([{opacity:1},{opacity:0}],{duration:D*.8,fill:'forwards'});
   anim=s.lf.animate([{transform:`translate(${n2(cx*(1-sc))}px,${n2(cy*(1-sc)+ds.dy)}px) scale(${sc})`,clipPath:END_CLIP},{transform:fl.tf,clipPath:fl.clip}],{duration:D,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'})}
  else{const dir=ds.dy<0?-1:1,t0=s.lg.style.transform||'none';s.lg.style.transform='';s._drag=null;
   anim=s.lg.animate([{opacity:1,transform:t0},{opacity:0,transform:`translate3d(0,${n2(ds.dy+dir*(drag?120:40))}px,0) scale(${n2(ds.sc*.9)})`}],{duration:D,easing:'ease-in',fill:'forwards'})}
  const T=tok;anim.onfinish=()=>{if(T===tok)fin()}}
 function fin(){root.classList.remove('on');de.classList.remove('lbo');root.setAttribute('aria-hidden','true');showBox();slides.forEach(s=>s.remove());slides.clear();
  [bk,ui].forEach(e=>{e.getAnimations().forEach(a=>a.cancel());e.style.opacity=''});$$('#lb .lbpop').forEach(e=>e.remove());isOn=busy=closing=0;anim=an2=null;g=null;onS=null;tok++}
 function kill(){if(!isOn&&!root.classList.contains('on'))return;tok++;[anim,an2].forEach(a=>a&&a.cancel());if(raf){cancelAnimationFrame(raf);raf=0}fin()}
 function settle(to,v){to=clamp(to,0,L.length-1);const tgt=-to*VW,from=tx,dur=clamp(Math.abs(tgt-from)/Math.max(v||0,.9),180,460);tx=tgt;st.style.transform=`translate3d(${tgt}px,0,0)`;
  if(an2)an2.cancel();an2=st.animate([{transform:`translate3d(${from}px,0,0)`},{transform:`translate3d(${tgt}px,0,0)`}],{duration:dur,easing:to===cur?'cubic-bezier(.3,1.4,.5,1)':'cubic-bezier(.2,.9,.25,1)'});
  if(to!==cur){SFX.page();show(to)}}
 function back(){const s=slides.get(cur);if(!s)return;const tr=s.lg.style.transform||'none',o1=parseFloat(bk.style.opacity)||1,o2=ui.style.opacity===''?1:+ui.style.opacity;s.lg.style.transform='';s._drag=null;bk.style.opacity='';ui.style.opacity='';
  s.lg.animate([{transform:tr},{transform:'none'}],{duration:380,easing:'cubic-bezier(.3,1.4,.5,1)'});bk.animate([{opacity:o1},{opacity:1}],{duration:300});ui.animate([{opacity:o2},{opacity:1}],{duration:300})}
 function love(on){const p=L[cur];if(!p)return false;const was=LOVED.has(p.src);if(on===undefined)on=!was;if(on===was)return on;LOVED.set(p.src,on);hb.classList.toggle('on',on);hb.setAttribute('aria-pressed',on);
  if(on){const r=hb.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,26,true);SFX.glint(cur);hap(2);hb.animate([{transform:'scale(1)'},{transform:'scale(1.3)',offset:.35},{transform:'scale(.94)',offset:.7},{transform:'scale(1)'}],{duration:480,easing:'ease-out'})}return on}
 function dbl(x,y){love(true);const el=document.createElement('i');el.className='lbpop';el.style.left=x+'px';el.style.top=y+'px';
  el.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#ff4d8d"/></svg>';root.append(el);
  el.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:0},{transform:'translate(-50%,-50%) scale(1.15)',opacity:1,offset:.35},{transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.7},{transform:'translate(-50%,-64%) scale(1.05)',opacity:0}],{duration:780,easing:'ease-out'}).onfinish=()=>el.remove()}
 function render(){raf=0;if(!g||!isOn)return;
  if(g.lock==='x'){let d=g.dx;if((cur===0&&d>0)||(cur===L.length-1&&d<0))d=rub(d);st.style.transform=`translate3d(${tx+d}px,0,0)`}
  else if(g.lock==='y'){const s=slides.get(cur);if(!s)return;const pr=Math.min(1,Math.abs(g.dy)/(VH*.5)),sc=1-.2*pr;s.lg.style.transform=`translate3d(0,${g.dy}px,0) scale(${sc.toFixed(4)})`;s._drag={dy:g.dy,sc};bk.style.opacity=(1-.85*pr).toFixed(3);ui.style.opacity=Math.max(0,1-pr*3).toFixed(3)}}
 root.addEventListener('pointerdown',e=>{if(!isOn||busy||closing||g||e.target.closest('button'))return;
  if(an2){const a=an2;an2=null;if(a.playState==='running'){try{tx=new DOMMatrix(getComputedStyle(st).transform).m41}catch(_){}a.cancel();st.style.transform=`translate3d(${tx}px,0,0)`}}
  const t=performance.now();g={id:e.pointerId,x:e.clientX,y:e.clientY,t,lock:'',dx:0,dy:0,h:[[t,e.clientX,e.clientY]],ph:!!e.target.closest('.lf')};try{root.setPointerCapture(e.pointerId)}catch(_){}});
 root.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y,t=performance.now();g.h.push([t,e.clientX,e.clientY]);while(g.h.length>2&&t-g.h[0][0]>120)g.h.shift();
  if(!g.lock){if(Math.hypot(dx,dy)<9)return;g.lock=Math.abs(dx)>=Math.abs(dy)?'x':'y'}g.dx=dx;g.dy=dy;if(!raf)raf=requestAnimationFrame(render)});
 const up=e=>{if(!g||e.pointerId!==g.id)return;const gg=g;g=null;if(raf){cancelAnimationFrame(raf);raf=0}try{root.releasePointerCapture(e.pointerId)}catch(_){}
  const a=gg.h[0],b=gg.h[gg.h.length-1],dt=Math.max(16,b[0]-a[0]),vx=(b[1]-a[1])/dt,vy=(b[2]-a[2])/dt,cancel=e.type==='pointercancel';
  if(!gg.lock){if(cancel)return;const now=performance.now();if(now-gg.t<450){if(!gg.ph)close();else if(lt&&now-lt.t<340&&Math.hypot(e.clientX-lt.x,e.clientY-lt.y)<46){lt=null;dbl(e.clientX,e.clientY)}else lt={t:now,x:e.clientX,y:e.clientY}}return}
  if(gg.lock==='x'){const d=gg.dx;let to=cur;if(!cancel){if((d<-VW*.2||vx<-.45)&&d<0&&cur<L.length-1)to=cur+1;else if((d>VW*.2||vx>.45)&&d>0&&cur>0)to=cur-1}settle(to,Math.abs(vx))}
  else if(!cancel&&(Math.abs(gg.dy)>VH*.14||(Math.abs(vy)>.6&&Math.abs(gg.dy)>24)))close(1);else back()};
 root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);
 root.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
 xb.onclick=()=>close();hb.onclick=()=>love();pb.onclick=()=>{if(!busy&&!closing&&cur>0)settle(cur-1,0)};nb.onclick=()=>{if(!busy&&!closing&&cur<L.length-1)settle(cur+1,0)};
 addEventListener('keydown',e=>{if(!isOn||busy||closing)return;if(e.key==='Escape')close();else if(e.key==='ArrowRight'&&cur<L.length-1)settle(cur+1,0);else if(e.key==='ArrowLeft'&&cur>0)settle(cur-1,0)});
 addEventListener('resize',()=>{if(!isOn)return;clearTimeout(rzt);rzt=setTimeout(()=>{if(!isOn||busy||closing||g)return;measure();slides.forEach(place);tx=-cur*VW;st.style.transform=`translate3d(${tx}px,0,0)`},120)});
 return{open,close:()=>close(),kill,isOn:()=>isOn,cur:()=>cur}
})();
// ---------- 7: LOVE ALBUM (Job 13, step 2) ----------
// A hardcover album: the cover opens in 3D (one-shot WAAPI), then the pages live in a NATIVE horizontal scroll-snap track (#car: finger-following, momentum and snapping for free).
// Every page gets the frame style that fits the picture's REAL shape (picClass): tall = rose-gold mirror bezel, port = classic print + gold corners, sq = polaroid, land = taped print,
// wide = cinema print. Nothing is cropped (frame aspect follows the photo, clamped .5..2). The only scroll handler (rAF-throttled) writes scale/opacity of the 3 nearest pages + the active
// index. All timers go through later(); no rAF loop of its own. Tap a photo = the shared viewer (LB), heart = love it (kept in LOVED).
const GAP=12; // gap between album pages (same value in style.css #car)
const FRM={tall:{bx:8,bt:8,bb:8,top:18,cap:64},port:{bx:9,bt:9,bb:9,top:0,cap:64},sq:{bx:10,bt:10,bb:46,top:0,cap:0},land:{bx:7,bt:7,bb:7,top:0,cap:64},wide:{bx:9,bt:16,bb:16,top:0,cap:64}};
// static sticker art (flat colours only: no gradient ids, the same string is used on many pages)
const ST=(x,y,R,r)=>{let d='';for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r:R;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return d+'z'};
const SPK=(x,y,s)=>`M${x} ${y-s}Q${x} ${y} ${x+s} ${y}Q${x} ${y} ${x} ${y+s}Q${x} ${y} ${x-s} ${y}Q${x} ${y} ${x} ${y-s}z`;
const SPRIG=()=>{const P=[[3,40],[22,36],[46,26],[67,6]],B=t=>{const u=1-t;return[0,1].map(k=>u*u*u*P[0][k]+3*u*u*t*P[1][k]+3*u*t*t*P[2][k]+t*t*t*P[3][k])};
 let s='<svg viewBox="0 0 70 44" aria-hidden="true"><path d="M3 40C22 36 46 26 67 6" fill="none" stroke="#8cbf9b" stroke-width="2.2" stroke-linecap="round"/>';
 [.2,.38,.56,.74,.92].forEach((t,i)=>{const[x,y]=B(t),[x2,y2]=B(t+.02),a=Math.atan2(y2-y,x2-x)*180/Math.PI;[-1,1].forEach(sd=>{s+=`<ellipse rx="7.5" ry="3.3" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a+sd*50).toFixed(0)}) translate(7 0)" fill="${(i+(sd>0))%2?'#a5d6b0':'#86c496'}"/>`})});return s+'</svg>'};
const ORN=[
 '<svg viewBox="0 0 64 46" aria-hidden="true"><path d="M32 22C24 6 6 4 3 15c-2 10 14 14 29 7zM32 22C40 6 58 4 61 15c2 10-14 14-29 7z" fill="#f0609a"/><path d="M32 22C26 11 14 9 9 15c4 5 14 6 23 7zM32 22C38 11 50 9 55 15c-4 5-14 6-23 7z" fill="#ff93bf"/><path d="M30 26L17 44l9-3 5 4zM34 26l13 18-9-3-5 4z" fill="#d63a82"/><rect x="26.5" y="16" width="11" height="13" rx="5" fill="#c0286e"/><path d="M28.6 20h3.2" stroke="#ff93bf" stroke-width="1.6" stroke-linecap="round"/></svg>',
 '<svg viewBox="0 0 56 72" aria-hidden="true"><path d="M28 70C26 54 31 42 28 28" fill="none" stroke="#7fb38f" stroke-width="2.6" stroke-linecap="round"/><path d="M27 54C18 53 12 47 11 40c9 1 15 6 16 14z" fill="#a5d6b0"/><path d="M29.5 46C37 45 42 40 43 34c-8 1-12 5-13.5 12z" fill="#8cc79a"/><g fill="#f7a8c8"><circle cx="28" cy="10" r="8"/><circle cx="37.5" cy="17" r="8"/><circle cx="34" cy="28" r="8"/><circle cx="22" cy="28" r="8"/><circle cx="18.5" cy="17" r="8"/></g><circle cx="28" cy="19" r="6" fill="#f5c453"/><circle cx="26" cy="17.5" r="1.7" fill="#fff2b0"/></svg>',
 `<svg viewBox="0 0 64 56" aria-hidden="true"><path d="${ST(22,32,15,6.4)}" fill="#f7c948" stroke="#e0a21d" stroke-width=".9" stroke-linejoin="round"/><path d="${ST(48,16,9,3.8)}" fill="#fbd96a" stroke="#e0a21d" stroke-width=".8" stroke-linejoin="round"/><path d="${ST(50,42,6,2.6)}" fill="#f7c948" stroke="#e0a21d" stroke-width=".7" stroke-linejoin="round"/><path d="${SPK(8,10,5)}" fill="#ffe9a8"/><path d="${SPK(36,50,3.6)}" fill="#ffe9a8"/></svg>`,
 '<svg viewBox="0 0 64 52" aria-hidden="true"><path d="M32 24C22 4 3 5 5 20c1 9 15 13 27 4zM32 24C42 4 61 5 59 20c-1 9-15 13-27 4z" fill="#f6a3cc"/><path d="M32 27C20 28 11 43 21 47c8 2 12-9 11-20zM32 27C44 28 53 43 43 47c-8 2-12-9-11-20z" fill="#c4b0f4"/><g fill="#fff" opacity=".85"><circle cx="16" cy="16" r="3.4"/><circle cx="48" cy="16" r="3.4"/><circle cx="23" cy="40" r="2.2"/><circle cx="41" cy="40" r="2.2"/></g><rect x="30.4" y="14" width="3.2" height="26" rx="1.6" fill="#7a3a5a"/><path d="M31 14C28 8 25 6 22 6M33 14C36 8 39 6 42 6" fill="none" stroke="#7a3a5a" stroke-width="1.4" stroke-linecap="round"/></svg>',
 SPRIG()];
const GAR=()=>{let s='<svg viewBox="0 0 300 54" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><path d="M4 5Q150 46 296 5" fill="none" stroke="#d6a3bb" stroke-width="1.4" stroke-linecap="round"/>';
 ['#ec5aa0','#b79cf0','#ffb38a','#f5c453','#ff8fb5','#b79cf0','#ec5aa0'].forEach((c,i)=>{const t=.09+i*.137,u=1-t,x=u*u*4+2*u*t*150+t*t*296,y=u*u*5+2*u*t*46+t*t*5;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}v6" stroke="#d6a3bb" stroke-width="1"/><path d="${HRT}" transform="translate(${(x-7.5).toFixed(1)} ${(y+5).toFixed(1)}) scale(.15)" fill="${c}"/>`});return s+'</svg>'};
const WM='<svg class="wm" viewBox="0 0 120 70" aria-hidden="true"><path d="M60 62C30 40 24 28 24 19 24 11 30 6 37 6c6 0 11 3 13 8h0c2-5 7-8 13-8 7 0 13 5 13 13 0 9-6 21-36 43z" transform="translate(0 0)" fill="none" stroke="#ecb6cf" stroke-width="1.8" stroke-linejoin="round"/><path d="'+SPK(14,34,6)+'" fill="#f5d58a"/><path d="'+SPK(106,22,5)+'" fill="#f5d58a"/><path d="'+SPK(98,52,3.2)+'" fill="#f3c3da"/></svg>';
const HB='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.5 2.5 12 2.5 8.2 2.5 5.4 4.7 3.5 7.2 3.5c1.9 0 3.7 1 4.8 2.7 1.1-1.7 2.9-2.7 4.8-2.7 2.5 0 4.7 1.9 4.7 4.7 0 3.8-2.5 7.3-9.5 12.8z"/></svg>';
let alSync=null,alKey=null,alRz=0;addEventListener('albloved',()=>alSync&&alSync());
addEventListener('keydown',e=>{if(cur===7&&alKey&&!LB.isOn())alKey(e)});
addEventListener('resize',()=>{if(cur!==7)return;clearTimeout(alRz);alRz=setTimeout(()=>{if(cur===7&&alSync)alSync(1)},160)});
// handlers on static elements are attached once; init[7] (it runs again on "replay from the start") only swaps the function they call
const on1=(el,ev,fn,opt)=>{el['_h_'+ev]=fn;if(!el['_l_'+ev]){el['_l_'+ev]=1;el.addEventListener(ev,e=>el['_h_'+ev](e),opt)}};
// tap on a small control: pointerup (quick repeat taps are never eaten by the double-tap guard, which only cancels touch events) + click for keyboard activation
function alTap(el,fn){el._fn=fn;if(el._al)return;el._al=1;let d=0;
 el.addEventListener('pointerdown',()=>{d=1});
 el.addEventListener('pointerup',e=>{if(!d||e.button>0)return;d=0;const r=el.getBoundingClientRect();if(e.clientX<r.left-8||e.clientX>r.right+8||e.clientY<r.top-8||e.clientY>r.bottom+8)return;el._pu=performance.now();el._fn(e)});
 el.addEventListener('click',e=>{if(el._pu&&performance.now()-el._pu<600)return;el._fn(e)})}
init[7]=()=>{
 const pg=$('#p7'),alb=$('#alb'),car=$('#car'),cvw=$('#cvw'),cv=$('#cv'),aop=$('#aop'),ctl=$('#actl'),dots=$('#adots'),apv=$('#apv'),anx=$('#anx'),apl=$('#apl'),g7=$('#g7'),N=ALB.length,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 // ---- text + reset (the page can be opened again by "replay from the start") ----
 const t7=$('#t7');t7.dataset.em='';t7.textContent=C.albumTitle||'';wrapEmoji(pg);
 $('#alct').textContent=C.albumCover||'';$('#alcs').textContent=C.albumCoverSub||'';$('#alcf').textContent=`for ${C.name} · from ${C.from}`;$('#alcl').textContent=`For ${C.name}, with all my love — ${C.from}`;
 aop.textContent=C.albumOpen||'Open ✦';$('#apl .pt').textContent=C.albumPlay||'Play story';apl.classList.remove('on');
 car.innerHTML='';car.scrollLeft=0;alb.classList.add('cl');alb.classList.remove('op');cvw.style.display='';cvw.style.opacity='';cv.getAnimations().forEach(a=>a.cancel());
 aop.classList.remove('gone');aop.disabled=false;ctl.classList.add('off');ctl.setAttribute('aria-hidden','true');g7.classList.remove('show');apl.classList.remove('on');dots.innerHTML='';
 const pages=[],PW=()=>car.firstChild?car.firstChild.offsetWidth:300;let opened=0,act=-1,step=PW()+GAP,playing=0,playH=0,tgt=null,tgtT=0,pbA=null,raf=0,endSeen=0;
 const endI=N; // index of the "to be continued" page
 // ---- pages ----
 const SY=24,NB=40,SX_=18; // page padding: top / bottom (page number + heart) / sides
 function fit(e){const p=e._p,cls=e._c,f=FRM[cls];if(!f)return;const aw=e.clientWidth,ah=e.clientHeight,gar=cls!=='tall'&&cls!=='port',sy=gar?SY+22:SY,cw=aw-SX_*2,ch=ah-sy-NB;let a=p&&p.w&&p.h?p.w/p.h:.75;a=clamp(a,.5,2);
  const ph=e.querySelector('.aph'),gp=e.querySelector('.apg'),fr=e.querySelector('.afr');gp.style.top=sy+'px';let bb=f.bb,w,h;
  const solve=()=>{const maxH=ch-(f.cap?f.cap+14:0)-f.top;w=Math.max(60,Math.min(cw-2*f.bx,(maxH-f.bt-bb)*a));h=w/a;ph.style.width=Math.round(w)+'px';ph.style.height=Math.round(h)+'px'};
  solve();
  if(cls==='sq'){const cp=e.querySelector('.acp');if(!cp.hidden){cp.style.height='auto';fr.style.paddingBottom=bb+'px';const need=Math.ceil(cp.offsetHeight)+16;if(need>bb){bb=Math.min(need,86);solve()}}cp.style.height=bb+'px';fr.style.paddingBottom=bb+'px'}   // polaroid: its bottom border grows with a 2-line caption
  const gh=h+f.bt+bb+(f.cap?f.cap+14:0)+f.top,free=(ch-gh)/2;e.classList.toggle('nogar',sy+free<64);e.classList.toggle('nowm',free<60)}   // garland needs 64px above the group, the tail-piece heart ~60px below it
 function fill(e,p,i){const cls=picClass(p),fr=e.querySelector('.afr'),cp=e.querySelector('.acp');e._c=cls;e._p=p;
  e.classList.remove('pend');e.classList.add('ap-'+cls);
  if(cls==='tall')fr.insertAdjacentHTML('afterbegin','<i class="crest"></i>');
  else if(cls==='port')fr.insertAdjacentHTML('beforeend','<i class="cm c1"></i><i class="cm c2"></i><i class="cm c3"></i><i class="cm c4"></i>');
  else if(cls==='land')fr.insertAdjacentHTML('beforeend','<i class="tp t1"></i><i class="tp t2"></i>');
  else if(cls==='wide')fr.insertAdjacentHTML('afterbegin','<i class="pf pf1"></i><i class="pf pf2"></i>');
  if(cls==='sq')fr.append(cp);
  if(cls!=='tall'&&cls!=='port')e.insertAdjacentHTML('afterbegin','<span class="gar">'+GAR()+'</span>');
  fr.insertAdjacentHTML('beforeend',`<span class="alst o${i%5} s${cls==='land'?2+i%2:i%4}">${ORN[i%5]}</span>`);
  if(cls!=='tall'&&cls!=='port')e.insertAdjacentHTML('beforeend',WM);
  fit(e)}
 function mk(p,i){const e=document.createElement('article');e.className='ap pend';e.setAttribute('role','listitem');e.setAttribute('aria-label',`${p.cap||'Photo'} (${i+1} / ${N})`);
  e.innerHTML='<i class="aps"></i><div class="apg"><div class="afr"><div class="aph"><i class="dvl2"></i><i class="agl"></i></div></div><div class="acp"><p></p><small></small></div></div><b class="apn"></b><button class="ahb" type="button" data-ns aria-label="Love this picture" aria-pressed="false">'+HB+'</button>';
  const ph=e.querySelector('.aph'),cp=e.querySelector('.acp'),pp=cp.firstChild,hb=e.querySelector('.ahb');e.aph=ph;
  ph.insertBefore(picImg(p),ph.firstChild);
  const ws=(p.cap||'').trim().split(/\s+/).filter(Boolean);ws.forEach((w,k)=>{const s=document.createElement('span');s.className='w';s.style.setProperty('--k',k);s.textContent=w;pp.append(s);if(k<ws.length-1)pp.append(' ')});
  cp.lastChild.textContent=p.when||'';if(!ws.length&&!p.when)cp.hidden=true;
  e.querySelector('.apn').textContent=i+1;
  ph.onclick=()=>{if(!opened||p.bad)return;stop();LB.open(ALB,i,ph,j=>pages[j]&&pages[j].aph,j=>{const x=pages[j];if(x){car.scrollLeft=j*step;paint()}})};
  alTap(hb,()=>{const on=!LOVED.has(p.src);LOVED.set(p.src,on);if(on){const r=hb.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,22,true);SFX.glint(i);hb.animate([{transform:'scale(1)'},{transform:'scale(1.35)',offset:.35},{transform:'scale(.92)',offset:.7},{transform:'scale(1)'}],{duration:480,easing:'ease-out'})}});
  picInfo(p).then(()=>{if(e.isConnected)fill(e,p,i)});
  return e}
 function mkEnd(){const e=document.createElement('article');e.className='ap ap-end';e.setAttribute('role','listitem');e.setAttribute('aria-label','The end of the album');
  e.innerHTML='<span class="gar">'+GAR()+'</span><div class="aend"><svg class="eh" viewBox="-8 -8 116 104" aria-hidden="true"><defs><linearGradient id="egd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9fc2"/><stop offset="1" stop-color="#e0286e"/></linearGradient><linearGradient id="egl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#f5c453"/><stop offset="1" stop-color="#d9972f"/></linearGradient></defs><path d="'+HRT+'" fill="url(#egd)"/><path d="'+HRT+'" fill="none" stroke="url(#egl)" stroke-width="4" stroke-linejoin="round"/><path d="M22 14c-8 2-13 9-12 17" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/></svg><h3></h3><p></p><button class="erd" type="button" data-ns></button></div>'
   +`<span class="alst o1 s1">${ORN[1]}</span><span class="alst o3 s3">${ORN[3]}</span>`;
  e.querySelector('h3').textContent=C.albumEnd||'to be continued…';e.querySelector('p').textContent=C.albumEndSub||'';e.querySelector('.erd').textContent='↺ '+(C.albumAgain||'read it again');
  alTap(e.querySelector('.erd'),()=>{stop();goTo(0,true)});return e}
 ALB.forEach((p,i)=>{const e=mk(p,i);pages.push(e);car.append(e)});const ee=mkEnd();pages.push(ee);car.append(ee);tagBn(car);
 // ---- dots / counter ----
 const many=pages.length>14;if(many)dots.innerHTML='<span id="acn"></span>';else pages.forEach(()=>dots.append(document.createElement('i')));
 function marks(){if(many){$('#acn').textContent=`${Math.min(act+1,N)} / ${N}`;return}[...dots.children].forEach((d,k)=>{d.classList.toggle('a',k===act);d.classList.toggle('s',k<act)})}
 function hearts(){pages.forEach((e,i)=>{const b=e.querySelector('.ahb');if(!b)return;const on=LOVED.has(ALB[i].src);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
 // ---- scroll: peek effect (3 nearest pages) + active index ----
 function paint(){raf=0;const pos=car.scrollLeft/step,a=Math.max(0,Math.floor(pos)-1),b=Math.min(pages.length-1,Math.ceil(pos)+1);
  for(let k=a;k<=b;k++){const d=Math.min(1,Math.abs(k-pos)),e=pages[k];e.style.transform=`scale(${(1-.07*d).toFixed(3)})`;e.style.opacity=(1-.42*d).toFixed(3)}
  const i=clamp(Math.round(pos),0,pages.length-1);if(opened&&i!==act)setActive(i)}
 on1(car,'scroll',()=>{if(!raf)raf=requestAnimationFrame(paint)},{passive:true});
 function far(){pages.forEach((e,k)=>{e.style.transform='scale(.93)';e.style.opacity='.58'});paint()}
 function setActive(i){const quiet=LB.isOn(),first=act<0;act=i;if(tgt===i)tgt=null;pages.forEach((e,k)=>e.classList.toggle('act',k===i));const e=pages[i];
  if(!e.classList.contains('seen')){e.classList.add('seen');later(()=>{const v=e.querySelector('.dvl2');if(v)v.remove()},1700)}
  marks();apv.disabled=i<=0;anx.disabled=i>=pages.length-1;if(!first&&!quiet)SFX.page();
  if(i===endI&&!endSeen){endSeen=1;if(!quiet){const r=car.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.42,40,true);SFX.chime()}later(showNext,700)}
  if(playing&&i>=pages.length-1)stop()}
 const base=()=>tgt!=null&&performance.now()-tgtT<900?tgt:act;
 function goTo(i,instant){i=clamp(i,0,pages.length-1);tgt=i;tgtT=performance.now();car.scrollTo({left:i*step,behavior:instant||RM?'auto':'smooth'})}
 // ---- Play story ----
 function bar(){if(pbA)pbA.cancel();pbA=null;if(!playing||RM)return;pbA=apl.querySelector('.pbar').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:4200,easing:'linear',fill:'forwards'})}
 function tick(){clearTimeout(playH);if(!playing)return;bar();playH=setTimeout(()=>{if(!playing||cur!==7||LB.isOn())return;if(act>=pages.length-1){stop();return}goTo(act+1);tick()},4200);timers.push(playH)}
 const pt=apl.querySelector('.pt');
 function play(){if(!opened)return;playing=1;apl.classList.add('on');pt.textContent=C.albumPause||'Pause';if(act>=pages.length-1){goTo(0);later(tick,900)}else tick()}
 function stop(){if(!playing&&!playH)return;playing=0;clearTimeout(playH);playH=0;if(pbA){pbA.cancel();pbA=null}apl.classList.remove('on');pt.textContent=C.albumPlay||'Play story'}
 alTap(apl,()=>playing?stop():play());
 alTap(apv,()=>{stop();goTo(base()-1)});alTap(anx,()=>{stop();goTo(base()+1)});
 ['pointerdown','wheel'].forEach(ev=>on1(car,ev,()=>{tgt=null;if(playing)stop()},{passive:true}));
 alKey=e=>{if(!opened)return;if(e.key==='ArrowRight'){stop();goTo(base()+1)}else if(e.key==='ArrowLeft'){stop();goTo(base()-1)}};
 // ---- gate: the real "Keep going" button appears at the last page (or 45 s after the cover opened, so nobody is ever stuck) ----
 function showNext(){if(!g7.classList.contains('show'))g7.classList.add('show')}
 // ---- the cover ----
 function open(){if(opened)return;opened=1;alb.classList.add('op');aop.classList.add('gone');aop.disabled=true;SFX.cover();
  const done=()=>{alb.classList.remove('cl');cvw.style.display='none'};
  if(RM){cvw.style.transition='opacity .3s';cvw.style.opacity='0';alb.classList.remove('cl');later(done,320)}
  else{cv.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-168deg)',offset:.82},{transform:'rotateY(-165deg)'}],{duration:1100,easing:'cubic-bezier(.5,.05,.25,1)',fill:'forwards'});
   later(()=>alb.classList.remove('cl'),330);later(()=>{cvw.style.transition='opacity .35s';cvw.style.opacity='0'},880);later(done,1250)}
  later(()=>{const r=car.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.5,34,true)},RM?0:640);
  later(()=>{ctl.classList.remove('off');ctl.setAttribute('aria-hidden','false')},RM?200:760);
  later(far,RM?100:820);later(showNext,45000)}
 cv.onclick=open;cv.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}};alTap(aop,open);
 // ---- layout + sync (resize / loved hearts) ----
 alSync=full=>{if(full){const was=act<0?0:act;step=PW()+GAP;pages.forEach(e=>{if(e._p)fit(e)});car.scrollLeft=was*step;far();return}hearts()};
 requestAnimationFrame(()=>{step=PW()+GAP;far();hearts();marks()});
 document.fonts&&document.fonts.ready.then(()=>{if(cur===7&&alSync)alSync(1)});   // the real handwriting font changes the caption widths -> fit again
 marks();hearts()};
// ---------- bangla auto-tag ----------
const BN=/[\u0980-\u09FF]/;
function wrapEmoji(r){(r||document).querySelectorAll('.top').forEach(e=>{if(e.children.length||e.dataset.em)return;e.dataset.em=1;e.innerHTML=e.textContent.replace(/(\p{Extended_Pictographic}\uFE0F?)/gu,'<span class="em">$1</span>')})}
function tagBn(r){(r||document).querySelectorAll('h1,h2,h3,p,small,div,span,button').forEach(e=>{if(!e.parentElement.closest('.bn')&&[...e.childNodes].some(n=>n.nodeType==3&&BN.test(n.textContent)))e.classList.add('bn')})}
$('#g7').onclick=()=>go(nextOf(7));$('#g14').onclick=()=>go(nextOf(14));
// ---------- 14: HEART WALL (Job 13, step 3) ----------
// 11 rounded photo tiles on a 7x6 pixel-heart grid (tiles A..K below). Pictures are matched to tile SHAPES by their real aspect: the narrowest ones go to the tall 1x2 tiles, the ones closest
// to square to the big 2x2 tiles, the rest to the small ones. Fewer pictures than tiles = the others become decorative glass tiles. The tiles fly in from seeded random spots and lock
// with a bounce (one-shot WAAPI, rising star notes), then the whole heart beats softly (ONE wrapper, scale only) over a pink glow; a light sweep crosses the tiles now and then (JS-timed one-shot
// WAAPI, never infinite). Tap a tile = the shared viewer (tap while it assembles = skip), loved pictures get a small heart badge + the counter chip. Timers go through wlater (cleared on skip / page change).
const WSL=[{k:'A',c:1,r:0,w:2,h:2},{k:'B',c:4,r:0,w:2,h:2},{k:'C',c:0,r:1,w:1,h:2},{k:'E',c:3,r:1,w:1,h:2},{k:'D',c:6,r:1,w:1,h:2},{k:'F',c:1,r:2,w:2,h:2},{k:'G',c:4,r:2,w:2,h:2},{k:'H',c:3,r:3,w:1,h:2},{k:'I',c:2,r:4,w:1,h:1},{k:'J',c:4,r:4,w:1,h:1},{k:'K',c:3,r:5,w:1,h:1}];
const WFILL='ABFGEHCDIJK'; // tiles that become photos first when there are fewer than 11 pictures (symmetric pairs, the tip last)
const WSTAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+SPK(12,12,11)+'"/></svg>';
let wlSync=null,wlRz=0,wlTok=0;addEventListener('albloved',()=>wlSync&&wlSync());
addEventListener('resize',()=>{if(cur!==14)return;clearTimeout(wlRz);wlRz=setTimeout(()=>{if(cur===14&&wlSync)wlSync(1)},160)});
init[14]=()=>{
 const pg=$('#p14'),wl=$('#wl'),wall=$('#wall'),chip=$('#wchip'),foot=$('#wfoot'),btn=$('#g14'),T=++wlTok,wt=[];
 const wlater=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);wt.push(t);return t};
 $('#t14').textContent=C.wallTitle||'';wrapEmoji(pg);$('#s14').textContent=C.wallSub||'';foot.textContent=C.wallFoot||'';
 wall.innerHTML='';wl.className='';chip.className='';chip.textContent='';foot.className='';btn.classList.remove('show');wlSync=null;
 wl.querySelectorAll('.wsp').forEach(e=>e.remove());
 [[-3,6,0],[103,12,.9],[-1,92,1.7],[101,88,.4]].forEach(([x,y,d],i)=>{const e=document.createElement('span');e.className='wsp';e.style.cssText=`left:${x}%;top:${y}%;--d:${d}s;--z:${i%2?1:.8}`;e.innerHTML=WSTAR;wl.append(e)});
 // the pictures: dimensions first (cached from the album, so this is instant), a failed file is skipped
 Promise.race([Promise.all(ALB.slice(0,14).map(picInfo)),new Promise(r=>setTimeout(r,1500))]).then(()=>{if(T===wlTok&&cur===14)build()});
 function build(){
  const photos=ALB.slice(0,14).filter(p=>!p.bad).slice(0,11),n=photos.length,chosen=WFILL.slice(0,n),asp=p=>p.w&&p.h?p.w/p.h:.75,byI=(a,b)=>a.i-b.i;
  // ---- match pictures to tile shapes ----
  const tallS=['C','E','H','D'].filter(k=>chosen.includes(k)),bigS=['A','B','F','G'].filter(k=>chosen.includes(k)),smS=['I','J','K'].filter(k=>chosen.includes(k));
  const byA=[...photos].sort((a,b)=>asp(a)-asp(b)||a.i-b.i),tg=byA.slice(0,tallS.length).sort(byI),rest=byA.slice(tallS.length).sort((a,b)=>Math.abs(Math.log(asp(a)))-Math.abs(Math.log(asp(b)))||a.i-b.i);
  const bg=rest.slice(0,bigS.length).sort(byI),sm=rest.slice(bigS.length).sort(byI),asg={};
  tallS.forEach((k,j)=>asg[k]=tg[j]);bigS.forEach((k,j)=>asg[k]=bg[j]);smS.forEach((k,j)=>asg[k]=sm[j]);
  const WP=[...photos].sort(byI),tiles=[];let dk=0;
  WSL.forEach(s=>{const el=document.createElement('div'),p=asg[s.k],t={s,p,el};el.className='wt'+(p?'':' wd');el.dataset.k=s.k;
   if(p){el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-label',`${p.cap||'Photo'} (${WP.indexOf(p)+1} / ${WP.length})`);el.append(t.im=picImg(p));
    el.insertAdjacentHTML('beforeend','<i class="wg"></i><b class="wlv">'+HB+'</b>');t.g=el.querySelector('.wg');
    el.onclick=()=>{if(!done){skip();return}LB.open(WP,WP.indexOf(p),el,j=>{const q=tiles.find(x=>x.p===WP[j]);return q&&q.el})};
    el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.onclick()}}}
   else{el.setAttribute('aria-hidden','true');el.insertAdjacentHTML('beforeend',(dk++%2?WSTAR:HB)+'<i class="wg"></i>');t.g=el.querySelector('.wg');
    el.onclick=()=>{if(!done){skip();return}const r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,9,true);SFX.star((dk+tiles.indexOf(t))%12)}}
   tiles.push(t);wall.append(el)});
  // ---- geometry: cell size from the free width / height, tiles placed in px ----
  const G=5;let cell=0;
  function geo(){const aw=Math.min(pg.clientWidth-28,470),ah=Math.max(220,pg.clientHeight-372);cell=Math.max(30,Math.floor(Math.min((aw-6*G)/7,(ah-5*G)/6)));
   wall.style.width=wl.style.width=7*cell+6*G+'px';wall.style.height=wl.style.height=6*cell+5*G+'px';wall.style.setProperty('--wr',Math.round(cell*.24)+'px');
   tiles.forEach(t=>{const S=t.el.style,s=t.s;S.left=s.c*(cell+G)+'px';S.top=s.r*(cell+G)+'px';S.width=s.w*cell+(s.w-1)*G+'px';S.height=s.h*cell+(s.h-1)*G+'px';
    if(t.im){const ta=(s.w*cell+(s.w-1)*G)/(s.h*cell+(s.h-1)*G),a=asp(t.p);t.im.style.objectPosition=t.p.pos0||(a<ta?'50% 30%':'50% 50%')}   // crop cuts the height = faces sit in the upper third; cuts the width = centred
    else t.el.style.setProperty('--ic',Math.round(Math.min(s.w*cell,s.h*cell)*.42)+'px')})}
  geo();
  // ---- loved hearts: badge on the tile + counter chip ----
  let lastN=-1;
  function loved(pop){const k=WP.filter(p=>LOVED.has(p.src)).length;tiles.forEach(t=>t.p&&t.el.classList.toggle('lv',LOVED.has(t.p.src)));
   if(!WP.length){chip.style.display='none';return}chip.textContent=(C.wallLoved||'♡ {n} / {m} loved').replace('{n}',k).replace('{m}',WP.length);
   if(pop&&k>lastN&&lastN>=0&&!RM)chip.animate([{transform:'scale(1)'},{transform:'scale(1.14)',offset:.4},{transform:'scale(1)'}],{duration:380,easing:'ease-out'});lastN=k}
  loved();wlSync=full=>{if(full){geo();return}loved(1)};
  // ---- the assembly: bottom -> top, rising star notes ----
  let done=0;const ord=[...tiles].sort((a,b)=>(b.s.r+b.s.h/2)-(a.s.r+a.s.h/2)||a.s.c-b.s.c);let sd=1408;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const STEP=RM?60:120,DUR=RM?320:820,T0=RM?100:420;
  wl.classList.add('on');
  ord.forEach((t,j)=>{const a=rnd()*6.283,d=150+rnd()*150,dx=Math.cos(a)*d,dy=Math.sin(a)*d*.8,rot=(rnd()<.5?-1:1)*(14+rnd()*20),dl=T0+j*STEP;
   t.an=t.el.animate(RM?[{opacity:0},{opacity:1}]:[{transform:`translate(${dx.toFixed(0)}px,${dy.toFixed(0)}px) rotate(${rot.toFixed(0)}deg) scale(.55)`,opacity:0},{opacity:1,offset:.22},{transform:'translate(0px,0px) rotate(0deg) scale(1)',opacity:1}],
    {duration:DUR,delay:dl,easing:RM?'ease-out':'cubic-bezier(.3,1.3,.5,1)',fill:'backwards'});
   wlater(()=>{if(done)return;SFX.star(j);const r=t.el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,6)},dl+DUR*.74)});
  const end=T0+(ord.length-1)*STEP+DUR;
  function finish(quiet){if(done)return;done=1;wl.classList.add('beat');chip.classList.add('in');foot.classList.add('in');
   const r=wall.getBoundingClientRect();if(!quiet){SFX.chime();burst(r.left+r.width/2,r.top+r.height*.42,34,true)}
   wlater(()=>btn.classList.add('show'),quiet?200:900);if(!RM)wlater(loop,quiet?900:1700)}
  function skip(){if(done)return;wt.forEach(clearTimeout);wt.length=0;tiles.forEach(t=>{if(t.an)try{t.an.finish()}catch(e){}});finish(1)}
  wlater(finish,end+80);
  // ---- light sweep across the tiles (one-shot WAAPI, diagonal order) ----
  function sweep(){if(RM||cur!==14||LB.isOn())return;tiles.forEach(t=>{const d=(t.s.c+t.s.w/2+t.s.r+t.s.h/2)*85;t.g.animate([{transform:'translateX(-125%)'},{transform:'translateX(125%)'}],{duration:760,delay:d,easing:'ease-in-out'})})}
  function loop(){if(cur!==14)return;sweep();wlater(loop,7000)}
 }};
// ---------- 8/9: envelope ----------
init[8]=()=>{$('#h8').textContent=`One last thing, ${C.name}...`;$('#s8').textContent=`${C.from} wrote you a letter.`;
 $$('#seal b').forEach(b=>b.textContent=C.name[0].toUpperCase());$('#mto').textContent=`For ${C.name} ♥`;
 const pg=$('#p8'),e=$('#env1');pg.classList.remove('opening');e.classList.remove('run');delete e.dataset.d;
 // measure where the real letter will be, so the paper lands exactly on it
 const geo=()=>{const L=$('#letter'),lr=L.getBoundingClientRect(),er=e.getBoundingClientRect(),ew=e.offsetWidth,eh=e.offsetHeight,lw=lr.width,lh=lr.height,s0=.9*ew/lw;
  const cx=er.left+ew/2,cy=er.top+eh*.55,S=e.style;
  S.setProperty('--s0',s0.toFixed(4));S.setProperty('--ty1',(-(eh*.55+lh*s0/6+8)).toFixed(1)+'px');
  S.setProperty('--tx2',(lr.left+lw/2-cx).toFixed(1)+'px');S.setProperty('--ty2',(lr.top+lh/2-cy).toFixed(1)+'px');
  S.setProperty('--drop',(eh*.55).toFixed(0)+'px');pg.style.setProperty('--lcx',(lr.left+lw/2)+'px');pg.style.setProperty('--lcy',(lr.top+lh/2)+'px')};
 geo();
 e.onclick=()=>{if(e.dataset.d)return;e.dataset.d=1;startMusic();
  if(RM){go(nextOf(8));return}
  geo();pg.classList.add('opening');void e.offsetWidth;e.classList.add('run');
  const sr=$('#seal').getBoundingClientRect();SFX.seal();burst(sr.left+sr.width/2,sr.top+sr.height/2,28);
  later(()=>SFX.flap(),380);later(()=>SFX.slide(),1450);
  later(()=>{const r=$('#sheet').getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,22,true)},2450);
  later(()=>SFX.whoosh(),2550);later(()=>SFX.unfold(),3500);later(()=>SFX.unfold(),4100);
  later(()=>{burst(W/2,H/2,46,true);SFX.chime()},4900);later(()=>go(nextOf(8),true),5500)}};
init[9]=()=>{const e=$('#env2');e.classList.remove('play');void e.offsetWidth;e.classList.add('play');later(()=>SFX.paper(),700);later(()=>burst(W/2,H*.4,60,true),1500);later(()=>SFX.whoosh(),2700);startRain(true,500);later(()=>go(10),4100)};
// ---------- 10: letter ----------
// neighbouring keys, so a typo looks like a real slip of the finger
const KN={q:'wa',w:'qes',e:'wrd',r:'etf',t:'ryg',y:'tuh',u:'yij',i:'uok',o:'ipl',p:'ol',a:'qsz',s:'awdx',d:'sefc',f:'drgv',g:'fthb',h:'gyjn',j:'hukm',k:'jil',l:'kop',z:'asx',x:'zsc',c:'xdv',v:'cfb',b:'vgn',n:'bhm',m:'nj'};
init[10]=()=>{const t=$('#ltxt'),s=$('#lsign'),g=$('#g10'),L=$('#letter'),dr=$('#ldear');
 dr.textContent=`Dear ${C.name},`;dr.classList.remove('show');s.textContent='';s.classList.remove('show');g.classList.remove('show');L.scrollTop=0;
 L.querySelectorAll('.dust').forEach(x=>x.remove());
 const bn=BN.test(C.letter),ink=!bn&&!RM;L.classList.toggle('bn',bn);
 const ch=Array.from(C.letter),cr=document.createElement('span');cr.className='cr';t.textContent='';t.append(cr);
 let i=0,w=null,tn=null,ly=-1,typos=0;
 // put one character on the paper
 const add=c=>{if(c==='\n'){t.insertBefore(document.createElement('br'),cr);w=null;return}
  if(!ink){if(!tn||tn.nextSibling!==cr){tn=document.createTextNode('');t.insertBefore(tn,cr)}tn.nodeValue+=c;return}
  if(/\s/.test(c)){t.insertBefore(document.createTextNode(c),cr);w=null;return}
  if(!w){w=document.createElement('span');w.className='w';t.insertBefore(w,cr)}
  const k=document.createElement('span');k.className='c';k.textContent=c;w.append(k)};
 const erase=()=>{if(w&&w.lastChild){w.lastChild.remove();if(!w.lastChild){w.remove();w=null}}};
 const fx=c=>{if(RM)return;c==='\n'?SFX.enter():/\s/.test(c)?SFX.keyS():SFX.key(c)};
 const dust=(x,y)=>{if(RM||Math.random()>.87)return;const d=document.createElement('i');d.className='dust';d.style.left=(x+1)+'px';d.style.top=(y+6)+'px';d.style.setProperty('--dx',(Math.random()*34-17)+'px');L.append(d);setTimeout(()=>d.remove(),950)};
 const follow=y=>{if(y!==ly){ly=y;L.scrollTo({top:Math.max(0,y-L.clientHeight*.55),behavior:'smooth'})}};
  // layout is read at most once per key and only for ~1 key in 3 (+ every space/punctuation): a forced layout per character was the main cost of the letter page
  const press=c=>{add(c);fx(c);if(!/[\s.,!?;:]/.test(c)&&Math.random()>.34)return;const x=cr.offsetLeft,y=cr.offsetTop;dust(x,y);follow(y)};
 const base=RM?2:Math.max(24,Math.min(46,8200/ch.length));
 // human rhythm: quick inside words, a beat after spaces, longer after commas / full stops, a rare thinking pause, sometimes a fast burst
 const delay=(c,prev)=>{if(RM)return 2;let d=base*(.6+Math.random()*.8);if(/\s/.test(prev||''))d+=16;if(Math.random()<.16)d*=.55;
  if(/[,;:]/.test(c))d+=130;else if(/[.!?]/.test(c))d+=300;else if(c==='\n')d+=420;else if(Math.random()<.02)d+=320+Math.random()*260;return d};
 const fin=()=>{cr.remove();SFX.sign();s.innerHTML=`${C.signoff}<br>— ${C.from}`;s.classList.add('show');L.scrollTo({top:L.scrollHeight,behavior:'smooth'});burst(W/2,H*.55,22,true);later(()=>g.classList.add('show'),1000)};
 const step=()=>{if(i>=ch.length)return fin();const c=ch[i],prev=ch[i-1];
  // the odd slip: wrong neighbouring key, a beat, backspace, then the right one
  if(ink&&typos<3&&i>14&&i<ch.length-30&&/[a-z]/i.test(c)&&Math.random()<.022){typos++;const ks=KN[c.toLowerCase()],wr=ks[Math.random()*ks.length|0];
   press(c===c.toLowerCase()?wr:wr.toUpperCase());cr.classList.add('idle');
   later(()=>{erase();SFX.back();cr.classList.remove('idle');later(()=>{i++;press(c);later(step,delay(c,prev))},150)},360);return}
  i++;press(c);const d=delay(c,prev);cr.classList.toggle('idle',d>230);later(step,d)};
 // "Dear ...," is written first with a pen, then the keys start
 later(()=>{dr.classList.add('show');if(!RM)SFX.scribble()},RM?0:500);
 later(step,RM?0:1900)};
// ---------- 11: video (autoplays; unlocked by the Continue tap on the letter page) ----------
let vprime=Promise.resolve();
function primeVideo(){const v=$('#vid');v.onplay=v.onpause=v.onended=null;if(v.dataset.s!==C.video){v.dataset.s=C.video;v.src=C.video;v.poster=C.videoPoster}
 v.muted=true;try{const p=v.play();vprime=p&&p.then?p.then(()=>{v.pause();try{v.currentTime=0}catch(e){}}).catch(()=>{}):Promise.resolve()}catch(e){vprime=Promise.resolve()}}
$('#g10').addEventListener('click',primeVideo);
init[11]=()=>{const v=$('#vid'),pl=$('#vplay'),g=$('#g11'),sk=$('#skip'),um=$('#unm');g.classList.remove('show');um.classList.remove('show');um.classList.add('hid');sk.style.display='';pl.style.display='none';
 if(v.dataset.s!==C.video){v.dataset.s=C.video;v.src=C.video;v.poster=C.videoPoster}v.controls=false;v.playsInline=true;
 const vf=$('#vf'),vpp=$('#vpp'),vpi=$('#vpr i'),vcs=$('#vcap span');
 vf.classList.remove('end');vpp.classList.remove('gone');vpp.textContent='\u275A\u275A';vpi.style.scale='0 1';$('#vend').textContent='Happy Birthday, '+(C.name||'')+' \u{1F496}';vcs.textContent=C.videoTitle||'a little wish for you \u{1F48C}';
 for(const e of [vf,vcs]){e.style.animation='none';void e.offsetWidth;e.style.animation=''}
 vf.onclick=null; // tapping the picture does nothing (a stray tap used to pause it, or replay it after the end)
 vpp.onclick=e=>{e.stopPropagation();if(v.ended||vf.classList.contains('end'))return;v.paused?v.play().catch(()=>{}):v.pause()};
 v.ontimeupdate=()=>{if(v.duration)vpi.style.scale=Math.min(1,v.currentTime/v.duration)+' 1'};
 const fin=()=>{vpp.classList.add('gone');vf.classList.add('end');vpi.style.scale='1 1';g.classList.add('show');sk.style.display='none';burst(W/2,H/3,80)};
 v.onerror=()=>{vpp.classList.add('gone');pl.style.display='';pl.textContent='Video not found — continue ›';pl.onclick=()=>go(nextOf(11))};
 v.onplay=()=>{MIXS.video=1;applyMix(.25);vpp.textContent='\u275A\u275A'};
 v.onpause=()=>{MIXS.video=0;applyMix(.7);if(!v.ended&&!vf.classList.contains('end'))vpp.textContent='\u25B6'};
 v.onended=()=>{MIXS.video=0;applyMix(.7);fin()};
 pl.onclick=()=>{pl.style.display='none';v.muted=false;v.volume=1;v.play().catch(()=>{})};
 sk.onclick=()=>{v.pause();go(nextOf(11))};
 const unmute=()=>{um.classList.remove('hid');um.classList.add('show');um.onclick=()=>{v.muted=false;v.volume=1;um.classList.remove('show');um.classList.add('hid')}};
 // 1) try with sound  2) browser said no -> autoplay muted + "tap for sound" chip  3) last resort -> big play button
 vprime.then(()=>{try{v.currentTime=0}catch(e){}v.muted=false;v.volume=1;return v.play()})
  .then(()=>{if(v.paused)throw 0})
  .catch(()=>{v.muted=true;return v.play().then(unmute)})
  .catch(()=>{v.muted=false;pl.style.display=''});
 startRain(false,600)};
// ---------- 12: final ----------
// ---------- p19: tiny music box (Happy Birthday, one note per tap or auto) ----------
init[19]=()=>{const p=$('#p19'),bx=$('#mbx'),ball=$('#mbb'),nt=$('#mbn'),lyr=$('#mbl'),bar=$('#mbf'),pl=$('#mbplay'),end=$('#mbend'),hint=$('#mbh'),g=$('#g19'),hand=$('#mbhand');
 const nm=(C.name||'').trim()||'you',cut=Math.ceil(nm.length/2),n1=nm.length>1?nm.slice(0,cut)+'-':nm+' ',n2=nm.length>1?nm.slice(cut):'♡';
 const syl=['Hap-','py ','birth-','day ','to ','you','Hap-','py ','birth-','day ','to ','you','Hap-','py ','birth-','day ','dear ',n1,n2,'Hap-','py ','birth-','day ','to ','you'],starts=[0,6,12,19],T=MEL.length;
 let i=0,auto=false,fin=false,sg=0;
 nt.innerHTML='';ball.classList.remove('spin');lyr.textContent='';end.textContent='Happy birthday, '+C.name+' ♡';end.classList.remove('in');bar.style.transform='scaleX(0)';
 pl.textContent='▶ play it for me';pl.classList.remove('hid');g.classList.remove('show');g.classList.add('hid');hand.style.display='block';hint.textContent='tap the music box, one note at a time ✦';
 const lineOf=k=>starts.filter(s=>s<=k).pop();
 const float=k=>{if(nt.children.length>=8)nt.firstChild.remove();const e=document.createElement('i');e.className='mbn';e.textContent='♪ '+syl[k].trim().replace(/-$/,'');
  e.style.cssText='left:'+(18+Math.random()*50)+'%;top:8%;color:'+['#d6428f','#8a4fd1','#e8821c','#2f9e8f'][k%4];nt.appendChild(e);
  const a=e.animate([{transform:'translate(0,0) scale(.7)',opacity:0},{transform:'translate(0,-26px) scale(1)',opacity:1,offset:.2},{transform:'translate('+((Math.random()-.5)*60)+'px,-90px) scale(1.05)',opacity:0}],{duration:1900,easing:'ease-out'});a.onfinish=()=>e.remove()};
 const finish=()=>{fin=true;auto=false;
  later(()=>{end.classList.add('in');burst(innerWidth/2,innerHeight*.4,90,true);SFX.chime()},800);
  later(()=>{pl.textContent='↺ play again';pl.classList.remove('hid');pl.classList.add('show');g.classList.remove('hid');g.classList.add('show')},1900)};
 const note=k=>{SFX.mb(MEL[k][0]);const r=bx.getBoundingClientRect();burst(r.left+r.width*(.35+Math.random()*.3),r.top+r.height*.28,6);float(k);
  ball.classList.add('spin');const my=++sg;later(()=>{if(my===sg)ball.classList.remove('spin')},1700);
  bx.animate([{transform:'scale(1)'},{transform:'scale(.975)'},{transform:'scale(1)'}],{duration:220,easing:'ease-out'});
  lyr.textContent=syl.slice(lineOf(k),k+1).join('');bar.style.transform='scaleX('+((k+1)/T)+')';if(k===T-1)finish()};
 bx.onpointerdown=e=>{if(auto||fin)return;hand.style.display='none';hint.textContent='';note(i++)};
 pl.onclick=()=>{if(auto)return;auto=true;fin=false;i=0;end.classList.remove('in');lyr.textContent='';bar.style.transform='scaleX(0)';hand.style.display='none';hint.textContent='';pl.classList.add('hid');pl.classList.remove('show');
  let t=350;MEL.forEach((n,k)=>{later(()=>{if(auto)note(k)},t);t+=n[1]*500})};
 later(()=>{g.classList.remove('hid');g.classList.add('show')},60000);
 g.onclick=()=>go(nextOf(19))};
// ---------- p16: a very serious question (love meter) ----------
init[16]=()=>{const w=$('#lmw'),t=$('#lmt'),f=$('#lmf'),th=$('#lmth'),hr=$('#lmh'),nv=$('#lmv'),q=$('#lmq'),hint=$('#lmh16'),b2=$('#lm2'),g=$('#g16');
 const Q1=C.loveQ1||'How much do you love me?',Q2=C.loveQ2||'How much do I love you?',QE=C.loveEnd||'Always one more ♡';
 let v=0,phase=0,down=false,gen=0,lastB=0;const W=t.clientWidth;
 const setNum=s=>{nv.textContent=s;nv.style.fontSize=Math.min(3.4,33/Math.max(5,s.length))+'rem'};
 const paint=()=>{f.style.transform='scaleX('+(v/100)+')';th.style.translate=(v/100*W-17)+'px 0';hr.style.scale=1+v/200};
 const say=s=>{q.textContent=s;q.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:450,easing:'ease-out'})};
 const show=b=>{b.classList.remove('hid');b.classList.add('show')},hide=b=>{b.classList.remove('show');b.classList.add('hid')};
 th.classList.remove('wig');t.classList.remove('shk');hr.classList.remove('shake');hide(b2);hide(g);
 q.textContent=Q1;setNum('0%');paint();hint.textContent='drag the heart to answer ✦';
 const heartBurst=n=>{const r=hr.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,n,true)};
 const overflow=()=>{if(phase)return;phase=1;down=false;v=100;paint();setNum('100%');hint.textContent='';
  th.classList.add('wig');t.classList.add('shk');hr.classList.add('shake');hr.style.scale=1.6;say("Wait, that doesn't fit on a scale 😅");SFX.meter();
  const my=++gen,t0=performance.now();
  const step=now=>{if(cur!==16||my!==gen)return;const u=Math.min(1,(now-t0)/2500);
   if(u>=1){setNum('∞');heartBurst(60);SFX.good();later(()=>show(b2),800);return}
   const lg=2+4.8*Math.pow(u,2.2);setNum((lg>=6?1000000:Math.round(Math.pow(10,lg))).toLocaleString('en-US')+'%');requestAnimationFrame(step)};
  requestAnimationFrame(step)};
 const move=e=>{const r=t.getBoundingClientRect();v=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100));setNum(Math.round(v)+'%');paint();hint.textContent='';
  const b=Math.min(13,Math.floor(v/7.2));if(b!==lastB){lastB=b;if(b>0)SFX.star(b)}if(v>=99.5)overflow()};
 w.onpointerdown=e=>{if(phase)return;e.preventDefault();down=true;try{w.setPointerCapture(e.pointerId)}catch(_){}move(e)};
 w.onpointermove=e=>{if(down&&!phase)move(e)};
 w.onpointerup=w.onpointercancel=()=>{down=false};
 // part 2: my turn
 b2.onclick=()=>{if(phase!==1)return;phase=2;gen++;hide(b2);th.classList.remove('wig');t.classList.remove('shk');hr.classList.remove('shake');
  v=0;paint();setNum('0%');say(Q2);const my=++gen;
  later(()=>{const t0=performance.now(),step=now=>{if(cur!==16||my!==gen)return;const u=Math.min(1,(now-t0)/900);v=100*(1-Math.pow(1-u,3));setNum(Math.round(v)+'%');paint();
    if(u<1){requestAnimationFrame(step);return}
    setNum('∞ + 1');hr.style.scale=1.7;hr.classList.add('shake');burst(innerWidth/2,innerHeight*.4,120,true);SFX.burst();say(QE);later(()=>show(g),1800)};
   requestAnimationFrame(step)},650)};
 g.onclick=()=>go(nextOf(16))};
// ---------- p17: garden (one flower for every year) ----------
const GB=[
 ()=>'<path d="M10 11C8 26 14 38 24 41C18 30 15 20 10 11Z" fill="#e8409a"/><path d="M38 11C40 26 34 38 24 41C30 30 33 20 38 11Z" fill="#cf2a86"/><path d="M24 5C13 12 12 29 24 41C36 29 35 12 24 5Z" fill="#ff7db8"/><path d="M24 10C20 17 20 26 24 33" fill="none" stroke="#ffd0e6" stroke-width="2" stroke-linecap="round" opacity=".85"/>',
 ()=>{let s='';for(let a=0;a<360;a+=30)s+=`<ellipse cx="24" cy="9.5" rx="3.7" ry="8" transform="rotate(${a} 24 24)" fill="#fff" stroke="#f3b6d8" stroke-width=".8"/>`;return s+'<circle cx="24" cy="24" r="6" fill="#ffc83d"/><circle cx="24" cy="24" r="3.2" fill="#ff9a1f"/>'},
 ()=>{let s='';for(let a=0;a<360;a+=45)s+=`<circle cx="24" cy="9.5" r="6.2" transform="rotate(${a} 24 24)" fill="#ff9cc4"/>`;return s+'<circle cx="24" cy="24" r="15" fill="#ff80b1" stroke="#f0589a" stroke-width="1"/><circle cx="24" cy="24" r="10.5" fill="#ff5f9f" stroke="#e03f89" stroke-width="1"/><path d="M24 15C31 16 33 23 28.5 27C24 30.5 18.5 27.5 19.5 23C20.5 19.5 25 19 26.5 21.5" fill="none" stroke="#c42a76" stroke-width="1.6" stroke-linecap="round"/><circle cx="24" cy="24" r="2.6" fill="#c42a76"/>'},
 ()=>{let s='';const c=['#a073e6','#8a58d4','#b693ee'];for(let i=0;i<10;i++){const y=42-i*4,r=4.4-i*.3;[-1,1].forEach((d,j)=>{s+=`<circle cx="${24+d*(3+(i%2)*1.2)}" cy="${(y+(j?1.8:0)).toFixed(1)}" r="${r.toFixed(2)}" fill="${c[(i+j)%3]}"/>`})}return s+'<circle cx="24" cy="4.5" r="2.4" fill="#b693ee"/>'},
 ()=>{let s='';for(let a=0;a<360;a+=45)s+=`<ellipse cx="24" cy="11" rx="6.4" ry="10.5" transform="rotate(${a} 24 24)" fill="#ff8f78"/>`;for(let a=22.5;a<360;a+=45)s+=`<ellipse cx="24" cy="13" rx="3.6" ry="7.5" transform="rotate(${a} 24 24)" fill="#ffb09b"/>`;return s+'<circle cx="24" cy="24" r="5" fill="#ffcf3f"/><circle cx="24" cy="24" r="2.4" fill="#f59a1b"/>'},
 ()=>{let s='';for(let a=0;a<360;a+=60)s+=`<g transform="translate(24 24) rotate(${a})"><path d="M0 0C-4-3-12-10-9-17C-6-23 0-19 0-15C0-19 6-23 9-17C12-10 4-3 0 0Z" fill="${a%120?'#ff8fbe':'#ff6fa8'}"/></g>`;return s+'<circle cx="24" cy="24" r="4.5" fill="#ffd45a"/><circle cx="24" cy="24" r="2" fill="#ff9a1f"/>'}];
const mkFlower=(t,s,x,y,z,sw)=>{const e=document.createElement('div'),a=(Math.random()<.5?-1:1)*(2+Math.random()*3);e.className='fl';
 e.style.cssText=`--s:${s.toFixed(3)};--sw:${sw.toFixed(1)}s;--sd:-${(Math.random()*4).toFixed(2)}s;translate:${(x-30*s).toFixed(1)}px ${(y-120*s).toFixed(1)}px;z-index:${z}`;
 e.innerHTML=`<svg class="sm" viewBox="0 0 60 120"><path d="M30 119C${(30+a).toFixed(1)} 102 ${(30-a).toFixed(1)} 84 30 50" fill="none" stroke="url(#gstm)" stroke-width="3.2" stroke-linecap="round"/><path d="M30 99C21 98 14 91 12 84C21 84 28 90 30 99Z" fill="#7acf9d"/><path d="M30 87C39 86 46 79 48 72C39 72 32 78 30 87Z" fill="#62bb8b"/></svg><svg class="bm" viewBox="0 0 48 48">${GB[t]()}</svg>`;return e};
init[17]=()=>{const st=$('#gst'),fl=$('#gfl'),big=$('#gbig'),chip=$('#fcn'),hint=$('#gh17'),g=$('#g17'),dn=$('#gdn'),hand=$('#ghand'),p=$('#p17'),gw=$('#gw'),ring=$('#gring'),gl=$('#gglow');
 const N=Math.max(1,Math.min(40,+C.age||19)),w=st.clientWidth,h=st.clientHeight,gy=Math.round(p.clientHeight*.66-st.offsetTop);
 fl.innerHTML='';big.innerHTML='';gw.classList.remove('br');dn.classList.remove('in');g.classList.remove('show');g.classList.add('hid');p.classList.remove('done');ring.classList.remove('on');
 gl.style.top=gy+'px';gw.style.transformOrigin='50% '+gy+'px';
 $('#gend').textContent=(C.gardenEnd||'{n} flowers for {n} years, and one more to grow with you ♡').replace(/\{n\}/g,N);
 chip.textContent='0 / '+N;hint.textContent='tap the garden to plant ✦';hand.style.display='block';
 const rows=[[-34,.7],[0,.85],[34,1]],BASE=1.45,xs=[[],[],[]],lim=x=>Math.max(.08*w,Math.min(.92*w,x));let k=0,done=false,down=false,fx=0,fy=0,gen=0;
 const showBtn=()=>{g.classList.remove('hid');g.classList.add('show')};
 const finish=()=>{done=true;down=false;hand.style.display='none';hint.textContent='';p.classList.add('done');
  const s=BASE*2.2,by=gy-6,cy=by-120*s+38*s,rc=()=>st.getBoundingClientRect();
  later(()=>{gw.classList.add('br');const e=mkFlower(5,s,w/2,by,0,6);e.classList.add('big');big.appendChild(e);ring.style.translate=(w/2)+'px '+cy+'px';SFX.chime()},700);
  later(()=>{ring.classList.add('on');SFX.burst();const r=rc();burst(r.left+w/2,r.top+cy,90,true);rain(40,true)},2000);
  later(()=>rain(30,true),3400);later(()=>dn.classList.add('in'),2900);later(showBtn,5200)};
 const plant=(px,py)=>{if(done||k>=N)return;
  const r=py<h*.42?0:py<h*.72?1:2;let x=lim(px);
  for(let t=0;t<6&&xs[r].some(q=>Math.abs(q-x)<36);t++)x=lim(x+(t%2?-1:1)*(22+t*16));
  xs[r].push(x);
  const s=rows[r][1]*BASE,y=gy+rows[r][0]+(Math.random()*10-5);
  fl.appendChild(mkFlower(k%5,s,x,y,r+1,3+Math.random()*2));
  const rc=st.getBoundingClientRect();burst(rc.left+x,rc.top+y-95*s,8);
  SFX.plant(Math.round(k*13/Math.max(1,N-1)));
  k++;chip.textContent=k+' / '+N;chip.animate([{transform:'scale(1.22)'},{transform:'scale(1)'}],{duration:300,easing:'ease-out'});
  if(k===1){hand.style.display='none';hint.textContent='hold your finger down to plant faster ✿'}
  if(k>=N)finish()};
 const pos=e=>{const r=st.getBoundingClientRect();return[(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]};
 const hold=()=>later(()=>{if(down&&!done){plant(fx,fy);hold()}},260);
 // nobody gets stuck: after 8s without a touch the garden plants itself, one flower per 0.9s
 const arm=()=>{const my=++gen;later(()=>{const step=()=>{if(my!==gen||done)return;plant(w*(.12+Math.random()*.76),h*Math.random());later(step,900)};if(my===gen&&!done)step()},8000)};
 st.onpointerdown=e=>{if(done)return;e.preventDefault();down=true;try{st.setPointerCapture(e.pointerId)}catch(_){}[fx,fy]=pos(e);plant(fx,fy);hold();arm()};
 st.onpointermove=e=>{if(down)[fx,fy]=pos(e)};
 st.onpointerup=st.onpointercancel=()=>{down=false;if(!done)arm()};
 arm();later(showBtn,70000);
 g.onclick=()=>go(nextOf(17))};
// ---------- p20: reasons jar ----------
init[20]=()=>{const st=$('#rjs'),wr=$('#rjw'),box=$('#rjh'),chip=$('#rjn'),hint=$('#rjhint'),g=$('#g20'),dn=$('#rjdn'),hand=$('#rjhand'),p=$('#p20'),ov=$('#rjo'),card=$('#rjc'),lid=$('#rjlid'),tx=$('#rjt');
 let R=(Array.isArray(C.reasons)?C.reasons.filter(Boolean):[]).slice(0,16);if(R.length<2)R=['your smile','your kindness','you'];
 const N=R.length;$('#t20').textContent=C.reasonsTitle||'A jar full of reasons 💌';$('#rjend').textContent=C.reasonsEnd||"…and a thousand more I haven't said yet ♡";
 box.innerHTML='';p.querySelectorAll('.rfly').forEach(e=>e.remove());ov.classList.remove('on');card.getAnimations().forEach(a=>a.cancel());lid.getAnimations().forEach(a=>a.cancel());
 dn.classList.remove('in');g.classList.remove('show');g.classList.add('hid');p.classList.remove('done');
 chip.textContent='0 / '+N;hint.textContent='tap a little heart to read it ✦';
 const jw=wr.clientWidth,k=jw/300,cols=N>12?4:3,sz=Math.round(60*k*(N>12?.88:1)),rows=Math.ceil(N/cols);
 let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 const CL=['#ff8fb8','#f7a6d3','#c4a2f2','#ffa9a0','#ffc68a','#e58ae0','#ff7fa8','#b9b3f7'];
 const HS=c=>`<svg viewBox="0 0 64 60"><path d="M32 57C10 40 3 28 3 18 3 9 10 3 18 3c6 0 11 3 14 8 3-5 8-8 14-8 8 0 15 6 15 15 0 10-7 22-29 39z" fill="${c}"/><path d="M32 11C29 6 24 3 18 3 10 3 3 9 3 18c0 10 7 22 29 39z" fill="#fff" opacity=".26"/><path d="M8 14L32 38L56 14" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linejoin="round"/><path d="M32 11V57" stroke="#000" stroke-opacity=".07" stroke-width="1.2"/></svg>`;
 // shuffle which reason sits in which heart (seeded), so the order is a surprise
 const ord=R.map((_,i)=>i);for(let i=N-1;i>0;i--){const j=Math.floor(rn()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}
 let top=null,k0=0,busy=false,done=false,canClose=false,gen=0;const hs=[];
 for(let i=0;i<N;i++){const r=Math.floor(i/cols),c=i%cols,inRow=Math.min(cols,N-r*cols),step=sz*.92,x0=(jw-inRow*step)/2+(r%2?sz*.16:-sz*.16);
  let x=x0+c*step+step/2+(rn()-.5)*8*k;x=Math.max(40*k+sz/2,Math.min(260*k-sz/2,x));
  const y=316*k-sz*.5-r*sz*.7+(rn()-.5)*6*k,col=CL[(i*3+r)%CL.length],rot=Math.round((rn()-.5)*50);
  const e=document.createElement('div');e.className='rh';e.style.cssText=`left:${(x-sz/2).toFixed(1)}px;top:${(y-sz*.47).toFixed(1)}px;width:${sz}px;height:${(sz*.94).toFixed(1)}px;rotate:${rot}deg;z-index:${r+1}`;
  e.style.setProperty('--bd',(2.6+rn()*1.6).toFixed(2)+'s');e.style.setProperty('--dl',(-rn()*3).toFixed(2)+'s');e.innerHTML=HS(col);e.dataset.i=ord[i];e.dataset.rot=rot;
  e.onclick=()=>open(e);box.appendChild(e);hs.push(e);if(!top||y<top.y)top={e,y,x}}
 hand.style.display='block';hand.style.left=(top.x-14)+'px';hand.style.top=(top.y-6)+'px';
 const showBtn=()=>{g.classList.remove('hid');g.classList.add('show')};
 const finish=()=>{done=true;hint.textContent='';p.classList.add('done');
  later(()=>{SFX.chime();lid.animate([{transform:'translateY(0) rotate(0deg)'},{transform:'translateY(-30px) rotate(-9deg)',offset:.4},{transform:'translateY(0) rotate(0deg)'}],{duration:900,easing:'cubic-bezier(.3,1.4,.5,1)'})},300);
  later(()=>{SFX.burst();const r=wr.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.2,90,true);rain(36,true);dn.classList.add('in')},1100);
  later(()=>rain(26,true),3000);later(showBtn,3400)};
 const close=()=>{if(!canClose)return;canClose=false;
  card.animate([{transform:'translateY(0) scale(1)',opacity:1},{transform:'translateY(-46px) scale(.72)',opacity:0}],{duration:330,easing:'ease-in',fill:'forwards'});
  later(()=>{ov.classList.remove('on');card.getAnimations().forEach(a=>a.cancel());busy=false;if(k0>=N)finish();else arm()},340)};
 ov.onclick=close;
 const showCard=i=>{k0++;chip.textContent=k0+' / '+N;chip.animate([{transform:'scale(1.22)'},{transform:'scale(1)'}],{duration:300,easing:'ease-out'});
  $('#rjk').textContent='reason no. '+k0;const t=R[i];tx.textContent=t;tx.style.fontSize=t.length>34?'1.65rem':t.length>18?'1.9rem':'2.3rem';
  hint.textContent='';
  card.getAnimations().forEach(a=>a.cancel());ov.classList.add('on');
  card.animate([{transform:'scale(.16,.08) rotate(-14deg)',opacity:0},{transform:'scale(1,.1) rotate(-3deg)',opacity:1,offset:.34},{transform:'scale(1,1) rotate(0deg)',opacity:1}],{duration:780,easing:'cubic-bezier(.25,.9,.3,1.05)'});
  tx.animate([{opacity:0},{opacity:1}],{duration:520,delay:420,fill:'backwards'});
  SFX.unfold();later(()=>SFX.star(Math.round((k0-1)*13/Math.max(1,N-1))),420);
  later(()=>{const r=card.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,12,true)},700);
  canClose=false;later(()=>{canClose=true},900)};
 const open=e=>{if(busy||done||e.classList.contains('gone'))return;busy=true;gen++;hand.style.display='none';
  e.classList.add('gone');const pr=p.getBoundingClientRect(),er=e.getBoundingClientRect(),sr=st.getBoundingClientRect();
  const ex=er.left+er.width/2-pr.left,ey=er.top+er.height/2-pr.top,tX=sr.left+sr.width/2-pr.left,tY=sr.top+sr.height/2-pr.top-H*.04;
  const f=document.createElement('div');f.className='rfly';f.style.cssText=`left:${ex-er.width/2}px;top:${ey-er.height/2}px;width:${er.width}px;height:${er.height}px`;f.innerHTML=e.innerHTML;p.appendChild(f);
  const rot=+e.dataset.rot||0,dx=tX-ex,dy=tY-ey;SFX.pop();
  f.animate([{transform:`translate(0,0) rotate(${rot}deg) scale(1)`},{transform:`translate(${dx*.45}px,${dy*.5-80}px) rotate(${rot*.3}deg) scale(1.9)`,offset:.5},{transform:`translate(${dx}px,${dy}px) rotate(0deg) scale(2.7)`}],{duration:620,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'});
  later(()=>{f.remove();showCard(+e.dataset.i)},620)};
 // nobody gets stuck: show the hand again after 10s idle, and the button after 90s whatever happens
 const arm=()=>{const my=++gen;later(()=>{if(my===gen&&!busy&&!done){const rem=hs.filter(e=>!e.classList.contains('gone'));if(rem.length){const e=rem[rem.length-1],r=e.getBoundingClientRect(),s=wr.getBoundingClientRect();hand.style.left=(r.left-s.left+r.width/2-14)+'px';hand.style.top=(r.top-s.top+r.height*.3)+'px';hand.style.display='block'}}},10000)};
 arm();later(showBtn,90000);
 g.onclick=()=>go(nextOf(20))};
// ---------- p18: connect our stars (constellation heart) ----------
init[18]=()=>{const st=$('#cst'),cv=$('#cvc'),cf=$('#cvf'),ring=$('#cring'),hand=$('#chand'),hint=$('#ch18'),g=$('#g18'),dn=$('#cdn'),p=$('#p18'),met=$('#met');
 const nm=$('#cnm');nm.textContent=C.name;nm.style.fontSize=Math.min(3.2,20/Math.max(C.name.length,4))+'rem';$('#cln').textContent=C.starLine||'my favourite constellation';
 const w=st.clientWidth,h=st.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
 [cv,cf].forEach(c=>{c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);c.getContext('2d').setTransform(dpr,0,0,dpr,0,0)});
 const g2=cv.getContext('2d'),gf=cf.getContext('2d');g2.clearRect(0,0,w,h);gf.clearRect(0,0,w,h);
 st.querySelectorAll('.cstar').forEach(e=>e.remove());cf.classList.remove('on');dn.classList.remove('in');g.classList.remove('show');g.classList.add('hid');p.classList.remove('done');ring.classList.remove('on');hand.style.display='none';
 // 14 stars on a heart curve, equally spaced along its length, starting at the bottom tip
 const hp=t=>[16*Math.sin(t)**3,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))],M=1400,N=14,cum=[0],raw=[];let pv=hp(Math.PI);raw.push(pv);
 for(let i=1;i<=M;i++){const q=hp(Math.PI+i/M*2*Math.PI);cum.push(cum[i-1]+Math.hypot(q[0]-pv[0],q[1]-pv[1]));raw.push(q);pv=q}
 const L=cum[M],S=.78*w/32,ox=w/2,oy=h*.4-2.55*S;let sd=11;const rn=()=>(sd=sd*16807%2147483647)/2147483647,Pt=[];
 for(let k=0;k<N;k++){const tg=k/N*L;let i=1;while(i<M&&cum[i]<tg)i++;const f=(tg-cum[i-1])/((cum[i]-cum[i-1])||1),a=raw[i-1],b=raw[i];Pt.push({x:ox+(a[0]+(b[0]-a[0])*f)*S+(rn()-.5)*12,y:oy+(a[1]+(b[1]-a[1])*f)*S+(rn()-.5)*12})}
 const dots=Pt.map((q,i)=>{const e=document.createElement('div');e.className='cstar'+([1,3,5,8,10,12].includes(i)?' tw':'');e.style.left=q.x+'px';e.style.top=q.y+'px';e.style.setProperty('--d',(i*.37%2.4).toFixed(2)+'s');e.innerHTML='<b></b>';st.insertBefore(e,ring);return e});
 let n=0,done=false,down=false,lx=0,ly=0,fx=0,fy=0,gen=0,hAn=null;const nxt=()=>n<N?n:0,R=34;
 const draw=()=>{g2.clearRect(0,0,w,h);g2.lineCap=g2.lineJoin='round';
  if(n>1){g2.beginPath();g2.moveTo(Pt[0].x,Pt[0].y);for(let i=1;i<Math.min(n,N);i++)g2.lineTo(Pt[i].x,Pt[i].y);if(n>N)g2.lineTo(Pt[0].x,Pt[0].y);g2.lineWidth=10;g2.strokeStyle='rgba(255,140,200,.26)';g2.stroke();g2.lineWidth=3;g2.strokeStyle='rgba(192,40,110,.85)';g2.stroke()}
  if(down&&!done&&n>0){const a=Pt[(n-1)%N];g2.beginPath();g2.moveTo(a.x,a.y);g2.lineTo(fx,fy);g2.lineWidth=3;g2.strokeStyle='rgba(192,40,110,.4)';g2.stroke()}};
 const placeRing=()=>{const q=Pt[nxt()];ring.style.translate=q.x+'px '+q.y+'px';ring.classList.add('on')};
 const hideHand=()=>{if(hAn){hAn.cancel();hAn=null}hand.style.display='none'};
 const showHand=()=>{if(done||down)return;const a=n?Pt[(n-1)%N]:Pt[0],b=n?Pt[nxt()]:Pt[1];hand.style.display='block';hAn=hand.animate([{transform:`translate(${a.x}px,${a.y}px)`,opacity:0},{transform:`translate(${a.x}px,${a.y}px)`,opacity:1,offset:.18},{transform:`translate(${b.x}px,${b.y}px)`,opacity:1,offset:.8},{transform:`translate(${b.x}px,${b.y}px)`,opacity:0}],{duration:2200,iterations:Infinity,easing:'ease-in-out'})};
 const arm=()=>{const my=++gen;later(()=>{if(my===gen)showHand()},10000)};
 const showBtn=()=>{g.classList.remove('hid');g.classList.add('show')};
 const finish=()=>{done=true;down=false;ring.classList.remove('on');hideHand();hint.textContent='';p.classList.add('done');
  const mid=(a,b)=>[(a.x+b.x)/2,(a.y+b.y)/2],m0=mid(Pt[N-1],Pt[0]);gf.beginPath();gf.moveTo(m0[0],m0[1]);Pt.forEach((q,i)=>{const m1=mid(q,Pt[(i+1)%N]);gf.quadraticCurveTo(q.x,q.y,m1[0],m1[1])});gf.closePath();gf.fillStyle='rgba(255,170,210,.32)';gf.fill();cf.classList.add('on');
  SFX.chime();later(()=>{SFX.meteor();const W=p.clientWidth,H=p.clientHeight,y0=H*.1;met.animate([{transform:`translate(${W}px,${y0}px) rotate(133deg)`,opacity:0},{opacity:1,offset:.12},{transform:`translate(${-W*.2}px,${y0+H*.6}px) rotate(133deg)`,opacity:0}],{duration:1100,easing:'cubic-bezier(.5,0,.9,.6)'})},500);
  later(()=>burst(innerWidth/2,innerHeight*.36,80,true),900);later(()=>dn.classList.add('in'),1300);later(showBtn,2600)};
 const link=()=>{const i=nxt();n++;if(n<=N){dots[i].classList.add('on');SFX.star(i)}
  hint.textContent=n>=N?'now back to the first star ♡':n>0?'follow the glow ✨':'';
  draw();if(n>N){finish();return}placeRing();arm()};
 const near=(ax,ay,bx,by,px,py)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(ax+dx*t-px,ay+dy*t-py)};
 const test=(ax,ay,bx,by)=>{let c=0;while(!done&&c++<4){const q=Pt[nxt()];if(near(ax,ay,bx,by,q.x,q.y)<R)link();else break}};
 const pos=e=>{const r=st.getBoundingClientRect();return[(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]};
 st.onpointerdown=e=>{if(done)return;e.preventDefault();down=true;try{st.setPointerCapture(e.pointerId)}catch(_){}[lx,ly]=pos(e);fx=lx;fy=ly;hideHand();test(lx,ly,lx,ly);draw();arm()};
 st.onpointermove=e=>{if(!down||done)return;const[x,y]=pos(e);test(lx,ly,x,y);lx=fx=x;ly=fy=y;draw()};
 st.onpointerup=st.onpointercancel=()=>{down=false;if(!done){draw();arm()}};
 hint.textContent='touch the glowing star, then drag to the next ✦';placeRing();arm();later(showBtn,45000);
 g.onclick=()=>{if(!pinkFlow())go(nextOf(18))}};
// ---------- keepsake wallpaper (p12): draws a 1179x2556 lock-screen picture ----------
let wallF=null,wallP=null;
async function makeWall(){
 const W=1179,H=2556,cx=W/2,cy=1380,R=340,RR=R+64,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const SER='"Cormorant Garamond",Georgia,"Times New Roman",serif',SAN='Fredoka,system-ui,-apple-system,sans-serif';
 try{await Promise.all([document.fonts.load('italic 600 170px "Cormorant Garamond"'),document.fonts.load('italic 500 54px "Cormorant Garamond"'),document.fonts.load('600 40px Fredoka'),document.fonts.load('400 26px Fredoka')]);await document.fonts.ready}catch(e){}
 const nm=(C.name||'').trim()||'You',fr=(C.from||'').trim(),line=C.finalLine||'Another year of you, my favourite part of every single day.';
 const stops=(q,a)=>{a.forEach(([o,c])=>q.addColorStop(o,c));return q};
 g.fillStyle=stops(g.createLinearGradient(0,0,0,H),[[0,'#fbe0f1'],[.3,'#f9cfe8'],[.68,'#ecd0f4'],[1,'#f2dff3']]);g.fillRect(0,0,W,H);
 const glow=(x,y,r,a)=>{g.fillStyle=stops(g.createRadialGradient(x,y,0,x,y,r),a);g.fillRect(x-r,y-r,r*2,r*2)};
 glow(cx,H*.3,1000,[[0,'rgba(255,255,255,.72)'],[1,'rgba(255,255,255,0)']]);
 glow(W*.1,H*.62,640,[[0,'rgba(255,170,215,.24)'],[1,'rgba(255,170,215,0)']]);glow(W*.94,H*.8,640,[[0,'rgba(190,160,255,.24)'],[1,'rgba(190,160,255,0)']]);
 // seeded stars + dust
 let sd=20261110;const rnd=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const spark=(x,y,r,col,a)=>{g.globalAlpha=a;g.fillStyle=col;g.beginPath();for(let k=0;k<8;k++){const rr=k%2?r*.24:r,an=k*Math.PI/4-Math.PI/2;g.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr)}g.closePath();g.fill();g.globalAlpha=1};
 const bad=(x,y)=>Math.hypot(x-cx,y-cy)<RR+130||(y>cy-RR-180&&y<cy-RR-60&&Math.abs(x-cx)<430)||(y>cy+RR+30&&y<2240&&Math.abs(x-cx)<500);
 for(let i=0,n=0;n<40&&i<900;i++){const x=40+rnd()*(W-80),y=40+rnd()*(H-80);if(bad(x,y))continue;
  const calm=y<H*.3||y>H*.88,r=(calm?7:9)+rnd()*(calm?9:17),gold=n%3!==1;if(r>15)glow(x,y,r*3,gold?[[0,'rgba(255,214,130,.5)'],[1,'rgba(255,214,130,0)']]:[[0,'rgba(255,150,205,.45)'],[1,'rgba(255,150,205,0)']]);
  spark(x,y,r,gold?'#f5b83d':'#ff8fc7',calm?.6:.95);n++}
 for(let i=0;i<70;i++){const x=rnd()*W,y=rnd()*H;if(Math.hypot(x-cx,y-cy)<RR+30)continue;g.fillStyle=`rgba(255,255,255,${.35+rnd()*.5})`;g.beginPath();g.arc(x,y,1.5+rnd()*3,0,6.2832);g.fill()}
 // glass orb
 glow(cx,cy,R*1.95,[[0,'rgba(255,150,205,0)'],[.5,'rgba(255,150,205,.42)'],[1,'rgba(255,150,205,0)']]);
 g.beginPath();g.arc(cx,cy,R,0,6.2832);g.fillStyle=stops(g.createRadialGradient(cx-R*.28,cy-R*.4,0,cx-R*.28,cy-R*.4,R*1.5),[[0,'rgba(255,255,255,.88)'],[.4,'rgba(255,255,255,.4)'],[.8,'rgba(255,196,230,.42)'],[1,'rgba(255,255,255,.12)']]);g.fill();
 g.lineWidth=4;g.strokeStyle='rgba(255,255,255,.92)';g.stroke();g.beginPath();g.arc(cx,cy,R-16,0,6.2832);g.lineWidth=1.5;g.strokeStyle='rgba(255,255,255,.55)';g.stroke();
 // ring of text
 let fz=26;g.font=`400 ${fz}px ${SAN}`;const cw=c=>g.measureText(c).width,ph=`made with love ✦ for ${nm} ✦ ${fr?'by '+fr+' ✦ ':''}`,circ=2*Math.PI*RR;
 const w1=[...ph].reduce((a,c)=>a+cw(c),0);if(w1+ph.length*5>circ){fz=Math.max(12,Math.floor(fz*circ/(w1+ph.length*5)));g.font=`400 ${fz}px ${SAN}`}
 const one=[...ph].reduce((a,c)=>a+cw(c),0),k=Math.max(1,Math.floor(circ/(one+ph.length*10))),all=[...ph.repeat(k)],tot=all.reduce((a,c)=>a+cw(c),0),gap=Math.max(1,(circ-tot)/all.length);
 g.fillStyle='#9b2f78';g.globalAlpha=.78;g.textAlign='left';g.textBaseline='alphabetic';let an=-Math.PI/2;
 all.forEach(c=>{const w=cw(c),th=an+(w/2)/RR;g.save();g.translate(cx+Math.cos(th)*RR,cy+Math.sin(th)*RR);g.rotate(th+Math.PI/2);g.fillText(c,-w/2,0);g.restore();an+=(w+gap)/RR});g.globalAlpha=1;
 // HAPPY BIRTHDAY (spaced)
 g.font=`600 40px ${SAN}`;g.fillStyle='#9b2f78';g.globalAlpha=.9;{const cs=[...'HAPPY BIRTHDAY'],ws=cs.map(cw),gp=26,tw=ws.reduce((a,b)=>a+b,0)+gp*(cs.length-1);let px=cx-tw/2;cs.forEach((c,i)=>{g.fillText(c,px,cy-RR-112);px+=ws[i]+gp})}g.globalAlpha=1;
 // name
 let fs=170;g.font=`italic 600 ${fs}px ${SER}`;const w0=g.measureText(nm).width,mw=R*1.62;if(w0>mw){fs=Math.floor(fs*mw/w0);g.font=`italic 600 ${fs}px ${SER}`}
 const tw=g.measureText(nm).width;g.fillStyle=stops(g.createLinearGradient(cx-tw/2,0,cx+tw/2,0),[[0,'#b0286e'],[.5,'#cf4496'],[1,'#8a4fd1']]);g.textAlign='center';g.fillText(nm,cx,cy+fs*.18);
 {const x=cx,y=cy+118,s=22;g.beginPath();g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.7,y-s,x,y-s*.35);g.bezierCurveTo(x+s*.7,y-s,x+s*1.5,y-s*.1,x,y+s*.9);g.closePath();g.fillStyle=stops(g.createLinearGradient(x,y-s,x,y+s),[[0,'#f06aa8'],[1,'#c0286e']]);g.fill()}
 // ornament + final line + signature
 const oy=cy+RR+84;g.strokeStyle='rgba(155,47,120,.35)';g.lineWidth=2;g.beginPath();g.moveTo(cx-200,oy);g.lineTo(cx-44,oy);g.moveTo(cx+44,oy);g.lineTo(cx+200,oy);g.stroke();spark(cx,oy,15,'#f5b83d',1);
 const wrap=(t,m)=>{const out=[];let c='';t.split(/\s+/).forEach(w=>{const tt=c?c+' '+w:w;if(g.measureText(tt).width>m&&c){out.push(c);c=w}else c=tt});if(c)out.push(c);return out};
 let ls=[],lf=54;for(const f of [54,50,46,42,38,34]){lf=f;g.font=`italic 500 ${f}px ${SER}`;ls=wrap(line,860);if(ls.length<=2||(ls.length<=3&&f<=46))break}
 g.fillStyle='#8a2a78';g.globalAlpha=.92;g.textAlign='center';const lh=lf*1.4;ls.forEach((t,i)=>g.fillText(t,cx,oy+96+i*lh));g.globalAlpha=1;
 const sy=Math.min(2150,oy+96+(ls.length-1)*lh+100);
 if(fr){g.font=`italic 500 50px ${SER}`;g.fillStyle='#9b2f78';g.globalAlpha=.88;g.fillText('— '+fr,cx,sy);g.globalAlpha=1}
 {g.font=`400 28px ${SAN}`;g.fillStyle='#9b2f78';g.globalAlpha=.6;const cs=[...String(new Date().getFullYear())],ws=cs.map(cw),gp=16,tw2=ws.reduce((a,b)=>a+b,0)+gp*(cs.length-1);let px=cx-tw2/2;g.textAlign='left';cs.forEach((c,i)=>{g.fillText(c,px,sy+(fr?58:0));px+=ws[i]+gp});g.globalAlpha=1}
 return new Promise((res,rej)=>cv.toBlob(b=>{cv.width=cv.height=0;b?res(b):rej(new Error('blob'))},'image/png'))}
function wallShow(f){let o=$('#wp');if(!o){o=document.createElement('div');o.id='wp';o.innerHTML='<button id="wpx" type="button" aria-label="close">✕</button><div class="wpc"><img id="wpi" alt="wallpaper"><p>press &amp; hold the picture, then <b>Save to Photos</b></p><a id="wpd">⬇ download</a></div>';document.body.appendChild(o);$('#wpx').onclick=()=>o.classList.remove('on')}
 const u=URL.createObjectURL(f);$('#wpi').src=u;const a=$('#wpd');a.href=u;a.download=f.name;o.classList.add('on')}
function pinkInit(){const a=$('#pinkgo');if(!a)return;const P=C.pink||{};if(P.enabled===false){a.hidden=true;return}a.hidden=false;if(P.linkText)a.textContent=P.linkText}
function wallInit(){const keep=$('#keep'),T0='✦ keep this as a wallpaper';keep.textContent=T0;keep.classList.remove('busy');
 if(C.wallpaper===false){keep.style.display='none';return}keep.style.display='';
 const prep=()=>wallP||(wallP=makeWall().then(b=>{wallF=new File([b],`happy-birthday-${(C.name||'').replace(/[^\w-]+/g,'')||'you'}.png`,{type:'image/png'});return wallF}).catch(e=>{wallP=null;throw e}));
 if(!wallF)later(()=>{prep().catch(()=>{})},4800);
 const reset=()=>{keep.textContent=T0;keep.classList.remove('busy')},done=()=>{keep.textContent='saved ✓';keep.classList.remove('busy');SFX.chime()};
 const send=f=>{let can=false;try{can=!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){}
  if(!can){wallShow(f);reset();return}
  navigator.share({files:[f]}).then(done,e=>{if(e&&e.name==='AbortError')reset();else{wallShow(f);reset()}})};
 keep.onclick=()=>{if(keep.classList.contains('busy'))return;keep.classList.add('busy');if(wallF)return send(wallF);keep.textContent='✦ making it…';prep().then(send,()=>{keep.textContent='couldn’t make it, tap to retry';keep.classList.remove('busy')})}}
// ---------- p12 extras: secret note (N8b) + live counters (N8c) ----------
function p12Extras(){
 const sec=$('#sec12'),orb=$('#p12 .f-head'),cn=$('#cnt12');sec.textContent=C.secret||'P.S. You are my favourite thing, always. ♡';sec.classList.remove('show');
 let taps=[];const toggle=()=>{if(sec.classList.contains('show')){sec.classList.remove('show');return}sec.classList.add('show');burst(innerWidth/2,innerHeight*.48,60,true);SFX.chime()};
 orb.onpointerdown=()=>{const n=performance.now();taps=taps.filter(t=>n-t<1200);taps.push(n);if(taps.length>=3){taps=[];toggle()}};sec.onclick=()=>sec.classList.remove('show');
 const pd=s=>{const q=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||'').trim());if(!q)return null;const d=new Date(+q[1],+q[2]-1,+q[3]);return isNaN(d)?null:d},since=pd(C.since),dob=pd(C.dob);
 cn.textContent='';cn.style.display=since||dob?'':'none';if(!(since||dob))return;
 const ymd=(a,b)=>{let y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();if(d<0){m--;d+=new Date(b.getFullYear(),b.getMonth(),0).getDate()}if(m<0){y--;m+=12}return[y,m,d]};
 const un=(n,w)=>n+' '+w+(n===1?'':'s'),z=n=>String(n).padStart(2,'0');
 const render=()=>{const now=new Date(),clock=z(now.getHours())+':'+z(now.getMinutes())+':'+z(now.getSeconds()),L=[];
  if(since&&since<=now){const[y,m,d]=ymd(since,now),P=[];if(y)P.push(un(y,'year'));if(m)P.push(un(m,'month'));if(d||!P.length)P.push(un(d,'day'));L.push('together for '+P.join(' ')+' · '+clock)}
  if(dob&&dob<=now){const[y]=ymd(dob,now),days=Math.floor((now-dob)/864e5);L.push(un(y,'year')+' = '+days.toLocaleString('en-US')+' days')}
  cn.textContent=L.join('\n')};
 cn.style.whiteSpace='pre-line';const tick=()=>{if(cur!==12)return;render();later(tick,1000)};tick()}
init[12]=()=>{const p=$('#p12'),head=$('#p12 .f-head');p.classList.remove('run');void p.offsetWidth;p.classList.add('run');$('#sky').innerHTML='';
 const W=p.clientWidth,H=p.clientHeight;let sd=29;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 // ---- big name, letter by letter (colour glides pink -> violet) ----
 const nm=$('#n12'),name=Array.from(String(C.name||'')),ST=[[150,28,96],[184,34,116],[108,58,180]];nm.innerHTML='';nm.setAttribute('aria-label',name.join(''));
 nm.style.fontSize=Math.min(5.2,30/Math.max(name.length,4))+'rem';
 name.forEach((ch,i)=>{const s=document.createElement('span'),t=name.length>1?i/(name.length-1):0,k=t*2,j=Math.min(1,Math.floor(k)),f=k-j,a=ST[j],b=ST[j+1];
  s.textContent=ch===' '?' ':ch;s.style.color=`rgb(${a.map((v,m)=>Math.round(v+(b[m]-v)*f)).join(',')})`;s.style.setProperty('--ld',(1.15+i*.12).toFixed(2)+'s');nm.appendChild(s)});
 $('#fl').textContent=C.finalLine||'Another year of you, my favourite part of every single day.';
 $('#sig12').textContent=(C.signoff||'With all my love,')+' '+(C.from||'')+'\u00a0♡';
 SFX.chime();
 // ---- bunting: string + 9-10 swaying flags that follow the curve ----
 const bu=$('#bunt12'),n=Math.max(8,Math.round(W/42)),sag=46,y0=8,FC=['#ff8fbe','#c4a2f2','#ffd27a','#ffa89a','#9fd8ff','#f78fd0'];
 let fg='';for(let i=0;i<n;i++){const t=(i+.5)/n,x=(1-t)*(1-t)*-10+2*(1-t)*t*(W/2)+t*t*(W+10),y=(1-t)*(1-t)*y0+2*(1-t)*t*(y0+sag)+t*t*y0,dx=2*(1-t)*(W/2+10)+2*t*(W/2+10),dy=2*(1-t)*sag-2*t*sag,ang=Math.atan2(dy,dx)*180/Math.PI;
  fg+=`<i class="fg" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--r:${ang.toFixed(1)}deg;--c:${FC[i%FC.length]};--sd:${(2.3+rn()*1.2).toFixed(2)}s;--dl:${(-rn()*3).toFixed(2)}s"></i>`}
 bu.innerHTML=`<svg viewBox="0 0 ${W} 116" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 ${y0}Q${W/2} ${y0+2*sag} ${W+10} ${y0}" fill="none" stroke="#c98fb6" stroke-width="1.6"/><circle cx="-2" cy="${y0}" r="3.2" fill="#f5b83d"/><circle cx="${W+2}" cy="${y0}" r="3.2" fill="#f5b83d"/></svg>`+fg;
 // ---- balloon bouquets (tap one to pop it, a new one floats up) + gift boxes ----
 const bl=$('#bal12');bl.innerHTML='';
 const BC=[['#ffd0e4','#ff8fbe','#ec5a98'],['#e9dcff','#c4a2f2','#9a72e0'],['#fff0b8','#ffd27a','#ffb13d'],['#ffd9d0','#ffa89a','#ff7a66'],['#ffffff','#fbe4f1','#f0bfd9'],['#d8f0ff','#9fd8ff','#6bb8f0'],['#ffc6ea','#f78fd0','#e063b4']];
 let uid=0;const bal=c=>{const k=++uid,[hi,c1,c2]=c;return `<svg viewBox="0 0 60 172"><defs><radialGradient id="bg${k}" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="${hi}"/><stop offset=".5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs><path d="M30 86C24 100 36 114 29 128C24 140 33 152 30 172" fill="none" stroke="#c58ab5" stroke-width="1.3" stroke-linecap="round"/><path class="bd" d="M30 2C13 2 2 15 2 33C2 55 19 72 30 77C41 72 58 55 58 33C58 15 47 2 30 2Z" fill="url(#bg${k})"/><path d="M30 77L24.5 86H35.5Z" fill="${c2}"/><ellipse cx="19" cy="22" rx="5.5" ry="10.5" transform="rotate(24 19 22)" fill="#fff" opacity=".55" pointer-events="none"/></svg>`};
 const gift=(a,b,c,d)=>`<svg viewBox="0 0 100 84"><rect x="3" y="38" width="56" height="44" rx="5" fill="${a}"/><rect x="0" y="28" width="62" height="14" rx="4" fill="${b}"/><rect x="26" y="28" width="10" height="54" fill="${c}"/><path d="M31 27C20 10 6 14 12 24C16 29 27 28 31 27ZM31 27C42 10 56 14 50 24C46 29 35 28 31 27Z" fill="${c}"/><circle cx="31" cy="27" r="4.5" fill="${d}"/><rect x="52" y="56" width="44" height="26" rx="4" fill="${c}"/><rect x="49" y="49" width="50" height="10" rx="3" fill="${d}"/><rect x="69" y="49" width="10" height="33" fill="${a}"/></svg>`;
 const sets=[{ax:.2,rots:[-11,3,17,30],sc:[1.02,1.16,.98,.84],cols:[0,1,2,3],g:gift('#ffb6d6','#ff8fbe','#c4a2f2','#f5b83d')},{ax:.8,rots:[11,-3,-17,-30],sc:[1.06,.92,1.14,.84],cols:[5,4,6,2],g:gift('#d9c8ff','#c4a2f2','#ffd27a','#ff8fbe')}];
 sets.forEach((s,si)=>{const gw=88,gl=document.createElement('div');gl.className='gift';gl.style.left=(W*s.ax-gw/2-(si?14:-14)*0).toFixed(1)+'px';gl.innerHTML=s.g;bl.appendChild(gl);
  s.rots.forEach((r,j)=>{const w=60*s.sc[j]*1.02,h=w*172/60,e=document.createElement('div');e.className='bl';
   e.style.cssText=`left:${(W*s.ax-w/2+(si?-6:6)).toFixed(1)}px;bottom:calc(var(--sab) + 96px);width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;--r:${r}deg;--dl:${(.5+si*.18+j*.3).toFixed(2)}s;--sd:${(3.4+rn()*2).toFixed(2)}s`;
   e.innerHTML=bal(BC[s.cols[j]]);bl.appendChild(e)})});
 bl.onpointerdown=e=>{const b=e.target.closest('.bl');if(!b||b.classList.contains('pop'))return;const r=b.querySelector('.bd').getBoundingClientRect();
  b.classList.add('pop');burst(r.left+r.width/2,r.top+r.height/2,26,true);SFX.pop();
  later(()=>{b.classList.remove('pop');b.style.setProperty('--dl','0s');b.style.animation='none';void b.offsetWidth;b.style.animation=''},2600)};
 // ---- confetti, petals and little hearts drifting down ----
 const pet=$('#pet');pet.innerHTML='';
 if(!RM){const cols=['#ffb3d4','#ff8fbe','#ffffff','#d9c2ff','#ffd27a','#9fd8ff','#ffa89a'];
  for(let i=0;i<16;i++){const e=document.createElement('i');if(i%4===3){e.className='h';e.textContent='♥'}else if(i%4===1)e.className='c';
   e.style.cssText=`--x:${(3+i*6+rn()*4).toFixed(1)}%;--s:${(9+rn()*8).toFixed(1)}px;--c:${cols[i%cols.length]};--d:${(10+rn()*8).toFixed(1)}s;--dl:${(2.5+rn()*9).toFixed(1)}s;--sw:${((rn()-.5)*90).toFixed(0)}px`;pet.appendChild(e)}
  later(()=>{if(cur!==12)return;const r=nm.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,46,true)},2200)}
 $('#replay').onclick=()=>{bgm.currentTime=0;go(1)};wallInit();pinkInit();p12Extras();p12Para()};
// ---------- p12: gentle parallax (iPhone: motion sensor after the first tap; elsewhere: finger / mouse move) ----------
const PARA={tx:0,ty:0,x:0,y:0,raf:0,gyro:0,asked:0,l:0,bx:null,by:null};
function p12Para(){
 const p=$('#p12'),orb=$('#p12 .f-head'),ring=$('#bal12'),sky=$('#sky');
 PARA.tx=PARA.ty=PARA.x=PARA.y=0;PARA.bx=PARA.by=null;PARA.gyro=0;[orb,ring,sky].forEach(e=>{e.style.translate=''});
 if(RM||C.gyro===false)return;
 const tr=(e,x,y)=>{e.style.translate=x.toFixed(2)+'px '+y.toFixed(2)+'px'};
 const step=()=>{PARA.raf=0;if(cur!==12)return;
  PARA.x+=(PARA.tx-PARA.x)*.09;PARA.y+=(PARA.ty-PARA.y)*.09;
  tr(orb,PARA.x*4,PARA.y*4);tr(ring,PARA.x*4,PARA.y*4);tr(sky,-PARA.x*8,-PARA.y*8); // orb 4px + ring 4px more = 8px; sky moves the other way
  if(Math.abs(PARA.tx-PARA.x)>.002||Math.abs(PARA.ty-PARA.y)>.002)PARA.raf=requestAnimationFrame(step)};
 const set=(x,y)=>{PARA.tx=Math.max(-1,Math.min(1,x));PARA.ty=Math.max(-1,Math.min(1,y));if(!PARA.raf&&cur===12)PARA.raf=requestAnimationFrame(step)};
 p.onpointermove=e=>{if(PARA.gyro)return;const r=p.getBoundingClientRect();set((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1)};
 p.onpointerup=p.onpointercancel=e=>{if(!PARA.gyro&&e.pointerType==='touch')set(0,0)};
 p.onpointerleave=()=>{if(!PARA.gyro)set(0,0)};
 const onO=e=>{if(cur!==12||e.gamma==null||e.beta==null)return;
  if(PARA.bx==null){PARA.bx=e.gamma;PARA.by=e.beta}PARA.gyro=1;
  PARA.bx+=(e.gamma-PARA.bx)*.004;PARA.by+=(e.beta-PARA.by)*.004; // slowly re-centre, so however she holds the phone becomes the middle
  set((e.gamma-PARA.bx)/18,(e.beta-PARA.by)/18)};
 const listen=()=>{if(PARA.l)return;PARA.l=1;window.addEventListener('deviceorientation',onO)};
 if(PARA.asked===2)listen(); // already allowed earlier this visit
 // iOS only allows the motion-sensor prompt inside a real tap (click), so ask on the first tap of this page (not on buttons)
 p.onclick=e=>{if(PARA.asked||e.target.closest('button'))return;PARA.asked=1;
  try{const D=window.DeviceOrientationEvent;
   if(D&&typeof D.requestPermission==='function')D.requestPermission().then(r=>{if(r==='granted'){PARA.asked=2;listen()}else PARA.asked=3}).catch(()=>{PARA.asked=3});
   else if(D){PARA.asked=2;listen()}else PARA.asked=3}catch(_){PARA.asked=3}}}
// ---------- scratch cards ----------
const REC=/[?&]record/.test(location.search),hnd=$('#hnd');
function scratchInit(cv,type,onDone,hint){
 const r=cv.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
 cv.style.transition='none';cv.style.opacity=1;cv.style.pointerEvents='auto';if(hint)hint.style.display='';
 const g=cv.getContext('2d',{willReadFrequently:true});g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);
 if(type==='foil'){const gr=g.createLinearGradient(0,0,w,h);[[0,'#a78bfa'],[.3,'#f5d0fe'],[.5,'#fed7aa'],[.7,'#d8b4fe'],[1,'#7c6cf0']].forEach(([o,c])=>gr.addColorStop(o,c));g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=6;for(let x=-h;x<w;x+=26){g.beginPath();g.moveTo(x,h);g.lineTo(x+h,0);g.stroke()}
  for(let i=0;i<w*h/70;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.8})`;g.fillRect(Math.random()*w,Math.random()*h,1.6,1.6)}
  g.font='600 15px Fredoka,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(70,35,130,.6)';g.fillText('✦  scratch here  ✦',w/2,h/2)}
 else{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(228,238,255,.98)');gr.addColorStop(1,'rgba(196,212,250,.98)');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=0;i<w*h/35;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.6})`;g.beginPath();g.arc(Math.random()*w,Math.random()*h,Math.random()*1.8,0,6.3);g.fill()}
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1;for(let i=0;i<34;i++){const x=Math.random()*w,y=Math.random()*h,s=6+Math.random()*12;for(let k=0;k<3;k++){const a=k*Math.PI/3;g.beginPath();g.moveTo(x-Math.cos(a)*s,y-Math.sin(a)*s);g.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s);g.stroke()}}
  g.font='600 22px Fredoka,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(80,100,170,.65)';g.fillText('wipe the mist ❄',w/2,h/2)}
 let down=false,lx,ly,fin=false,tick=0,sfx=0,prog=0;const th=type==='foil'?.5:.55,BR=type==='foil'?20:34;
 const P=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
 const dot=(x,y)=>{g.globalCompositeOperation='destination-out';if(type==='foil'){g.beginPath();g.arc(x,y,BR,0,6.3);g.fill()}else{const q=g.createRadialGradient(x,y,0,x,y,BR);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(.6,'rgba(0,0,0,.8)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,BR,0,6.3);g.fill()}};
 const stroke=(x,y)=>{const d=Math.hypot(x-lx,y-ly),n=Math.max(1,Math.ceil(d/6));for(let i=1;i<=n;i++)dot(lx+(x-lx)*i/n,ly+(y-ly)*i/n);lx=x;ly=y};
 const check=()=>{const d=g.getImageData(0,0,cv.width,cv.height).data;let c=0,t=0;const st=Math.max(1,Math.round(8*dpr));for(let y=0;y<cv.height;y+=st)for(let x=0;x<cv.width;x+=st){t++;if(d[(y*cv.width+x)*4+3]<40)c++}return c/t};
 const done=()=>{if(fin)return;fin=true;down=false;hnd.style.display='none';cv.style.transition='opacity .7s';cv.style.opacity=0;cv.style.pointerEvents='none';type==='foil'?SFX.foilDone():SFX.frostDone();onDone&&onDone()};
 const mv=e=>{hnd.style.left=e.clientX-16+'px';hnd.style.top=e.clientY-8+'px'};
 cv.onpointerdown=e=>{if(fin)return;e.preventDefault();startMusic();down=true;cv.setPointerCapture(e.pointerId);[lx,ly]=P(e);dot(lx,ly);type==='foil'?SFX.scrF(.6,prog):SFX.scrM(.6);if(hint)hint.style.display='none';hnd.style.display='block';mv(e)};
 cv.onpointermove=e=>{if(!down||fin)return;const[x,y]=P(e),dd=Math.hypot(x-lx,y-ly);stroke(x,y);mv(e);const now=performance.now();if(now-sfx>(type==='foil'?55:75)&&dd>2){sfx=now;const sp=Math.min(1,dd/30);type==='foil'?SFX.scrF(sp,prog):SFX.scrM(sp)}if(now-tick>180){tick=now;prog=Math.min(1,check()/th);if(prog>=1)done()}};
 cv.onpointerup=cv.onpointercancel=()=>{down=false;hnd.style.display='none';if(!fin&&check()>th)done()}}
// ---------- 0 override: foil scratch on "Unwrap it" ----------
// ---------- 0: 3D gift hero (gift3d.js) ----------
let G3=null;const g3kill=()=>{if(G3){try{G3.destroy()}catch(e){}G3=null}};
function g3init(){const w=$('#p0 .gift'),cv=$('#g3d');if(!w||!cv)return;g3kill();w.classList.remove('nog3d');
 const fail=()=>{g3kill();w.classList.add('nog3d')},low=(navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2)||(navigator.connection&&navigator.connection.saveData);
 if(C.gift3d===false||low||!window.Gift3D){fail();return}
 try{G3=window.Gift3D(cv,{alive:()=>cur===0,reduce:RM,dpr:1.5,onFail:fail,onTap:(x,y)=>{const r=cv.getBoundingClientRect();if(!RM)burst(r.left+x,r.top+y,14,true)}});}catch(e){G3=null}
 if(!G3){fail();return}G3.start()}
init[0]=()=>{g3init();$('#n0').textContent=C.name;$('#f0').textContent=`${C.from} made this — just for you.`;const b=$('#unwrap');b.style.pointerEvents='none';
 b.onclick=()=>{b.onclick=null;startMusic();SFX.chime();const r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top,70);go(1)};
 (window.__fonts||Promise.resolve()).then(()=>{if(cur===0)later(()=>scratchInit($('#sc1'),'foil',()=>{b.style.pointerEvents='auto';const r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,50);if(G3)G3.poke(2)},$('#hand1')),50)})};  // wait for the real fonts: the foil text is painted once on a canvas
// ---------- 13: voice message (frost-wipe scratch) ----------
init[13]=()=>{document.body.classList.toggle('rec',REC);const vo=$('#vo'),g=$('#g13'),wave=$('#wave'),msg=$('#vmsg');g.classList.remove('show');g.onclick=()=>go(4);$('#vtxt').textContent=`${C.from} recorded this for you`;msg.textContent='';vo.textContent='▶ Tap to listen';wave.classList.remove('on');
 if(REC){recorderInit();g.classList.add('show');return}
 vo.onclick=()=>{msg.textContent='';if(!voice.paused){voice.pause();return}if(voice.ended)voice.currentTime=0;const p=voice.play();if(p&&p.catch)p.catch(()=>{msg.textContent=voice.error?'Voice message is not added yet':'Tap once more to play'})};
 voice.onplay=()=>{MIXS.voice=1;applyMix(.18);wave.classList.add('on');vo.textContent='❚❚ Pause'};
 voice.onpause=voice.onended=()=>{MIXS.voice=0;applyMix(.6);wave.classList.remove('on');vo.textContent=voice.ended?'↺ Listen again':'▶ Tap to listen'};
 later(()=>scratchInit($('#sc2'),'frost',()=>g.classList.add('show'),$('#hand2')),50)};
function recorderInit(){const b=$('#recbtn'),pl=$('#recplay'),dl=$('#recdl'),note=$('#recnote');let mr,ch=[],st;
 b.onclick=async()=>{if(mr&&mr.state==='recording'){mr.stop();return}
  try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){note.textContent='Mic permission dao (https ba localhost-e kaj kore).';return}
  bgm.pause();hold=1;ch=[];const mt=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))||'';mr=new MediaRecorder(st,mt?{mimeType:mt}:{});
  mr.ondataavailable=e=>e.data.size&&ch.push(e.data);
  mr.onstop=()=>{st.getTracks().forEach(t=>t.stop());hold=0;const type=mr.mimeType||'audio/webm',ext=/mp4/.test(type)?'m4a':/ogg/.test(type)?'ogg':'webm',url=URL.createObjectURL(new Blob(ch,{type}));pl.src=url;pl.classList.remove('hid');dl.href=url;dl.download='voice.'+ext;dl.classList.remove('hid');dl.textContent='⬇ Save voice.'+ext;note.textContent=`Save kore "voice.${ext}" file ta assets folder-e rakho. Tarpor birthday site normal link-e kholo.`;b.textContent='● Record again'};
  mr.start();b.textContent='■ Stop recording'}}
function welcomeBack(first){const T=first?2:12,rg=$('#rg');if(!rg){go(T);return}$('#rgt').textContent=first?(PK.gameText||'one more thing, just for you ♡'):(PK.backText||'welcome back ♡');const b=$('#rgb');b.textContent=first?(PK.gameBtn||'Continue the surprise ✨'):(PK.backBtn||'Open your birthday card ✨');rg.hidden=false;
 b.onclick=()=>{b.onclick=null;startMusic();try{SFX.chime()}catch(e){}const r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,60);tapPt=[r.left+r.width/2,r.top+r.height/2,performance.now()];rg.classList.add('bye');setTimeout(()=>{rg.hidden=true},520);go(T)}}
if(/[?&]back=12/.test(location.search)&&!REC)welcomeBack();else if(/[?&]game\b/.test(location.search)&&!REC)welcomeBack(1);else if(/[?&]noflow\b/.test(location.search)&&/[?&]p=(\d+)/.test(location.search))go(+RegExp.$1);else go(REC?13:2);


// ---------- one continuous scroll page: wish -> tree -> voice ----------
let chIO=null;
function chapter(){const root=document.documentElement,dots=[...$('#chd').children],mk=$('#mark'),S=[$('#s2'),$('#s13')],seen={};root.classList.add('ds');scrollTo(0,0);if(chIO)chIO.disconnect();
 $('#chd').classList.add('show');mk.classList.remove('on');later(()=>{if(cur===2&&scrollY<=60)mk.classList.add('on')},3400); // same glass chevron mark as every other page (no text)
 const fire=i=>{if(seen[i])return;seen[i]=1;if(i===1)init[13]()};
 chIO=new IntersectionObserver(es=>es.forEach(e=>{const i=S.indexOf(e.target);if(e.isIntersecting&&e.intersectionRatio>=.4){fire(i);S[i].classList.add('in')}}),{threshold:[.4,.7]});S.slice(1).forEach(s=>chIO.observe(s));
 const upd=()=>{if(cur!==2)return;const H=innerHeight,k=Math.round(scrollY/H);dots.forEach((d,j)=>d.classList.toggle('on',j===Math.min(k,1)));if(scrollY>60)mk.classList.remove('on')};
 onscroll=upd;upd();
}

// ---------- 21-24: the artist's gift (Job 18) ----------
// p21 "Wait..." -> p22 3D treasure box (tap = it opens) -> p23 painting reveal (her real gift photos) -> p24 final message + signature.
// All words + pictures come from config.js `treasure` and assets/treasure/ (see HOW-TO.txt there). Static art (paint dabs, ribbon, frames) = index.html + style.css.
const TR=()=>C.treasure||{},PAL=['#e8588d','#ff8a6b','#f5b83d','#a98be0','#79cdbd','#c0286e'];
const rest=(el,d)=>el.style.setProperty('--d',d.toFixed(2)+'s');
// a few acrylic-paint dots fly out of a point (DOM + WAAPI, removed when done); positions are relative to the page so it works in document-scroll mode too
function paintDots(pg,cx,cy,n){const pr=pg.getBoundingClientRect();for(let i=0;i<n;i++){const e=document.createElement('i'),d=8+Math.random()*10,a=Math.random()*6.283,r=60+Math.random()*130,dx=Math.cos(a)*r,dy=Math.sin(a)*r-40;
 e.className='pdt';e.style.cssText=`width:${d}px;height:${d}px;margin:${-d/2}px 0 0 ${-d/2}px;background:${PAL[i%6]};left:${cx-pr.left}px;top:${cy-pr.top}px`;pg.appendChild(e);
 e.animate([{transform:'translate(0,0) scale(.2)',opacity:1},{transform:`translate(${dx*.7}px,${dy*.7}px) scale(1)`,opacity:1,offset:.55},{transform:`translate(${dx}px,${dy+30}px) scale(.6)`,opacity:0}],{duration:1000+Math.random()*500,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>e.remove()}}

// ---- p21: "Wait..." ----
init[21]=()=>{const t=TR(),h=$('#t21h'),x=$('#t21t'),g=$('#g21');
 h.textContent=t.introHead||'Wait…';
 x.textContent='';(t.introText||'I have one more special surprise for you!').split(' ').forEach((w,i,a)=>{const s=document.createElement('span');s.className='w';s.style.setProperty('--k',i);s.textContent=w;x.appendChild(s);if(i<a.length-1)x.appendChild(document.createTextNode(' '))});
 g.textContent=t.introBtn||'Show me ✨';g.classList.remove('on');
 g.onclick=()=>{if(cur!==21)return;g.onclick=null;SFX.chime();const r=g.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,36,true);go(22)};
 later(()=>{if(cur===21)g.classList.add('on')},RM?500:3400)};

// ---- p22: the treasure box. 3D canvas (gift3d.js, theme 'art') or the 2D svg box when WebGL / a strong phone is missing. Tap = it opens, then the painting reveal follows by itself ----
let tbDone=0;
function openBox(){if(tbDone||cur!==22)return;tbDone=1;const pg=$('#p22'),r=$('#tbx').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*.42;
 const sup=pg.querySelector('.sup');if(G3&&G3.rim){const [l,f,rt]=G3.rim(),pc=p=>(p[0]*100).toFixed(1)+'% '+(p[1]*100).toFixed(1)+'%';
  sup.style.setProperty('--rim',f[1].toFixed(3));sup.style.clipPath=`polygon(-10% -20%,110% -20%,110% ${(rt[1]*100).toFixed(1)}%,${pc(rt)},${pc(f)},${pc(l)},-10% ${(l[1]*100).toFixed(1)}%)`} // supplies stand INSIDE the box: clipped along its front rim
 pg.classList.add('open');if(G3)G3.open();SFX.pop();later(()=>SFX.perfect(),170);
 burst(cx,cy,48,true);later(()=>{if(cur===22)burst(cx,cy-r.height*.14,32)},430);if(!RM)paintDots(pg,cx,cy,14);
 later(()=>{tapPt=[cx,cy,performance.now()];go(23)},RM?1300:2600)}
init[22]=()=>{const t=TR(),pg=$('#p22'),w=$('#tbx'),cv=$('#g3t'),hint=t.boxHint||'tap the box to open it';tbDone=0;pg.classList.remove('open');{const sup=pg.querySelector('.sup');sup.style.clipPath='';sup.style.removeProperty('--rim')}
 $('#t22').textContent=t.boxTitle||'Your treasure box';$('#tbh').textContent=hint;w.setAttribute('aria-label',hint+'. Drag to turn it.');w.classList.remove('nog3d');g3kill();
 const fail=()=>{g3kill();w.classList.add('nog3d')},low=(navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2)||(navigator.connection&&navigator.connection.saveData);
 if(C.gift3d===false||low||!window.Gift3D)fail();
 else{try{G3=window.Gift3D(cv,{theme:'art',dist:8.2,ty:-.04,alive:()=>cur===22,reduce:RM,dpr:1.5,onFail:fail,onTap:()=>openBox()})}catch(e){G3=null}if(!G3)fail();else G3.start()}
 w.onclick=()=>{if(w.classList.contains('nog3d'))openBox()}; // in 3D mode the canvas reports real taps itself (a drag to turn the box must not open it)
 w.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openBox()}}};

// ---- p23: the painting reveal. One gilded frame at a time (size follows the photo's real shape), paint-wipe between photos, auto-advance, tap / swipe / dots ----
let tvTok=0;
init[23]=()=>{const t=TR(),tok=++tvTok,st=$('#tfr'),cp=$('#tcp'),dots=$('#tdots'),nx=$('#g23');
 $('#t23').textContent=t.revealTitle||'Your little art studio';nx.textContent=t.revealNext||'One last thing ›';nx.classList.remove('on');
 nx.onclick=()=>{if(cur!==23)return;nx.onclick=null;SFX.chime();const r=nx.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,30,true);go(24)};
 st.innerHTML='';dots.innerHTML='';cp.textContent='';
 const src=(Array.isArray(t.photos)?t.photos:[]).map(p=>typeof p==='string'?{src:p,cap:''}:Object.assign({},p)).filter(p=>p&&p.src).slice(0,8);
 let L=[],idx=-1,cur0=null,gen=0,lockT=0,dn=null;const ok=()=>tok===tvTok&&cur===23;
 // the PICTURE area takes the photo's own shape (nothing gets cut); 36 = gilded frame + mat around it
 const box=a=>{a=Math.max(.5,Math.min(2,a||.75));const w=Math.min(Math.min(innerWidth*.84,358)-36,(Math.min(innerHeight*.5,460)-36)*a);return [Math.round(w)+36,Math.round(w/a)+36]};
 const slide=p=>{const [w,h]=box(p.w/p.h),s=document.createElement('article');s.className='tsl';s.style.width=w+'px';s.style.height=h+'px';
  s.innerHTML='<div class="tmat"><div class="tpic"></div></div><i class="tcn c1"></i><i class="tcn c2"></i><i class="tcn c3"></i><i class="tcn c4"></i>';s.querySelector('.tpic').appendChild(picImg(p,'tim'));return s};
 const setCap=(p,first)=>{const txt=p.cap||'';if(first||RM){cp.textContent=txt;return}
  const a=cp.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'});a.onfinish=()=>{a.cancel();cp.textContent=txt;cp.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:620,easing:'cubic-bezier(.16,1,.3,1)'})}};
 function show(i){if(!ok()||i<0||i>=L.length||i===idx)return;const now=performance.now();if(now<lockT)return;lockT=now+(RM?200:520);
  const p=L[i],dir=i>idx?1:-1,first=idx<0,old=cur0;idx=i;const g=++gen;[...dots.children].forEach((d,k)=>d.classList.toggle('on',k===i));
  const s=slide(p);st.appendChild(s);cur0=s;setCap(p,first);
  if(first||RM){s.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:RM?250:800,easing:'cubic-bezier(.16,1,.3,1)'});if(old)old.remove()}
  else{const ox=20+Math.random()*60,oy=dir>0?78:30;
   const a=s.animate([{clipPath:`circle(0% at ${ox}% ${oy}%)`},{clipPath:`circle(150% at ${ox}% ${oy}%)`}],{duration:950,easing:'cubic-bezier(.5,0,.2,1)'});a.onfinish=()=>a.cancel(); // paint-wipe: the new frame is painted in from a point
   old.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.95)'}],{duration:900,delay:200,easing:'ease-in',fill:'forwards'}).onfinish=()=>old.remove();
   const r=st.getBoundingClientRect();paintDots($('#p23'),r.left+r.width*ox/100,r.top+r.height*oy/100,7)}
  if(!RM)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(g===gen)s.classList.add('kb')})); // slow push-in on the photo
  if(started){if(first)SFX.glint(0);else{SFX.page();later(()=>SFX.glint(i),120)}}
  if(i<L.length-1)later(()=>{if(ok()&&g===gen)show(i+1)},4600);else later(()=>{if(ok()&&g===gen)nx.classList.add('on')},1000)} // last photo unlocks the button
 st.onpointerdown=e=>{dn={x:e.clientX,y:e.clientY,t:performance.now()}};
 st.onpointerup=e=>{if(!dn)return;const dx=e.clientX-dn.x,dy=e.clientY-dn.y,dt=performance.now()-dn.t;dn=null;
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.3)show(idx+(dx<0?1:-1));else if(Math.abs(dx)<12&&Math.abs(dy)<12&&dt<600)show(idx+1)};
 st.onpointercancel=()=>{dn=null};
 Promise.race([Promise.all(src.map(p=>picInfo(p))),new Promise(r=>setTimeout(r,2600))]).then(()=>{if(!ok())return;L=src.filter(p=>!p.bad);
  if(!L.length){cp.textContent=t.emptyNote||'Add your pictures to assets/treasure/';nx.classList.add('on');return}
  L.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.className='tdot';b.style.setProperty('--c',PAL[i%6]);b.setAttribute('aria-label','Photo '+(i+1));b.onclick=e=>{e.stopPropagation();show(i)};dots.appendChild(b)});
  show(0)})};

// ---- p24: the final message (script greeting, name, the owner's words, signature written in; then the end card offers Start again) ----
init[24]=()=>{const t=TR(),nm=$('#fn24'),msg=$('#fm24'),fa=$('#fa24');
 $('#fh24').textContent=t.finalHead||'Happy Birthday';
 nm.textContent='';let k=0;(C.name||'').split(' ').forEach((w,wi,a)=>{const nw=document.createElement('span');nw.className='nw';[...w].forEach(ch=>{const c=document.createElement('span');c.className='ch';c.style.setProperty('--k',k++);c.textContent=ch;nw.appendChild(c)});nm.appendChild(nw);if(wi<a.length-1)nm.appendChild(document.createTextNode(' '))});
 const lines=(Array.isArray(t.finalMessage)?t.finalMessage:[t.finalMessage]).map(s=>String(s||'').trim()).filter(Boolean);if(!lines.length)lines.push('Add your final message here.');
 msg.innerHTML='';msg.scrollTop=0;let d=3;lines.forEach(s=>{const p=document.createElement('p');p.className='rv';p.textContent=s;rest(p,d);d+=1.05;msg.appendChild(p)});
 const wt=$('#fw24'),sg=$('#fs24');wt.textContent=t.finalWith||'with all my love,';wt.classList.add('rv');rest(wt,d);d+=.6;sg.textContent=t.finalSign||C.from||'';rest(sg,d);
 fa.textContent=t.finalAgain||'↺ Start again';fa.classList.remove('show');
 // timeline: card .1s, greeting .7s, name 1.5s, flourish 2.5s, message from 3s (1.05s apart), "with all my love", signature writes in (1.7s), then the end card
 // a long message scrolls inside the card: it follows the lines as they appear (until she touches it) and fades at the bottom while there is more
 let touched=0;const more=()=>{msg.classList.toggle('more',msg.scrollTop+msg.clientHeight<msg.scrollHeight-4);msg.classList.toggle('up',msg.scrollTop>4)};
 msg.onscroll=more;msg.onpointerdown=msg.ontouchstart=msg.onwheel=()=>{touched=1};later(more,60);
 [...msg.children].forEach(p=>later(()=>{const y=p.offsetTop+p.offsetHeight-msg.clientHeight+14;if(cur===24&&!touched&&y>msg.scrollTop)msg.scrollTo({top:y,behavior:RM?'auto':'smooth'})},parseFloat(p.style.getPropertyValue('--d'))*1000));
 later(()=>{if(cur===24&&started)SFX.chime()},900);
 if(started&&!RM){later(()=>{if(cur===24)SFX.scribble()},(d+.1)*1000);later(()=>{if(cur===24)SFX.sign()},(d+1.75)*1000)}
 later(()=>{if(cur===24)fa.classList.add('show')},(d+(RM?.4:2.2))*1000)};

// ===== no zoom at all (owner: double tap zoomed the page on his iPhone) =====
// iOS Safari ignores user-scalable=no / maximum-scale. WebKit skips double-tap zoom ONLY for touch-action:none (style.css sets that on every page that does
// not scroll with the finger, but WebKit bug 218015 can ignore it on positioned boxes), so the 2nd tap of a double tap is ALSO cancelled here, on ANY element
// (buttons and links too: the old code exempted them and they zoomed). touchend always; touchstart only during the ~0.4s after a tap, because a permanent
// non-passive touchstart would delay the start of every scroll. Pinch = gesture* events. Pointer events still fire, so games on pointerdown keep every tap.
['gesturestart','gesturechange','gestureend'].forEach(t=>addEventListener(t,e=>e.preventDefault(),{passive:false}));
addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
{const WIN=420,NEAR=60,TAPMS=600,MOVE=16,now=()=>performance.now(),H=document.documentElement;
 let last=-1e9,lx=0,ly=0,sx=0,sy=0,st=0,eaten=false,multi=false,armed=false,armT=0,scT=-1e9;
 const eat=e=>{if(eaten&&e.cancelable)e.preventDefault()};
 // while armed: html.dtw also turns the scrolling pages to touch-action:none (style.css), so WebKit itself drops the 2nd tap's zoom there
 const arm=()=>{if(!armed){armed=true;H.classList.add('dtw');addEventListener('touchstart',eat,{passive:false,capture:true})}clearTimeout(armT);armT=setTimeout(()=>{armed=false;H.classList.remove('dtw');removeEventListener('touchstart',eat,{capture:true})},WIN+60)};
 const reset=()=>{eaten=false;last=-1e9};
 addEventListener('scroll',()=>{scT=now()},{passive:true,capture:true}); // a tap that only stops a momentum scroll is not the 1st tap of a double tap
 addEventListener('touchstart',e=>{if(e.touches.length>1){multi=true;reset();return}const t=e.touches[0];sx=t.clientX;sy=t.clientY;st=now();eaten=st-last<WIN&&Math.abs(sx-lx)<NEAR&&Math.abs(sy-ly)<NEAR},{passive:true,capture:true});
 addEventListener('touchend',e=>{if(e.touches.length)return;const t=e.changedTouches[0],n=now();
  if(multi){multi=false;reset();return}
  if(eaten){eaten=false;if(e.cancelable)e.preventDefault();last=n;lx=t.clientX;ly=t.clientY;arm();return}
  if(Math.abs(t.clientX-sx)+Math.abs(t.clientY-sy)<=MOVE&&n-st<=TAPMS&&st-scT>250){last=n;lx=t.clientX;ly=t.clientY;arm()}else last=-1e9},{passive:false,capture:true});
 addEventListener('touchcancel',()=>{multi=false;reset()},{passive:true,capture:true})}

// ===== no pull-to-refresh (Job 11) =====
// Every page from the tree on scrolls the DOCUMENT now (so Safari can collapse its bar). A long pull DOWN at the very top (or a big swipe down that overshoots the top after
// scrolling) would start Safari's pull-to-refresh and reload the whole gift from the first page; CSS cannot stop it on iOS (WebKit bug 275947: overscroll-behavior is ignored).
// A downward drag that starts at the top of a scrolling page (html.dg / html.ds) is cancelled here: touchmove preventDefault BEFORE the pan begins. Upward drags, taps,
// horizontal drags and the letter's own scroll are untouched; the listener only acts while a gesture started at the top (the 1st touchmove is the only one that waits for us).
if(C.noPull!==false){const R=document.documentElement;let o=null;
 addEventListener('touchstart',e=>{const t=e.touches[0];o=e.touches.length===1&&(R.classList.contains('dg')||R.classList.contains('ds'))&&document.scrollingElement.scrollTop<=0?{x:t.clientX,y:t.clientY}:null},{passive:true,capture:true});
 addEventListener('touchmove',e=>{if(!o)return;const t=e.touches[0],dy=t.clientY-o.y;
  if(e.touches.length>1||dy<-4){o=null;return}
  if(dy>8&&dy>Math.abs(t.clientX-o.x)*1.2&&e.cancelable){const l=e.target.closest&&e.target.closest('#letter,#fm24');if(!(l&&l.scrollTop>0))e.preventDefault()}},{passive:false,capture:true});
 addEventListener('touchend',()=>{o=null},{passive:true,capture:true});addEventListener('touchcancel',()=>{o=null},{passive:true,capture:true})}
