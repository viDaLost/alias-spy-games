let ac,
  bus = {},
  windGain,
  seaGain,
  pan,
  noiseBuf,
  nextNote = 0,
  beat = 0,
  nextStep = 0,
  nextBird = 0
const channels = { music: 'Музыка', nature: 'Окружение', voice: 'Речь', steps: 'Шаги', ui: 'Интерфейс' }
function audioOn() {
  if (!window.AudioContext) return
  if (ac) {
    ac.resume()
    return
  }
  ac = new AudioContext()
  for (let n in channels) {
    let g = (bus[n] = ac.createGain())
    g.gain.value = prefs[n] / 100
    g.connect(ac.destination)
  }
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate)
  let a = noiseBuf.getChannelData(0)
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
  pan = ac.createStereoPanner()
  pan.connect(bus.nature)
  windGain = noise(1450, 0, bus.nature)
  seaGain = noise(340, 0, pan)
}
function noise(f, vol, dest, dur) {
  let n = ac.createBufferSource(),
    b = ac.createBiquadFilter(),
    g = ac.createGain()
  b.type = 'lowpass'
  b.frequency.value = f
  n.buffer = noiseBuf
  n.loop = true
  n.connect(b).connect(g).connect(dest)
  g.gain.value = vol
  n.start()
  if (dur) {
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur)
    n.stop(ac.currentTime + dur)
  }
  return g.gain
}
function tone(hz, dur, vol, b, goto = hz) {
  if (!ac) return
  let n = ac.createOscillator(),
    v = ac.createGain(),
    t = ac.currentTime
  n.frequency.value = hz
  n.frequency.exponentialRampToValueAtTime(goto, t + dur)
  v.gain.value = 0.0001
  v.gain.exponentialRampToValueAtTime(vol, t + min(0.19, dur * 0.1))
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  n.connect(v).connect(b)
  n.start()
  n.stop(t + dur)
}
function sound(moving) {
  if (!ac) return
  let t = ac.currentTime,
    hush = (scene.id === 'still' && elapsed > 4.7) || (scene.id === 'peace' && elapsed > 4.5 && elapsed < 13)
  let woodFloor = [
    'hold',
    'sail',
    'lots',
    'deck',
    'cabins',
    'lower',
    'upper',
    'rain',
    'boat',
    'squall',
    'peace',
    'house',
  ].includes(scene.id)
  let dist = hypot(px - scene.goal?.[0], pz - scene.goal?.[1]) || 4
  let v = hush ? 0.002 : inside ? 0.17 : 1
  windGain.setTargetAtTime(v * (0.031 + weather * 0.52), t, 0.13)
  seaGain.setTargetAtTime(
    v * (water > -90 ? 0.24 + 0.13 * sin(time * 1.35) + weather * 0.52 : 0.054),
    t,
    0.16,
  )
  let heading = scene.goal ? Math.atan2(scene.goal[0] - px, pz - scene.goal[1]) : time * 0.33
  pan.pan.value = sin(heading - yaw) * 0.63
  bus.music.gain.setTargetAtTime(hush ? 0 : prefs.music / 100, t, hush ? 0.13 : 0.5)
  if (moving && t > nextStep) {
    nextStep = t + 0.41
    noise(woodFloor ? 570 : 1500, 0.23, bus.steps, 0.19)
    if (woodFloor) tone(134, 0.15, 0.058, bus.steps, 67)
  }
  if (t > nextBird && !hush) {
    nextBird = t + 2.7 + Math.random() * 3
    if (weather > 0.4) {
      noise(144, 0.7, pan, 2.7)
      tone(98, 0.72, 0.065, pan, 61)
    } else if (['pit', 'dawn', 'belly', 'prayer', 'deep'].includes(scene.id))
      tone(68, 2, 0.19 / (1 + dist * 0.17), pan, 42)
    else if (!inside) {
      tone(1830, 0.21, 0.019, pan, 2970)
      tone(2430, 0.31, 0.011, pan, 1510)
    }
    if (woodFloor) tone(262, 0.44, 0.026, pan, 181)
  }
  if (!hush && t > nextNote) {
    nextNote = t + 1.62
    let hz = [
      146.83, 220, 293.66, 329.63, 440, 293.66, 246.94, 220, 196, 293.66, 369.99, 293.66, 220, 164.81, 220,
      293.66,
    ][beat++ % 16]
    tone(hz, 4.7, 0.084, bus.music)
    tone(hz * 2.002, 3, 0.023, bus.music)
    if (beat % 4 === 1) tone(hz * 0.5, 6.1, 0.07, bus.music)
  }
}
function silent() {
  ac?.suspend()
  window.speechSynthesis?.cancel()
}
function speak(txt) {
  if (!window.speechSynthesis) return toast('Озвучивание недоступно')
  speechSynthesis.cancel()
  let u = new SpeechSynthesisUtterance(txt)
  u.lang = 'ru-RU'
  u.rate = 0.98
  u.volume = prefs.voice / 100
  let voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith('ru'))
  if (voice) u.voice = voice
  u.onerror = (e) => {
    if (e.error !== 'interrupted' && e.error !== 'canceled') toast('Русский голос недоступен на устройстве')
  }
  speechSynthesis.speak(u)
}
