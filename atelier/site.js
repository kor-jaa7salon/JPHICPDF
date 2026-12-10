// 2026-12-06: 사이트 공용 상단 고정 메뉴 · 다음 방 · 푸터.
// 메뉴를 바꾸려면 아래 MENU / ORDER 만 고치면 /atelier(빵 메인) · /atelier/ai · /mov · /logo · /atelier/agency · /weare 에 모두 반영됨.
// 2026-12-09: / 와 /agency 는 다크 광고 페이지(이 메뉴를 쓰지 않음). 빵 메인은 /atelier, 예전 /atelier는 /atelier/ai, 빵 전담은 /atelier/agency.
(function(){
'use strict';
var MENU=[['/atelier/ai','전시출력','전시월 · 포토존 · 대형 출력 · 칼선 굿즈 · 인쇄 파일'],['/mov','영상','브랜드 쇼츠 · 매장 영상 · 모션'],['/logo','로고','AI 이미지 · 로고를 쓸 수 있는 파일로'],['/atelier/agency','전담','리사이징 · 시즌 디자인 · 브랜드 가이드']];
var MORE=[['case','Case Study','작업으로 보는 제이픽'],['process','Process','상담부터 출고까지'],['consult','상담챗','로그인 없이 2분'],['file','참고파일 공유','카카오톡 · 이메일 · 구글드라이브'],['faq','FAQ','자주 묻는 질문']];
var ORDER=[['/atelier','홈','제이픽이 하는 일'],MENU[0],MENU[1],MENU[2],MENU[3],['/weare','회사 소개','스케치 한 장에서 최종 파일까지 6단계']];
var path=location.pathname.replace(/\/index\.html$/,'').replace(/\/$/,'')||'/';
function cur(u){return u===path||(u!=='/'&&path.indexOf(u+'/')===0)}
var hasConsult=!!document.getElementById('consult');
var req=hasConsult?'#consult':'/atelier#consult';

/* 상단 메뉴 */
var g=document.createElement('header');g.className='gnb';
function anchor(id){return document.getElementById(id)?'#'+id:'/atelier#'+id}
g.innerHTML='<a class="mark" href="/atelier">JPHIC</a><nav aria-label="주요 메뉴">'+MENU.map(function(m){return '<a href="'+m[0]+'"'+(cur(m[0])?' aria-current="page"':'')+'>'+m[1]+'</a>'}).join('')+'</nav>'+
  '<a class="req" href="'+req+'"><span class="l">제작</span>상담</a>'+
  '<button class="burger" type="button" aria-label="메뉴 더 보기" aria-expanded="false" aria-controls="gnbMore"><i></i><i></i></button>'+
  '<div class="more" id="gnbMore" hidden><ol>'+MORE.map(function(m){return '<li><a href="'+anchor(m[0])+'"><b>'+m[1]+'</b><span>'+m[2]+'</span></a></li>'}).join('')+'</ol></div>';
var old=document.querySelector('body > header.top, header.top');
if(old)old.replaceWith(g);else document.body.insertBefore(g,document.body.firstChild);
document.body.classList.add('has-gnb','gnb-on');

/* 햄버거: 홈 안의 Case Study · Process · 상담챗 · 참고파일 공유 · FAQ */
var bt=g.querySelector('.burger'),more=g.querySelector('.more');
function openMore(on){more.hidden=!on;bt.setAttribute('aria-expanded',on);g.classList.toggle('open',on)}
bt.addEventListener('click',function(e){e.stopPropagation();openMore(more.hidden)});
more.addEventListener('click',function(e){if(e.target.closest('a'))openMore(false)});
document.addEventListener('click',function(e){if(!more.hidden&&!g.contains(e.target))openMore(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape')openMore(false)});

/* 내릴 때 숨고, 올릴 때 다시 */
var lastY=scrollY,tick=false;
addEventListener('scroll',function(){
  if(tick)return;tick=true;
  requestAnimationFrame(function(){
    var y=scrollY,down=y>lastY+4,up=y<lastY-4;
    if(g.classList.contains('open')){tick=false;return}
    if(y<80||up){g.classList.remove('hide');document.body.classList.add('gnb-on')}
    else if(down){g.classList.add('hide');document.body.classList.remove('gnb-on')}
    if(down||up)lastY=y;tick=false;
  });
},{passive:true});

/* 오른쪽 아래(스크롤바 옆) 떠 있는 바로가기: 제작상담 · 오픈챗 · TOP */
var d=document.createElement('div');d.className='dock';d.setAttribute('aria-label','바로가기');
d.innerHTML='<a class="ask" href="'+req+'" aria-label="제작상담"><svg viewBox="0 0 24 24"><path d="M5 4h14v12H9l-4 4z"/><path d="M9 9h6M9 12h4"/></svg><small>제작상담</small></a>'+
  '<a href="https://open.kakao.com/o/sLyIquni" target="_blank" rel="noopener" aria-label="카카오톡 오픈채팅 상담"><svg viewBox="0 0 24 24"><path d="M12 4C7 4 3 7.2 3 11.1c0 2.5 1.6 4.6 4 5.9L6.2 20l3.6-2.3c.7.1 1.4.2 2.2.2 5 0 9-3.2 9-7.1S17 4 12 4z"/></svg><small>오픈챗</small></a>'+
  '<button class="top" type="button" aria-label="맨 위로"><svg viewBox="0 0 24 24"><path d="M6 14l6-6 6 6"/></svg><small>TOP</small></button>';
document.body.appendChild(d);
d.querySelector('.top').addEventListener('click',function(){scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
addEventListener('scroll',function(){d.classList.toggle('scrolled',scrollY>innerHeight*.8)},{passive:true});

/* 다음 방 */
var i=-1;ORDER.forEach(function(o,k){if(cur(o[0]))i=k});
var foot=document.querySelector('footer.foot, footer.gft');
if(i>=0){
  var n=i<ORDER.length-1?ORDER[i+1]:['/atelier#consult','제작상담','만들고 싶은 걸 먼저 들려주세요'];
  var nx=document.createElement('nav');nx.className='next';nx.setAttribute('aria-label','다음 보기');
  nx.innerHTML='<small>NEXT</small><a href="'+n[0]+'"><b>'+n[1]+'</b><span>'+n[2]+'</span><i>→</i></a>';
  if(foot)foot.parentNode.insertBefore(nx,foot);else document.body.appendChild(nx);
}

/* 푸터 */
var f=document.createElement('footer');f.className='gft';
f.innerHTML='<nav aria-label="사이트 메뉴">'+ORDER.slice(1).map(function(m){return '<a href="'+m[0]+'"'+(cur(m[0])?' aria-current="page"':'')+'>'+m[1]+'</a>'}).join('')+'</nav>'+
  '<p class="contact"><a href="https://open.kakao.com/o/sLyIquni" target="_blank" rel="noopener">오픈채팅 상담 ↗</a> · <a href="mailto:jphic_cloud@naver.com">jphic_cloud@naver.com</a></p>'+
  '<p><a href="/atelier">JPHIC UNIVERSE</a> · jphic.co.kr</p>';
if(foot)foot.replaceWith(f);else document.body.appendChild(f);
})();
