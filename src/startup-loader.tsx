import { useEffect, useState, type ReactNode } from 'react'
import { Heart } from 'lucide-react'
import './startup-loader.css'

const labels = ['Open me!', 'Too slow, hehe~', 'Almost got me!', 'Okay fine, come in']

function Kitten({ coat }: { coat: 'white' | 'calico' }) {
  return (
    <span className={`kitten kitten--${coat}`}>
      <span className="kitten-jump">
        <span className="kitten-tail" />
        <span className="kitten-body" />
        <span className="kitten-paw" />
        <span className="kitten-paw kitten-paw--right" />
        <span className="kitten-head">
          <span className="kitten-ear" />
          <span className="kitten-ear kitten-ear--right" />
          <span className="kitten-face" />
        </span>
      </span>
    </span>
  )
}

function EntryButton({ onEnter }: { onEnter: () => void }) {
  const [dodges, setDodges] = useState(0)
  const direction = [0, 1, -1, 0][dodges]

  function dodge() {
    if (dodges >= labels.length - 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false
    }
    setDodges(dodges + 1)
    return true
  }

  return (
    <div className="entry-field">
      <button type="button" className="button button-primary entry-button"
        data-direction={direction}
        onPointerEnter={event => {
          if (event.pointerType === 'mouse' && !event.buttons) dodge()
        }}
        onClick={event => {
          // Touch generates a click after the tap. Keyboard activation skips the chase.
          if (event.detail === 0 || !dodge()) onEnter()
        }}>
        <Heart size={18} fill="currentColor" aria-hidden="true" />
        <span key={dodges}>{labels[dodges]}</span>
      </button>
    </div>
  )
}

export function StartupLoader({ children, onEnter }: { children: ReactNode; onEnter: () => void }) {
  const [phase, setPhase] = useState<'loading' | 'ready' | 'entered'>('loading')
  const entered = phase === 'entered'
  function enter() {
    onEnter()
    setPhase('entered')
  }

  useEffect(() => {
    let active = true
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const intro = new Promise<void>(resolve => window.setTimeout(resolve, reduced ? 0 : 2400))
    const page = new Promise<void>(resolve => {
      if (document.readyState === 'complete') resolve()
      else window.addEventListener('load', () => resolve(), { once: true })
    })
    Promise.allSettled([intro, page, document.fonts.ready]).then(() => {
      if (active) setPhase('ready')
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <div className="startup-loader" data-loading={!entered} inert={entered}>
        <div className="startup-loader__content">
          <div className="startup-loader__art" role="img" aria-label="Timmy, the fluffy white kitten on the left, and Momo, the dilute calico on the right, take turns jumping.">
            <Kitten coat="white" />
            <Kitten coat="calico" />
            <Heart className="startup-loader__heart" fill="currentColor" />
            <Heart className="startup-loader__heart startup-loader__heart--small" fill="currentColor" />
          </div>
          <p className="startup-loader__label" role="status">
            {phase === 'loading'
              ? 'Folding your letter with extra love…'
              : 'Timmy and Momo have a special delivery for my favorite person!'}
          </p>
          {phase === 'loading' ? (
            <div className="startup-loader__dots" aria-hidden="true"><span /><span /><span /></div>
          ) : (
            <EntryButton onEnter={enter} />
          )}
        </div>
      </div>
      <div inert={!entered}>{children}</div>
    </>
  )
}
