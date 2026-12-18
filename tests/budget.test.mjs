import assert from 'node:assert/strict'
import { test } from 'node:test'
import { existsSync } from 'node:fs'
import { amountForStop, defaults, evaluate, dates, totalNights, cleanOverrides, cleanChecks,
  nightCount, publicLink, stopForDay, valid } from '../src/model.ts'
import { festivals, stops, photos, site, legs } from '../src/trip.ts'

// Независимый пример из исходного плана. Новые опубликованные цены не должны ломать эту проверку.
const original = {
  people: 3, limit: 270000, USD: 88, EUR: 90, THB: 2.7,
  arrival: 50, phangan: 407, samui: 885, phuket: 600, international: 250000, domestic: 73000, ferry: 9000,
  food: 35000, parties: 18000, sports: 10000, taxi: 5000, insurance: 10000,
  rent: 400, fuel: 2000, daysPhangan: 4, daysSamui: 6, daysPhuket: 4,
}
const calc = partial => evaluate({...original, ...partial})
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-7, actual + ' != ' + expected)

test('Исходные суммы за всех и на человека, без повторного сложения подытогов', () => {
  const b = calc()
  assert.deepEqual(stops.map(s=>amountForStop(s,original)),[4500,35816,77880,52800])
  assert.equal(b.nights,170996)
  assert.equal(b.travel,332000)
  assert.equal(b.logistics,502996)
  assert.equal(b.total,788356)
  assert.equal(Math.round(b.perPerson),262785)
  assert.equal(Math.round(b.logistics/3),167665)
  assert.equal(b.freeTime/3,95120)
  assert.equal(b.days,14)
  close(b.rentPerPerson,15120)
  close(b.bikePerPerson,17120)
  close(b.balancePerPerson,21644/3)
  assert.equal(b.balance,21644)
  close(b.breakdown.reduce((n,r)=>n+r.share,0),100)
  assert.equal(b.breakdown.reduce((n,r)=>n+r.amount,0),b.total)
})

test('Участники влияют только на индивидуальные статьи', () => {
  for (const n of [1,2,4,5,7,12]) {
    const b = calc({people:n})
    assert.equal(b.logistics,502996)
    assert.equal(b.total,502996+n*95120)
    close(b.perPerson,502996/n+95120)
  }
  assert.ok(calc({limit:250000}).balance < 0)
  assert.equal(calc({limit:0}).balance,-788356)
})

test('Ни ставки в валюте, ни стоимость одной доли не округляются до итога', () => {
  const b = calc({people:7, USD:86.7432, EUR:89.62, THB:2.6789, samui:880.71, food:35432.22, rent:395.45})
  const costs = 332000 + (407+880.71+600)*86.7432 + 50*89.62
  const personal = 35432.22 + 43000 + 395.45*14*2.6789 + 2000
  close(b.logistics,costs)
  close(b.total,costs + 7*personal)
  close(b.perPerson,costs/7+personal)
})

test('Каждое поле влияет на итог в своей валюте и с верным множителем', () => {
  const weights = {
    USD:1892, EUR:50, THB:16800, arrival:90, phangan:88, samui:88, phuket:88,
    international:1, domestic:1, ferry:1, food:3, fuel:3, parties:3, sports:3, taxi:3,
    insurance:3, rent:14*2.7*3, daysPhangan:3240, daysSamui:3240, daysPhuket:3240,
    limit:0, people:95120,
  }
  assert.deepEqual(Object.keys(weights).sort(),Object.keys(defaults).sort())
  for(const [key,weight] of Object.entries(weights)) close(calc({[key]:original[key]+1}).total,788356+weight)
})

test('Нулевой сценарий не создаёт NaN', () => {
  const allZero = Object.fromEntries(Object.keys(defaults).map(k=>[k,0]))
  const b = calc({...allZero,people:1,USD:88,EUR:90,THB:2.7})
  assert.equal(b.total,0)
  assert.ok(b.breakdown.every(r=>r.share === 0))
})

test('Повреждённые или устаревшие локальные данные не заменяют опубликованные', () => {
  assert.deepEqual(cleanOverrides({people:0,EUR:null,THB:-2,USD:0,food:'big',stale:3,limit:NaN}),{})
  assert.deepEqual(cleanOverrides({...defaults,people:4,USD:81.25,food:0}),{people:4,USD:81.25,food:0})
  assert.deepEqual(cleanOverrides([]),{})
  assert.deepEqual(cleanChecks([10,true,'pass','pass','flight']),['pass','flight'])
  assert.deepEqual(cleanChecks(null),[])
  assert.equal(valid('people',1.8),false)
  assert.equal(valid('rent',-3),false)
  assert.equal(valid('food',Infinity),false)
})

test('Все ночи распределены подряд, а дни перелётов и фестивалей входят в маршрут', () => {
  assert.equal(dates.length,17)
  assert.equal(dates[0],site.start)
  assert.equal(dates.at(-1),site.end)
  assert.equal(totalNights,15)
  assert.deepEqual(stops.map(nightCount),[1,4,6,4])
  assert.ok(stops.slice(1).every((s,i)=>s.from===stops[i].to))
  assert.equal(dates.filter(stopForDay).length,15)
  assert.ok(legs.every(l=>dates.includes(l.date)))
  assert.ok(festivals.every(f=>stopForDay(f.date)?.id==='phangan'))
})

test('Ресурсы доступны локально, внешние ссылки используют HTTPS', () => {
  for (const pic of Object.values(photos)) {
    assert.ok(existsSync('public/images/'+pic.file),pic.file)
    if (pic.url) assert.ok(publicLink(pic.url))
  }
  for(const stop of stops) for(const item of stop.listings) {
    if (item.photo) assert.ok(existsSync('public/images/'+item.photo),item.photo)
    if (item.url) assert.ok(publicLink(item.url))
  }
  for (const url of [...festivals.map(f=>f.url),...Object.values(site.links)]) assert.ok(publicLink(url))
  for (const bad of [undefined, '', '#', 'javascript:void(0)', 'http://example.org','https://user@host/']) {
    assert.equal(publicLink(bad),undefined)
  }
})
