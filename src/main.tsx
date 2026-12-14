import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { createRoot } from 'react-dom/client'
import { Heart, Images, Volume2, VolumeX, X } from 'lucide-react'
import letterMusic from './letter-bg-music.mp3'
import memoriesMusic from './our-memories-bg-music.mp3'
import { Memories } from './memories'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/playfair-display/wght-italic.css'
import { letter } from './letter'
import { StartupLoader } from './startup-loader'
import './styles.css'

function YellowDuck() {
  return (
    <svg role="img" aria-label="Yellow duck" viewBox="0 0 40 40" fill="#ffda30">
      <path d="M8 21C1 8 18 2 23 12q2 4-1 9 8 3 15-4c2 12-4 19-17 19S3 29 8 21Z" />
      <path fill="#f8ac19" d="M8 29q11 10 26-1-3 9-16 8-8-1-10-7Z" />
      <path fill="#ff861c" d="M8 16q-4 2-7 1 2 7 11 3Z" />
      <circle cx="12" cy="14" r="1.9" fill="#432937" />
      <path fill="#ffed78" d="M16 25q3-3 8-1l6 1q-5 8-13 5-3-2-1-5Z" />
    </svg>
  )
}

function LetterBackdrop({ paper }: { paper: RefObject<HTMLDialogElement | null> }) {
  const backdrop = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sheet = paper.current
    const layer = backdrop.current
    if (!sheet || !layer) return
    const observer = new ResizeObserver(() => {
      layer.style.setProperty('--paper-width', `${sheet.offsetWidth}px`)
      layer.style.setProperty('--paper-height', `${sheet.offsetHeight}px`)
    })
    observer.observe(sheet)
    return () => observer.disconnect()
  }, [paper])

  return (
    <div className="letter-backdrop" ref={backdrop} aria-hidden="true">
      {Array.from({ length: 28 }, (_, index) => {
        const icon = ['💗', '⭐', '🦆'][index % 3]
        // Spread the paths around the four edges, starting just inside the paper.
        const along = ((index * 11) % 28 + .5) / 14 - 1
        const x = [along, 1, -along, -1][index % 4]
        const y = [-1, along, 1, -along][index % 4]
        const path = {
          '--x': x,
          '--y': y,
          animationDelay: `${-((index * 3.71) % 8)}s`,
          animationDuration: `${8 + index % 4 + (index % 3) * .4}s`,
        } as CSSProperties

        return (
          <span key={index} style={path}>
            {icon === '🦆' ? (
            <YellowDuck />
            ) : icon}
          </span>
        )
      })}
    </div>
  )
}

function App() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [gallery, setGallery] = useState(false)
  const letterPlayer = useRef<HTMLAudioElement>(null)
  const galleryPlayer = useRef<HTMLAudioElement>(null)
  const [paused, setPaused] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const player = gallery ? galleryPlayer : letterPlayer

  function play(track: HTMLAudioElement | null) {
    if (!track) return
    setFailed(false)
    if (track.error) track.load()
    track.play().catch(error => {
      if (error.name !== 'AbortError') setFailed(true)
    })
  }

  function switchGallery(show: boolean) {
    player.current?.pause()
    setPlaying(false)
    setFailed(false)
    setGallery(show)
    if (!paused) play(show ? galleryPlayer.current : letterPlayer.current)
  }

  const musicButton = (
    <button className="music-toggle" aria-label={playing ? 'Pause music' : 'Play music'}
      onClick={() => {
        setPaused(playing)
        if (playing) player.current?.pause()
        else play(player.current)
      }}>
      {playing ? <Volume2 size={20} /> : <VolumeX size={20} />}
      {failed && <span>Tap to play music</span>}
    </button>
  )

  function openLetter() {
    dialog.current?.showModal()
    dialog.current?.scrollTo(0, 0)
    setOpen(true)
  }

  return (
    <StartupLoader onEnter={() => play(letterPlayer.current)}>
      <audio ref={letterPlayer} src={letterMusic} preload="none" loop
        onPlaying={() => setPlaying(true)} onPause={() => !gallery && setPlaying(false)} />
      <audio ref={galleryPlayer} src={memoriesMusic} preload="none" loop
        onPlaying={() => setPlaying(true)} onPause={() => gallery && setPlaying(false)} />
      <main className="scene" data-open={open}>
        {open && !gallery && <LetterBackdrop paper={dialog} />}
        {!gallery && musicButton}
        <button className="envelope" aria-label="Open letter" aria-haspopup="dialog" onClick={openLetter}>
          <span className="pocket" aria-hidden="true">
            <span className="flap" />
            <span className="folds" />
            <span className="seal"><Heart fill="currentColor" strokeWidth={1.2} /></span>
          </span>
        </button>
        <dialog ref={dialog} className="paper" aria-labelledby="greeting"
          onClose={() => setOpen(false)}>
          <form method="dialog">
            <button aria-label="Close letter"><X size={21} /></button>
          </form>
          <article>
            <Heart size={22} fill="currentColor" aria-hidden="true" />
            <h1 id="greeting">{letter.greeting}</h1>
            {letter.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            <p className="signature">{letter.signature} <YellowDuck /></p>
            <button className="button button-primary memories-link" aria-haspopup="dialog"
              onClick={() => switchGallery(true)}>
              <Images size={19} aria-hidden="true" /> See our memories
            </button>
          </article>
        </dialog>
        {gallery && <Memories onBack={() => switchGallery(false)} musicButton={musicButton} />}
      </main>
    </StartupLoader>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
