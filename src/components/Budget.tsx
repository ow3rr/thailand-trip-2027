import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { ArrowUp, ChevronDown, Minus, Plus, SlidersHorizontal, Wallet } from 'lucide-react'
import { personal, site, stops, transport } from '../trip'
import { daysKey, daysLabel, fieldRules, formatMoney, islands, keys, num, percent, range, rub,
  valid, type Field } from '../model'
import type { Plan } from '../usePlan'
import { PersonalNote, Reset } from './Common'

interface FieldProps {
  field: Field
  label: string
  plan: Plan
  unit?: string
  hiddenLabel?: boolean
}

function NumberField({field, label, plan, unit = '₽', hiddenLabel}: FieldProps) {
  const id = useId()
  const [draft, setDraft] = useState<string | null>(null)
  const {min, max, integer} = fieldRules(field)
  const amount = plan.values[field]
  const clean = (text: string) => text.replace(/\s/g, '').replace(',', '.')
  function parse(text: string) {
    const n = clean(text)
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(n)) return NaN
    return Number(n)
  }
  const invalid = draft !== null && !valid(field, parse(draft))
  const error = integer ? 'Целое от ' + min + ' до ' + max : min > 0 ? 'Укажите положительный курс' : 'От 0 до ' + num(max)
  return <label className="number-field">
    <span className={hiddenLabel ? 'sr-only' : 'field-caption'}>{label}</span>
    <span className={'input-box' + (invalid ? ' invalid' : '')}>
      <input type="text" inputMode={integer ? 'numeric' : 'decimal'} autoComplete="off"
        spellCheck="false" aria-label={label} aria-invalid={invalid}
        aria-describedby={invalid ? id : undefined} data-field={field}
        value={draft ?? formatMoney(amount, '').trim()}
        onFocus={e => e.currentTarget.select()}
        onChange={e => {
          const text = e.target.value
          setDraft(text)
          const next = parse(text)
          if (valid(field, next)) plan.set(field, next)
        }}
        onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
        onBlur={() => setDraft(null)}
      />
      {unit && <span aria-hidden="true">{unit}</span>}
    </span>
    {invalid && <span className="field-error" id={id}>{error}</span>}
  </label>
}

function Summary({ plan }: {plan: Plan}) {
  const { result: r, values: v } = plan
  const over = r.balance < 0
  const [expanded, setExpanded] = useState(false)
  return <div className="budget-overview">
    <div className="budget-total" aria-live="polite" aria-atomic="true">
      <div className="total-label"><Wallet size={20}/>На человека</div>
      <strong data-testid="per-person">{rub(r.perPerson)}</strong>
      <div className="grand"><span>На всех</span><strong data-testid="grand-total">{rub(r.total)}</strong></div>
      <div className={'balance' + (over ? ' over' : '')}>
        <span>{over ? 'Сверх лимита' : 'Остаток'} на человека</span>
        <b data-testid="balance">{rub(Math.abs(r.balancePerPerson))}</b>
      </div>
      <small>Лимит на всех {rub(v.limit * v.people)} · {over ? 'перерасход' : 'остаток'} {rub(Math.abs(r.balance))}</small>
    </div>
    <div className={'shares card' + (expanded ? ' expanded' : '')}>
      <h3>Доли расходов</h3>
      <button className="shares-mobile" onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded} aria-controls="shares-list">Доли расходов<ChevronDown size={19}/></button>
      <div className="share-chart" aria-hidden="true">
        {r.breakdown.map(b => <span key={b.label} style={{background:b.color,width:b.share + '%'}}/>)}
      </div>
      <ul id="shares-list">{r.breakdown.map(b => <li key={b.label} style={{'--marker': b.color} as CSSProperties}>
        <span>{b.label}</span><b>{percent(b.share)}</b>
      </li>)}</ul>
    </div>
  </div>
}

function Parameters({ plan }: { plan: Plan }) {
  const { values: v, set } = plan
  return <div className="parameters card">
    <div className="parameters-head">
      <h3><SlidersHorizontal size={19}/>Калькулятор</h3>
      <Reset disabled={!plan.changed} label="Сбросить" title="Сбросить расчёт?"
        note="Вернутся исходные суммы, курсы, лимит и число участников. Отметки в чек-листах сохранятся."
        onReset={plan.reset}/>
    </div>
    <div className="main-params">
      <div>
        <div className="field-caption">Участники</div>
        <div className="stepper">
          <button aria-label="Убрать участника" disabled={v.people === 1} onClick={() => set('people', v.people - 1)}><Minus size={17}/></button>
          <NumberField plan={plan} field="people" label="Количество участников" unit="" hiddenLabel/>
          <button aria-label="Добавить участника" disabled={v.people >= fieldRules('people').max} onClick={() => set('people', v.people + 1)}><Plus size={17}/></button>
        </div>
      </div>
      <NumberField plan={plan} field="limit" label="Лимит на человека"/>
    </div>
    <div className="rate-params">
      {keys(site.rates).map(code => <NumberField key={code} plan={plan} field={code} label={'1 ' + code}/>)}
    </div>
    <small>{site.rateHint}</small>
  </div>
}

type EntryId = keyof typeof transport | keyof typeof personal | 'housing' | 'bikes'
function EditFields({ id, plan }: { id: EntryId; plan: Plan }) {
  const s = plan.values
  if (id === 'housing') return <>
    <div className="edit-grid">
      {stops.map(stop => <NumberField plan={plan} key={stop.id} field={stop.id} unit={stop.currency}
        label={stop.name + ' · ' + range(stop.from,stop.to,true)}/>)}
    </div>
    <small>Суммы за всех и за все ночи. На Самуи учитываем один лимит на жильё.</small>
  </>
  if (id === 'bikes') return <>
    <div className="edit-grid">
      <NumberField plan={plan} field="rent" label="Аренда в сутки" unit="THB"/>
      <NumberField plan={plan} field="fuel" label="Бензин на поездку"/>
    </div>
    <div className="edit-grid day-params">
      {islands.map(stop => <NumberField plan={plan} key={stop.id} field={daysKey[stop.id]}
        label={stop.name} unit="дн." />)}
    </div>
    <small>На одного · {formatMoney(s.rent, 'THB')} × {daysLabel(plan.result.days)} × {formatMoney(s.THB,'₽')} + {rub(s.fuel)}</small>
  </>
  if (id === 'international' || id === 'domestic' || id === 'ferry') return <>
    <NumberField plan={plan} field={id} label={transport[id].label + ' на всех'}/>
    <small>{transport[id].note}</small>
  </>
  return <>
    <NumberField plan={plan} field={id} label={personal[id].label + ' на человека'}/>
    <small>{id === 'food' ? personal.food.hint + ' на человека. ' : ''}Умножаем на число участников.</small>
  </>
}

function ExpenseRow({ id, label, total, plan }: {id:EntryId; label:string; total:number; plan:Plan}) {
  const [open, setOpen] = useState(false)
  const editor = useId()
  return <div className={'expense-row' + (open ? ' open' : '')}>
    <button className="row-grid" aria-expanded={open} aria-controls={editor} onClick={() => setOpen(!open)}>
      <span><span className="sr-only">Изменить — </span>{label}</span>
      <span><span className="sr-only">За всех </span>{rub(total)}</span>
      <span><span className="sr-only">На человека </span>{rub(total / plan.values.people)}</span>
      <ChevronDown size={17}/>
    </button>
    <div className="expense-inputs" id={editor} hidden={!open}>
      <EditFields id={id} plan={plan}/>
    </div>
  </div>
}

export function Budget({ plan }: {plan: Plan}) {
  const {values: v, result: r} = plan
  const toolArea = useRef<HTMLDivElement>(null)
  const [pinned, setPinned] = useState(false)
  useEffect(() => {
    function updateSummary() {
      const rect = toolArea.current?.getBoundingClientRect()
      setPinned(!!rect && rect.top < 74 && rect.bottom > 175)
    }
    updateSummary()
    window.addEventListener('scroll', updateSummary, {passive: true})
    window.addEventListener('resize', updateSummary)
    return () => {
      window.removeEventListener('scroll', updateSummary)
      window.removeEventListener('resize', updateSummary)
    }
  }, [])
  const personalRow = (id: keyof typeof personal) =>
    <ExpenseRow key={id} id={id} label={personal[id].label} total={v[id]*v.people} plan={plan}/>
  return <section className="section budget-section" id="budget" aria-labelledby="budget-title">
    <div className="wrap">
      <div className="section-heading">
        <h2 id="budget-title">Бюджет поездки</h2>
        <span className="budget-hint">Ориентир {site.guide.map(n => n/1000).join('–')} тыс. ₽ на человека</span>
      </div>
      <div className="budget-layout">
        <Summary plan={plan}/>
        <div className="budget-tools" ref={toolArea}>
          <a className={'compact-total' + (pinned ? ' pinned' : '')} href="#budget" aria-description="Вернуться к сводке бюджета">
            <span>На человека <b>{rub(r.perPerson)}</b></span>
            <span>На всех <b>{rub(r.total)}</b></span><ArrowUp size={18}/>
          </a>
          <Parameters plan={plan}/>
          <div className="budget-table card">
            <h3>Расходы</h3>
            <p>Нажмите на статью, чтобы изменить сумму.</p>
            <div className="row-grid table-heading"><span>Статья</span><span>За всех</span><span>На человека</span></div>
            {keys(transport).map(id => <ExpenseRow key={id} id={id} plan={plan} total={v[id]} label={transport[id].label}/>)}
            <ExpenseRow id="housing" label="Проживание" total={r.nights} plan={plan}/>
            <div className="row-grid subtotal">
              <strong>Дорога и жильё</strong><strong data-testid="logistics">{rub(r.logistics)}</strong><strong>{rub(r.logistics/v.people)}</strong>
            </div>
            {personalRow('food')}
            <ExpenseRow id="bikes" label="Байки и бензин" total={r.bikePerPerson*v.people} plan={plan}/>
            {keys(personal).filter(k => k !== 'food').map(personalRow)}
            <div className="row-grid subtotal">
              <strong>Расходы на отдых</strong><strong>{rub(r.freeTime)}</strong><strong>{rub(r.freeTime/v.people)}</strong>
            </div>
            <div className="row-grid grand-row">
              <strong>Вся поездка</strong><strong>{rub(r.total)}</strong><strong>{rub(r.perPerson)}</strong>
            </div>
          </div>
          <PersonalNote saved={plan.budgetSaved}/>
        </div>
      </div>
    </div>
  </section>
}
