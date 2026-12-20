/** The practice exam: 60 questions, 20 easy + 20 medium + 20 hard, from everything Alya has learned so far. */
import { reg, type Voice } from './content'

export type Topic = 'isit' | 'like' | 'have' | 'fav' | 'be' | 'food' | 'home' | 'days' | 'wh' | 'spell' | 'talk'
export const TOPICS: Record<Topic, string> = {
  isit: 'Is it…? (Bu … mı?)',
  like: 'Do you like…? (… sever misin?)',
  have: 'Have got (bende var / yok)',
  fav: 'favourite (en sevdiğim)',
  be: 'am / is / are ve duygular',
  food: 'Yiyecek, meyve ve sebze',
  home: 'Eşya, hayvan, renk, şekil, sayı',
  days: 'Günler ve etkinlikler',
  wh: 'Soru kelimeleri, yer, kimin',
  spell: 'Yazım ve benzer kelimeler',
  talk: 'Günlük konuşma, sınıf cümleleri',
}
export interface Q {
  topic: Topic
  /** what to do, in Turkish */
  inst: string
  /** the question or sentence in English; ___ = gap */
  q?: string
  pic?: string
  /** several copies of the picture */
  n?: number
  mark?: 'heart' | 'no'
  scene?: 'cat-on-table'
  shape?: 'triangle'
  /** a text to read first */
  text?: string
  /** something to listen to (the words are not shown) */
  listen?: { v: Voice; t: string }
  /** the right answer comes first here; ITEMS moves it to its place */
  opts: [string, string, string]
  why: string
  /** Turkish of the question, only shown after the exam */
  tr?: string
}
const CHOOSE = 'Doğru cevabı seç.'
const FILL = 'Boşluğa hangisi gelmeli?'
const MEAN = 'Bu soru ne demek?'
const WHICHQ = 'Bu cevap hangi sorunun cevabı?'
const LOOK = 'Resme bak, doğru cevabı seç.'

const MIA = "Hi! I'm Mia. I like apples and pears. My favourite fruit is peaches. I haven't got a peach today. I've got a banana."

const RAW: Q[] = [
  // ------------------------------------------------------------ easy 1-20
  { topic: 'isit', inst: LOOK, pic: 'food/apple', q: 'Is it an apple?', tr: 'Bu bir elma mı?', opts: ['Yes, it is.', 'Yes, I do.', 'Yes, I have.'], why: 'Soru Is it ile başlıyor, cevapta da it is var.' },
  { topic: 'like', inst: 'Alya şeftali seviyor. Ne der?', pic: 'fv/peaches', mark: 'heart', q: 'Do you like peaches?', tr: 'Şeftali sever misin?', opts: ['Yes, I do.', 'Yes, it is.', 'Yes, I have.'], why: 'Soru Do ile başlıyor, cevapta da do var.' },
  { topic: 'home', inst: LOOK, pic: 'obj/ruler', q: "What's this?", tr: 'Bu ne?', opts: ["It's a ruler.", "It's a kite.", "It's a clock."], why: 'ruler = cetvel' },
  { topic: 'isit', inst: LOOK, pic: 'food/banana', q: 'Is it an apple?', tr: 'Bu bir elma mı?', opts: ["No, it isn't.", "No, I don't.", "No, I haven't."], why: 'Is it…? sorusunun olumsuz cevabı: No, it isn’t.' },
  { topic: 'be', inst: LOOK, pic: 'alya/sad', q: 'How does Alya feel?', tr: 'Alya nasıl hissediyor?', opts: ["She's sad.", "She's happy.", "She's angry."], why: 'sad = üzgün, happy = mutlu, angry = kızgın' },
  { topic: 'have', inst: LOOK, pic: 'alya/got', q: 'Have you got an apple?', tr: 'Elman var mı?', opts: ['Yes, I have.', 'Yes, I do.', 'Yes, I am.'], why: 'Soru Have ile başlıyor, cevapta da have var.' },
  { topic: 'home', inst: LOOK, pic: 'animal/elephant', q: "What's this?", tr: 'Bu ne?', opts: ["It's an elephant.", "It's a spider.", "It's a frog."], why: 'elephant = fil' },
  { topic: 'like', inst: 'Alya mantar sevmiyor. Ne der?', pic: 'fv/mushrooms', mark: 'no', q: 'Do you like mushrooms?', tr: 'Mantar sever misin?', opts: ["No, I don't.", "No, it isn't.", "No, I haven't."], why: 'Soru Do ile başlıyor. Sevmiyorsak: No, I don’t.' },
  { topic: 'home', inst: 'Dinle. Hangi sayıyı duyuyorsun?', listen: { v: 'en', t: 'twelve' }, opts: ['12', '20', '2'], why: 'twelve = 12, twenty = 20, two = 2' },
  { topic: 'wh', inst: LOOK, scene: 'cat-on-table', q: 'Where is the cat?', tr: 'Kedi nerede?', opts: ["It's on the table.", "It's under the table.", "It's in the box."], why: 'on = üstünde, under = altında, in = içinde' },
  { topic: 'fav', inst: CHOOSE, q: "What's your favourite fruit?", tr: 'En sevdiğin meyve ne?', opts: ['My favourite fruit is pears.', 'Yes, I do.', 'Yes, it is.'], why: 'favourite sorusuna Yes / No denmez, en sevdiğimiz şeyi söyleriz.' },
  { topic: 'home', inst: LOOK, shape: 'triangle', q: 'What shape is it?', tr: 'Bu hangi şekil?', opts: ["It's a triangle.", "It's a circle.", "It's a square."], why: 'triangle = üçgen, circle = daire, square = kare' },
  { topic: 'talk', inst: 'Öğretmen Alya’ya ne dedi? Resme bak.', pic: 'class/sit', opts: ['Sit down, please.', 'Stand up, please.', 'Open your book.'], why: 'Sit down = otur, Stand up = ayağa kalk' },
  { topic: 'food', inst: LOOK, pic: 'fv/broccoli', q: 'Is it a fruit or a vegetable?', tr: 'Bu bir meyve mi, sebze mi?', opts: ["It's a vegetable.", "It's a fruit.", 'Yes, it is.'], why: 'or = yoksa. İkisinden birini seçeriz: brokoli bir sebze.' },
  { topic: 'wh', inst: LOOK, pic: 'family/grandma', q: "Who's this?", tr: 'Bu kim?', opts: ["It's my grandma.", "It's my dad.", "It's my grandpa."], why: 'grandma = anneanne ya da babaanne, grandpa = dede' },
  { topic: 'home', inst: LOOK, pic: 'obj/orange-ball', q: 'What colour is the ball?', tr: 'Top ne renk?', opts: ["It's orange.", "It's green.", "It's blue."], why: 'orange = turuncu (portakal da demek)' },
  { topic: 'days', inst: 'Sıradaki gün hangisi?', q: 'Monday, Tuesday, ___', opts: ['Wednesday', 'Sunday', 'Friday'], why: 'Pazartesi, salı, çarşamba: Wednesday' },
  { topic: 'days', inst: 'Resimdeki hangisi?', pic: 'act/swim', opts: ['go swimming', 'ride my bike', 'watch TV'], why: 'go swimming = yüzmeye gitmek' },
  { topic: 'food', inst: LOOK, pic: 'food/carrots', q: 'What are these?', tr: 'Bunlar ne?', opts: ["They're carrots.", "They're peas.", "They're sausages."], why: 'carrots = havuçlar' },
  { topic: 'talk', inst: 'Arkadaşın sana bir elma verdi. Ne dersin?', pic: 'story/here', opts: ['Thank you very much!', 'Here you are.', 'Watch out!'], why: 'Alan kişi teşekkür eder. Veren kişi Here you are der.' },
  // ------------------------------------------------------------ medium 21-40
  { topic: 'like', inst: MEAN, q: 'Do you like milk?', opts: ['Süt sever misin?', 'En sevdiğin şey süt mü?', 'Sütün var mı?'], why: 'Cümlede favourite yok. Yani sadece sevip sevmediğini soruyor.' },
  { topic: 'isit', inst: FILL, q: '___ it a duck?  –  Yes, it is.', tr: 'Bu bir ördek mi? Evet, öyle.', opts: ['Is', 'Do', 'Have'], why: 'Cevapta is var, o zaman soru da Is ile başlar.' },
  { topic: 'be', inst: LOOK, pic: 'alya/hungry', q: 'Are you hungry?', tr: 'Aç mısın?', opts: ['Yes, I am.', 'Yes, I do.', 'Yes, I have.'], why: 'Are you…? diye sorulur, I am diye cevap verilir.' },
  { topic: 'fav', inst: MEAN, q: "What's your favourite colour?", opts: ['En sevdiğin renk ne?', 'Renkleri sever misin?', 'Bu ne renk?'], why: 'favourite = en sevdiğin' },
  { topic: 'like', inst: FILL, q: '___ you like carrots?  –  Yes, I do.', tr: 'Havuç sever misin? Evet, severim.', opts: ['Do', 'Have', 'Is'], why: 'Cevapta do var, soru da Do ile başlar.' },
  { topic: 'wh', inst: FILL, q: "___ is the cat?  –  It's under the table.", tr: 'Kedi nerede? Masanın altında.', opts: ['Where', 'Who', 'When'], why: 'Cevap bir yer söylüyor. Nerede? = Where?' },
  { topic: 'have', inst: MEAN, q: 'Have you got a ball?', opts: ['Topun var mı?', 'Top sever misin?', 'Bu bir top mu?'], why: 'Have you got…? = Sende var mı?' },
  { topic: 'food', inst: LOOK, pic: 'grow/onion', q: 'Where do onions grow?', tr: 'Soğanlar nerede yetişir?', opts: ['In the ground.', 'On trees.', 'In the fridge.'], why: 'in the ground = toprağın içinde' },
  { topic: 'have', inst: FILL, q: 'Have you got a brother?  –  No, I ___.', tr: 'Erkek kardeşin var mı? Hayır, yok.', opts: ["haven't", "don't", "isn't"], why: 'Have ile soruldu, cevap: No, I haven’t.' },
  { topic: 'be', inst: FILL, pic: 'scene/they', q: 'They ___ happy.', tr: 'Onlar mutlu.', opts: ['are', 'is', 'am'], why: 'you, we, they ile are kullanılır.' },
  { topic: 'spell', inst: '“En sevdiğim” nasıl yazılır?', opts: ['favourite', 'faverite', 'favourit'], why: 'favourite: ortasında our, sonunda e var.' },
  { topic: 'have', inst: FILL, pic: 'friend/mia-apple', q: 'Mia ___ got an apple.', tr: 'Mia’nın bir elması var.', opts: ['has', 'have', 'is'], why: 'he, she, it ve tek bir kişi için has kullanılır.' },
  { topic: 'fav', inst: FILL, q: 'My favourite day ___ Saturday.', tr: 'En sevdiğim gün cumartesi.', opts: ['is', 'do', 'have'], why: 'Kalıp: My favourite … is …' },
  { topic: 'wh', inst: 'Çanta Alya’nın. Alya ne der?', pic: 'obj/bag', q: 'Whose bag is this?', tr: 'Bu çanta kimin?', opts: ["It's mine.", "It's my.", "It's yours."], why: 'mine = benimki. my tek başına kalmaz: my bag.' },
  { topic: 'food', inst: 'Alışveriş listende bu var. Satıcıya ne dersin?', pic: 'food/apple', n: 3, opts: ['Can I have three apples, please?', 'Can I have two apples, please?', 'Can I have three bananas, please?'], why: 'Üç elma: three apples. İsterken: Can I have …, please?' },
  { topic: 'days', inst: CHOOSE, pic: 'act/football', q: 'When do you play football?', tr: 'Ne zaman futbol oynarsın?', opts: ['On Saturdays.', 'Yes, I do.', 'In the park.'], why: 'When = ne zaman. Bir gün söyleriz ve günlerle on kullanırız.' },
  { topic: 'home', inst: FILL, pic: 'fv/potatoes', q: '___ are potatoes.', tr: 'Bunlar patates.', opts: ['These', 'This', 'It'], why: 'Çok şey için These are, tek şey için This is.' },
  { topic: 'talk', inst: 'Mia düştü. Ona ne dersin?', pic: 'mia/fell', opts: ['Are you OK?', 'Yippee!', 'Here you are.'], why: 'Are you OK? = İyi misin?' },
  { topic: 'have', inst: FILL, pic: 'obj/kite', q: '___ you got a kite?  –  Yes, I have.', tr: 'Uçurtman var mı? Evet, var.', opts: ['Have', 'Do', 'Are'], why: 'Cevapta have, soruda got var: Have you got…?' },
  { topic: 'spell', inst: 'Alya nasıl hissediyor? Benzer kelimelere dikkat!', pic: 'alya/angry', opts: ["I'm angry.", "I'm hungry.", "I'm thirsty."], why: 'angry = kızgın, hungry = aç, thirsty = susamış' },
  // ------------------------------------------------------------ hard 41-60
  { topic: 'like', inst: WHICHQ, q: "No, I don't.", tr: 'Hayır, sevmem.', opts: ['Do you like peas?', 'Have you got any peas?', 'Is it a pea?'], why: 'Cevapta don’t var, yani soru Do ile başlamalı.' },
  { topic: 'have', inst: WHICHQ, q: 'Yes, I have.', tr: 'Evet, var.', opts: ['Have you got a tablet?', 'Do you like tablets?', 'Is it a tablet?'], why: 'Cevapta have var, yani soru Have ile başlamalı.' },
  { topic: 'fav', inst: WHICHQ, q: 'My favourite food is pizza.', tr: 'En sevdiğim yemek pizza.', opts: ["What's your favourite food?", 'Do you like pizza?', 'Have you got a pizza?'], why: 'Cevapta favourite varsa soruda da favourite vardır.' },
  { topic: 'isit', inst: WHICHQ, q: "No, it isn't.", tr: 'Hayır, değil.', opts: ['Is it a lizard?', 'Do you like lizards?', 'Have you got a lizard?'], why: 'Cevapta it isn’t var, yani soru Is it ile başlamalı.' },
  { topic: 'fav', inst: 'Önce Mia’nın yazısını oku.', text: MIA, q: "What's Mia's favourite fruit?", tr: 'Mia’nın en sevdiği meyve ne?', opts: ['Peaches.', 'Apples.', 'Bananas.'], why: 'Mia elmayı da seviyor ama favourite dediği meyve şeftali.' },
  { topic: 'have', inst: 'Önce Mia’nın yazısını oku.', text: MIA, q: 'What has Mia got today?', tr: 'Mia’da bugün ne var?', opts: ['A banana.', 'A peach.', 'An apple.'], why: 'I’ve got a banana = Bir muzum var.' },
  { topic: 'like', inst: 'Önce oku. Mia hangisini söyleyebilir?', text: MIA, opts: ['I like pears.', 'My favourite fruit is pears.', "I don't like apples."], why: 'Mia armut seviyor (like) ama en sevdiği meyve armut değil, şeftali.' },
  { topic: 'have', inst: LOOK, pic: 'friend/leo-sandwich', q: 'What has Leo got?', tr: 'Leo’da ne var?', opts: ["He's got a sandwich.", "She's got a sandwich.", 'He have got a sandwich.'], why: 'Leo erkek: he. he ile has kullanılır: He has got = He’s got.' },
  { topic: 'food', inst: 'Buzdolabı boş. Hangi cevap doğru?', pic: 'kit/fridge', q: 'Have we got any milk?', tr: 'Hiç sütümüz var mı?', opts: ["No, we haven't.", "No, we don't.", 'Yes, we have.'], why: 'Have we…? → No, we haven’t. Buzdolabı boş.' },
  { topic: 'days', inst: 'Hangi cümle doğru?', pic: 'act/swim', opts: ['I go swimming on Mondays.', 'I go swimming in Mondays.', 'I swimming go on Mondays.'], why: 'Günlerle on kullanılır: on Mondays.' },
  { topic: 'fav', inst: 'Kelimeleri sıraya koy. Hangisi doğru?', q: 'favourite  /  animal  /  What’s  /  your', tr: 'En sevdiğin hayvan ne?', opts: ["What's your favourite animal?", "What's favourite your animal?", "What's your animal favourite?"], why: 'Sıra: What’s + your + favourite + isim' },
  { topic: 'wh', inst: FILL, pic: 'friend/leo-pizza', q: "This is Leo's pizza. It's ___.", tr: 'Bu Leo’nun pizzası. Bu onun.', opts: ['his', 'hers', 'mine'], why: 'Leo erkek: his = onun. Kız olsaydı hers.' },
  { topic: 'days', inst: 'Çarşambadan sonra hangi gün gelir?', q: 'Wednesday → ___', opts: ['Thursday', 'Tuesday', 'Thirsty'], why: 'Thursday = perşembe, Tuesday = salı, thirsty = susamış' },
  { topic: 'spell', inst: 'Boşluklara sırayla hangisi gelmeli?', q: "I've got ___ apple ___ a banana.", tr: 'Bir elmam ve bir muzum var.', opts: ['an – and', 'a – and', 'and – an'], why: 'apple sesli harfle başlar: an apple. and = ve.' },
  { topic: 'wh', inst: FILL, q: "___ are you?  –  I'm seven.", tr: 'Kaç yaşındasın? Yedi yaşındayım.', opts: ['How old', 'How many', 'Where'], why: 'How old are you? = Kaç yaşındasın? How many = kaç tane' },
  { topic: 'like', inst: 'Hangi soru ve cevap birbirine uyuyor?', opts: ['Do you like milk?  –  Yes, I do.', 'Have you got a pen?  –  Yes, I do.', 'Is it a cat?  –  Yes, I am.'], why: 'Do → do, Have → have, Is it → it is.' },
  { topic: 'spell', inst: '“Çarşamba” nasıl yazılır?', opts: ['Wednesday', 'Wensday', 'Wendesday'], why: 'Wed-nes-day: ilk d okunmaz ama yazılır.' },
  { topic: 'talk', inst: 'Öğretmenini anlamadın. Ne dersin?', pic: 'story/dontknow', opts: ['Can you say it again, please?', "I've got an idea!", 'Watch out!'], why: 'Can you say it again, please? = Tekrar söyler misin, lütfen?' },
  { topic: 'have', inst: 'Dinle. Alya ne diyor?', listen: { v: 'alya', t: "I haven't got a banana." }, opts: ['Muzum yok.', 'Muz sevmem.', 'Bu bir muz değil.'], why: 'I haven’t got = bende yok. “Sevmem” deseydi: I don’t like.' },
  { topic: 'like', inst: FILL, pic: 'act/football', q: 'Do you like football?  –  ___ But my favourite sport is tennis.', tr: 'Futbol sever misin? Evet, severim. Ama en sevdiğim spor tenis.', opts: ['Yes, I do.', 'Yes, it is.', 'Yes, I have.'], why: 'Soru Do ile başlıyor, cevapta da do var.' },
]

/** where the right answer stands (0 = A): fixed and balanced, so the exam looks the same after a reload */
const PLACE = '102021012210120201102120012021201012210021201210210201012021'
export interface Item extends Q {
  i: number
  level: 0 | 1 | 2
  list: string[]
  right: number
}
export const LEVELS = ['Kolay', 'Orta', 'Zor']
export const ITEMS: Item[] = RAW.map((q, i) => {
  const right = Number(PLACE[i])
  const list = q.opts.slice(1)
  if (i % 2) list.reverse()
  list.splice(right, 0, q.opts[0])
  return { ...q, i, level: Math.floor(i / 20) as 0 | 1 | 2, list, right }
})

/** what the speaker button says in the exam; nothing when it would not help or would give the answer away */
export const heard = (q: Q): { v: Voice; t: string } | null => q.listen ?? (q.q && !/___|\/|→/.test(q.q) ? { v: 'en', t: q.q } : null)
/** the right answer aloud, only after the exam */
export const said = (q: Q): { v: Voice; t: string } | null => {
  const a = q.opts[0]
  if (q.inst === MEAN || q.listen || a.includes('–')) return null
  if (q.q?.includes('___') && (q.topic !== 'days')) return { v: 'alya', t: q.q.replace('___', a).replace(/\s*–\s*/, ' ').replace(/\s+/g, ' ') }
  return { v: 'alya', t: a }
}
RAW.forEach((q) => {
  for (const x of [heard(q), said(q)]) if (x) reg(x.v, x.t)
})
export const EXAM_UI = {
  hello: reg('tr', 'Merhaba Alya! Önce küçük bir tekrar yapalım, sonra deneme sınavına geçelim.'),
  start: reg('tr', 'Altmış soru var. Acele etme. Bilmediğini boş bırakıp sonra dönebilirsin. Bol şans!'),
  done: reg('tr', 'Sınav bitti! Emeğine sağlık, Alya!'),
}
