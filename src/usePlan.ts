import { useState, useCallback, useEffect } from 'react'
import { cleanChecks, cleanOverrides, defaults, evaluate, type Field } from './model.ts'

function useLocal<T>(key: string, clean: (input: unknown) => T) {
  const [record, setRecord] = useState(() => {
    try {
      return { data: clean(JSON.parse(localStorage.getItem(key) ?? 'null')), saved: true }
    } catch { return { data: clean(null), saved: false } }
  })

  const update = useCallback((value: T) => {
    const data = clean(value)
    try {
      localStorage.setItem(key, JSON.stringify(data))
      setRecord({ data, saved: true })
    } catch { setRecord({ data, saved: false }) }
  }, [key, clean])

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== key && event.key !== null) return
      try {
        setRecord({data: clean(JSON.parse(event.newValue ?? 'null')), saved: true})
      } catch { /* Пропускаем повреждённую запись в другой вкладке. */ }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [key, clean])
  return {...record, update}
}

export function usePlan() {
  const budget = useLocal('island-trip.2027.budget.v1', cleanOverrides)
  const checks = useLocal('island-trip.2027.checklist.v1', cleanChecks)
  const values = { ...defaults, ...budget.data }
  const set = (key: Field, value: number) => budget.update({ ...budget.data, [key]: value })
  const toggle = (id: string) => checks.update(checks.data.includes(id)
    ? checks.data.filter(entry => entry !== id)
    : [...checks.data, id])
  const clear = (prefix: string) => checks.update(checks.data.filter(id => !id.startsWith(prefix)))
  return {
    values, result: evaluate(values), set, reset: () => budget.update({}),
    changed: Object.keys(budget.data).length > 0, budgetSaved: budget.saved,
    tasks: {checked: checks.data, toggle, clear, saved: checks.saved},
  }
}
export type Plan = ReturnType<typeof usePlan>
export type Tasks = Plan['tasks']
