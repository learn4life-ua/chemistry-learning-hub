(()=>{
"use strict";
  const $ = id => document.getElementById(id);
  const clean = value => String(value || "").toLocaleUpperCase("uk-UA").replace(/[^А-ЯІЇЄҐ]/g, "");
const CROSSWORDS = {
    basics: [
      { w: "МОЛЕКУЛА", r: 0, c: 1, d: "a", q: "Електронейтральна частинка, що складається з двох або більше атомів, сполучених хімічними зв’язками.", e: "Молекули можуть складатися з атомів одного або різних хімічних елементів." },
      { w: "ОСАД", r: 0, c: 2, d: "d", q: "Тверда речовина, яка виділяється з розчину під час деяких хімічних реакцій.", e: "Утворення осаду є однією з можливих ознак хімічної реакції." },
      { w: "ВОДЕНЬ", r: 3, c: 0, d: "a", q: "Найлегший газ, молекула якого складається з двох атомів Гідрогену.", e: "Гідроген - елемент із символом H. Водень - проста речовина з формулою H₂." },
      { w: "АТОМ", r: 0, c: 8, d: "d", q: "Найменша електронейтральна частинка хімічного елемента.", e: "Атом складається з ядра та електронної оболонки." },
      { w: "ІНДИКАТОР", r: 2, c: 4, d: "d", q: "Речовина, за зміною забарвлення якої можна оцінити кислотність середовища.", e: "Кислотно-основні індикатори змінюють колір залежно від pH." },
      { w: "КОРОЗІЯ", r: 9, c: 1, d: "a", q: "Поступове руйнування матеріалу внаслідок взаємодії із середовищем.", e: "Іржавіння заліза - один із прикладів корозії." },
      { w: "КИСЕНЬ", r: 5, c: 3, d: "a", q: "Газ із двоатомними молекулами, який підтримує горіння і потрібний для дихання людини.", e: "Оксиген - елемент із символом O. Кисень O₂ й озон O₃ - його прості речовини." },
      { w: "РЕАКЦІЯ", r: 7, c: 2, d: "a", q: "Хімічна ... - процес перетворення одних речовин на інші.", e: "Під час хімічної реакції відбувається перегрупування атомів і зміна хімічних зв’язків." }
    ],
    lab: [
      { w: "ПРОБІРКА", r: 2, c: 0, d: "a", q: "Невелика циліндрична скляна посудина для проведення дослідів.", e: "Пробірки призначені для роботи з невеликими кількостями речовин." },
      { w: "ТЕРЕЗИ", r: 0, c: 5, d: "d", q: "Прилад, яким у лабораторії вимірюють масу.", e: "Терези використовують для визначення маси речовин і предметів." },
      { w: "ШТАТИВ", r: 0, c: 2, d: "a", q: "Пристрій для закріплення лабораторного посуду та приладів.", e: "Лабораторний штатив дозволяє надійно закріплювати обладнання." },
      { w: "МЕНЗУРКА", r: 4, c: 2, d: "a", q: "Градуйована посудина для вимірювання об’єму рідини.", e: "Мензурка має шкалу; для високоточних вимірювань застосовують спеціальний мірний посуд." },
      { w: "ЛІЙКА", r: 0, c: 9, d: "d", q: "Пристосування для переливання рідин або фільтрування з паперовим фільтром.", e: "Лійка полегшує переливання, а з фільтром - відокремлення твердої фази від рідини." },
      { w: "КОЛБА", r: 4, c: 8, d: "d", q: "Лабораторна посудина з широкою нижньою частиною та звуженою шийкою.", e: "Колби бувають різних форм, зокрема круглодонні та конічні." },
      { w: "ПІПЕТКА", r: 2, c: 0, d: "d", q: "Прилад для відбирання й перенесення невеликих об’ємів рідини.", e: "Для точного дозування застосовують мірні або автоматичні піпетки." },
      { w: "БЮРЕТКА", r: 8, c: 2, d: "a", q: "Градуйована трубка з краном для дозованого додавання рідини під час титрування.", e: "Бюретка дає змогу контролювати об’єм доданого розчину." }
    ]
  };
  Object.assign(CROSSWORDS, window.CHEMISTRY_CROSSWORD_SETS || {});
  const cwGrid = $("crosswordGrid");
  const cwSelect = $("crosswordSelect");
  const cwFeedback = $("cwFeedback");
  const saved = new Map();
  let cwKey = "basics";
  let cwWords, cwMap, cwInputs = new Map(), cwActive = 0, cwHints = 0, cwStart = new Map();

const finals={
 basics:['ВОДА','У якій речовині маса молекули приблизно у 9 разів більша за масу молекули водню, а тверда фаза плаває на поверхні рідкої?','Лід має менш щільну структуру, ніж рідка вода, тому він плаває.'],
 lab:['ПРОБА','Як називають невелику частину матеріалу, відібрану для аналізу?','Навіть дуже точний прилад не компенсує помилки відбору, якщо проба не відображає властивості всієї партії.'],
 elements:['МЕТАЛ','До якої групи простих речовин належать мідь, залізо та алюміній? Дайте відповідь в однині.','Рухливі електрони пояснюють високу електропровідність металів.'],
 reactions:['ТЕПЛО','Що передається від гарячої посудини до холоднішого повітря через різницю температур?','Під час екзотермічної реакції частина енергії може перейти до довкілля у вигляді теплоти.'],
 solutions:['ЛИМОН','Сік якого жовтого цитруса забарвлює фіолетовий лакмус у червоний колір? Назвіть плід.','Лимонна кислота має три карбоксильні групи й може віддавати протони поступово.'],
 organic:['ЕТЕН','Який алкен із двома атомами Карбону сприяє достиганню плодів?','Етен, також відомий як етилен, є газоподібним рослинним гормоном.'],
 food:['КЕФІР','Який кисломолочний напій традиційно виготовляють за допомогою особливих зерен із бактеріями та дріжджами?','У кефірі відбуваються молочнокисле й спиртове бродіння. Вуглекислий газ надає напою легкої шипучості.']
};
const level=$('cwLevel'), states=new Map();
const key=()=>cwKey+'-'+level.value;
let bonusCells,info;
function prepareBonus(){
 info=states.get(key())||{steps:{},won:false};
 states.set(key(),info);
 bonusCells=[];
 const cells=[...cwMap.entries()];
 for(const c of finals[cwKey][0]){
  const choices=cells.filter(([k,v])=>v.char===c&&!bonusCells.includes(k));
  if(!choices.length)throw Error(cwKey+' '+c);
  const [k]=choices.find(([k])=>!cwStart.has(k))||choices[0];
  bonusCells.push(k);cwInputs.get(k).parentElement.classList.add('bonus-cell');
 }
 bonusCells.sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
 if(bonusCells.map(k=>cwMap.get(k).char).join('')===finals[cwKey][0])bonusCells.reverse();
 $('bonusAnswer').value=info.won?finals[cwKey][0]:'';
 $('bonusAnswer').maxLength=bonusCells.length;
 $('bonusQuestion').textContent=finals[cwKey][1];
 $('bonusResult').textContent=info.won?finals[cwKey][2]:'';
 $('bonusAnswer').disabled=$('bonusCheck').disabled=info.won;
 $('cwHelp').textContent={start:'Підказка показує перемішані літери, а потім відкриває по одній літері.',middle:'Підказка спочатку вказує кількість голосних, потім відкриває одну літеру на слово.',expert:'Без підказок. Правильність перевіряйте кнопками після введення.'}[level.value];
}
function refreshBonus(solved){
 const complete=solved.every(Boolean);
 $('cwNext').textContent=complete?'До загадки ↓':'Наступне слово';
 $('bonusForm').hidden=!complete;
 $('bonusLetters').textContent=bonusCells.map(k=>complete?letter(k):'•').join(' ');
 $('bonusIntro').textContent=complete?'Переставте літери й дайте відповідь.':'Розгадайте всі слова. Літери з позначених клітинок утворять фінальну загадку.';
 $('cwHint').hidden=level.value==='expert';
 const n=info.steps[cwActive]||0;
 $('cwHint').disabled=(level.value==='middle'&&n>=2)||solved[cwActive];
 $('cwHint').textContent=level.value==='middle'&&n>=2?'Підказки використано':n?'Відкрити літеру':'Підказка';
}
$('bonusForm').onsubmit=e=>{
 e.preventDefault();
 if(clean($('bonusAnswer').value)!==finals[cwKey][0]){$('bonusResult').textContent='Переставте літери й спробуйте ще раз.';return}
 info.won=true;$('bonusAnswer').disabled=$('bonusCheck').disabled=true;
 $('bonusResult').textContent='Правильно! '+finals[cwKey][2];
};
level.onchange=()=>{renderCrossword()};
$('cwEntry').onsubmit=e=>{
 e.preventDefault();
 const input=$('cwWhole'),w=cwWords[cwActive],value=clean(input.value);
 if(!input.value.trim())return checkWord();
 if(value.length!==w.w.length)return notify(cwFeedback,'Потрібно літер - '+w.w.length+'. Зараз введено - '+value.length+'.');
 const keys=wordKeys(w);
 if(keys.some((k,i)=>letter(k)!==value[i]&&cwMap.get(k).wordIndices.some(j=>j!==cwActive&&isSolved(cwWords[j]))))
 return notify(cwFeedback,'Одна з літер суперечить уже розгаданому слову на перетині. Перевірте відповідь.','error');
 keys.forEach((k,i)=>cwInputs.get(k).value=value[i]);
 saveCrossword();checkWord();input.value='';
};
$('cwNext').onclick=()=>{
 for(let i=1;i<=cwWords.length;i++){
 const n=(cwActive+i)%cwWords.length;
 if(!isSolved(cwWords[n])){pickWord(n);$('cwWhole').focus();return}
 }
 $('bonusForm').scrollIntoView({block:'center'});
};
  function buildModel(key) {
    const words = CROSSWORDS[key].map(w => ({ ...w }));
    const map = new Map();
    const starts = new Set();
    for (const w of words) {
      starts.add(`${w.r},${w.c}`);
      for (let i = 0; i < w.w.length; i++) {
        const row = w.r + (w.d === "d" ? i : 0);
        const col = w.c + (w.d === "a" ? i : 0);
        const k = `${row},${col}`;
        if (!map.has(k)) map.set(k, { row, col, char: w.w[i], wordIndices: [] });
        if (map.get(k).char !== w.w[i]) throw Error("Неправильний перетин: " + k);
        map.get(k).wordIndices.push(words.indexOf(w));
      }
    }
    const sortedStarts = [...starts].map(key => key.split(",").map(Number)).sort((a,b) => a[0]-b[0] || a[1]-b[1]);
    const numbers = new Map(sortedStarts.map(([r,c],i) => [`${r},${c}`, i+1]));
    words.forEach(w => w.number = numbers.get(`${w.r},${w.c}`));
    return { words, map, numbers };
  }
  function wordKeys(w) {
    return [...w.w].map((_, i) => `${w.r + (w.d==="d" ? i : 0)},${w.c + (w.d==="a" ? i : 0)}`);
  }
  function letter(k) { return clean(cwInputs.get(k)?.value).slice(0,1); }
  function isSolved(w) { return wordKeys(w).every((k,i) => letter(k) === w.w[i]); }
  function notify(el, message, mood="") {
    el.textContent = message;
    el.className = "game-feedback" + (mood ? " is-"+mood : "");
  }
  function saveCrossword() {
    if (!cwWords) return;
    saved.set(key(), { letters: Object.fromEntries([...cwInputs].map(([k,v]) => [k,v.value])), hints: cwHints });

  }
  function showClues() {
    for (const [direction,target] of [["a",$("cluesAcross")],["d",$("cluesDown")]]) {
      target.replaceChildren();
      cwWords.forEach((word,i) => {
        if (word.d !== direction) return;
        const btn = document.createElement("button");
        btn.type="button";
        btn.className="clue-button";
        btn.dataset.word=String(i);
        const n=document.createElement("span");
        n.textContent=String(word.number);
        const label=document.createElement("div");
        label.textContent=word.q;
        btn.append(n,label);
        btn.addEventListener("click", () => pickWord(i,true));
        target.append(btn);
      });
    }
  }
  function repaint() {
    const word=cwWords[cwActive];
    const activeCells = new Set(wordKeys(word));
    const solved = cwWords.map(isSolved);
    for (const [k,input] of cwInputs) {
      const parent=input.parentElement;
      parent.classList.toggle("is-word",activeCells.has(k));
      parent.classList.toggle("is-correct",level.value!=="expert"&&cwMap.get(k).wordIndices.some(i=>solved[i]) && letter(k)===cwMap.get(k).char);
    }
    document.querySelectorAll(".clue-button").forEach(btn => {
      const i=Number(btn.dataset.word);
      btn.classList.toggle("is-active",i===cwActive);
      btn.setAttribute("aria-pressed",String(i===cwActive));
      btn.classList.toggle("is-solved",level.value!=="expert"&&solved[i]);
    });
    $("cwDirection").textContent=word.number+(word.d==="a"?" → Горизонтально":" ↓ Вертикально")+" · "+word.w.length+" "+(word.w.length>=2&&word.w.length<=4?"літери":"літер");
    $("cwSelected").textContent=word.q;
    const count=solved.filter(Boolean).length;
    $("cwProgress").textContent=`${count} із ${cwWords.length} слів`;
    $("cwHints").textContent=`Підказок: ${cwHints}`;
    refreshBonus(solved);
    if (count===cwWords.length) notify(cwFeedback,`Кросворд розгадано! Усі ${count} слів правильні. Використано підказок: ${cwHints}.`,"success");
  }
  function pickWord(index,shouldFocus=false) {
    $('cwWhole').value='';cwActive=index;
    const view=cwGrid.parentElement;
    const cells=wordKeys(cwWords[index]).map(k=>cwInputs.get(k).parentElement.getBoundingClientRect());
    const bounds=view.getBoundingClientRect(),first=cells[0],last=cells.at(-1);
    if(first.left<bounds.left||last.right>bounds.right)
      view.scrollLeft+=first.left-bounds.left-Math.max(3,(view.clientWidth-last.right+first.left)/2);
    if(first.top<bounds.top||last.bottom>bounds.bottom)
      view.scrollTop+=first.top-bounds.top-Math.max(3,(view.clientHeight-last.bottom+first.top)/2);
    repaint();
    notify(cwFeedback,'');
    if (shouldFocus) {
      const keys=wordKeys(cwWords[cwActive]);
      const target=keys.find(k=>!letter(k)) || keys[0];
      document.querySelector('.crossword-layout').scrollIntoView({block:'start',behavior:'instant'});
      if(matchMedia('(max-width:760px)').matches)$('cwWhole').focus({preventScroll:true});
      else cwInputs.get(target)?.focus({preventScroll:true});
    }
  }
  function clearErrors() {
    cwGrid.querySelectorAll(".is-error").forEach(el=>el.classList.remove("is-error"));
  }
  function renderCrossword() {
    cwGrid.parentElement.scrollTo(0,0);
    const model=buildModel(cwKey);
    cwWords=model.words; cwMap=model.map; cwStart=model.numbers; cwInputs=new Map();
    const state=saved.get(key()) || {letters:{},hints:0};
    cwHints=state.hints;
    const cells=[...cwMap.values()];
    const rows=Math.max(...cells.map(v=>v.row))+1;
    const cols=Math.max(...cells.map(v=>v.col))+1;
    cwGrid.style.setProperty("--rows",rows);
    cwGrid.style.setProperty("--cols",cols);
    cwGrid.replaceChildren();
    for(let r=0;r<rows;r++) for(let c=0;c<cols;c++) {
      const k=`${r},${c}`;
      const wrapper=document.createElement("div");
      wrapper.className="crossword-cell";
      if(!cwMap.has(k)){wrapper.classList.add("is-empty");wrapper.setAttribute("aria-hidden","true");}
      else {
        const cell=cwMap.get(k);
        const input=document.createElement("input");
        input.type="text";input.maxLength=1;input.autocomplete="off";
        input.setAttribute("autocapitalize","characters");
        input.setAttribute("spellcheck","false");
        input.setAttribute("aria-label",`Літера, рядок ${r+1}, стовпець ${c+1}`);
        input.dataset.key=k;
        input.value=clean(state.letters[k]).slice(0,1);
        if(cwStart.has(k)){
          const s=document.createElement("span");
          s.className="cell-number";s.textContent=String(cwStart.get(k));
          wrapper.append(s);
        }
        wrapper.append(input);cwInputs.set(k,input);
      }
      cwGrid.append(wrapper);
    }
    prepareBonus();$('cwWhole').value='';cwActive=0;
    showClues();
    repaint();
    notify(cwFeedback,'');
  }
  function focusedWordPosition(key) {
    return wordKeys(cwWords[cwActive]).indexOf(key);
  }
  function navigateWithinWord(key,step) {
    const keys=wordKeys(cwWords[cwActive]);
    const index=keys.indexOf(key);
    if(index>=0 && index+step>=0 && index+step<keys.length) cwInputs.get(keys[index+step])?.focus();
  }
  cwGrid.addEventListener("click",event=>{
    const input=event.target.closest("input[data-key]");
    if(!input)return;
    const associated=cwMap.get(input.dataset.key).wordIndices;
    const next=associated.includes(cwActive) && associated.length>1 ? associated.find(i=>i!==cwActive) : associated[0];
    pickWord(next,false);
  });
  cwGrid.addEventListener("input",event=>{
    const input=event.target;
    if(!input.matches("input[data-key]"))return;
    if(!cwMap.get(input.dataset.key).wordIndices.includes(cwActive))pickWord(cwMap.get(input.dataset.key).wordIndices[0]);
    $('cwWhole').value='';
    const normalized=clean(input.value).slice(0,1);
    input.value=normalized;
    clearErrors();
    repaint();
    saveCrossword();
    if(normalized) navigateWithinWord(input.dataset.key,1);
  });
  cwGrid.addEventListener("keydown",event=>{
    const input=event.target;
    if(!input.matches("input[data-key]"))return;
    if(event.key==="Enter"){event.preventDefault();checkWord();return;}
    if(event.key==="Backspace"){
      event.preventDefault();
      if(input.value){input.value="";clearErrors();repaint();}
      else {
        navigateWithinWord(input.dataset.key,-1);
        const focused=document.activeElement;
        if(focused instanceof HTMLInputElement && focused!==input){focused.value="";clearErrors();repaint();}
      }
      saveCrossword();
      return;
    }
    const dir={"ArrowUp":[-1,0,"d"],"ArrowDown":[1,0,"d"],"ArrowLeft":[0,-1,"a"],"ArrowRight":[0,1,"a"]}[event.key];
    if(!dir)return;
    event.preventDefault();
    const [r,c]=input.dataset.key.split(",").map(Number);
    const k=`${r+dir[0]},${c+dir[1]}`;
    if(!cwInputs.has(k))return;
    const match=cwMap.get(k).wordIndices.find(i=>cwWords[i].d===dir[2]);
    if(match!==undefined) pickWord(match,false);
    cwInputs.get(k).focus();
  });
  function checkWord() {
    clearErrors();
    const w=cwWords[cwActive],keys=wordKeys(w);
    if(isSolved(w)){notify(cwFeedback,`Правильно: ${w.w}. ${w.e}`,"success");}
    else {
      keys.forEach((k,i)=>{if(letter(k) && letter(k)!==w.w[i])cwInputs.get(k).parentElement.classList.add("is-error");});
      notify(cwFeedback,"У цьому слові ще є пропуски або помилки. Перевірте клітинки й спробуйте знову.","error");
    }
    repaint();
    if(isSolved(w))notify(cwFeedback,"Правильно! "+w.w+". "+w.e,"success");
  }

  $("cwCheckAll").addEventListener("click",()=>{
    clearErrors();
    let good=0;
    cwWords.forEach(w=>{
      if(isSolved(w))good++;
      else wordKeys(w).forEach((k,i)=>{
        if(letter(k) && letter(k)!==w.w[i])cwInputs.get(k).parentElement.classList.add("is-error");
      });
    });
    repaint();
    if(good!==cwWords.length)notify(cwFeedback,`Правильно заповнено ${good} із ${cwWords.length} слів. Неправильні літери позначено; пропуски залишаються порожніми.`,"error");
  });
  $("cwHint").addEventListener("click",()=>{
    const w=cwWords[cwActive],keys=wordKeys(w);
    const i=keys.findIndex((k,j)=>letter(k)!==w.w[j]);
    if(i<0){notify(cwFeedback,"Це слово вже розгадано правильно.","success");return;}
    const n=info.steps[cwActive]||0;
    info.steps[cwActive]=n+1;
    if(!n){
      cwHints++;saveCrossword();repaint();
      const mixed=[...w.w].sort((a,b)=>a.localeCompare(b,'uk')).join(' · ');
      notify(cwFeedback,level.value==='start'?'Літери в абетковому порядку - '+mixed:'Кількість голосних у слові - '+[...w.w].filter(c=>'АЕЄИІЇОУЮЯ'.includes(c)).length+'.');
      return;
    }
    const input=cwInputs.get(keys[i]);input.value=w.w[i];
    cwHints++;clearErrors();repaint();saveCrossword();
    notify(cwFeedback,`Відкрито одну літеру у слові №${w.number}. Спробуйте продовжити самостійно.`);
    if(!matchMedia('(max-width:760px)').matches)input.focus();
  });
  $("cwReset").addEventListener("click",()=>{
    saved.delete(key());states.delete(key());renderCrossword();
  });
  cwSelect.addEventListener("change",()=>{
    saveCrossword();cwKey=cwSelect.value;renderCrossword();
  });


const task=Number(new URLSearchParams(location.search).get('task'));
if(new URLSearchParams(location.search).has('task')&&Number.isInteger(task)&&task>=0&&task<cwSelect.options.length){
 cwSelect.selectedIndex=task;cwKey=cwSelect.value;
 window.addEventListener('load',()=>{const el=$('crosswordTitle');el.style.scrollMarginTop='126px';el.scrollIntoView({block:'start'})});
}
renderCrossword();
})();
