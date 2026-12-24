#!/usr/bin/env python3
"""워드세컨 글꼴: 앱에서 쓰는 글자를 모두 담은 프리텐다드 한 파일(wordsec/font/core.woff2)을 만든다.

조각 글꼴(PretendardVariable.subset.*)만 쓰면 조각이 도착하는 동안 한 문장 안에 폰 기본 글씨가 섞여 보인다.
그래서 쓰는 글자는 한 파일로 먼저 받고, 여기 없는 글자만 조각에서 가져온다.
단어 세트나 화면 문구를 바꾼 뒤 다시 돌린다. 안 돌려도 새 글자는 조각에서 나온다.

  pip install fonttools brotli
  npm pack pretendard@1.3.9  →  package/dist/web/variable/woff2/PretendardVariable.woff2
  python3 tools/wordsec_font.py <PretendardVariable.woff2 경로>
"""
import re, sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

W = Path(__file__).resolve().parent.parent / 'wordsec'
files = [*W.glob('*.html'), *W.glob('*.js'), W / 'sets/index.json', *W.glob('sets/**/*.csv')]
chars = {c for f in files for c in f.read_text(encoding='utf-8')} | {chr(c) for c in range(0x20, 0x7f)}

font = TTFont(sys.argv[1])
chars = sorted(ord(c) for c in chars if ord(c) >= 0x20 and ord(c) in font.getBestCmap())
opt = subset.Options(flavor='woff2', layout_features=['*'])
s = subset.Subsetter(opt); s.populate(unicodes=chars); s.subset(font)
for n in font['name'].names:  # 줄인 글꼴은 원래 이름을 쓰지 않는다(OFL 예약 이름)
    if n.nameID in (1, 3, 4, 6, 16, 25): n.string = 'WordsecSans'
subset.save_font(font, str(W / 'font/core.woff2'), opt)

runs = []
for c in chars:
    if runs and c == runs[-1][1] + 1: runs[-1][1] = c
    else: runs.append([c, c])
rng = ', '.join(f'U+{a:x}' if a == b else f'U+{a:x}-{b:x}' for a, b in runs)
css = W / 'font/pretendard.css'
text = re.sub(r'\n/\* \[core\] \*/.*', '', css.read_text(encoding='utf-8'), flags=re.S).rstrip()
css.write_text(text + f"""

/* [core] 앱에서 쓰는 글자 전부. 맨 뒤에 있어 조각보다 먼저 쓰인다. tools/wordsec_font.py 가 만든다 */
@font-face {{
	font-family: 'Pretendard';
	font-style: normal;
	font-display: block;
	font-weight: 45 920;
	src: url(./core.woff2) format('woff2');
	unicode-range: {rng};
}}
""", encoding='utf-8')
print(len(chars), '글자', (W / 'font/core.woff2').stat().st_size // 1024, 'KB')
