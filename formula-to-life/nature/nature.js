(() => {
'use strict';
const cards=[...document.querySelectorAll('.life-nature-cases > article')];
const filters=[...document.querySelectorAll('[data-filter]')];
const completed=new Set();
const count=document.getElementById('nature-count');
const progress=document.getElementById('nature-completed');
const reset=document.getElementById('nature-reset');
function updateProgress(){progress.textContent='Виконано '+completed.size+' із '+cards.length;reset.hidden=completed.size===0&&!document.querySelector('.nature-quiz input:checked');}
filters.forEach(btn=>btn.addEventListener('click',()=>{const tag=btn.dataset.filter;filters.forEach(item=>item.setAttribute('aria-pressed',String(item===btn)));let visible=0;cards.forEach(card=>{const show=tag==='all'||card.dataset.topics.split(' ').includes(tag);card.hidden=!show;if(show)visible++;});count.textContent='Показано '+visible+' із '+cards.length+' кейсів';}));
document.querySelectorAll('.nature-quiz').forEach(form=>{
 const output=form.querySelector('.nature-feedback');
 form.addEventListener('change',()=>{output.hidden=true;updateProgress();});
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const chosen=form.querySelector('input:checked');
  if(!chosen)return;
  const correct=chosen.value===form.dataset.correct;
  if(correct)completed.add(form.dataset.case);
  output.dataset.state=correct?'correct':'retry';
  output.textContent=correct?'Правильно. '+form.querySelector('template').content.textContent:'Поки що ні. Перечитай ситуацію та спробуй інший варіант.';
  output.hidden=false;
  updateProgress();
 });
});
reset.addEventListener('click',()=>{completed.clear();document.querySelectorAll('.nature-quiz').forEach(form=>{form.reset();form.querySelector('.nature-feedback').hidden=true;});updateProgress();});
const levels=['Низький','Помірний','Підвищений','Високий'];
document.querySelectorAll('[data-model]').forEach(model=>{
 const range=model.querySelector('input[type=range]'),out=model.querySelector('output'),result=model.querySelector('.nature-model-result');
 function render(){
  const n=Number(range.value);
  if(model.dataset.model==='hardness'){
   out.textContent=levels[n];
   model.querySelector('.variable').style.height=[33,24,14,6][n]+'%';
   model.querySelector('.nature-residue').style.height=[0,5,10,16][n]+'px';
   result.textContent=['Дві проби демонструють подібне піноутворення.','У дослідній пробі піни трохи менше.','Піни значно менше, з’являється більше мильного осаду.','Умовно висока жорсткість: мало піни та помітний мильний осад.'][n];
  } else if(model.dataset.model==='ph'){
   out.textContent=String(n).replace('.',',');
   model.querySelector('.nature-ph-scale span').style.left=(n/14*100)+'%';
   result.textContent=n<7?'Кисле середовище. pH впливає на доступність поживних елементів, але не визначає родючість самостійно.':n===7?'Нейтральне середовище за стандартною умовою шкали pH.':'Лужне середовище. Доступність елементів залежить від властивостей ґрунту й виду рослини.';
  } else {
   out.textContent=['Низьке','Помірне','Підвищене','Надмірне'][n];
   const water=model.querySelector('.nature-pond-water');
   water.style.background=['linear-gradient(#70c5df,#246f93)','linear-gradient(#58a8c4,#246f93)','linear-gradient(#88ac56,#497b58)','linear-gradient(#92a849,#536a38)'][n];
   const algae=model.querySelector('.nature-algae');algae.style.opacity=[.15,.38,.7,.93][n];algae.style.height=[10,24,42,65][n]+'%';
   model.querySelectorAll('.nature-fish i').forEach((fish,i)=>fish.style.opacity=i<[3,3,2,1][n]?1:.12);
   model.querySelector('.algae-bar').style.width=[18,40,72,96][n]+'%';
   model.querySelector('.oxygen-bar').style.width=[95,78,42,15][n]+'%';
   result.textContent=['Відносно невеликий розвиток водоростей.','Помірне надходження поживних речовин.','Накопичення органіки може збільшити споживання кисню при її розкладанні.','Умовний сценарій дефіциту кисню після розкладання великої кількості органічної речовини.'][n];
  }
 }
 range.addEventListener('input',render);render();
});
updateProgress();
})();