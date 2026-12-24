/* 점 캐릭터 1차: 처음 만남 → 얼굴 익힘. 그림·소리 파일 없이 SVG와 코드로만 그린다.
   시안: /mnt/project-files/wordsec/캐릭터/1차_시안_소스.html
   - 단어·버튼·카드가 늘 먼저. 점은 아무것도 없는 자리에서 바로 그 위를 눌렀을 때만 반응한다.
   - 가만히 있을 때는 화면을 다시 그리지 않는다(눈 깜빡일 때만 잠깐).
   - 앱이 이미 누를 때마다 진동하므로 점은 진동 없이 작은 소리만, 그것도 점을 직접 눌렀을 때만 낸다. */
window.Dot = (()=>{
const KEY='wordsec_dot', GROW_MS=3*60*1000, GAP_MS=20*1000; // 실제 공부 3분이면 얼굴이 생긴다. 20초 넘게 손을 안 대면 그 뒤는 안 센다
const BOX=80, HOME={x:22,y:54}, N=64, TAU=Math.PI*2, still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let save={ms:0,step:0,off:false};
try{ Object.assign(save, JSON.parse(localStorage.getItem(KEY))||{}); }catch(e){}
const store=()=>{ try{ localStorage.setItem(KEY, JSON.stringify(save)); }catch(e){} };

const root=document.createElement('div'); root.id='dot'; root.setAttribute('aria-hidden','true');
root.innerHTML=`<svg width="${BOX}" height="${BOX}" viewBox="0 0 ${BOX} ${BOX}"><defs>
<radialGradient id="dotBall" cx=".36" cy=".26" r=".8"><stop offset="0" stop-color="var(--hi)"/><stop offset=".42" stop-color="var(--body)"/><stop offset="1" stop-color="var(--lo)"/></radialGradient>
<radialGradient id="dotShade"><stop offset="0" stop-color="var(--sh)" stop-opacity=".6"/><stop offset=".45" stop-color="var(--sh)" stop-opacity=".3"/><stop offset="1" stop-color="var(--sh)" stop-opacity="0"/></radialGradient></defs>
<g><ellipse fill="url(#dotShade)" cy=".3"/><g><path fill="url(#dotBall)"/><ellipse fill="#fff" opacity=".5"/><g></g></g><g></g></g></svg>`;
const actor=root.querySelector('svg > g'), [floor,meEl,fx]=actor.children, [body,gloss,faceEl]=meEl.children;

/* ---------- 모양: 바닥 가운데가 (0,0), 점 N개 ---------- */
const bump=(a,c,w)=>{ let d=Math.abs(a-c)%TAU; if(d>Math.PI) d=TAU-d; return Math.exp(-((d/w)**2)); };
function polar(rx,ry,f,flat){
  const o=[], lim=ry*flat;
  for(let i=0;i<N;i++){ const a=Math.PI/2+i/N*TAU, r=f(a); let y=Math.sin(a)*ry*r; if(y>lim) y=lim+(y-lim)*.15; o.push([Math.cos(a)*rx*r, y-lim]); }
  return o;
}
const SHAPE={
  dot:()=>polar(6,6,()=>1,.95),
  flat:()=>polar(12,2.4,()=>1,.9),
  face:(t,w)=>polar(9,8.7,a=>1+.03*Math.cos(2*a)+(w?.55*bump(a,-.45+.32*Math.sin(t*13),.25):.06*bump(a,-.3,.4)),.9)
};
/* ---------- 잉크 자국: 가장자리만 조금 울퉁불퉁 ---------- */
const rnd=s=>{ const x=Math.sin(s*127.1+11.7)*43758.5453; return x-Math.floor(x); };
const noise=(i,s)=>.5*Math.sin(i/N*TAU*5+rnd(s)*TAU)+.38*Math.sin(i/N*TAU*9+rnd(s+1)*TAU)+.34*Math.sin(i/N*TAU*15+rnd(s+2)*TAU)+.3*(rnd(s+3+i)*2-1);
function ink(p,amp,s){
  const q=p.map((c,i)=>{ const a=p[(i+N-1)%N], b=p[(i+1)%N], nx=a[1]-b[1], ny=b[0]-a[0], l=Math.hypot(nx,ny)||1, d=-amp*noise(i,s); return [c[0]+nx/l*d, c[1]+ny/l*d]; });
  const mid=(a,b)=>`${((a[0]+b[0])/2).toFixed(2)} ${((a[1]+b[1])/2).toFixed(2)}`;
  let d='M'+mid(q[0],q[1]);
  for(let i=1;i<=N;i++){ const a=q[i%N]; d+=`Q${a[0].toFixed(2)} ${a[1].toFixed(2)} ${mid(a,q[(i+1)%N])}`; }
  return d+'Z';
}
function eyes(k){
  const x=.9, y=-9.7, s=2.5;
  return [-3.1,3.1].map(g=>{ const cx=x+g;
    return k==='open' ? `<ellipse cx="${cx}" cy="${y}" rx="${s*.64}" ry="${s}" fill="var(--eye)"/>`
      : k==='wide' ? `<circle cx="${cx}" cy="${y}" r="${s*1.12}" fill="var(--eye)"/>`
      : `<path d="M${cx-s*.9} ${y+(k==='happy'?.5:.1)*s}q${s*.9} ${(k==='happy'?-1.5:.5)*s} ${s*1.8} 0" fill="none" stroke="var(--eye)" stroke-width="${s*.5}" stroke-linecap="round"/>`; }).join('');
}
/* 단계 하나 = 가장자리, 반지름, 모양, 표정, 누르면. 다음 단계는 이 목록에 덧붙인다 */
const STEPS=[
  {amp:.3, r:6, shape:a=>act==='hide'&&a<1.5?SHAPE.flat():SHAPE.dot(), face:()=>'', poke:'hide'},
  {amp:.34, r:8.5, shape:()=>SHAPE.face(t,act==='wave'),
   face:a=>act==='born'&&a<.25?'':eyes(t<flinch?'wide':act==='wave'&&a>.25||act==='hop'?'happy':t<blink?'shut':'open'), poke:'wave'}
];

/* ---------- 효과음: 점을 직접 눌렀을 때만 나는 작은 물방울 ---------- */
let ac=null;
function plip(f,up,len,vol,at=0){
  const t0=ac.currentTime+at+.01, o=ac.createOscillator(), g=ac.createGain();
  o.frequency.setValueAtTime(f,t0); o.frequency.exponentialRampToValueAtTime(f*up,t0+len*.7);
  g.gain.setValueAtTime(.0001,t0); g.gain.exponentialRampToValueAtTime(vol,t0+.008); g.gain.exponentialRampToValueAtTime(.0001,t0+len);
  o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0+len+.02);
}
function sound(k){
  try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)(); if(ac.state==='suspended') ac.resume();
    if(k==='hide') plip(520,.5,.12,.035); else { plip(760,1.4,.07,.035); plip(860,1.4,.07,.03,.16); }
  }catch(e){}
}

/* ---------- 움직임 ---------- */
const DUR={hide:1.9, wave:1.7, born:.95, hop:.7, nod:1};
const p=SHAPE.dot().map(c=>[c[0],c[1],0,0]);
let x=HOME.x, h=0, sq=0, sqv=0, t=0, act='', a0=0, flinch=0, blink=0, boil=0, boilAt=0, parts=[], shown=null, raf=0, last=0, timer=0;
function go(n, wait=0){ if(save.off) return; act=n; a0=t+wait; start(); }
function start(){ if(!raf && !save.off && !document.hidden){ clearTimeout(timer); last=performance.now(); raf=requestAnimationFrame(frame); } }
function stop(){ cancelAnimationFrame(raf); raf=0; clearTimeout(timer); }
function frame(now){
  const dt=Math.max(.001,Math.min(.033,(now-last)/1000)); last=now; t+=dt;
  const S=STEPS[save.step]; let a=t-a0;
  if(act && a>DUR[act]) act='';
  const tx=act==='hide'&&a<1.4&&a>.22?-7:HOME.x; x+=(tx-x)*(1-Math.exp(-dt*9));
  h=still?0:act==='hop'?Math.abs(Math.sin(a*9))*S.r*Math.max(0,1-a/.8):act==='born'&&a>0?Math.abs(Math.sin(Math.min(a,.9)/.45*Math.PI))*(a<.45?12:5):0;
  const br=act==='nod'?-.2*Math.sin(Math.min(1,a)*Math.PI):0, goal=S.shape(a);
  let move=0;
  for(let n=0;n<2;n++){ const s=dt/2;
    for(let i=0;i<N;i++){ const c=p[i], gx=goal[i][0]*(1-br*.5), gy=goal[i][1]*(1+br);
      c[2]+=((gx-c[0])*230-c[2]*17)*s; c[3]+=((gy-c[1])*230-c[3]*17)*s; c[0]+=c[2]*s; c[1]+=c[3]*s; move=Math.max(move,Math.abs(c[2]),Math.abs(c[3])); }
    sqv+=(-sq*260-sqv*13)*s; sq+=sqv*s; }
  if(act && t>boilAt){ boilAt=t+.16; boil=(boil+1)%4; }
  draw(S,a);
  parts=parts.filter(q=>(q.age+=dt)<.32);
  fx.innerHTML=parts.map(q=>{ const d=q.age*22, c=Math.cos(q.a), n=Math.sin(q.a); return `<path d="M${(q.x+c*d).toFixed(1)} ${(q.y+n*d).toFixed(1)}l${(c*4).toFixed(1)} ${(n*4).toFixed(1)}" stroke="var(--body)" stroke-width="1.6" stroke-linecap="round" opacity="${(1-q.age/.32).toFixed(2)}"/>`; }).join('');
  // 다 가라앉으면 멈추고, 얼굴이 있으면 다음 깜빡임만 예약한다
  if(!act && !parts.length && t>flinch && t>blink && move<.4 && Math.abs(sqv)<.02 && Math.abs(x-HOME.x)<.1){
    raf=0; if(save.step && !still) timer=setTimeout(()=>{ blink=t+.17; start(); }, 2000+Math.random()*2500);
    return;
  }
  raf=requestAnimationFrame(frame);
}
function draw(S,a){
  let l=1e9, r=-1e9, top=0; for(const c of p){ l=Math.min(l,c[0]); r=Math.max(r,c[0]); top=Math.min(top,c[1]); }
  const w=r-l, set=(e,o)=>{ for(const k in o) e.setAttribute(k,o[k]); };
  body.setAttribute('d', ink(p,S.amp,3+boil*7));
  set(gloss,{transform:`translate(${(l+w*.29).toFixed(1)} ${(top*.8).toFixed(1)}) rotate(-28)`, rx:(w*.095).toFixed(2), ry:(-top*.055).toFixed(2)});
  set(actor,{transform:`translate(${x.toFixed(2)} ${HOME.y})`});
  set(meEl,{transform:`translate(0 ${(-h).toFixed(2)}) scale(${(1+sq*.8).toFixed(3)} ${(1-sq).toFixed(3)})`});
  set(floor,{cx:((l+r)/2+w*.1).toFixed(1), rx:(w*.72*(1+sq*.8)).toFixed(1), ry:(w*.17).toFixed(1), opacity:(1/(1+h*.05)).toFixed(2)});
  const f=S.face(a); if(f!==shown){ faceEl.innerHTML=f; shown=f; }
}

/* ---------- 친해지기: 켜 둔 시간이 아니라 손을 움직여 공부한 시간만. 줄어들지 않는다 ---------- */
let touched=Date.now();
function study(){ const n=Date.now(); save.ms+=Math.max(0,Math.min(n-touched,GAP_MS)); touched=n; store(); }
function grow(){ // 단어를 외우는 도중이 아니라 화면을 열 때와 복습 화면에서만 바뀐다
  if(save.step || save.ms<GROW_MS) return false;
  save.step=1; store();
  const r=STEPS[1].r; if(!still && !save.off) for(let i=0;i<5;i++){ const a=-Math.PI/2+(i-2)*.5; parts.push({x:Math.cos(a)*(r+7), y:-r+Math.sin(a)*(r+7), a, age:0}); }
  return true;
}

/* ---------- 누르기 ---------- */
const OTHERS='button,input,label,a,.morphbox,.wcard,.spell-card,#guide,#exampleView';
const onMe=e=>{
  if(save.off || !root.offsetParent && getComputedStyle(root).display==='none' || e.target.closest && e.target.closest(OTHERS)) return false;
  const b=root.getBoundingClientRect(), r=STEPS[save.step].r;
  return Math.hypot(e.clientX-b.left-x, e.clientY-b.top-(HOME.y-r))<r+16;
};
let down=null;
addEventListener('pointerdown', e=>{ study(); down=onMe(e)?[e.clientX,e.clientY]:null; if(down){ sqv=still?0:7; flinch=t+.3; start(); } }, true);
addEventListener('pointerup', e=>{ if(down && Math.hypot(e.clientX-down[0],e.clientY-down[1])<10){ const k=STEPS[save.step].poke; sound(k); go(k); } down=null; }, true);
addEventListener('pointercancel', ()=>{ down=null; }, true);
addEventListener('keydown', study, true);
document.addEventListener('visibilitychange', ()=>{ if(document.hidden) stop(); else { touched=Date.now(); start(); } });

/* ---------- 앱에서 부르는 것 ---------- */
function show(on){ save.off=!on; store(); root.hidden=!on; if(on){ sqv=still?0:-6; go('born'); } else stop(); }
root.hidden=save.off;
document.body.appendChild(root);
grow(); if(!still) sqv=-6; go('born', .5);
return {
  know:()=>go('hop'), dont:()=>go('nod'), show, get on(){ return !save.off; },
  review(){ root.classList.add('review'); if(grow()){ if(!still) sqv=-6; go('born', .6); } }
};
})();
