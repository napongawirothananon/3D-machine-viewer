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
    overviewTitle: 'ภาพรวม: Chip → Spinning Zone → Winding Zone',
    overviewNote: 'ตำแหน่ง Winder ในช่อง Winder Bay เป็นค่าประมาณ (ASSUMED) ตามแนวเส้นด้ายในไฟล์ Take Up ยังไม่ได้วัดจริง',
    overviewLayout: 'ความสูงของแต่ละชั้นและระยะระหว่างเครื่องเป็นค่าประมาณ (ASSUMED) ส่วน Extruder, Heat Box, Spinbox และ Pack ต่อกันตามตำแหน่งในไฟล์ Blender',
    overviewRef: 'กล่องใส Heating Hood เป็นรูปทรงอ้างอิง ยังไม่มีโมเดล · ฝาของ Spinbox ปิดอยู่ ถ้าจะดู Pack ข้างใน ให้เอาเครื่องหมายหน้า ASM-07_Spinbox_Lids ออก',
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
    zoneWinderDesc: 'ชิ้นส่วนเครื่อง Winder',
    soonLabel: 'เร็วๆ นี้',
    packCardText: 'ดูเฉพาะ Pack Spinning 2X1184: ชิ้นส่วนและหัว Spinneret 144 รู ค่าที่เป็นการประมาณจะมีป้ายกำกับ',
    notePack: 'โมเดลนี้มาจากไฟล์ Pack ค่าที่ไม่มีในแบบเป็นการประมาณ (ASSUMED) หรือปรับสเกลจากแบบ (SCALED)',
    spinningTitle: 'Spinning Zone',
    toggleLabels: 'ป้ายชื่อ',
    flowPlay: 'ดูการไหล: Chip → ลูกด้าย',
    flowStop: 'หยุด',
    flowChip: 'Chip เข้า Micro Super',
    flowC1: 'C1 Feeding Zone',
    flowC1Text: 'เม็ด Chip ยังแข็งอยู่ ร่องสกรูลึกเพื่อรับเม็ดได้มาก สกรูหมุนพาเม็ดเดินหน้า ฮีตเตอร์ C1 เริ่มอุ่นเม็ดให้พร้อมหลอม',
    flowC2: 'C2 Melting Zone',
    flowC2Text: 'ร่องสกรูตื้นลง เม็ดถูกอัดแน่นกับผนังกระบอก ความร้อนจากฮีตเตอร์ C2 รวมกับแรงเฉือนทำให้เม็ดค่อยๆ หลอมจนหมด',
    flowC3: 'C3 Metering Zone',
    flowC3Text: 'Polymer หลอมแล้วและเต็มร่องสกรูที่ตื้น จึงไหลออกสม่ำเสมอและเกิดแรงดันส่งไปข้างหน้า ฮีตเตอร์ C3 คุมอุณหภูมิให้คงที่',
    flowC4: 'C4 Homogenizing Zone',
    flowC4Text: 'ผสม Polymer ให้เนื้อและอุณหภูมิเท่ากันทั้งหมดก่อนออกจาก Extruder ลายสีในภาพจึงค่อยๆ หายไป',
    flowChipText: 'Chip ลงจากเครื่องป้อน 2 ชุด ผสมกันในถัง Mixing Tank แล้วตกลงช่องรับของ Extruder',
    flowMeltText: 'Polymer ที่หลอมแล้วไหลผ่านท่อใน Heat Box ซึ่งรักษาความร้อนไว้ไม่ให้แข็งตัว',
    flowPumpText: 'ท่อแยกเข้า Metering Pump 2 ตัว ปั๊มจ่าย Polymer ในปริมาณเท่ากันไปยัง Pack ทั้ง 4 ลูก',
    flowPackText: 'เข้าทาง T-Block กระจายบน Dispersion plate ผ่านไส้กรองและรู Bridge plate เต็มช่องเหนือ Spinneret แล้วออกทางรู 144 รู',
    flowTakeUpText: 'เส้นใยที่รวมเป็นเส้นด้ายแล้ววิ่งผ่านลูกกลิ้ง Godet Roll ที่ดึงยืดเส้นด้าย',
    flowWinderText: 'เส้นด้ายถูกส่ายซ้ายขวาแล้วพันบนหลอดกระดาษ จนได้ลูกด้ายเต็มลูก',
    flowMelt: 'Polymer ในท่อ Heat Box',
    flowPump: 'Metering Pump แบ่งเข้า Pack',
    flowPack: 'ไหลผ่านภายใน Pack',
    flowCoolHeat: 'Cooling Set 1: รักษาความร้อน',
    flowCoolHeatText: 'ใต้ Pack มีกล่องหุ้มฉนวน (Heat-keeping Box) เก็บความร้อนไว้ เส้นใยที่เพิ่งออกจาก Spinneret จึงยังร้อนและยืดตัวได้ ไม่เย็นลงกะทันหัน',
    flowCoolAir: 'Cooling Set 2: เป่าลมเย็น',
    flowCoolAirText: 'ลมเย็นผ่าน Air Damper ที่ใช้ปรับปริมาณลม เข้า Air Box แล้วผ่านแผ่นรูกับตะแกรงกรองให้ลมเรียบเท่ากันทั้งหน้า ก่อนเป่าขวางเส้นใยจากด้านข้าง',
    flowCoolSet: 'Cooling Set 3: เส้นใย Set ตัว',
    flowCoolSetText: 'ลมพาความร้อนออก เส้นใยเปลี่ยนจาก Polymer เหลวเป็นของแข็ง ขนาดเส้นจึงคงที่ แล้วลง Yarn Tube ถ้าลมแรงไม่เท่ากัน เส้นใยจะสั่นและหนาบางไม่เท่ากัน',
    flowOil: 'Oiling Roller: รับน้ำมัน',
    flowOilText: 'เส้นใยแตะผิวลูกกลิ้ง Ceramic ที่หมุนจุ่มอยู่ในถาดน้ำมัน ฟิล์มน้ำมันบนผิวจึงติดไปกับเส้นใย และเส้นใยดูดซับ (Absorb) ไว้ น้ำมันช่วยลดแรงเสียดทานกับไฟฟ้าสถิต และให้เส้นใยเกาะกันเป็นเส้นเดียว',
    flowTakeUp: 'เส้นด้ายผ่าน Take Up',
    flowWinder: 'พันเป็นลูกด้าย',
    flowNote: 'ความเร็วและขนาด Chip ปรับให้มองเห็นง่าย ไม่ใช่ค่าจริง · การไหลในถังผสม ปั๊ม Air Box และฟิล์มน้ำมันเป็นภาพสมมุติ · ใน Pack ใช้ภาพผ่าครึ่งตามไฟล์ Blender',
    zoneSpinning: 'Spinning Zone',
    zoneWinding: 'Winding Zone',
    windingTitle: 'Winding Zone',
    homeFlow: 'Chip ถูกผสมใน Micro Super แล้วหลอมเป็น Polymer ใน Extruder ไหลผ่านท่อใน Heat Box และ Metering Pump เข้า Pack ออกมาเป็นเส้นใยลงผ่าน Chimney ไป Take Up และ Winder',
    zoneMicroDesc: 'เครื่องป้อน Chip 2 ชุด และถังผสม (Mixing Tank)',
    zoneHeatDesc: 'ท่อ Polymer, Metering Pump และช่องใส่ Pack 4 ช่อง',
    goSpinning: 'ดู Spinning Zone แบบต่อกัน',
    goWinding: 'ดู Winding Zone แบบต่อกัน',
    noteMicroSuper: 'โมเดลนี้มาจากไฟล์ Micro_Super_actual ค่าที่ไม่มีในแบบเป็นการประมาณ (ASSUMED)',
    noteHeatBox: 'โมเดลนี้ทำจากรูปถ่ายและคลิป ยังไม่มีแบบ ขนาดส่วนใหญ่เป็นค่าประมาณ (ASSUMED)',
  },
  en: {
    siteTitle: '3D Machine Room',
    navHome: 'Home',
    goOverview: 'Overview',
    overviewTitle: 'Overview: Chip → Spinning Zone → Winding Zone',
    overviewNote: 'The Winder position in the Winder Bay is an estimate (ASSUMED) that follows the yarn path of the Take Up file, not measured.',
    overviewLayout: 'Floor heights and the spacing between machines are estimates (ASSUMED). The Extruder, Heat Box, Spinbox and Packs are joined as in the Blender files.',
    overviewRef: 'The clear Heating Hood box is a reference shape; it has no model yet. The Spinbox lids are closed. To see the Packs inside, clear the tick at ASM-07_Spinbox_Lids.',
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
    zoneWinderDesc: 'Winder parts',
    soonLabel: 'Coming soon',
    packCardText: 'Pack Spinning 2X1184 only: parts and the 144-hole Spinneret; estimated values are labelled.',
    notePack: 'This model comes from the Pack file. Values not in the drawings are estimates (ASSUMED) or scaled from them (SCALED).',
    spinningTitle: 'Spinning Zone',
    toggleLabels: 'Labels',
    flowPlay: 'Watch the flow: chip to yarn',
    flowStop: 'Stop',
    flowChip: 'Chip into Micro Super',
    flowC1: 'C1 Feeding Zone',
    flowC1Text: 'The chips are still solid. The deep screw channel takes in many chips and the turning screw carries them forward while heater C1 starts to warm them.',
    flowC2: 'C2 Melting Zone',
    flowC2Text: 'The channel gets shallower and presses the chips against the barrel. Heat from heater C2 and shear in the material melt them little by little.',
    flowC3: 'C3 Metering Zone',
    flowC3Text: 'The polymer is molten and fills the shallow channel, so it flows evenly and builds up pressure. Heater C3 keeps the temperature steady.',
    flowC4: 'C4 Homogenizing Zone',
    flowC4Text: 'The polymer is mixed until its texture and temperature are the same all through, before it leaves the Extruder. The streaks in the picture fade.',
    flowChipText: 'Chips come down from two feeders, are mixed in the Mixing Tank and drop into the Extruder inlet.',
    flowMeltText: 'Molten polymer flows through the pipes of the Heat Box, which keep it hot so it cannot set.',
    flowPumpText: 'The pipe splits to two Metering Pumps. They send the same amount of polymer to each of the four Packs.',
    flowPackText: 'In through the T-Block, spread over the dispersion plate, through the filter and bridge plate holes, into the space above the Spinneret and out of its 144 holes.',
    flowTakeUpText: 'The filaments, now one yarn, pass over the Godet Rolls, which draw the yarn.',
    flowWinderText: 'The yarn moves from side to side and is wound on paper tubes until the packages are full.',
    flowMelt: 'Polymer in Heat Box pipes',
    flowPump: 'Metering Pump to Packs',
    flowPack: 'Through the inside of the Pack',
    flowCoolHeat: 'Cooling Set 1: keep the heat',
    flowCoolHeatText: 'An insulated box (Heat-keeping Box) under the Pack holds the heat, so filaments that have just left the Spinneret stay hot and can stretch instead of cooling suddenly.',
    flowCoolAir: 'Cooling Set 2: blow cool air',
    flowCoolAirText: 'Cool air passes the Air Damper, which sets the amount, and enters the Air Box. The perforated plate and filter meshes make it even over the whole face before it blows across the filaments from the side.',
    flowCoolSet: 'Cooling Set 3: filaments set',
    flowCoolSetText: 'The air carries the heat away and the filaments turn from liquid polymer to solid, which fixes their thickness. They then enter the Yarn Tube. Uneven air makes the filaments shake and their thickness vary.',
    flowOil: 'Oiling Roller: take on oil',
    flowOilText: 'The filaments touch a ceramic roller that turns in the oil tray. The oil film on its surface passes to the filaments, which absorb it. Oil lowers friction and static and holds the filaments together as one yarn.',
    flowTakeUp: 'Yarn through Take Up',
    flowWinder: 'Winding the package',
    flowNote: 'Speed and chip size are set for easy viewing, not real values. Flow inside the hopper, pumps and Air Box and the oil film are assumed. The Packs are cut in half, as in the Blender file.',
    zoneSpinning: 'Spinning Zone',
    zoneWinding: 'Winding Zone',
    windingTitle: 'Winding Zone',
    homeFlow: 'Chips are mixed in the Micro Super and melted to polymer in the Extruder. The polymer flows through the Heat Box pipes and the Metering Pumps into the Packs, and leaves as filaments down the Chimney to the Take Up and Winder.',
    zoneMicroDesc: 'Two chip feeders and the Mixing Tank',
    zoneHeatDesc: 'Polymer pipes, Metering Pumps and four Pack bays',
    goSpinning: 'See the Spinning Zone joined together',
    goWinding: 'See the Winding Zone joined together',
    noteMicroSuper: 'From the Micro_Super_actual file. Values not in a drawing are estimates (ASSUMED).',
    noteHeatBox: 'Built from photos and clips; there is no drawing yet. Most sizes are estimates (ASSUMED).',
  },
  ja: {
    siteTitle: '3D機械ルーム',
    navHome: 'ホーム',
    goOverview: '全体表示',
    overviewTitle: '全体: Chip → Spinning Zone → Winding Zone',
    overviewNote: 'Winder Bay 内の Winder 位置は推定値 (ASSUMED) で、Take Up ファイルの糸道に合わせています (実測ではありません)。',
    overviewLayout: '各階の高さと機械間の距離は推定値 (ASSUMED) です。Extruder、Heat Box、Spinbox、Pack は Blender ファイルの位置どおりに接続しています。',
    overviewRef: '透明な Heating Hood は参考形状で、モデルはまだありません。Spinbox のふたは閉じています。中の Pack を見るには ASM-07_Spinbox_Lids のチェックを外してください。',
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
    zoneWinderDesc: 'Winder の部品',
    soonLabel: '近日公開',
    packCardText: 'Pack Spinning 2X1184 のみ: 部品と 144 穴の Spinneret。推定値には表示があります。',
    notePack: 'このモデルは Pack ファイルに基づきます。図面にない値は推定 (ASSUMED) または図面から縮尺調整 (SCALED) です。',
    spinningTitle: 'Spinning Zone',
    toggleLabels: 'ラベル',
    flowPlay: '流れを見る：チップから糸へ',
    flowStop: '停止',
    flowChip: 'チップを Micro Super へ',
    flowC1: 'C1 Feeding Zone',
    flowC1Text: 'チップはまだ固体です。深いスクリュー溝が多くのチップを受け入れ、回転で前へ送ります。ヒーター C1 が温め始めます。',
    flowC2: 'C2 Melting Zone',
    flowC2Text: '溝が浅くなり、チップはシリンダー壁に押し付けられます。ヒーター C2 の熱とせん断で少しずつ溶けます。',
    flowC3: 'C3 Metering Zone',
    flowC3Text: '溶けたポリマーが浅い溝を満たし、均一に流れて圧力が生まれます。ヒーター C3 が温度を一定に保ちます。',
    flowC4: 'C4 Homogenizing Zone',
    flowC4Text: 'Extruder を出る前に、ポリマーの状態と温度が均一になるまで混ぜます。図の縞模様が消えていきます。',
    flowChipText: '2 台のフィーダーから落ちたチップが Mixing Tank で混ざり、Extruder の入口に入ります。',
    flowMeltText: '溶けたポリマーが Heat Box の配管を流れます。固まらないように保温されています。',
    flowPumpText: '配管は 2 台の Metering Pump に分かれ、4 つの Pack に同じ量のポリマーを送ります。',
    flowPackText: 'T-Block から入り、Dispersion plate の上に広がり、フィルターと Bridge plate の穴を通り、Spinneret の 144 個の穴から出ます。',
    flowTakeUpText: '1 本にまとまった糸が Godet Roll で延伸されます。',
    flowWinderText: '糸は左右に振られながら紙管に巻かれ、パッケージになります。',
    flowMelt: 'Heat Box 配管のポリマー',
    flowPump: 'Metering Pump から Pack へ',
    flowPack: 'Pack 内部を通過',
    flowCoolHeat: 'Cooling Set 1: 保温',
    flowCoolHeatText: 'Pack の下の保温筒 (Heat-keeping Box) が熱を保ちます。Spinneret を出たばかりの繊維は急に冷えず、熱いまま伸びることができます。',
    flowCoolAir: 'Cooling Set 2: 冷風',
    flowCoolAirText: '冷風は風量を調整する Air Damper を通って Air Box に入ります。多孔板とフィルターメッシュで風を均一にしてから、繊維の横から吹き付けます。',
    flowCoolSet: 'Cooling Set 3: 繊維の固化',
    flowCoolSetText: '風が熱を奪い、繊維は液体のポリマーから固体になり、太さが決まります。その後 Yarn Tube に入ります。風が不均一だと繊維が揺れ、太さがばらつきます。',
    flowOil: 'Oiling Roller: 油剤の付与',
    flowOilText: '繊維は、油剤トレイに浸って回るセラミックローラーに触れます。表面の油膜が繊維に移り、吸収されます。油剤は摩擦と静電気を減らし、繊維を 1 本の糸にまとめます。',
    flowTakeUp: '糸が Take Up を通過',
    flowWinder: 'パッケージに巻取り',
    flowNote: '速度とチップの大きさは見やすくするための設定で、実際の値ではありません。ホッパー、ポンプ、Air Box 内部の流れと油膜は仮定です。Pack は Blender ファイルどおりの断面表示です。',
    zoneSpinning: 'Spinning Zone',
    zoneWinding: 'Winding Zone',
    windingTitle: 'Winding Zone',
    homeFlow: 'Chip は Micro Super で混合され、Extruder で溶けてポリマーになります。Heat Box の配管と Metering Pump を通って Pack に入り、フィラメントとして Chimney を下り、Take Up と Winder へ進みます。',
    zoneMicroDesc: 'Chip フィーダー 2 台と混合タンク (Mixing Tank)',
    zoneHeatDesc: 'ポリマー配管、Metering Pump、Pack 用の 4 区画',
    goSpinning: 'Spinning Zone をつないで見る',
    goWinding: 'Winding Zone をつないで見る',
    noteMicroSuper: 'Micro_Super_actual ファイルのモデルです。図面にない値は推定値 (ASSUMED) です。',
    noteHeatBox: '写真と動画から作成しました。図面はまだなく、寸法の多くは推定値 (ASSUMED) です。',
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
const ZONES = [['spinning.html', 'Spinning Zone'], ['microsuper.html', 'Micro Super'], ['extruder.html', 'Extruder'], ['heatbox.html', 'Heat Box'], ['pack.html', 'Pack'], ['chimney.html', 'Chimney'], ['winding.html', 'Winding Zone'], ['takeup.html', 'Take Up'], ['winder.html', 'Winder']];
export function mountLangPicker() {
  const here = location.pathname.split('/').pop();
  document.querySelectorAll('[data-zone-nav]').forEach(nav => {
    for (const [href, name] of ZONES) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = name;
      if (href === here) a.setAttribute('aria-current', 'page');
      nav.appendChild(a);
    }
  });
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
