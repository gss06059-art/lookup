// 내장 일보 데이터 없음 — 앱 첫 실행 후 [일보 엑셀 올리기]로 자동화 운영 일보(.xlsx)를 넣으면
// 브라우저에서 파싱해 IndexedDB에 저장합니다. (이 파일에는 사내 설비 데이터가 들어가지 않습니다.)
window.EQUIP_DATA = {
  updated: "",
  source: "",
  stats: {
    rows: 0,
    general: 0,
    red: 0,
    keys: 0,
    activeKeys: 0,
    redOnlyKeys: 0,
    toggleKeys: 0,
    toggleWhiteKeys: 0,
    toggleRedKeys: 0
  },
  hot_gun: [],
  items: {},
  booster: {}
};
