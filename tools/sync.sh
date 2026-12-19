#!/bin/bash
# 사용: sync.sh <사이트 사본 폴더> <저장소 폴더>
# 사본(index.html·jv_*.js·assets/)을 저장소에 그대로 맞추고, GitHub Pages용으로 index.html 한 줄만 고친다.
set -euo pipefail
SRC="$1"; DST="$2"
find "$DST" -mindepth 1 -maxdepth 1 ! -name .git ! -name README.md ! -name .nojekyll ! -name tools -exec rm -rf {} +
cp -a "$SRC"/. "$DST"/
rm -f "$DST/NOT_BYTE_IDENTICAL.txt"
# 아티팩트 전용 자료 보관(/_blob/)은 깃허브에 없으므로, github.io에서는 저장소 안 파일을 바로 쓰게 함
python3 - "$DST/index.html" <<'PY'
import sys,re
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
old="const BLOBOK="
if "github\\.io" not in s:
    assert s.count(old)==1, "BLOBOK 줄을 못 찾음"
    s=s.replace(old,"const BLOBOK=!/github\\.io$/.test(location.hostname)&&(",1)
    # 줄 끝 ; 앞에 괄호 닫기
    i=s.index("const BLOBOK="); j=s.index(";",i)
    s=s[:j]+")"+s[j:]
    open(p,'w',encoding='utf-8').write(s)
PY
touch "$DST/.nojekyll"
big=$(find "$DST" -type f -size +95M -not -path "*/.git/*"); [ -n "$big" ] && echo "95MB 넘는 파일: $big" || true
