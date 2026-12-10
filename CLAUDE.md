# jphic.co.kr 저장소 규칙

정적 HTML 사이트. GitHub `kor-jaa7salon/JPHICPDF` main에 올리면 Vercel이 바로 배포한다.
**대표 주소는 `https://www.jphic.co.kr`** — Vercel이 jphic.co.kr(www 없음)을 www로 넘긴다(2026-12-07 확인). canonical·사이트맵·구조화 데이터는 모두 www로 쓴다. www 없는 주소를 대표로 쓰면 모든 페이지가 '리디렉션이 포함된 페이지'로 빠진다. 대표는 비개발자라 코드 설명보다 결과를 짧게 알린다.

## 검색·AI 노출(SEO) — 2026-12-06 세팅 완료, 다시 만들지 말 것

- 원본은 `seo/pages.json` 하나. `tools/seo_apply.py`가 여기서 각 페이지 `<head>`의 `SEO:BEGIN~END` 블록(canonical, og:url, 설명문, JSON-LD), `sitemap.xml`, `robots.txt`, `llms.txt`를 만든다.
- 블록·sitemap·robots·llms.txt는 손으로 고치지 않는다. pages.json을 고치고 스크립트를 돌린다.
- **"AI 검색 세팅 돼 있어?" 같은 확인 요청** → 새로 만들지 말고 `python3 tools/seo_apply.py --check`만 돌려서 결과를 알린다. "바뀔 것: 없음"이고 경고가 없으면 세팅이 그대로 살아 있는 것이다.
- **페이지를 새로 만들거나 공개 여부가 바뀌면** 같은 커밋에서 처리한다.
  - 공개 페이지 → `pages`에 한 줄 추가 (`path`, `file`, 필요하면 `service` 또는 `desc`)
  - 비공개(개인용·테스트) → `robots_disallow` 또는 `noindex_left_as_is`
  - 검색엔 안 띄우되 링크로만 보내는 페이지 → `unlisted`
  - 그 뒤 `python3 tools/seo_apply.py` 실행 → `--check`가 통과하는지 확인 → 커밋
- 페이지에 자체 JSON-LD가 있으면(예: /mov) 스크립트가 그대로 두고 canonical·og:url만 관리한다.
- 회사 정보(서비스 목록·연락처·설명)를 바꾸려면 `pages.json`의 `org`만 고친다.
- 구글·네이버·빙 소유권 확인 태그는 `pages.json`의 `verification`에 넣는다(홈에 자동 삽입). 지우면 확인이 풀리니 그대로 둔다. 구글은 2026-12-06 `https://jphic.co.kr/` URL 접두어 속성으로 등록(2026-12-07 www 속성 `https://www.jphic.co.kr/` 추가 안내), 네이버도 2026-12-06 태그 추가.
- 대표 계정으로 해야 하는 일(코드로 못 함): 구글 서치콘솔(등록됨)·네이버 서치어드바이저(등록·사이트맵 제출됨)·빙 웹마스터 도구에 사이트 등록 후 `https://www.jphic.co.kr/sitemap.xml` 제출.

## 다크 광고 페이지 (2026-12-09)

- **`/`(홈)과 `/agency`는 다크 광고 페이지**다. 네이버 광고 랜딩용. 상단 '다른 UI로 보기'는 빵 버전(`/atelier`, `/atelier/agency`)으로 간다.
- 원본은 Claude 디자인 캔버스에서 만든 `tools/expo/src/*.dc.html`(Ad=홈, Agency=/agency, Kv=공용 키비주얼). `index.html`·`agency/index.html`은 `python3 tools/expo/build.py`가 만든다(직접 고치지 않는다). 그 뒤 `python3 tools/seo_apply.py`.
- 화면 그리기는 `/expo/dclite.js`, 이미지는 `/expo/img/`. 이미지를 바꾸면 build.py의 `BLOBS`(캔버스 업로드 id → 파일)도 맞춘다.
- 상담지 접수는 /atelier와 같은 견적 시트 웹앱(예상견적서 v2 Apps Script, 소유 Jaa Salon)으로 보낸다. jphic.co.kr 주소에서만 실제로 보낸다.
  - source는 반드시 `/atelier`로 보낸다. 웹앱은 source가 /atelier·/jp·/new로 시작해야 상담지로 받고, 아니면 일반 견적으로 처리해 빈칸 메일이 간다. 어느 페이지인지는 inquiries 맨 앞 '접수 페이지: …'로 적는다.
  - 알림: 접수완료 첫 1회에 메일(COMPANY_GMAIL) + 텔레그램(봇 JJ_order_bot / @JPHorderbot). 토큰·대화방은 스크립트 속성 TELEGRAM_TOKEN·TELEGRAM_CHAT_ID (2026-12-10 연결, 웹앱 버전 14). 웹앱 배포는 Jaa Salon 계정으로 해야 한다.

## 빵(아틀리에) 페이지 주소 (2026-12-09 이동)

- 빵 메인(예전 홈) → `/atelier`. 예전 `/atelier`(전시출력·AI 이미지 대형 출력 상담챗) → `/atelier/ai`. 빵 전담 → `/atelier/agency`. `/mov`·`/logo`·`/weare`는 그대로.
- 고객에게 보낸 예전 `/atelier` 링크: 빵 메인 맨 위 안내 띠로 `/atelier/ai`를 알려 주고, `/atelier#print`·`#room1` 같은 위치 주소는 `/atelier/ai`로 자동으로 넘긴다. `/pdf` → `/atelier/ai#print`.

## 사이트 구조 (2026-12-06 정리, 12-09 주소 바뀜은 위 참고)

- 메뉴 4개 + 회사: 홈(/) · 전시출력(/atelier) · 영상(/mov) · 로고(/logo) · 전담(/agency) · 회사 소개(/weare). 기준은 "손님이 머물며 다 보고 신뢰하게, 이탈 없이".
- 합친 페이지: /pdf→/atelier#print, /motion→/mov#plan, /core→/logo#draft (vercel.json `redirects`). 이전 디자인은 /universe/<이름> (검색 제외).
- 가로 너비 기준: 본문 최대 880px. 상단 메뉴·햄버거·NEXT·푸터는 `--edge`로 본문 글줄 양 끝에 맞춤. 오른쪽 아래 떠 있는 바로가기(제작상담·오픈챗·TOP)는 화면 오른쪽 끝, 세로 스크롤바 바로 옆.
- 상단 고정 메뉴·다음 방(NEXT)·푸터는 `atelier/site.js`·`site.css` 하나로 모든 페이지에 들어감. 메뉴를 바꿀 땐 site.js의 MENU/ORDER만 고친다. 새 페이지에도 이 두 파일을 넣는다.
- /logo·/agency·/weare HTML과 /atelier·/mov 안의 `CHAPTER:… BEGIN/END` 사이는 `tools/pages/gen2.py`(내용은 `gen_services.py`)가 만든다. 고칠 땐 생성기 수정 → `python3 tools/pages/gen2.py` → `python3 tools/seo_apply.py`.
- 입체 장면(문제 프리즘·해결 레이어·작업 사례 인쇄 등장·`.hl` 하이라이트 2.5초): `atelier/stage.css`, `atelier/service.js`.
- 작업 사례 사진: `<페이지>/works/01.jpg`… 비율 logo 1:1, agency 4:5.

## 기타

- 브랜드 영문 표기는 JPHIC. J-Pick·JPick·jpick으로 쓰지 않는다(페이지·코드·문구 모두). 이 주의 문구는 `pages.json` `org.spelling_note`로 llms.txt와 회사 정보 코드에 들어간다.

- HTML 파일은 CRLF 줄바꿈이 섞여 있다. 고칠 때 줄바꿈을 바꾸지 않는다(diff가 파일 전체로 커짐).
- `index 260521.html`은 예전 홈 백업. 검색에서는 robots로 막아 두었다.
