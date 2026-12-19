# 세종의 야망

1430년대 조선에서 출발하는 대항해 게임입니다. 설치 없이 브라우저에서 바로 실행됩니다. (성인용, 18세 이상)

- 현재 올라간 버전: `VERSION.txt` 참고 (첫 업로드 v0.32.1, 2026-12-19)

## 폰·PC 브라우저에서 바로 하기

GitHub Pages가 켜져 있으면 아래 주소로 열립니다.

**https://drasia999.github.io/Ambition-of-Sejong/**

폰에서는 주소를 연 뒤 브라우저 메뉴의 「홈 화면에 추가」를 누르면 앱처럼 쓸 수 있습니다.

## PC에서 내려받아 하기 (로컬 실행)

`index.html`을 더블클릭하면 브라우저 보안 때문에 그림·음악 일부가 안 열립니다. 저장소 폴더에서 아래 한 줄로 작은 서버를 띄우고 주소로 여세요.

```
python -m http.server 8000
```

그다음 브라우저에서 http://localhost:8000 을 엽니다. (macOS·리눅스에서 `python`이 없으면 `python3`) 
Python이 없고 Node.js가 있으면 `npx serve .` 도 됩니다.

## 파일 구성

- `index.html` 게임 본체, `jv_*.js` 게임 코드, `assets/` 그림·음악·영상
- `tools/sync.sh` 새 빌드 사본을 이 저장소에 맞추는 스크립트

## 새 버전 올리는 법 (관리용)

```
tools/sync.sh <사이트 사본 폴더> <이 저장소 폴더>
git add -A && git commit -m "v0.xx" && git push
```

`sync.sh`는 claude.ai 전용 자료 보관 경로(`/_blob/`)를 github.io에서는 쓰지 않도록 `index.html`의 한 줄(`BLOBOK`)만 고칩니다. 음악·영상은 저장소의 `assets/` 파일을 씁니다.
