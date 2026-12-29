// All interface text for the viewer pages. Edit wording here only.
// Languages: th = ไทย, en = English, ja = 日本語.
// Each key in STRINGS.th must also exist in en and ja; applyLang() falls back to th.

export const LANGS = [
  { code: 'th', name: 'ไทย' },
  { code: 'en', name: 'English' },
  { code: 'ja', name: '日本語' },
];

export const STRINGS = {
  th: {
    siteTitle: 'ห้องดูเครื่องจักร 3D',
    navHome: 'หน้าแรก',
    goOverview: 'ภาพรวม',
    overviewTitle: 'ภาพรวมไลน์ผลิต: Extruder → Chimney → Take Up → Winder',
    overviewNote: 'ตำแหน่ง Winder ในช่อง Winder Bay เป็นค่าประมาณ (ASSUMED) จากไฟล์ Take_Up_with_Winder ยังไม่ได้วัดจริง',
    overviewLayout: 'ตำแหน่งและระยะระหว่างเครื่องเป็นค่าประมาณ (ASSUMED) รอแบบ EFD มาปรับจริง ยังไม่มีท่อ พื้น หรือเส้นด้ายที่เพิ่มขึ้นมาเอง',
    overviewRef: 'Spinbox และ Metering Pump เป็นรูปทรงอ้างอิง (Reference) ไม่ใช่โมเดลจริง ขนาดและตำแหน่งเป็นค่าประมาณ (ASSUMED)',
    langLabel: 'ภาษา',
    // home
    homeIntro: 'เลือกโซนของไลน์ผลิตที่ต้องการดู ตามทางเดินของเส้นด้าย',
    goVideos: 'ดูวิดีโอ',
    goWinder: 'ดู Winder HW-19C',
    goTakeUp: 'ดู Take Up',
    goExtruder: 'ดู Extruder P75-25',
    extruderCardText: 'ดูเฉพาะเครื่อง Extruder P75-25: ชิ้นส่วนตามแบบ 1LO3507A (ค่าที่เป็นการประมาณจะมีป้ายกำกับ)',
    videosTitle: 'วิดีโอการทำงาน',
    videosNote: 'ยังไม่มีไฟล์ในช่องที่ว่าง จะเพิ่มทีหลัง',
    comingSoon: 'ยังไม่มีไฟล์',
    futureTitle: 'เครื่องที่จะเพิ่มในอนาคต',
    futureEmpty: 'เครื่องว่าง ยังไม่มีโมเดล',
    // machine pages
    partsTitle: 'ชิ้นส่วนเครื่อง',
    showAll: 'แสดงทั้งหมด',
    resetView: 'มุมมองเริ่มต้น',
    selectedHeading: 'ข้อมูลที่เลือก (Select)',
    selectHint: 'คลิกชิ้นส่วนในฉากหรือในรายการ',
    hintMouse: 'ลากซ้าย: หมุน · ลากกลาง: เลื่อน · ล้อเมาส์: ซูม · คลิกขวาที่ชิ้นส่วน: เมนู Hide / Select',
    statusLabel: 'สถานะ',
    hidden: 'ซ่อนอยู่',
    shown: 'แสดงอยู่',
    pieces: 'ชิ้น',
    loading: 'กำลังโหลด',
    loaded: 'โหลดแล้ว',
    loadFailed: 'โหลดโมเดลไม่สำเร็จ (ต้องเปิดผ่านเซิร์ฟเวอร์ ไม่ใช่ดับเบิลคลิกไฟล์)',
    // right-click menu
    hidePart: 'Hide: ซ่อนชิ้นนี้',
    showPart: 'Show: แสดงชิ้นนี้',
    hideComp: 'Hide: ซ่อนชิ้นส่วนนี้',
    showComp: 'Show: แสดงชิ้นส่วนนี้',
    isolate: 'Select: แสดงเฉพาะชิ้นนี้',
    showAllComp: 'Show all: แสดงทุกชิ้นส่วน',
    // part info
    propType: 'ชนิด',
    propSize: 'ขนาด X×Y×Z (มม.)',
    propLoc: 'ตำแหน่ง X, Y, Z (มม.)',
    propCustom: 'Custom Properties',
    noCustom: '(ไม่มี)',
    noData: 'ไม่มีข้อมูลเพิ่มเติมสำหรับชิ้นนี้',
    // notes
    noteWinderBay: 'ตำแหน่ง Winder ในช่อง Winder Bay ของ Take Up เป็นค่าประมาณ (ASSUMED) ยังไม่ได้วัดจริง',
    noteRef: 'Ref_* ในไฟล์ Winder เป็นรูปร่างประมาณจากภาพ ไม่ใช่ชิ้นที่ยืนยันแล้ว',
    noteExtruder: 'โมเดลนี้อ้างอิงแบบ 1LO3507A ค่าที่ไม่มีในแบบเป็นการประมาณ (ASSUMED) หรือปรับสเกลจากแบบ (SCALED)',
    goChimney: 'ดู Chimney JQC-5100T',
    chimneyCardText: 'ดูเฉพาะเครื่อง Chimney JQC-5100T: ชิ้นส่วนจากไฟล์ Chimney_Air ค่าที่เป็นการประมาณจะมีป้ายกำกับ',
    noteChimney: 'โมเดลนี้มาจากไฟล์ Chimney_Air ค่าที่ไม่มีในแบบเป็นการประมาณ (ASSUMED) หรือปรับสเกลจากแบบ (SCALED)',
    goPack: 'ดู Pack Spinning 2X1184',
    zoneFlowLabel: 'โซนของไลน์ผลิต (ตามทางเดินของเส้นด้าย)',
    zoneExtruderDesc: 'ชิ้นส่วนเครื่องอัดเส้น ตามแบบ 1LO3507A',
    zonePackDesc: 'หัว Spinneret 144 รู และชิ้นส่วนชุดแพ็ก',
    zoneChimneyDesc: 'ตู้ Chimney และชิ้นส่วนลม (จากไฟล์ Chimney_Air)',
    zoneTakeUpDesc: 'ส่วนพันด้ายตามแบบ (ค่าประมาณมีป้ายกำกับ)',
    zoneWinderDesc: 'ชิ้นส่วนเครื่อง Winder พร้อมวิดีโอการทำงาน',
    soonLabel: 'เร็วๆ นี้',
    packCardText: 'ดูเฉพาะ Pack Spinning 2X1184: ชิ้นส่วนและหัว Spinneret 144 รู ค่าที่เป็นการประมาณจะมีป้ายกำกับ',
    notePack: 'โมเดลนี้มาจากไฟล์ Pack ค่าที่ไม่มีในแบบเป็นการประมาณ (ASSUMED) หรือปรับสเกลจากแบบ (SCALED)',
  },
  en: {
    siteTitle: '3D Machine Room',
    navHome: 'Home',
    goOverview: 'Overview',
    overviewTitle: 'Line overview: Extruder → Chimney → Take Up → Winder',
    overviewNote: 'The Winder position in the Winder Bay is an estimate (ASSUMED) from the combined Take_Up_with_Winder file, not measured.',
    overviewLayout: 'Positions and spacing between machines are estimates (ASSUMED) until the EFD drawing is available. No pipes, floor or yarn path have been added.',
    overviewRef: 'The Spinbox and Metering Pump are reference shapes, not real models. Size and position are estimates (ASSUMED).',
    langLabel: 'Language',
    homeIntro: 'Choose a production line zone to view, following the yarn path.',
    goVideos: 'Watch videos',
    goWinder: 'View Winder HW-19C',
    goTakeUp: 'View Take Up',
    goExtruder: 'View Extruder P75-25',
    extruderCardText: 'Extruder P75-25 only: parts from drawing 1LO3507A; estimated values are labelled.',
    videosTitle: 'Operation videos',
    videosNote: 'Empty slots have no file yet; they will be added later.',
    comingSoon: 'No file yet',
    futureTitle: 'Machines to be added',
    futureEmpty: 'Empty slot, no model yet',
    partsTitle: 'Machine parts',
    showAll: 'Show all',
    resetView: 'Default view',
    selectedHeading: 'Selected part (Select)',
    selectHint: 'Click a part in the scene or in the list',
    hintMouse: 'Left drag: rotate · Middle drag: pan · Wheel: zoom · Right-click a part: Hide / Select menu',
    statusLabel: 'Status',
    hidden: 'Hidden',
    shown: 'Shown',
    pieces: 'parts',
    loading: 'Loading',
    loaded: 'Loaded',
    loadFailed: 'Model failed to load (open through the server, not by double-clicking the file)',
    hidePart: 'Hide: hide this part',
    showPart: 'Show: show this part',
    hideComp: 'Hide: hide this component',
    showComp: 'Show: show this component',
    isolate: 'Select: show only this component',
    showAllComp: 'Show all: show every component',
    propType: 'Type',
    propSize: 'Size X×Y×Z (mm)',
    propLoc: 'Position X, Y, Z (mm)',
    propCustom: 'Custom properties',
    noCustom: '(none)',
    noData: 'No extra data for this part',
    noteWinderBay: 'The Winder position in the Take Up Winder Bay is an estimate (ASSUMED), not measured.',
    noteRef: 'Ref_* parts in the Winder file are shapes estimated from photos, not confirmed parts.',
    noteExtruder: 'This model follows drawing 1LO3507A. Values not in the drawing are estimates (ASSUMED) or scaled from the drawing (SCALED).',
    goChimney: 'View Chimney JQC-5100T',
    chimneyCardText: 'Chimney JQC-5100T only: parts from the Chimney_Air file; estimated values are labelled.',
    noteChimney: 'This model comes from the Chimney_Air file. Values not in the drawings are estimates (ASSUMED) or scaled from them (SCALED).',
    goPack: 'View Pack Spinning 2X1184',
    zoneFlowLabel: 'Production line zones (in yarn path order)',
    zoneExtruderDesc: 'Extruder parts, from drawing 1LO3507A',
    zonePackDesc: 'Spinneret head with 144 holes and pack parts',
    zoneChimneyDesc: 'Chimney cabinet and air parts (from the Chimney_Air file)',
    zoneTakeUpDesc: 'Take Up winding parts (estimates are labelled)',
    zoneWinderDesc: 'Winder parts, with operation videos',
    soonLabel: 'Coming soon',
    packCardText: 'Pack Spinning 2X1184 only: parts and the 144-hole Spinneret; estimated values are labelled.',
    notePack: 'This model comes from the Pack file. Values not in the drawings are estimates (ASSUMED) or scaled from them (SCALED).',
  },
  ja: {
    siteTitle: '3D機械ルーム',
    navHome: 'ホーム',
    goOverview: '全体表示',
    overviewTitle: '全体: Extruder → Chimney → Take Up → Winder',
    overviewNote: 'Winder Bay 内の Winder 位置は推定値 (ASSUMED) で、統合ファイル Take_Up_with_Winder に基づく実測ではありません。',
    overviewLayout: '各機械の位置と間隔は推定値 (ASSUMED) です。EFD 図面が届くまで配管・床・糸経路は追加していません。',
    overviewRef: 'Spinbox と Metering Pump は参考用の形状で、実物のモデルではありません。寸法と位置は推定値 (ASSUMED) です。',
    langLabel: '言語',
    homeIntro: '糸の流れに沿って、見たい生産ラインのゾーンを選んでください。',
    goVideos: '動画を見る',
    goWinder: 'Winder HW-19C を見る',
    goTakeUp: 'Take Up を見る',
    goExtruder: 'Extruder P75-25 を見る',
    extruderCardText: 'Extruder P75-25 のみ: 図面 1LO3507A に基づく部品。推定値には表示があります。',
    videosTitle: '動作動画',
    videosNote: '空き枠はまだファイルがありません。後で追加します。',
    comingSoon: 'ファイルなし',
    futureTitle: '今後追加する機械',
    futureEmpty: '空き枠、モデルはまだありません',
    partsTitle: '機械の部品',
    showAll: 'すべて表示',
    resetView: '初期表示',
    selectedHeading: '選択中の部品 (Select)',
    selectHint: 'シーンまたはリストで部品をクリック',
    hintMouse: '左ドラッグ: 回転 · 中ドラッグ: 移動 · ホイール: ズーム · 部品を右クリック: Hide / Select メニュー',
    statusLabel: '状態',
    hidden: '非表示',
    shown: '表示中',
    pieces: '個',
    loading: '読み込み中',
    loaded: '読み込み完了',
    loadFailed: 'モデルの読み込みに失敗しました（ファイルを直接開かず、サーバー経由で開いてください）',
    hidePart: 'Hide: この部品を隠す',
    showPart: 'Show: この部品を表示',
    hideComp: 'Hide: この部品群を隠す',
    showComp: 'Show: この部品群を表示',
    isolate: 'Select: この部品群だけ表示',
    showAllComp: 'Show all: すべての部品群を表示',
    propType: '種類',
    propSize: 'サイズ X×Y×Z (mm)',
    propLoc: '位置 X, Y, Z (mm)',
    propCustom: 'カスタムプロパティ',
    noCustom: '(なし)',
    noData: 'この部品の追加情報はありません',
    noteWinderBay: 'Take Up の Winder Bay 内の Winder 位置は推定値 (ASSUMED) で、実測ではありません。',
    noteRef: 'Winder ファイルの Ref_* は写真から推定した形状で、確認済みの部品ではありません。',
    noteExtruder: 'このモデルは図面 1LO3507A に基づきます。図面にない値は推定 (ASSUMED) または図面から縮尺調整 (SCALED) です。',
    goChimney: 'Chimney JQC-5100T を見る',
    chimneyCardText: 'Chimney JQC-5100T のみ: Chimney_Air ファイルの部品。推定値には表示があります。',
    noteChimney: 'このモデルは Chimney_Air ファイルに基づきます。図面にない値は推定 (ASSUMED) または図面から縮尺調整 (SCALED) です。',
    goPack: 'Pack Spinning 2X1184 を見る',
    zoneFlowLabel: '生産ラインのゾーン (糸の流れ順)',
    zoneExtruderDesc: '押出機の部品、図面 1LO3507A に基づく',
    zonePackDesc: '144 穴の Spinneret ヘッドとパック部品',
    zoneChimneyDesc: 'Chimney キャビネットと送風部品 (Chimney_Air ファイル)',
    zoneTakeUpDesc: 'Take Up の巻取り部品 (推定値には表示あり)',
    zoneWinderDesc: 'Winder の部品と動作動画',
    soonLabel: '近日公開',
    packCardText: 'Pack Spinning 2X1184 のみ: 部品と 144 穴の Spinneret。推定値には表示があります。',
    notePack: 'このモデルは Pack ファイルに基づきます。図面にない値は推定 (ASSUMED) または図面から縮尺調整 (SCALED) です。',
  },
};

const KEY = 'viewer-lang';

// ?lang=en (or th, ja) in the URL overrides the saved choice; used for review screenshots.
export function getLang() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  if (STRINGS[fromUrl]) return fromUrl;
  const saved = localStorage.getItem(KEY);
  return STRINGS[saved] ? saved : 'th';
}

// t('key') returns the text for the current language, falling back to Thai.
export function t(key) {
  const lang = getLang();
  return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.th[key] || key;
}

// Sets text of every [data-i18n] element and the language <select> if present.
export function applyLang(code) {
  if (STRINGS[code]) {
    localStorage.setItem(KEY, code);
    // a choice made on the page replaces any ?lang= in the URL, so the saved choice wins on reload
    const u = new URL(location.href);
    if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(null, '', u); }
  }
  document.documentElement.lang = getLang();
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll('select[data-lang-picker]').forEach(sel => {
    sel.value = getLang();
  });
  document.dispatchEvent(new CustomEvent('langchange', { detail: getLang() }));
}

// Builds the language <select> into every element with data-lang-picker.
export function mountLangPicker() {
  document.querySelectorAll('[data-lang-slot]').forEach(slot => {
    const sel = document.createElement('select');
    sel.dataset.langPicker = '1';
    sel.className = 'lang-picker';
    sel.setAttribute('aria-label', t('langLabel'));
    for (const l of LANGS) {
      const o = document.createElement('option');
      o.value = l.code;
      o.textContent = l.name;
      sel.appendChild(o);
    }
    sel.addEventListener('change', () => applyLang(sel.value));
    slot.appendChild(sel);
  });
  applyLang(getLang());
}
