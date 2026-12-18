import { useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight,
  Moon, Plane, PlaneLanding, PlaneTakeoff, Route as RouteIcon, Ship, Sparkles } from 'lucide-react'
import { dayIdeas, festivals, legs, site, stops, type DateKey, type Stop } from '../trip'
import { amountForStop, dates, formatDate, nightCount, nightsLabel, range, rub,
  stopForDay, type Settings } from '../model'
import { External, Modal, Photo, StatusTag, Switcher } from './Common'
import { FlightDoodle } from './Brand'

const views = [
  { id: 'stages', label: 'Этапы', icon: <RouteIcon size={18}/> },
  { id: 'calendar', label: 'Календарь', icon: <CalendarDays size={18}/> },
] as const

function Calendar({ selected, choose }: {selected: DateKey; choose: (date: DateKey) => void}) {
  const pos = dates.indexOf(selected)
  const day = stopForDay(selected)
  const festival = festivals.find(f => f.date === selected)
  const travel = legs.filter(l => l.date === selected || l.arrivalDate === selected)
  const col = ((new Date(site.start).getUTCDay() + 6) % 7) + 1
  const destination = day?.name ?? (selected === site.end ? 'Пхукет → Москва' : 'Москва → Пхукет')
  return <div className="calendar-view">
    <div className="calendar card">
      <div className="month-title">{formatDate(site.start, 'month')} — {formatDate(site.end, 'month')} {site.end.slice(0, 4)}</div>
      <div className="date-grid" role="group" aria-label="Выбрать дату">
        {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d => <span className="weekday" key={d}>{d}</span>)}
        {dates.map((date, index) => {
          const flying = legs.some(leg => (leg.date === date || leg.arrivalDate === date) && leg.type !== 'ferry')
          const sailing = legs.some(leg => leg.date === date && leg.type === 'ferry')
          const party = festivals.find(f => f.date === date)
          const stay = stopForDay(date)
          return <button key={date} style={index === 0 ? {gridColumn: col} : undefined}
            aria-pressed={selected === date}
            className={'date-cell ' + (stay?.id ?? 'flight')} onClick={() => choose(date)}>
            <span aria-hidden="true">{formatDate(date, 'day')}{date.endsWith('-01') && <small> апр</small>}</span>
            <span className="sr-only">{formatDate(date)}, {stay?.name ?? 'перелёт'}{party ? ', ' + party.name + ' предварительно' : ''}</span>
            <span className="date-mark">{flying && <Plane size={14}/>}
              {party && <Sparkles size={14}/>}
              {!flying && !party && (sailing ? <Ship size={14}/> : <i/>)}
            </span>
          </button>
        })}
      </div>
      <div className="calendar-legend">
        <span><i className="phuket"/>Пхукет</span><span><i className="phangan"/>Панган</span>
        <span><i className="samui"/>Самуи</span><span><Sparkles size={15}/>Фестиваль</span>
      </div>
    </div>
    <div className="day-panel card">
      <div className="day-head">
        <div>
          <div className="overline">День {pos + 1} из {dates.length}</div>
          <h3>{formatDate(selected)}, {formatDate(selected, 'weekday')}</h3>
        </div>
        <div className="pair">
          <button className="circle" aria-label="Предыдущий день" disabled={pos === 0} onClick={() => choose(dates[pos-1])}><ChevronLeft/></button>
          <button className="circle" aria-label="Следующий день" disabled={pos === dates.length - 1} onClick={() => choose(dates[pos+1])}><ChevronRight/></button>
        </div>
      </div>
      <div className="day-content" aria-live="polite" aria-atomic="true">
        <strong>{day?.id === 'arrival' ? 'Пхукет · Най-Янг' : destination}</strong>
        <p>{dayIdeas[selected] ?? day?.summary}</p>
        {travel.map(l => <a key={l.from} href="#travel" className="mini-leg">
          {l.type === 'ferry' ? <Ship/> : <Plane/>}
          <span>{l.from} → {l.to}<small>
            {l.arrivalDate === selected ? 'Прилёт в ' + l.arrive :
              l.warning || (l.depart ? 'Вылет в ' + l.depart : l.details)}
          </small></span><ArrowDownRight size={18}/>
        </a>)}
        {festival && <div className="day-party">
          <Sparkles size={19}/><span><External url={festival.url}>{festival.name}</External>
          <small>Предварительно</small></span>
        </div>}
        {day && <small className="overnight"><Moon size={16}/>Ночь · {day.name}</small>}
      </div>
    </div>
  </div>
}

function StageModal({ stop, close, openDate, values }: {
  stop: Stop; close: () => void; openDate: (d: DateKey) => void; values: Settings
}) {
  const total = amountForStop(stop, values)
  return <Modal title={'План остановки — ' + stop.name} close={close} className="stage-modal">
    <Photo className="stage-scenery" eager pic={stop.landscape}/>
    <div className="modal-body">
      <div className="overline">{range(stop.from, stop.to)} · {nightsLabel(nightCount(stop))}</div>
      <h3>{stop.name}{stop.id === 'arrival' ? ' · Най-Янг' : ''}</h3>
      <p>{stop.summary}</p>
      <div className="stage-info">
        <strong>Жильё</strong><StatusTag value={stop.status}/>
        <div>{rub(total)} за всех · {rub(total / values.people)} на человека</div>
      </div>
      {festivals.filter(f => f.date >= stop.from && f.date < stop.to).map(f =>
        <div className="stage-party" key={f.name}><Sparkles size={17}/>{formatDate(f.date)} · {f.name} (предв.)</div>)}
      <div className="dialog-actions">
        <button className="button dark" onClick={() => openDate(stop.from)}><CalendarDays size={18}/>По дням</button>
        <a className="button outline" href={'#stay-' + stop.id} onClick={close}>К жилью<ArrowRight size={18}/></a>
      </div>
    </div>
  </Modal>
}

export function Route({ values }: {values: Settings}) {
  const [view, setView] = useState<'stages'|'calendar'>('stages')
  const [current, setCurrent] = useState<Stop | null>(null)
  const [selected, setSelected] = useState<DateKey>(site.start)
  function revealDate(date: DateKey) {
    setCurrent(null)
    setSelected(date)
    setView('calendar')
    window.requestAnimationFrame(() => {document.getElementById('route')?.scrollIntoView()})
  }
  return <section className="section route-section wrap" id="route" aria-labelledby="route-title">
    <div className="section-heading">
      <h2 id="route-title">Маршрут поездки<FlightDoodle/></h2>
      <Switcher options={views} selected={view} onSelect={setView} label="Вид маршрута"/>
    </div>
    {view === 'stages' ? <>
      <div className="stages">
        {stops.map((stop, index) => <div key={stop.id} className="stage-slot">
          <button className="stage" onClick={() => setCurrent(stop)} aria-haspopup="dialog">
            <span className="sr-only">Открыть этап {index + 1}. </span>
            <Photo pic={{...stop.image,alt:''}} eager/>
            <span className="stage-copy">
              <span className="night-tag"><Moon size={15}/>{nightsLabel(nightCount(stop))}</span>
              <span className="stage-text">
                <span className="stage-date">{range(stop.from,stop.to)}</span>
                <span className="stage-name">{stop.name}</span>
                <span className="stage-sub">{stop.subtitle}</span>
              </span>
              <span className="stage-open"><ArrowUpRight size={21}/></span>
            </span>
          </button>
          {index < stops.length - 1 && <span className="travel-between" aria-hidden="true">
            {legs.some(leg => leg.date === stop.to && leg.type === 'domestic') ? <Plane size={19}/> : <Ship size={20}/>}
          </span>}
        </div>)}
      </div>
      <div className="route-flights">
        <a href="#travel"><PlaneTakeoff size={21}/><span>{formatDate(site.start)} · Вылет из Москвы</span><ArrowRight size={16}/></a>
        <div aria-hidden="true"/>
        <a href="#travel"><PlaneLanding size={21}/><span>{formatDate(site.end)} · Возвращение в Москву</span><ArrowRight size={16}/></a>
      </div>
    </> : <Calendar selected={selected} choose={setSelected}/>}
    {current && <StageModal stop={current} values={values} close={() => setCurrent(null)} openDate={revealDate}/>}
  </section>
}
