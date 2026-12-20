(() => {
'use strict';
const tabs = [...document.querySelectorAll('.safe-tabs a')];
const panels = [...document.querySelectorAll('.safe-panel')];
const nav = document.querySelector('.safe-tabs');
const keys = tabs.map(t => t.hash.slice(1));
nav.setAttribute('role','tablist');
function activate(id, update=false, focus=false) {
  if (!keys.includes(id)) id = keys[0];
  tabs.forEach(t => {
    const active = t.hash === '#'+id;
    t.setAttribute('role','tab');
    t.setAttribute('aria-selected', String(active));
    t.setAttribute('aria-controls', t.hash.slice(1));
    t.tabIndex = active ? 0 : -1;
    if(active && focus) t.focus();
  });
  panels.forEach(p => {p.setAttribute('role','tabpanel'); p.hidden = p.id !== id;});
  if(update && location.hash !== '#'+id) history.replaceState(null,'','#'+id);
}
tabs.forEach((t,i) => {
  t.addEventListener('click',e => {e.preventDefault();activate(keys[i],true);});
  t.addEventListener('keydown',e => {
    let next;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i+1)%tabs.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i+tabs.length-1)%tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length-1;
    else return;
    e.preventDefault();activate(keys[next],true,true);
  });
});
activate(location.hash.slice(1));
addEventListener('hashchange',()=>activate(location.hash.slice(1)));
document.querySelector('.safe-hero-link').addEventListener('click',e => {e.preventDefault();activate('rules',true);nav.scrollIntoView({block:'start',behavior:'smooth'});});
const filters=[...document.querySelectorAll('.safe-filters button')];
const cards=[...document.querySelectorAll('.safe-ghs-card')];
function filter(value) {
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===value)));
 let count=0;
 cards.forEach(card=>{card.hidden=value!=='all'&&!card.dataset.category.split(' ').includes(value);if(!card.hidden)count++;});
 document.querySelector('.safe-filter-status').textContent='Показано '+count+' з 9 піктограм';
}
filters.forEach(b=>b.addEventListener('click',()=>filter(b.dataset.filter)));
filter('all');
const parts=[["Назва продукту","Визначає, з якою саме речовиною або сумішшю ти працюєш."],["Піктограма GHS","Знак GHS05 вказує на корозійні властивості або небезпеку тяжких ушкоджень шкіри чи очей."],["Небезпека","Це сигнальне слово для серйознішої категорії небезпеки. У регламенті України друге сигнальне слово - «Увага». Якщо є «Небезпека», «Увага» не зазначають."],["H314","Спричиняє тяжкі опіки шкіри та пошкодження очей (формулювання H314 за українським регламентом)."],["P280","Позначає запобіжні заходи: відповідні захисні рукавички, одяг, захист очей та/або обличчя згідно з етикеткою."]];
document.querySelectorAll('.label-part').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.label-part').forEach(item=>item.setAttribute('aria-pressed',String(item===b)));
  const [title,txt]=parts[Number(b.dataset.part)];
  document.getElementById('label-title').textContent=title;
  document.getElementById('label-text').textContent=txt;
}));
const questions=[["Перед дослідом ти помітив тріснуту пробірку. Що робити?",["Працювати обережно","Відкласти пробірку та повідомити викладача","Заклеїти тріщину клейкою стрічкою","Нагріти її, щоб перевірити міцність"],1,"Пошкоджений скляний посуд не використовують: він може зруйнуватися під час роботи."],["Яке правило правильне під час дозволеного розведення концентрованої кислоти?",["Додавати воду до кислоти","Змішувати в закритому посуді","Додавати кислоту до води повільно, під наглядом викладача","Підігріти кислоту перед змішуванням"],2,"Розведення супроводжується виділенням тепла. Правильний порядок і контроль викладача зменшують ризик розбризкування."],["На етикетці є GHS05. Що він повідомляє?",["Можлива корозія металів або тяжкі ушкодження шкіри й очей","Продукт безпечний для шкіри","Речовина є газом під тиском","Продукт обов’язково легкозаймистий"],0,"GHS05 позначає одну або кілька корозійних небезпек. Деталі перевіряють за H-фразами та SDS."],["Де знайти, які саме рукавички потрібні для певного засобу захисту рослин?",["За кольором упаковки","За ціною продукту","У рекламі засобу","На етикетці та в розділі 8 паспорта безпечності"],3,"Матеріал рукавичок та інші засоби захисту залежать від конкретного продукту й умов роботи."],["На лабораторному обладнанні є жовтий трикутник із символом гарячої поверхні. Що він означає?",["Місце зберігання аптечки","Попередження про небезпеку опіку","Обов’язок мити руки","Заборона евакуації"],1,"Жовтий трикутник ISO 7010 попереджає про небезпеку; W017 - гаряча поверхня."],["Реактив потрапив в очі. Яка перша дія?",["Терти очі серветкою","Чекати завершення досліду","Негайно промивати чистою водою, повідомити викладача й звернутися по медичну допомогу","Закапати нейтралізувальний розчин"],2,"Не зволікай із промиванням і терміновою медичною допомогою. Самостійно нейтралізувати речовину в оці не можна."],["Що робити, якщо кислота або луг спричинили хімічний опік шкіри?",["Повідомити викладача, припинити контакт і почати промивання для більшості речовин за SDS; викликати 103","Використати інший реактив для нейтралізації","Нанести крем і продовжити роботу","Витерти шкіру сухою серветкою та нічого не робити"],0,"Самостійна нейтралізація може погіршити травму. Враховуй спеціальні вказівки для речовини, особливо якщо вона реагує з водою."],["Як діяти з побутовим дезінфекційним засобом?",["Змішати його з іншим очищувачем","Орієнтуватися лише на запах","Перелити в пляшку з-під напою","Використовувати за етикеткою та не змішувати з іншими засобами"],3,"Змішування засобів може утворити небезпечні пари. Дотримуйся етикетки та правил захисту."],["На тарі залишків засобу є GHS09. Що робити з відходами?",["Розбавити й вилити в раковину","Зібрати за інструкцією та передати у визначену ємність","Вилити на ґрунт","Викинути разом із будь-яким сміттям"],1,"GHS09 означає небезпеку для водного середовища. З відходами поводяться за інструкцією та паспортом безпечності."],["Під час досліду на робочому столі почалася пожежа. Як діяти?",["Залити невідоме займання водою","Самостійно змішати реактиви для гасіння","Відійти, попередити викладача та виконувати вказівки евакуації; за пожежі 101 або 112","Продовжувати дослід"],2,"Не наражай себе на небезпеку. Гасіння здійснюють підготовлені особи відповідним засобом."]];
let step=0,score=0;
const host=document.getElementById('quiz-content');
function el(tag,cls,value){const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e;}
function render(){
 host.replaceChildren();
 if(step===questions.length){
  const title=el('h3',null,'Результат');title.tabIndex=-1;
  host.append(title,el('p','quiz-score',score+' / '+questions.length),
    el('p',null,score===questions.length?'Усі відповіді правильні. Продовжуй дотримуватися правил під час навчальних дослідів.':'Переглянь правила та пояснення і спробуй ще раз. Тест не замінює інструктаж.'));
  const restart=el('button','safe-primary','Пройти ще раз');restart.type='button';
  restart.addEventListener('click',()=>{step=0;score=0;render();host.querySelector('h3')?.focus();});
  host.append(restart);title.focus();return;
 }
 const [question,answers,correct,why]=questions[step];
 const meta=el('div','quiz-meta');const points=el('span',null,'Бали: '+score);
 meta.append(el('span',null,'Питання '+(step+1)+' з '+questions.length),points);
 const progress=el('progress');progress.max=questions.length;progress.value=step;progress.setAttribute('aria-label','Прогрес тесту');
 const heading=el('h3',null,question);heading.tabIndex=-1;
 const options=el('div','quiz-options');
 const feedback=el('div','quiz-feedback');feedback.hidden=true;feedback.setAttribute('role','status');
 const next=el('button','safe-primary',step===questions.length-1?'Результат →':'Далі →');next.type='button';next.hidden=true;
 let answered=false;
 answers.forEach((answer,i)=>{
  const b=el('button','quiz-option',answer);b.type='button';
  b.addEventListener('click',()=>{
   if(answered)return;answered=true;
   if(i===correct)score++;
   points.textContent='Бали: '+score;progress.value=step+1;
   [...options.children].forEach((opt,j)=>{
    opt.disabled=true;
    if(j===correct){opt.classList.add('is-correct');opt.textContent='✓ '+answers[j];}
    if(j===i&&i!==correct){opt.classList.add('is-wrong');opt.textContent='✕ '+answers[j];}
   });
   feedback.textContent=(i===correct?'Правильно! ':'Не зовсім. ')+why;feedback.hidden=false;next.hidden=false;next.focus();
  });
  options.append(b);
 });
 next.addEventListener('click',()=>{step++;render();if(step<questions.length)host.querySelector('h3').focus();});
 host.append(meta,progress,heading,options,feedback,next);
}
render();
})();