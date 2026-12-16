(()=>{
'use strict';
const $=id=>document.getElementById(id);
const lab=['ph','precipitation','reaction-signs','neutralization'];
const days=[
['Фіолетовий лакмусовий папір став червоним. Яке середовище у зразку?','Кисле|Лужне|Нейтральне','Згадайте дію лимонного соку.','У лузі лакмус синіє.','Лакмус показує характер середовища, але точного pH за ним не визначити.',0],
['Два прозорі розчини змішали. На дні з’явилася тверда речовина. Як її називають?','Осад|Розчинник|Пара','Зверніть увагу на агрегатний стан.','Ця речовина відділяється фільтруванням.','Дрібні частинки осаду спочатку можуть спричиняти помутніння.',1],
['Що виділяється, коли харчова сода взаємодіє з оцтом?','CO₂|O₂|H₂','Шукайте газ, який є і в газованій воді.','До його складу входить Карбон.','Бульбашки свідчать про виділення газу. Його склад встановлюють окремо.',2],
['Якого кольору буде фенолфталеїн у розчині HCl?','Безбарвний|Малиновий|Синій','Визначте середовище розчину.','Малинове забарвлення характерне для лужного середовища.','Безбарвний фенолфталеїн сам по собі не дозволяє відрізнити кислоту від нейтрального розчину.',3],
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
const d=new Date(),day=days[(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%days.length];
let tips=0;
$('daily').onclick=()=>{
 if($('play').hidden){
 $('play').hidden=false;
 $('tag').textContent='Головоломка дня · '+d.toLocaleDateString('uk-UA');
 $('question').textContent=day[0];
 const options=day[1].split('|'),start=Math.floor(Math.random()*options.length);
 $('choices').innerHTML=options.map((_,k)=>{const i=(start+k)%options.length;return '<label><input type="radio" name="choice" value="'+i+'"> '+options[i]+'</label>'}).join('');
 $('choices').setAttribute('aria-labelledby','question');
 }
 $('challenge').scrollIntoView({block:'start'});
};
$('clue').onclick=()=>{$('feedback').textContent=day[2+tips++];$('clue').disabled=tips===2};
$('checkAnswer').onclick=()=>{
 const c=$('choices').querySelector(':checked');
 if(!c||c.value!=='0'){$('feedback').textContent=c?'Спробуйте ще раз або відкрийте підказку.':'Оберіть відповідь.';return}
 $('feedback').textContent='Правильно! '+day[4];$('feedback').className='game-feedback is-success';
 $('clue').disabled=$('checkAnswer').disabled=true;
 for(const e of $('choices').querySelectorAll('input'))e.disabled=true;
 $('labLink').href='../virtual-lab/'+lab[day[5]]+'/index.html';$('labLink').hidden=false;
};
})();
