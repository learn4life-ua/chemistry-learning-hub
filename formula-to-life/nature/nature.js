(() => {
'use strict';
const cards=[...document.querySelectorAll('.life-nature-cases article.life-card')];
const groups=[...document.querySelectorAll('.nature-case-group')];
const filters=[...document.querySelectorAll('[data-filter]')];
const completed=LifeStudy.restore('nature',cards.map(c=>c.querySelector('form').dataset.case));
const count=document.getElementById('nature-count');
const progress=document.getElementById('nature-completed');
const reset=document.getElementById('nature-reset');
function updateProgress(){LifeStudy.save('nature',completed);LifeStudy.mark(cards,completed);progress.textContent='Виконано '+completed.size+' із '+cards.length;reset.hidden=completed.size===0&&!document.querySelector('.nature-quiz input:checked');}
filters.forEach(btn=>btn.addEventListener('click',()=>{const tag=btn.dataset.filter;filters.forEach(item=>item.setAttribute('aria-pressed',String(item===btn)));let visible=0;cards.forEach(card=>{const show=tag==='all'||card.dataset.topics.split(' ').includes(tag);card.hidden=!show;if(show)visible++;});groups.forEach(group=>{group.hidden=!group.querySelector('article.life-card:not([hidden])');});count.textContent='Показано '+visible+' із '+cards.length+' кейсів';}));
document.querySelectorAll('.nature-quiz').forEach(form=>{
 const output=form.querySelector('.nature-feedback');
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
reset.addEventListener('click',()=>{completed.clear();document.querySelectorAll('.nature-quiz').forEach(form=>{form.reset();form.querySelector('.nature-feedback').hidden=true;});updateProgress();});
function setPhoto(node,tile,label){node.dataset.tile=String(tile);node.style.backgroundPosition=(tile%4*100/3)+'% '+Math.floor(tile/4)*50+'%';node.setAttribute('aria-label',label);}
const levels=['Низький','Помірний','Підвищений','Високий'];
document.querySelectorAll('[data-model]').forEach(model=>{
 const range=model.querySelector('input[type=range]'),out=model.querySelector('output'),result=model.querySelector('.nature-model-result');
 function render(){
  const n=Number(range.value);
  if(model.dataset.model==='hardness'){
   out.textContent=levels[n];
   setPhoto(model.querySelector('.nature-state-photo'),8+n,['Контрольна проба зліва, піна в обох пробах приблизно однакова','Контрольна проба зліва; у дослідній справа трохи менше піни','Контрольна проба зліва; у дослідній справа значно менше піни та мильний осад','Контрольна проба зліва; у дослідній справа майже немає піни, помітний осад'][n]);
   model.querySelector('.variable').style.width=[90,66,39,16][n]+'%';
   model.querySelector('.nature-residue').style.width=[0,25,58,88][n]+'%';
   result.textContent=['Дві проби демонструють подібне піноутворення.','У дослідній пробі піни трохи менше.','Піни значно менше, з’являється більше мильного осаду.','Умовно висока жорсткість: мало піни та помітний мильний осад.'][n];
  } else if(model.dataset.model==='ph'){
   out.textContent=String(n).replace('.',',');
   const panel=model.querySelector('.nature-ph-visual');
   panel.dataset.phKind=n<7?'acid':n===7?'neutral':'alkaline';
   panel.querySelector('[data-ph-value]').textContent=out.textContent;
   panel.querySelector('[data-ph-label]').textContent=n<7?'Кисле середовище':n===7?'Нейтральне середовище':'Лужне середовище';
   model.querySelector('.nature-ph-scale span').style.left=(n/14*100)+'%';
   result.textContent=n<7?'Кисле середовище. pH впливає на доступність поживних елементів, але не визначає родючість самостійно.':n===7?'Нейтральне середовище за стандартною умовою шкали pH.':'Лужне середовище. Доступність елементів залежить від властивостей ґрунту й виду рослини.';
  } else {
   out.textContent=['Низьке','Помірне','Підвищене','Надмірне'][n];
   model.querySelectorAll('[data-pond-level]').forEach(img=>{img.hidden=Number(img.dataset.pondLevel)!==n;});
   model.querySelector('.algae-bar').style.width=[18,40,72,96][n]+'%';
   model.querySelector('.oxygen-bar').style.width=[95,78,42,15][n]+'%';
   result.textContent=['Відносно невеликий розвиток водоростей.','Помірне надходження поживних речовин.','Накопичення органіки може збільшити споживання кисню при її розкладанні.','Умовний сценарій дефіциту кисню після розкладання великої кількості органічної речовини.'][n];
  }
 }
 range.addEventListener('input',render);render();
});
updateProgress();
})();