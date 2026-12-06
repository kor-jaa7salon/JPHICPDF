// 2026-12-06: 사이트 공용 상단 고정 메뉴 · 다음 방 · 푸터.
// 메뉴를 바꾸려면 아래 MENU / ORDER 만 고치면 홈 · /atelier · /mov · /logo · /agency · /weare 에 모두 반영됨.
(function(){
'use strict';
var MENU=[['/atelier','전시출력','전시월 · 포토존 · 대형 출력 · 칼선 굿즈 · 인쇄 파일'],['/mov','영상','브랜드 쇼츠 · 매장 영상 · 모션'],['/logo','로고','AI 이미지 · 로고를 쓸 수 있는 파일로'],['/agency','전담','리사이징 · 시즌 디자인 · 브랜드 가이드']];
var ORDER=[['/','홈','제이픽이 하는 일'],MENU[0],MENU[1],MENU[2],MENU[3],['/weare','회사 소개','스케치 한 장에서 현장까지 6단계']];
var path=location.pathname.replace(/\/index\.html$/,'').replace(/\/$/,'')||'/';
function cur(u){return u===path||(u!=='/'&&path.indexOf(u+'/')===0)}
var hasConsult=!!document.getElementById('consult');
var req=hasConsult?'#consult':'/#consult';

/* 상단 메뉴 */
var g=document.createElement('header');g.className='gnb';
g.innerHTML='<a class="mark" href="/">JPHIC</a><nav aria-label="주요 메뉴">'+MENU.map(function(m){return '<a href="'+m[0]+'"'+(cur(m[0])?' aria-current="page"':'')+'>'+m[1]+'</a>'}).join('')+'</nav><a class="req" href="'+req+'">의뢰</a>';
var old=document.querySelector('body > header.top, header.top');
if(old)old.replaceWith(g);else document.body.insertBefore(g,document.body.firstChild);
document.body.classList.add('has-gnb','gnb-on');

/* 내릴 때 숨고, 올릴 때 다시 */
var lastY=scrollY,tick=false;
addEventListener('scroll',function(){
  if(tick)return;tick=true;
  requestAnimationFrame(function(){
    var y=scrollY,down=y>lastY+4,up=y<lastY-4;
    if(y<80||up){g.classList.remove('hide');document.body.classList.add('gnb-on')}
    else if(down){g.classList.add('hide');document.body.classList.remove('gnb-on')}
    if(down||up)lastY=y;tick=false;
  });
},{passive:true});

/* 다음 방 */
var i=-1;ORDER.forEach(function(o,k){if(cur(o[0]))i=k});
var foot=document.querySelector('footer.foot, footer.gft');
if(i>=0){
  var n=i<ORDER.length-1?ORDER[i+1]:['/#consult','의뢰하기','만들고 싶은 걸 먼저 들려주세요'];
  var nx=document.createElement('nav');nx.className='next';nx.setAttribute('aria-label','다음 보기');
  nx.innerHTML='<small>NEXT</small><a href="'+n[0]+'"><b>'+n[1]+'</b><span>'+n[2]+'</span><i>→</i></a>';
  if(foot)foot.parentNode.insertBefore(nx,foot);else document.body.appendChild(nx);
}

/* 푸터 */
var f=document.createElement('footer');f.className='gft';
f.innerHTML='<nav aria-label="사이트 메뉴">'+ORDER.slice(1).map(function(m){return '<a href="'+m[0]+'"'+(cur(m[0])?' aria-current="page"':'')+'>'+m[1]+'</a>'}).join('')+'</nav>'+
  '<p class="contact"><a href="https://open.kakao.com/o/sLyIquni" target="_blank" rel="noopener">오픈채팅 상담 ↗</a> · <a href="mailto:jphic_cloud@naver.com">jphic_cloud@naver.com</a></p>'+
  '<p><a href="/">JPHIC UNIVERSE</a> · jphic.co.kr</p>';
if(foot)foot.replaceWith(f);else document.body.appendChild(f);
})();
