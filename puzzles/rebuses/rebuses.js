(()=>{
"use strict";
const terms=[{"word":"ОСАД","hint":"Тверда речовина, що виділяється з розчину.","fact":"ОСА + Д = ОСАД. Осад - тверда фаза, яка може утворитися під час хімічної реакції в розчині."},{"word":"СПЛАВ","hint":"Матеріал із металевими властивостями, що містить кілька хімічних елементів.","fact":"С + ПЛАВКИ без двох останніх літер КИ = СПЛАВ. Сплави - матеріали, що містять щонайменше один метал і мають металеві властивості."},{"word":"ЛАКМУС","hint":"Кислотно-основний індикатор.","fact":"ЛАК + М + ВУСА без першої літери В та останньої А = ЛАКМУС. Лакмус змінює забарвлення залежно від кислотності середовища."},{"word":"МОЛЕКУЛА","hint":"Частинка речовини, утворена атомами, сполученими хімічними зв’язками.","fact":"МОЛОТОК без чотирьох останніх літер - МОЛ; + Е; КУЛЯ із заміною Я на А - КУЛА. Разом: МОЛЕКУЛА."},{"word":"КИСЛОТА","hint":"За теорією Брьонстеда - речовина, здатна віддавати протон.","fact":"КИТ без останньої Т = КИ; + С; ЛОТО без останніх ТО = ЛО; + ТА = КИСЛОТА."},{"word":"РЕАКЦІЯ","hint":"Процес перетворення одних речовин на інші.","fact":"Музична нота РЕ + АКЦІЯ = РЕАКЦІЯ. Під час хімічної реакції з реагентів утворюються продукти реакції."}];
const root=document.getElementById("rebusTaskGrid");
const progress=document.getElementById("rebusesProgress");
const completion=document.getElementById("rebusesCompletion");
const entries=[...root.querySelectorAll("[data-rebus-index]")];
const normalize=s=>String(s||"").toLocaleUpperCase("uk-UA").replace(/[^А-ЯІЇЄҐ]/g,"");
const state=terms.map(()=>({answer:"",solved:false,hint:false}));
const clues=['Шукайте ознаку реакції в розчині.','Пригадайте, що спільного у бронзи та латуні.','Це помічник у визначенні кислотності.','Шукайте частинку речовини.','Пригадайте речовини в лимонному соку.','Згадайте перетворення речовин.'];
function repaint(i){
 const card=entries[i],s=state[i],term=terms[i];
 const input=card.querySelector("[data-rebus-input]");
 const stateLabel=card.querySelector("[data-rebus-state]");
 const hint=card.querySelector("[data-rebus-hint]");
 const feedback=card.querySelector("[data-rebus-feedback]");
 if(input.value!==s.answer)input.value=s.answer;
 input.disabled=s.solved;
 card.querySelector('[data-action="check"]').disabled=s.solved;
 card.querySelector('[data-action="hint"]').disabled=s.solved||s.hint>=2;
 card.classList.toggle("is-solved",s.solved);
 stateLabel.textContent=s.solved?"Правильно":"Не розгадано";
 hint.hidden=!s.hint||s.solved;
 if(s.hint)hint.textContent=s.hint===1?clues[i]:term.hint;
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
  feedback.textContent=s.answer?"Поки що неправильно. Перевірте написання або скористайтеся підказкою.":"Спочатку введіть слово.";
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
 if(button.dataset.action==="hint"&&!state[i].solved){
  state[i].hint++;repaint(i);
 }
});
document.getElementById("rebusesReset").addEventListener("click",()=>{
 if(!window.confirm("Скинути відповіді до всіх шести ребусів?"))return;
 state.forEach((s,i)=>{
  s.answer="";s.solved=false;s.hint=false;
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