"""서비스 페이지(+/weare) 생성 v2 — 입체 레이어 무대, 하이라이트, 작업 사례 톡 등장. (일회성, 저장소 밖)"""
import html, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_services import PAGES, GA, NAV, ROOT

# 2026-12-09: 다크 광고 페이지가 / 와 /agency 를 쓰고, 아틀리에(빵) 페이지는 /atelier 아래로 내려감
BASE = {'agency': '/atelier/agency'}
OUT = {'agency': 'atelier/agency'}

E = html.escape
CROP = '<i class="crop tl"></i><i class="crop tr"></i><i class="crop bl"></i><i class="crop br"></i>'
CHECK = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M4 8h14M4 8v14M96 8H82M96 8v14M4 92h14M4 92V78M96 92H82M96 92V78" stroke="#E4007F" stroke-width=".8" fill="none"/></svg>'
PIXEL = '<svg viewBox="0 0 120 120"><g fill="#CFCCC5"><rect x="40" y="10" width="40" height="10"/><rect x="25" y="20" width="70" height="10"/><rect x="15" y="30" width="90" height="15"/><rect x="10" y="45" width="100" height="30"/><rect x="15" y="75" width="90" height="15"/><rect x="25" y="90" width="70" height="10"/><rect x="40" y="100" width="40" height="10"/></g></svg>'

# 각 페이지 무대: (비율 CSS, 무대 클래스, 레이어 HTML 목록[0=바탕, 1..3=해결 단계])
STAGES = {
 'core': ('1', '', [
   '<div class="L ground" data-l="0"><img src="/atelier/assets/box_macaron.webp" alt="" style="filter:blur(2.2px) saturate(.75);padding:16%"><span class="chip" style="left:8px;top:8px;border-color:var(--line);color:var(--gray)">AI 초안</span></div>',
   '<div class="L sheet" data-l="1"><span class="chip" style="left:8%;top:10%">“pastel macaron, soft light,</span><span class="chip" style="left:8%;top:21%">centered, golden ratio”▍</span></div>',
   '<div class="L sheet" data-l="2"><img src="/atelier/assets/box_macaron.webp" alt="" style="padding:16%"><span class="chip" style="right:8px;bottom:8px">RETOUCH</span></div>',
   '<div class="L sheet" data-l="3">' + CHECK + '<span class="chip" style="left:50%;bottom:4%;transform:translateX(-50%)">DRAFT 01</span></div>']),
 'logo': ('1', '', [
   '<div class="L ground" data-l="0">' + PIXEL.replace('<svg ', '<svg style="inset:14%;width:72%;height:72%" ') + '<span class="chip" style="left:8px;top:8px;border-color:var(--line);color:var(--gray)">JPG</span></div>',
   '<div class="L sheet" data-l="1"><svg viewBox="0 0 120 120" style="inset:14%;width:72%;height:72%"><circle cx="60" cy="60" r="50" fill="none" stroke="#1B1B1B" stroke-width="1.6"/><g fill="#fff" stroke="#E4007F" stroke-width="1.5"><rect x="56" y="6" width="8" height="8"/><rect x="106" y="56" width="8" height="8"/><rect x="56" y="106" width="8" height="8"/><rect x="6" y="56" width="8" height="8"/></g></svg><span class="chip" style="right:8px;top:8px">VECTOR</span></div>',
   '<div class="L sheet" data-l="2"><span class="checker" style="opacity:.85"></span><svg viewBox="0 0 120 120" style="inset:14%;width:72%;height:72%"><circle cx="60" cy="60" r="50" fill="#1B1B1B"/></svg><span class="chip" style="left:8px;bottom:8px">PNG 투명</span></div>',
   '<div class="L sheet" data-l="3"><svg viewBox="0 0 120 120" style="inset:14%;width:72%;height:72%"><circle cx="60" cy="60" r="57" fill="none" stroke="#E4007F" stroke-width="1.4" stroke-dasharray="5 4"/></svg><span class="chip" style="right:8px;bottom:8px">칼선 PATH</span></div>']),
 'pdf': ('1', '', [
   '<div class="L ground" data-l="0"><img src="/atelier/assets/cut_cake.webp" alt="" style="padding:14%"></div>',
   '<div class="L sheet" data-l="1"><span style="position:absolute;inset:6%;border:1px dashed #E4007F"></span>' + CHECK + '<span class="chip" style="left:8px;top:8px">BLEED 3mm · CMYK</span></div>',
   '<div class="L sheet" data-l="2"><span class="panels"><i data-n="PANEL 1"></i><i data-n="2"></i><i data-n="3"></i></span></div>',
   '<div class="L sheet" data-l="3"><span class="tags"><span>NAME <b>001</b></span><span>NAME <b>002</b></span><span>NAME <b>003</b></span><span>… <b>100</b></span></span></div>']),
 'motion': ('9/16', 'tall', [
   '<div class="L ground photo" data-l="0"><img src="/mov/assets/works/banner_9x16.jpg" alt=""></div>',
   '<div class="L sheet" data-l="1"><svg viewBox="0 0 90 160"><path d="M14 120 C 30 80, 60 100, 74 40" fill="none" stroke="#E4007F" stroke-width="1.4" stroke-dasharray="4 3"/><path d="M68 44l6-6 2 8" fill="none" stroke="#E4007F" stroke-width="1.4"/></svg><span class="chip" style="left:6px;top:6px">MOTION</span></div>',
   '<div class="L sheet" data-l="2"><span class="board"><span><b>S1</b> 로고 등장</span><span><b>S2</b> 메뉴 전환</span><span><b>S3</b> 매장 안내</span></span></div>',
   '<div class="L ground photo" data-l="3"><video src="/mov/assets/works/banner_9x16.mp4" poster="/mov/assets/works/banner_9x16.jpg" muted loop playsinline preload="none"></video></div>']),
 'agency': ('1', '', [
   '<div class="L ground" data-l="0"><img src="/atelier/assets/box_donut.webp" alt="" style="padding:16%"></div>',
   '<div class="L sheet" data-l="1"><span style="position:absolute;left:8%;top:8%;width:34%;height:60%;border:1px solid #E4007F"></span><span class="chip" style="left:8%;top:70%">9:16</span><span style="position:absolute;right:6%;top:12%;width:46%;height:26%;border:1px solid #E4007F"></span><span class="chip" style="right:6%;top:40%">16:9</span><span style="position:absolute;right:10%;bottom:10%;width:30%;height:30%;border:1px solid #E4007F"></span><span class="chip" style="right:42%;bottom:10%">1:1</span></div>',
   '<div class="L sheet" data-l="2"><span class="tags" style="inset:22% 18%"><span>SUMMER <b>SALE</b></span><span>WINTER <b>EVENT</b></span><span>NEW <b>OPEN</b></span></span></div>',
   '<div class="L sheet" data-l="3" style="background:rgba(255,255,255,.9)"><span class="guide-aa">Aa<small>BRAND FONT · COLOR</small></span><span class="swatch"><i style="background:#F2C14E"></i><i style="background:#E4007F"></i><i style="background:#1B1B1B"></i><i style="background:#F5F4F0"></i></span></div>']),
}


X = '<span class="x">✕</span>'
def chip(t, pos='left:8px;bottom:8px'):
    return f'<span class="chip" style="{pos}">{t}</span>'
PRISMS = {
 'core': [
   '<img src="/atelier/assets/box_macaron.webp" alt="" style="transform:translate(28%,-22%) rotate(14deg) scale(.9);filter:saturate(.7)">' + X + chip('구도·비율'),
   '<span class="word" style="letter-spacing:.02em">CO<span style="color:#E4007F">F</span>E<span style="color:#E4007F">EE</span>3</span>' + X + chip('깨진 스펠링'),
   '<span class="word" style="letter-spacing:0">B R&nbsp;&nbsp;A ND</span>' + X + chip('자간·행간'),
 ],
 'logo': [
   '<span style="position:absolute;inset:0;background:#D9C3A0"></span><span style="position:absolute;inset:22%;background:#fff"></span><svg viewBox="0 0 120 120" style="inset:30%;width:40%;height:40%;left:30%;top:30%"><circle cx="60" cy="60" r="50" fill="#1B1B1B"/></svg>' + X + chip('흰 배경'),
   PIXEL.replace('<svg ', '<svg style="transform:scale(1.7) translate(16%,16%)" ') + X + chip('계단 현상'),
   '<svg viewBox="0 0 120 120" style="inset:14%;width:72%;height:72%;left:14%;top:14%"><path d="M60 10 L72 13 L80 20 L93 24 L99 36 L110 47 L106 60 L111 72 L101 84 L96 97 L82 101 L71 110 L60 105 L46 110 L37 99 L22 96 L18 83 L9 72 L14 59 L8 46 L19 36 L24 22 L38 19 L47 11 Z" fill="none" stroke="#1B1B1B" stroke-width="1.6"/></svg>' + X + chip('자동 변환'),
 ],
 'pdf': [
   '<img src="/atelier/assets/cut_cake.webp" alt="" style="transform:scale(1.35)"><span style="position:absolute;inset:7%;border:1px dashed #E4007F"></span>' + X + chip('블리드 없음'),
   '<span class="panels"><i data-n="?"></i><i data-n="?"></i><i data-n="?"></i></span><img src="/atelier/assets/cut_cake.webp" alt="" style="padding:18%;opacity:.9">' + X + chip('패널 분할'),
   '<span class="tags"><span>NAME <b>001</b></span><span>NAEM <b>002</b></span><span>NMAE <b>003</b></span></span>' + X + chip('수작업 오타'),
 ],
 'motion': [
   '<span class="word">₩ 3,000,000</span>' + X + chip('촬영·편집 비용'),
   '<span class="word" style="font-family:var(--sans);font-weight:800;letter-spacing:.2em">SALE!!</span>' + X + chip('흔한 템플릿'),
   '<span class="board" style="inset:12% 14%"><span>S1 ?</span><span>S2 ?</span><span>S3 ?</span></span>' + X + chip('기획이 막막'),
 ],
 'agency': [
   '<span class="word" style="font-size:clamp(18px,5vw,24px);line-height:1.6;text-align:center">디자이너 채용<br><span style="color:#E4007F">+ 고정비</span></span>' + X + chip('인건비'),
   '<span class="tags" style="inset:16% 12%"><span>“우리 톤은요…”</span><span>“우리 톤은요…”</span><span>“우리 톤은요…”</span></span>' + X + chip('매번 설명'),
   '<span style="position:absolute;left:12%;top:10%;width:30%;height:54%;border:1px solid #1B1B1B"></span><span style="position:absolute;left:30%;top:24%;width:56%;height:32%;border:1px solid #1B1B1B"></span><span style="position:absolute;left:20%;top:44%;width:40%;height:40%;border:1px solid #1B1B1B"></span>' + X + chip('사이즈 지옥'),
 ],
}

def prism_html(faces, items):
    fs = '\n          '.join(f'<div class="face">{f}</div>' for f in faces)
    rows = '\n'.join(f'        <li class="st" data-step="{i}"><span class="n">1-{i}</span><q class="t">{E(q)}</q><p>{E(a)}</p></li>' for i, (q, a) in enumerate(items, 1))
    return ('    <div class="solve">\n      <div class="stage" data-first="0">\n        <div class="prism">\n          ' + fs +
            '\n        </div>\n        <p class="stage-cap" data-idle="스크롤하면 하나씩 돌아가요">스크롤하면 하나씩 돌아가요</p>\n      </div>\n'
            '      <ol class="steps-s">\n' + rows + '\n      </ol>\n    </div>\n')

# 홈·각 페이지 h2에서 하이라이트할 말
HL = {
 'core': ('남는 2%의 답답함', '예쁜 초안'), 'logo': ('쓸 수가 없어요', '선(벡터)'),
 'pdf': ('발주가 막혀요', '인쇄 파일'), 'motion': ('어디서부터', '움직임'),
 'agency': ('계속 쓰기가', '계속 쓰도록'),
}


def hl(text, word):
    return text.replace(word, f'<span class="hl">{word}</span>', 1) if word in text else text


def head(title, desc, extra_css=''):
    return f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta name="robots" content="index,follow">
<meta name="theme-color" content="#F5F4F0">
<meta property="og:type" content="website">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:image" content="https://www.jphic.co.kr/atelier/assets/og.jpg">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23F5F4F0'/%3E%3Cpath d='M12 12h10M12 12v10M52 12H42M52 12v10M12 52h10M12 52V42M52 52H42M52 52V42' stroke='%23E4007F' stroke-width='4'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600&display=swap">
<link rel="stylesheet" href="/atelier/atelier.css">
<link rel="stylesheet" href="/atelier/service.css">
<link rel="stylesheet" href="/atelier/stage.css">
<link rel="stylesheet" href="/atelier/site.css">{extra_css}
{GA}
</head>'''


def tail(slug):
    return f'''
  <section class="end reveal">
    <p>만들고 싶은 걸<br>먼저 들려주세요.</p>
    <div class="links"><a class="go" href="/atelier#consult">제작상담 하기 →</a><a href="https://open.kakao.com/o/sLyIquni" target="_blank" rel="noopener">오픈채팅 상담 ↗</a></div>
  </section>
</main>

<footer class="foot"><a href="/atelier">JPHIC UNIVERSE</a> · jphic.co.kr</footer>

<div class="lightbox" id="lightbox" hidden><img alt=""><button type="button" aria-label="닫기">×</button></div>
<script src="/atelier/service.js"></script>
<script src="/atelier/site.js"></script>
</body>
</html>
'''


def stage_html(ar, cls, layers, idle, gap=.3):
    return (f'    <div class="solve">\n      <div class="stage {cls}" data-gap="{gap}" style="--ar:{ar}{";--drop:30%" if gap<.2 else ""}">\n        <div class="stack">\n          '
            + '\n          '.join(layers) +
            f'\n        </div>\n        <p class="stage-cap" data-idle="{E(idle)}">{E(idle)}</p>\n      </div>\n')


def steps_html(items, sec=2):
    rows = []
    for i, (t, en, x) in enumerate(items, 1):
        rows.append(f'        <li class="st" data-step="{i}"><span class="n">{sec}-{i}</span><h3><span class="t">{E(t)}</span><em>{E(en)}</em></h3><p>{E(x)}</p></li>')
    return '      <ol class="steps-s">\n' + '\n'.join(rows) + '\n      </ol>\n    </div>\n'


def service(d):
    s = d['slug']
    ar, cls, layers = STAGES[s]
    h_p, h_s = HL[s]
    if d['art'][0] == 'video':
        art = (f'  <figure class="art-frame tall reveal"><div class="pic"><img src="{d["art"][2]}" alt="" decoding="async">{CROP}</div></figure>')
    else:
        art = (f'  <figure class="art-frame reveal"><div class="pic"><img src="{d["art"][1]}" alt="" decoding="async">{CROP}</div></figure>')
    probs = '\n'.join(f'      <li><q>{E(q)}</q><span>{E(a)}</span></li>' for q, a in d['problems'])
    extra = d['extra'] if s != 'logo' else '    <p class="fine">AI·SVG·투명 PNG까지 바로 쓰는 파일 묶음으로 전달해요.</p>\n'
    lead = d['lead'].replace('<b>', '<b class="hl">')
    return (f'<!-- 2026-12-06: {d["tag"]} 서비스 페이지 — 아틀리에 기준(벽은 웜 화이트, 작품은 배너). 문제 → 해결(입체 레이어 무대) → 작업 사례. 이전 디자인은 /universe/{s}. 작업 사례 사진: {s}/works/01.jpg… ({d["ratio"]}) -->\n'
            + head(d['title'], d['desc']) + f'''
<body>
<header class="top">
  <a href="/atelier" class="mark">JPHIC</a>
  <span class="tag">{d["tag"]}</span>
</header>

<main>
  <section class="intro">
    <p class="eyebrow">{d["eyebrow"]}</p>
    <h1>{d["h1"]}</h1>
    <p class="lead">{lead}</p>
  </section>
{art}

  <section class="sec" aria-labelledby="pTitle">
    <p class="room-no"><b>01</b> Problem <span>이런 고민이 있으셨죠</span></p>
    <h2 id="pTitle">{hl(d["ph2"], h_p)}</h2>
{prism_html(PRISMS[s], d["problems"])}  </section>

  <section class="sec" aria-labelledby="sTitle">
    <p class="room-no"><b>02</b> Solution <span>제이픽은 이렇게 해결해요</span></p>
    <h2 id="sTitle">{hl(d["sh2"], h_s)}</h2>
{extra}{stage_html(ar, cls, layers, "스크롤하면 한 겹씩 보여드려요")}{steps_html(d["solutions"])}  </section>
{draft_chapter() if s == "logo" else ""}
  <section class="sec reveal" aria-labelledby="wTitle">
    <p class="room-no" id="wTitle"><b>{"04" if s == "logo" else "03"}</b> Works <span>작업 사례</span></p>
    <div class="works{" tall" if d["tall"] else ""}" data-dir="{BASE.get(s, "/" + s)}/works" data-count="6" data-ratio="{d["ratio"]}"></div>
  </section>
''' + tail(s))



def by_slug(slug):
    return [d for d in PAGES if d['slug'] == slug][0]


def chapter(cid, no, label, sub, h2, pains, stage, steps, cls='chap'):
    ar, scls, layers = stage
    pl = '\n'.join(f'      <li>{E(q)}</li>' for q, a in pains)
    return (f'  <section class="{cls}" id="{cid}" aria-labelledby="{cid}T">\n'
            f'    <p class="room-no" id="{cid}T"><b>{no}</b> {label} <span>{sub}</span></p>\n'
            f'    <h2>{h2}</h2>\n    <ul class="pains">\n{pl}\n    </ul>\n'
            + stage_html(ar, scls, layers, "스크롤하면 한 겹씩 보여드려요") + steps_html(steps, sec=int(no)) + '  </section>\n')


def draft_chapter():
    c = by_slug('core')
    return chapter('draft', '03', 'AI Draft', 'AI 초안부터라면 · 프롬프트 교정 · 리터칭',
                   'AI로 뽑은 초안도<br><span class="hl">여기서 다듬어요.</span>', c['problems'], STAGES['core'], c['solutions'], cls='sec')


def print_chapter():
    d = by_slug('pdf')
    return chapter('print', '05', 'Print File', '인쇄 파일 세팅 · 블리드 · CMYK · 패널 분할 · 명찰',
                   '워딩만 주시면,<br><span class="hl">발주 파일까지.</span>', d['problems'], STAGES['pdf'], d['solutions'])


MOTION_STEPS = [('스토리보드 기획', 'Storyboard', '어떤 타이밍에 무엇이 등장할지, 시선을 끌고 메시지를 남기는 흐름부터 함께 짜요.'),
                ('생성형 AI·실사 믹스', 'AI · Live', '촬영 소스에 그래픽을 더하거나, 생성형 AI로 촬영 없이 장면을 만들어요.'),
                ('매체 규격 납품', 'Deliver', '릴스·쇼츠·사이니지·유튜브 범퍼 규격에 맞춰 고화질 MP4로 전달해요.')]
MOTION_LAYERS = ('9/16', 'tall', [
   '<div class="L ground photo" data-l="0"><img src="/mov/assets/works/banner_9x16.jpg" alt=""></div>',
   '<div class="L sheet" data-l="1"><span class="board"><span><b>S1</b> 로고 등장</span><span><b>S2</b> 메뉴 전환</span><span><b>S3</b> 매장 안내</span></span></div>',
   '<div class="L sheet" data-l="2"><svg viewBox="0 0 90 160"><path d="M14 120 C 30 80, 60 100, 74 40" fill="none" stroke="#E4007F" stroke-width="1.4" stroke-dasharray="4 3"/><path d="M68 44l6-6 2 8" fill="none" stroke="#E4007F" stroke-width="1.4"/></svg><span class="chip" style="left:6px;top:6px">AI + 실사</span></div>',
   '<div class="L ground photo" data-l="3"><video src="/mov/assets/works/banner_9x16.mp4" poster="/mov/assets/works/banner_9x16.jpg" muted loop playsinline preload="none"></video><span class="chip" style="left:6px;bottom:6px">MP4 · 9:16 · LOOP</span></div>'])


def motion_chapter():
    d = by_slug('motion')
    return chapter('plan', '05', 'Plan &amp; Mix', '스토리보드 기획 · 생성형 AI · 실사 믹스',
                   '어떻게 움직일지부터<br><span class="hl">함께 기획해요.</span>', d['problems'], MOTION_LAYERS, MOTION_STEPS)


def inject(path, name, html_block):
    f = os.path.join(ROOT, path)
    t = open(f, encoding='utf-8', newline='').read()
    b, e = f'<!-- CHAPTER:{name} BEGIN (tools/pages/gen2.py가 관리) -->', f'<!-- CHAPTER:{name} END -->'
    i, j = t.index(b), t.index(e)
    t = t[:i + len(b)] + '\n' + html_block + t[j:]
    open(f, 'w', encoding='utf-8', newline='').write(t)


# ── /weare (Process) ──
WEARE_STEPS = [
 ('요청 주문', 'CLIENT INPUT', '거친 스케치, 낮은 해상도 이미지, 글로만 있던 요구사항을 꼼꼼히 분석하고, 픽셀 손상·칼선 누락 같은 문제를 먼저 진단해요.', 'step01.jpg'),
 ('기초 준비', 'IDEA SKETCH', '기획을 바탕으로 형태를 설계해요. 생성형 AI 프롬프트와 스케치로 아이디어가 그래픽이 될 뼈대를 세워요.', 'step02.jpg'),
 ('그래픽 자산화', 'VECTORIZING', '비트맵 이미지를 벡터로 옮겨, 크게 출력해도 오차 없는 마스터 파일을 만들어요.', 'step03.jpg'),
 ('레이아웃 & 리사이징', 'RESIZING', '스티커 흰 테두리·칼선부터 대형 실사 스케일업까지, 용도별 규격의 최종 출력 파일로 정리해요.', 'step04.jpg'),
 ('2D 이미지의 모션화', 'MOTION', '완성된 이미지에 자연스러운 움직임을 더해 웹 첫 화면과 상세페이지, 매장 화면으로 넓혀요.', 'step05.mp4'),
 ('현장 적용', 'FINAL APPLICATION', '인쇄 전 최적화를 마친 최종 파일까지 드려요. 설치는 현장 업체가 하고, 큰 현장에서도 흐려짐 없이 정확한 크기로 나와요.', 'step06.jpg'),
]
WEARE_WORKS = [('web01.jpg', 'Web · 캐릭터 — 브랜드 캐릭터와 매체 확장'), ('web02.jpg', 'Web · 칼선 벡터화 — 비트맵을 벡터·칼선 데이터로'),
               ('web03.jpg', 'Web · SNS 피드 — 피드·스토리 규격'), ('off01.jpg', 'Print · 전시월 — 대형 그래픽월·사이니지'),
               ('off02.jpg', 'Print · POP 포토존 — 실측 스케일 포토존'), ('off03.jpg', 'Print · 인쇄물 — 리플렛·포스터')]


def weare():
    layers = ['<div class="L ground" data-l="0"><span class="chip" style="left:50%;top:50%;transform:translate(-50%,-50%);border-color:var(--line);color:var(--gray)">스케치 한 장</span></div>']
    for i, (t, en, x, f) in enumerate(WEARE_STEPS, 1):
        media = (f'<video src="/weare/img/{f}" poster="/weare/img/step05.jpg" muted loop playsinline preload="none"></video>' if f.endswith('.mp4')
                 else f'<img src="/weare/img/{f}" alt="" loading="lazy" decoding="async">')
        layers.append(f'<div class="L ground photo" data-l="{i}">{media}</div>')
    steps = steps_html([(t, en, x) for t, en, x, f in WEARE_STEPS], sec=1)
    figs = '\n'.join(f'      <figure><div class="ph on"><img src="/weare/img/{f}" alt="{E(c)}" loading="lazy" decoding="async"></div><figcaption>{E(c)}</figcaption></figure>' for f, c in WEARE_WORKS)
    why = ['문제 해결이 빠른 소통', '완성도 높은 결과물', '유명 발주처 사양·스펙 보유', 'AI 생성 이미지를 진짜 쓸 수 있는 파일로']
    whys = '\n'.join(f'      <li><span class="n">2-{i}</span><b>{E(w)}</b></li>' for i, w in enumerate(why, 1))
    return ('<!-- 2026-12-06: Process 페이지 — 아틀리에 기준으로 리뉴얼(6단계를 입체 레이어로 쌓기). 이전 다크 디자인은 /universe/weare. -->\n'
            + head('제이픽 JPHIC PROCESS — 스케치 한 장에서 현장용 최종 파일까지 6단계',
                   '거친 스케치 한 장에서 대형 현장용 최종 파일까지, 제이픽의 6단계 공정: 요청·기초 준비·그래픽 자산화·리사이징·모션화·현장 적용. 설치·시공은 하지 않고, 현장 업체가 바로 쓰는 파일을 만듭니다.') + f'''
<body>
<header class="top">
  <a href="/atelier" class="mark">JPHIC</a>
  <span class="tag">Process</span>
</header>

<main>
  <section class="intro">
    <p class="eyebrow">JPHIC PROCESS</p>
    <h1>제이픽과 일하면<br>모든 게 편해집니다.</h1>
    <p class="lead">거친 스케치 한 장에서 대형 현장용 최종 파일까지,<br><b class="hl">6단계 공정</b>이 알아서 움직여요.</p>
    <p class="meta">제이픽 · 한주영</p>
  </section>

  <section class="sec" aria-labelledby="sTitle">
    <p class="room-no"><b>01</b> Process <span>요청부터 최종 파일까지</span></p>
    <h2 id="sTitle">한 겹씩 쌓아<br><span class="hl">현장</span>까지.</h2>
{stage_html("16/10", "wide", layers, "스크롤하면 한 단계씩 쌓여요", gap=.1)}{steps}  </section>

  <section class="sec reveal" aria-labelledby="whyTitle">
    <p class="room-no"><b>02</b> Why <span>제이픽이라서</span></p>
    <h2 id="whyTitle">맡기면 편한 이유.</h2>
    <ol class="mlist">
{whys}
    </ol>
  </section>

  <section class="sec reveal" aria-labelledby="wTitle">
    <p class="room-no" id="wTitle"><b>03</b> Works <span>매체별 비주얼 그래픽</span></p>
    <div class="works" data-ratio="4:3">
{figs}
    </div>
  </section>
''' + tail('weare').replace('만들고 싶은 걸<br>먼저 들려주세요.', '스케치 한 장이면<br>충분합니다.'))


if __name__ == '__main__':
    # /core·/pdf·/motion은 2026-12-06 각각 /logo·/atelier·/mov로 합침 (vercel.json 리다이렉트)
    for d in PAGES:
        if d['slug'] in ('logo', 'agency'):
            open(os.path.join(ROOT, OUT.get(d['slug'], d['slug']), 'index.html'), 'w', encoding='utf-8').write(service(d))
            print('wrote', d['slug'])
    inject('atelier/ai/index.html', 'print', print_chapter())
    inject('mov/index.html', 'plan', motion_chapter())
    print('injected atelier·mov chapters')
    open(os.path.join(ROOT, 'weare', 'index.html'), 'w', encoding='utf-8').write(weare())
    print('wrote weare')
