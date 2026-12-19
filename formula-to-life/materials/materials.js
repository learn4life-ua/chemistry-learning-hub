(() => {
'use strict';
const cards=[...document.querySelectorAll('.life-materials-cases article.life-card')];
const groups=[...document.querySelectorAll('.materials-case-group')];
const filters=[...document.querySelectorAll('[data-filter]')];
const completed=new Set();
const count=document.getElementById('materials-count');
const progress=document.getElementById('materials-completed');
const reset=document.getElementById('materials-reset');
function updateProgress(){progress.textContent='Виконано '+completed.size+' із '+cards.length;reset.hidden=completed.size===0&&!document.querySelector('.materials-quiz input:checked');}
filters.forEach(btn=>btn.addEventListener('click',()=>{const tag=btn.dataset.filter;filters.forEach(item=>item.setAttribute('aria-pressed',String(item===btn)));let visible=0;cards.forEach(card=>{const show=tag==='all'||card.dataset.topics.split(' ').includes(tag);card.hidden=!show;if(show)visible++;});groups.forEach(group=>{group.hidden=!group.querySelector('article.life-card:not([hidden])');});count.textContent='Показано '+visible+' із '+cards.length+' кейсів';}));
document.querySelectorAll('.materials-quiz').forEach(form=>{
 const output=form.querySelector('.materials-feedback');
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
reset.addEventListener('click',()=>{completed.clear();document.querySelectorAll('.materials-quiz').forEach(form=>{form.reset();form.querySelector('.materials-feedback').hidden=true;});updateProgress();});

document.querySelectorAll('[data-material-model]').forEach(model=>{
const select=model.querySelector('select'),out=model.querySelector('output');
function render(){out.textContent=select.value;}
select.addEventListener('change',render);render();
});
updateProgress();
})();