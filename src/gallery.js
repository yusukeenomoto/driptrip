const works = [
  [orbit,1080,'Orbit','長押しで粒子を集める','白黒反転','i'],
  [bubbles,1080,'Ephemeral Bubbles','指やマウスで泡を押しのける'],
  [smoke,1280,'Smoke','ドラッグで煙をかき混ぜる','リセット','r'],
  [tunnel,1280,'Tunnel','動かすかタップで開始 · 左・上で加速、右・下で減速','PNG 保存','s']
]
const $ = selector => document.querySelector(selector)
const stage = $('#stage')
let index, player, scene, pausedAt
const mouse = {down:false}

function load() {
  player?.remove()
  index = Number(location.hash.slice(1))-1
  if (!works[index]) index = 0
  const [create,width,title,hint,action,key] = works[index]
  document.body.classList.toggle('dark',index!==0)
  stage.style.setProperty('--ratio',width/1920)
  document.title = title+' — driptrip'
  $('#number').textContent = '00'+(index+1)+' / 004'
  $('h2').textContent = title
  $('p').textContent = hint
  $('#action').hidden = !action
  $('#action').textContent = action ? action+' ('+key.toUpperCase()+')' : ''
  pausedAt = null
  renderPause()
  Object.assign(mouse,{x:0,y:0,down:false})
  player = new p5(p => {
    p.setup = () => {
      p.pixelDensity(1)
      p.createCanvas(width,1920)
      p.frameRate(60)
      scene = create(p,mouse)
    }
    p.draw = () => {
      scene.draw()
      mouse.prevX = mouse.x
      mouse.prevY = mouse.y
    }
  },stage)
}
function navigate(delta) {
  location.hash = String((index+delta+works.length)%works.length+1).padStart(3,'0')
}
function position(e) {
  const rect = $('canvas').getBoundingClientRect()
  mouse.x = player.width*Math.min(1,Math.max(0,(e.clientX-rect.left)/rect.width))
  mouse.y = player.height*Math.min(1,Math.max(0,(e.clientY-rect.top)/rect.height))
}
stage.onpointermove = e => {
  if (!e.isPrimary || pausedAt!==null) return
  position(e)
  scene.move?.()
}
stage.onpointerdown = e => {
  if (!e.isPrimary || pausedAt!==null) return
  stage.setPointerCapture(e.pointerId)
  position(e)
  mouse.prevX = mouse.x
  mouse.prevY = mouse.y
  mouse.down = true
  scene.press?.(mouse.x,mouse.y)
}
stage.onlostpointercapture = window.onblur = () => { mouse.down = false }
function renderPause() {
  const playing = pausedAt===null
  $('#pause').setAttribute('aria-label',playing?'一時停止':'再生')
  $('#pause path').setAttribute('d',playing?'M9 5v14M15 5v14':'M6 4L19 12 6 20Z')
}
$('#pause').onclick = () => {
  if (pausedAt===null) {
    pausedAt = player.millis()
    player.noLoop()
  } else {
    scene.resume?.(player.millis()-pausedAt)
    pausedAt = null
    player.loop()
  }
  renderPause()
}
$('#prev').onclick = () => navigate(-1)
$('#next').onclick = () => navigate(1)
$('#action').onclick = () => scene.action?.()
$('#expand').onclick = async () => {
  document.body.classList.add('clean')
  try { await document.documentElement.requestFullscreen?.() } catch {}
}
function exit() {
  document.body.classList.remove('clean')
  if (document.fullscreenElement) document.exitFullscreen()
}
document.onfullscreenchange = () => { if (!document.fullscreenElement) exit() }
stage.ondblclick = exit
window.onkeydown = e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key==='Escape') exit()
  if (e.key==='ArrowLeft') navigate(-1)
  if (e.key==='ArrowRight') navigate(1)
  if (e.key==='ArrowUp') scene.change?.(10)
  if (e.key==='ArrowDown') scene.change?.(-10)
  if (e.key.toLowerCase()===works[index][5]) scene.action()
}
window.onhashchange = load
window.addEventListener('load',load)
