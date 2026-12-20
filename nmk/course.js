'use strict';
const buttons=[...document.querySelectorAll('[data-filter]')];
const lessons=[...document.querySelectorAll('.lesson')];
const modules=[...document.querySelectorAll('.module')];
let activeKind="all";
const search=document.getElementById("lessonSearch");
function filter(kind){
  activeKind=kind;
  const q=(search.value || "").trim().toLocaleLowerCase("uk");
  let visible=0;
  for(const lesson of lessons){
    lesson.hidden=(kind!=='all' && lesson.dataset.type!==kind) || (q && !lesson.querySelector('summary').textContent.toLocaleLowerCase('uk').includes(q) && lesson.id.slice(1)!==q);
    if(!lesson.hidden) visible++;
  }
  for(const module of modules) module.hidden=!module.querySelector('.lesson:not([hidden])');
  for(const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.filter===kind));
  document.getElementById('result').textContent='Показано занять: '+visible;
}
for(const button of buttons) button.addEventListener('click',()=>filter(button.dataset.filter));
function showAnchor(){
  const id=location.hash.slice(1);
  if(!/^z(?:[1-9]|1\d|2[0-7])$/.test(id))return;
  search.value="";
  filter('all');
  const lesson=document.getElementById(id);
  if(lesson){lesson.open=true;lesson.scrollIntoView({block:'start'});}
}
addEventListener('hashchange',showAnchor);
showAnchor();

search.addEventListener('input',()=>filter(activeKind));
