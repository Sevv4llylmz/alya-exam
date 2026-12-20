import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCheck, Circle, Grid3X3, Heart, Home, RotateCcw, Trophy, Volume2, X } from 'lucide-react'
import { play, sfx, stop } from './audio'
import { EXAM_UI, ITEMS, LEVELS, TOPICS, heard, said, type Item, type Topic } from './questions'
import { img, useSaved } from './ui'

const ABC = ['A', 'B', 'C']
export interface Saved {
  ans: (number | null)[]
  /** questions she left empty on purpose */
  skip: number[]
  at: number
  done: boolean
}
export const EMPTY: Saved = { ans: ITEMS.map(() => null), skip: [], at: 0, done: false }

export function Exam({ home, lesson }: { home: () => void; lesson: () => void }) {
  const [st, setSt] = useSaved<Saved>('exam', EMPTY)
  const [ask, setAsk] = useState<'finish' | 'again' | null>(null)
  const [sheet, setSheet] = useState(false)
  const [result, setResult] = useState(st.done)
  const { ans, at, done } = st
  const item = ITEMS[at]
  const full = ans.filter((a) => a !== null).length
  const blank = ITEMS.length - full

  useEffect(() => {
    if (!st.done && st.at === 0 && full === 0) void play('tr', EXAM_UI.start)
    return stop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const go = (i: number) => {
    stop()
    setSheet(false)
    setResult(false)
    setSt({ ...st, at: Math.max(0, Math.min(ITEMS.length - 1, i)) })
  }
  const choose = (k: number) => {
    if (done) return
    sfx('pop')
    setSt({ ...st, ans: ans.map((a, i) => (i === at ? (a === k ? null : k) : a)), skip: st.skip.filter((x) => x !== at) })
  }
  const leave = () => {
    stop()
    setSt({ ...st, ans: ans.map((a, i) => (i === at ? null : a)), skip: [...st.skip.filter((x) => x !== at), at], at: Math.min(at + 1, ITEMS.length - 1) })
  }
  const finish = () => {
    stop()
    setAsk(null)
    setSheet(false)
    setSt({ ...st, done: true })
    setResult(true)
    sfx('applause')
    void play('tr', EXAM_UI.done)
  }
  const again = () => {
    stop()
    setAsk(null)
    setSheet(false)
    setResult(false)
    setSt(EMPTY)
  }

  const optic = (
    <aside className={'optic panel' + (sheet ? ' open' : '')}>
      <div className="ohead">
        <b>Optik form</b>
        <span>{done ? 'Bir soruya dokun' : `${full} dolu · ${blank} boş`}</span>
        <button className="btn btn-cream round oclose" aria-label="Kapat" onClick={() => setSheet(false)}>
          <X size={24} />
        </button>
      </div>
      {LEVELS.map((l, n) => (
        <div className={'ogroup lv' + n} key={l}>
          <div className="olevel">{l}</div>
          <div className="obubs">
            {ITEMS.filter((x) => x.level === n).map((x) => {
              const a = ans[x.i]
              const c = done ? (a === null ? 'r-blank' : a === x.right ? 'r-ok' : 'r-bad') : a !== null ? 'full' : st.skip.includes(x.i) ? 'skipped' : ''
              const label = done ? (a === null ? 'boş' : a === x.right ? 'doğru' : 'yanlış') : a !== null ? `cevap ${ABC[a]}` : 'boş'
              return (
                <button key={x.i} className={`bub ${c} ${!result && x.i === at ? 'cur' : ''}`} onClick={() => go(x.i)} aria-label={`Soru ${x.i + 1}, ${label}`}>
                  {x.i + 1}
                  {a !== null && <small>{ABC[a]}</small>}
                </button>
              )
            })}
          </div>
        </div>
      ))}
      <div className="okey">
        {done ? (
          <>
            <span><i className="dot r-ok" /> doğru</span>
            <span><i className="dot r-bad" /> yanlış</span>
            <span><i className="dot r-blank" /> boş</span>
          </>
        ) : (
          <>
            <span><i className="dot full" /> işaretli</span>
            <span><i className="dot skipped" /> boş bıraktım</span>
            <span><i className="dot" /> bakmadım</span>
          </>
        )}
      </div>
      {done ? (
        <button className="btn btn-teal ofin" onClick={() => { stop(); setSheet(false); setResult(true) }}>
          <Trophy /> Sonucum
        </button>
      ) : (
        <button className="btn btn-orange ofin" onClick={() => setAsk('finish')}>
          <CheckCheck /> Sınavı tamamla
        </button>
      )}
    </aside>
  )

  return (
    <div className="screen exam">
      <header className="top panel">
        <button className="btn btn-cream round" aria-label="Ana sayfa" onClick={home}>
          <Home size={28} />
        </button>
        <h2>{done ? (result ? 'Sınav sonucu' : 'Cevaplar') : 'Deneme Sınavı'}</h2>
        {!result && <span className={'lvl lv' + item.level}>{LEVELS[item.level]}</span>}
        <button className="btn btn-sun osheet" onClick={() => setSheet(true)}>
          <Grid3X3 size={22} /> {done ? 'Optik' : `${full}/60`}
        </button>
      </header>
      <div className="body">
        {result ? (
          <Result st={st} go={go} again={() => setAsk('again')} lesson={lesson} />
        ) : (
          <section className="qside">
            <Question key={at} item={item} chosen={ans[at]} done={done} choose={choose} />
            <footer className="nav">
              <button className="btn btn-lav" disabled={at === 0} onClick={() => go(at - 1)}>
                <ArrowLeft /> Önceki
              </button>
              {!done && (
                <button className="btn btn-cream" onClick={leave}>
                  <Circle size={20} /> Boş bırak
                </button>
              )}
              {at === ITEMS.length - 1 ? (
                <button className="btn btn-orange" onClick={() => (done ? setResult(true) : setAsk('finish'))}>
                  {done ? 'Sonucum' : 'Tamamla'} <CheckCheck />
                </button>
              ) : (
                <button className="btn btn-teal" onClick={() => go(at + 1)}>
                  Sonraki <ArrowRight />
                </button>
              )}
            </footer>
          </section>
        )}
        {optic}
      </div>
      {ask && (
        <div className="modal" role="dialog" aria-modal="true">
          <div className="panel mcard">
            <img src={img(ask === 'finish' && blank ? 'alya/think' : 'alya/happy')} alt="" />
            {ask === 'finish' ? (
              <>
                <h3>{blank ? `${blank} soru boş kaldı.` : 'Bütün soruları işaretledin!'}</h3>
                <p>Sınavı bitirince cevapların değiştirilemez. Bitirelim mi?</p>
                <div className="mbtns">
                  {blank > 0 && (
                    <button className="btn btn-teal" onClick={() => { setAsk(null); go(ans.indexOf(null)) }}>
                      Boş sorulara dön
                    </button>
                  )}
                  {blank === 0 && (
                    <button className="btn btn-cream" onClick={() => setAsk(null)}>
                      Biraz daha bakayım
                    </button>
                  )}
                  <button className="btn btn-orange" onClick={finish}>
                    Evet, bitir
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3>Sınava yeniden başlansın mı?</h3>
                <p>Bu sonuç ve işaretlediğin cevaplar silinir.</p>
                <div className="mbtns">
                  <button className="btn btn-cream" onClick={() => setAsk(null)}>
                    Vazgeç
                  </button>
                  <button className="btn btn-orange" onClick={again}>
                    Evet, baştan başla
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function Question({ item, chosen, done, choose }: { item: Item; chosen: number | null; done: boolean; choose: (k: number) => void }) {
  const h = heard(item)
  const right = said(item)
  const art = item.pic || item.shape || item.scene || item.listen
  const ear = h && (
    <button className={'btn btn-sun round ear' + (item.listen ? ' huge-ear' : '')} aria-label="Dinle" onClick={() => void play(h.v, h.t)}>
      <Volume2 size={item.listen ? 54 : 28} />
    </button>
  )
  return (
    <div className={'question panel' + (art ? ' has-art' : '') + (done ? ' review' : '')}>
      <div className="qhead">
        <span className="qno">{item.i + 1}</span>
        <p className="inst">{item.inst}</p>
      </div>
      {art && (
        <div className="art">
          {item.listen && ear}
          {item.pic && Array.from({ length: item.n ?? 1 }, (_, j) => <img key={j} src={img(item.pic!)} alt="" className={item.n ? 'multi' : ''} />)}
          {item.mark && <span className={'qmark m-' + item.mark}>{item.mark === 'heart' ? <Heart fill="currentColor" /> : <X strokeWidth={4} />}</span>}
          {item.shape && (
            <svg viewBox="0 0 100 90" aria-hidden>
              <path d="M50 6 94 84H6Z" fill="#f08a3c" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
            </svg>
          )}
          {item.scene && (
            <span className="ontable">
              <img src={img('cat/sit')} alt="" />
              <img src={img('obj/table')} alt="" />
            </span>
          )}
        </div>
      )}
      <div className="qmain">
        {item.text && <p className="text">{item.text}</p>}
        {item.q && (
          <div className="qline">
            {!item.listen && ear}
            <p className="qtext">
              {item.q.split('___').map((x, k) => (
                <span key={k}>
                  {k > 0 && <span className="gap" />}
                  {x}
                </span>
              ))}
            </p>
          </div>
        )}
        {done && item.tr && <p className="qtr">{item.tr}</p>}
        <div className="opts">
          {item.list.map((o, k) => {
            const c = done ? (k === item.right ? ' ok' : k === chosen ? ' bad' : ' off') : k === chosen ? ' sel' : ''
            return (
              <button key={o} className={'opt' + c} onClick={() => choose(k)} disabled={done} aria-pressed={k === chosen}>
                <span className="abc">{ABC[k]}</span>
                <span className="otext">{o}</span>
                {done && k === item.right && <Check className="omark" strokeWidth={4} />}
                {done && k === chosen && k !== item.right && <X className="omark" strokeWidth={4} />}
              </button>
            )
          })}
        </div>
        {done && (
          <div className="why">
            {right && (
              <button className="btn btn-sun round ear" aria-label="Doğru cevabı dinle" onClick={() => void play(right.v, right.t)}>
                <Volume2 size={26} />
              </button>
            )}
            <p>
              <b>{chosen === null ? 'Boş bıraktın.' : chosen === item.right ? 'Doğru!' : 'Yanlış.'}</b> {item.why}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function Result({ st, go, again, lesson }: { st: Saved; go: (i: number) => void; again: () => void; lesson: () => void }) {
  const ok = ITEMS.filter((x) => st.ans[x.i] === x.right)
  const blank = ITEMS.filter((x) => st.ans[x.i] === null)
  const bad = ITEMS.filter((x) => st.ans[x.i] !== null && st.ans[x.i] !== x.right)
  const firstMiss = ITEMS.find((x) => st.ans[x.i] !== x.right)
  const n = ok.length
  return (
    <section className="result panel">
      <div className="rtop">
        <img src={img(n >= 45 ? 'alya/jump' : n >= 25 ? 'alya/happy' : 'alya/wave')} alt="" />
        <div className="rnums">
          <h3>{n >= 50 ? 'Harika bir sınav!' : n >= 35 ? 'Çok güzel, Alya!' : 'Emeğine sağlık, Alya!'}</h3>
          <div className="rbig">
            <span className="r-ok"><b>{n}</b> doğru</span>
            <span className="r-bad"><b>{bad.length}</b> yanlış</span>
            <span className="r-blank"><b>{blank.length}</b> boş</span>
          </div>
          <div className="rlev">
            {LEVELS.map((l, k) => (
              <span key={l} className={'lvl lv' + k}>
                {l}: {ok.filter((x) => x.level === k).length} / 20
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="topics">
        {(Object.keys(TOPICS) as Topic[]).map((t) => {
          const all = ITEMS.filter((x) => x.topic === t)
          const g = ok.filter((x) => x.topic === t).length
          return (
            <div className="trow" key={t}>
              <span className="tname">{TOPICS[t]}</span>
              <span className="tbar">
                <i style={{ width: (g / all.length) * 100 + '%' }} className={g / all.length >= 0.75 ? 'hi' : g / all.length >= 0.5 ? 'mid' : 'lo'} />
              </span>
              <span className="tnum">
                {g} / {all.length}
              </span>
            </div>
          )
        })}
      </div>
      <div className="rbtns">
        {firstMiss && (
          <button className="btn btn-teal" onClick={() => go(firstMiss.i)}>
            Yanlışlara bak <ArrowRight />
          </button>
        )}
        <button className="btn btn-lav" onClick={lesson}>
          Anlatımı tekrar izle
        </button>
        <button className="btn btn-cream" onClick={again}>
          <RotateCcw /> Yeniden çöz
        </button>
      </div>
    </section>
  )
}
