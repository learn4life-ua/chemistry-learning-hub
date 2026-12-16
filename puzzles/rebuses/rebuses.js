(()=>{
"use strict";
const terms=[{"word":"ОСАД","hint":"Тверда речовина, що виділяється з розчину.","fact":"ОСА + Д = ОСАД. Осад - тверда фаза, яка може утворитися під час хімічної реакції в розчині."},{"word":"СПЛАВ","hint":"Матеріал із металевими властивостями, що містить кілька хімічних елементів.","fact":"С + ПЛАВКИ без двох останніх літер КИ = СПЛАВ. Сплави - матеріали, що містять щонайменше один метал і мають металеві властивості."},{"word":"ЛАКМУС","hint":"Кислотно-основний індикатор.","fact":"ЛАК + М + ВУСА без першої літери В та останньої А = ЛАКМУС. Лакмус змінює забарвлення залежно від кислотності середовища."},{"word":"МОЛЕКУЛА","hint":"Частинка речовини, утворена атомами, сполученими хімічними зв’язками.","fact":"МОЛ + Е + КУЛА = МОЛЕКУЛА. Наприклад, у молекулі води H₂O два атоми Гідрогену й один атом Оксигену."},{"word":"КИСЛОТА","hint":"За теорією Брьонстеда - речовина, здатна віддавати протон.","fact":"КИ + С + ЛО + ТА = КИСЛОТА. У воді кислота передає протон молекулі води, утворюючи йон H₃O⁺."},{"word":"РЕАКЦІЯ","hint":"Процес перетворення одних речовин на інші.","fact":"Музична нота РЕ + АКЦІЯ = РЕАКЦІЯ. Під час хімічної реакції з реагентів утворюються продукти реакції."},
{"word":"АТОМ","hint":"Електронейтральна частинка з ядром та електронами.","fact":"А + ТОМ = АТОМ. Ядро атома містить протони, а навколо ядра перебувають електрони."},
{"word":"СОДА","hint":"Харчову назву цієї солі часто бачимо в рецептах випічки.","fact":"У слові СОВА замінюємо В на Д. Харчова сода - натрій гідрогенкарбонат NaHCO₃."},
{"word":"ЙОН","hint":"Частинка з додатним або від’ємним електричним зарядом.","fact":"Й + ОН = ЙОН. Якщо атом втрачає електрон, він стає позитивно зарядженим йоном."},
{"word":"ГАЗ","hint":"Так називають речовину в стані, у якому вона легко стискається й не має сталої форми чи об’єму.","fact":"ВАЗА без останньої А дає ВАЗ. Заміна В на Г дає ГАЗ. Газ заповнює весь доступний об’єм посудини."},
{"word":"КОЛБА","hint":"Лабораторна посудина з широкою нижньою частиною та вузькою шийкою.","fact":"КОЛ + БА = КОЛБА. У конічній колбі зручно перемішувати розчини круговими рухами."},
{"word":"МЕТАЛ","hint":"До цієї групи належать залізо, мідь і алюміній.","fact":"МЕ + ТАЛ = МЕТАЛ. Наприклад, мідь добре проводить електричний струм, тому з неї виготовляють дроти."}];
const root=document.getElementById("rebusTaskGrid");
const progress=document.getElementById("rebusesProgress");
const completion=document.getElementById("rebusesCompletion");
// Keep answers and task links tied to the original IDs regardless of display order.
const entries=[];
root.querySelectorAll("[data-rebus-index]").forEach(card=>{entries[Number(card.dataset.rebusIndex)]=card;});
const normalize=s=>String(s||"").toLocaleUpperCase("uk-UA").replace(/[^А-ЯІЇЄҐ]/g,"");
const state=terms.map(()=>({answer:"",solved:false,hint:""}));
const clues=[
 "Назвіть смугасту комаху трьома літерами й додайте Д.",
 "Почніть із С. Від назви одягу для плавання відкиньте дві останні літери.",
 "Назвіть покриття для нігтів. Додайте М, а зі слова ВУСА візьміть лише дві середні літери.",
 "Від слова МОЛОТОК відкиньте чотири останні літери. Додайте Е. У слові КУЛЯ замініть Я на А.",
 "Від слова КИТ відкиньте останню літеру. Додайте С, перші дві літери слова ЛОТО й закінчення ТА.",
 "Прочитайте назву ноти, а потім слово на ціннику. Поєднайте їх без пробілу."
,"До А додайте назву окремої книги багатотомного видання.",
"Назвіть нічного птаха й замініть третю літеру.",
"Відкиньте дві перші літери слова СЛОН. Перед рештою поставте Й.",
"Від назви посудини для квітів відкиньте останню літеру й замініть першу.",
"Від слова КОЛОС відкиньте дві останні літери й додайте БА.",
"Від слова МЕД відкиньте Д, а від слова ТАЛОН - ОН. Поєднайте частини."];
function repaint(i){
 const card=entries[i],s=state[i],term=terms[i];
 const input=card.querySelector("[data-rebus-input]");
 const stateLabel=card.querySelector("[data-rebus-state]");
 const hint=card.querySelector("[data-rebus-hint]");
 const feedback=card.querySelector("[data-rebus-feedback]");
 if(input.value!==s.answer)input.value=s.answer;
 input.disabled=s.solved;
 card.querySelector('[data-action="check"]').disabled=s.solved;
 for(const button of card.querySelectorAll('[data-action="hint"],[data-action="chem"]')){
  button.disabled=s.solved;
  button.setAttribute("aria-pressed",String(!s.solved && button.dataset.action===s.hint));
 }
 card.classList.toggle("is-solved",s.solved);
 stateLabel.textContent=s.solved?"Правильно":"Не розгадано";
 hint.hidden=!s.hint||s.solved;
 if(s.hint)hint.textContent=s.hint==="hint"?clues[i]:term.hint;
 if(s.solved){
  feedback.textContent="Правильно: "+term.word+". "+term.fact;
  feedback.className="rebus-task-feedback is-success";
 }
}
function updateProgress(){
 const count=state.filter(item=>item.solved).length;
 progress.textContent="Розгадано: "+count+" із "+terms.length;
 completion.hidden=count!==terms.length;
}
function check(i){
 const card=entries[i],s=state[i],term=terms[i];
 if(s.solved)return;
 s.answer=normalize(card.querySelector("[data-rebus-input]").value).slice(0,term.word.length);
 const feedback=card.querySelector("[data-rebus-feedback]");
 if(s.answer===term.word){
  s.solved=true;
  repaint(i);
  updateProgress();
 }else{
  feedback.textContent=s.answer?"Спробуйте ще раз. «Малюнок» допоможе скласти слово, а «Хімія» нагадає його значення.":"Спочатку введіть слово.";
  feedback.className="rebus-task-feedback is-error";
 }

}
root.addEventListener("input",e=>{
 const input=e.target.closest("[data-rebus-input]");if(!input)return;
 const card=input.closest("[data-rebus-index]");if(!card)return;
 const i=Number(card.dataset.rebusIndex);if(!Number.isInteger(i)||state[i].solved)return;
 state[i].answer=normalize(input.value).slice(0,terms[i].word.length);
 input.value=state[i].answer;
 const feedback=card.querySelector("[data-rebus-feedback]");
 feedback.textContent="Відгадайте слово за малюнком.";
 feedback.className="rebus-task-feedback";

});
root.addEventListener("keydown",e=>{
 if(e.key!=="Enter"||!e.target.matches("[data-rebus-input]"))return;
 e.preventDefault();
 check(Number(e.target.closest("[data-rebus-index]").dataset.rebusIndex));
});
root.addEventListener("click",e=>{
 const button=e.target.closest("button[data-action]");if(!button)return;
 const card=button.closest("[data-rebus-index]");if(!card)return;
 const i=Number(card.dataset.rebusIndex);
 if(button.dataset.action==="check")check(i);
 if(["hint","chem"].includes(button.dataset.action)&&!state[i].solved){
  state[i].hint=state[i].hint===button.dataset.action?"":button.dataset.action;repaint(i);
 }
});
document.getElementById("rebusesReset").addEventListener("click",()=>{
 if(!window.confirm("Скинути відповіді до всіх 12 ребусів?"))return;
 state.forEach((s,i)=>{
  s.answer="";s.solved=false;s.hint="";
  const feedback=entries[i].querySelector("[data-rebus-feedback]");
  feedback.textContent="Відгадайте слово за малюнком.";
  feedback.className="rebus-task-feedback";
  repaint(i);
 });
 updateProgress();
});
const task=Number(new URLSearchParams(location.search).get('task'));
if(new URLSearchParams(location.search).has('task')&&Number.isInteger(task)&&task>=0&&task<entries.length){

 window.addEventListener('load',()=>{const el=entries[task];el.style.scrollMarginTop='126px';el.scrollIntoView({block:'start'})});
}state.forEach((_,i)=>repaint(i));updateProgress();
})();
