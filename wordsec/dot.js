/* 점 캐릭터 세콩이 1차: 처음 만남 → 얼굴 익힘. 그림·소리 파일 없이 SVG와 코드로만 그린다.
   - 처음 만남: 단어 밑 가운데의 문을 조금만 열고, 수줍어서 뒤에서 나올랑 말랑 빼꼼거린다. 아직 버튼 쪽으로는 안 나온다.
   - 얼굴 익힘: 문을 활짝 열고 나오면 문은 사라진다. 새 카드마다 외우기 문장을 같이 읽고, 버튼으로 돌아와 몰라요/알아요 글자를 갖고 논다(SKITS).
     손을 안 대고 PLAYS번 놀고 나면 문이 다시 생기고, 조금 열어 둔 채 숨어 빼꼼거린다. 손을 대면 다시 나온다.
     처음 만남에서는 외우는 차례를 하나씩 알려 준다(LEADS): 외우기 문장 읽기 → 영단어 탭 → 옆으로 밀어 예문 보기 → 몰라요/알아요 → 위로 넘기기.
     세콩이가 문장 앞에 앉아 눈으로 같이 읽고(read), 단어와 버튼을 직접 밟아 보인다. 옆으로 밀어 예문을 열면 예문도 같이 읽는다(example). 먼 곳으로는 날아가지 않고 뽁 사라졌다가 그 자리에 뽁 나타난다(vanish, appearAt). 이미 여러 번 해 본 것(KNOWN)은 더 알려 주지 않는다.
   - 한 단어에 오래 머물면(NUDGE_MS) 세콩이가 폴짝 뛰며 화면을 살짝 끌어올린다. "위로 넘겨 봐" 하는 몸짓이다(nudge).
   - 손을 대면 하던 것을 멈춘다. 단어 가까이로는 가지 않는다.
   - 보이는 버튼이 늘 먼저. 점은 버튼 테두리 밖에 있는 몸을 바로 눌렀을 때만 반응한다.
   - 가만히 있을 때는 화면을 다시 그리지 않는다(눈 깜빡일 때만 잠깐).
   - 앱이 이미 누를 때마다 진동하므로 점은 진동 없이 작은 소리만, 그것도 점을 직접 눌렀을 때만 낸다. */
window.Dot = (()=>{
const KEY='wordsec_dot', GROW_MS=3*60*1000, GAP_MS=20*1000; // 실제 공부 3분이면 얼굴이 생긴다. 20초 넘게 손을 안 대면 그 뒤는 안 센다
const IDLE_MS=3000, AGAIN_MS=6500, PLAYS=2, PEEKS=4, NUDGE_MS=[9000,38000]; // 손을 안 댄 뒤 첫 놀이까지, 놀이 사이, 숨기 전 놀이 횟수, 문 뒤에서 빼꼼 횟수(그 뒤로는 조용히), 한 단어에 머문 지 얼마 만에 위로 넘기라고 알릴지(한 번, 또 한 번)
const KNOWN=[Infinity,3,3,3,3], LEAD_MS=[3500,3000,3000,3000,7000], FIRST_MS=700; // 알려 주기를 그만둘 횟수(직접 해 본 횟수. 문장은 늘 같이 읽는다), 알려 준 뒤 다음까지, 카드가 나온 뒤 첫 알림까지
const BOX=120, HOME={x:60,y:84}, N=64, TAU=Math.PI*2, still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let save={ms:0,step:0,off:false,did:[0,0,0,0,0]};
try{ Object.assign(save, JSON.parse(localStorage.getItem(KEY))||{}); }catch(e){}
const store=()=>{ try{ localStorage.setItem(KEY, JSON.stringify(save)); }catch(e){} };

const root=document.createElement('div'); root.id='dot'; root.setAttribute('aria-hidden','true');
root.innerHTML=`<svg width="${BOX}" height="${BOX}" viewBox="0 0 ${BOX} ${BOX}"><defs>
<radialGradient id="dotBall" cx=".36" cy=".26" r=".8"><stop offset="0" stop-color="var(--hi)"/><stop offset=".42" stop-color="var(--body)"/><stop offset="1" stop-color="var(--lo)"/></radialGradient>
<radialGradient id="dotShade"><stop offset="0" stop-color="var(--sh)" stop-opacity=".6"/><stop offset=".45" stop-color="var(--sh)" stop-opacity=".3"/><stop offset="1" stop-color="var(--sh)" stop-opacity="0"/></radialGradient><clipPath id="dotDoorway"><path d="M51 84V69a9 9 0 0 1 18 0V84Z"/></clipPath></defs>
<g style="display:none"><ellipse cx="60" cy="85" rx="15" ry="3" fill="url(#dotShade)"/><path d="M51 84V69a9 9 0 0 1 18 0V84Z" fill="var(--door)"/></g>
<g><g><ellipse fill="url(#dotShade)" cy=".3"/><g><path fill="url(#dotBall)"/><ellipse fill="#fff" opacity=".5"/><g></g></g><g></g></g></g><g style="display:none"><path fill="var(--leaf)"/><circle r="1" fill="var(--body)"/></g><g stroke="var(--body)" stroke-width="1.5" stroke-linecap="round"></g><g fill="none" stroke="var(--body)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></g><g style="display:none"><path fill="#f8dc8c"/><text y="-15.6" text-anchor="middle" font-size="11.5" font-weight="800" fill="#161616"></text></g></svg>`;
const [door,room,leafEl,popEl,cueEl,sayEl]=root.querySelectorAll('svg > g'), svg=root.firstElementChild, actor=room.firstElementChild, [floor,meEl,fx]=actor.children, [body,gloss,faceEl]=meEl.children;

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
  face:(t,w)=>polar(7.2,6.96,a=>1+.03*Math.cos(2*a)+(w?.55*bump(a,(w===2?-1.15:-.45)+.32*Math.sin(t*13),.25):.06*bump(a,-.3,.4)),.9)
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
/* 문짝: 왼쪽 경첩을 축으로 deg도 연다. 0 닫힘, 45 살짝, 112 활짝 */
function leaf(deg){
  const c=Math.cos(deg*Math.PI/180), n=Math.sin(deg*Math.PI/180);
  const at=(u,v)=>{ const k=u/18*n; return [51+u*c, 84+k*2.6-v*(1+k*.08)]; }, pt=a=>a.map(v=>v.toFixed(1)).join(' '), arc=[];
  for(let i=0;i<=10;i++){ const a=Math.PI*(1-i/10); arc.push(pt(at(9+9*Math.cos(a), 15+9*Math.sin(a)))); }
  leafEl.firstElementChild.setAttribute('d',`M${pt(at(0,0))}L${arc.join('L')}L${pt(at(18,0))}Z`);
  const [kx,ky]=at(14.6,10); leafEl.lastElementChild.setAttribute('cx',kx.toFixed(1)); leafEl.lastElementChild.setAttribute('cy',ky.toFixed(1)); leafEl.lastElementChild.setAttribute('rx',1);
}
function eyes(k,x,y,gap,s){
  x+=lookX*s*.4; y+=lookY*s*.45;
  return [-gap,gap].map(g=>{ const cx=(x+g).toFixed(1), Y=y.toFixed(1);
    return k==='open' ? `<ellipse cx="${cx}" cy="${Y}" rx="${s*.64}" ry="${s}" fill="var(--eye)"/>`
      : k==='wide' ? `<circle cx="${cx}" cy="${Y}" r="${Math.min(s*1.12,gap*.84).toFixed(2)}" fill="var(--eye)"/>`
      : `<path d="M${cx-s*.9} ${+Y+(k==='happy'?.5:.1)*s}q${s*.9} ${(k==='happy'?-1.5:.5)*s} ${s*1.8} 0" fill="none" stroke="var(--eye)" stroke-width="${s*.5}" stroke-linecap="round"/>`; }).join('');
}
const mood=a=>t<flinch?'wide':t<blink?'shut':act==='wave'&&a>.25||act==='hop'?'happy':face;
/* 단계 하나 = 가장자리, 반지름, 모양, 표정, 누르면. 다음 단계는 이 목록에 덧붙인다 */
const STEPS=[
  {amp:.3, r:6, shape:a=>act==='hide'&&a<.9?SHAPE.flat():SHAPE.dot(), face:a=>act==='hide'&&a<1?'':eyes(mood(a),.6,-6.8,2.1,1.75), poke:'hide'},
  {amp:.3, r:6.8, shape:()=>SHAPE.face(t,act==='wave'?1:arm), face:a=>act==='born'&&a<.25?'':eyes(mood(a),.72,-7.76,2.48,2), poke:'wave'}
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
const DUR={hide:1.3, wave:1.7, born:.95, hop:.7, nod:1, tap:.6};
const p=SHAPE.dot().map(c=>[c[0],c[1],0,0]);
let x=0, h=0, sq=0, sqv=0, t=0, act='', a0=0, flinch=0, blink=0, boil=0, boilAt=0, parts=[], shown=null, raf=0, last=0, timer=0;
let X=0, Y=0, face='open', rot=0, tilt=0, lookX=0, lookY=0, inside=false;   // X,Y: 화면에서 발 디딘 자리
let DX=0, DY=0, doorK=0, doorTo=0, ang=0, angTo=0;   // 문이 선 자리(점이 움직여도 문은 그대로), 크기, 열린 정도
let shift=0, shiftTo=0; // 오른쪽에 숨은 남색 예문 화면이 보이는 너비. 동작이 끝나거나 끊기면 저절로 들어간다
let lift=0, liftTo=0, cue=null, arm=0, size=1, say='', sayK=0, since=performance.now(), nudged=0, lead=0, picked=false, trip=false;   // 화면을 끌어올린 높이, 위쪽 화살표, 손들기, 몸 크기(사라지고 나타날 때), 말풍선 글과 크기, 이 단어에 온 때, 위로 알린 횟수, 다음에 알려 줄 차례, 방금 버튼을 골랐나, 처음 만남에서 문밖에 나와 있나
let pop=null;            // 뽁 하고 퍼지는 짧은 선
let exOn=false, leaving=false, away=0, opening=0;
let q=[], cur=null, c0=0, idle=0, visits=0, turn=0, side=1, where='', review=false, grabbed=false;
function go(n){ if(save.off) return; act=n; a0=t; start(); }
function start(){ if(!raf && !save.off && !document.hidden){ clearTimeout(timer); last=performance.now(); raf=requestAnimationFrame(frame); } }
function stop(){ cancelAnimationFrame(raf); raf=0; clearTimeout(timer); }
const mix=(a,b,u)=>a+(b-a)*(u=Math.max(0,Math.min(1,u)))*u*(3-2*u);

/* ---------- 있을 자리: 단어 화면은 버튼 위, 끝 화면은 시작 버튼 위, 나머지는 왼쪽 아래 구석 ---------- */
function place(){
  if(exOn) return {kind:'example', at:front(document.getElementById('exEnText'))()};
  const shy=!save.step, slide=document.querySelector('.slide.enter'), word=slide&&slide.querySelector('.picks');
  if(word){ const [no,yes]=[...word.querySelectorAll('.pick')].map(b=>{ const r=b.firstElementChild.getBoundingClientRect(); return {b,r:{left:r.left,right:r.right,width:r.width,height:r.height,top:r.top+lift,bottom:r.bottom+lift}}; }); return {kind:'word', no, yes, pill:side>0?yes:no}; }
  const end=document.getElementById('finishBtn');
  if(end && !shy){ const r=end.getBoundingClientRect(); if(r.top>0 && r.bottom<innerHeight) return {kind:'end', pill:{b:end,r}}; }
  const b=document.body.getBoundingClientRect(), w=Math.min(480,b.width);
  return {kind:'corner', at:{x:b.left+(b.width-w)/2+22, y:b.bottom-(parseFloat(getComputedStyle(root).paddingBottom)||0)-(review?72:26)}};
}
function seat(P=place()){ if(P.at) return P.at; const r=P.pill.r; return {x:side>0?r.left+24:r.right-24, y:r.top+1}; }
function doorAt(P=place()){ // 문은 두 버튼 사이 가운데, 버튼 바로 위
  if(P.kind==='word') return {x:(P.no.r.right+P.yes.r.left)/2, y:P.pill.r.top-9};
  const s=seat(P); return P.at?s:{x:s.x+30, y:s.y}; }
function settle(){ // 화면이 바뀌었으면 새 자리로
  const P=place(), s=seat(P); if(P.kind==='corner'||where==='corner'||!where){ X=s.x; Y=s.y; } where=P.kind; return s;
}

/* ---------- 버튼 글자: 한 글자씩 떼어 용수철로 되돌아오게 ---------- */
let letters=[];
function split(pill){
  const span=pill.b.firstElementChild; let list=[...span.querySelectorAll('dot-l')];
  if(!list.length){ const n=[...span.childNodes].find(k=>k.nodeType===3&&k.textContent.trim()); if(!n) return [];
    const box=document.createElement('dot-w'); box.innerHTML=[...n.textContent.trim()].map(c=>`<dot-l>${c}</dot-l>`).join(''); n.replaceWith(box); list=[...box.children]; }
  return list.map(el=>letters.find(l=>l.el===el)||(letters.push({el,x:0,y:0,r:0,vx:0,vy:0,vr:0,tx:0,tr:0}),letters[letters.length-1]));
}
const glyph=l=>{ const r=l.el.getBoundingClientRect(), m=r.top+r.height/2-l.y; return {x:r.left+r.width/2-l.x, w:r.width, top:m-6, bottom:m+6.5}; };
function shake(dt){ let busy=false;
  for(const l of letters){
    for(const [k,g] of [['x',l.tx],['y',0],['r',l.tr]]){ l['v'+k]+=((g-l[k])*320-l['v'+k]*15)*dt; l[k]+=l['v'+k]*dt; }
    const m=Math.abs(l.x)+Math.abs(l.y)+Math.abs(l.r)+Math.abs(l.vx)+Math.abs(l.vy)+Math.abs(l.vr);
    if(m>.15){ busy=true; l.el.style.transform=`translate(${l.x.toFixed(2)}px,${l.y.toFixed(2)}px) rotate(${l.r.toFixed(1)}deg)`; } else { l.x=l.y=l.r=l.vx=l.vy=l.vr=0; l.el.style.transform=''; }
  }
  return busy; }

/* ---------- 이야기: 짧은 동작을 줄 세워 차례로 한다 ----------
   {x,y,d,h} 그 자리로 d초 동안 h높이로 뛰기 / {d} 쉬기 / f 시작할 때, end 끝날 때 / look, face, tilt 그동안의 표정과 기울기 */
const R=()=>STEPS[save.step].r;
function play(list){ q=list; cur=null; start(); }
function step(){
  while(true){
    if(!cur){ if(!q.length) return false; cur={...q.shift()}; c0=t; cur.fx=X; cur.fy=Y; cur.f&&cur.f(); }
    const u=Math.min(1,(t-c0)/cur.d);
    face=cur.face||'open'; [lookX,lookY]=cur.look||[0,0]; tilt=cur.tilt||0; arm=cur.arm||0;
    if(cur.wink) for(const k of cur.wink) if(t-c0>=k&&t-c0<k+.13) blink=t+.02;
    if(cur.x!==undefined){ X=cur.fx+(cur.x-cur.fx)*u; Y=cur.fy+(cur.y-cur.fy)*u; h=Math.sin(u*Math.PI)*(cur.h||0); if(u<1&&!cur.look) lookX=Math.sign(cur.x-cur.fx); }
    else h=cur.up?Math.sin(u*Math.PI)*cur.up:0;
    cur.each&&cur.each(u);
    if(u<1) return true;
    if(cur.x!==undefined||cur.up) sqv+=2.5;
    cur.end&&cur.end(); cur=null;
  }
}
const hop=(x,y,d=.34,hh=9,o={})=>({x,y,d,h:hh,...o});
const wait=(d,o={})=>({d,...o});
const sit=()=>{ const s=seat(); return hop(s.x,s.y,.38,10); };
const SKITS=[
  function piano(P){ // 알아요 글자를 건반처럼 밟는다
    const L=split(P.yes); if(!L.length) return; side=1;
    return [...L.map(l=>{ const g=glyph(l); return hop(g.x,g.top+1.5,.36,9,{end(){ l.vy=70; l.vr=(L.indexOf(l)-1)*60; }}); }), wait(.25), sit(), wait(.9,{face:'happy'})];
  },
  function cross(P){ // 옆 버튼으로 폴짝
    side=-side; const s=seat({pill:side>0?P.yes:P.no}); return [wait(.35,{look:[side,0]}), hop(s.x,s.y,.52,15), wait(.9,{wink:[.35]})];
  },
  function push(P){ // 몰라요의 끝 글자를 영차 민다. 글자가 튕겨 돌아오면 깜짝
    const L=split(P.no), l=L[L.length-1]; if(!l) return; side=-1; const g=glyph(l), x=g.x+g.w/2+R()+.5, y=g.bottom;
    const shove=n=>wait(.5,{tilt:-14,look:[-1,0],each(u){ const k=Math.sin(u*Math.PI/2)*n; l.tx=-k; l.tr=-k*3.2; if(L[1]&&L[1]!==l) L[1].tx=-k*.45; X=x-k; }});
    return [hop(x,y,.42,12), wait(.3,{look:[-1,0]}), shove(1.8), wait(.12,{tilt:0}), shove(3.2), wait(.3,{tilt:-14,look:[-1,0]}),
      {d:.05,end(){ for(const k of L) k.tx=k.tr=0; l.vx=60; }}, hop(x+2,y,.22,5,{face:'wide'}), wait(.35,{face:'wide'}), sit(), wait(.8,{wink:[.3]})];
  },
  function under(P){ // 두 버튼 사이로 내려가 밑에서 콩 박고 올라온다
    const gap=(P.no.r.right+P.yes.r.left)/2, pill=side>0?P.yes:P.no, top=pill.r.bottom, y=top+R()*2+5, x=pill.r.left+pill.r.width/2, dx=(x-gap)/3, L=split(pill);
    if(y>document.body.getBoundingClientRect().bottom-3) return;
    return [hop(gap,y,.55,10), wait(.25,{look:[side,0]}), hop(gap+dx,y,.26,4), hop(gap+dx*2,y,.26,4), hop(x,y,.26,4), wait(.45,{look:[0,-1.2]}),
      wait(.3,{up:5,look:[0,-1.2],each(u){ if(u>.45&&!this.hit){ this.hit=1; for(const l of L) l.vy=-55; } }}), wait(.45,{wink:[.05,.28]}),
      hop(gap+dx,y,.24,4), hop(gap,y,.24,4), wait(.15,{look:[0,-1.2]}), (s=>hop(s.x,s.y,.5,16))(seat({pill})), wait(.7,{face:'happy'})];
  }
];
/* ---------- 위로 넘기라고 알리기 ---------- */
const UP=[0,-1.2];
const pull=(up,high)=>[ // 움츠렸다가 폴짝 뛰며 화면을 함께 끌어올린다. 내려오면 화면도 제자리로
  wait(.2,{look:UP,f(){ sqv+=7; }}),
  wait(.62,{up,look:UP,face:'happy',arm:2,f(){ cue={age:0,x:DX,y:DY-high}; },each(u){ lift=liftTo=22*Math.sin(Math.PI*Math.max(0,u-.08)/.92); },end(){ lift=liftTo=0; }}),
  wait(.3,{look:UP})
];
function nudge(P){
  const d=doorAt(P); if(!inside && !doorK){ DX=d.x; DY=d.y; }
  return inside
    ? [openTo(100,.35), slideTo(save.step?0:1,.35,{look:UP}), wait(.3,{look:UP,wink:[.05]}), ...pull(5,40), ...pull(5,40), slideTo(BEHIND(),.2), openTo(42,.5)]
    : [wait(.3,{look:[side>0?-1:1,0]}), hop(d.x,d.y,.42,10), wait(.3,{look:UP,wink:[.05]}), ...pull(26,52), ...pull(26,52), wait(.7,{look:UP,arm:2}), sit(), wait(.6,{wink:[.2]})];
}

/* ---------- 처음 만남: 외우는 차례 알려 주기 ---------- */
const touchedEls=new Set(); // 들썩이게 한 것들. 멈추면 모두 되돌린다
const calm=()=>{ for(const e of touchedEls) e.style.cssText=''; touchedEls.clear(); };
const did=i=>{ if(save.did[i]<99){ save.did[i]++; store(); } if(lead<=i) lead=i+1; };
const mark=(el,u)=>{ const c=document.body.classList.contains('screen-dark')?'#333d80':'#f8dc8c'; el.style.background=`linear-gradient(${c},${c}) 0 92%/${(u*100).toFixed(0)}% 40% no-repeat`; };
const grow1=(el,k)=>{ touchedEls.add(el); el.style.scale=k.toFixed(3); };
const jump=(pos,d,h,o={})=>({get x(){ return pos().x; }, get y(){ return pos().y; }, d, h, ...o}); // 뛰기 직전에 자리를 잰다
const box2=el=>{ const r=el.getBoundingClientRect(); return {l:r.left,r:r.right,t:r.top+lift,b:r.bottom+lift,x:r.left+r.width/2,y:r.top+lift+r.height/2}; };
const wordOf=s=>[...s.querySelectorAll('.mtext')].find(e=>e.offsetParent)||s.querySelector('.morphbox');
const pen=document.createElement('canvas').getContext('2d');
function onWord(s){ // 단어 가운데 글자의 바로 위
  const el=wordOf(s), b=box2(el), c=getComputedStyle(el), w=el.textContent;
  if(b.b-b.t>90 || /[가-힣]/.test(w)) return {x:b.x,y:b.t+3};
  pen.font=`${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const m=pen.measureText(w), k=w.length>>1, ch=w[k]||'';
  return {x:b.l+pen.measureText(w.slice(0,k)).width+pen.measureText(ch).width/2, y:b.y+(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2-pen.measureText(ch).actualBoundingBoxAscent+1};
}
const lines=el=>{ const g=document.createRange(); g.selectNodeContents(el); const r=[...g.getClientRects()].filter(r=>r.width>1), last=r[r.length-1], first=r[0], row=(k)=>r.filter(o=>Math.abs(o.top-k.top)<8);
  return {left:Math.min(...row(first).map(o=>o.left)), top:first.bottom+lift, right:Math.max(...row(last).map(o=>o.right)), bottom:last.bottom+lift}; };
const stomp=(pos,el,k)=>[jump(pos,.38,13), wait(.32,{each(u){ grow1(el,1-k*Math.sin(Math.PI*u)); },face:'happy',end(){ el.style.scale=''; }})]; // 폴짝 뛰어 꾹 밟기
const puff=()=>{ pop={age:0,x:X,y:Y+6,r:7}; };
const appearAt=pos=>wait(.24,{f(){ const c=pos(); X=c.x; Y=c.y; x=0; inside=false; trip=true; puff(); },each(u){ size=1-Math.cos(u*TAU*1.25)*Math.exp(-3.6*u); }});
const vanish=()=>[wait(.13,{f(){ say=''; },each(u){ size=1+.25*u; },end(){ size=0; puff(); }}), wait(.12,{each(){ size=0; }})];
/* 같이 읽기: 세콩이는 문장 맨 앞에 앉아 있고 눈동자만 줄을 따라 왼쪽에서 오른쪽으로 간다. 눈이 marks에 닿으면 hit(el,얼마나 읽었나)로 형광펜을 긋는다 */
const front=el=>()=>{ const g=lines(el); return {x:Math.max(R()+3,g.left-R()-5), y:g.top-3}; };
function read(el,marks,hit){
  let rows, spots;
  const past=r=>{ const row=rows.findIndex(o=>Math.abs(o.t-r.top)<9); return {row,r}; };
  return wait(1,{
    f(){ const g=document.createRange(); g.selectNodeContents(el); rows=[];
      for(const r of g.getClientRects()) if(r.width>1){ const o=rows.find(o=>Math.abs(o.t-r.top)<9); if(o){ o.l=Math.min(o.l,r.left); o.r=Math.max(o.r,r.right); } else rows.push({t:r.top,l:r.left,r:r.right}); }
      let d=0; for(const o of rows){ o.at=d; o.d=.35+(o.r-o.l)/330; d+=o.d; } this.d=Math.max(.1,d);
      spots=marks.map(m=>({m, parts:[...m.getClientRects()].map(past).filter(p=>p.row>=0)})); },
    each(u){ const now=u*this.d; let i=rows.length-1; while(i>0&&rows[i].at>now) i--; if(i<0) return;
      const v=Math.min(1,(now-rows[i].at)/(rows[i].d-.12)); // 줄 끝에서 다음 줄로 잠깐 넘어간다
      lookX=-2+4*v; lookY=-.3+.45*i; const x=rows[i].l+(rows[i].r-rows[i].l)*v;
      for(const {m,parts} of spots){ let all=0, got=0; for(const {row,r} of parts){ all+=r.width; got+=row<i?r.width:row>i?0:Math.max(0,Math.min(r.width,x-r.left+8)); } if(got) hit(m,u===1?1:got/all); } }
  });
}
const LEADS=[
  { // 1. 외우기 문장 앞에 앉아 같이 읽는다. ①②③④에 형광펜
    ok:s=>s.querySelector('.hintline')?.textContent.trim(),
    go(s){ const line=s.querySelector('.hintline'), nums=[...line.querySelectorAll('.num')]; if(!nums.length){ if(!line.querySelector('dot-m')) line.innerHTML=`<dot-m>${line.innerHTML}</dot-m>`; nums.push(line.firstElementChild); } // 번호가 없는 문장은 통째로
      const at=front(line), go=()=>read(line,nums,(el,u)=>{ touchedEls.add(el); mark(el,u); });
      return [appearAt(at), go(), wait(.8,{wink:[.35]}), wait(.3,{f:calm}), go(), wait(1.2,{wink:[.4]})]; } }, // 한 번 지우고 두 번 읽는다
  { // 2. 단어 위로 내려가 톡톡 밟는다
    ok:()=>true,
    go(s){ const el=s.querySelector('.morphbox'), at=()=>onWord(s); return [appearAt(at), wait(.45,{look:[0,1],f(){ say='tap!!'; }}), ...stomp(at,el,.02), ...stomp(at,el,.02), ...stomp(at,el,.02), wait(.6,{look:[0,1],wink:[.3]})]; } },
  { // 3. 오른쪽 끝에서 제 몸 크기만큼만 조용히 좌우로 오간다. 그때 남색 예문 화면이 살짝 끌려 나왔다 들어간다
    ok:s=>{ try{ return deck[s.dataset.i].example.length>0; }catch(e){ return true; } },
    go(s,P){ const y=(box2(s.querySelector('.morphbox')).y+P.no.r.top)/2+8, at=()=>({x:innerWidth-R()-5,y}), look=[-1.4,0];
      const slide=(d,a,b)=>wait(d,{look,each(u){ const k=mix(a,b,u); X=at().x-R()*2*k; shiftTo=16*k; }});
      const pull=()=>[slide(.6,0,1), slide(.25,1,1), slide(.6,1,0), wait(.35,{look})];
      return [appearAt(at), wait(.5,{look,f(){ say='swipe!!'; }}), ...pull(), ...pull(), ...pull(), wait(.6,{look,wink:[.3]})]; } },
  { // 4. 버튼으로 내려가 몰라요와 알아요를 번갈아 밟는다
    ok:()=>true,
    go(s,P){ const on=(b,x)=>()=>({x,y:b.r.top+1}), no=on(P.no,P.no.r.right-24), yes=on(P.yes,P.yes.r.left+24), n=P.no.b.firstElementChild, y=P.yes.b.firstElementChild;
      return [appearAt(no), wait(.3), ...stomp(no,n,.09), jump(yes,.45,13), ...stomp(yes,y,.09), jump(no,.45,13), ...stomp(no,n,.09), jump(yes,.45,13), ...stomp(yes,y,.09), wait(.5,{face:'happy'})]; } },
  { // 5. 가운데에서 뛰며 화면을 끌어올리고 문으로 들어간다
    ok:()=>true,
    go(s,P){ nudged=1; const d=doorAt(P); const near=trip&&Math.hypot(X-d.x,Y-d.y)<90; return [near?jump(()=>d,.42,10):appearAt(()=>d), wait(.01,{f(){ if(!doorK){ DX=d.x; DY=d.y; } }}), wait(.35,{look:UP,wink:[.05]}), ...pull(26,52), ...pull(26,52), wait(.5,{look:UP}), ...goHide(P)]; } }
];
const enteredAt=new WeakMap(); // 단어 카드가 나온 때
new MutationObserver(ms=>{ for(const m of ms) if(m.target.classList?.contains('enter') && !/\benter\b/.test(m.oldValue||'')) enteredAt.set(m.target,performance.now()); }).observe(document.getElementById('app')||document.body,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});
function firstLead(P){ // 카드가 나오고 FIRST_MS 뒤에 첫 알림이 바로 시작되게
  const list=guideNext(P,true); if(!list) return false;
  const seen=enteredAt.get(document.querySelector('.slide.enter'))||performance.now(), d=Math.max(.02,(FIRST_MS-240-(performance.now()-seen))/1000);
  inside=false; trip=true; x=0; doorK=doorTo=0; size=0;
  play([wait(d,{each(){ size=0; }}), ...list]); return true;
}
const goSeat=()=>[...vanish(), appearAt(settle), {d:.01,end(){ trip=false; rest(); }}]; // 다 읽으면 버튼 위 제자리로
function guideNext(P,first){ // 다음에 알려 줄 것. 없으면 null
  const slide=document.querySelector('.slide.enter');
  while(P.kind==='word' && !still && lead<(save.step?1:LEADS.length)){ // 얼굴 익힘에서는 문장만 같이 읽는다
    const i=lead++, L=LEADS[i]; if(save.did[i]>=KNOWN[i] || !L.ok(slide)) continue;
    const list=L.go(slide,P), far=!list[0].h; // 옆자리면 그냥 뛰고, 멀면 사라졌다 나타난다
    const out=first ? [] : trip||!inside ? (far?vanish():[]) : [openTo(0,.2), wait(.16,{f(){ doorTo=0; }})];
    return [...out, ...list, ...(save.step ? [wait(.01,{f:calm}), ...goSeat()] : [{d:.01,end(){ calm(); rest(LEAD_MS[i]); }}])];
  }
  return null;
}

/* ---------- 문 이야기 ---------- */
const BEHIND=()=>-3.2; // 조금 열린 문짝 뒤에 숨는 자리
const slideTo=(to,d,o={})=>{ let from; return wait(d,{...o, f(){ from=x; o.f&&o.f(); }, each(u){ x=mix(from,to,u); }}); };
const openTo=(deg,d,o={})=>wait(d,{f(){ angTo=deg; },...o});
function putDoor(P,k=0){ const d=doorAt(P); DX=X=d.x; DY=Y=d.y; x=BEHIND(); h=0; inside=true; doorK=k; doorTo=1; ang=angTo=k?42:0; }
const PEEP=[
  ()=>[openTo(64,.3), slideTo(3.7,.35,{look:[1,0],tilt:5}), wait(1.2,{look:[1,0],tilt:5,wink:[.3,.8]}), slideTo(BEHIND(),.16), openTo(42,.6)],
  ()=>[openTo(58,.25), slideTo(1.2,.3,{look:[1,0]}), wait(.35,{look:[1,0]}), slideTo(BEHIND(),.14), wait(.45), slideTo(3.7,.35,{look:[0,-1.1],tilt:5}), wait(1.1,{look:[0,-1.1],tilt:5,wink:[.3,.52]}), slideTo(BEHIND(),.16), openTo(42,.5)],
  ()=>[openTo(84,.4), slideTo(1.5,.45,{look:[-1,.4]}), wait(.4,{look:[-1,.4]}), slideTo(4,.3,{look:[1,.4]}), wait(.35,{look:[1,.4]}), wait(.3,{face:'wide',wink:[.02]}), slideTo(BEHIND(),.13,{face:'wide'}), openTo(12,.7), openTo(42,.4)] // 나올랑 말랑
];
function comeOut(quick){ // 문을 활짝 열고 나온다. 나오면 문은 사라진다
  const P=place(), s=seat(P); leaving=true; if(P.kind==='word') side=1; const to=P.kind==='word'?seat():s;
  play([openTo(112,quick?.28:.5), slideTo(0,.2), ...(quick?[]:[wait(.35,{face:'happy',up:4})]), wait(.05,{end(){ inside=false; }}),
    hop(to.x,to.y,.46,12), wait(.3,{f(){ angTo=0; }}), wait(.45,{f(){ doorTo=0; },wink:[.15]}), ...(quick?[]:[wait(.6,{face:'happy'})]), {d:.01,end(){ leaving=false; const read=!quick&&guideNext(place()); read?play(read):rest(); }}]);
}
function goHide(P){ // 문이 다시 생기고, 들어가서 조금 열어 둔 채 숨는다
  const d=doorAt(P);
  return [wait(.45,{f(){ DX=d.x; DY=d.y; doorK=0; doorTo=1; ang=angTo=0; },look:[side>0?-1:1,0]}), openTo(112,.35,{look:[side>0?-1:1,0]}), hop(d.x,d.y,.46,12,{end(){ inside=true; trip=false; }}),
    wait(.3,{look:[0,.6]}), slideTo(BEHIND(),.22,{f(){ angTo=42; }}), wait(.3)];
}
function rest(ms){
  clearTimeout(idle); if(save.off) return;
  if(visits>=(inside?PEEKS:PLAYS+1)) return;
  idle=setTimeout(skit, ms||(visits?AGAIN_MS:IDLE_MS));
}
function skit(){
  if(save.off || document.hidden) return;
  if(q.length || cur || act || away) return rest(1000);
  const P=place(); if(P.kind!=='word') return; // 테스트와 복습 화면에서는 가만히
  const seen=document.elementFromPoint(P.pill.r.left+30,P.pill.r.top+17); if(!seen || !seen.closest('.pick')) return rest(1500); // 사용법이나 예문이 덮고 있다
  const next=(inside||trip)&&guideNext(P); if(next) return play(next);
  if(trip && save.step) return play(goSeat());
  if(trip) return play([...goHide(P), {d:.01,end:()=>rest()}]);
  visits++;
  if(still){ play([wait(1.4,{look:[0,-1],wink:[.4,.8]})]); return rest(); }
  if(nudged<NUDGE_MS.length && performance.now()-since>NUDGE_MS[nudged]){ nudged++; return play([...nudge(P), {d:.01,end:()=>rest()}]); }
  if(inside) return play([...PEEP[turn++%PEEP.length](), {d:.01,end:()=>rest()}]);
  if(visits>PLAYS) return play([...goHide(P), {d:.01,end(){ visits=1; rest(); }}]);
  let list; for(let n=0;n<SKITS.length&&!list;n++) list=SKITS[turn++%SKITS.length](P);
  if(list) play([...list,{d:.01,end:()=>rest()}]);
}
function busy(){ // 손을 대면 하던 것을 멈춘다
  visits=0; liftTo=0; cue=null; say=''; calm(); for(const l of letters) l.tx=l.tr=0;
  if(leaving || away) return;
  if(trip && !inside){ const c=cur; q=[]; cur=null; const y=c&&c.x!==undefined?c:{x:X,y:Y}; if(c) play([hop(y.x,y.y,.18,3)]); return rest(2500); } // 뛰던 자리까지만 가서 기다린다
  if(inside){
    if(!save.step) play([slideTo(BEHIND(),.14,{f(){ angTo=42; }}), wait(.1)]); // 수줍어서 쏙
    else return comeOut(true);
  } else if(q.length||cur){ q=[]; cur=null; x=0; doorTo=0; const s=settle(); play(Math.hypot(s.x-X,s.y-Y)>1?[hop(s.x,s.y,.32,8)]:[]); }
  rest(); start();
}
function appear(full){ // 지금 화면에 맞게 등장
  since=performance.now(); nudged=0; lead=0; liftTo=0; cue=null; say=''; calm(); clearTimeout(idle); clearTimeout(opening); clearTimeout(away); away=0; q=[]; cur=null; act=''; leaving=trip=false; visits=0;
  const P=place(); where=P.kind;
  if(!(full&&save.step) && firstLead(P)) return;
  if(!save.step){
    putDoor(P); if(still){ doorK=1; ang=angTo=52; x=3; start(); return; }
    return play([wait(.4), ...(full?[wait(.5), openTo(42,.6), ...PEEP[0]()]:[openTo(42,.4)]), {d:.01,end:()=>rest(500)}]);
  }
  if(full && !still){ putDoor(P); return play([wait(.75), {d:.01,end(){ comeOut(); }}]); }
  inside=false; x=0; doorK=doorTo=0; const s=seat(P); X=s.x; Y=s.y; if(!still) sqv=-6; go('born'); rest();
}
function open(){ // 사용법 창이 떠 있으면 닫힐 때까지 기다린다
  if(save.off) return;
  const g=document.getElementById('guide'), wait0=()=>{ if(g && !g.classList.contains('guide-hidden') || !document.querySelector('.slide.enter')) return opening=setTimeout(wait0,60);
    let told=false; try{ told=sessionStorage.getItem('wordsec_dot_story'); sessionStorage.setItem('wordsec_dot_story','1'); }catch(e){}
    root.style.visibility=''; appear(!told && place().kind==='word'); };
  root.style.visibility='hidden'; clearTimeout(opening); opening=setTimeout(wait0,60);
}
function frame(now){
  const dt=Math.max(.001,Math.min(.033,(now-last)/1000)); last=now; t+=dt;
  const S=STEPS[save.step]; let a=t-a0;
  if(act && a>DUR[act]) act='';
  h=0; face='open'; tilt=lookX=lookY=arm=shiftTo=0; size=1;
  const acting=step();
  const was=doorK; doorK=still?doorTo:doorTo?Math.min(1,doorK+dt/.42):Math.max(0,doorK-dt/.13); // 풍선처럼: 생길 때 출렁, 사라질 때 부풀다 뽁
  if(!still && (doorTo ? was<.2&&doorK>=.2 : was>0&&!doorK)) pop={age:0,x:DX,y:DY,r:doorTo?17:20};
  ang+=(angTo-ang)*(still?1:1-Math.exp(-dt*11)); if(Math.abs(angTo-ang)<.3) ang=angTo;
  if(!still){
    if(act==='hop') h+=Math.abs(Math.sin(a*9))*S.r*Math.max(0,1-a/.8);
    if(act==='born') h+=Math.abs(Math.sin(Math.min(a,.9)/.45*Math.PI))*(a<.45?12:5);
    if(act==='tap') h+=Math.sin(a/.6*Math.PI)*2; }
  if(act==='tap') lookY=-1.2;
  rot+=(tilt-rot)*(1-Math.exp(-dt*18));
  const ringing=shake(dt);
  room.setAttribute('clip-path', inside?'url(#dotDoorway)':'none');
  if((room.nextSibling===leafEl)!==inside) svg.insertBefore(inside?room:leafEl, inside?leafEl:room); // 안에 있으면 문짝이 점을 가린다
  const boing=k=>1-Math.cos(k*TAU*1.25)*Math.exp(-3.6*k), kx=doorTo?boing(doorK):1+.3*(1-doorK), ky=doorTo?boing(doorK**1.2):kx;
  const at=(dx,dy)=>`translate(${(HOME.x+dx-X).toFixed(1)} ${(HOME.y+dy-Y).toFixed(1)})`;
  for(const e of [door,leafEl]){ e.style.display=doorK>0?'':'none'; e.setAttribute('transform',at(DX,DY)+` scale(${kx.toFixed(3)} ${ky.toFixed(3)}) translate(-60 -84)`); }
  lift+=(liftTo-lift)*(1-Math.exp(-dt*22)); if(Math.abs(liftTo-lift)<.3) lift=liftTo;
  shift+=(shiftTo-shift)*(1-Math.exp(-dt*22)); if(Math.abs(shiftTo-shift)<.3) shift=shiftTo;
  const ex=document.getElementById('exampleView'); if(ex) ex.style.translate=shift?`${(-shift).toFixed(1)}px`:''; // 단어 화면은 그대로 두고 남색만 나왔다 들어간다
  const track=document.getElementById('track'); if(track) track.style.translate=lift?`0 ${(-lift).toFixed(1)}px`:''; // 넘기는 transform과 따로 논다
  sayK=say?Math.min(1,sayK+dt/.4):Math.max(0,sayK-dt/.1); sayEl.style.display=sayK?'':'none'; // 머리 위 말풍선
  if(say && sayEl.lastElementChild.textContent!==say){ sayEl.lastElementChild.textContent=say; const w=say.length*3.6-5, o=X+w+10>innerWidth?1-w:0, k=Math.min(0,o+w-3); // 오른쪽 끝이면 왼쪽으로 비켜 난다
    sayEl.lastElementChild.setAttribute('x',o); sayEl.firstElementChild.setAttribute('d',`M${o-w-6} -23a6 6 0 0 1 6 -6h${2*w}a6 6 0 0 1 6 6v7a6 6 0 0 1 -6 6H${k+3}l-3 5l-3 -5H${o-w}a6 6 0 0 1 -6 -6z`); }
  if(sayK){ const k=say?1-Math.cos(sayK*TAU*1.25)*Math.exp(-3.6*sayK):sayK; sayEl.setAttribute('transform',at(X,Y-h-S.r*2+4)+` scale(${k.toFixed(3)})`); }
  if(cue && (cue.age+=dt)>.95) cue=null;
  cueEl.innerHTML=cue?[0,1].map(i=>{ const u=(cue.age-i*.13)/.8; return u<=0||u>=1?'':`<path d="M-5.5 ${(9*i-20*u+5).toFixed(1)}l5.5 -5l5.5 5" opacity="${(.75*Math.sin(Math.PI*u)).toFixed(2)}"/>`; }).join(''):'';
  if(cue) cueEl.setAttribute('transform',at(cue.x,cue.y));
  if(pop && (pop.age+=dt)>.26) pop=null;
  popEl.innerHTML=pop?Array.from({length:8},(_,i)=>{ const u=pop.age/.26, a=(i+.5)/8*TAU, c=Math.cos(a), n=Math.sin(a), r=(pop.r+9*Math.sqrt(u)), l=4*(1-u); return `<path d="M${(c*r).toFixed(1)} ${(n*r-13).toFixed(1)}l${(c*l).toFixed(1)} ${(n*l).toFixed(1)}" opacity="${(1-u*u).toFixed(2)}"/>`; }).join(''):'';
  if(pop) popEl.setAttribute('transform',at(pop.x,pop.y));
  if(doorK) leaf(ang);
  room.style.visibility=inside&&doorK<1||away?'hidden':'';
  root.style.transform=`translate(${(X-HOME.x).toFixed(1)}px,${(Y-HOME.y).toFixed(1)}px)`;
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
  // 다 가라앉으면 멈추고 다음 깜빡임만 예약한다
  if(!acting && !ringing && doorK===doorTo && ang===angTo && !pop && !cue && sayK===(say?1:0) && lift===liftTo && shift===shiftTo && !act && !parts.length && t>flinch && t>blink && move<.4 && Math.abs(sqv)<.02 && Math.abs(rot)<.2){
    raf=0; if(!still) timer=setTimeout(()=>{ blink=t+.17; start(); }, 2000+Math.random()*2500);
    return;
  }
  raf=requestAnimationFrame(frame);
}
function draw(S,a){
  let l=1e9, r=-1e9, top=0; for(const c of p){ l=Math.min(l,c[0]); r=Math.max(r,c[0]); top=Math.min(top,c[1]); }
  const w=r-l, set=(e,o)=>{ for(const k in o) e.setAttribute(k,o[k]); };
  body.setAttribute('d', ink(p,S.amp,3+boil*7));
  set(gloss,{transform:`translate(${(l+w*.29).toFixed(1)} ${(top*.8).toFixed(1)}) rotate(-28)`, rx:(w*.095).toFixed(2), ry:(-top*.055).toFixed(2)});
  set(actor,{transform:`translate(${(HOME.x+x).toFixed(2)} ${HOME.y}) scale(${size.toFixed(3)})`});
  set(meEl,{transform:`translate(0 ${(-h).toFixed(2)}) scale(${(1+sq*.8).toFixed(3)} ${(1-sq).toFixed(3)}) rotate(${rot.toFixed(1)})`});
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
const onMe=e=>{ // 버튼 테두리 안, 단어, 카드는 점보다 먼저다
  if(save.off || root.style.visibility==='hidden' || getComputedStyle(root).display==='none' || away || inside&&save.step || !e.target.closest) return false;
  if(e.target.closest('input,label,a,.morphbox,.wcard,.spell-card,#guide,#exampleView,#topRight')) return false;
  const b=e.target.closest('button'); if(b){ const r=(b.classList.contains('pick')?b.firstElementChild:b).getBoundingClientRect(); if(e.clientY>=r.top && e.clientY<=r.bottom) return false; }
  if(inside) return Math.abs(e.clientX-DX)<18 && e.clientY>DY-36 && e.clientY<DY+8;
  return Math.hypot(e.clientX-X, e.clientY-(Y-R()-h))<R()+12;
};
const knock=()=>{ if(!still) play([openTo(0,.5), wait(.5), ...PEEP[0](), {d:.01,end:()=>rest()}]); }; // 똑똑: 문을 닫았다가 다시 빼꼼
let down=null;
addEventListener('pointerdown', e=>{ study(); grabbed=onMe(e); busy(); down=grabbed?[e.clientX,e.clientY]:null; if(down&&!inside){ sqv=still?0:7; flinch=t+.3; start(); } }, true);
addEventListener('pointerup', e=>{ if(down && Math.hypot(e.clientX-down[0],e.clientY-down[1])<10){ const k=STEPS[save.step].poke; sound(k); if(inside) knock(); else go(k); } down=null; }, true);
addEventListener('pointercancel', ()=>{ down=null; }, true);
addEventListener('keydown', study, true);
document.addEventListener('visibilitychange', ()=>{ if(document.hidden) stop(); else { touched=Date.now(); since=performance.now(); busy(); } });
const reseat=()=>{ // 화면 크기가 바뀌면 소리 없이 새 자리로
  if(root.style.visibility==='hidden' || away) return; if(exOn){ q=[]; cur=null; const s=place().at; X=s.x; Y=s.y; return start(); } q=[]; cur=null; leaving=false; calm(); say=''; lift=liftTo=0; if(trip){ trip=false; inside=!save.step; }
  if(inside) putDoor(place(),1); else { x=0; doorTo=0; const s=settle(); X=s.x; Y=s.y; }
  if(still&&inside){ ang=angTo=52; x=3; } rest(); start(); };
addEventListener('resize', reseat);

/* ---------- 앱에서 부르는 것 ---------- */
function show(on){ save.off=!on; store(); root.hidden=!on; if(on){ root.style.visibility=''; appear(false); } else { stop(); clearTimeout(idle); q=[]; cur=null; lift=liftTo=0; cue=null; say=''; calm(); shift=0; for(const id of ['track','exampleView']){ const k=document.getElementById(id); if(k) k.style.translate=''; } } }
root.hidden=save.off;
document.body.appendChild(root);
grow(); open();
return {
  know(){ did(3); picked=true; if(inside&&!save.step){ if(!still) play([slideTo(3.6,.12,{f(){ angTo=64; },face:'happy'}), wait(.6,{face:'happy',up:2})]); } else if(!inside) go('hop'); },
  dont(){ did(3); picked=true; if(!inside) go('nod'); }, // 처음 만남에서는 busy가 이미 문 뒤로 숨겼다
  show, get on(){ return !save.off; },
  get grabbed(){ return grabbed; }, // 방금 누른 것이 점이면 버튼은 눌리지 않은 것으로 친다
  scroll(up){ // 문이 있으면 풍선 터지듯 뽁 사라졌다가 새 단어에서 뽁 생긴다
    if(save.off||root.style.visibility==='hidden'||where==='corner'&&save.step) return;
    if(up&&!picked) did(4); picked=false;
    since=performance.now(); nudged=0; lead=0; liftTo=0; cue=null; say=''; calm();
    for(const l of letters) l.tx=l.tr=0;
    const was=inside||trip&&!save.step; if(!inside&&!away&&!still) puff();
    trip=false; inside=was; clearTimeout(away); clearTimeout(idle); q=[]; cur=null; act=''; leaving=false; visits=0; doorTo=0; start();
    away=setTimeout(()=>{ away=0; const P=place(); where=P.kind;
      if(!was || still || save.step&&P.kind!=='word') return appear(false); // 끝 화면의 문은 글을 가린다
      if(firstLead(P)) return; putDoor(P); play(save.step ? [wait(.6), {d:.01,end(){ comeOut(); }}] : [wait(.6), ...PEEP[turn++%PEEP.length](), {d:.01,end:()=>rest()}]); },680);
  },
  example(on){ // 예문 화면이 열리거나 다음 예문으로 넘어갈 때 true, 닫힐 때 false
    if(on&&!exOn) did(2);
    exOn=on; root.classList.toggle('night',on); if(save.off||root.style.visibility==='hidden') return;
    clearTimeout(away); clearTimeout(idle); q=[]; cur=null; act=''; cue=null; say=''; lift=liftTo=0; calm(); for(const l of letters) l.tx=l.tr=0;
    leaving=false; doorK=doorTo=0; inside=false; trip=true; x=0; start();
    away=setTimeout(()=>{ away=0; const P=place(); where=P.kind;
      if(!on){ // 단어로 돌아오면 하던 차례를 이어 간다
        if(still) return appear(false); trip=false;
        if(save.step) return play([appearAt(settle), {d:.01,end(){ trip=false; rest(); }}]);
        putDoor(P); return play([wait(.6), {d:.01,end:()=>rest(500)}]); }
      X=P.at.x; Y=P.at.y; if(still) return start();
      const again=(el,u)=>{ if(done.has(el)) return; done.add(el); el.classList.remove('draw'); void el.offsetWidth; el.classList.add('draw'); }, done=new Set(); // 앱이 그은 형광펜을 눈이 닿을 때 한 번 더
      const part=id=>{ const el=document.getElementById(id); return [appearAt(front(el)), read(el,[...el.querySelectorAll('.hl')],again), wait(.7,{wink:[.3]})]; };
      play([...part('exEnText'), ...vanish(), ...part('exKoText')]); },460);
  },
  tap(){ did(1); if(inside) rest(5000); if(trip){ if(say){ say=''; calm(); const next=guideNext(place()); if(next) return play(next); } return rest(700); } // 단어를 눌렀으면 뜻을 가리지 않게 바로 비켜 준다
    if(!inside&&!act&&!q.length&&!cur){ sqv=still?0:3; go('tap'); } }, // 단어를 힐끔 올려다본다
  corner(rv,full){ review=!!rv; doorK=0; appear(full); }, // 테스트·복습 화면
  review(){ this.corner(true, grow()); } // 여기서 얼굴이 생기면 문을 활짝 열고 나온다
};
})();
