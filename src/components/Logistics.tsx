import { useEffect, useRef } from 'react'
import { ArrowDown, BedDouble, Camera, ChevronDown, CircleAlert, House, MapPin, Moon,
  Plane, Ship, WavesLadder } from 'lucide-react'
import { legs, site, stops, transport, type Listing, type Stop } from '../trip'
import { amountForStop, formatDate, formatMoney, keys, nightCount, nightsLabel,
  publicLink, range, rub, type BudgetProps, type Settings } from '../model'
import { Disclosure, External, Photo, StatusTag } from './Common'

export function Travel({ values, result }: BudgetProps) {
  return <section className="section travel-section" id="travel" aria-labelledby="travel-title">
    <div className="wrap">
      <div className="section-heading">
        <h2 id="travel-title">Перелёты и трансферы</h2>
        <span className="muted">Время местное</span>
      </div>
      <div className="travel-grid">
        <div className="timeline card">
          {legs.map(leg => <Disclosure key={leg.from + leg.date} className="leg" heading={<>
            <span className="leg-date">{leg.arrivalDate ? range(leg.date, leg.arrivalDate, true) : formatDate(leg.date, 'short')}</span>
            <span className={'leg-symbol ' + leg.type}>{leg.type === 'ferry' ? <Ship size={19}/> : <Plane size={19}/>}</span>
            <span className="leg-path">
              <strong>{leg.from} → {leg.to}</strong>
              <small>{leg.type === 'ferry' ? 'Паром' : leg.type === 'domestic'
                ? (leg.date === stops[0].to ? 'Утренний рейс' : 'Внутренний рейс')
                : leg.depart + ' → ' + leg.arrive + (leg.arrivalDate ? '  ·  +1 день, с пересадкой' : '')}
                {leg.type !== 'international' && ' · время уточняется'}
              </small>
              {leg.warning && <span className="warning"><CircleAlert size={16}/>Сверить вылет в {leg.depart} с билетом</span>}
            </span>
          </>}>
            <div className="leg-notes">
              <p>{leg.details}</p>
              {leg.type !== 'ferry' && <p>Номер рейса — {leg.flightNumber || 'уточняется'}.</p>}
              {leg.type === 'international' && <p>Маршрут пересадки — {leg.connection || 'уточняется'}.</p>}
              <StatusTag value={transport[leg.type].status}/>
            </div>
          </Disclosure>)}
        </div>
        <aside className="transport-summary card">
          <h3>Дорога на всех</h3>
          {keys(transport).map(id => <div key={id} className="transport-line">
            <div><span>{transport[id].label}</span><b>{rub(values[id])}</b></div>
            <StatusTag value={transport[id].status}/><small>{transport[id].note}</small>
          </div>)}
          <div className="sum-pair"><span>Итого</span><strong>{rub(result.travel)}</strong></div>
          <a className="text-link" href="#budget">Изменить в калькуляторе <ArrowDown size={16}/></a>
        </aside>
      </div>
    </div>
  </section>
}

function ListingCard({stop, item, index, values}: {stop: Stop; item: Listing; index: number; values: Settings}) {
  const multiple = stop.listings.length > 1
  const label = item.name || (multiple ? 'Вариант ' + (index + 1) : 'Жильё · ' + stop.name)
  const price = multiple ? item.price : values[stop.id]
  const total = price !== undefined ? price * values[stop.currency] : undefined
  return <article className="listing">
    <div className="listing-cover">
      {item.photo ? <>
        <Photo pic={{file:item.photo, label, alt: label, author: item.credit ?? ''}}/>
        {item.credit && <small>{item.credit}</small>}
      </> : <span className="missing-photo"><Camera size={28}/><span>Фото уточняется</span></span>}
    </div>
    <div className="listing-data">
      <div className="listing-heading">
        <h4>{label}</h4>
        {!multiple && <StatusTag value={stop.status}/>}
      </div>
      <small>{range(stop.from,stop.to)} · {nightsLabel(nightCount(stop))}</small>
      {multiple && (item.status ? <StatusTag value={item.status}/> :
        <div className="listing-name">{item.name ? 'Статус уточняется' : 'Название и статус уточняются'}</div>)}
      <dl>
        <div><dt><MapPin/>Район</dt><dd>{item.area || 'уточняется'}</dd></div>
        <div><dt><BedDouble/>Спальни</dt><dd>{item.bedrooms ?? 'уточняется'}</dd></div>
        <div><dt><WavesLadder/>Бассейн</dt><dd>{item.pool == null ? 'уточняется' : item.pool ? 'есть' : 'нет'}</dd></div>
      </dl>
      <div className="listing-prices">
        <div><span>За всех</span><strong>{total == null ? 'уточняется' : rub(total)}</strong></div>
        <div><span>На человека</span><strong>{total == null ? 'уточняется' : rub(total/values.people)}</strong></div>
      </div>
      {multiple && item.price !== undefined && <small>{formatMoney(item.price,stop.currency)} за все ночи</small>}
      {publicLink(item.url) ? <External url={item.url} className="button dark">Открыть объявление</External>
        : <button disabled className="button empty-listing">Ссылка на объявление уточняется</button>}
    </div>
  </article>
}

function Stay({ stop, values }: {stop: Stop; values: Settings}) {
  const ref = useRef<HTMLDetailsElement>(null)
  const total = amountForStop(stop, values)
  const multiple = stop.listings.length > 1
  useEffect(() => {
    const followLink = () => {
      if (location.hash === '#stay-' + stop.id && ref.current) ref.current.open = true
    }
    followLink()
    window.addEventListener('hashchange', followLink)
    return () => window.removeEventListener('hashchange', followLink)
  }, [stop.id])

  return <details className="stay card" ref={ref} id={'stay-' + stop.id}>
    <summary>
      <Photo pic={stop.landscape} className="stay-photo"/>
      <span className="stay-place">
        <strong>{stop.name}{stop.id === 'arrival' && ' · Най-Янг'}</strong>
        <span>{range(stop.from, stop.to)} <i>·</i> {nightsLabel(nightCount(stop))}</span>
      </span>
      <span className="stay-state">
        <StatusTag value={stop.status} />
        {multiple && <small>3 варианта · лимит</small>}
      </span>
      <span className="stay-value"><strong>{rub(total)}</strong>
        <small>{formatMoney(values[stop.id], stop.currency)} за всех</small>
      </span>
      <span className="stay-value per"><strong>{rub(total/values.people)}</strong><small>на человека</small></span>
      <ChevronDown className="chevron" size={20}/>
    </summary>
    <div className="stay-details">
      <div className="stay-notes">
        <p><House size={18}/>{stop.note}</p>
        <p><MapPin size={18}/>{stop.areas.length > 1 ? 'Районы для поиска — ' : 'Район — '}{stop.areas.join(', ')}.</p>
      </div>
      <div className={multiple ? 'options' : 'single-option'}>
        {stop.listings.map((item, index) => <ListingCard key={index} {...{stop,item,index,values}}/>)}
      </div>
    </div>
  </details>
}

export function Housing({values, result}: BudgetProps) {
  return <section className="section wrap" id="stays" aria-labelledby="stays-title">
    <div className="section-heading"><h2 id="stays-title">Где живём</h2>
      <span className="night-count"><Moon size={18}/>{nightsLabel(stops.reduce((n, s) => n + nightCount(s), 0))}</span>
    </div>
    <p className="intro">{site.housingPreference} На миниатюрах — острова поездки.</p>
    <div className="stay-list">
      {stops.map(stop => <Stay key={stop.id} stop={stop} values={values}/>)}
    </div>
    <div className="stay-summary">
      <div>
        <strong>{rub(result.nights)} за всех</strong>
        <span>≈ {formatMoney(Math.round(result.nights / values.USD), 'USD')} · {rub(result.nights / values.people)} на человека</span>
      </div>
      <span>Исходный ориентир с запасом — {formatMoney(site.housingReserveUSD, 'USD')}</span>
    </div>
  </section>
}
