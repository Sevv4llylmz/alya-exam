import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Lightbulb, PencilLine } from 'lucide-react'
import './base.css'
import './exam.css'
import { loadAll, play, stop } from './audio'
import { EXAM_UI, ITEMS } from './questions'
import { EMPTY, Exam } from './Exam'
import { Lesson } from './Lesson'
import { img, read } from './ui'

type Screen = 'home' | 'lesson' | 'exam'
let loaded = false

function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const go = (s: Screen) => {
    stop()
    setScreen(s)
  }
  return (
    <>
      <picture className="bg">
        <source media="(orientation: portrait)" srcSet={img('bg/sinif-dikey')} />
        <img src={img('bg/sinif-yatay')} alt="" />
      </picture>
      {screen === 'home' && <HomeScreen go={go} />}
      {screen === 'lesson' && <Lesson home={() => go('home')} exam={() => go('exam')} />}
      {screen === 'exam' && <Exam home={() => go('home')} lesson={() => go('lesson')} />}
    </>
  )
}

function HomeScreen({ go }: { go: (s: Screen) => void }) {
  const [p, setP] = useState<number | null>(null)
  const st = read('exam', EMPTY)
  const full = st.ans.filter((a) => a !== null).length
  const open = async (s: Screen) => {
    if (p !== null) return
    if (!loaded) {
      setP(0)
      try {
        await loadAll((d, t) => setP(Math.round((d / t) * 100)))
        loaded = true
      } catch {
        /* no sound: the page still works */
      }
      if (s === 'lesson') await play('tr', EXAM_UI.hello)
    }
    go(s)
  }
  return (
    <div className="screen home">
      <img className="hero" src={img('alya/wave')} alt="Alya" />
      <div className="panel hcard">
        <h1 className="title">Alya’s Practice Exam</h1>
        <div className="tr big">Alya’nın Deneme Sınavı</div>
        <button className="hbtn go-lesson" onClick={() => void open('lesson')}>
          <Lightbulb size={40} />
          <span>
            <b>1. Önce hatırlayalım</b>
            <i>Karışan sorular, renkli kartlarla</i>
          </span>
        </button>
        <button className="hbtn go-exam" onClick={() => void open('exam')}>
          <PencilLine size={40} />
          <span>
            <b>2. Deneme sınavı</b>
            <i>{st.done ? 'Sonucun hazır, bakmak için dokun' : full ? `Kaldığın yerden devam et: ${full} / ${ITEMS.length}` : '60 soru: kolay, orta, zor'}</i>
          </span>
        </button>
        <div className="load" style={{ visibility: p === null ? 'hidden' : 'visible' }}>
          <div className="bar">
            <span style={{ width: (p ?? 0) + '%' }} />
          </div>
          <small>Sesler hazırlanıyor…</small>
        </div>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// an old copy of the page from the browser cache? load the newest one (once)
if (import.meta.env.PROD) {
  fetch(import.meta.env.BASE_URL + 'version.txt', { cache: 'no-store' })
    .then((r) => (r.ok ? r.text() : ''))
    .then((v) => {
      const k = 'exam-reloaded-for'
      if (v && v.trim() !== __BUILD__ && sessionStorage.getItem(k) !== v.trim()) {
        sessionStorage.setItem(k, v.trim())
        location.reload()
      }
    })
    .catch(() => {})
}
