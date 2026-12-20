/** Everything the page says. After a change run `npm run voices`. Voices: en = teacher, alya = child, tr = Turkish. */
export type Voice = 'en' | 'slow' | 'alya' | 'alyaslow' | 'tr'
const registry = new Map<string, { voice: Voice; text: string }>()
/** English words inside a Turkish line: invisible marks, so the English voice reads them */
export const E = (en: string) => '\u2068' + en + '\u2069'
export const segments = (text: string): { voice: Voice; text: string }[] =>
  text
    .split(/(\u2068[^\u2069]*\u2069)/)
    .map((p) => (p.startsWith('\u2068') ? { voice: 'en' as Voice, text: p.slice(1, -1).trim() } : { voice: 'tr' as Voice, text: p.replace(/^[\s:.,;!?…-]+|[\s:;,-]+$/g, '').trim() }))
    .filter((x) => /[\p{L}\d]/u.test(x.text))
export const reg = (voice: Voice, text: string) => {
  if (voice === 'tr' && text.includes('\u2068')) segments(text).forEach((g) => registry.set(`${g.voice}|${g.text}`, g))
  else registry.set(`${voice}|${text}`, { voice, text })
  return text
}
export const allLines = () => [...registry.values()]

/** one moment of a lesson card: what is heard; the picture moves to the next stage with it */
export interface Beat {
  v: Voice
  t: string
}
const b = (v: Voice, t: string): Beat => ({ v, t: reg(v, t) })

/** the four colours she has to keep apart */
export type Kind = 'is' | 'do' | 'have' | 'fav' | 'wh'

export interface Slide {
  id: string
  title: string
  beats: Beat[]
}
export const SLIDES: Slide[] = [
  {
    id: 'four',
    title: 'Dört soru, dört renk',
    beats: [
      b('tr', 'Bu dört soru birbirine benziyor ama hepsi başka bir şey soruyor.'),
      b('tr', `${E('Is it an apple?')} Bu bir elma mı? Ne olduğunu soruyorum.`),
      b('tr', `${E('Do you like apples?')} Elma sever misin? Sevip sevmediğini soruyorum.`),
      b('tr', `${E('Have you got an apple?')} Elman var mı? Sende olup olmadığını soruyorum.`),
      b('tr', `${E("What's your favourite fruit?")} En sevdiğin meyve ne? En çok sevdiğin tek meyveyi soruyorum.`),
    ],
  },
  {
    id: 'is',
    title: 'Is it…?  →  Bu … mı?',
    beats: [
      b('en', 'Is it a banana?'),
      b('tr', 'Bu bir muz mu? Burada resme bakıyorum ve ne olduğunu soruyorum.'),
      b('tr', `Sorunun ilk kelimesine bak: ${E('Is')} Cevapta da aynı kelime var.`),
      b('alya', 'Yes, it is.'),
      b('tr', 'Evet, öyle. Peki resim değişirse?'),
      b('alya', "No, it isn't."),
      b('tr', `Hayır, değil. ${E("isn't")} demek ${E('is not')} demek.`),
    ],
  },
  {
    id: 'do',
    title: 'Do you like…?  →  … sever misin?',
    beats: [
      b('en', 'Do you like bananas?'),
      b('tr', 'Muz sever misin? Sadece sevip sevmediğini soruyorum.'),
      b('tr', `Soru ${E('Do')} ile başladı. Cevapta da ${E('do')} var.`),
      b('alya', 'Yes, I do.'),
      b('tr', 'Evet, severim. Peki sevmiyorsam?'),
      b('alya', "No, I don't."),
      b('tr', `Hayır, sevmem. ${E("don't")} demek ${E('do not')} demek.`),
    ],
  },
  {
    id: 'have',
    title: 'Have you got…?  →  Sende … var mı?',
    beats: [
      b('en', 'Have you got an apple?'),
      b('tr', 'Elman var mı? Eline, çantana bakıyorum. Sende var mı, yok mu?'),
      b('tr', `Soru ${E('Have')} ile başladı. Cevapta da ${E('have')} var.`),
      b('alya', 'Yes, I have.'),
      b('tr', 'Evet, var. Peki yoksa?'),
      b('alya', "No, I haven't."),
      b('tr', `Hayır, yok. ${E("haven't")} demek ${E('have not')} demek.`),
    ],
  },
  {
    id: 'fav',
    title: "What's your favourite…?  →  En sevdiğin … ne?",
    beats: [
      b('en', "What's your favourite fruit?"),
      b('tr', 'En sevdiğin meyve ne? Bir sürü meyve var. Ben en çok sevdiğini soruyorum.'),
      b('tr', `Anahtar kelime ${E('favourite')} Yani en sevdiğim. Taç sadece bir tanesine takılır.`),
      b('alya', 'My favourite fruit is peaches.'),
      b('tr', `En sevdiğim meyve şeftali. ${E('favourite fruit')} cevapta da aynen duruyor.`),
      b('tr', `Bu soruya ${E('yes')} ya da ${E('no')} denmez. Çünkü ben senden bir isim bekliyorum.`),
    ],
  },
  {
    id: 'detective',
    title: 'Kelime dedektifi: favourite var mı?',
    beats: [
      b('tr', `Bu ikisi karışmasın! Büyüteçle ${E('favourite')} kelimesini arayalım.`),
      b('en', 'Do you like peaches?'),
      b('tr', `Burada ${E('favourite')} yok. O zaman en sevdiğini sormuyorum. Sadece şeftali sever misin, diyorum.`),
      b('en', "What's your favourite fruit?"),
      b('tr', `İşte burada ${E('favourite')} var! Şimdi en sevdiğin meyveyi soruyorum.`),
    ],
  },
  {
    id: 'crown',
    title: 'Kalp çok, taç bir tane',
    beats: [
      b('alya', 'I like apples.'),
      b('alya', 'I like bananas.'),
      b('alya', 'I like pears.'),
      b('tr', 'Elma severim, muz severim, armut severim. Bir sürü şeyi sevebilirim. Hepsine kalp!'),
      b('alya', 'My favourite fruit is peaches.'),
      b('tr', 'Ama en sevdiğim bir tane: şeftali. Taç onun!'),
    ],
  },
  {
    id: 'likehave',
    title: 'Sevmek başka, sende olması başka',
    beats: [
      b('en', 'Do you like bananas?'),
      b('alya', 'Yes, I do.'),
      b('tr', 'Muz severim. Bu benim kalbimde.'),
      b('en', 'Have you got a banana?'),
      b('alya', "No, I haven't."),
      b('tr', 'Ama şu an bende muz yok. Ellerim boş! Yani bir şeyi sevebilirsin ama o sende olmayabilir.'),
    ],
  },
  {
    id: 'mirror',
    title: 'Ayna: you → I,  your → my',
    beats: [
      b('tr', `Ben sana sorarken ${E('you')} derim, yani sen. Sen cevap verirken ${E('I')} dersin, yani ben.`),
      b('en', 'Do you like milk?'),
      b('alya', 'Yes, I do.'),
      b('tr', `${E('your')} senin demek. Cevapta ${E('my')} olur, yani benim.`),
      b('en', "What's your favourite colour?"),
      b('alya', 'My favourite colour is lilac.'),
    ],
  },
  {
    id: 'be',
    title: 'Are you…?  Is she…?  Are they…?',
    beats: [
      b('tr', `${E('Is')} kelimesinin kardeşleri de var: ${E('am')} ve ${E('are')} Birinin nasıl olduğunu sorarken kullanırız.`),
      b('en', 'Are you hungry?'),
      b('alya', 'Yes, I am.'),
      b('tr', `Aç mısın? Evet, açım. Dikkat! ${E('Are you')} diye sorulur, ${E('I am')} diye cevap verilir.`),
      b('en', 'Is she sad?'),
      b('alya', 'Yes, she is.'),
      b('en', 'Are they happy?'),
      b('alya', 'Yes, they are.'),
    ],
  },
  {
    id: 'can',
    title: 'Sormak mı, istemek mi?',
    beats: [
      b('en', 'Have you got an apple?'),
      b('tr', 'Elman var mı? Burada sadece soruyorum.'),
      b('alya', 'Can I have an apple, please?'),
      b('tr', `Bir elma alabilir miyim? Burada istiyorum. ${E('Can I have')} ve ${E('please')} istemek içindir.`),
      b('en', 'Here you are.'),
      b('tr', 'Buyur, al. Bir şeyi verirken böyle deriz.'),
      b('alya', 'Thank you!'),
    ],
  },
  {
    id: 'wh',
    title: 'Soru kelimeleri: cevap bir bilgi',
    beats: [
      b('tr', `Bu kelimelerle başlayan sorulara ${E('yes')} ya da ${E('no')} denmez. Bir bilgi söylenir.`),
      b('tr', `${E('What?')} Ne? ${E("It's a kite.")} Bu bir uçurtma.`),
      b('tr', `${E('Who?')} Kim? ${E("It's my grandma.")} Bu benim anneannem.`),
      b('tr', `${E('Where?')} Nerede? ${E("It's in the box.")} Kutunun içinde.`),
      b('tr', `${E('When?')} Ne zaman? ${E('On Saturdays.')} Cumartesileri.`),
      b('tr', `${E('Whose?')} Kimin? ${E("It's mine.")} Benim.`),
      b('tr', `${E('How many?')} Kaç tane? ${E('Three.')} Üç.`),
    ],
  },
  {
    id: 'poster',
    title: 'Hepsi bir arada',
    beats: [b('tr', 'İşte özet tablomuz. Bir satıra dokun, soruyu ve cevaplarını dinle. Hazırsan sınava geçebilirsin!')],
  },
]
/** the poster: tap a row to hear it */
export const POSTER: { k: Kind; q: string; qtr: string; a: string[]; atr: string[]; pic: string }[] = [
  { k: 'is', q: 'Is it a cat?', qtr: 'Bu bir kedi mi?', a: ['Yes, it is.', "No, it isn't."], atr: ['Evet, öyle.', 'Hayır, değil.'], pic: 'cat/sit' },
  { k: 'do', q: 'Do you like milk?', qtr: 'Süt sever misin?', a: ['Yes, I do.', "No, I don't."], atr: ['Evet, severim.', 'Hayır, sevmem.'], pic: 'alya/milk' },
  { k: 'have', q: 'Have you got a kite?', qtr: 'Uçurtman var mı?', a: ['Yes, I have.', "No, I haven't."], atr: ['Evet, var.', 'Hayır, yok.'], pic: 'obj/kite' },
  { k: 'fav', q: "What's your favourite food?", qtr: 'En sevdiğin yemek ne?', a: ['My favourite food is pizza.'], atr: ['En sevdiğim yemek pizza.'], pic: 'food/pizza' },
]
POSTER.forEach((p) => (reg('en', p.q), p.a.forEach((x) => reg('alya', x))))
