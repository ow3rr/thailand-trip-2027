import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CalendarDays, Check, ChevronRight, Menu,
  Moon, UsersRound, Wallet } from 'lucide-react'
import { covers, navigation, photos, site, stops, type Picture } from './trip'
import { nightsLabel, people, range, rub, totalNights } from './model'
import { usePlan, type Plan } from './usePlan'
import { Brand, Year } from './components/Brand'
import { External, Modal, Photo, Share } from './components/Common'
import { Route } from './components/Route'
import { Housing, Travel } from './components/Logistics'
import { Budget } from './components/Budget'
import { Activities, Bikes, Checklist } from './components/Leisure'

interface ShareProps { copied: boolean; onClick: () => void }

function Header({ share }: {share: ShareProps}) {
  const [menu, setMenu] = useState(false)
  const [solid, setSolid] = useState(false)
  const [active, setActive] = useState('')
  useEffect(() => {
    const sections = navigation.map(([id]) => document.getElementById(id)!)
    function handleScroll() {
      setSolid(window.scrollY > 50)
      const bottom = document.documentElement.scrollHeight - window.scrollY < window.innerHeight + 10
      const current = sections.filter(e => e?.getBoundingClientRect().top <= Math.min(196, window.innerHeight * .35))
      setActive(bottom ? sections.at(-1)!.id : current.at(-1)?.id ?? '')
    }
    function onResize() {
      if (window.innerWidth > 1000) setMenu(false)
      handleScroll()
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, {passive: true})
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const links = navigation.map(([id, name]) =>
    <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}
      onClick={() => setMenu(false)}>{name}<ChevronRight size={20}/></a>)
  return <header className={'topbar' + (solid ? ' solid' : '')}>
    <div className="wrap header-inner">
      <Brand />
      <nav className="main-nav" aria-label="Разделы поездки">{links}</nav>
      <div className="header-actions">
        <Share {...share} />
        <button className="circle menu-toggle" aria-label="Открыть меню" aria-expanded={menu}
          onClick={() => setMenu(true)}><Menu size={23}/></button>
      </div>
    </div>
    {menu && <Modal title="Разделы поездки" close={() => setMenu(false)} className="menu-modal">
      <h2>План поездки</h2>
      <nav aria-label="Мобильное меню">{links}</nav>
    </Modal>}
  </header>
}

function Cover({plan}: {plan: Plan}) {
  const [slide, setSlide] = useState(0)
  const [viewed, setViewed] = useState([0])
  const touch = useRef<number | null>(null)
  function turn(delta: number) {
    const next = (slide + delta + covers.length) % covers.length
    setSlide(next)
    if (!viewed.includes(next)) setViewed([...viewed, next])
  }
  return <section className="hero" aria-label="План нашей поездки"
    onTouchStart={event => { touch.current = event.touches[0].clientX }}
    onTouchEnd={event => {
      const diff = (touch.current ?? 0) - event.changedTouches[0].clientX
      if (touch.current !== null && Math.abs(diff) > 80) turn(diff > 0 ? 1 : -1)
      touch.current = null
    }}>
    <div className="hero-pictures" aria-hidden="true">
      {covers.map((pic, index) => viewed.includes(index)
        ? <Photo key={pic.file} pic={pic} className={'hero-picture slide-' + index + (slide === index ? ' visible' : '')} eager />
        : null)}
    </div>
    <div className="wrap hero-inside">
      <div className="hero-content">
        <div className="hero-date"><CalendarDays size={19}/>{range(site.start, site.end)} {site.start.slice(0, 4)}</div>
        <h1 aria-label={site.name}><span lang="en">Thailand</span><Year /></h1>
        <div className="hero-route">
          {stops.map((stop, i) => <span key={stop.id}>
            {i > 0 && <ArrowRight strokeWidth={1.6} aria-hidden="true" />}{stop.name}
          </span>)}
        </div>
        <div className="quick-stats">
          <span><UsersRound/>{people(plan.values.people)}</span>
          <span><Moon/>{nightsLabel(totalNights)}</span>
          <a href="#budget"><Wallet/>{plan.changed ? rub(plan.result.perPerson)
            : site.guide.map(n => n / 1000).join('–') + ' тыс. ₽'} / чел.</a>
        </div>
        <a className="button sunny hero-action" href="#route">Смотреть маршрут <ArrowDown size={20}/></a>
      </div>
      <div className="gallery" role="group" aria-label="Фотографии островов">
        <span className="sr-only" aria-live="polite">{slide + 1} из {covers.length}. {covers[slide].alt}</span>
        <div className="photo-counter" aria-hidden="true">
          <b>0{slide + 1}</b><span><i style={{transform: 'translateX(' + slide * 100 + '%)', width: 100 / covers.length + '%'}}/></span>
          <b>0{covers.length}</b>
        </div>
        <button className="circle" aria-label="Предыдущий снимок" onClick={() => turn(-1)}><ArrowLeft/></button>
        <button className="circle" aria-label="Следующий снимок" onClick={() => turn(1)}><ArrowRight/></button>
      </div>
    </div>
  </section>
}

function Credits({ close }: {close: () => void}) {
  return <Modal title="Фото и иллюстрации" close={close} className="credits">
    <div className="modal-body">
      <h3>Фото и иллюстрации</h3>
      <p>Пейзажи показывают острова поездки. Фотографии жилья будут добавлены отдельно.</p>
      {(Object.values(photos) as Picture[]).map(pic => <div key={pic.file} className="photo-credit">
        <Photo pic={pic}/><div><strong>{pic.label}</strong>
          {pic.url ? <External url={pic.url}>{pic.author} · Unsplash</External> : <span>{pic.author}</span>}
        </div>
      </div>)}
      <External url={site.links.unsplash}>Лицензия Unsplash</External>
    </div>
  </Modal>
}

function App() {
  const plan = usePlan()
  const [credits, setCredits] = useState(false)
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState(false)
  const timer = useRef(0)
  const url = new URL(import.meta.env.BASE_URL, window.location.origin).href
  const share = {
    copied,
    async onClick() {
      try {
        await navigator.clipboard.writeText(url)
        setCopied(true)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setCopied(false), 2700)
      } catch {
        setManual(true)
      }
    },
  }

  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({behavior: 'instant'})
    return () => window.clearTimeout(timer.current)
  }, [])

  return <>
    <a href="#route" className="skip">Перейти к плану поездки</a>
    <Header share={share}/>
    <main id="top">
      <Cover plan={plan}/>
      <Route values={plan.values}/>
      <Travel values={plan.values} result={plan.result}/>
      <Housing values={plan.values} result={plan.result}/>
      <Budget plan={plan}/>
      <Activities/>
      <Bikes plan={plan}/>
      <Checklist tasks={plan.tasks}/>
    </main>
    <footer>
      <div className="wrap foot-content">
        <Brand/>
        <button className="credit-link" onClick={() => setCredits(true)}>Фото и иллюстрации</button>
        <Share {...share} />
        <a className="circle" href="#top" aria-label="Наверх"><ArrowUp/></a>
      </div>
    </footer>
    <div className="toast-anchor" role="status">{copied && <span className="toast"><Check size={18}/>Ссылка скопирована</span>}</div>
    {manual && <Modal title="Поделиться поездкой" close={() => setManual(false)} className="copy-modal">
      <div className="modal-body">
        <h3>Поделиться поездкой</h3>
        <p>Браузер ограничил доступ к буферу обмена. Скопируйте ссылку из поля.</p>
        <input aria-label="Ссылка на поездку" value={url} readOnly onClick={e => e.currentTarget.select()}
          onFocus={e => e.currentTarget.select()}/>
      </div>
    </Modal>}
    {credits && <Credits close={() => setCredits(false)} />}
  </>
}

export default App
