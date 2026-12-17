(()=>{
'use strict';
const $=id=>document.getElementById(id);
const lab=['ph','precipitation','reaction-signs','neutralization'];
const days=[
['Фіолетовий лакмусовий папір став червоним. Яке середовище у зразку?','Кисле|Лужне|Нейтральне','Згадайте дію лимонного соку.','У лузі лакмус синіє.','Лакмус показує характер середовища, але точного pH за ним не визначити.',0],
['Два прозорі розчини змішали. На дні з’явилася тверда речовина. Як її називають?','Осад|Розчинник|Пара','Зверніть увагу на агрегатний стан.','Ця речовина відділяється фільтруванням.','Дрібні частинки осаду спочатку можуть спричиняти помутніння.',1],
['Що виділяється, коли харчова сода взаємодіє з оцтом?','CO₂|O₂|H₂','Шукайте газ, який є і в газованій воді.','До його складу входить Карбон.','Бульбашки свідчать про виділення газу. Його склад встановлюють окремо.',2],
['Який метал осідає на залізі в розчині CuSO₄?','Мідь|Цинк|Срібло','Зверніть увагу на склад солі.','Йони Cu²⁺ приймають електрони.','Залізо переходить у розчин у вигляді Fe²⁺, а на поверхні з’являється мідь.',2],
['Який із цих розчинів має найбільшу кислотність?','pH 3|pH 7|pH 9','Порівняйте значення з сімкою.','Чим нижчий pH, тим кисліше середовище.','Різниця в одну одиницю pH відповідає десятикратній різниці активності йонів Гідрогену.',0],
['До 25 мл NaOH додали 25 мл HCl тієї самої молярної концентрації. Що залишилось у надлишку?','Жоден реагент|HCl|NaOH','Порівняйте кількості речовини.','Реагенти взаємодіють у співвідношенні 1 до 1.','За однакових об’ємів і концентрацій обидва реагенти витрачаються повністю.',3]
];

const links=['crosswords','pictures','four-pictures','rebuses','substance-code'];
if(location.hash==='#code')location.replace('substance-code/index.html');
$('randomGame').onclick=()=>{
 const n=Math.floor(Math.random()*links.length);
 location.href=links[n]+'/index.html?task='+Math.floor(Math.random()*[7,12,6,12,3][n]);
};
// One reasoning case in the existing rotation; the catalogue still has five formats.
const indicatorCase=[
 {evidence:'Спостереження: у зразку водного розчину фенолфталеїн залишився безбарвним.',
  question:'Що можна встановити за цим спостереженням?',
  options:['Даних ще недостатньо','Розчин точно кислий','Розчин точно нейтральний'],
  hints:['Один колір може відповідати різним значенням pH.','Фенолфталеїн безбарвний і в кислому, і в нейтральному середовищі.'],
  retry:'Однакове спостереження може мати кілька пояснень.'},
 {evidence:'Перший висновок: за кольором фенолфталеїну не можна визначити, чи зразок кислий, нейтральний або слабколужний.',
  question:'Що перевірите далі й навіщо?',
  options:['Виміряю pH окремої порції зразка, щоб визначити середовище','Додам ще фенолфталеїну, щоб визначити точний pH','Виміряю pH після додавання води, щоб визначити pH вихідного зразка'],
  hints:['Потрібне незалежне вимірювання, яке дасть числовий результат.','Вимірюйте pH вихідного зразка, не змінюючи його склад.'],
  retry:'Оберіть перевірку, яка дає нові дані про вихідний зразок.'}
];
const d=new Date();
const elapsed=(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,17))/86400000;
const count=days.length+1;
const dailyIndex=(elapsed%count+count)%count;
let index=dailyIndex, stage=0, tips=0, done=false;
function bringQuestionIntoView(){
 $('question').focus({preventScroll:true});
 $('play').scrollIntoView({block:'start'});
}
function render(moveFocus=true){
 const isCase=index===0, card=isCase?indicatorCase[stage]:null, day=isCase?null:days[index-1];
 $('play').hidden=false;
 $('daily').setAttribute('aria-expanded','true');
 $('tag').textContent=index===dailyIndex
   ? 'Справа дня · '+d.toLocaleDateString('uk-UA')+(isCase?' · '+(stage+1)+' із 2':'')
   : (isCase?'Хімічна справа · '+(stage+1)+' із 2':'Ще одна головоломка');
 $('question').textContent=isCase?card.question:day[0];
 $('caseEvidence').hidden=!isCase;
 $('caseEvidence').textContent=isCase?card.evidence:'';
 if(isCase)$('choices').setAttribute('aria-describedby','caseEvidence');
 else $('choices').removeAttribute('aria-describedby');
 const options=isCase?card.options:day[1].split('|'), start=Math.floor(Math.random()*options.length);
 $('choices').replaceChildren(...options.map((_,k)=>{
   const i=(start+k)%options.length;
   const label=document.createElement('label'), input=document.createElement('input');
   input.type='radio';input.name='choice';input.value=String(i);
   label.append(input,' '+options[i]);return label;
 }));
 tips=0;done=false;
 $('checkAnswer').disabled=$('clue').disabled=false;
 $('checkAnswer').textContent=isCase&&stage===0?'Перевірити висновок':'Перевірити';
 $('feedback').textContent='';$('feedback').className='game-feedback';
 $('labLink').hidden=$('followUp').hidden=true;
 if(moveFocus)bringQuestionIntoView();
}
$('daily').onclick=()=>{
 if($('play').hidden||index!==dailyIndex){index=dailyIndex;stage=0;render();}
 else bringQuestionIntoView();
};
$('another').onclick=()=>{index=(index+1)%count;stage=0;render();};
$('clue').onclick=()=>{
 const hints=index===0?indicatorCase[stage].hints:days[index-1].slice(2,4);
 $('feedback').className='game-feedback';
 $('feedback').textContent=hints[tips++];$('clue').disabled=tips===hints.length;
};
$('checkAnswer').onclick=()=>{
 if(done)return;
 const c=$('choices').querySelector(':checked');
 if(!c||c.value!=='0'){
   $('feedback').className='game-feedback';
   $('feedback').textContent=!c?'Оберіть відповідь.':index===0?indicatorCase[stage].retry:'Спробуйте ще раз або відкрийте підказку.';
   return;
 }
 if(index===0&&stage===0){stage=1;render();return;}
 done=true;
 const day=days[index-1];
 $('feedback').textContent=index===0
   ? 'Справу розкрито. У моделі pH-метр показав 6,0 за 25 °C: зразок кислий. Сам по собі безбарвний фенолфталеїн цього не доводив.'
   : 'Правильно! '+day[4];
 $('feedback').className='game-feedback is-success';
 $('clue').disabled=$('checkAnswer').disabled=true;
 for(const e of $('choices').querySelectorAll('input'))e.disabled=true;
 $('labLink').href='../virtual-lab/'+lab[index===0?0:day[5]]+'/index.html';
 $('labLink').hidden=$('followUp').hidden=false;
 $('labLink').focus({preventScroll:true});
};
})();
