import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, Crown, Heart, Home, PencilLine, RotateCcw, Search, X } from 'lucide-react'
import { play, sfx, stop } from './audio'
import { POSTER, SLIDES, type Kind, type Slide } from './content'
import { img } from './ui'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** says the beats of a card one after another; the picture follows with s (the beat being said) */
function useBeats(slide: Slide) {
  const [s, setS] = useState(0)
  const [on, setOn] = useState(true)
  const run = useRef(0)
  const start = async () => {
    stop()
    const my = ++run.current
    setOn(true)
    for (let i = 0; i < slide.beats.length; i++) {
      setS(i)
      const { v, t } = slide.beats[i]
      const t0 = Date.now()
      await sleep(i ? 250 : 350)
      if (my !== run.current) return
      const ok = await play(v, t)
      if (my !== run.current) return
      if (!ok) {
        // she tapped something: the whole card is shown
        setS(slide.beats.length - 1)
        break
      }
      await sleep(Math.max(300, 1100 - (Date.now() - t0)))
      if (my !== run.current) return
    }
    setOn(false)
  }
  useEffect(() => {
    void start()
    return () => {
      run.current++
      stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slide.id])
  return { s, on, start }
}

/** a word on a coloured tile; from = the tile it flies out of */
function W({ k, id, from, tr, big, children }: { k?: Kind; id?: string; from?: string; tr?: string; big?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const me = ref.current
    const src = from && me?.closest('.stage')?.querySelector(`[data-id="${from}"]`)
    if (!me || !src) return
    const a = src.getBoundingClientRect()
    const b = me.getBoundingClientRect()
    const dx = a.left + a.width / 2 - b.left - b.width / 2
    const dy = a.top + a.height / 2 - b.top - b.height / 2
    me.animate(
      [
        { transform: `translate(${dx}px,${dy}px) scale(1)`, zIndex: 5 },
        { transform: `translate(${dx * 0.5}px,${dy * 0.5}px) scale(1.35)`, offset: 0.5, zIndex: 5 },
        { transform: 'none', zIndex: 5 },
      ],
      { duration: 1000, easing: 'ease-in-out' },
    )
    sfx('pop')
  }, [from])
  return (
    <span className={'w' + (k ? ' k-' + k : '') + (big ? ' pulse' : '')} ref={ref} data-id={id}>
      <b>{children}</b>
      {tr && <i>{tr}</i>}
    </span>
  )
}
const Show = ({ when, children, className = '' }: { when: boolean; children: ReactNode; className?: string }) => (when ? <div className={'show ' + className}>{children}</div> : <div className={'show ghost ' + className} aria-hidden />)
const Pic = ({ k, badge, className = '' }: { k: string; badge?: 'yes' | 'no' | 'heart' | 'noheart' | 'crown'; className?: string }) => (
  <span className={'pic ' + className}>
    <img src={img(k)} alt="" key={k} />
    {badge && (
      <span className={'badge b-' + badge} key={badge}>
        {badge === 'yes' && <Check strokeWidth={4} />}
        {badge === 'no' && <X strokeWidth={4} />}
        {badge === 'heart' && <Heart fill="currentColor" />}
        {badge === 'noheart' && <X strokeWidth={4} />}
        {badge === 'crown' && <Crown fill="currentColor" />}
      </span>
    )}
  </span>
)

// ------------------------------------------------------------------ the cards
function Four({ s }: { s: number }) {
  const C = [
    { k: 'is', q: 'Is it', rest: 'an apple?', tr: 'Bu bir elma mı?', what: 'Bu ne?', pic: 'food/apple', icon: <Search /> },
    { k: 'do', q: 'Do you like', rest: 'apples?', tr: 'Elma sever misin?', what: 'Sever misin?', pic: 'alya/happy', icon: <Heart fill="currentColor" /> },
    { k: 'have', q: 'Have you got', rest: 'an apple?', tr: 'Elman var mı?', what: 'Sende var mı?', pic: 'alya/got', icon: <Check strokeWidth={4} /> },
    { k: 'fav', q: "What's your favourite", rest: 'fruit?', tr: 'En sevdiğin meyve ne?', what: 'En sevdiğin ne?', pic: 'fv/peaches', icon: <Crown fill="currentColor" /> },
  ]
  return (
    <div className="four">
      {C.map((c, i) => (
        <div key={c.k} className={`fcard k-${c.k} ${s > i ? 'in' : 'out'} ${s === i + 1 ? 'now' : ''}`}>
          <div className="ftop">
            <span className="ficon">{c.icon}</span> {c.what}
          </div>
          <img src={img(c.pic)} alt="" />
          <div className="fq">
            <em>{c.q}</em> {c.rest}
          </div>
          <div className="ftr">{c.tr}</div>
        </div>
      ))}
    </div>
  )
}

function Pattern({ id, s }: { id: 'is' | 'do' | 'have'; s: number }) {
  const C = {
    is: { first: 'Is', gl: 'mı?', rest: [['it', 'bu'], ['a banana?', 'bir muz']], subj: 'it', ypic: 'food/banana', npic: 'fv/pears', yes: 'is.', no: "isn't.", split: ['is', 'not'], ytr: 'Evet, öyle.', ntr: 'Hayır, değil.' },
    do: { first: 'Do', gl: 'soru', rest: [['you', 'sen'], ['like', 'sevmek'], ['bananas?', 'muz']], subj: 'I', ypic: 'alya/happy', npic: 'alya/sad', yes: 'do.', no: "don't.", split: ['do', 'not'], ytr: 'Evet, severim.', ntr: 'Hayır, sevmem.' },
    have: { first: 'Have', gl: 'var mı?', rest: [['you', 'sen'], ['got', 'sende'], ['an apple?', 'bir elma']], subj: 'I', ypic: 'alya/got', npic: 'alya/havent', yes: 'have.', no: "haven't.", split: ['have', 'not'], ytr: 'Evet, var.', ntr: 'Hayır, yok.' },
  }[id]
  const no = s >= 5
  const yes = s >= 3 && !no
  return (
    <div className="pattern">
      <div className="scene">
        {id === 'is' && <Pic k={no ? 'fv/pears' : 'food/banana'} badge={no ? 'no' : yes ? 'yes' : undefined} className="big" />}
        {id === 'do' && (
          <>
            <Pic k={no ? 'alya/sad' : yes ? 'alya/happy' : 'alya/think'} className="big" />
            <Pic k="food/banana" badge={no ? 'noheart' : yes ? 'heart' : undefined} />
          </>
        )}
        {id === 'have' && <Pic k={no ? 'alya/havent' : yes ? 'alya/got' : 'alya/think'} badge={no ? 'no' : yes ? 'yes' : undefined} className="big" />}
      </div>
      <div className="talkcol">
        <div className="line q">
          <W k={id} id="first" tr={C.gl} big={s >= 2}>
            {C.first}
          </W>
          {C.rest.map(([w, t]) => (
            <W key={w} tr={t}>
              {w}
            </W>
          ))}
        </div>
        <Show when={s >= 3} className="line a yes">
          <img className="mini" src={img(C.ypic)} alt="" />
          <W>Yes,</W>
          <W>{C.subj}</W>
          <W k={id} from="first">
            {C.yes}
          </W>
          <span className="mean">{C.ytr}</span>
        </Show>
        <Show when={s >= 5} className="line a no">
          <img className="mini" src={img(C.npic)} alt="" />
          <W>No,</W>
          <W>{C.subj}</W>
          <W k={id} from="first">
            {C.no}
          </W>
          <span className="mean">{C.ntr}</span>
        </Show>
        <Show when={s >= 6} className="line split">
          <W k={id}>{C.no.replace('.', '')}</W>
          <span className="eq">=</span>
          <W k={id}>{C.split[0]}</W>
          <span className="eq">+</span>
          <W>{C.split[1]}</W>
        </Show>
      </div>
    </div>
  )
}

const FRUIT = ['food/apple', 'food/banana', 'fv/pears', 'fv/peaches']
function Fav({ s }: { s: number }) {
  return (
    <div className="column">
      <div className="fruits">
        {FRUIT.map((f) => (
          <Pic key={f} k={f} badge={s >= 2 && f === 'fv/peaches' ? 'crown' : undefined} className={s >= 2 ? (f === 'fv/peaches' ? 'chosen' : 'dim') : ''} />
        ))}
      </div>
      <div className="line q">
        <W tr="ne?">What's</W>
        <W tr="senin">your</W>
        <W k="fav" id="fav" tr="en sevdiğin" big={s >= 2}>
          favourite
        </W>
        <W k="fav" id="fruit" tr="meyve">
          fruit?
        </W>
      </div>
      <Show when={s >= 3} className="line a">
        <W tr="benim">My</W>
        <W k="fav" from="fav" tr="en sevdiğim">
          favourite
        </W>
        <W k="fav" from="fruit" tr="meyve">
          fruit
        </W>
        <W>is</W>
        <W tr="şeftali">peaches.</W>
      </Show>
      <Show when={s >= 5} className="line struck">
        <W>Yes</W>
        <W>No</W>
        <span className="mean">Burada kullanılmaz!</span>
      </Show>
    </div>
  )
}

function Detective({ s }: { s: number }) {
  const P = [
    { words: ['Do', 'you', 'like', 'peaches?'], at: 1, res: 2, ok: false, txt: 'favourite yok', mean: 'Sadece sevip sevmediğini soruyor.', ans: 'Yes, I do.', k: 'do' as Kind },
    { words: ["What's", 'your', 'favourite', 'fruit?'], at: 3, res: 4, ok: true, txt: 'favourite var!', mean: 'En sevdiğin meyveyi soruyor.', ans: 'My favourite fruit is …', k: 'fav' as Kind },
  ]
  return (
    <div className="two">
      {P.map((p) => (
        <div key={p.k} className={`half k-${p.k} ${s >= p.at ? 'in' : 'out'}`}>
          <Pic k="fv/peaches" badge={s >= p.res ? (p.ok ? 'crown' : 'heart') : undefined} />
          <div className="line q sweep">
            {p.words.map((w, i) => (
              <W key={w} k={w === 'favourite' && s >= p.res ? 'fav' : i === 0 && p.k === 'do' && s >= p.res ? 'do' : undefined} big={w === 'favourite' && s >= p.res}>
                {w}
              </W>
            ))}
            {(s === p.at || s === p.res) && (
              <span className={'glass' + (p.ok && s === p.res ? ' found' : '')}>
                <Search strokeWidth={3} />
              </span>
            )}
          </div>
          <Show when={s >= p.res} className="verdict">
            <span className={'stamp ' + (p.ok ? 'ok' : 'nope')}>
              {p.ok ? <Crown fill="currentColor" /> : <Heart fill="currentColor" />} {p.txt}
            </span>
            <span className="vmean">{p.mean}</span>
            <span className="vans">{p.ans}</span>
          </Show>
        </div>
      ))}
    </div>
  )
}

function CrownCard({ s }: { s: number }) {
  const t = ['I like apples.', 'I like bananas.', 'I like pears.', 'My favourite fruit is peaches.']
  const at = [0, 1, 2, 4]
  return (
    <div className="crowns">
      {FRUIT.map((f, i) => (
        <div key={f} className={`ccard ${s >= at[i] ? 'in' : 'out'} ${i === 3 ? 'gold' : ''} ${s === at[i] ? 'now' : ''}`}>
          <Pic k={f} badge={s >= at[i] ? (i === 3 ? 'crown' : 'heart') : undefined} />
          <div className="ctext">{t[i]}</div>
          <div className="ctr">{['Elma severim.', 'Muz severim.', 'Armut severim.', 'En sevdiğim meyve şeftali.'][i]}</div>
        </div>
      ))}
    </div>
  )
}

function LikeHave({ s }: { s: number }) {
  return (
    <div className="two">
      <div className="half k-do in">
        <div className="scene">
          <Pic k="alya/happy" />
          <Pic k="food/banana" badge={s >= 1 ? 'heart' : undefined} />
        </div>
        <div className="line q">
          <W k="do">Do</W>
          <W>you</W>
          <W k="do">like</W>
          <W>bananas?</W>
        </div>
        <Show when={s >= 1} className="line a">
          <W>Yes, I</W>
          <W k="do">do.</W>
        </Show>
        <Show when={s >= 2} className="mean">
          Kalbimde var: severim.
        </Show>
      </div>
      <div className={'half k-have ' + (s >= 3 ? 'in' : 'out')}>
        <div className="scene">
          <Pic k={s >= 4 ? 'alya/havent' : 'alya/think'} />
          <Pic k="food/banana" className={s >= 4 ? 'missing' : ''} badge={s >= 4 ? 'no' : undefined} />
        </div>
        <div className="line q">
          <W k="have">Have</W>
          <W>you</W>
          <W k="have">got</W>
          <W>a banana?</W>
        </div>
        <Show when={s >= 4} className="line a">
          <W>No, I</W>
          <W k="have">haven't.</W>
        </Show>
        <Show when={s >= 5} className="mean">
          Elimde yok: bende yok.
        </Show>
      </div>
    </div>
  )
}

function Mirror({ s }: { s: number }) {
  return (
    <div className="mirror">
      <Pic k="teacher/talk" className="person" />
      <div className="bubbles">
        <Show when={s >= 1} className="line bub left">
          <W>Do</W>
          <W k="is" id="you" tr="sen">
            you
          </W>
          <W>like milk?</W>
        </Show>
        <Show when={s >= 2} className="line bub right">
          <W>Yes,</W>
          <W k="have" from="you" tr="ben">
            I
          </W>
          <W>do.</W>
        </Show>
        <Show when={s >= 4} className="line bub left">
          <W>What's</W>
          <W k="is" id="your" tr="senin">
            your
          </W>
          <W>favourite colour?</W>
        </Show>
        <Show when={s >= 5} className="line bub right">
          <W k="have" from="your" tr="benim">
            My
          </W>
          <W>favourite colour is lilac.</W>
        </Show>
      </div>
      <Pic k="alya/i" className="person" />
    </div>
  )
}

function Be({ s }: { s: number }) {
  const R = [
    { pic: 'alya/hungry', q: ['Are', 'you hungry?'], a: ['Yes, I', 'am.'], qt: 'Aç mısın?', at: 1, aat: 2 },
    { pic: 'mia/fell', q: ['Is', 'she sad?'], a: ['Yes, she', 'is.'], qt: 'O üzgün mü?', at: 4, aat: 5 },
    { pic: 'scene/they', q: ['Are', 'they happy?'], a: ['Yes, they', 'are.'], qt: 'Onlar mutlu mu?', at: 6, aat: 7 },
  ]
  return (
    <div className="rows">
      {R.map((r) => (
        <div key={r.pic} className={'berow ' + (s >= r.at ? 'in' : 'out')}>
          <Pic k={r.pic} />
          <div className="beq">
            <div className="line q">
              <W k="is" id={r.pic}>
                {r.q[0]}
              </W>
              <W>{r.q[1]}</W>
            </div>
            <span className="mean">{r.qt}</span>
          </div>
          <Show when={s >= r.aat} className="line a">
            <W>{r.a[0]}</W>
            <W k="is" from={r.pic}>
              {r.a[1]}
            </W>
          </Show>
        </div>
      ))}
    </div>
  )
}

function Can({ s }: { s: number }) {
  return (
    <div className="two">
      <div className="half k-have in">
        <Pic k="alya/think" />
        <div className="line q">
          <W k="have">Have you got</W>
          <W>an apple?</W>
        </div>
        <Show when={s >= 1} className="verdict">
          <span className="stamp">SORUYORUM</span>
          <span className="vmean">Elman var mı?</span>
          <span className="vans">Yes, I have.</span>
        </Show>
      </div>
      <div className={'half k-fav ' + (s >= 2 ? 'in' : 'out')}>
        <Pic k={s >= 6 ? 'alya/happy' : s >= 4 ? 'story/here' : 'alya/please'} />
        <div className="line q">
          <W k="fav">Can I have</W>
          <W>an apple,</W>
          <W k="fav">please?</W>
        </div>
        <Show when={s >= 3} className="verdict">
          <span className="stamp">İSTİYORUM</span>
          <span className="vmean">Bir elma alabilir miyim, lütfen?</span>
          <span className="vans">{s >= 6 ? 'Here you are. – Thank you!' : s >= 4 ? 'Here you are.' : '…'}</span>
        </Show>
      </div>
    </div>
  )
}

function Wh({ s }: { s: number }) {
  const R = [
    ['What?', 'Ne?', 'obj/kite', "It's a kite."],
    ['Who?', 'Kim?', 'family/grandma', "It's my grandma."],
    ['Where?', 'Nerede?', 'cat/box', "It's in the box."],
    ['When?', 'Ne zaman?', 'act/football', 'On Saturdays.'],
    ['Whose?', 'Kimin?', 'obj/bag', "It's mine."],
    ['How many?', 'Kaç tane?', 'food/apple', 'Three.'],
  ]
  return (
    <div className="whs">
      {R.map(([w, t, p, a], i) => (
        <div key={w} className={`whc ${s > i ? 'in' : 'out'} ${s === i + 1 ? 'now' : ''}`}>
          <div className="whw">
            {w} <i>{t}</i>
          </div>
          <div className="whp">{Array.from({ length: w === 'How many?' ? 3 : 1 }, (_, j) => <img key={j} src={img(p)} alt="" />)}</div>
          <div className="wha">{a}</div>
        </div>
      ))}
    </div>
  )
}

function Poster() {
  const [now, setNow] = useState(-1)
  const tap = async (i: number) => {
    setNow(i)
    const p = POSTER[i]
    if (!(await play('en', p.q))) return
    for (const a of p.a) if (!(await play('alya', a))) return
    setNow(-1)
  }
  return (
    <div className="poster">
      {POSTER.map((p, i) => (
        <button key={p.k} className={`prow k-${p.k} ${now === i ? 'now' : ''}`} onClick={() => void tap(i)}>
          <img src={img(p.pic)} alt="" />
          <span className="pq">
            <b>{p.q}</b>
            <i>{p.qtr}</i>
          </span>
          <ArrowRight className="parr" strokeWidth={3} />
          <span className="pas">
            {p.a.map((a, j) => (
              <span className="pq" key={a}>
                <b>{a}</b>
                <i>{p.atr[j]}</i>
              </span>
            ))}
          </span>
        </button>
      ))}
    </div>
  )
}

const VIEW: Record<string, (p: { s: number }) => ReactNode> = {
  four: Four,
  is: (p) => <Pattern id="is" {...p} />,
  do: (p) => <Pattern id="do" {...p} />,
  have: (p) => <Pattern id="have" {...p} />,
  fav: Fav,
  detective: Detective,
  crown: CrownCard,
  likehave: LikeHave,
  mirror: Mirror,
  be: Be,
  can: Can,
  wh: Wh,
  poster: Poster,
}

export function Lesson({ home, exam }: { home: () => void; exam: () => void }) {
  const [i, setI] = useState(0)
  const slide = SLIDES[i]
  const { s, on, start } = useBeats(slide)
  const View = VIEW[slide.id]
  const last = i === SLIDES.length - 1
  const beat = slide.beats[s] ?? slide.beats[0]
  return (
    <div className="screen lesson">
      <header className="top panel">
        <button className="btn btn-cream round" aria-label="Ana sayfa" onClick={home}>
          <Home size={28} />
        </button>
        <h2>{slide.title}</h2>
        <span className="count">
          {i + 1} / {SLIDES.length}
        </span>
      </header>
      <main className="stage panel" key={slide.id}>
        <View s={s} />
      </main>
      <div className={'caption panel v-' + beat.v}>
        <img src={img(beat.v === 'alya' ? 'alya/idle' : 'teacher/talk')} alt="" />
        <p>{beat.t}</p>
      </div>
      <footer className="nav">
        <button className="btn btn-lav" disabled={i === 0} onClick={() => setI(i - 1)}>
          <ArrowLeft /> Önceki
        </button>
        <button className="btn btn-sun" onClick={() => void start()}>
          <RotateCcw /> <span className="wide">Tekrar izle</span>
        </button>
        {last ? (
          <button className={'btn btn-orange' + (on ? '' : ' glow')} onClick={exam}>
            <PencilLine /> Sınava geç
          </button>
        ) : (
          <button className={'btn btn-teal' + (on ? '' : ' glow')} onClick={() => setI(i + 1)}>
            Sonraki <ArrowRight />
          </button>
        )}
      </footer>
    </div>
  )
}
