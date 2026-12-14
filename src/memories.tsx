import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, Heart, X } from 'lucide-react'
import { InfiniteMenu } from './infinite-menu'
import './memories.css'

const files = import.meta.glob<string>('./assets/{[0-9]*,WhatsApp Image *}.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
  eager: true, import: 'default', query: '?url',
})
const photos = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))
  .map(([, image], index) => ({ image, title: `Our memories, photo ${index + 1}` }))

export function Memories({ onBack, musicButton }: { onBack: () => void; musicButton: ReactNode }) {
  const gallery = useRef<HTMLDialogElement>(null)
  const viewer = useRef<HTMLDialogElement>(null)
  const [selected, select] = useState<number | null>(null)

  useEffect(() => {
    gallery.current?.showModal()
  }, [])

  useEffect(() => {
    if (selected !== null && !viewer.current?.open) viewer.current?.showModal()
  }, [selected])

  function step(direction: number) {
    select(index => index === null ? null : (index + direction + photos.length) % photos.length)
  }

  return (
    <dialog ref={gallery} className="memories" aria-labelledby="memories-title" onClose={onBack}>
      <header>
        <button onClick={onBack} aria-label="Back to the letter">
          <ArrowLeft size={20} /> <span>Back to the letter</span>
        </button>
        <h2 id="memories-title">Our <em>memories</em> <Heart size={19} fill="currentColor" /></h2>
        {musicButton}
      </header>
      <InfiniteMenu items={photos} onItemClick={select} />
      <dialog ref={viewer} className="photo-viewer" aria-label="Full photo"
        onClose={event => {
          event.stopPropagation()
          select(null)
        }}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft') step(-1)
          if (event.key === 'ArrowRight') step(1)
        }}>
        <button className="close-photo" onClick={() => viewer.current?.close()} aria-label="Close photo"><X /></button>
        {selected !== null && (
          <>
            <img src={photos[selected].image} alt={photos[selected].title} />
            <nav aria-label="Photo navigation">
              <button onClick={() => step(-1)} aria-label="Previous photo"><ChevronLeft /></button>
              <span aria-live="polite">{selected + 1} / {photos.length}</span>
              <button onClick={() => step(1)} aria-label="Next photo"><ChevronRight /></button>
            </nav>
          </>
        )}
      </dialog>
    </dialog>
  )
}
