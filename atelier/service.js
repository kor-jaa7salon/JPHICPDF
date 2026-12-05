// 2026-12-06: 서비스 카테고리 페이지 공용
// - 등장 효과(.reveal)
// - 입체 레이어 무대(.solve): 스크롤로 해결 단계를 지날 때마다 레이어가 한 겹씩 떠오름
// - 작업 사례 갤러리(.works): data-dir이 있으면 works/01.jpg… 사진을 찾아 보여주고, 없으면 자리 표시. 가볍게 톡 등장.
(function(){
'use strict';
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});
if(RM)document.querySelectorAll('video[autoplay]').forEach(function(v){v.removeAttribute('autoplay');v.pause()});

/* ── 글자 하이라이트: 화면에 들어오는 즉시 시작 ── */
if(!RM){var ho=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('run',e.isIntersecting)})},{threshold:0});
document.querySelectorAll('.hl').forEach(function(el){ho.observe(el)});}

/* ── 입체 레이어 무대 ── */
document.querySelectorAll('.solve').forEach(function(wrap){
  var stage=wrap.querySelector('.stage'),
      layers=[].slice.call(stage.querySelectorAll('.L')),
      steps=[].slice.call(wrap.querySelectorAll('.st')),
      cap=stage.querySelector('.stage-cap'),
      stack=stage.querySelector('.stack'),prism=stage.querySelector('.prism'),
      faces=prism?[].slice.call(prism.querySelectorAll('.face')):[],
      first=+(stage.dataset.first||0);
  function capUp(k){
    if(cap){
      var s=steps.filter(function(x){return +x.dataset.step===k})[0];
      cap.innerHTML=s?'<b>'+s.querySelector('.n').textContent+'</b>'+s.querySelector('.t').textContent:(cap.dataset.idle||'');
    }
  }
  function set(k){
    steps.forEach(function(s){s.classList.toggle('on',+s.dataset.step===k)});
    if(prism){
      prism.style.setProperty('--tz',(prism.offsetWidth*.2887)+'px');
      var turn=Math.max(k,1)-1;
      prism.style.transform='translateZ('+(-prism.offsetWidth*.2887)+'px) rotateX(-8deg) rotateY('+(k?-turn*120-16:-24)+'deg)';
      faces.forEach(function(f,i){f.classList.toggle('act',k>0&&i===turn)});
      capUp(k);return;
    }
    var lifted=k>first,gap=stack.offsetWidth*(+stage.dataset.gap||.3);
    stage.classList.toggle('lifted',lifted);
    layers.forEach(function(L){
      var l=+L.dataset.l,show=l<=Math.max(k,first),op=0;
      if(show)op=(!lifted||l===k||L.classList.contains('ground'))?1:.55;
      L.style.opacity=op;
      L.style.transform='translateZ('+(lifted?(show?l*gap:l*gap+80):0)+'px)';
      L.classList.toggle('act',lifted&&l===k);
      [].forEach.call(L.querySelectorAll('video'),function(v){
        if(RM)return;
        if(show&&(l===k||!lifted))v.play().catch(function(){});else v.pause();
      });
    });
    capUp(k);
  }
  set(first);
  var so=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting)set(+e.target.dataset.step)});
  },{rootMargin:'-66% 0px -33% 0px'});
  steps.forEach(function(s){so.observe(s)});
  // 무대 위쪽(제목)이 다시 보이면 처음 상태로
  var head=wrap.parentNode.querySelector('h2');
  if(head)new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)set(first)})},{rootMargin:'0px 0px -55% 0px'}).observe(head);
});

/* ── 확대 보기 ── */
var lb=document.getElementById('lightbox');
if(lb)lb.addEventListener('click',function(){lb.hidden=true});
function zoom(){if(lb){lb.querySelector('img').src=this.currentSrc||this.src;lb.hidden=false}}

/* ── 작업 사례 ── */
var po=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('pop');po.unobserve(e.target)}})},{threshold:.1});
document.querySelectorAll('.works').forEach(function(g){
  var ratio=g.dataset.ratio||'1:1',p=ratio.split(':');
  g.style.setProperty('--r',(+p[0])/(+p[1]));
  if(g.dataset.dir){
    var dir=g.dataset.dir,n=+g.dataset.count||6,caps=(g.dataset.caps||'').split('|');
    for(var i=1;i<=n;i++){
      var no=(i<10?'0':'')+i,f=document.createElement('figure'),ph=document.createElement('div');
      ph.className='ph';ph.innerHTML='<span class="lab"><b>'+no+'</b>'+ratio+'<br>사진 자리</span>';
      var img=new Image();img.alt=caps[i-1]||'작업 사례 '+no;img.loading='lazy';img.decoding='async';
      img.onload=function(){this.closest('.ph').classList.add('on')};
      img.onerror=function(){this.remove()};
      ph.appendChild(img);img.src=dir+'/'+no+'.jpg';f.appendChild(ph);
      if(caps[i-1]){var c=document.createElement('figcaption');c.textContent=caps[i-1];f.appendChild(c)}
      g.appendChild(f);
    }
  }
  [].forEach.call(g.querySelectorAll('figure'),function(f,i){
    f.style.setProperty('--i',i);
    var ph=f.querySelector('.ph'),im=ph.querySelector('img');
    var pr=document.createElement('div');pr.className='print';ph.appendChild(pr);
    if(im){pr.appendChild(im);im.style.cursor='zoom-in';im.addEventListener('click',zoom)}
    ['tl','tr','bl','br'].forEach(function(c){var x=document.createElement('i');x.className='crop '+c;ph.appendChild(x)});
  });
  po.observe(g);
});
})();
