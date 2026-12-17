(() => {
  'use strict';
  const scene = document.querySelector('#brown-gas');
  if (!scene) return;
  const get = key => scene.querySelector('[data-brown-' + key + ']');
  const canvas = get('canvas'), ctx = canvas.getContext('2d');
  const play = get('play'), phase = get('phase'), status = get('status');
  const compare = get('compare'), before = get('before'), during = get('during'), after = get('after');
  const question = get('question'), feedback = get('feedback'), explain = get('explain');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.querySelector('#showMotion');
  const duration = 6400; // Presentation time only, not reaction kinetics.
  let elapsed = 0, last = 0, frame = 0, mode = 'initial', unlocked = false;
  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
  const ease = n => { const x = clamp(n); return x * x * (3 - 2 * x); };
  const rand = i => { const v = Math.sin((i + 31) * 129.49) * 48657.74; return v - Math.floor(v); };
  function linear(x, y, x2, y2, stops) {
    const g = ctx.createLinearGradient(x, y, x2, y2);
    stops.forEach(([i, color]) => g.addColorStop(i, color));
    return g;
  }
  function radial(x, y, radius, stops) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    stops.forEach(([i, color]) => g.addColorStop(i, color));
    return g;
  }
  function path(d, fill, stroke, width = 1) {
    const p = new Path2D(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(p); }
  }
  function ellipse(x, y, rx, ry, color) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    ctx.fillStyle = color; ctx.fill();
  }
  const glass = 'M248 61 L248 287 Q248 332 270 343 Q300 361 330 343 Q352 332 352 287 L352 61';
  const inside = 'M255 65 L255 287 Q255 324 275 335 Q300 348 325 335 Q345 324 345 287 L345 65 Z';
  const liquid = 'M255 230 Q300 246 345 230 L345 287 Q345 324 325 335 Q300 348 275 335 Q255 324 255 287 Z';
  const vapour = 'M255 65 Q300 59 345 65 L345 230 Q300 246 255 230 Z';
  function render(progress) {
    const t = progress * duration / 1000;
    const gas = ease((progress - .16) / .74), blue = ease((progress - .13) / .85);
    const active = ease((progress - .07) / .18) * (1 - ease((progress - .78) / .22));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.lineCap = "butt";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.translate((canvas.width - 600) / 2, 0);
    ctx.fillStyle = radial(302, 159, 329, [[0, '#35405b'], [.49, '#222b42'], [1, '#0e1322']]);
    ctx.fillRect(0, 0, 600, 390);
    ctx.fillStyle = linear(0, 337, 0, 390, [[0, 'rgba(29,39,59,.05)'], [1, '#0b111d']]);
    ctx.fillRect(0, 337, 600, 53);
    ellipse(306, 354, 124, 12, radial(304, 355, 110, [[0, '#070a14'], [1, 'rgba(10,13,25,0)']]));
    path(glass, linear(244, 0, 356, 0, [[0, '#455571'], [.13, '#283c53'], [.45, '#141c2b'], [.82, '#203049'], [1, '#63758c']]), '#a1b1c9', 2.2);
    ctx.save();
    ctx.clip(new Path2D(inside));
    ctx.save();
    ctx.clip(new Path2D(vapour));
    ctx.globalAlpha = gas;
    path(vapour, linear(0, 62, 0, 238, [[0, '#4e281e'], [.39, '#713721'], [.75, '#a85329'], [1, '#77442b']]));
    for (let i = 0; i < 15; i++) {
      const x = 257 + rand(i * 7) * 90 + Math.sin(t * .9 + i) * active * 7;
      const y = 71 + rand(i * 13) * 158 + Math.cos(t * .7 + i) * active * 5;
      const r = 15 + rand(i * 3) * 35;
      ellipse(x, y, r, r, radial(x, y, r, [[0, i % 3 ? 'rgba(231,137,63,.22)' : 'rgba(39,18,17,.32)'], [1, 'rgba(93,42,20,0)']]));
    }
    ctx.restore();
    path(liquid, linear(0, 230, 0, 345, [[0, '#476079'], [.55, '#344d69'], [1, '#1d3249']]));
    ctx.save();
    ctx.globalAlpha = blue;
    path(liquid, linear(251, 223, 346, 342, [[0, '#397c9c'], [.46, '#2d6e9e'], [.74, '#184370'], [1, '#112d4b']]));
    ctx.restore();
    ellipse(300, 230, 45, 10, linear(0, 220, 0, 244, [[0, 'rgba(230,250,255,.13)'], [1, 'rgba(174,215,251,.37)']]));
    path('M255 231 Q300 248 345 231', null, 'rgba(218,238,249,.7)', 1.2);
    const shrink = 1 - blue * .23;
    ctx.save();
    ctx.translate(299, 333); ctx.scale(shrink, shrink); ctx.translate(-299, -333);
    path('M270 322 L280 306 292 308 303 297 320 306 327 322 313 335 286 340 Z', linear(274, 300, 324, 341, [[0, '#f5bf86'], [.32, '#b56843'], [.62, '#88412d'], [1, '#462624']]), '#693222', 1);
    path('M270 322L291 317 292 308 303 297 312 311 320 306 327 322 304 327 286 340Z', 'rgba(221,124,79,.45)');
    path('M274 321L291 317 304 327 313 335M292 308L312 311 304 327M281 307L291 309', null, 'rgba(246,172,118,.65)', 1.1);
    ctx.restore();
    if (active > .01) {
      for (let i = 0; i < 20; i++) {
        const speed = .38 + rand(i + 109) * .48;
        const p = (t * speed + rand(i + 11)) % 1;
        const x = 277 + rand(i + 41) * 46 + Math.sin(p * 7 + i) * 4;
        const y = 316 - p * 81;
        const r = 1.2 + rand(i + 88) * 1.6 + p;
        ctx.globalAlpha = active * ease((1 - p) * 4);
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(17,29,42,.25)'; ctx.fill();
        ctx.strokeStyle = 'rgba(222,251,255,.72)'; ctx.lineWidth = .8; ctx.stroke();
        ellipse(x-r*.36, y-r*.42, .55, .55, '#f5fcff');
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    path(glass, linear(246, 0, 354, 0, [[0, 'rgba(220,233,253,.35)'], [.1, 'rgba(214,235,255,.12)'], [.32, 'rgba(200,222,250,0)'], [.76, 'rgba(203,227,249,0)'], [.92, 'rgba(217,234,252,.11)'], [1, 'rgba(222,237,255,.28)']]));
    ctx.lineCap = 'round';
    path('M256 76 V267 Q256 310 266 325', null, 'rgba(233,246,255,.5)', 2.1);
    path('M346 79 V287 Q346 317 338 328', null, 'rgba(230,241,255,.25)', 2.3);
    ellipse(300, 61, 52, 9, linear(0, 55, 0, 68, [[0, '#586a8a'], [1, '#233047']]));
    ellipse(300, 61, 45, 4.6, '#172134');
    path('M249 60 Q300 73 351 60', null, '#afc1d9', 1.3);
    path('M248 64Q300 77 352 64', null, 'rgba(210,227,247,.5)', 1);
  }

  const descriptions = {
    initial: 'До: у прозорій рідині видно шматочок міді. Над рідиною бурого забарвлення немає.',
    active: 'Перебіг: над металом піднімаються бульбашки. Над рідиною з’являється буре забарвлення, рідина набуває блакитного відтінку.',
    final: 'Після: над блакитним розчином видно буре забарвлення. Шматочок міді став меншим.'
  };
  function showState(text, description) {
    phase.textContent = text;
    canvas.setAttribute('aria-label', description);
  }
  function stop() { cancelAnimationFrame(frame); frame = 0; last = 0; }
  function finish() {
    stop();
    mode = 'final'; elapsed = duration; unlocked = true;
    render(1); showState('Після змін', descriptions.final);
    status.textContent = 'Тепер порівняйте початковий і кінцевий стани.';
    compare.hidden = question.hidden = false;
    before.setAttribute('aria-pressed', 'false'); during.setAttribute('aria-pressed', 'false'); after.setAttribute('aria-pressed', 'true');
    play.textContent = 'Спостерігати знову';
  }
  function tick(now) {
    if (last) elapsed += Math.min(80, now - last);
    last = now;
    if (elapsed >= duration) { finish(); return; }
    const p = elapsed / duration;
    render(p);
    if (p > .32 && phase.textContent !== 'Видимі зміни') showState('Видимі зміни', descriptions.active);
    frame = requestAnimationFrame(tick);
  }
  const still = () => reduced.matches || (motion && !motion.checked);
  function start(reset) {
    stop();
    if (reset) elapsed = 0;
    if (still()) { finish(); return; }
    mode = 'playing';
    compare.hidden = true;
    play.textContent = 'Пауза';
    showState(elapsed > duration * .32 ? 'Видимі зміни' : 'Початок спостереження', elapsed > duration * .32 ? descriptions.active : descriptions.initial);
    status.textContent = 'Придивіться до металу, рідини й простору над нею.';
    frame = requestAnimationFrame(tick);
  }
  play.addEventListener('click', () => {
    if (mode === 'playing') {
      stop(); mode = 'paused'; play.textContent = 'Продовжити';
      status.textContent = 'Пауза. Можна роздивитися цей кадр.';
    } else start(mode !== 'paused');
  });
  function compareTo(p) {
    if (!unlocked) return;
    stop(); mode = p === 1 ? 'final' : 'before'; elapsed = p * duration;
    render(p);
    const key = p === 1 ? 'final' : p > 0 ? 'active' : 'initial';
    const title = {final:'Після змін', active:'Видимі зміни', initial:'До реакції'}[key];
    showState(title, descriptions[key]);
    before.setAttribute('aria-pressed', String(p === 0));
    during.setAttribute('aria-pressed', String(p > 0 && p < 1));
    after.setAttribute('aria-pressed', String(p === 1));
    status.textContent = p > 0 && p < 1 ? 'Кадр перебігу. Тут можна роздивитися бульбашки.' : title + '.';
    play.textContent = 'Спостерігати знову';
  }
  before.addEventListener('click', () => compareTo(0));
  during.addEventListener('click', () => compareTo(.57));
  after.addEventListener('click', () => compareTo(1));
  function motionChanged() { if (still() && (mode === 'playing' || mode === 'paused')) finish(); }
  reduced.addEventListener('change', motionChanged);
  motion?.addEventListener('change', motionChanged);
  question.addEventListener('submit', event => {
    event.preventDefault();
    const picked = question.querySelector('input:checked');
    if (!picked) { feedback.textContent = 'Оберіть те, що можна описати за кадрами.'; return; }
    if (picked.value !== 'seen') {
      feedback.textContent = 'Цього кадри самі по собі не показують. Шукайте видимі зміни.';
      return;
    }
    feedback.textContent = 'Так. Ви описали видимі зміни, не роблячи припущень про склад газу.';
    explain.hidden = false;
    question.querySelectorAll('input, button').forEach(field => { field.disabled = true; });
    explain.querySelector('summary').focus({preventScroll:true});
  });
  render(0);
})();
