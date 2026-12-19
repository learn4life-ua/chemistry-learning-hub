(() => {
'use strict';
const cards=[...document.querySelectorAll('.life-everyday-cases article.life-card')];
const groups=[...document.querySelectorAll('.everyday-case-group')];
const filters=[...document.querySelectorAll('[data-filter]')];
const completed=LifeStudy.restore('everyday',cards.map(c=>c.querySelector('form').dataset.case));
const count=document.getElementById('everyday-count');
const progress=document.getElementById('everyday-completed');
const reset=document.getElementById('everyday-reset');
function updateProgress(){LifeStudy.save('everyday',completed);LifeStudy.mark(cards,completed);progress.textContent='Виконано '+completed.size+' із '+cards.length;reset.hidden=completed.size===0&&!document.querySelector('.everyday-quiz input:checked');}
filters.forEach(btn=>btn.addEventListener('click',()=>{const tag=btn.dataset.filter;filters.forEach(item=>item.setAttribute('aria-pressed',String(item===btn)));let visible=0;cards.forEach(card=>{const show=tag==='all'||card.dataset.topics.split(' ').includes(tag);card.hidden=!show;if(show)visible++;});groups.forEach(group=>{group.hidden=!group.querySelector('article.life-card:not([hidden])');});count.textContent='Показано '+visible+' із '+cards.length+' кейсів';}));
document.querySelectorAll('.everyday-quiz').forEach(form=>{
 const output=form.querySelector('.everyday-feedback');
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
reset.addEventListener('click',()=>{completed.clear();document.querySelectorAll('.everyday-quiz').forEach(form=>{form.reset();form.querySelector('.everyday-feedback').hidden=true;});updateProgress();});

function setPhoto(node,tile,label){node.dataset.tile=String(tile);node.style.backgroundPosition=(tile%4*100/3)+'% '+Math.floor(tile/4)*50+'%';node.setAttribute('aria-label',label);}
document.querySelectorAll('[data-everyday-model]').forEach(model=>{
const idx=Number(model.dataset.everydayModel),control=model.querySelector('select,input[type=range]'),result=model.querySelector('.everyday-model-result');
const render=()=>{const n=Number(control.value);
const labels=[['Шари олії та води відокремлені','Великі краплі олії після струшування','Дрібнодисперсна емульсія з ПАР'],['Дві світлі скибки яблука','Ліва скибка починає темніти, права світліша','Ліва скибка помітно темніша за праву','Ліва скибка сильно потемніла, права світліша'],['Проба соди з водою без помітних бульбашок','Помітні бульбашки в пробі соди з кислим компонентом','Помітні бульбашки в зволоженому розпушувачі']];
setPhoto(model.querySelector('.everyday-state-photo'),idx*4+n,labels[idx][n]);
if(idx===0){model.querySelector('.everyday-bar i').style.width=[8,35,88][n]+'%';result.textContent=['Шари олії та води відокремлені.','Після струшування утворюються краплі, але без ПАР вони швидше зливаються.','ПАР допомагають стабілізувати дрібні краплі олії у воді.'][n];}
else if(idx===1){model.querySelector('output').textContent=['Початок','Ранній етап','Пізніший етап','Триваліший контакт'][n];model.querySelector('[data-sample="untreated"]').style.backgroundColor=['#f7e9b5','#e9ce91','#c49c63','#906128'][n];model.querySelector('[data-sample="lemon"]').style.backgroundColor=['#f7e9b5','#f5e3ad','#efdba0','#e3c78b'][n];result.textContent=['На початку обидві скибки світлі.','Починаються реакції окиснення; кисле середовище може їх уповільнювати.','Необроблена скибка у моделі темніє помітніше.','Лимонний сік може уповільнити, але не гарантує повного припинення потемніння.'][n];}
else{model.querySelector('.everyday-bar i').style.width=[6,75,75][n]+'%';result.textContent=['До нагрівання без кислого компонента помітне виділення CO₂ не очікується.','Сода реагує з кислотою з виділенням CO₂.','Розпушувач містить соду й кислотні компоненти. За відповідних умов утворюється CO₂.'][n];}};
control.addEventListener('input',render);control.addEventListener('change',render);render();
});
updateProgress();
})();