import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import CursorTag from './components/CursorTag'
import PageCurtain from './components/PageCurtain'
import ScrollBar from './components/ScrollBar'
import Navbar from './components/Navbar'
import Hero from './sections/Hero'
import About from './sections/About'
import Services from './sections/Services'
import Automation from './sections/Automation'
import Work from './sections/Work'
import Footer from './sections/Footer'
import { useLang } from './lib/lang'
import { startDeviceTilt } from './lib/tilt'
import { setLenis } from './lib/lenis'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const { lang } = useLang()

  // Гироскоп телефона: угол наклона уходит в переменные на корне
  // страницы, по ним разворачиваются карточки работ и карточка профиля
  useEffect(() => startDeviceTilt(), [])

  // От языка меняется длина текстов, а значит и высоты секций. Привязки
  // прокрутки посчитаны по старым высотам, поэтому пересчитываем — но не
  // сразу: сначала должна встать вёрстка и догрузиться шрифт.
  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120)
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => window.clearTimeout(id)
  }, [lang])

  useEffect(() => {
    // При выключенных анимациях родную прокрутку не подменяем
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({ smoothWheel: true })
    setLenis(lenis)
    // Без этой связки ScrollTrigger считает позиции по нативному скроллу
    // и все привязки разъезжаются с плавной прокруткой
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    // Пришли по ссылке с якорем, например «Все работы» со страницы кейса.
    // Браузер прыгает к блоку раньше, чем встали привязки прокрутки и шрифт,
    // и промахивается. Доводим сами, когда вёрстка устоялась
    const hash = location.hash.slice(1)
    let jump = 0
    if (hash) {
      jump = window.setTimeout(() => {
        const el = document.getElementById(hash)
        if (!el) return
        ScrollTrigger.refresh()
        lenis.scrollTo(el, { immediate: true, force: true })
      }, 700)
    }

    return () => {
      window.clearTimeout(jump)
      gsap.ticker.remove(raf)
      setLenis(null)
      lenis.destroy()
    }
  }, [])

  return (
    <>
      <PageCurtain />
      <CursorTag />
      <ScrollBar />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Work />
        <Services />
        <Automation />
      </main>
      <Footer />
    </>
  )
}
