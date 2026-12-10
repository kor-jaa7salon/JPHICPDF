#!/usr/bin/env python3
"""2026-12-09: 다크 광고 페이지 만들기.

원본은 Claude 디자인 캔버스에서 만든 tools/expo/src/*.dc.html (Ad = 홈 /, Agency = /agency, Kv = 공용 키비주얼).
캔버스에서 고친 파일을 src에 덮어쓰고 `python3 tools/expo/build.py` → `python3 tools/seo_apply.py` 순서로 돌린다.

- 템플릿을 JSON 트리로 바꿔 페이지에 넣고, /expo/dclite.js 가 화면에 그린다.
- 같은 트리를 node로 미리 그려 HTML에 넣는다 (검색로봇·네이버 광고 수집용).
- 캔버스 이미지 주소(/_blob/<id>)는 /expo/img/ 파일로, 아트보드 링크(Ad.dc.html 등)는 실제 주소로 바꾼다.
"""
import html
import json
import os
import re
import subprocess
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'tools', 'expo', 'src')

LINKS = {'Ad.dc.html': '/', 'Agency.dc.html': '/agency'}
BLOBS = {  # 캔버스 업로드 id → 사이트 파일
    'b0274ede7cf6352453d5154026821d65': '/expo/img/p01.jpg', '21f5b459d22fbda591305c6250dd3ea0': '/expo/img/p02.jpg',
    '4a1d25a37f2ccd8e136f2ddddd4eec5c': '/expo/img/p03.jpg', '09435608cef887547e2d57320bdb3382': '/expo/img/p04.jpg',
    '1d0012661da44ec6fd7206733e6b5775': '/expo/img/p05.jpg', '0f68bb13c5aab461414ab79a29aba1cd': '/expo/img/p06.jpg',
    'cdac527f19d4617b8ea380ea423e5f14': '/expo/img/p07.jpg', '64c57ef47082c58b6dd8d75ab2b9b9c5': '/expo/img/p08.jpg',
    '8220634c01ae567913cdc7e7c9e871f6': '/expo/img/p09.jpg', 'a4d1d4c3540dd65fff7df410278ccdba': '/expo/img/p10.jpg',
}
PAGES = [
    {'src': 'Ad.dc.html', 'out': 'index.html', 'title': '제이픽 JPHIC — 행사 키비주얼 · 전시 그래픽 · 출력 파일 + 발주대행',
     'desc': '학회 · 국제회의 · 포럼 · 전시회 · 팝업스토어 행사 키비주얼을 디자인하고, 포스터 한 장을 현수막 · X배너 · 포토존 · LED · 명찰까지 매체별 출력 파일로 만들어 발주대행까지 챙깁니다.',
     'og': 'https://www.jphic.co.kr/expo/img/og.jpg'},
    {'src': 'Agency.dc.html', 'out': 'agency/index.html', 'title': '제이픽 JPHIC AGENCY — 고민은 덜고, 브랜드는 쌓고',
     'desc': '관리비는 가볍게, 브랜드 히스토리는 기억해 두고, 문구와 디자인 결정은 제이픽이 함께해요. 플랫폼 리사이징 · 시즌 프로모션 · 브랜드 가이드 전담 디자인.',
     'og': 'https://www.jphic.co.kr/expo/img/og.jpg'},
]
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
CASE = {'viewbox': 'viewBox', 'preserveaspectratio': 'preserveAspectRatio', 'pathlength': 'pathLength',
        'gradientunits': 'gradientUnits', 'gradienttransform': 'gradientTransform'}


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = {'t': '#', 'a': [], 'c': []}
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        node = {'t': tag, 'a': [[CASE.get(k, k), v if v is not None else ''] for k, v in attrs], 'c': []}
        self.stack[-1]['c'].append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1]['c'].append({'t': tag, 'a': [[CASE.get(k, k), v if v is not None else ''] for k, v in attrs], 'c': []})

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i]['t'] == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        self.stack[-1]['c'].append(data)


def fix(s):
    for k, v in LINKS.items():
        s = s.replace(f'href="{k}"', f'href="{v}"')
    for k, v in BLOBS.items():
        s = s.replace(f'/_blob/{k}', v)
    return s


def split(name):
    s = fix(open(os.path.join(SRC, name), encoding='utf-8').read())
    helmet = re.search(r'<helmet>(.*?)</helmet>', s, re.S).group(1).strip()
    body = re.search(r'</helmet>(.*?)</x-dc>', s, re.S).group(1)
    script = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', s, re.S).group(1)
    t = Tree()
    t.feed(body)
    t.close()
    left = re.findall(r'/_blob/\w+|\.dc\.html', helmet + body + script)
    if left:
        sys.exit(f'{name}: 바꾸지 못한 주소가 있어요 {sorted(set(left))} — BLOBS/LINKS에 추가')
    return helmet, t.root['c'], script


def cls(script):
    return '(function(){' + script + '\nreturn Component;})()'


def prerender(code):
    js = ("global.window={innerHeight:900,innerWidth:1280,addEventListener(){},removeEventListener(){}};"
          "const D=require(%s);" % json.dumps(os.path.join(ROOT, 'expo', 'dclite.js')) + code +
          ";process.stdout.write(D.prerender(PAGE,TREE,COMPS));")
    r = subprocess.run(['node', '-e', js], capture_output=True, text=True)
    if r.returncode:
        sys.exit('미리 그리기 실패:\n' + r.stderr[-3000:])
    return r.stdout


GA = ('<script async src="https://www.googletagmanager.com/gtag/js?id=G-06LPWZ6RLL"></script>\n'
      "<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-06LPWZ6RLL');</script>")
ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' "
        "fill='%230E0E0E'/%3E%3Cpath d='M12 22V12H22M42 12H52V22M52 42V52H42M22 52H12V42' fill='none' "
        "stroke='%238FA2FF' stroke-width='6' stroke-linecap='square'/%3E%3C/svg%3E")


def build(p, kv):
    helmet, tree, script = split(p['src'])
    tree_j, kv_j = json.dumps(tree, ensure_ascii=False), json.dumps(kv[1], ensure_ascii=False)
    pre = prerender('global.DCLogic=D.DCLogic;global.TREE=' + tree_j + ';global.PAGE=' + cls(script) +
                    ';global.COMPS={Kv:{tree:' + kv_j + ',cls:' + cls(kv[2]) + '}};')
    data = 'var TREE=' + tree_j + ';var PAGE=' + cls(script) + ';var COMPS={Kv:{tree:' + kv_j + ',cls:' + cls(kv[2]) + '}};'
    data = data.replace('</', '<\\/')
    out = f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<script>try{{if(sessionStorage.getItem('jpNav')==='1')document.documentElement.classList.add('jpin')}}catch(e){{}}</script>
<style>html.jpin body::after{{content:"";position:fixed;inset:0;z-index:300;background:#1F3FE0}}</style>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{html.escape(p['title'])}</title>
<meta name="description" content="{html.escape(p['desc'], quote=True)}">
<meta name="theme-color" content="#0E0E0E">
<meta property="og:type" content="website">
<meta property="og:title" content="{html.escape(p['title'], quote=True)}">
<meta property="og:description" content="{html.escape(p['desc'], quote=True)}">
<meta property="og:image" content="{p['og']}">
<link rel="icon" href="{ICON}">
{GA}
<!-- 이 파일은 tools/expo/build.py가 만든다. 직접 고치지 말고 tools/expo/src의 원본을 고친 뒤 다시 만든다. -->
{kv[0]}
{helmet}
<style>#dc{{overflow-x:clip}}</style>
</head>
<body>
<div id="dc">{pre}</div>
<script src="/expo/dclite.js"></script>
<script>{data}DCLite.mount(document.getElementById('dc'),PAGE,TREE,COMPS);</script>
</body>
</html>
'''
    f = os.path.join(ROOT, p['out'])
    os.makedirs(os.path.dirname(f), exist_ok=True)
    old = open(f, encoding='utf-8').read() if os.path.exists(f) else ''
    m = re.search(r'\n?<!-- SEO:BEGIN.*?<!-- SEO:END -->\n?', old, re.S)
    if m:  # seo_apply가 넣은 블록은 그대로 두어 다시 돌릴 때 바뀐 것이 없게
        out = out.replace('</head>', m.group(0).strip('\n') + '\n</head>', 1)
    open(f, 'w', encoding='utf-8', newline='\n').write(out)
    print('wrote', p['out'], len(out) // 1024, 'KB')


if __name__ == '__main__':
    kv = split('Kv.dc.html')
    for p in PAGES:
        build(p, kv)
