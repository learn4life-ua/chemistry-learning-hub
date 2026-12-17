(() => {
  'use strict';
  const scene = document.querySelector('#brown-gas');
  if (!scene) return;
  const get = key => scene.querySelector('[data-brown-' + key + ']');
  const canvas = get('canvas'), ctx = canvas.getContext('2d');
  const play = get('play'), phase = get('phase'), status = get('status');
  const compare = get('compare'), before = get('before'), pouring = get('pouring'), during = get('during'), after = get('after');
  const learning = get('learning'), nextNote = get('next-note'), indicator = get('step-indicator');
  const question = get('question'), feedback = get('feedback'), data = get('data'), next = get('next');
  const conclusion = get('conclusion'), limitFeedback = get('limit-feedback'), back = get('back');
  const done = get('done'), restart = get('restart');
  const panels = [question, data, conclusion, done];
  const labels = ['Крок 1 із 3 · Спостереження', 'Крок 2 із 3 · Дані про реакцію', 'Крок 3 із 3 · Самоперевірка'];
  let step = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.querySelector('#showMotion');
  const W = 448, H = 390;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;

  const duration = 11200; // Умовний час показу, не кінетика реакції
  let elapsed = 0, last = 0, frame = 0, mode = 'initial', unlocked = false;

  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
  const ease = n => { const x = clamp(n); return x * x * (3 - 2 * x); };
  const rand = i => { const v = Math.sin((i + 31.7) * 129.49) * 48657.74; return v - Math.floor(v); };

  function linear(x, y, x2, y2, stops) {
    const g = ctx.createLinearGradient(x, y, x2, y2);
    stops.forEach(([i, color]) => g.addColorStop(i, color));
    return g;
  }
  function radial(x, y, r0, r1, stops) {
    const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
    stops.forEach(([i, color]) => g.addColorStop(i, color));
    return g;
  }
  function fillPath(d, fill, stroke, width = 1) {
    const p = new Path2D(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(p); }
  }
  function ellipse(x, y, rx, ry, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  // Геометрія пробірки в системі координат 600x390 (центрована по x=300)
  const glassOuter = 'M246 62 L246 286 Q246 335 270 347 Q300 364 330 347 Q354 335 354 286 L354 62';
  const glassInner = 'M253 64 L253 285 Q253 324 274 336 Q300 350 326 336 Q347 324 347 285 L347 64 Z';
  const liquidPath = 'M253 228 Q300 242 347 228 L347 285 Q347 324 326 336 Q300 350 274 336 Q253 324 253 285 Z';
  const vapourPath = 'M253 64 Q300 58 347 64 L347 228 Q300 242 253 228 Z';

  function drawCopper(shrink, active, t) {
    ctx.save();
    const jitterX = Math.sin(t * 21) * active * 0.45;
    const jitterY = Math.cos(t * 17) * active * 0.25;
    ctx.translate(300 + jitterX, 336 + jitterY);
    ctx.scale(shrink, shrink);
    ctx.translate(-300, -336);

    // Тінь під шматочком міді на дні пробірки
    ellipse(300, 340, 29, 6, 'rgba(38, 48, 66, .35)');

    // Основна форма міді
    const body = 'M269 326 L278 309 L290 311 L302 299 L318 307 L329 323 L315 337 L286 341 Z';
    fillPath(
      body,
      linear(272, 300, 326, 342, [
        [0, '#f6c38d'],
        [.22, '#d47c48'],
        [.55, '#9d4829'],
        [.84, '#6d2d1a'],
        [1, '#471c11']
      ]),
      '#612817',
      1.1
    );

    // Грані та металевий блиск
    fillPath(
      'M278 309 L290 311 L302 299 L310 314 L291 318 L272 325 Z',
      linear(278, 300, 310, 325, [[0, 'rgba(255,232,204,.75)'], [1, 'rgba(220,126,74,.16)']])
    );
    fillPath(
      'M302 299 L318 307 L329 323 L310 314 Z',
      linear(302, 299, 328, 324, [[0, 'rgba(248,185,134,.48)'], [1, 'rgba(110,45,25,.30)']])
    );
    fillPath(
      'M272 325 L291 318 L305 328 L286 341 Z',
      'rgba(78, 28, 16, .28)'
    );
    fillPath(
      'M278 309 L290 311 L302 299 M290 311 L291 318 L310 314 L318 307',
      null,
      'rgba(255, 228, 196, .62)',
      0.9
    );

    // Дрібні бульбашки на самій поверхні металу
    if (active > 0.02) {
      for (let i = 0; i < 16; i++) {
        const pulse = (t * (1.2 + rand(i + 5) * 1.4) + rand(i + 23)) % 1;
        const bx = 275 + rand(i * 11) * 48;
        const by = 306 + rand(i * 17) * 26;
        const br = (0.7 + rand(i * 3) * 1.5) * Math.sin(pulse * Math.PI);
        if (br > 0.25) {
          ctx.globalAlpha = active * 0.85;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, .88)';
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function label(lines, x, y, targetX, targetY) {
    ctx.save();
    ctx.font = '650 20px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    const width = Math.max(...lines.map(line => ctx.measureText(line).width));
    const yStart = y + (lines.length - 1) * 11;
    const lineStart = x + width + 9;
    fillPath(`M${lineStart} ${yStart} L${targetX - 13} ${targetY} H${targetX}`, null, '#6a7f9a', 1.5);
    ellipse(targetX, targetY, 3.25, 3.25, '#f5faff', '#637c9b', 1.3);
    ctx.fillStyle = '#2e455f';
    lines.forEach((line, i) => ctx.fillText(line, x, y + i * 22));
    ctx.restore();
  }
  function render(progress) {
    const reaction = clamp((progress - .40) / .60);
    const copperIn = ease((progress - .065) / .10);
    const fill = ease((progress - .194) / .21);
    const stream = ease((progress - .18) / .018) * (1 - ease((progress - .395) / .035));
    const t = reaction * 7.2;
    const gasT = t;
    const active = ease((reaction - .05) / .16) * (1 - ease((reaction - .80) / .20));
    const blue = ease((reaction - .10) / .82);
    const gas = ease((reaction - .12) / .78);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "butt";
    ctx.clearRect(0, 0, W, H);
    ctx.translate((W - 600) / 2, 0);

    // 1. Світлий лабораторний фон
    ctx.fillStyle = radial(300, 155, 20, 350, [
      [0, '#ffffff'],
      [.55, '#eef3f9'],
      [1, '#dbe4f0']
    ]);
    ctx.fillRect(0, 0, 600, 390);

    // Світла поверхня лабораторного столу
    ctx.fillStyle = linear(0, 328, 0, 390, [
      [0, 'rgba(214, 224, 238, .35)'],
      [.18, '#e6edf6'],
      [1, '#d3dde9']
    ]);
    ctx.fillRect(0, 328, 600, 62);
    fillPath('M0 335 L600 335', null, 'rgba(120, 142, 172, .22)', 1);

    // М'яка тінь під пробіркою + блакитний каустичний відблиск на столі
    ellipse(302, 358, 102, 13, radial(302, 358, 4, 102, [
      [0, 'rgba(54, 70, 96, .34)'],
      [.58, 'rgba(68, 86, 114, .14)'],
      [1, 'rgba(68, 86, 114, 0)']
    ]));
    if (blue > 0.05) {
      ellipse(300, 357, 48, 7, radial(300, 357, 2, 48, [
        [0, `rgba(28, 156, 224, ${0.24 * blue})`],
        [1, 'rgba(28, 156, 224, 0)']
      ]));
    }

    // Upright, foot and clamp, all linked in one silhouette.
    const foot = linear(0, 354, 0, 373, [[0, '#8a98ad'], [.31, '#697c96'], [1, '#445873']]);
    ellipse(394, 369, 122, 14, radial(397, 367, 5, 126, [[0, 'rgba(51,68,93,.22)'], [1, 'rgba(51,68,93,0)']]));
    fillPath('M298 355 H488 Q498 355 498 363 Q498 372 488 372 H298 Q287 372 287 364 Q287 356 298 355 Z', foot, '#53657e', 1);
    fillPath('M296 358 H487', null, 'rgba(224,235,249,.62)', 1.3);
    const upright = linear(431, 0, 445, 0, [[0, '#536781'], [.42, '#a6b6c9'], [.62, '#91a2b9'], [1, '#60758e']]);
    fillPath('M433 55 Q438 52 443 55 V355 Q438 360 433 355 Z', upright, '#5d728c', .8);
    fillPath('M428 349 Q439 345 449 350 L451 359 Q439 363 426 359 Z', '#556b86', '#4a5d75', .9);
    const steel = linear(0, 124, 0, 141, [[0, '#a7afb9'], [.36, '#d6dde6'], [.63, '#a5b2c1'], [1, '#7a8898']]);
    fillPath('M359 127 L438 127 V138 H359 Z', steel, '#8493a5', 1);
    fillPath('M433 120 H444 Q450 120 450 126 V138 Q450 144 444 144 H433 Q427 144 427 138 V126 Q427 120 433 120 Z', '#627791', '#51647c', .8);
    ellipse(439, 132, 4, 4, '#93a4b9', '#4b617e', .7);
    fillPath('M242 128 Q300 109 358 128 L362 137 Q300 122 238 137 Z', 'rgba(122,135,151,.36)');
    // 2. Задня стінка скляної пробірки
    fillPath(
      glassOuter,
      linear(246, 0, 354, 0, [
        [0, 'rgba(130, 156, 190, .38)'],
        [.12, 'rgba(180, 202, 228, .22)'],
        [.5, 'rgba(255, 255, 255, .36)'],
        [.88, 'rgba(180, 202, 228, .22)'],
        [1, 'rgba(120, 148, 184, .42)']
      ]),
      'rgba(104, 128, 160, .62)',
      1.6
    );

    // 3. Внутрішній простір пробірки
    ctx.save();
    ctx.clip(new Path2D(glassInner));

    // --- 3A. Бурий газ NO₂ (на світлому тлі має насичений рудо-бурий колір) ---
    ctx.save();
    ctx.clip(new Path2D(vapourPath));
    if (gas > 0.005) {
      const gasTop = 232 - gas * 176;
      ctx.globalAlpha = clamp(gas * 1.15);
      fillPath(
        vapourPath,
        linear(0, Math.max(58, gasTop - 30), 0, 236, [
          [0, 'rgba(148, 56, 20, 0)'],
          [.22, `rgba(166, 66, 24, ${0.42 * gas})`],
          [.58, `rgba(176, 68, 22, ${0.78 * gas})`],
          [.86, `rgba(144, 50, 16, ${0.90 * gas})`],
          [1, `rgba(112, 38, 12, ${0.88 * gas})`]
        ])
      );

      // Клуби бурого газу (плавно рухаються під час перебігу реакції)
      for (let i = 0; i < 24; i++) {
        const layer = rand(i * 19);
        const speed = 0.12 + layer * 0.15;
        const cycle = (gasT * speed + rand(i * 7)) % 1;
        const y = 234 - cycle * (234 - Math.max(66, gasTop));
        const sway = Math.sin(gasT * (0.85 + layer * 0.7) + i * 1.7) * (7 + active * 6);
        const x = 262 + rand(i * 13) * 76 + sway;
        const r = 18 + rand(i * 5) * 28 + cycle * 11;
        const fade = ease(cycle * 4) * (1 - ease((cycle - 0.72) / 0.28));
        ctx.globalAlpha = gas * fade * (0.34 + layer * 0.24);
        const warm = i % 3 !== 0;
        ellipse(
          x, y, r * 1.15, r * 0.9,
          radial(x - r * 0.15, y - r * 0.1, 2, r * 1.15, [
            [0, warm ? 'rgba(196, 82, 26, .66)' : 'rgba(116, 38, 12, .72)'],
            [.55, warm ? 'rgba(154, 56, 18, .34)' : 'rgba(92, 30, 10, .38)'],
            [1, 'rgba(120, 42, 14, 0)']
          ])
        );
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // --- 3B. Рідина (прозора кислота -> дифузія блакитного розчину Cu²⁺) ---
    const surface = 337 - 109 * fill;
    if (fill > .03) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, surface, 600, 390 - surface);
      ctx.clip();
      fillPath(
      liquidPath,
      linear(253, 228, 347, 348, [
        [0, 'rgba(170, 206, 236, .34)'],
        [.45, 'rgba(198, 224, 245, .26)'],
        [.85, 'rgba(148, 184, 218, .36)'],
        [1, 'rgba(116, 154, 192, .44)']
      ])
    );

      ctx.restore();
    }

    if (blue > 0.005) {
      ctx.save();
      ctx.clip(new Path2D(liquidPath));

      ctx.globalAlpha = ease((blue - 0.12) / 0.88);
      fillPath(
        liquidPath,
        linear(253, 226, 347, 348, [
          [0, 'rgba(44, 174, 228, .76)'],
          [.38, 'rgba(22, 138, 206, .84)'],
          [.75, 'rgba(14, 96, 168, .90)'],
          [1, 'rgba(10, 68, 132, .94)']
        ])
      );

      // Блакитні конвекційні потоки від міді
      for (let i = 0; i < 10; i++) {
        const c = (t * (0.28 + rand(i + 71) * 0.22) + rand(i + 19)) % 1;
        const px = 276 + rand(i * 23) * 48 + Math.sin(t * 1.4 + i) * 6;
        const py = 328 - c * (98 * clamp(blue * 1.4));
        const pr = 16 + c * 22;
        ctx.globalAlpha = clamp(blue * 1.3) * (1 - c * 0.55) * 0.50;
        ellipse(
          px, py, pr, pr * 1.25,
          radial(px, py, 2, pr * 1.25, [
            [0, 'rgba(32, 174, 236, .85)'],
            [.55, 'rgba(16, 118, 192, .42)'],
            [1, 'rgba(14, 88, 156, 0)']
          ])
        );
      }

      // Світлий бірюзовий просвіт у центрі розчину
      ctx.globalAlpha = blue * 0.34;
      ellipse(288, 290, 26, 44, radial(288, 290, 2, 44, [
        [0, 'rgba(145, 232, 255, .82)'],
        [1, 'rgba(40, 155, 220, 0)']
      ]));
      ctx.restore();
    }

    // --- 3C. Шматочок міді ---
    const shrink = 1 - blue * 0.24;
    if (copperIn > 0) {
      ctx.save();
      ctx.translate(0, -290 * (1 - copperIn));
      drawCopper(shrink, active, t);
      ctx.restore();
    }

    // --- 3D. Бульбашки в рідині ---
    if (active > 0.01) {
      for (let i = 0; i < 34; i++) {
        const speed = 0.42 + rand(i + 109) * 0.62;
        const p = (t * speed + rand(i + 11)) % 1;
        const spread = 14 + p * 26;
        const x = 300 + (rand(i + 41) - 0.5) * 2 * spread + Math.sin(p * 9 + i) * 3.5;
        const y = 320 - p * 88;
        const r = (i < 16 ? 0.9 + rand(i + 88) * 1.1 : 1.6 + rand(i + 88) * 1.8) * (0.75 + p * 0.45);
        const alpha = active * ease(p * 8) * ease((1 - p) * 5);

        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, .42)';
        ctx.fill();
        ctx.strokeStyle = blue > 0.3 ? 'rgba(218, 245, 255, .85)' : 'rgba(84, 124, 162, .58)';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        ellipse(x - r * 0.34, y - r * 0.36, Math.max(0.35, r * 0.28), Math.max(0.35, r * 0.28), '#ffffff');
      }
      ctx.globalAlpha = 1;
    }

    // --- 3E. Меніск і дрібна піна на поверхні ---
    const ripple = Math.sin(t * 14) * active * 1.2;
    if (fill > .03) ellipse(
      300, surface + ripple * 0.4, 47 * (.45 + .55 * fill), 9.5,
      linear(0, 219, 0, 239, [
        [0, blue > 0.2 ? 'rgba(130, 220, 250, .42)' : 'rgba(255, 255, 255, .45)'],
        [.6, blue > 0.2 ? 'rgba(54, 168, 222, .48)' : 'rgba(176, 206, 232, .38)'],
        [1, 'rgba(255, 255, 255, .72)']
      ])
    );
    if (fill > .03) fillPath(
      `M253 ${surface} Q300 ${surface + 14 + ripple} 347 ${surface}`,
      null,
      blue > 0.2 ? 'rgba(235, 250, 255, .88)' : 'rgba(116, 148, 182, .55)',
      1.35
    );

    if (active > 0.05) {
      for (let i = 0; i < 18; i++) {
        const fx = 262 + rand(i * 31) * 76 + Math.sin(t * 3 + i) * 2;
        const fy = 229 + Math.sin(((fx - 253) / 94) * Math.PI) * 6.5 + (rand(i * 17) - 0.5) * 3;
        const fr = 1.1 + rand(i * 9) * 1.8;
        const blink = 0.45 + 0.55 * Math.sin(t * 9 + i * 2.1);
        ctx.globalAlpha = active * blink * 0.82;
        ellipse(fx, fy, fr * 1.2, fr * 0.75, 'rgba(255, 255, 255, .88)');
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore(); // Кінець кліпінгу внутрішньої частини

    // A small transparent wisp at the rim, not a room-filling cloud.
    const wisp = ease((reaction - .63) / .37);
    if (wisp > 0) {
      const trail = [[305, 57, 33, 14, .36], [316, 47, 34, 17, .27], [332, 38, 33, 15, .18], [349, 35, 31, 13, .10]];
      for (const [x, y, rx, ry, opacity] of trail) {
        const dx = Math.sin(t * 2 + x / 20) * 3;
        ellipse(x + dx, y, rx, ry, radial(x + dx, y, 2, rx, [
          [0, `rgba(165,75,34,${opacity * wisp})`],
          [.5, `rgba(177,92,48,${opacity * wisp * .52})`],
          [1, 'rgba(177,92,48,0)']
        ]));
      }
    }
    // 5. Передні відблиски та товсте скло дна
    fillPath(
      glassOuter,
      linear(246, 0, 354, 0, [
        [0, 'rgba(255, 255, 255, .58)'],
        [.09, 'rgba(255, 255, 255, .20)'],
        [.22, 'rgba(255, 255, 255, 0)'],
        [.78, 'rgba(255, 255, 255, 0)'],
        [.92, 'rgba(255, 255, 255, .22)'],
        [1, 'rgba(255, 255, 255, .52)']
      ])
    );

    // Рефракція товстого скляного дна
    fillPath('M263 331 Q300 355 337 331', null, 'rgba(110, 138, 174, .26)', 4.2);
    fillPath('M270 342 Q300 359 330 342', null, 'rgba(255, 255, 255, .72)', 1.5);

    // Студійні відблиски на склі
    ctx.lineCap = 'round';
    fillPath('M255 76 V274 Q255 312 267 328', null, 'rgba(255, 255, 255, .86)', 2.6);
    fillPath('M262 82 V264', null, 'rgba(255, 255, 255, .32)', 4.5);
    fillPath('M345 78 V284 Q345 316 336 329', null, 'rgba(255, 255, 255, .52)', 2.0);

    // 6. Верхній загорнутий край (горловина) пробірки
    ellipse(300, 62, 55, 9.5, linear(0, 53, 0, 71, [[0, '#c2d0e2'], [.5, '#8fa3be'], [1, '#687e9c']]));
    ellipse(300, 62, 47, 5.2, linear(0, 56, 0, 68, [[0, '#a2b0c3'], [1, '#eaf1f8']]));
    if (gas > .005) ellipse(300, 62, 45, 4.2, `rgba(144,68,33,${gas * .43})`);
    fillPath('M246 61 Q300 74 354 61', null, 'rgba(92, 114, 146, .75)', 1.5);
    fillPath('M247 65 Q300 78 353 65', null, 'rgba(255, 255, 255, .75)', 1.2);
    // Small padded jaws stay outside the glass, away from the liquid.
    fillPath('M237 126 Q241 124 247 128 L247 141 Q242 144 237 141 Z', '#697684', '#576674', .8);
    fillPath('M353 128 Q360 124 364 127 L364 141 Q359 145 353 141 Z', '#697684', '#576674', .8);
    if (stream > .016) {
      const tip = Math.min(surface + 3, 331);
      const lean = Math.sin(progress * 94) * 1.45;
      const lip = 'M341 -19 L422 -19 L424 -6 Q422 2 405 9 L336 26 Q321 30 314 36 Q308 39 302 35 L298 30 Q312 23 321 12 Z';
      ctx.save();
      ctx.globalAlpha = stream;
      fillPath(lip, linear(321, -10, 348, 42, [[0,'rgba(248,252,255,.73)'],[.38,'rgba(217,230,241,.85)'],[.7,'rgba(250,253,255,.89)'],[1,'rgba(170,191,210,.58)']]), 'rgba(96,119,140,.77)', 1.6);
      fillPath('M328 9 Q364 11 404 -1 Q385 12 335 22 Q317 26 307 34 L302 34 Q312 27 328 9 Z',
        'rgba(128,166,195,.33)');
      fillPath('M305 34 Q313 30 322 27 L405 6', null, 'rgba(252,254,255,.89)', 1.9);
      const rippleX = 303 + lean;
      const flow = `M305 34 Q300 52 303 91 C305 130 301 177 ${rippleX-2.2} ${tip}
        Q${rippleX} ${tip+2} ${rippleX+2.1} ${tip}
        C306 177 308 130 308 91 Q306 52 312 34 Z`;
      const moving = ease((progress - .185) / .035);
      if (stream > .52) {
        fillPath(flow, linear(301, 0, 312, 0, [[0,'rgba(77,113,143,.59)'],[.33,'rgba(179,209,230,.76)'],[.58,'rgba(240,250,253,.86)'],[1,'rgba(93,131,162,.52)']]));
        if (fill > .045) {
          const radius = 5 + 9 * (.5 + .5 * Math.sin(progress * 112));
          ellipse(rippleX, tip - 1, radius, 2.1, null, 'rgba(86,121,149,.58)', 1.15);
        }
      } else {
        // Fade the start and the tail as separated droplets, not as a rigid rod.
        for (let i = 0; i < 3; i++) {
          const position = (progress * 49 + i / 3) % 1;
          const y = 37 + (tip - 37) * position * position;
          ellipse(305 + lean * position, y, 1.8 + moving * .55, 3 + position * 1.2,
            'rgba(167,200,222,.70)', 'rgba(77,111,141,.55)', .8);
        }
      }
      ctx.restore();
    }
    // Labels name the visible parts, not the gas identity used in self-check.
    if (copperIn < .38) {
      label(['Пробірка'], 103, 105, 250, 117);
    } else if (stream > .45) {
      label(['Струмінь'], 103, 184, 303, 210);
      label(['Мідь'], 103, 307, 283, 319);
    } else if (gas > .14) {
      label(['Газ над', 'рідиною'], 103, 157, 267, 186);
      label(['Розчин'], 103, 267, 269, 274);
    } else {
      if (fill > .40) label(['Безбарвна', 'рідина'], 103, 235, 265, 263);
      label(['Мідь'], 103, 307, 283, 319);
    }
  }

  const descriptions = {
    initial: 'На початку видно порожню пробірку, закріплену у штативі.',
    before: 'До контакту: у пробірці видно мідь, рідини ще немає.',
    pouring: 'Безбарвна рідина надходить згори й поступово піднімається в пробірці.',
    contact: 'Мідь у контакті з безбарвною рідиною.',
    active: 'Перебіг: над металом піднімаються бульбашки. Над рідиною з’являється буре забарвлення, рідина набуває блакитного відтінку.',
    final: 'Кінцевий кадр: над блакитним розчином видно бурий газ, слабкий бурий серпанок розсіюється біля краю пробірки. Шматочок міді став меншим.'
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
    status.textContent = 'Тепер порівняйте кадри до контакту, під час і наприкінці реакції.';
    compare.hidden = learning.hidden = nextNote.hidden = false;
    showStep(step, false);
    before.setAttribute('aria-pressed', 'false'); pouring.setAttribute('aria-pressed', 'false'); during.setAttribute('aria-pressed', 'false'); after.setAttribute('aria-pressed', 'true');
    play.textContent = 'Спостерігати знову';
  }
  function tick(now) {
    if (last) elapsed += Math.min(80, now - last);
    last = now;
    if (elapsed >= duration) { finish(); return; }
    const p = elapsed / duration;
    render(p);
    updatePhase(p);
    frame = requestAnimationFrame(tick);
  }
  const still = () => reduced.matches || (motion && !motion.checked);
  function updatePhase(p) {
    const [title, key] = p >= .53 ? ['Видимі зміни','active']
      : p >= .43 ? ['Початок контакту','contact']
      : p >= .19 ? ['Рідина надходить згори','pouring']
      : p >= .16 ? ['Мідь до контакту','before']
      : ['Початок спостереження','initial'];
    if (phase.textContent !== title) showState(title, descriptions[key]);
  }
  function start(reset) {
    stop();
    if (reset) elapsed = 0;
    if (still()) { finish(); return; }
    mode = 'playing';
    compare.hidden = true;
    play.textContent = 'Пауза';
    updatePhase(elapsed / duration);
    status.textContent = 'Придивіться до металу, рідини й простору над нею.';
    frame = requestAnimationFrame(tick);
  }
  play.addEventListener('click', () => {
    if (mode === 'playing') {
      stop(); mode = 'paused'; play.textContent = 'Продовжити';
      status.textContent = 'Пауза. Можна роздивитися цей кадр.';
    } else start(mode !== 'paused');
  });
  const views = [
    [before, .17, 'Мідь до контакту', 'before'],
    [pouring, .30, 'Рідина надходить згори', 'pouring'],
    [during, .69, 'Видимі зміни', 'active'],
    [after, 1, 'Після змін', 'final']
  ];
  function compareTo(view) {
    if (!unlocked) return;
    const [control, p, title, key] = view;
    stop(); mode = p === 1 ? 'final' : 'before'; elapsed = p * duration;
    render(p);
    showState(title, descriptions[key]);
    for (const [button] of views) button.setAttribute('aria-pressed', String(button === control));
    status.textContent = key === 'pouring'
      ? 'Кадр наливання: видно один струмінь від краю посудини до поверхні рідини.'
      : key === 'active' ? 'Кадр перебігу. Тут можна роздивитися бульбашки.' : title + '.';
    play.textContent = 'Спостерігати знову';
  }
  for (const view of views) view[0].addEventListener('click', () => compareTo(view));
  function motionChanged() { if (still() && (mode === 'playing' || mode === 'paused')) finish(); }
  reduced.addEventListener('change', motionChanged);
  motion?.addEventListener('change', motionChanged);
  function showStep(n, focus = true) {
    step = n;
    nextNote.hidden = n !== 0;
    panels.forEach((panel, index) => { panel.hidden = n !== index; });
    indicator.hidden = n === 3;
    indicator.textContent = labels[n] || '';
    if (focus) panels[n].querySelector('h3, legend')?.focus();
  }
  question.addEventListener('submit', event => {
    event.preventDefault();
    const picked = question.querySelector('input:checked');
    if (!picked) { feedback.textContent = 'Оберіть те, що можна описати за кадрами.'; return; }
    if (picked.value !== 'seen') {
      feedback.textContent = 'Цього кадри самі по собі не показують. Зверніть увагу на бульбашки й забарвлення.';
      return;
    }
    feedback.textContent = '';
    showStep(1);
  });
  next.addEventListener('click', () => showStep(2));
  back.addEventListener('click', () => showStep(1));
  conclusion.addEventListener('submit', event => {
    event.preventDefault();
    const picked = conclusion.querySelector('input:checked');
    if (!picked) { limitFeedback.textContent = 'Оберіть твердження, яке пояснює, звідки відомий склад газу.'; return; }
    if (picked.value !== 'equation') {
      limitFeedback.textContent = 'Бульбашки й колір можна спостерігати, але для пояснення складу звіртеся з реагентами та рівнянням.';
      return;
    }
    limitFeedback.textContent = '';
    showStep(3);
  });
  restart.addEventListener('click', () => {
    question.reset();
    conclusion.reset();
    feedback.textContent = limitFeedback.textContent = '';
    showStep(0);
  });
  render(0);
})();
