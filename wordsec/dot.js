/* 점 캐릭터 세콩이 1차: 처음 만남 → 얼굴 익힘. 그림·소리 파일 없이 SVG와 코드로만 그린다.
   - 처음 만남: 단어 밑 가운데의 문을 조금만 열고, 수줍어서 뒤에서 나올랑 말랑 빼꼼거린다. 아직 버튼 쪽으로는 안 나온다.
   - 얼굴 익힘: 문을 활짝 열고 나오면 문은 사라진다. 공부하는 동안은 몰라요/알아요 버튼에서 글자를 갖고 논다(SKITS).
     손을 안 대고 PLAYS번 놀고 나면 문이 다시 생기고, 조금 열어 둔 채 숨어 빼꼼거린다. 손을 대면 다시 나온다.
   - 손을 대면 하던 것을 멈춘다. 단어 가까이로는 가지 않는다.
   - 보이는 버튼이 늘 먼저. 점은 버튼 테두리 밖에 있는 몸을 바로 눌렀을 때만 반응한다.
   - 가만히 있을 때는 화면을 다시 그리지 않는다(눈 깜빡일 때만 잠깐).
   - 앱이 이미 누를 때마다 진동하므로 점은 진동 없이 작은 소리만, 그것도 점을 직접 눌렀을 때만 낸다. */
window.Dot = (()=>{
const KEY='wordsec_dot', GROW_MS=3*60*1000, GAP_MS=20*1000; // 실제 공부 3분이면 얼굴이 생긴다. 20초 넘게 손을 안 대면 그 뒤는 안 센다
const IDLE_MS=3000, AGAIN_MS=6500, PLAYS=2, PEEKS=4; // 손을 안 댄 뒤 첫 놀이까지, 놀이 사이, 숨기 전 놀이 횟수, 문 뒤에서 빼꼼 횟수(그 뒤로는 조용히)
const BOX=120, HOME={x:60,y:84}, N=64, TAU=Math.PI*2, still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let save={ms:0,step:0,off:false};
try{ Object.assign(save, JSON.parse(localStorage.getItem(KEY))||{}); }catch(e){}
const store=()=>{ try{ localStorage.setItem(KEY, JSON.stringify(save)); }catch(e){} };

const root=document.createElement('div'); root.id='dot'; root.setAttribute('aria-hidden','true');
root.innerHTML=`<svg width="${BOX}" height="${BOX}" viewBox="0 0 ${BOX} ${BOX}"><defs>
<radialGradient id="dotBall" cx=".36" cy=".26" r=".8"><stop offset="0" stop-color="var(--hi)"/><stop offset=".42" stop-color="var(--body)"/><stop offset="1" stop-color="var(--lo)"/></radialGradient>
<radialGradient id="dotShade"><stop offset="0" stop-color="var(--sh)" stop-opacity=".6"/><stop offset=".45" stop-color="var(--sh)" stop-opacity=".3"/><stop offset="1" stop-color="var(--sh)" stop-opacity="0"/></radialGradient><clipPath id="dotDoorway"><path d="M51 84V69a9 9 0 0 1 18 0V84Z"/></clipPath></defs>
<g style="display:none"><ellipse cx="60" cy="85" rx="15" ry="3" fill="url(#dotShade)"/><path d="M51 84V69a9 9 0 0 1 18 0V84Z" fill="var(--door)"/></g>
<g><g><ellipse fill="url(#dotShade)" cy=".3"/><g><path fill="url(#dotBall)"/><ellipse fill="#fff" opacity=".5"/><g></g></g><g></g></g></g><g style="display:none"><path fill="var(--leaf)"/><circle r="1" fill="var(--body)"/></g><g stroke="var(--body)" stroke-width="1.5" stroke-linecap="round"></g></svg>`;
const [door,room,leafEl,popEl]=root.querySelectorAll('svg > g'), svg=root.firstElementChild, actor=room.firstElementChild, [floor,meEl,fx]=actor.children, [body,gloss,faceEl]=meEl.children;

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
  face:(t,w)=>polar(7.2,6.96,a=>1+.03*Math.cos(2*a)+(w?.55*bump(a,-.45+.32*Math.sin(t*13),.25):.06*bump(a,-.3,.4)),.9)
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
  {amp:.3, r:6.8, shape:()=>SHAPE.face(t,act==='wave'), face:a=>act==='born'&&a<.25?'':eyes(mood(a),.72,-7.76,2.48,2), poke:'wave'}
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
let pop=null;            // 뽁 하고 퍼지는 짧은 선
let leaving=false, away=0, opening=0;
let q=[], cur=null, c0=0, idle=0, visits=0, turn=0, side=1, where='', review=false, grabbed=false;
function go(n){ if(save.off) return; act=n; a0=t; start(); }
function start(){ if(!raf && !save.off && !document.hidden){ clearTimeout(timer); last=performance.now(); raf=requestAnimationFrame(frame); } }
function stop(){ cancelAnimationFrame(raf); raf=0; clearTimeout(timer); }
const mix=(a,b,u)=>a+(b-a)*(u=Math.max(0,Math.min(1,u)))*u*(3-2*u);

/* ---------- 있을 자리: 단어 화면은 버튼 위, 끝 화면은 시작 버튼 위, 나머지는 왼쪽 아래 구석 ---------- */
function place(){
  const shy=!save.step, slide=document.querySelector('.slide.enter'), word=slide&&slide.querySelector('.picks');
  if(word){ const [no,yes]=[...word.querySelectorAll('.pick')].map(b=>({b,r:b.firstElementChild.getBoundingClientRect()})); return {kind:'word', no, yes, pill:side>0?yes:no}; }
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
    face=cur.face||'open'; [lookX,lookY]=cur.look||[0,0]; tilt=cur.tilt||0;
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
/* ---------- 문 이야기 ---------- */
const BEHIND=()=>-3.2; // 조금 열린 문짝 뒤에 숨는 자리
const slide=(to,d,o={})=>{ let from; return wait(d,{...o, f(){ from=x; o.f&&o.f(); }, each(u){ x=mix(from,to,u); }}); };
const openTo=(deg,d,o={})=>wait(d,{f(){ angTo=deg; },...o});
function putDoor(P,k=0){ const d=doorAt(P); DX=X=d.x; DY=Y=d.y; x=BEHIND(); h=0; inside=true; doorK=k; doorTo=1; ang=angTo=k?42:0; }
const PEEP=[
  ()=>[openTo(64,.3), slide(3.7,.35,{look:[1,0],tilt:5}), wait(1.2,{look:[1,0],tilt:5,wink:[.3,.8]}), slide(BEHIND(),.16), openTo(42,.6)],
  ()=>[openTo(58,.25), slide(1.2,.3,{look:[1,0]}), wait(.35,{look:[1,0]}), slide(BEHIND(),.14), wait(.45), slide(3.7,.35,{look:[0,-1.1],tilt:5}), wait(1.1,{look:[0,-1.1],tilt:5,wink:[.3,.52]}), slide(BEHIND(),.16), openTo(42,.5)],
  ()=>[openTo(84,.4), slide(1.5,.45,{look:[-1,.4]}), wait(.4,{look:[-1,.4]}), slide(4,.3,{look:[1,.4]}), wait(.35,{look:[1,.4]}), wait(.3,{face:'wide',wink:[.02]}), slide(BEHIND(),.13,{face:'wide'}), openTo(12,.7), openTo(42,.4)] // 나올랑 말랑
];
function comeOut(quick){ // 문을 활짝 열고 나온다. 나오면 문은 사라진다
  const P=place(), s=seat(P); leaving=true; if(P.kind==='word') side=1; const to=P.kind==='word'?seat():s;
  play([openTo(112,quick?.28:.5), slide(0,.2), ...(quick?[]:[wait(.35,{face:'happy',up:4})]), wait(.05,{end(){ inside=false; }}),
    hop(to.x,to.y,.46,12), wait(.3,{f(){ angTo=0; }}), wait(.45,{f(){ doorTo=0; },wink:[.15]}), ...(quick?[]:[wait(.6,{face:'happy'})]), {d:.01,end(){ leaving=false; rest(); }}]);
}
function goHide(P){ // 문이 다시 생기고, 들어가서 조금 열어 둔 채 숨는다
  const d=doorAt(P);
  return [wait(.45,{f(){ DX=d.x; DY=d.y; doorK=0; doorTo=1; ang=angTo=0; },look:[side>0?-1:1,0]}), openTo(112,.35,{look:[side>0?-1:1,0]}), hop(d.x,d.y,.46,12,{end(){ inside=true; }}),
    wait(.3,{look:[0,.6]}), slide(BEHIND(),.22,{f(){ angTo=42; }}), wait(.3)];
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
  visits++;
  if(still){ play([wait(1.4,{look:[0,-1],wink:[.4,.8]})]); return rest(); }
  if(inside) return play([...PEEP[turn++%PEEP.length](), {d:.01,end:()=>rest()}]);
  if(visits>PLAYS) return play([...goHide(P), {d:.01,end(){ visits=1; rest(); }}]);
  let list; for(let n=0;n<SKITS.length&&!list;n++) list=SKITS[turn++%SKITS.length](P);
  if(list) play([...list,{d:.01,end:()=>rest()}]);
}
function busy(){ // 손을 대면 하던 것을 멈춘다
  visits=0; for(const l of letters) l.tx=l.tr=0;
  if(leaving || away) return;
  if(inside){
    if(!save.step) play([slide(BEHIND(),.14,{f(){ angTo=42; }}), wait(.1)]); // 수줍어서 쏙
    else return comeOut(true);
  } else if(q.length||cur){ q=[]; cur=null; x=0; doorTo=0; const s=settle(); play(Math.hypot(s.x-X,s.y-Y)>1?[hop(s.x,s.y,.32,8)]:[]); }
  rest(); start();
}
function appear(full){ // 지금 화면에 맞게 등장
  clearTimeout(idle); clearTimeout(opening); clearTimeout(away); away=0; q=[]; cur=null; act=''; leaving=false; visits=0;
  const P=place(); where=P.kind;
  if(!save.step){
    putDoor(P); if(still){ doorK=1; ang=angTo=52; x=3; start(); return; }
    return play([wait(.4), ...(full?[wait(.5), openTo(42,.6), ...PEEP[0](), wait(.6), ...PEEP[2]()]:[openTo(42,.4)]), {d:.01,end:()=>rest()}]);
  }
  if(full && !still){ putDoor(P); return play([wait(.75), {d:.01,end(){ comeOut(); }}]); }
  inside=false; x=0; doorK=doorTo=0; const s=seat(P); X=s.x; Y=s.y; if(!still) sqv=-6; go('born'); rest();
}
function open(){ // 사용법 창이 떠 있으면 닫힐 때까지 기다린다
  if(save.off) return;
  const g=document.getElementById('guide'), wait0=()=>{ if(g && !g.classList.contains('guide-hidden') || !document.querySelector('.slide.enter')) return opening=setTimeout(wait0,200);
    let told=false; try{ told=sessionStorage.getItem('wordsec_dot_story'); sessionStorage.setItem('wordsec_dot_story','1'); }catch(e){}
    root.style.visibility=''; appear(!told && place().kind==='word'); };
  root.style.visibility='hidden'; clearTimeout(opening); opening=setTimeout(wait0,300);
}
function frame(now){
  const dt=Math.max(.001,Math.min(.033,(now-last)/1000)); last=now; t+=dt;
  const S=STEPS[save.step]; let a=t-a0;
  if(act && a>DUR[act]) act='';
  h=0; face='open'; tilt=lookX=lookY=0;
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
  if(!acting && !ringing && doorK===doorTo && ang===angTo && !pop && !act && !parts.length && t>flinch && t>blink && move<.4 && Math.abs(sqv)<.02 && Math.abs(rot)<.2){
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
  set(actor,{transform:`translate(${(HOME.x+x).toFixed(2)} ${HOME.y})`});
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
document.addEventListener('visibilitychange', ()=>{ if(document.hidden) stop(); else { touched=Date.now(); busy(); } });
const reseat=()=>{ // 화면 크기가 바뀌면 소리 없이 새 자리로
  if(root.style.visibility==='hidden' || away) return; q=[]; cur=null; leaving=false;
  if(inside) putDoor(place(),1); else { x=0; doorTo=0; const s=settle(); X=s.x; Y=s.y; }
  if(still&&inside){ ang=angTo=52; x=3; } rest(); start(); };
addEventListener('resize', reseat);

/* ---------- 앱에서 부르는 것 ---------- */
function show(on){ save.off=!on; store(); root.hidden=!on; if(on){ root.style.visibility=''; appear(false); } else { stop(); clearTimeout(idle); q=[]; cur=null; } }
root.hidden=save.off;
document.body.appendChild(root);
grow(); open();
return {
  know(){ if(inside&&!save.step){ if(!still) play([slide(3.6,.12,{f(){ angTo=64; },face:'happy'}), wait(.6,{face:'happy',up:2})]); } else if(!inside) go('hop'); },
  dont(){ if(!inside) go('nod'); }, // 처음 만남에서는 busy가 이미 문 뒤로 숨겼다
  show, get on(){ return !save.off; },
  get grabbed(){ return grabbed; }, // 방금 누른 것이 점이면 버튼은 눌리지 않은 것으로 친다
  scroll(up){ // 문이 있으면 풍선 터지듯 뽁 사라졌다가 새 단어에서 뽁 생기고, 버튼 위에 있으면 살짝 떠 있다가 새 버튼에 내려앉는다
    if(save.off||root.style.visibility==='hidden'||where==='corner'&&save.step) return;
    if(inside||leaving||doorK||away){
      const was=inside; clearTimeout(away); clearTimeout(idle); q=[]; cur=null; act=''; leaving=false; visits=0; doorTo=0; start();
      away=setTimeout(()=>{ away=0; const P=place(); where=P.kind;
        if(!was || still) return appear(false);
        putDoor(P); play(save.step ? [wait(.6), {d:.01,end(){ comeOut(); }}] : [wait(.6), ...PEEP[turn++%PEEP.length](), {d:.01,end:()=>rest()}]); },680);
      return; }
    busy(); q=[]; cur=null; act=''; if(still) return;
    play([{...hop(X,Y,.64,16), look:[0,up?1:-1]}, {d:.05,end(){ const n=settle(); if(Math.hypot(n.x-X,n.y-Y)>1) q.unshift(hop(n.x,n.y,.4,12)); }}]);
  },
  tap(){ if(!inside&&!act&&!q.length&&!cur){ sqv=still?0:3; go('tap'); } }, // 단어를 힐끔 올려다본다
  corner(rv,full){ review=!!rv; doorK=0; appear(full); }, // 테스트·복습 화면
  review(){ this.corner(true, grow()); } // 여기서 얼굴이 생기면 문을 활짝 열고 나온다
};
})();
