'use strict';
const key='nmk-first-year-workbook-v1';
const status=document.getElementById('wb-status');
const fields=[...document.querySelectorAll('textarea[id]')];
let saved={};let writable=true;
try{
  const data=JSON.parse(localStorage.getItem(key) || '{}');
  if(data && typeof data==='object' && !Array.isArray(data)) saved=data;
}catch{}
for(const field of fields){
  if(typeof saved[field.id]==='string')field.value=saved[field.id];
  field.addEventListener('input',store);
}
function signal(text){status.textContent=text;}
function store(silent=false){
  const data=Object.fromEntries(fields.filter(f=>f.value).map(f=>[f.id,f.value]));
  try{
    if(Object.keys(data).length) localStorage.setItem(key,JSON.stringify(data));
    else localStorage.removeItem(key);
    if(silent!==true) signal('Запис залишився лише в цьому браузері.');
  }catch{
    writable=false;
    signal('Браузер не дозволив зберегти записи. Збережіть PDF, перш ніж закрити сторінку.');
  }
}
for(const b of document.querySelectorAll('[data-clear]'))b.addEventListener('click',()=>{
  if(!confirm('Очистити лише цю роботу на цьому пристрої?'))return;
  for(const f of document.getElementById(b.dataset.clear).querySelectorAll('textarea'))f.value='';
  store(true);
  if(writable)signal('Цю роботу очищено.');
});
document.getElementById('clearAll').addEventListener('click',()=>{
  if(!confirm('Очистити всі записи цього зошита на цьому пристрої?'))return;
  for(const f of fields) f.value='';
  store(true);
  if(writable)signal('Усі записи цього зошита очищено.');
});
function copyForPrint(){for(const f of fields) f.nextElementSibling.textContent=f.value;}
const works=[...document.querySelectorAll('details.work')];
function openLinkedWork(){
  const target=works.find(w=>'#'+w.id===location.hash);
  if(target){target.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}
}
addEventListener('hashchange',openLinkedWork);
openLinkedWork();
let printState=null;
addEventListener('beforeprint',()=>{
  if(!printState)printState=works.map(w=>w.open);
  for(const w of works)w.open=true;
  copyForPrint();
});
function endPrint(){
  if(printState){works.forEach((w,i)=>w.open=printState[i]);printState=null;}
  document.body.classList.remove('print-work');
  for(const p of document.querySelectorAll('.print-selected'))p.classList.remove('print-selected');
}
addEventListener('afterprint',endPrint);
for(const b of document.querySelectorAll('[data-print]'))b.addEventListener('click',()=>{
  const p=document.getElementById(b.dataset.print);
  endPrint();p.classList.add('print-selected');document.body.classList.add('print-work');
  copyForPrint();window.print();endPrint();
});
