"""서비스 카테고리 페이지 5개를 아틀리에 스타일로 생성 (일회성 스크립트, 저장소 밖)."""
import html, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
E = html.escape

GA = '''<script async src="https://www.googletagmanager.com/gtag/js?id=G-06LPWZ6RLL"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-06LPWZ6RLL');</script>'''

NAV = [('/atelier', 'Atelier'), ('/mov', 'Moving'), ('/core', 'Core'), ('/logo', 'Logo'), ('/pdf', 'PDF'),
       ('/motion', 'Motion'), ('/agency', 'Agency'), ('/weare', 'Process')]

DIAGRAM = '''    <figure class="reveal">
      <div class="dia">
        <div>
          <svg viewBox="0 0 120 120" role="img" aria-label="작은 이미지를 그대로 확대해 계단처럼 보이는 원"><g fill="#CFCCC5"><rect x="40" y="10" width="40" height="10"/><rect x="25" y="20" width="70" height="10"/><rect x="15" y="30" width="90" height="15"/><rect x="10" y="45" width="100" height="30"/><rect x="15" y="75" width="90" height="15"/><rect x="25" y="90" width="70" height="10"/><rect x="40" y="100" width="40" height="10"/></g></svg>
          <figcaption>픽셀 이미지 (JPG·PNG)</figcaption>
        </div>
        <span class="arr" aria-hidden="true">→</span>
        <div>
          <svg viewBox="0 0 120 120" role="img" aria-label="점과 선으로 다시 그린 벡터 원"><circle cx="60" cy="60" r="50" fill="none" stroke="#1B1B1B" stroke-width="1.5"/><g fill="#FFFFFF" stroke="#E4007F" stroke-width="1.5"><rect x="56" y="6" width="8" height="8"/><rect x="106" y="56" width="8" height="8"/><rect x="56" y="106" width="8" height="8"/><rect x="6" y="56" width="8" height="8"/></g></svg>
          <figcaption>벡터 파일 (AI·SVG)</figcaption>
        </div>
      </div>
      <p class="fine">이해를 돕는 도식이며 실제 작업 결과물이 아닙니다.</p>
    </figure>
'''

PAGES = [
  dict(slug='core', tag='Core', eyebrow='JPHIC CORE',
       title='제이픽 JPHIC CORE — AI·캔바 초안을 디자이너 손으로 다듬기',
       desc='캔바·미드저니로 뽑은 이미지와 로고를 프롬프트 교정과 디테일 리터칭으로 쓸 수 있는 예쁜 초안으로 다듬는 제이픽 코어.',
       h1='AI로 뽑은 초안,<br>디자이너 손으로<br>마무리합니다.',
       lead='캔바·미드저니 결과물을 프롬프트 교정과<br>디테일 리터칭으로 <b>쓸 수 있는 초안</b>으로 다듬어요.',
       art=('img', '/atelier/assets/box_macaron.webp'),
       ph2='프롬프트를 아무리 고쳐도<br>남는 2%의 답답함.',
       problems=[('AI가 내 말을 못 알아들어요.', '몇 번을 다시 돌려도 원하는 구도와 비율, 그 특유의 느낌이 안 나와요.'),
                 ('그림은 예쁜데 글씨가 다 깨져요.', '안에 들어간 영문 스펠링이 엉망이고, 폰트도 바꿀 수가 없어요.'),
                 ('어딘가 템플릿 느낌이 나요.', '자간·행간과 색이 조금씩 어긋나서 브랜드 로고처럼 보이지 않아요.')],
       sh2='날것의 이미지를<br>예쁜 초안으로.',
       solutions=[('프롬프트 교정', 'Prompt', '원하는 구도와 느낌이 정확히 나오도록 프롬프트를 대신 다듬어 다시 생성해요.'),
                  ('디테일 리터칭', 'Retouch', '찌그러진 글자, 안 맞는 좌우 대칭, 어색한 색을 디자이너가 직접 고쳐요.'),
                  ('예쁜 초안 완성', 'Draft', '앞으로 계속 변형해서 쓸 브랜드의 기본 비주얼로 방향을 잡아 드려요.')],
       extra='', ratio='1:1', tall=False),
  dict(slug='logo', tag='Logo', eyebrow='JPHIC LOGO',
       title='제이픽 JPHIC LOGO — AI 로고·이미지를 어디든 쓰는 파일로',
       desc='AI·캔바로 만든 로고와 이미지를 프롬프트 교정·리터칭으로 다듬고, 수작업 벡터 복원·배경 투명화·간판 칼선 세팅으로 간판·인쇄·자수에 바로 쓰는 파일로 만드는 제이픽 로고.',
       h1='화면에서만 예쁜 로고를,<br>어디든 쓰는<br>파일로.',
       lead='수작업 벡터 복원·배경 투명화·칼선 세팅으로<br>간판·인쇄·자수에 <b>바로 쓰는 로고 파일</b>을 만들어요.',
       art=('img', '/atelier/assets/cut_star.webp'),
       ph2='이미지는 예쁜데,<br>현장에서 쓸 수가 없어요.',
       problems=[('로고 뒤에 하얀 배경이 같이 뽑혀요.', '옷이나 패키지에 인쇄하려는데 글씨만 떼어낼 수가 없대요.'),
                 ('크게 뽑으니 계단처럼 깨져요.', '휴대폰에선 선명했는데 현수막으로 출력하니 테두리가 모자이크처럼 보여요.'),
                 ('간판집에서 AI 원본 파일을 달래요.', '무료 사이트에서 변환했더니 선이 울퉁불퉁하고 색이 다 뭉개졌어요.')],
       sh2='점(픽셀)을<br>선(벡터)으로 다시 그립니다.',
       solutions=[('수동 펜툴 벡터 복원', 'Tracing', '자동 변환기 대신 디자이너가 직접 선과 면을 새로 그려, 확대해도 깨지지 않는 원본을 만들어요.'),
                  ('배경 투명화', 'Cutout', '로고 주변 배경을 깔끔하게 지워 어떤 색 위에 올려도 자연스럽게 분리해요.'),
                  ('대형 분할·간판 칼선', 'Path', '전시월 원장 규격에 맞춰 나누고, 입체 간판(스카시)용 외곽 칼선을 따로 세팅해요.')],
       extra=DIAGRAM + '    <p class="fine">AI·SVG·투명 PNG까지 바로 쓰는 파일 묶음으로 전달해요.</p>\n', ratio='1:1', tall=False),
  dict(slug='pdf', tag='PDF', eyebrow='JPHIC PDF',
       title='제이픽 JPHIC PDF — 전시 백월·배너·등신대·포토존 인쇄파일 제작',
       desc='전시 백월·배너·등신대·포토존·POP·명찰까지 블리드·CMYK·칼선을 세팅해 인쇄소에 바로 넘기는 발주 파일을 만드는 제이픽 PDF.',
       h1='워딩만 주시면,<br>발주 파일까지.',
       lead='전시 백월·배너·등신대·포토존·POP·명찰을<br><b>인쇄소에 바로 넘기는 파일</b>로 세팅해요.',
       art=('img', '/atelier/assets/cut_cake.webp'),
       ph2='디자인은 끝났는데,<br>발주가 막혀요.',
       problems=[('인쇄소에서 파일이 반려됐어요.', '재단 여유(블리드), 인쇄용 색상(CMYK), 해상도가 맞지 않는대요.'),
                 ('전시장 규격에 맞게 나눠야 한대요.', '백월 패널 크기와 이음선 위치를 어떻게 잡아야 할지 모르겠어요.'),
                 ('명찰 100명분을 하나씩 만들어야 해요.', '이름만 바뀌는 파일을 일일이 고치다가 오타가 날까 봐 걱정돼요.')],
       sh2='현장에 맞춘<br>인쇄 파일로.',
       solutions=[('인쇄 세팅', 'Bleed · CMYK', '블리드·재단선·CMYK·해상도를 인쇄소 사양에 맞춰 세팅해 반려 없이 넘겨요.'),
                  ('현장 규격 맞춤', 'Panel', '백월·포토존·현수막을 설치 규격에 맞게 나누고, 설치 모습을 미리 시뮬레이션해 확인해요.'),
                  ('명단 자동 치환', 'Data', '엑셀 명단으로 명찰·사원증·네임택을 한 번에 만들어 대량으로 전달해요.')],
       extra='', ratio='4:3', tall=False),
  dict(slug='motion', tag='Motion', eyebrow='JPHIC MOTION',
       title='제이픽 JPHIC MOTION — 포스터·배너를 릴스·사이니지 영상으로',
       desc='완성된 포스터·배너를 릴스·쇼츠·디지털 사이니지 영상으로 바꾸고, 스토리보드 기획과 생성형 AI·실사 믹스 영상까지 만드는 제이픽 모션.',
       h1='멈춰 있는 디자인을,<br>움직이는 화면으로.',
       lead='포스터·배너를 릴스·사이니지 영상으로,<br><b>스토리보드 기획</b>부터 AI·실사 믹스까지.',
       art=('video', '/mov/assets/works/banner_9x16.mp4', '/mov/assets/works/banner_9x16.jpg'),
       ph2='영상이 필요한데,<br>어디서부터 시작할지.',
       problems=[('영상 하나에 예산이 너무 커요.', '기획·촬영·편집까지 하면 수백만 원이라 시작할 엄두가 안 나요.'),
                 ('무료 템플릿은 촌스러워요.', '글자만 대충 움직여서는 우리 브랜드의 고급스러운 느낌이 안 살아요.'),
                 ('어떻게 움직일지 모르겠어요.', '시선을 끄는 흐름을 짜는 법을 몰라서 백지 상태예요.')],
       sh2='가진 디자인에서<br>움직임을 꺼냅니다.',
       solutions=[('기존 디자인 영상화', 'Basic Motion', '포스터·전단의 원본 파일(AI·PSD)을 요소별로 움직여 릴스·사이니지 규격으로 확장해요.'),
                  ('스토리보드 기획', 'Storyboard', '어떤 타이밍에 무엇이 등장할지, 시선을 끌고 메시지를 남기는 흐름부터 함께 짜요.'),
                  ('AI·실사 믹스', 'Mix', '촬영 소스에 그래픽을 더하거나, 생성형 AI로 촬영 없이 영상을 만들어요.')],
       extra='    <p class="fine">사진·로고로 만드는 브랜드 쇼츠는 <a href="/mov" style="color:var(--m100);border-bottom:1px solid currentColor">Moving</a>에서 더 볼 수 있어요.</p>\n',
       ratio='9:16', tall=True),
  dict(slug='agency', tag='Agency', eyebrow='JPHIC AGENCY',
       title='제이픽 JPHIC AGENCY — 필요할 때 쓰는 전담 디자인 파트너',
       desc='디자이너 채용 대신 필요할 때 맡기는 제이픽 에이전시. 포스터 하나를 모든 플랫폼 크기로 리사이징하고, 시즌 프로모션과 브랜드 가이드까지 전담합니다.',
       h1='디자이너 채용 대신,<br>필요할 때 제이픽.',
       lead='포스터 하나를 모든 플랫폼 크기로,<br>시즌 프로모션과 <b>브랜드 가이드</b>까지 전담해요.',
       art=('img', '/atelier/assets/box_donut.webp'),
       ph2='만들어 둔 디자인,<br>계속 쓰기가 어려워요.',
       problems=[('디자이너를 뽑기엔 부담돼요.', '매일 일이 있는 것도 아닌데 인건비와 고정비가 너무 커요.'),
                 ('외주 줄 때마다 처음부터 설명해요.', '우리 브랜드 색·글꼴·톤을 매번 다시 알려주는 게 일이에요.'),
                 ('사이즈 맞추다 하루가 가요.', '인스타 정방형, 스토리, 블로그 썸네일… 플랫폼마다 크기가 달라요.')],
       sh2='한 번 만든 자산을<br>계속 쓰도록.',
       solutions=[('플랫폼 리사이징', 'Resize', '키비주얼 하나를 인스타·블로그·카카오·상세페이지 규격에 맞춰 깨짐 없이 다시 배치해요.'),
                  ('프로모션 운영', 'Season', '시즌 이벤트 배너·상세페이지·SNS 이미지를 브랜드 톤에 맞춰 빠르게 만들어요.'),
                  ('브랜드 가이드 정립', 'Guide', '로고 사용 규정·지정 글꼴·색상값을 정리해 어디에 써도 흔들리지 않게 해요.')],
       extra='', ratio='4:5', tall=False),
]


def page(d):
    s = d['slug']
    if d['art'][0] == 'video':
        art = (f'  <figure class="art-frame tall reveal"><div class="pic"><video src="{d["art"][1]}" poster="{d["art"][2]}" muted loop playsinline autoplay preload="metadata" aria-label="모션 예시"></video>'
               '<i class="crop tl"></i><i class="crop tr"></i><i class="crop bl"></i><i class="crop br"></i></div></figure>')
    else:
        art = (f'  <figure class="art-frame reveal"><div class="pic"><img src="{d["art"][1]}" alt="" decoding="async">'
               '<i class="crop tl"></i><i class="crop tr"></i><i class="crop bl"></i><i class="crop br"></i></div></figure>')
    probs = '\n'.join(f'      <li><q>{E(q)}</q><span>{E(a)}</span></li>' for q, a in d['problems'])
    sols = '\n'.join(f'      <li><span class="n">{i:02d}</span><b>{E(t)}<em>{E(en)}</em></b><span>{E(x)}</span></li>'
                     for i, (t, en, x) in enumerate(d['solutions'], 1))
    nav = ''.join(f'<a href="{u}"{" aria-current=\"page\"" if u == "/" + s else ""}>{n}</a>' for u, n in NAV)
    ratio = d['ratio']
    return f'''<!-- 2026-12-06: {d["tag"]} 서비스 페이지 — 아틀리에 기준(벽은 웜 화이트, 작품은 배너)으로 리뉴얼. 문제 → 해결 → 작업 사례. 이전 디자인은 /universe/{s} 에 보관. 작업 사례 사진은 {s}/works/01.jpg… ({ratio}) -->
<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(d["title"])}</title>
<meta name="description" content="{E(d["desc"])}">
<meta name="robots" content="index,follow">
<meta name="theme-color" content="#F5F4F0">
<meta property="og:type" content="website">
<meta property="og:title" content="{E(d["title"])}">
<meta property="og:description" content="{E(d["desc"])}">
<meta property="og:image" content="https://www.jphic.co.kr/atelier/assets/og.jpg">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23F5F4F0'/%3E%3Cpath d='M12 12h10M12 12v10M52 12H42M52 12v10M12 52h10M12 52V42M52 52H42M52 52V42' stroke='%23E4007F' stroke-width='4'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600&display=swap">
<link rel="stylesheet" href="/atelier/atelier.css">
<link rel="stylesheet" href="/atelier/service.css">
{GA}
</head>
<body>
<header class="top">
  <a href="/" class="mark">JPHIC</a>
  <span class="tag">{d["tag"]}</span>
</header>

<main>
  <section class="intro">
    <p class="eyebrow">{d["eyebrow"]}</p>
    <h1>{d["h1"]}</h1>
    <p class="lead">{d["lead"]}</p>
  </section>
{art}

  <section class="sec reveal" aria-labelledby="pTitle">
    <p class="room-no"><b>01</b> Problem <span>이런 고민이 있으셨죠</span></p>
    <h2 id="pTitle">{d["ph2"]}</h2>
    <ul class="quotes">
{probs}
    </ul>
  </section>

  <section class="sec reveal" aria-labelledby="sTitle">
    <p class="room-no"><b>02</b> Solution <span>제이픽은 이렇게 해결해요</span></p>
    <h2 id="sTitle">{d["sh2"]}</h2>
{d["extra"]}    <ol class="mlist">
{sols}
    </ol>
  </section>

  <section class="sec reveal" aria-labelledby="wTitle">
    <p class="room-no" id="wTitle"><b>03</b> Works <span>작업 사례</span></p>
    <div class="works{" tall" if d["tall"] else ""}" data-dir="/{s}/works" data-count="6" data-ratio="{ratio}"></div>
  </section>

  <section class="end reveal">
    <p>만들고 싶은 걸<br>먼저 들려주세요.</p>
    <div class="links"><a class="go" href="/#consult">디자인 의뢰서 쓰기 →</a><a href="https://open.kakao.com/o/sLyIquni" target="_blank" rel="noopener">오픈채팅 상담 ↗</a></div>
  </section>
</main>

<footer class="foot">
  <nav class="foot-links" aria-label="서비스별 안내">{nav}</nav>
  <a href="/">JPHIC UNIVERSE</a> · jphic.co.kr
</footer>

<div class="lightbox" id="lightbox" hidden><img alt=""><button type="button" aria-label="닫기">×</button></div>
<script src="/atelier/service.js"></script>
</body>
</html>
'''


if __name__ == '__main__':
    for d in PAGES:
        os.makedirs(os.path.join(ROOT, d['slug'], 'works'), exist_ok=True)
        open(os.path.join(ROOT, d['slug'], 'index.html'), 'w', encoding='utf-8').write(page(d))
        print('wrote', d['slug'])
