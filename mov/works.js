/* ─────────────────────────────────────────────────────────────
   제이픽 /mov 작업 예시 목록  (영상 바꿔 넣는 곳은 여기 한 군데)

   ■ 영상 교체: mov/assets/works/ 에 같은 이름으로 덮어 올리면 끝.
   ■ 영상 추가: 파일을 mov/assets/works/ 에 올리고 아래 목록에 한 줄 추가.
   ■ 영상 빼기: 아래 목록에서 그 줄을 지우면 페이지에서 사라짐.

   cat   : exhibit(전시용) / landing(랜딩페이지 메인영상) / sns(SNS) / ad(광고용)
   title : 카드에 보이는 이름
   note  : 작은 설명 (비율·길이 등)
   video : 영상 파일(mp4)      poster : 첫 화면 이미지(jpg)
   ratio : 화면 비율  '9/16'  '3/4'  '1/1'  '4/5'  '16/9'
   fit   : 'cover'(꽉 채움) 또는 'contain'(영상 전체를 보이게, 남는 곳은 bg 색)
   bg    : fit이 contain일 때 바탕색
   sample: true 이면 "배치 예시" 표시 (실제 납품 영상이 아닌 경우)
   ───────────────────────────────────────────────────────────── */
window.MOV_WORKS = [
  { cat:'sns',     title:'제이픽 상단 배너 · 쇼츠',     note:'9:16 · 14초 루프',            video:'mov/assets/works/banner_9x16.mp4', poster:'mov/assets/works/banner_9x16.jpg', ratio:'9/16', fit:'cover', year:2026 },
  { cat:'landing', title:'제이픽 상담페이지 메인영상',   note:'3:4 · 모바일·PC 공통',        video:'mov/assets/works/banner_3x4.mp4',  poster:'mov/assets/works/banner_3x4.jpg',  ratio:'3/4',  fit:'cover', year:2026 },
  { cat:'exhibit', title:'전시 화면 배치',               note:'16:9 LED에 세로 영상 배치',   video:'mov/assets/works/banner_9x16.mp4', poster:'mov/assets/works/banner_9x16.jpg', ratio:'16/9', fit:'contain', bg:'#121212', year:2026, sample:true },
  { cat:'ad',      title:'피드 광고 크롭',               note:'4:5 · 인스타그램 피드',       video:'mov/assets/works/banner_9x16.mp4', poster:'mov/assets/works/banner_9x16.jpg', ratio:'4/5',  fit:'cover', year:2026, sample:true }
];
