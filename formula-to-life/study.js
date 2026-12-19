(() => {
'use strict';
const namespace='clh:formula-to-life:v1:';
function read(key,fallback){try{const raw=localStorage.getItem(namespace+key);return raw===null?fallback:JSON.parse(raw)}catch{return fallback}}
function write(key,value){try{localStorage.setItem(namespace+key,JSON.stringify(value));}catch{}}
function restore(section,valid){const saved=read('completed:'+section,[]);return new Set(Array.isArray(saved)?saved.filter(id=>valid.includes(id)):[])}
function save(section,completed){write('completed:'+section,[...completed])}
function shuffle(form){
 const fieldset=form.querySelector('fieldset');if(!fieldset)return;
 const labels=[...fieldset.children].filter(el=>el.tagName==='LABEL'&&el.querySelector('input[type=radio]'));
 if(labels.length<2)return;
 const anchor=labels[labels.length-1].nextSibling;
 for(let i=labels.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[labels[i],labels[j]]=[labels[j],labels[i]];}
 labels.forEach(label=>fieldset.insertBefore(label,anchor));
}
function mark(cards,completed){
 cards.forEach(card=>{
 const id=card.querySelector('form[data-case]')?.dataset.case;
 if(!id)return;
 const meta=card.querySelector('.life-card-meta');if(!meta)return;
 let badge=meta.querySelector('.life-study-complete');
 if(!badge){badge=document.createElement('span');badge.className='life-study-complete';badge.textContent='✓ Виконано';meta.append(badge);}
 badge.hidden=!completed.has(id);
 });
}
function openTarget(){
 const raw=location.hash.slice(1);if(!raw)return;
 let id;try{id=decodeURIComponent(raw)}catch{return}
 const target=document.getElementById(id);if(!target)return;
 let details=target.closest('details');while(details){details.open=true;details=details.parentElement?.closest('details');}
 if(target.closest('article'))requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
}
window.LifeStudy={restore,save,shuffle,mark};
document.querySelectorAll('[data-study-note]').forEach(field=>{
 const key='note:'+field.dataset.studyNote;const saved=read(key,'');
 if(typeof saved==='string')field.value=saved.slice(0,900);
 field.addEventListener('input',()=>write(key,field.value.slice(0,900)));
});
document.querySelectorAll('[data-study-overview]').forEach(el=>{
 const saved=read('completed:'+el.dataset.studyOverview,[]),total=Number(el.dataset.total);
 const n=Array.isArray(saved)?Math.min(new Set(saved).size,total):0;
 el.textContent=n?'Виконано '+n+' із '+total:total+' кейсів';
});
window.addEventListener('hashchange',openTarget);
openTarget();
})();