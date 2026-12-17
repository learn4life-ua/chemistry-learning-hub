(()=>{
"use strict";
const $=id=>document.getElementById(id);
const PICTURES=[
  {
    "word": "КОЛБА",
    "image": "generated/01_flask.webp",
    "alt": "Конічна скляна лабораторна посудина з невеликою кількістю синьої рідини на світлому тлі.",
    "extras": "РІТ",
    "prompt": "Як називається лабораторний посуд на малюнку?",
    "hint": "Скляна посудина з вузькою шийкою і широкою нижньою частиною.",
    "fact": "Колба - лабораторна посудина для змішування, нагрівання та інших операцій із речовинами. На малюнку зображена конічна колба."
  },
  {
    "word": "КОРОЗІЯ",
    "image": "generated/02_corrosion.webp",
    "alt": "Іржавий залізний цвях із шорсткою рудо-коричневою поверхнею на світлому тлі.",
    "extras": "МЛТ",
    "prompt": "Який процес відбувається з металом?",
    "hint": "Руйнування металу через взаємодію із середовищем.",
    "fact": "Корозія - руйнування матеріалів унаслідок хімічної або електрохімічної взаємодії із середовищем. Іржавіння заліза - поширений приклад."
  },
  {
    "word": "МІДЬ",
    "image": "generated/03_copper.webp",
    "alt": "Моток неізольованого мідного дроту червонуватого металевого кольору.",
    "extras": "РОА",
    "prompt": "Який метал представлений на зображенні?",
    "hint": "Цей метал добре проводить електричний струм і має характерний червонуватий колір.",
    "fact": "Мідь - проста речовина елемента Купрум (Cu), пластичний метал із високою електро- й теплопровідністю."
  },
  {
    "word": "КРИСТАЛ",
    "image": "generated/04_crystal.webp",
    "alt": "Природний фіолетовий аметист із виразними гострими гранями на світлому тлі.",
    "extras": "ЕНО",
    "prompt": "Як називається тверде тіло з упорядкованою внутрішньою будовою?",
    "hint": "Його частинки утворюють періодично впорядковану структуру.",
    "fact": "Кристал - тверде тіло з упорядкованою періодичною структурою. Впорядкованість внутрішньої будови часто виявляється у формі граней."
  },
  {
    "word": "ІНДИКАТОР",
    "image": "generated/05_indicator.webp",
    "alt": "Індикаторна смужка зі зміною кольору поруч із невеликою склянкою з розчином.",
    "extras": "ЬСЛ",
    "prompt": "Як називається засіб, що змінює забарвлення залежно від кислотності розчину?",
    "hint": "Його часто використовують для визначення реакції середовища.",
    "fact": "Кислотно-основні індикатори змінюють забарвлення залежно від pH середовища. Для вимірювань можуть використовувати універсальний індикаторний папір."
  },
  {
    "word": "ОСАД",
    "image": "generated/06_precipitate.webp",
    "alt": "Пробірка з жовтою нерозчинною речовиною на дні та частинками в рідині.",
    "extras": "ТКЛ",
    "prompt": "Що утворилося на дні посудини?",
    "hint": "Тверда фаза, яка виділилася з рідкого розчину.",
    "fact": "Осад - тверда речовина, що відокремлюється від розчину. Він може утворюватися, коли продукт реакції малорозчинний у воді."
  },
  {
    "word": "ГОРІННЯ",
    "image": "generated/07_combustion.webp",
    "alt": "Лабораторний газовий пальник із полум’ям, яке має блакитну основу та теплі верхні відтінки.",
    "extras": "КСА",
    "prompt": "Який хімічний процес ілюструє полум’я?",
    "hint": "Швидкий екзотермічний процес взаємодії з окисником.",
    "fact": "Горіння - екзотермічна реакція з окисником, що часто супроводжується виділенням світла і тепла."
  },

  {
    "word": "ЛІД",
    "image": "../four-pictures/images/water_ice.webp",
    "alt": "Прозорі кубики з краплинами на поверхні.",
    "extras": "ВСА",
    "prompt": "Як називається вода у цьому стані?",
    "clue": "Згадайте, що кладуть у напої для охолодження.",
    "hint": "Це тверда вода.",
    "fact": "Лід плаває у воді, оскільки його густина менша за густину рідкої води."
  },
  {
    "word": "ГРАФІТ",
    "image": "../four-pictures/images/carbon_graphite.webp",
    "alt": "Темно-сірий стрижень із легким блиском.",
    "extras": "ЛЕК",
    "prompt": "Яку форму вуглецю використовують у стрижнях простих олівців?",
    "clue": "Пригадайте, що залишає темний слід на папері.",
    "hint": "Атоми Карбону в цій речовині утворюють шари, які легко зсуваються.",
    "fact": "У графіті шари атомів утримуються разом відносно слабко. Під час письма дрібні частинки залишаються на папері."
  },
  {
    "word": "СІЛЬ",
    "image": "../four-pictures/images/salt_shaker.webp",
    "alt": "Прозора посудина з білими кристалами й отворами у кришці.",
    "extras": "АКТ",
    "prompt": "Яка приправа в цій посудині?",
    "clue": "Зверніть увагу на кришку.",
    "hint": "Основний компонент цієї приправи - натрій хлорид.",
    "fact": "Кристал натрій хлориду складається з йонів Na⁺ і Cl⁻. У водному розчині ці йони рухаються й переносять електричний заряд."
  },
  {
    "word": "ІРЖА",
    "image": "../four-pictures/images/iron_rust.webp",
    "alt": "Металевий болт із рудим нальотом.",
    "extras": "ЗЛО",
    "prompt": "Як називається наліт на поверхні металу?",
    "clue": "Потрібна назва продукту, а не процесу.",
    "hint": "Цей рудий наліт виникає на залізі за участю води й кисню.",
    "fact": "Іржа містить кілька сполук Феруму. Вона пориста, тому вода й кисень можуть проникати до металу під нею."
  },
  {
    "word": "АЛМАЗ",
    "image": "../four-pictures/images/carbon_diamond.webp",
    "alt": "Прозорий огранований кристал.",
    "extras": "КІР",
    "prompt": "Яка природна форма вуглецю зображена на малюнку?",
    "clue": "Цей матеріал здатний подряпати скло.",
    "hint": "Огранований ювелірний камінь із цієї речовини називають діамантом.",
    "fact": "В алмазі кожен атом Карбону сполучений із чотирма сусідами. Просторова будова кристала пояснює його високу твердість."
  }

];
const normal=value=>String(value||"").toLocaleUpperCase("uk-UA").replace(/[^А-ЯІЇЄҐ]/g,"");
const TILE_COUNT=9;
const solvedLabel=count=>count===0?'Відгадано без відкриття плиток':
 'Відгадано за '+count+(count===1?' плитку':count<=4?' плитки':' плиток');
const games=[0,2,3].map(extra=>({
 extra, answers:PICTURES.map(()=>''), hints:PICTURES.map(()=>0), solved:new Set(),
 opened:PICTURES.map(()=>new Set()),solvedAt:PICTURES.map(()=>null),banks:PICTURES.map(()=>null)
}));
const firstTaskKey='hub-picture-first-task';
function previousFirst(){
 try{const value=sessionStorage.getItem(firstTaskKey);return value===null?null:Number(value)}catch{return null}
}
function shuffleTasks(avoidFirst){
 const order=PICTURES.map((_,id)=>id);
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [order[i],order[j]]=[order[j],order[i]];
 }
 if(order.length>1&&order[0]===avoidFirst){
  const i=1+Math.floor(Math.random()*(order.length-1));
  [order[0],order[i]]=[order[i],order[0]];
 }
 try{sessionStorage.setItem(firstTaskKey,String(order[0]))}catch{}
 return order;
}
let order=shuffleTasks(previousFirst());
let game=games[0],{answers,hints,solved,opened}=game,index=order[0];
const taskPosition=()=>order.indexOf(index);
function reshuffle(){
 order=shuffleTasks(index);
 index=order[0];
 render();
}
const signs=[
 'Вузька шийка переходить у широку конічну частину з пласким дном.',
 'Рудий наліт і шорстка поверхня цвяха свідчать про руйнування металу. Запитання стосується процесу.',
 'Дріт має характерний червонуватий металевий блиск. Самого кольору для точного визначення металу замало.',
 'На аметисті видно плоскі грані, які сходяться під певними кутами.',
 'Смужка змінила колір після контакту з розчином. За цією ознакою оцінюють кислотність.',
 'У рідині видно тверді частинки. Частина з них уже зібралася на дні пробірки.',
 'Полум’я над пальником свідчить про реакцію палива з киснем повітря.',
 'Прозорі кубики з краплями на поверхні показують воду під час танення.',
 'Темно-сірий стрижень і згадка про олівець указують на м’яку форму вуглецю.',
 'Отвори в кришці сільнички допомагають упізнати приправу. Самого вигляду кристалів для визначення складу недостатньо.',
 'Тут запитують про рудий наліт на болті. Корозією називають процес його утворення.',
 'Огранований прозорий камінь і згадка про вуглець допомагають відрізнити алмаз від скла.'
];
function explain(){
 notify('','success');
 const title=document.createElement('strong'),detail=document.createElement('p'),fact=document.createElement('p');
 title.textContent='Правильно! '+PICTURES[index].word+(solved.size===PICTURES.length?' · Рівень завершено!':'');
 detail.textContent=signs[index];fact.textContent=PICTURES[index].fact;
 feedback.replaceChildren(title,detail,fact);
}

let bank=[];
const input=$("pictureAnswer"), feedback=$("picFeedback"), art=$("pictureArt");
const notify=(message,mood="")=>{feedback.textContent=message;feedback.className="game-feedback"+(mood?" is-"+mood:"");};
const clues=['Зверніть увагу на форму посудини.','Пригадайте, як час змінює поверхню металу.','Цей матеріал часто є всередині кабелів.','Придивіться до граней.','Згадайте, як досліджують pH.','Що опустилося на дно?','Зверніть увагу на виділення енергії.'];
clues.push(...PICTURES.slice(7).map(p=>p.clue));
const messageHome=feedback.parentElement;
const narrow=matchMedia('(max-width: 700px)');
function placeFact(){
 const mobileFact=narrow.matches&&solved.has(index);
 (mobileFact?art.parentElement:messageHome).append(feedback);
}
narrow.addEventListener('change',placeFact);

function paintTiles(img){
 const id=index,seen=opened[id],done=solved.has(id);
 const label=$('tileLabel'),button=$('allTiles');
 button.onclick=null;
 const update=()=>{
  const visible=done||seen.size===TILE_COUNT;
  label.textContent=done?solvedLabel(game.solvedAt[id]):'Відкрито плиток: '+seen.size+' із '+TILE_COUNT;
  button.hidden=visible;
  img.alt=visible?PICTURES[id].alt:'Ілюстрація до завдання '+(order.indexOf(id)+1)+'. Відкрито фрагментів: '+seen.size;
 };
 update();
 if(done||seen.size===TILE_COUNT)return;
 const grid=document.createElement('div');
 grid.className='tileCover';
 grid.setAttribute('role','group');grid.setAttribute('aria-label','Оберіть фрагмент');
 for(let k=0;k<TILE_COUNT;k++){
  const b=document.createElement('button');
  b.type='button';b.textContent=k+1;
  b.setAttribute('aria-label','Відкрити фрагмент '+(k+1)+', рядок '+(1+Math.floor(k/3))+', стовпець '+(1+k%3));
  b.disabled=seen.has(k);
  b.onclick=()=>{
   const keyboard=document.activeElement===b&&b.matches(':focus-visible');
   seen.add(k);b.disabled=true;update();
   if(keyboard)([...grid.children].slice(k+1).find(x=>!x.disabled)||grid.querySelector('button:enabled')||input).focus({preventScroll:true});
  };
  grid.append(b);
 }
 art.append(grid);
 button.onclick=()=>{
  for(const b of grid.children){seen.add(Number(b.textContent)-1);b.disabled=true}
  update();
 };
}
function shuffle(item,previous=[]){
 const pool=[...new Set([...item.extras,...'АБВГДЕЖЗИІКЛМНОПРСТУФХЦЧШЮЯ'].filter(c=>!item.word.includes(c)))];
 const letters=[...item.word,...pool.slice(0,game.extra)];
 const invalid=()=>letters.join('')===previous.join('')||letters.join('').includes(item.word);
 for(let n=0;n<20;n++){
  for(let i=letters.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [letters[i],letters[j]]=[letters[j],letters[i]];
  }
  if(!invalid())return letters;
 }
 for(let i=0;i<letters.length;i++){
  letters.push(letters.shift());if(!invalid())break;
 }
 return letters;
}
document.querySelectorAll('[name=picLevel]').forEach((radio,i)=>radio.onchange=()=>{
 game=games[i];({answers,hints,solved,opened}=game);render();
});
$('mixAgain').onclick=()=>{
 game.banks[index]=shuffle(PICTURES[index],bank);
 buildLetters();renderAnswer();
};
function buildLetters(){
 const item=PICTURES[index];
 bank=game.banks[index]??=shuffle(item);
 $('mixAgain').hidden=solved.has(index);
 $('mixInfo').textContent=solved.has(index)?'Слово складено':game.extra?'Зайвих літер у наборі - '+game.extra:'Використайте всі літери';
const area=$("pictureLetters");area.replaceChildren();
 for(const c of bank){
  const button=document.createElement("button");button.type="button";button.textContent=c;button.dataset.letter=c;
  button.setAttribute("aria-label","Додати літеру "+c);
  button.addEventListener("click",()=>{
   if(solved.has(index)||answers[index].length>=item.word.length)return;
   answers[index]+=c;renderAnswer();notify("Складіть слово та натисніть «Перевірити».");
  });
  area.append(button);
 }

}
function renderNavigation(){
 const node=$("pictureSteps");node.replaceChildren();
 order.forEach((i,position)=>{
  const button=document.createElement("button");button.type="button";button.className="picture-step";
  button.textContent=String(position+1);button.setAttribute("aria-label",`Перейти до завдання ${position+1}${solved.has(i)?", виконано":""}`);
  button.classList.toggle("is-current",i===index);button.classList.toggle("is-complete",solved.has(i));
  if(i===index)button.setAttribute("aria-current","step");
  button.addEventListener("click",()=>{index=i;render();});
  node.append(button);
 });
}
function renderAnswer(){
 const item=PICTURES[index],word=answers[index],done=solved.has(index);
 if(input.value!==word)input.value=word;
 const slots=$("pictureSlots");slots.replaceChildren();
 for(let i=0;i<item.word.length;i++){
  const span=document.createElement("span");span.textContent=word[i]||"";
  span.classList.toggle("is-filled",Boolean(word[i]));slots.append(span);
 }
 const counts=new Map();for(const letter of word)counts.set(letter,(counts.get(letter)||0)+1);
 for(const btn of $("pictureLetters").children){
  const c=btn.dataset.letter;
  if((counts.get(c)||0)>0){btn.disabled=true;counts.set(c,counts.get(c)-1);}
  else btn.disabled=done||word.length>=item.word.length;
 }
 input.disabled=done;$("picCheck").disabled=done;
 $("picErase").disabled=done||!word;
 $("picHint").disabled=done||hints[index]>=3;
}
function render(){
 const item=PICTURES[index];
 art.replaceChildren();const img=document.createElement("img");
 img.src=item.image;img.alt=item.alt;img.width=1200;img.height=900;
 img.loading="eager";img.decoding="async";img.className="picture-art-image";
 img.addEventListener("error",()=>{if(art.firstChild!==img)return;const message=document.createElement("p");message.className="picture-image-fallback";message.textContent="Не вдалося завантажити зображення. Оновіть сторінку, щоб спробувати ще раз.";art.replaceChildren(message);$('allTiles').hidden=true;if(!solved.has(index))$('tileLabel').textContent='Скористайтеся текстовою підказкою.';});
 art.append(img);paintTiles(img);
 $("picturePrompt").textContent=item.prompt;
 $("picProgress").textContent=`Завдання ${taskPosition()+1} із ${PICTURES.length}`;
 $("picScore").textContent=`Розгадано: ${solved.size} із ${PICTURES.length}`;
 input.maxLength=item.word.length;
 buildLetters();
 $("picNext").hidden=false;
 $("picNext").textContent=taskPosition()===order.length-1?"До першого завдання →":"Наступне завдання →";
 renderNavigation();renderAnswer();placeFact();
 $('replayTiles').hidden=solved.size!==PICTURES.length;
 if(solved.has(index))explain();
 else if(hints[index]===1)notify(clues[index]);else if(hints[index]===2)notify("Підказка: "+item.hint);
 else if(hints[index]===3)notify("Першу літеру відкрито. Продовжуйте розгадування.");
 else notify("Відкрийте будь-яку плитку. Складіть слово з літер або введіть його з клавіатури.");
}
input.addEventListener("input",()=>{
 if(solved.has(index))return;
 answers[index]=normal(input.value).slice(0,PICTURES[index].word.length);
 renderAnswer();
});
input.addEventListener("keydown",event=>{if(event.key==="Enter"){$("picCheck").click();}});
$("picErase").addEventListener("click",()=>{
 if(solved.has(index))return;
 answers[index]=answers[index].slice(0,-1);renderAnswer();
});
$("picHint").addEventListener("click",()=>{
 if(solved.has(index)||hints[index]>=3)return;
 const item=PICTURES[index];hints[index]++;
 if(hints[index]===1)notify(clues[index]);else if(hints[index]===2)notify("Підказка: "+item.hint);
 else {
  answers[index]=item.word[0]+answers[index].slice(1);
  notify("Першу літеру відкрито. Продовжуйте розгадування.");
 }
 renderAnswer();
});
$("picCheck").addEventListener("click",()=>{
 if(solved.has(index))return;
 const item=PICTURES[index];
 if(answers[index]===item.word){
  game.solvedAt[index]=opened[index].size;
  solved.add(index);render();
  if(narrow.matches)art.scrollIntoView({block:'start',behavior:'instant'});
 }else{
  notify(`Перевірте літери. ${opened[index].size<TILE_COUNT?'Відкрийте ще один фрагмент.':hints[index]<3?'Скористайтеся підказкою.':'Зверніть увагу на формулювання запитання.'}`,"error");
 }
});
$("picNext").addEventListener("click",()=>{index=order[(taskPosition()+1)%order.length];render();});
$('shuffleTasks').onclick=reshuffle;
$('replayTiles').onclick=()=>{
  game.banks.fill(null);solved.clear();answers.fill('');hints.fill(0);game.solvedAt.fill(null);opened.forEach(s=>s.clear());reshuffle();
  art.scrollIntoView({block:'center'});
 };
const task=Number(new URLSearchParams(location.search).get('task'));
if(new URLSearchParams(location.search).has('task')&&Number.isInteger(task)&&task>=0&&task<PICTURES.length){
 index=task;
 window.addEventListener('load',()=>{const el=$('pictureTitle');el.style.scrollMarginTop='126px';el.scrollIntoView({block:'start'})});
}render();
})();