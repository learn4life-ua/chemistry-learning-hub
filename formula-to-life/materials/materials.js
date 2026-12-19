(() => {
'use strict';
const cards=[...document.querySelectorAll('.life-materials-cases article.life-card')];
const groups=[...document.querySelectorAll('.materials-case-group')];
const filters=[...document.querySelectorAll('[data-filter]')];
const completed=LifeStudy.restore('materials',cards.map(c=>c.querySelector('form').dataset.case));
const count=document.getElementById('materials-count');
const progress=document.getElementById('materials-completed');
const reset=document.getElementById('materials-reset');
function updateProgress(){LifeStudy.save('materials',completed);LifeStudy.mark(cards,completed);progress.textContent='Виконано '+completed.size+' із '+cards.length;reset.hidden=completed.size===0&&!document.querySelector('.materials-quiz input:checked');}
filters.forEach(btn=>btn.addEventListener('click',()=>{const tag=btn.dataset.filter;filters.forEach(item=>item.setAttribute('aria-pressed',String(item===btn)));let visible=0;cards.forEach(card=>{const show=tag==='all'||card.dataset.topics.split(' ').includes(tag);card.hidden=!show;if(show)visible++;});groups.forEach(group=>{group.hidden=!group.querySelector('article.life-card:not([hidden])');});count.textContent='Показано '+visible+' із '+cards.length+' кейсів';}));
document.querySelectorAll('.materials-quiz').forEach(form=>{
 const output=form.querySelector('.materials-feedback');
 LifeStudy.shuffle(form);
 form.addEventListener('change',()=>{output.hidden=true;completed.delete(form.dataset.case);updateProgress();});
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const chosen=form.querySelector('input:checked');
  if(!chosen)return;
  const correct=chosen.value===form.dataset.correct;
  if(correct)completed.add(form.dataset.case);else completed.delete(form.dataset.case);
  output.dataset.state=correct?'correct':'retry';
  output.textContent=correct?'Правильно. '+form.querySelector('template').content.textContent:'Ще не зовсім. '+(chosen.dataset.hint||'Перечитай хімічне пояснення.')+' Спробуй ще раз.';
  output.hidden=false;
  updateProgress();
 });
});
reset.addEventListener('click',()=>{completed.clear();document.querySelectorAll('.materials-quiz').forEach(form=>{form.reset();form.querySelector('.materials-feedback').hidden=true;});updateProgress();});

function setPhoto(node,tile,label){node.dataset.tile=String(tile);node.style.backgroundPosition=(tile%4*100/3)+'% '+Math.floor(tile/4)*50+'%';node.setAttribute('aria-label',label);}
document.querySelectorAll('[data-material-model]').forEach((model,idx)=>{
const select=model.querySelector('select'),out=model.querySelector('output');
function render(){
const n=select.selectedIndex;out.textContent=select.value;
const img=model.querySelector('.materials-state-photo');
if(idx===0)setPhoto(img,n,['Екран смартфона та захисне скло','Мідні провідні доріжки плати','Полімерна ізоляція навколо мідного провідника','Мікросхема і напівпровідниковий кристал'][n]);
else if(idx===1)setPhoto(img,4+n,['Подряпане покриття без помітної іржі','Іржа вздовж подряпини у вологому середовищі з киснем','Вологе подряпане покриття без помітної іржі за обмеженого кисню','Неушкоджене покриття з краплями води'][n]);
else {const indicator=model.querySelector('.materials-battery-visual');indicator.dataset.aging=String(n);indicator.querySelector('[data-aging-condition]').textContent=select.options[n].textContent;indicator.querySelector('[data-aging-label]').textContent=['Повільніше старіння','Ризик прискореного старіння','Накопичене старіння'][n];}
}
select.addEventListener('change',render);render();
});
updateProgress();
})();