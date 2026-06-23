import { useEffect, useRef } from 'react'
import './page.css'
import rawHtml from './page.html?raw'
import { withMedia } from './media.js'

const html = withMedia(rawHtml)

export default function Page() {
  const ref = useRef(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return
    const observers = []
    const teardown = []

    // hero video: deferred play — loads after first paint so its bytes don't block LCP
    const hero = root.querySelector('video[data-hero]')
    if (hero) {
      const playHero = () => hero.play().catch(() => {})
      if (document.readyState === 'complete') {
        const t = setTimeout(playHero, 300)
        teardown.push(() => clearTimeout(t))
      } else {
        const onLoad = () => setTimeout(playHero, 300)
        window.addEventListener('load', onLoad, { once: true })
        teardown.push(() => window.removeEventListener('load', onLoad))
      }
    }

    // nav transparent -> solid
    const nav = root.querySelector('header.nav')
    const sentinel = root.querySelector('#top-sentinel')
    if (nav && sentinel) {
      const navIo = new IntersectionObserver(
        ([e]) => nav.classList.toggle('solid', !e.isIntersecting),
        { rootMargin: '-10px 0px 0px 0px' }
      )
      navIo.observe(sentinel)
      observers.push(navIo)
    }

    // scroll reveal
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }),
      { threshold: 0.14 }
    )
    root.querySelectorAll('.reveal').forEach((el) => io.observe(el))
    observers.push(io)

    // video wall: paint first frame as poster, hover to play
    const vids = root.querySelectorAll('.v-card video')
    vids.forEach((v) => {
      const onMeta = () => { try { v.currentTime = 0.1 } catch (e) {} }
      v.addEventListener('loadedmetadata', onMeta, { once: true })
      const card = v.closest('.v-card')
      const onEnter = () => { v.play().catch(() => {}) }
      const onLeave = () => { v.pause() }
      card.addEventListener('mouseenter', onEnter)
      card.addEventListener('mouseleave', onLeave)
      teardown.push(() => { card.removeEventListener('mouseenter', onEnter); card.removeEventListener('mouseleave', onLeave) })
    })
    if (matchMedia('(hover:none)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      const vio = new IntersectionObserver(
        (es) => es.forEach((e) => { const v = e.target; e.isIntersecting ? v.play().catch(() => {}) : v.pause() }),
        { threshold: 0.65 }
      )
      vids.forEach((v) => vio.observe(v))
      observers.push(vio)
    }

    return () => { observers.forEach((o) => o.disconnect()); teardown.forEach((fn) => fn()) }
  }, [])

  return <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />
}
