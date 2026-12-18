import {
  bikes, site, stops, personal, transport, type DateKey, type Island, type Stop, type StopId,
} from './trip.ts'

export const keys = <T extends object>(obj: T) => Object.keys(obj) as (keyof T)[]
const stopCosts = Object.fromEntries(stops.map(stop => [stop.id, stop.price])) as Record<StopId, number>
export const islands = stops.filter((stop): stop is Stop & {id: Island} => stop.id !== 'arrival')
export const defaults = {
  people: site.people, limit: site.perPersonLimit, ...site.rates, ...stopCosts,
  international: transport.international.price, domestic: transport.domestic.price, ferry: transport.ferry.price,
  food: personal.food.price, parties: personal.parties.price, sports: personal.sports.price,
  taxi: personal.taxi.price, insurance: personal.insurance.price,
  rent: bikes.dailyTHB, fuel: bikes.fuelRUB,
  daysPhangan: bikes.days.phangan, daysSamui: bikes.days.samui, daysPhuket: bikes.days.phuket,
}

export const daysKey = { phangan: 'daysPhangan', samui: 'daysSamui', phuket: 'daysPhuket' } as const
export type Settings = typeof defaults
export type Field = keyof Settings
export type Overrides = Partial<Settings>

export function fieldRules(key: Field) {
  if (key === 'people') return { min: 1, max: 99, integer: true }
  if (key.startsWith('days')) return { min: 0, max: 365, integer: true }
  if (key in site.rates) return { min: 0.0001, max: 100000, integer: false }
  return { min: 0, max: 999999999, integer: false }
}

export function valid(key: Field, amount: unknown): amount is number {
  const { min, max, integer } = fieldRules(key)
  return typeof amount === 'number' && Number.isFinite(amount) && amount >= min && amount <= max
    && (!integer || Number.isInteger(amount))
}

// Храним только отличия от опубликованной сметы. Новые общие цены подхватываются при следующей загрузке.
export function cleanOverrides(input: unknown): Overrides {
  const cleaned: Overrides = {}
  if (!input || typeof input !== 'object') return cleaned
  for (const key of keys(defaults)) {
    const value = (input as Overrides)[key]
    if (valid(key, value) && value !== defaults[key]) cleaned[key] = value
  }
  return cleaned
}

export function cleanChecks(input: unknown): string[] {
  return Array.isArray(input) ? [...new Set(input.filter(id => typeof id === 'string'))] : []
}

export function nightCount(stop: Stop) {
  return (Date.parse(stop.to) - Date.parse(stop.from)) / 86400000
}

export const totalNights = stops.reduce((sum, stop) => sum + nightCount(stop), 0)
export const dates = Array.from({ length: 1 + (Date.parse(site.end) - Date.parse(site.start)) / 86400000 },
  (_, index) => new Date(Date.parse(site.start) + index * 86400000).toISOString().slice(0, 10) as DateKey)

export function stopForDay(day: DateKey) {
  return stops.find(stop => day >= stop.from && day < stop.to)
}

export function amountForStop(stop: Stop, settings: Settings) {
  return settings[stop.id] * settings[stop.currency]
}

export function evaluate(s: Settings) {
  const nights = stops.reduce((sum, stop) => sum + amountForStop(stop, s), 0)
  const travel = keys(transport).reduce((sum, id) => sum + s[id], 0)
  const logistics = nights + travel
  const days = islands.reduce((sum, item) => sum + s[daysKey[item.id]], 0)
  const rentPerPerson = days * s.rent * s.THB
  const bikePerPerson = rentPerPerson + s.fuel
  const personalPerPerson = keys(personal).reduce((sum, id) => sum + s[id], 0)
  const freeTime = (personalPerPerson + bikePerPerson) * s.people
  const total = logistics + freeTime
  const perPerson = total / s.people
  const balance = s.limit * s.people - total
  // Итоги и доли не включают подытоги по разделам второй раз.
  const breakdown = [
    { label: 'Дорога', amount: travel, color: '#137364' },
    { label: 'Жильё', amount: nights, color: '#5ab7a5' },
    { label: 'Питание', amount: s.food * s.people, color: '#e9b55b' },
    { label: 'Байки и бензин', amount: bikePerPerson * s.people, color: '#ec906f' },
    { label: 'Досуг', amount: (s.parties + s.sports) * s.people, color: '#91accd' },
    { label: 'Такси, страховка и резерв', amount: (s.taxi + s.insurance) * s.people, color: '#b5a0ca' },
  ].map(row => ({...row, share: total ? row.amount * 100 / total : 0 }))
  return {
    nights, travel, logistics, days, rentPerPerson, bikePerPerson, personalPerPerson,
    freeTime, total, perPerson, balance, balancePerPerson: balance / s.people, breakdown,
  }
}

export type BudgetResult = ReturnType<typeof evaluate>
export interface BudgetProps {
  values: Settings
  result: BudgetResult
}

const rubles = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0, useGrouping: 'always' })
const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 4, useGrouping: 'always' })
const ratio = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })
export const num = (value: number) => rubles.format(value)
export const rub = (value: number) => num(value) + '\u00A0₽'
export const formatMoney = (value: number, unit: string) => decimal.format(value) + '\u00A0' + unit
export const percent = (value: number) => (value > 0 && value < 0.05 ? '<0,1' : ratio.format(value)) + '%'

const rule = new Intl.PluralRules('ru')
export function count(n: number, one: string, few: string, many: string) {
  const inflection = rule.select(n)
  return n + '\u00A0' + (inflection === 'one' ? one : inflection === 'few' ? few : many)
}

export const people = (n: number) => count(n, 'человек', 'человека', 'человек')
export const nightsLabel = (n: number) => count(n, 'ночь', 'ночи', 'ночей')
export const daysLabel = (n: number) => count(n, 'день', 'дня', 'дней')

export function formatDate(key: DateKey, type: 'full' | 'short' | 'day' | 'weekday' | 'month' = 'full') {
  const options = {
    full: {day: 'numeric', month: 'long'}, short: {day: 'numeric', month: 'short'},
    day: {day: 'numeric'}, weekday: {weekday: 'long'}, month: {month: 'long'},
  } as const
  return new Date(key).toLocaleDateString('ru-RU', {...options[type], timeZone: 'UTC'}).replace('.', '')
}

export function range(from: DateKey, to: DateKey, short = false) {
  const style = short ? 'short' : 'full'
  return from.slice(0,7) === to.slice(0,7)
    ? formatDate(from, 'day') + '–' + formatDate(to, style)
    : formatDate(from, style) + ' – ' + formatDate(to, style)
}

export function publicLink(url: string | undefined) {
  if (!url) return
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) return parsed.href
  } catch { /* Пустая или некорректная ссылка остаётся недоступной. */ }
}
