import { useState } from 'react'
import { ArrowUp, Check, ChevronDown, CircleCheck, ClipboardCheck, FileCheck2, Landmark, Luggage,
  MoonStar, Motorbike, PartyPopper, ShieldCheck, Sparkles, Sunset, Volleyball } from 'lucide-react'
import { activities, bikes, festivals, photos, preparation, site, type Island } from '../trip'
import { count, daysKey, daysLabel, formatDate, formatMoney, islands, range, rub } from '../model'
import type { Plan, Tasks } from '../usePlan'
import { External, PersonalNote, Photo, Reset, Switcher } from './Common'

const leisureIcons = {phangan: PartyPopper, samui: Volleyball, phuket: Sunset}

export function Activities() {
  const [selected, setSelected] = useState<Island>('phangan')
  const stop = islands.find(s => s.id === selected)!
  const item = activities[selected]
  const Icon = leisureIcons[selected]
  return <section className="section wrap" id="activities" aria-labelledby="activities-title">
    <div className="section-heading">
      <h2 id="activities-title">Чем займёмся</h2>
      <Switcher options={islands.map(stop => ({id: stop.id,label: stop.name}))}
        selected={selected} onSelect={setSelected} label="Досуг на острове"/>
    </div>
    <div className="leisure card" aria-live="polite">
      <div className="leisure-photo">
        <Photo pic={stop.landscape} key={selected}/>
        <div>
          <span>{range(stop.from,stop.to)}</span>
          <strong>{stop.name}</strong>
        </div>
      </div>
      <div className="leisure-content">
        <div className="leisure-heading"><Icon size={28}/><h3>{item.title}</h3></div>
        <p>{item.text}</p>
        {selected === 'phangan' ? <div>
          <div className="festivals">
            {festivals.map(f => <div key={f.name}>
              <span>{formatDate(f.date)}</span><External url={f.url}>{f.name}</External>
            </div>)}
          </div>
          <details className="event-note">
            <summary><Sparkles size={16}/>Все даты предварительные<ChevronDown className="chevron" size={17}/></summary>
            {festivals.map(f => <p key={f.name}><b>{f.name}.</b> {f.note}</p>)}
          </details>
        </div> : <>
          <ul className="pills">{item.items.map(it => <li key={it}>{it}</li>)}</ul>
          <small>Конкретные места, цены и расписание уточняются.</small>
        </>}
      </div>
    </div>
  </section>
}

function CheckListItems({ tasks, prefix, rows }: {tasks: Tasks; prefix: string; rows: string[][]}) {
  return <ul className="check-list">
    {rows.map(([key, text]) => <li key={key}>
      <label>
        <input type="checkbox" checked={tasks.checked.includes(prefix + key)} onChange={() => tasks.toggle(prefix + key)}/>
        <span className="box"><Check size={16} strokeWidth={3}/></span><span>{text}</span>
      </label>
    </li>)}
  </ul>
}

function Inspection({ tasks }: {tasks: Tasks}) {
  const [island, setIsland] = useState<Island>('phangan')
  const prefix = 'bike-' + island + '-'
  const done = bikes.inspection.filter(([id]) => tasks.checked.includes(prefix + id)).length
  return <div className="inspection card">
    <div className="inspection-title"><h3>Осмотр при аренде</h3><span>{done} / {bikes.inspection.length}</span></div>
    <Switcher options={islands.map(s => ({id: s.id,label: s.name}))}
      selected={island} onSelect={setIsland} label="На каком острове проверяем байк"/>
    <CheckListItems rows={bikes.inspection} prefix={prefix} tasks={tasks}/>
    <div className="check-footer">
      <PersonalNote saved={tasks.saved}/>
      <Reset disabled={!done} label="Сбросить осмотр"
        title="Сбросить осмотр?" note="Очистятся отметки только для выбранного острова." onReset={() => tasks.clear(prefix)}/>
    </div>
  </div>
}

export function Bikes({ plan }: { plan: Plan }) {
  const { values, result } = plan
  return <section className="section bikes-section" id="bikes" aria-labelledby="bikes-title">
    <div className="wrap">
      <div className="section-heading">
        <h2 id="bikes-title">Байки и безопасность</h2>
        <span className="night-count"><Motorbike size={21}/>{count(values.people,'байк','байка','байков')} · {daysLabel(result.days)}</span>
      </div>
      <div className="bikes-grid">
        <div>
          <div className="bike-info card">
            <div className="bike-head">
              <Photo pic={photos.scooter}/>
              <div>
                <h3>Каждому по байку</h3>
                <p>{bikes.preferred.join(' или ')}. Если хотим сэкономить — {bikes.economy}.</p>
              </div>
            </div>
            <div className="bike-days">
              {islands.map(s => <div key={s.id}><span>{s.name}</span><b>{daysLabel(values[daysKey[s.id]])}</b></div>)}
            </div>
            <p className="bike-formula">
              {formatMoney(values.rent,'THB')} в сутки × {daysLabel(result.days)} = {rub(result.rentPerPerson)} за аренду. Бензин — {rub(values.fuel)}.
            </p>
            <div className="sum-pair"><span>На человека</span><strong>{rub(result.bikePerPerson)}</strong></div>
            <small>Расчёт предварительный. Условия проката и цены уточняются.</small>
            <a className="text-link" href="#budget">Изменить в калькуляторе <ArrowUp size={16}/></a>
          </div>
          <div className="safety">
            <h3><ShieldCheck size={23}/>Каждому водителю</h3>
            <ul>{bikes.safety.map(text => <li key={text}><CircleCheck size={18}/>{text}</li>)}</ul>
            <External url={site.links.roadSafety}>Памятка по безопасности в Таиланде</External>
          </div>
        </div>
        <div>
          <Inspection tasks={plan.tasks}/>
          <p className="taxi"><MoonStar size={23}/>После алкоголя — только такси.</p>
        </div>
      </div>
    </div>
  </section>
}

const checkIcons = [FileCheck2, Landmark, Luggage]
export function Checklist({ tasks }: {tasks: Tasks}) {
  const prefix = 'prep-'
  const items = preparation.flatMap(g => g.tasks)
  const count = items.filter(([id]) => tasks.checked.includes(prefix + id)).length
  const isReady = items.length === count
  return <section className="section wrap checklist-section" id="checklist" aria-labelledby="check-title">
    <div className="section-heading">
      <h2 id="check-title">Чек-лист подготовки</h2>
      <div className="progress-summary" role="status">
        <ClipboardCheck size={21}/>{isReady ? 'Всё готово!' : 'Готово'} {count} из {items.length}
      </div>
    </div>
    <progress max={items.length} value={count} aria-label="Готовность к поездке"/>
    <div className="check-grid">
      {preparation.map((group,i) => {
        const Icon = checkIcons[i] ?? ClipboardCheck
        return <article className="card" key={group.title}>
          <div className="task-heading"><Icon size={23}/><h3>{group.title}</h3></div>
          <CheckListItems tasks={tasks} prefix={prefix} rows={group.tasks}/>
        </article>
      })}
    </div>
    <div className="check-footer">
      <PersonalNote saved={tasks.saved}/>
      <Reset disabled={!count} title="Сбросить чек-лист?" label="Сбросить чек-лист"
        note="Очистятся отметки подготовки. Осмотры байков и смета сохранятся."
        onReset={() => tasks.clear(prefix)}/>
    </div>
  </section>
}
