// Кейсы: появление блоков, увеличение снимков, шторка «до и после»
(() => {
  const root = document.documentElement
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('motion')

  // Блоки проявляются, когда до них доходит прокрутка
  const io = new IntersectionObserver((list) => {
    for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
  }, { rootMargin: '0px 0px -8% 0px' })
  document.querySelectorAll('.rv').forEach((el) => io.observe(el))

  // Снимок по нажатию открывается крупно, закрывается нажатием или Esc
  const lb = document.createElement('div')
  lb.className = 'lb'
  lb.innerHTML = '<img alt="">'
  document.body.appendChild(lb)
  const big = lb.querySelector('img')
  const close = () => lb.classList.remove('on')
  lb.addEventListener('click', close)
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close() })
  document.querySelectorAll('.fig a').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault()
    big.src = a.getAttribute('href')
    big.alt = a.querySelector('img')?.alt || ''
    lb.classList.add('on')
  }))

  // Шторка: тянешь мышью или пальцем, стрелки на клавиатуре тоже двигают
  document.querySelectorAll('.ba').forEach((ba) => {
    let x = 50
    const set = (v) => { x = Math.max(0, Math.min(100, v)); ba.style.setProperty('--x', x + '%') }
    const at = (e) => { const r = ba.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100) }
    let drag = false
    ba.addEventListener('pointerdown', (e) => { drag = true; ba.setPointerCapture(e.pointerId); at(e) })
    ba.addEventListener('pointermove', (e) => { if (drag) at(e) })
    ba.addEventListener('pointerup', () => { drag = false })
    ba.addEventListener('pointercancel', () => { drag = false })
    ba.tabIndex = 0
    ba.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') set(x - 5)
      if (e.key === 'ArrowRight') set(x + 5)
    })
  })
})()
