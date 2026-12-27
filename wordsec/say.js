/* 누른 버튼 바로 위에 세콩이가 뽁 나타나 말풍선으로 알려 준다. 첫 화면(링크 복사)과 복습 화면(카톡 복사)이 함께 쓴다.
   모양은 dot.js 의 손 드는 세콩이, 손가락은 V */
function sayAt(btn, msg, ms=2200){
  if(!document.getElementById('sayCss')) document.head.insertAdjacentHTML('beforeend', `<style id="sayCss">
#say{position:fixed; z-index:60; width:0; pointer-events:none; transform-origin:0 100%;}
#say.on{animation:sayPop .32s cubic-bezier(.34,1.56,.5,1);}
#say svg{position:absolute; left:-15px; bottom:-1px; overflow:visible; filter:drop-shadow(0 0 1px rgba(255,255,255,.9));} /* 흰 테는 어두운 복습 화면에서 까만 세콩이가 묻히지 않게 */
#say p{position:absolute; bottom:23px; right:var(--right); padding:6px 11px; border-radius:11px; background:#f8dc8c; color:#161616; font-size:13px; font-weight:800; white-space:nowrap; box-shadow:0 3px 10px rgba(0,0,0,.12);}
#say::after{content:''; position:absolute; left:-5px; bottom:18px; border:5px solid transparent; border-top-color:#f8dc8c; border-bottom:0;}
#say:not(.on) > *, #say:not(.on)::after{display:none;}
#say.solo svg{display:none;} /* 세콩이를 꺼 둔 사람에게는 말풍선만 */
@keyframes sayPop{from{transform:scale(.2);}}
@media (prefers-reduced-motion:reduce){#say.on{animation:none;}}
</style>`);
  if(!document.getElementById('say')) document.body.insertAdjacentHTML('beforeend', `<div id="say">
  <svg width="32" height="20" viewBox="-13 -16.6 27.8 17.4" aria-hidden="true"><defs><radialGradient id="sayBall" cx=".36" cy=".26" r=".8"><stop offset="0" stop-color="#6d6a66"/><stop offset=".42" stop-color="#161616"/><stop offset="1" stop-color="#0c0c0c"/></radialGradient></defs>
    <path fill="url(#sayBall)" d="M-0.3 0.3Q-0.6 0.3 -1.0 0.3Q-1.3 0.3 -1.7 0.2Q-2.0 0.1 -2.3 0.1Q-2.7 0.2 -3.0 0.0Q-3.3 -0.2 -3.6 -0.4Q-3.8 -0.7 -4.1 -0.8Q-4.4 -1.0 -4.8 -1.1Q-5.1 -1.2 -5.4 -1.5Q-5.6 -1.7 -5.8 -2.0Q-5.9 -2.4 -6.1 -2.7Q-6.2 -3.0 -6.5 -3.3Q-6.7 -3.5 -6.9 -3.8Q-7.1 -4.1 -7.2 -4.5Q-7.2 -4.8 -7.3 -5.2Q-7.4 -5.5 -7.5 -5.9Q-7.7 -6.2 -7.6 -6.6Q-7.5 -6.9 -7.4 -7.3Q-7.3 -7.6 -7.0 -7.9Q-6.7 -8.2 -6.6 -8.5Q-6.5 -8.8 -6.4 -9.2Q-6.3 -9.5 -6.2 -9.8Q-6.0 -10.1 -5.8 -10.4Q-5.6 -10.7 -5.3 -10.9Q-5.0 -11.1 -4.8 -11.3Q-4.5 -11.6 -4.2 -11.8Q-4.0 -12.0 -3.6 -12.1Q-3.3 -12.3 -3.0 -12.4Q-2.7 -12.6 -2.3 -12.7Q-2.0 -12.8 -1.7 -13.0Q-1.4 -13.1 -1.0 -13.1Q-0.6 -13.0 -0.3 -12.9Q0.0 -12.8 0.3 -12.7Q0.6 -12.7 1.0 -12.7Q1.3 -12.7 1.6 -12.6Q2.0 -12.6 2.3 -12.5Q2.6 -12.4 2.9 -12.3Q3.3 -12.2 3.6 -12.2Q4.0 -12.1 4.3 -11.9Q4.6 -11.7 4.8 -11.4Q5.0 -11.1 5.3 -10.9Q5.6 -10.6 6.0 -10.6Q6.4 -10.5 7.0 -10.4Q7.5 -10.4 8.3 -10.1Q9.0 -9.9 9.8 -9.6Q10.5 -9.3 10.7 -8.8Q11.0 -8.4 10.7 -7.8Q10.4 -7.3 9.7 -6.9Q9.0 -6.5 8.5 -6.1Q8.0 -5.6 7.7 -5.2Q7.4 -4.8 7.4 -4.4Q7.4 -4.0 7.2 -3.7Q7.0 -3.4 6.8 -3.1Q6.5 -2.8 6.3 -2.6Q6.0 -2.3 5.8 -2.0Q5.5 -1.8 5.3 -1.5Q5.1 -1.3 4.8 -1.1Q4.4 -0.9 4.1 -0.8Q3.8 -0.6 3.6 -0.4Q3.3 -0.2 3.0 -0.1Q2.7 0.0 2.3 -0.1Q2.0 -0.2 1.6 -0.2Q1.3 -0.3 1.0 -0.1Q0.6 -0.0 0.3 0.1Q0.0 0.2 -0.3 0.3Z"/>
    <ellipse fill="#fff" opacity=".5" transform="translate(-2 -10.4) rotate(-28)" rx="1.8" ry=".7"/><g fill="#F3F1ED"><ellipse cx="-1.2" cy="-7" rx="1.3" ry="2"/><ellipse cx="3.8" cy="-7" rx="1.3" ry="2"/></g>
    <path d="M9.4 -12.5L10.2 -8.8L12.3 -11.9" fill="none" stroke="#161616" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
  <p role="status"></p>
</div>`);
  const el=document.getElementById('say'), p=el.lastElementChild, r=btn.getBoundingClientRect(), x=r.left+r.width/2;
  let off=false; try{ off=!!JSON.parse(localStorage.getItem('wordsec_dot'))?.off; }catch(e){}
  el.classList.toggle('solo', off); el.classList.remove('on');
  p.textContent=msg; el.style.left=x+'px'; el.style.top=r.top+'px';
  void el.offsetWidth; el.classList.add('on');
  const edge=Math.min(innerWidth, innerWidth/2+240)-10; // 앱 칸 오른쪽 끝을 넘지 않게
  p.style.setProperty('--right', Math.max(-p.offsetWidth/2, x-edge)+'px');
  clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove('on'), ms);
}
/* 글을 복사하고, 폰에서는 보낼 앱을 고르는 공유 화면도 연다. 공유 화면이 없는 곳(PC, 일부 인앱 브라우저)에서는 복사만 한다 */
function copyAndShare(btn, text, okMsg, data){
  const sheet = navigator.share && matchMedia('(pointer:coarse)').matches;
  const done = ok=>{
    if(ok) sayAt(btn, okMsg, 3000);
    else if(!sheet) sayAt(btn, '복사가 안 됐어요. 다시 눌러 주세요', 3500); // 공유 화면이 열렸으면 그쪽으로 보내면 된다
  };
  const fallback = ()=>{ // 인앱 브라우저가 클립보드를 막을 때
    const ta=document.createElement('textarea'); ta.value=text; ta.style.cssText='position:fixed;top:0;opacity:0;';
    document.body.appendChild(ta); ta.select();
    const ok=document.execCommand('copy'); ta.remove(); done(ok);
  };
  if(navigator.clipboard) navigator.clipboard.writeText(text).then(()=>done(true), fallback); else fallback();
  if(sheet) navigator.share(data).catch(()=>{});
}
