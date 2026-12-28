# 평택 설비 호기 조회 APK (P-PJT 전용)

평택(P-PJT) 현장에서 쓰는 **Android APK** 프로젝트입니다 (Capacitor + GitHub Actions 자동 빌드).
기흥·화성용 앱과 완전히 별도이며, `SPARE`·`하루 작업`·`HN2 케이블 이력` 탭은 없이 **호기 조회 전용**입니다.

## 포함된 기능
- **호기 조회**: 설비ID / C/H / 시리얼번호 / 모델명 / 기둥번호 검색 (`호기명-1` → `호기명-PM1` 자동 매칭)
- **고정 복붙 출력 형식**
  ```
  {설비ID}-{C/H}
  {단지} / {라인} / {층수} / {기둥번호(BAY가 다르면 기둥 X · BAY Y)} / {공정} / {세부공정(PCS)} / {TOOL MAKER} / {TOOL MODEL}
  {MODEL} / {SERIAL-NO}
  HN2 {미사용 또는 MAKER}
  S/C {MAKER 또는 N/A} / G/V {MAKER 또는 N/A} / H/J {MAKER 또는 N/A}
  셋업 {YYYY-MM-DD}
  턴온 {YYYY-MM-DD}
  가동 {MTBF}
  ```
- **빨간 글씨 규칙**: `FFFF0000` · `00FF0000` · `FFEE0000` · `FFC00000` 빨간 글씨 행은 제외하고, 일반 글씨(사용 중) 행이 하나도 없을 때만 `(빨간 글씨 항목)`으로 표시
- **DRY / BOOSTER**: 같은 호기에 둘 다 있으면 DRY 우선, 카드 안에서 `DRY | BOOSTER` 전환
- **복사 버튼**: `navigator.clipboard` → `execCommand('copy')` → 선택 유지 순서로 동작하는 WebView 대응 fallback
- **일보 엑셀 올리기** (내장 데이터 없음)
  - 앱 첫 실행 시 데이터는 비어 있고, 상단 **`일보 엑셀 올리기`**로 `P-PJT 자동화 운영 일보(.xlsx)`를 고르면 브라우저 안에서 바로 `이력` 시트를 파싱합니다.
  - `SheetJS`(`www/xlsx.full.min.js`, 0.20.3, 오프라인)로 셀 값을 읽고, `xl/styles.xml`·시트 XML을 직접 읽어 글자색을 판별합니다. (SheetJS CE의 `cellStyles`는 배경만 읽고 폰트 색은 읽지 않음)
  - 한 행에서 빨간 글씨 셀이 20개 이상이거나 과반이면 빨간 글씨 이력 행으로 봅니다. 글자색을 읽지 못한 파일(예: `.xls`)은 빨간 글씨 구분 없이 표시하고 상단에 주의 문구를 띄웁니다.
  - 파싱한 데이터는 **`IndexedDB`**에 저장돼 앱을 다시 열어도 오프라인으로 유지되며, 상단의 **`기본 일보로 되돌리기`**로 비울 수 있습니다.

## APK 받는 방법 (GitHub Actions)
1. 이 프로젝트를 GitHub 저장소 `main` 브랜치에 push
2. 저장소 상단 **`Actions`** 탭 → **`Build Android APK`** 실행 확인
3. 완료되면 실행 화면 하단 **`Artifacts` → `ppjt-lookup-apk`** 다운로드 → 압축 해제 후 `app-debug.apk` 폰에 설치

## 파일 구성
- `www/index.html` — 앱 본체 (단일 파일)
- `www/data.js` — 빈 내장 데이터 스키마 (사내 설비 데이터 없음, 앱에서 올린 엑셀은 기기의 IndexedDB에만 저장)
- `www/xlsx.full.min.js` — SheetJS 0.20.3 (오프라인 파싱용)
- `.github/workflows/build-apk.yml` — APK 자동 빌드 (artifact `ppjt-lookup-apk`)
