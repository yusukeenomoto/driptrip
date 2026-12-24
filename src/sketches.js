const { sin, cos, hypot, PI } = Math
const tau = 2 * PI

function limit(v, max) {
  const speed = Math.sqrt(v.vx * v.vx + v.vy * v.vy)
  if (speed > max) {
    v.vx *= max / speed
    v.vy *= max / speed
  }
}

function orbit(p, mouse) {
  const ctx = p.drawingContext
  let inverted = false, time = 0
  const dots = Array.from({length:10000}, () => {
    const angle = p.random(tau), r = p.random() ** .7 * 600
    return {angle, r, spin:p.random(.005,.015), x:r*cos(angle), y:r*sin(angle), vx:0, vy:0, alpha:250}
  })
  p.background(255)
  return {
    action() {
      inverted = !inverted
      document.body.classList.toggle('dark', inverted)
      p.background(inverted ? 0 : 255)
    },
    draw() {
      p.background(inverted ? 0 : 255, 30)
      ctx.save()
      ctx.translate(540,960)
      ctx.fillStyle = inverted ? 'white' : 'black'
      const speed = 3 + 12 * mouse.y/1920
      const scale = .001 + .019 * mouse.x/1080
      for (const v of dots) {
        v.angle += v.spin + .008
        if (mouse.down) {
          const d = hypot(v.x,v.y)
          const pull = (4 - 3*d/1080)/(d || 1)
          const spin = (2 + 5*mouse.y/1920)/(d || 1)
          const noise = 2*p.noise((v.x+540)*scale,(v.y+960)*scale,time)
          const a = p.random(tau)
          v.vx += -v.x*pull - v.y*spin + noise*cos(a)
          v.vy += -v.y*pull + v.x*spin + noise*sin(a)
          limit(v,speed)
          v.alpha = Math.max(0,v.alpha - (d < 15 ? 10 : .5))
        } else {
          const dx = v.r*cos(v.angle)-v.x, dy = v.r*sin(v.angle)-v.y
          const steer = 1.5/Math.max(200,hypot(dx,dy))
          v.vx = (v.vx + dx*steer)*.92
          v.vy = (v.vy + dy*steer)*.92
          limit(v,speed*1.5)
          v.alpha = Math.min(250,v.alpha+5)
        }
        v.x += v.vx
        v.y += v.vy
        ctx.globalAlpha = v.alpha/255
        ctx.fillRect(v.x,v.y,1,1)
      }
      ctx.restore()
      time += .01
    }
  }
}

function bubbles(p, mouse) {
  let time = 0
  function bubble(x,y) {
    const a = x || y ? Math.atan2(y,x) : p.random(tau)
    const speed = p.random(.5,3.5)
    return {x:x+540,y:y+960,vx:speed*cos(a),vy:speed*sin(a),size:p.random(2,60),
      alpha:p.random(50,255),shift:p.random(1000),phase:p.random(tau)}
  }
  const items = Array.from({length:600}, () => {
    const a = p.random(tau), r = p.random(1920)
    return bubble(r*cos(a),r*sin(a))
  })
  p.background(0)
  p.noFill()
  p.strokeWeight(1.5)
  return {draw() {
    p.background(0,25)
    items.forEach((v,i) => {
      v.x += v.vx + 2*p.noise(v.x*.005,time+v.shift)-1
      v.y += v.vy + 2*p.noise(v.y*.005,time+v.shift+100)-1
      const dx = v.x-mouse.x, dy = v.y-mouse.y, d = hypot(dx,dy)
      if (d && d < 150) {
        const repel = (3-d/50)/d
        v.x += dx*repel
        v.y += dy*repel
      }
      v.phase += .05
      if (!mouse.down || hypot(v.x-mouse.x,v.y-mouse.y)>=150) {
        p.stroke(255,v.alpha)
        p.circle(v.x,v.y,v.size+sin(v.phase)*2)
      }
      if (v.x < -100 || v.x > 1180 || v.y < -100 || v.y > 2020)
        items[i] = bubble(p.random(-20,20),p.random(-20,20))
    })
    time += .005
  }}
}

function smoke(p, mouse) {
  const ctx = p.drawingContext
  let time, items
  function spawn(initial) {
    const life = p.random(400,1200)
    return {x:640+p.random(300)*cos(p.random(tau)),y:1920+(initial?p.random(50,400):p.random(10,100)),
      vx:0,vy:p.random(-3,-1),life,maxLife:life,size:p.random(5,25),speed:p.random(.8,2.5)}
  }
  function update(v, drag) {
    const angle = p.noise(v.x*.0015,v.y*.0015,time)*tau*4
    v.vx += cos(angle)*.04 + (640-v.x)*.00003
    v.vy += sin(angle)*.04 - .02
    const dx = v.x-mouse.x, dy = v.y-mouse.y
    const d = drag ? hypot(dx,dy) : Infinity
    if (d < 150) {
      const f = .4*(1-d/150)
      v.vx += f*(drag.vx + (.5*dx-2*dy)/(d || 1))
      v.vy += f*(drag.vy + (.5*dy+2*dx)/(d || 1))
      limit(v,30)
    } else if (v.vx*v.vx + v.vy*v.vy > v.speed*v.speed) {
      v.vx *= .92
      v.vy *= .92
    }
    v.x += v.vx
    v.y += v.vy
    v.size += .05
    if (--v.life <= 0 || v.y < -200 || v.x < -300 || v.x > 1580)
      Object.assign(v,spawn(false))
  }
  function reset() {
    time = 0
    items = []
    p.background(0)
  }
  reset()
  return {action:reset,draw() {
    const start = performance.now()
    while (items.length < 15000 && performance.now()-start < 10) {
      const v = spawn(true)
      for (let i=0; i<p.random(100,500); i++) update(v)
      items.push(v)
    }
    const drag = mouse.down && {vx:mouse.x-mouse.prevX,vy:mouse.y-mouse.prevY}
    if (drag) limit(drag,30)
    p.background(0,6)
    ctx.save()
    ctx.fillStyle = 'white'
    for (const v of items) {
      update(v,drag)
      if (v.y-v.size/2 > 1920) continue
      ctx.globalAlpha = sin(PI*v.life/v.maxLife)*2.5/255
      ctx.beginPath()
      ctx.arc(v.x,v.y,v.size/2,0,tau)
      ctx.fill()
    }
    ctx.restore()
    time += .001
  }}
}

function tunnel(p) {
  const x = t => sin(t*.001)*400 + sin(t*.002)*200 + sin(t*.0005)*300
  const y = t => cos(t*.0008)*300 + sin(t*.0016)*150 + cos(t*.0004)*200
  const tilt = t => (x(t+10)-x(t))*.04
  let cam = 0, speed = 20, started = null
  p.noFill()
  p.stroke(100)
  p.background(0)
  return {
    move() { started ??= p.millis() },
    press(mx,my) {
      if (started === null) return this.move()
      const dx = mx-640, dy = my-960
      speed += (Math.abs(dx)>Math.abs(dy) ? dx : dy) < 0 ? 10 : -10
    },
    change(delta) { speed += delta },
    resume(ms) { if (started !== null) started += ms },
    action() { p.saveCanvas('capture_'+new Date().toISOString().replace(/\D/g,''),'png') },
    draw() {
      p.background(0)
      if (started === null) return
      if (p.millis()-started >= 45000) {
        started = null
        cam = 0
        speed = 20
        return
      }
      cam += speed
      p.translate(640,960)
      p.rotate(-tilt(cam))
      const first = Math.floor(cam/20)*20
      for (let t=first+2500; t>cam+1; t-=20) {
        const scale = 800/(t-cam), r = 200*scale
        const cx = (x(t)-x(cam))*scale, cy = (y(t)-y(cam))*scale
        p.circle(cx,cy,2*r)
        if (t%100===0) p.circle(cx,cy,2.4*r)
        for (let i=0; i<6; i++) {
          const a = tilt(t)+i*tau/6
          p.circle(cx+r*cos(a),cy+r*sin(a),15*scale)
        }
      }
    }
  }
}
