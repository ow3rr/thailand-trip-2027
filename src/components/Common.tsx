import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from 'react'
import { ArrowUpRight, Check, ChevronDown, ImageOff, Link2, RotateCcw, X } from 'lucide-react'
import { statusLabels, type Status, type Picture } from '../trip'
import { publicLink } from '../model'

export function imageUrl(file: string) {
  return import.meta.env.BASE_URL + 'images/' + file.split('/').map(encodeURIComponent).join('/')
}

export function Photo({ pic, eager = false, className = '' }: { pic: Picture; eager?: boolean; className?: string }) {
  const [unavailable, setUnavailable] = useState('')
  if (unavailable === pic.file) {
    return <span className={'fallback-photo ' + className}><ImageOff /> Фото уточняется</span>
  }
  return <img className={className} src={imageUrl(pic.file)} alt={pic.alt}
    onError={() => setUnavailable(pic.file)} loading={eager ? 'eager' : 'lazy'} decoding="async" />
}

export function External({ url, children, className = '' }: {url?: string; children: ReactNode; className?: string}) {
  const href = publicLink(url)
  if (!href) return <span className="pending-link">Ссылка уточняется</span>
  return <a className={'external ' + className} href={href} target="_blank" rel="noopener noreferrer">
    {children}<ArrowUpRight size={16} /><span className="sr-only"> (откроется в новой вкладке)</span>
  </a>
}

export function StatusTag({ value }: {value: Status}) {
  return <span className={'status ' + value}>{statusLabels[value]}</span>
}

export function Modal({ title, children, close, className = '' }: {
  title: string; children: ReactNode; close: () => void; className?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = ref.current!
    const prev = document.body.style.overflow
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = prev
    }
  }, [])

  const backdrop = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) close()
  }
  return <dialog aria-label={title} ref={ref} className={'modal ' + className}
    onClick={backdrop} onCancel={e => { e.preventDefault(); close() }}>
    <div className="modal-inside">
      <button type="button" className="circle close" aria-label="Закрыть" onClick={close}><X size={21}/></button>
      {children}
    </div>
  </dialog>
}

export function Switcher<T extends string>({ options, selected, onSelect, label }: {
  options: readonly {id: T; label: string; icon?: ReactNode}[]
  selected: T; onSelect: (id: T) => void; label: string
}) {
  return <div className="switcher" role="group" aria-label={label}>
    {options.map(o => <button key={o.id} aria-pressed={selected === o.id}
      onClick={() => onSelect(o.id)}>{o.icon}{o.label}</button>)}
  </div>
}

export function Share({onClick, copied}: {onClick: () => void; copied: boolean}) {
  return <button className="share" type="button" onClick={onClick}
    aria-label={copied ? 'Ссылка скопирована' : 'Поделиться — скопировать ссылку'}>
    {copied ? <Check size={19}/> : <Link2 size={20}/>}
    <span>{copied ? 'Скопировано' : 'Поделиться'}</span>
  </button>
}

export function Reset({ disabled, label, title, note, onReset }: {
  disabled: boolean; label: string; title: string; note: string; onReset: () => void
}) {
  const [ask, setAsk] = useState(false)
  return <>
    <button className="reset" onClick={() => setAsk(true)} disabled={disabled}>
      <RotateCcw size={16} />{label}
    </button>
    {ask && <Modal title={title} close={() => setAsk(false)} className="reset-modal">
      <div className="modal-body">
        <h3>{title}</h3>
        <p>{note}</p>
        <div className="dialog-actions">
          <button className="button outline" onClick={() => setAsk(false)}>Отмена</button>
          <button className="button dark" onClick={() => {onReset(); setAsk(false)}}>Сбросить</button>
        </div>
      </div>
    </Modal>}
  </>
}

export function PersonalNote({ saved }: { saved: boolean }) {
  return <span className={'personal-note' + (saved ? '' : ' warn')} role={saved ? undefined : 'alert'}>
    {saved ? 'Сохраняется только в этом браузере. Друзья увидят исходный план.' :
      'Хранилище браузера недоступно. Изменения сохранятся только до перезагрузки.'}
  </span>
}

export function Disclosure({heading, children, initial = false, className = ''}: {
  heading: ReactNode; children: ReactNode; initial?: boolean; className?: string
}) {
  return <details className={'disclosure ' + className} open={initial}>
    <summary>{heading}<ChevronDown className="chevron" size={20}/></summary>
    {children}
  </details>
}
