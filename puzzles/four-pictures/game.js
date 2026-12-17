(() => {
  'use strict';
  const tasks = [
    { word: 'ВОДА', files: ['water_drop', 'water_snow', 'water_ice', 'water_lake'],
      alts: ['Прозора крапля на світлій поверхні', 'Свіжий білий сніг', 'Прозорі кубики льоду', 'Спокійне чисте озеро'],
      hint: 'Речовина з формулою H₂O.', fact: 'Крапля й озеро - рідка вода, а сніг і лід - вода у твердому стані.' },
    { word: 'ВУГЛЕЦЬ', files: ['carbon_diamond', 'carbon_graphite', 'carbon_coal', 'carbon_charcoal'],
      alts: ['Прозорий огранований алмаз', 'Темно-сірий графітовий стрижень', 'Шматки кам’яного вугілля', 'Пористі шматки деревного вугілля'],
      hint: 'Шукайте спільну назву, пов’язану з хімічним елементом Карбоном.', fact: 'Карбон - хімічний елемент. Алмаз і графіт - алотропні форми вуглецю. Кам’яне та деревне вугілля містять багато вуглецю, але не є чистими речовинами.' },
    { word: 'ЗАЛІЗО', files: ['iron_nail', 'iron_horseshoe', 'iron_chain', 'iron_rust'],
      alts: ['Металевий цвях', 'Металева підкова', 'Короткий металевий ланцюг', 'Металевий болт, укритий іржею'],
      hint: 'Метал із символом Fe.', fact: 'Цвяхи, підкови й ланцюги часто виготовляють зі сталі - сплаву на основі заліза. Іржа утворюється під час корозії заліза за участю води та кисню.' },
    { word: 'СКЛО', files: ['glass_window', 'glass_flask', 'glass_bottle', 'glass_beaker'],
      alts: ['Віконна шибка з відблисками', 'Прозора лабораторна колба', 'Порожня прозора пляшка', 'Прозора посудина для пиття'],
      hint: 'Прозорий крихкий матеріал, із якого виготовляють ці предмети.', fact: 'Віконні шибки, колби, пляшки й склянки виготовляють зі скла. Звичайне скло - неорганічний аморфний матеріал.' },
    { word: 'СІЛЬ', files: ['salt_crystals', 'salt_shaker', 'salt_sea_salt', 'salt_rock_salt'],
      alts: ['Купка білих кристалів', 'Посудина з отворами у кришці з білими кристалами', 'Великі білі кристали в мисочці', 'Світлі шматки мінералу галіту'],
      hint: 'У побуті так називають хлорид натрію, NaCl.', fact: 'Кухонна, морська й кам’яна сіль складаються переважно із хлориду натрію. Природний мінерал NaCl називають галітом.' },
    { word: 'РОЗЧИН', files: ['solution_sugar_water', 'solution_salt_water', 'solution_blue_lab', 'solution_effervescent'],
      alts: ['Цукор розчиняють у воді, перемішуючи ложкою', 'Безбарвна рідина в лабораторній склянці', 'Однорідна синя рідина в лабораторній склянці', 'Шипуча таблетка у воді з бульбашками газу'],
      hint: 'Однорідна суміш розчинника й розчинених речовин.', fact: 'Цукор і сіль утворюють у воді розчини. Однорідна синя рідина - теж розчин. На фото з таблеткою шукайте рідку частину. Бульбашки газу утворюють окрему фазу.' }
  ];
  const $ = id => document.getElementById(id);
  const input = $('extraInput'), visual = $('extraVisual'), feedback = $('extraFeedback');
  const states = tasks.map(() => ({ answer: '', solved: false, hinted: false }));
  let index = 0;
 const clues=['Зверніть увагу на агрегатні стани.','Деякі з цих матеріалів складаються з атомів одного елемента.','Що є основою більшості сталей?','Подумайте про властивості матеріалу.','Шукайте спільну приправу.','Чи видно окремі компоненти суміші?'];
 const task=Number(new URLSearchParams(location.search).get('task'));
if(new URLSearchParams(location.search).has('task')&&Number.isInteger(task)&&task>=0&&task<tasks.length){
 index=task;
 window.addEventListener('load',()=>{const el=$('extraTitle');el.style.scrollMarginTop='126px';el.scrollIntoView({block:'start'})});
}
  const normalize = text => text.normalize('NFC').trim().toLocaleUpperCase('uk-UA');
  const score = () => states.filter(state => state.solved).length;
  function message(text, mood = '') {
    feedback.textContent = text;
    feedback.className = 'game-feedback' + (mood ? ' is-' + mood : '');
  }
  const level = $('fourLevel'), letters = $('fourLetters');
  const carbonForm = $('carbonFollowup');
  const carbonInputs = [...carbonForm.querySelectorAll('input')];
  function showCarbon() {
    const state = states[index];
    carbonForm.hidden = tasks[index].word !== 'ВУГЛЕЦЬ' || !state.solved;
    if (carbonForm.hidden) return;
    carbonInputs.forEach((box, i) => {
      box.checked = (state.carbonChoices || []).includes(i);
      box.disabled = !!state.carbonSolved;
    });
    $('carbonCheck').disabled = !!state.carbonSolved;
    $('carbonFeedback').textContent = state.carbonSolved ? tasks[index].fact : '';
    $('carbonFeedback').className = 'game-feedback' + (state.carbonSolved ? ' is-success' : '');
  }
  carbonForm.addEventListener('change', () => {
    states[index].carbonChoices = carbonInputs.flatMap((box, i) => box.checked ? [i] : []);
  });
  carbonForm.addEventListener('submit', event => {
    event.preventDefault();
    const state = states[index], chosen = state.carbonChoices || [];
    if (carbonForm.hidden || state.carbonSolved) return;
    if (chosen.length === 2 && chosen[0] === 0 && chosen[1] === 1) {
      state.carbonSolved = true;
      showCarbon();
      $('extraNext').focus({preventScroll:true});
    } else {
      $('carbonFeedback').textContent = chosen.length !== 2
        ? 'Позначте рівно два варіанти.'
        : 'Спробуйте ще раз. Алотропні форми складаються з атомів одного елемента, а суміші містять різні компоненти.';
    }
  });
  const rules = {
    easy: 'Складіть слово з усіх літер або введіть його з клавіатури. Зайвих літер немає.',
    normal: 'Введіть слово самостійно. Видно кількість літер, доступні дві підказки.',
    hard: 'Визначте спільне поняття без підказок і кількості літер.'
  };
  function mix(word, previous) {
    const items = [...word];
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    for (let n = 0; n < items.length && (items.join('') === word || items.join('') === previous); n++) items.push(items.shift());
    return items.join('');
  }
  function updateKeys() {
    let used = normalize(input.value);
    for (const key of letters.querySelectorAll('[data-letter]')) {
      key.disabled = used.includes(key.dataset.letter);
      if (key.disabled) used = used.replace(key.dataset.letter, '');
    }
  }
  function drawKeys() {
    const state = states[index], word = tasks[index].word;
    letters.replaceChildren();
    letters.hidden = state.solved || level.value !== 'easy';
    if (letters.hidden) return;
    state.order ||= mix(word);
    function add(label, action) {
      const key = document.createElement('button');
      key.type = 'button';
      key.textContent = label;
      key.addEventListener('click', action);
      letters.append(key);
      return key;
    }
    for (const char of state.order) {
      add(char, () => {
        input.value += char;
        input.dispatchEvent(new Event('input'));
      }).dataset.letter = char;
    }
    add('⌫', () => {
      input.value = input.value.slice(0, -1);
      input.dispatchEvent(new Event('input'));
    }).setAttribute('aria-label', 'Стерти останню літеру');
    add('Перемішати', () => {
      state.order = mix(word, state.order);
      drawKeys();
      letters.lastElementChild.focus();
    });
    updateKeys();
  }
  level.addEventListener('change', () => {
    states[index].answer = input.value;
    render();
  });
  function render(focus = false) {
    const task = tasks[index], state = states[index];
    $('extraCounter').textContent = `Завдання ${index + 1} із ${tasks.length}`;
    $('extraScore').textContent = `Розгадано ${score()} із ${tasks.length}`;
    $('fourProgress').value = score();
    $('fourProgress').textContent = `${score()} із ${tasks.length}`;
    $('extraInput').value = state.solved ? state.accepted : state.answer;
    input.disabled = state.solved;
    input.removeAttribute('aria-invalid');
    $('extraCheck').disabled = state.solved;
    $('extraHint').disabled = state.solved || state.hinted>=2;
    $('extraPrev').disabled = index === 0;
    $('extraNext').disabled = index === tasks.length - 1;
    $('fourWordLength').textContent = `${task.word.length} ${task.word.length === 4 ? 'літери' : 'літер'}`;
    const hard = level.value === 'hard';
    $('fourRules').textContent = rules[level.value];
    $('fourWordLength').hidden = hard;
    $('extraHint').hidden = hard || state.solved;
    $('extraHint').textContent = ['Підказка 1 з 2','Підказка 2 з 2','Підказки відкрито'][Number(state.hinted)];
    drawKeys();
    visual.replaceChildren();
    task.files.forEach((file, pictureIndex) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'four-photo';
      button.setAttribute('aria-label', `Збільшити зображення ${pictureIndex + 1}: ${task.alts[pictureIndex]}`);
      const img = document.createElement('img');
      img.src = `./images/${file}.webp`;
      img.alt = task.alts[pictureIndex];
      img.width = 800; img.height = 800; img.decoding = 'async';
      button.append(img);
      if (task.word === 'ВУГЛЕЦЬ' && state.solved) {
        const badge = document.createElement('span');
        badge.className = 'carbon-photo-number';
        badge.textContent = String(pictureIndex + 1);
        badge.setAttribute('aria-hidden', 'true');
        button.append(badge);
      }
      const zoom = document.createElement('span');
      zoom.className = 'four-zoom'; zoom.textContent = '⤢'; zoom.setAttribute('aria-hidden', 'true');
      button.append(zoom);
      button.addEventListener('click', () => {
        $('fourLargeImage').src = img.src;
        $('fourLargeImage').alt = img.alt;
        $('fourImageCaption').textContent = img.alt;
        $('fourImageDialog').showModal();
      });
      visual.append(button);
    });
    [...$('fourSteps').children].forEach((button, i) => {
      button.classList.toggle('is-current', i === index);
      button.classList.toggle('is-complete', states[i].solved);
      button.setAttribute('aria-label', `Завдання ${i + 1}${states[i].solved ? ', розгадано' : ''}`);
      if (i === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    if (state.solved) message(`Правильно! ${state.accepted}.` + (task.word === 'ВУГЛЕЦЬ' ? ' Тепер перевірте, що саме зображено на фото.' : ' ' + task.fact), 'success');
    else if (!hard && state.hinted) message(state.hinted===1?clues[index]:task.hint);
    else message('Що спільного між цими чотирма зображеннями?');
    showCarbon();
    $('fourCompletion').hidden = score() !== tasks.length;
    if (focus) {
      if (!state.solved) input.focus({ preventScroll: true });
      else $('fourSteps').children[index].focus({ preventScroll: true });
    }
  }
  function goTo(nextIndex) {
    states[index].answer = input.value;
    index = nextIndex;
    render();
  }
  tasks.forEach((task, i) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'picture-step'; button.textContent = i + 1;
    button.addEventListener('click', () => goTo(i));
    $('fourSteps').append(button);
  });
  $('fourAnswerForm').addEventListener('submit', event => {
    event.preventDefault();
    if (states[index].solved) return;
    states[index].answer = input.value;
    if (!normalize(input.value)) {
      message('Спочатку введіть спільне слово.', 'error');
      input.setAttribute('aria-invalid', 'true'); input.focus(); return;
    }
    const answer = normalize(input.value);
    if (answer === tasks[index].word || (tasks[index].word === 'ВУГЛЕЦЬ' && answer === 'КАРБОН')) {
      states[index].accepted = answer;
      states[index].solved = true;
      render();
      if (!carbonForm.hidden) carbonInputs[0].focus();
      else if (score() === tasks.length) $('fourRestart').focus({ preventScroll: true });
      else $('extraNext').disabled ? $('fourSteps').children[states.findIndex(state => !state.solved)].focus({ preventScroll: true }) : $('extraNext').focus({ preventScroll: true });
    } else {
      message('Спробуйте ще раз. Подумайте про речовину, матеріал або тип суміші, що об’єднує зображення.', 'error');
      input.setAttribute('aria-invalid', 'true'); input.focus();
    }
  });
  input.addEventListener('input', () => { input.removeAttribute('aria-invalid'); updateKeys(); });
  $('extraHint').addEventListener('click', () => {
    if (level.value === 'hard') return;
    const count=++states[index].hinted;
    $('extraHint').textContent=count===1?'Підказка 2 з 2':'Підказки відкрито';
    $('extraHint').disabled=count>=2;
    message(count===1?clues[index]:tasks[index].hint);
  });
  $('extraPrev').addEventListener('click', () => { if (index > 0) goTo(index - 1); });
  $('extraNext').addEventListener('click', () => { if (index < tasks.length - 1) goTo(index + 1); });
  $('fourRestart').addEventListener('click', () => {
    states.forEach(state => { state.answer = ''; state.solved = false; state.hinted = false; state.order = null; state.accepted = null; state.carbonChoices = []; state.carbonSolved = false; });
    index = 0; render(true);
  });
  $('fourCloseImage').addEventListener('click', () => $('fourImageDialog').close());
  $('fourImageDialog').addEventListener('click', event => {
    if (event.target === $('fourImageDialog')) {
      const box = event.target.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) event.target.close();
    }
  });
  render();
})();
