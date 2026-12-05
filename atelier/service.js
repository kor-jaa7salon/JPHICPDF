// 2026-12-06: 서비스 카테고리 페이지 공용 — 등장 효과, 작업 사례 갤러리(사진 파일이 있으면 보여주고, 없으면 자리 표시), 확대 보기.
// 사진 넣는 법: 각 페이지 폴더의 works/ 에 01.jpg, 02.jpg … 순서대로 올리면 자동으로 채워짐.
(function(){
'use strict';
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});
if(RM)document.querySelectorAll('video[autoplay]').forEach(function(v){v.removeAttribute('autoplay');v.pause()});

var lb=document.getElementById('lightbox');
if(lb)lb.addEventListener('click',function(){lb.hidden=true});

document.querySelectorAll('.works').forEach(function(g){
  var dir=g.dataset.dir,n=+g.dataset.count||6,ratio=g.dataset.ratio||'1:1',p=ratio.split(':');
  g.style.setProperty('--r',(+p[0])/(+p[1]));
  var caps=(g.dataset.caps||'').split('|');
  for(var i=1;i<=n;i++){
    var no=(i<10?'0':'')+i;
    var f=document.createElement('figure');
    var ph=document.createElement('div');ph.className='ph';
    ph.innerHTML='<span class="lab"><b>'+no+'</b>'+ratio+'<br>사진 자리</span>';
    var img=new Image();img.alt=caps[i-1]||'작업 사례 '+no;img.loading='lazy';img.decoding='async';
    img.onload=function(){this.parentNode.classList.add('on')};
    img.onerror=function(){this.remove()};
    img.onclick=function(){if(lb){lb.querySelector('img').src=this.src;lb.hidden=false}};
    ph.appendChild(img);img.src=dir+'/'+no+'.jpg';f.appendChild(ph);
    if(caps[i-1]){var c=document.createElement('figcaption');c.textContent=caps[i-1];f.appendChild(c)}
    g.appendChild(f);
  }
});
})();
