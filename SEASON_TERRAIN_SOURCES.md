# 계절 지도와 지형 상세 자료

**계절**: 이 작업에서 새로 생성한 탑다운 수묵·채색 원화. 벚꽃, 푸른 여름 숲, 단풍, 눈이 쌓인 침엽수 네 가지를 한 아틀라스로 제작했다. 그림 원본을 각 위도의 실제 항해 마스크 내부에 합성한다. 항구·항로·저장 데이터나 기존 지도 파일은 대체하지 않는다.

**산맥**: NOAA National Centers for Environmental Information: Amante, C. and B. W. Eakins, ETOPO1 1 Arc-Minute Global Relief Model (2009), public-domain. Derived sample grid: [Worldsmith 8192×4096 ETOPO1 encoding](https://github.com/TheDatawiz-dot/Worldsmith/blob/master/data/earth-heightmap.png), verified with its [encoder](https://github.com/TheDatawiz-dot/Worldsmith/blob/master/tools/build-earth-heightmap.mjs). Terrain colors, hill shading and water masks are generated specifically for this game. Korean range orientation checked against [국토지리정보원 대한민국 국가지도집](https://nationalatlas.ngii.go.kr/pages/page_4071.php) and [태백산맥, 한국민족문화대백과사전](https://encykorea.aks.ac.kr/Article/E0058925).
**하천**: [Natural Earth 1:10m Rivers & Lake Centerlines](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/), v5.0.0, public domain. 항로가 아니라 지도에 보이는 물줄기다. 이 자료의 선형에 없거나 표출 규칙상 축척이 낮아 읽히지 않는 소하천은 더하지 않았다.

- 최종 배포 대상: `assets/season/*.webp`, `assets/terrain_detail/*.webp`
- QA: `map-manifest.json`, `terrain-manifest.json`, `season-proof.jpg`, `terrain-compare.jpg` 및 `terrain-proof-*.jpg`.
- 개발 원본 `geodata/`, 스크립트, 비교 이미지와 원화 JPG는 게임이 로딩하는 파일이 아니다.
