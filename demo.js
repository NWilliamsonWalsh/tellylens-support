// The website demo plays local samples only. There is no analytics or account state.
const board = document.querySelector('.board')
const tiles = [...board.querySelectorAll('button')]
const samples = tiles.map(b => b.querySelector('video'))
const sound = document.querySelector('#sound')
const pause = document.querySelector('#pause')
const film = document.querySelector('#film video')
const statusLine = document.querySelector('.bar span')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let main = -1, audible = 0, muted = true, playing = false
function refresh() {
  board.classList.toggle('focus', main >= 0)
  samples.forEach((v,i) => {
    v.muted = muted || audible !== i
    tiles[i].setAttribute('aria-pressed',String(main === i))
    tiles[i].classList.toggle('audible', !v.muted)
  })
  sound.textContent = muted ? 'Sound off' : 'Sound on'
  sound.setAttribute('aria-pressed',String(!muted))
  pause.textContent = playing ? 'Ⅱ' : '▶'
  pause.setAttribute('aria-label',playing ? 'Pause demo' : 'Play demo')
  statusLine.textContent = main < 0 ? (muted ? 'Try a screen' : 'Audio · '+(audible+1)) : 'Screen '+(main+1)
}
function setPlaying(run) {
  playing = run
  if (run) film.pause()
  refresh()
  samples.forEach(v => {
    if (run) v.play().catch(() => {
      if (playing && samples.every(sample => sample.paused)) { playing = false; refresh() }
    })
    else v.pause()
  })
}
tiles.forEach((tile,i) => tile.onclick = () => {
  main = main === i ? -1 : i
  audible = i
  refresh()
  if (playing) setPlaying(true)
})
document.querySelector('#grid').onclick = () => { main = -1; refresh() }
pause.onclick = () => setPlaying(!playing)
sound.onclick = () => { muted = !muted; setPlaying(!muted || playing) }
film.onplay = () => setPlaying(false)
document.addEventListener('visibilitychange', () => { if (document.hidden) setPlaying(false) })
reduce.addEventListener('change', () => { if (reduce.matches) setPlaying(false) })
if (!reduce.matches && !navigator.connection?.saveData) setPlaying(true)
new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) setPlaying(false) }).observe(board)
document.querySelector('.play').addEventListener('click', () => {
  setPlaying(false)
  film.play().catch(() => { /* Native video controls remain available. */ })
})
