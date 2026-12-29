// Text of pfy.html in Thai, English and Japanese. General knowledge about polyester filament yarn only:
// no company facts, product list, capacity or process values.
import { mountLangPicker, getLang } from './i18n.js?v=20261229b';
const S = {
th: {
 intro: 'PFY ย่อมาจาก Polyester Filament Yarn คือเส้นด้ายโพลีเอสเตอร์แบบใยยาว แผนก PFY เปลี่ยนเม็ด Chip ให้เป็นลูกด้ายที่พร้อมนำไปใช้ต่อ',
 whatT: 'PFY คืออะไร',
 p: 'โพลีเอสเตอร์ เป็นพลาสติกที่หลอมด้วยความร้อนได้ เริ่มต้นจากเม็ดเล็กๆ ที่เรียกว่า Chip',
 f: 'เส้นใยที่ยาวต่อเนื่องไม่ขาดช่วง ได้จากการดัน Polymer ที่หลอมแล้วผ่านรูเล็กๆ',
 y: 'เส้นด้าย คือเส้นใยหลายเส้นที่รวมกันเป็นเส้นเดียว แล้วพันเก็บเป็นลูกด้าย',
 longT: 'ใยยาว (Filament)', longP: 'เส้นใยยาวตลอดทั้งเส้นด้าย ผิวจึงเรียบ และมีปลายขนน้อย',
 shortT: 'ใยสั้น (Staple)', shortP: 'เช่น ฝ้าย ต้องนำใยสั้นมาปั่นรวมกันก่อนจึงเป็นเส้นด้าย ผิวจึงฟูกว่า',
 useT: 'เส้นด้ายใยยาวใช้ทำอะไร',
 u1T: 'งานทั่วไป', u1P: 'เน้นผิวเรียบ ความเงา สี และสัมผัสของผ้า', u1L: ['เสื้อผ้าและชุดกีฬา', 'ผ้าซับใน', 'ผ้าม่านและผ้าบุเฟอร์นิเจอร์'],
 u2T: 'งานอุตสาหกรรม (High Tenacity)', u2P: 'เน้นความเหนียว รับแรงดึงได้สูงและยืดตัวน้อย', u2L: ['เข็มขัดนิรภัยและสายรัด', 'เชือกและตาข่าย', 'ผ้าใบเคลือบ สายพานลำเลียง และผ้าเสริมแรงในยาง'],
 general: 'ข้อมูลส่วนนี้เป็นความรู้ทั่วไปของเส้นด้ายโพลีเอสเตอร์ ไม่ใช่รายการสินค้าของแผนก',
 stepT: 'จาก Chip เป็นลูกด้าย 7 ขั้น ใน 2 Zone', stepP: 'งานของแผนกแบ่งเป็น 2 Zone ตามสภาพของวัสดุ Spinning Zone ทำเส้นใย ส่วน Winding Zone ดึงยืดและพันเก็บ',
 zs: 'ขั้นที่ 1 ถึง 5 จากเม็ด Chip จนเป็นเส้นใยที่เย็นตัวแล้ว', zw: 'ขั้นที่ 6 และ 7 จากเส้นใยจนเป็นลูกด้าย',
 in: 'เข้า', out: 'ออก', see: 'ดูโมเดล',
 s1: 'เครื่องป้อน 2 ชุดปล่อย Chip ลงถัง Mixing Tank ใบกวนผสม Chip ให้เข้ากัน ก่อนตกลงช่องรับของ Extruder',
 s2: 'สกรูหมุนพา Chip เดินหน้าในกระบอกที่มีฮีตเตอร์ Chip ค่อยๆ หลอม และถูกผสมจนเป็นเนื้อเดียวกัน',
 s3: 'ท่อในกล่องนี้รักษาความร้อนไว้ Polymer จึงไม่แข็งตัว จากนั้น Metering Pump จ่าย Polymer เข้า Pack แต่ละลูกในปริมาณเท่ากัน',
 s4: 'ไส้กรองดักสิ่งสกปรก แล้ว Polymer ถูกดันออกทางรูเล็กๆ ของ Spinneret หนึ่งรูได้เส้นใยหนึ่งเส้น',
 s5: 'ลมเย็นเป่าขวางเส้นใยจากด้านข้าง เส้นใยเย็นลงและแข็งตัว ลมต้องเรียบสม่ำเสมอ เส้นใยจึงหนาเท่ากันตลอดเส้น',
 s6: 'Oiling Roller เคลือบน้ำมันให้เส้นใยเกาะกันและลดแรงเสียดทาน แล้ว Godet Roller ที่หมุนเร็วต่างกันจะดึงยืดเส้นด้ายให้เหนียวขึ้น',
 s7: 'เส้นด้ายถูกส่ายซ้ายขวาขณะพันบนหลอดกระดาษ เมื่อเต็มลูก เครื่องจะสลับไปพันหลอดใหม่ และดันลูกที่เต็มแล้วออก',
 i1: 'เม็ด Chip', o1: 'Chip ที่ผสมแล้ว', i2: 'Chip ที่ผสมแล้ว', o2: 'Polymer หลอมเหลว', i3: 'Polymer หลอมเหลว', o3: 'Polymer ที่แบ่งเท่ากันทุก Pack',
 i4: 'Polymer หลอมเหลว', o4: 'เส้นใยที่ยังร้อน', i5: 'เส้นใยที่ยังร้อน', o5: 'เส้นใยที่แข็งตัวแล้ว', i6: 'เส้นใยที่แข็งตัวแล้ว', o6: 'เส้นด้ายที่ดึงยืดแล้ว', i7: 'เส้นด้ายที่ดึงยืดแล้ว', o7: 'ลูกด้าย',
 flowT: 'ดูทั้ง 7 ขั้นต่อเนื่องกัน', flowP: 'ภาพจำลอง 3 มิติพาตามวัสดุไปทีละเครื่อง ตั้งแต่ Chip เข้า Micro Super จนลูกด้ายออกจาก Winder พร้อมคำอธิบายทุกขั้น' },
en: {
 intro: 'PFY stands for Polyester Filament Yarn, a yarn made of long, continuous polyester filaments. The PFY department turns chips into yarn packages that are ready for the next user.',
 whatT: 'What PFY means',
 p: 'A plastic that melts when heated. It arrives as small pellets called chips.',
 f: 'A fibre that runs on without a break. It is made by pushing melted polymer through small holes.',
 y: 'Many filaments gathered into one thread, then wound into a package.',
 longT: 'Filament (long fibre).', longP: 'Each fibre runs the full length of the yarn, so the surface is smooth with few loose ends.',
 shortT: 'Staple (short fibre).', shortP: 'Cotton is an example. Short fibres must be spun together to make yarn, so the surface is fuzzier.',
 useT: 'What filament yarn is used for',
 u1T: 'General use', u1P: 'Chosen for its smooth surface, lustre, colour and feel.', u1L: ['Clothing and sportswear', 'Linings', 'Curtains and furniture fabric'],
 u2T: 'Industrial use (high tenacity)', u2P: 'Chosen for strength: it carries a high load and stretches little.', u2L: ['Seat belts and webbing', 'Ropes and nets', 'Coated fabric, conveyor belts and tyre reinforcement'],
 general: 'This section is general knowledge about polyester yarn, not a list of the department’s products.',
 stepT: 'Chip to yarn package: seven steps in two zones', stepP: 'The department’s work is split into two zones by the state of the material. The Spinning Zone makes the filaments; the Winding Zone draws and winds them.',
 zs: 'Steps 1 to 5: from chips to cooled filaments', zw: 'Steps 6 and 7: from filaments to yarn packages',
 in: 'In', out: 'Out', see: 'View the model:',
 s1: 'Two feeders drop chips into the Mixing Tank. A stirrer blends them before they fall into the Extruder inlet.',
 s2: 'A turning screw moves the chips along a heated barrel. They melt little by little and are mixed until the polymer is even.',
 s3: 'The pipes in this box keep the polymer hot so it does not set. Metering Pumps then feed the same amount to every Pack.',
 s4: 'Filters catch dirt, then the polymer is pushed through the small holes of the Spinneret. Each hole makes one filament.',
 s5: 'Cool air blows across the filaments from the side, and they cool and set. The air must be even so the filaments keep the same thickness.',
 s6: 'The Oiling Roller coats the filaments so they hold together and rub less. Godet Rollers turning at different speeds then draw the yarn to make it stronger.',
 s7: 'The yarn is guided from side to side while it winds on a paper tube. When a package is full, the machine changes to a new tube and pushes the full one out.',
 i1: 'Chips', o1: 'Blended chips', i2: 'Blended chips', o2: 'Melted polymer', i3: 'Melted polymer', o3: 'Polymer shared equally between the Packs',
 i4: 'Melted polymer', o4: 'Hot filaments', i5: 'Hot filaments', o5: 'Set filaments', i6: 'Set filaments', o6: 'Drawn yarn', i7: 'Drawn yarn', o7: 'Yarn package',
 flowT: 'See all seven steps in one run', flowP: 'The 3D simulation follows the material from machine to machine, from chips entering the Micro Super to packages leaving the Winder, with an explanation at every step.' },
ja: {
 intro: 'PFY は Polyester Filament Yarn の略で、ポリエステルの長繊維糸のことです。PFY 部門は Chip を、次の用途に使える糸のパッケージに変えます。',
 whatT: 'PFY とは',
 p: '熱で溶けるプラスチックです。Chip と呼ばれる小さな粒から始まります。',
 f: '途切れずに長く続く繊維です。溶けたポリマーを細かい穴から押し出して作ります。',
 y: '多数のフィラメントを 1 本にまとめた糸です。パッケージに巻き取ります。',
 longT: '長繊維（Filament）', longP: '繊維が糸の全長にわたって続くため、表面がなめらかで毛羽が少なくなります。',
 shortT: '短繊維（Staple）', shortP: '綿などです。短い繊維を紡いで糸にするため、表面は毛羽立ちやすくなります。',
 useT: '長繊維糸の用途',
 u1T: '一般用途', u1P: 'なめらかさ、光沢、色、風合いを重視します。', u1L: ['衣料品、スポーツウェア', '裏地', 'カーテン、家具用の布地'],
 u2T: '産業用途（高強力糸）', u2P: '強さを重視します。大きな引張力に耐え、伸びが小さい糸です。', u2L: ['シートベルト、ベルト類', 'ロープ、ネット', 'コーティング布、コンベヤベルト、タイヤの補強材'],
 general: 'ここではポリエステル糸の一般的な知識を紹介しています。部門の製品一覧ではありません。',
 stepT: 'Chip からパッケージまで：2 つの Zone、7 つの工程', stepP: '部門の仕事は、材料の状態によって 2 つの Zone に分かれます。Spinning Zone でフィラメントを作り、Winding Zone で延伸して巻き取ります。',
 zs: '工程 1～5：Chip から冷えたフィラメントまで', zw: '工程 6～7：フィラメントからパッケージまで',
 in: '入る', out: '出る', see: 'モデルを見る：',
 s1: '2 台のフィーダーが Chip を Mixing Tank に落とします。かくはん羽根で混ぜてから、Extruder の投入口に落とします。',
 s2: '回転するスクリューが、ヒーター付きのバレルの中で Chip を送ります。Chip は少しずつ溶け、均一に混ざります。',
 s3: '箱の中の配管を保温し、ポリマーが固まるのを防ぎます。Metering Pump が各 Pack に同じ量のポリマーを送ります。',
 s4: 'フィルターで異物を取り除き、Spinneret の細かい穴からポリマーを押し出します。1 つの穴から 1 本のフィラメントができます。',
 s5: '横から冷風を当て、フィラメントを冷やして固めます。風が均一だと、太さもそろいます。',
 s6: 'Oiling Roller で油剤を付け、フィラメントをまとめて摩擦を減らします。次に、速度の異なる Godet Roller で糸を延伸し、強くします。',
 s7: '糸を左右に振りながら紙管に巻き取ります。満巻きになると新しい紙管に切り替え、満巻きのパッケージを押し出します。',
 i1: 'Chip', o1: '混合した Chip', i2: '混合した Chip', o2: '溶けたポリマー', i3: '溶けたポリマー', o3: '各 Pack に等しく分けたポリマー',
 i4: '溶けたポリマー', o4: '熱いフィラメント', i5: '熱いフィラメント', o5: '固まったフィラメント', i6: '固まったフィラメント', o6: '延伸した糸', i7: '延伸した糸', o7: '糸のパッケージ',
 flowT: '7 つの工程を続けて見る', flowP: '3D シミュレーションで材料の動きを追えます。Chip が Micro Super に入ってからパッケージが Winder を出るまで、各工程の説明付きです。' },
};
function render() {
  const s = S[getLang()] || S.th;
  document.querySelectorAll('[data-a]').forEach(el => { el.textContent = s[el.dataset.a]; });
  document.querySelectorAll('[data-list]').forEach(el => {
    el.replaceChildren(...s[el.dataset.list].map(x => Object.assign(document.createElement('li'), { textContent: x })));
  });
}
document.addEventListener('langchange', render);
mountLangPicker(); // sets the language and fires langchange
