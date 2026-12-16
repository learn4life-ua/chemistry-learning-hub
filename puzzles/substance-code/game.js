(()=>{
'use strict';
const $=id=>document.getElementById(id);
const lab=['ph','precipitation','reaction-signs','neutralization'];
const levels=[
[['HCl','NaCl','NaOH'],['Лакмус','Фенолфталеїн'],[[0,1,2],[3,3,4]],2,'Лакмус дає три різні результати.','Кислота забарвлює лакмус у червоний, луг у синій, нейтральний розчин залишає фіолетовим.',0],
[['NaCl','Na₂SO₄','NaNO₃'],['AgNO₃','Ba(NO₃)₂'],[[5,6,6],[6,5,6]],2,'Розчини розбавлені до 0,001 моль/л. Порівняйте розчинність солей.','Білий AgCl вказує на хлорид, а білий BaSO₄ - на сульфат. За цих концентрацій Ag₂SO₄ не випадає.',1],
[['NaCl','Na₂SO₄','NaNO₃','Na₂CO₃'],['AgNO₃','Ba(NO₃)₂','HCl'],[[5,6,6,7],[6,5,6,5],[6,6,6,8]],2,'Солі та реагенти для осадження мають концентрацію 0,001 моль/л. У моделі CO₂ реєструє датчик.','Обирайте проби, що розділяють решту варіантів. Карбонат із кислотою виділяє CO₂, із Ag⁺ дає жовтуватий осад.',1]
];
const conclusions=[
 ['Червоний лакмус вказує на кислоту. Серед трьох варіантів це HCl.','Фіолетовий лакмус відповідає нейтральному середовищу розчину NaCl.','Лужне середовище серед цих зразків має тільки розчин NaOH.'],
 ['Білий осад AgCl вказує на хлорид-іони.','Білий осад BaSO₄ вказує на сульфат-іони.','Обидві проби не дали осаду. Серед цих солей залишається NaNO₃.'],
 ['Виявлені ознаки серед цих зразків відповідають хлориду. З Ag⁺ він утворює білий AgCl.','Сульфат дає білий осад BaSO₄ і не виділяє CO₂ з HCl.','За умов моделі нітрат не дає осаду з жодним із двох реагентів для осадження.','Карбонат можна впізнати за виділенням CO₂ з кислотою або жовтуватим осадом Ag₂CO₃.']
];
const results=['Червоний','Фіолетовий','Синій','Безбарвний','Малиновий','Білий осад','Без видимих змін','Жовтуватий осад','Виявлено CO₂'];
const colors=['#cf3956','#9562d9','#385ed6','#84cfff55','#ec3082','linear-gradient(#64acdd99 54%,#718caf 61%,#fff 64%,#c2cee0 99%)','#84cfff55','linear-gradient(#84cfff55 55%,#ffe087 86%)','#84cfff55'];
let game,answer,used,round=0,level,day,tips;
const pick=n=>Math.floor(Math.random()*n);
function say(text,good=false){$('feedback').className=text?'game-feedback'+(good?' is-success':''):'';$('feedback').textContent=text;$('feedback').classList.toggle('good',good)}
let selected=-1, running=false;
const canvas=$('rack'),ctx=canvas.getContext('2d');
ctx.scale(2,2);
function grad(x,w,colors){
 const g=ctx.createLinearGradient(x,0,x+w,0);
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
}
function oval(x,y,w,h,color,line){
 ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
 ctx.fillStyle=color;ctx.fill();if(line){ctx.strokeStyle=line;ctx.stroke()}
}
function rect(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
let phase='start',second=false;
function plan(){
 const title=second?'Проба 2. Свіжа порція того самого розчину':'Проба 1. Невідомий розчин';
 $('probePlan').textContent=title;
}
function stage(next){
 phase=next;
 const choosing=next==='pick',guess=next==='guess',decide=next==='decide',final=next==='final';
 $('decisionText').hidden=$('decision').hidden=!decide;
 $('choices').hidden=$('prompt').hidden=!(guess||final);
 $('prompt').textContent=guess?'Які речовини могли дати такий результат? Позначте всі можливі варіанти.':'Яка речовина у пробірці? Оберіть одну формулу.';
 $('checkAnswer').hidden=!(guess||final);
 $('checkAnswer').textContent=guess?'Перевірити припущення':'Перевірити висновок';
 $('checkAnswer').disabled=false;
 $('clue').hidden=!(guess||final||decide);
 $('dose').hidden=!choosing;
 $('dose').disabled=true;
 $('dose').textContent='Спочатку оберіть флакон';
 $('tools').hidden=!choosing;
 $('near').textContent=choosing?(second?'Оберіть інший реактив для правої пробірки.':'Оберіть флакон, щоб набрати реактив у піпетку.'):'';
 $('purpose').textContent='';
 [...$('tools').children].forEach((b,i)=>{b.disabled=!choosing||used.includes(i);b.setAttribute('aria-pressed','false')});
 $('more').hidden=used.length>=2;
 $('restart').hidden=true;$('finish').textContent=used.length===2&&remaining().length>1?'Проаналізувати вибір реактивів':'Зробити висновок';
 if(guess||final){
  for(const c of $('choices').querySelectorAll('input')){c.type=guess?'checkbox':'radio';c.checked=false}
  tips=0;$('clue').disabled=false;$('clue').textContent='Підказка 1 з 2';
 }
}
function observe(i,r){
 const li=document.createElement('li');
 li.textContent='Проба '+used.length+' · '+level[1][i]+' - '+results[r].toLowerCase()+'.';
 $('log').append(li);
 stage('guess');say('');
 $('log').scrollIntoView({block:'center',behavior:'instant'});
}
function hypothesis(){
 const chosen=[...$('choices').querySelectorAll(':checked')].map(c=>Number(c.value));
 const left=remaining();
 if(!chosen.length)return say('Позначте хоча б одну формулу.');
 if(chosen.length!==left.length||chosen.some(k=>!left.includes(k)))return say('Перегляньте свій вибір. Для кожної формули перевірте, чи могла вона дати саме такі результати в усіх пробах.');
 stage('decide');
 $('verified').textContent='Правильно. Ваш вибір - '+chosen.map(k=>level[0][k]).join(', ')+'.';say('');
}
$('more').onclick=()=>{
 if(remaining().length===1)return say('Ви вже звузили вибір до однієї речовини. Зробіть висновок за цією пробою.');
 second=true;stage('pick');plan();draw();say('');
 $('tools').scrollIntoView({block:'center',behavior:'instant'});
};
let evidence,uncertain;
function askWhy(){
 uncertain=remaining().length!==1;
 stage('final');
 const text=used.map(i=>level[1][i]+' - '+results[level[2][i][answer]].toLowerCase()).join('; ');
 const reasons=uncertain?[
 'Для обох можливих речовин ці реактиви дають однакові результати.',
 'Відсутність осаду доводить, що в обох пробірках чиста вода.',
 'Для розпізнавання будь-якої солі завжди потрібно три проби.'
 ]:[text+'.',...level[0].map((_,k)=>k).filter(k=>k!==answer).slice(0,2).map(k=>used.map(i=>level[1][i]+' - '+results[level[2][i][k]].toLowerCase()).join('; ')+'.')];
 $('prompt').textContent=uncertain?'Чому двох проб не вистачило для висновку?':'Ваш висновок - '+level[0][answer]+'. Яке спостереження його підтверджує?';
 $('choices').innerHTML='';
 evidence=pick(3);
 const options=[...new Set(reasons)];
 if(options.length===2)options.push('Реактиви обов’язково мають змінити колір розчину.');
 for(let k=0;k<3;k++){
 const index=(k-evidence+3)%3;
 $('choices').insertAdjacentHTML('beforeend','<label><input type="radio" name="choice" value="'+k+'"> '+options[index]+'</label>');
 }
 $('checkAnswer').textContent='Перевірити обґрунтування';
 $('clue').hidden=true;
 $('choices').classList.add('evidence');say('');
}

$('finish').onclick=()=>{
 if(remaining().length>1&&used.length<2)return say('Чи можна відрізнити ці речовини за отриманим результатом? Перевірте їх іншим реактивом.');
 askWhy();
};
$('restart').onclick=()=>show(true,true);
function draw(t=0){
 const pair=second;
 canvas.setAttribute('aria-label',pair?'Ліворуч перша проба, праворуч друга порція того самого розчину':'Одна пробірка з невідомим розчином');
 ctx.clearRect(0,0,400,350);
 const steel=grad(44,312,['#526b83','#d6e3ec','#8099ab','#ecf6ff','#526b83']);
 oval(200,301,181,12,'#203f6129');
 rect(28,284,344,17,6,steel);rect(30,284,340,4,2,'#d7e4ed');
 for(const x of [48,341])rect(x,124,11,164,4,grad(x,11,['#57768f','#f9ffff','#788fa1']));
 const impact=Math.max(0,Math.min(1,(t-1100)/1800));
 for(let j=0;j<(pair?2:1);j++){
  const x=pair?130+j*140:200,active=j===used.length&&selected>=0;
  const i=active?selected:used[j],r=i===undefined?-1:level[2][i][answer];
  const u=active?impact:i===undefined?0:1,y=197-4*Math.min(1,u*5);
  ctx.save();ctx.translate(x,0);ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(-31,105);ctx.lineTo(-31,251);ctx.arc(0,251,31,Math.PI,0,true);ctx.lineTo(31,105);
  ctx.strokeStyle=active?'#7353db':'#6586a4';ctx.stroke();ctx.save();ctx.clip();
  rect(-31,99,62,190,0,'#e8f6ff77');
  const tint=r>=0&&r<5&&r!==3?colors[r]:'#aed9ed';
  rect(-31,y,62,100,0,'#add6ee77');
  if(u){
   ctx.globalAlpha=(r<5&&r!==3?u*.88:0);rect(-31,y,62,100,0,tint);ctx.globalAlpha=1;
   const solid=r===5||r===7,ink=solid?(r===5?'#ffffff':'#ffdf68'):tint;
   if(r!==8&&r!==6&&r!==3){
    for(let a=0;a<26;a++){
     const k=a/26,h=y+u*(72*k+10),w=4+u*22;
     const g=ctx.createRadialGradient(0,h,0,0,h,w);
     g.addColorStop(0,ink);g.addColorStop(1,ink+'00');
     ctx.globalAlpha=solid?.32*(1-u*.93):.38*(1-u);oval(Math.sin(9*k+u*5)*18*u,h,w,w,g)
    }
    ctx.globalAlpha=1;
   }
   if(solid){
    for(let a=0;a<120;a++){
     const p=Math.min(1,u*(1.08+(a%11)*.14)),dx=Math.sin(a*71)*26*p;
     const bottom=250+Math.sqrt(870-dx*dx)-(a%13);
     const h=y+(bottom-y)*p*(.58+.42*p);
     oval(dx+Math.sin(a+u*6)*3,h,1+a%3,.8+a%2,ink+'cc');
    }
   }
   if(r===8)for(let a=0;a<15;a++){
    const k=(u*2.6+a*.347)%1;
    ctx.globalAlpha=Math.min(1,u*9)*(1-u);
    oval(Math.sin(a*56+k)*21,261-65*k,1+3*k,1+3*k,'#ffffff66','#5284a7');
   }
   ctx.globalAlpha=1;
  }
  oval(0,y,30,4,u&&r<5&&r!==3?tint:'#c1e4f7','#ffffff');
  if(u&&u<.42)oval(0,y,u*68,u*10,'transparent','#fff');
  rect(-31,102,62,183,0,grad(-31,62,['#22446666','#ffffff80','#ffffff00','#ffffff00','#44739922','#ffffff77','#28547a66']));
  rect(-23,115,3,138,2,'#ffffffaa');
  for(let h=0;h<8;h++)rect(h%2?22:16,156+h*12,14,1.4,0,'#517492ad');
  ctx.restore();
  oval(0,105,34,5,'#e1eff970','#6a8aa6');
  if(active&&t<2150){
   const lift=Math.max(0,1-t/400,(t-1600)/550);
   ctx.save();ctx.translate(0,-100*lift);
   rect(-9,18,18,47,6,grad(-9,18,['#7388a8','#fff','#afc8df','#6284a0']));
   rect(-5,38,10,24,2,i===0&&$('level').selectedIndex===0?'#9773ce':'#91c6ec');
   rect(-3,62,6,18,2,'#7195b4');rect(-16,3,32,32,12,grad(-16,32,['#362b78','#9176ef','#5036aa']));
   ctx.restore();
   if(t>400&&t<1100){const z=(t-400)/700;oval(0,80+117*z*z,5,4+4*z,'#73afe7','#4485ba');oval(-2,78+117*z*z,1.5,2,'white')}
  }
  ctx.fillStyle='#193956';ctx.font='600 15px '+getComputedStyle(canvas).fontFamily;ctx.textAlign='center';
  ctx.fillText(i===undefined?(j?'Свіжа порція':'Зразок'):(j+1)+' · '+level[1][i],0,332);
  ctx.restore()
 }
 rect(37,133,326,13,5,steel);rect(39,134,322,2,1,'#f3fbff');
}
const notes=[
 [
 ['Лакмус','Цей індикатор змінює колір залежно від середовища. У грі додаємо розчин лакмусу піпеткою.',
 ['Червоний колір вказує на кисле середовище. У розчині є надлишок йонів H₃O⁺.','Фіолетовий колір відповідає близькому до нейтрального середовищу.','Синій колір вказує на лужне середовище. У розчині є надлишок йонів OH⁻.']],
 ['Фенолфталеїн','Виявляє достатньо лужне середовище. Подумайте, чи можна ним розрізнити кислоту й нейтральний розчин.',
 {3:'У кислому й нейтральному середовищах фенолфталеїн безбарвний. Порівняйте ці два середовища за допомогою лакмусу.',4:'Малинове забарвлення виникає в лужному середовищі. У цій моделі так реагує лише один зі зразків.'}]
 ],[
 ['AgNO₃','Аргентум нітрат постачає йони Ag⁺. Вони можуть утворити з аніонами зразка малорозчинну сіль.',
 {5:'Білий осад утворюють йони Ag⁺ і Cl⁻. Частинки аргентум хлориду розсіюють світло, тому розчин спочатку мутніє.',6:'За заданого розбавлення хлорид дав би білий осад. Сульфат і нітрат за цих умов не дають видимого осаду.',7:'Жовтуватий осад утворюється, коли йони Ag⁺ сполучаються з карбонат-іонами.'}],
 ['Ba(NO₃)₂','Барій нітрат постачає йони Ba²⁺. Перевірте, чи утвориться білий осад.',
 {5:'Утворилася малорозчинна сіль Барію.',6:'Йони Ba²⁺ не утворили видимого осаду. Сульфат дав би білий осад, а хлорид і нітрат залишилися б у розчині.'}],
 ['HCl','Хлоридна кислота допомагає виявити карбонати. У цій моделі датчик реєструє навіть невелику кількість CO₂.',
 {6:'Датчик не виявив CO₂. Це дозволяє виключити карбонат. Решту солей лише за цією пробою розрізнити неможливо.',8:'Карбонат-іони взаємодіють з йонами Гідрогену. Утворюються вода й вуглекислий газ. Бульбашки в моделі показані умовно.'}]
 ]];
const guide=i=>notes[level===levels[0]?0:1][i];
function reasoning(){
 const lines=used.map(i=>{
 const r=level[2][i][answer];
 const eq=r===8?'CO₃²⁻ + 2H⁺ → CO₂↑ + H₂O':r===7?'2Ag⁺ + CO₃²⁻ → Ag₂CO₃↓':r!==5?'':i===0?'Ag⁺ + Cl⁻ → AgCl↓':answer===3?'Ba²⁺ + CO₃²⁻ → BaCO₃↓':'Ba²⁺ + SO₄²⁻ → BaSO₄↓';
 return eq?'<p><b>'+eq+'</b></p><p>'+(r===8?'↑ позначає виділення газу.':'↓ позначає утворення осаду.')+'</p>':'';
 });
 const other=level[0].map((name,k)=>{
 if(k===answer)return '';
 const i=used.find(j=>level[2][j][k]!==level[2][j][answer]);
 return '<li><b>'+name+'</b> з '+level[1][i]+' дав би такий результат - '+results[level[2][i][k]].toLowerCase()+'. Насправді спостерігали інше - '+results[level[2][i][answer]].toLowerCase()+'.</li>';
 });
 $('why').innerHTML=lines.join('')+'<h3>Чому інші варіанти не підходять?</h3><ul>'+other.join('')+'</ul><p>Висновок стосується наведеного набору зразків. Для довільного невідомого розчину цих проб може бути замало.</p>';
 $('why').hidden=false;
}
function choose(i){
 selected=i;
 [...$('tools').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
 $('dose').hidden=false;$('dose').disabled=false;$('dose').textContent='Додати '+level[1][i]+(used.length?' у праву пробірку':' у пробірку');
 $('near').textContent=used.length?'Натисніть на піпетку над правою пробіркою.':'Натисніть на піпетку або кнопку під пробіркою.';
 draw(400);
}
canvas.onclick=()=>{if(!$('dose').disabled)$('dose').click()};
$('dose').onclick=()=>{if(selected>=0&&!running)test(selected)};
function show(code,keep=false){
 $('choices').classList.remove('evidence');
 const previousLevel=level,previousAnswer=answer;
 second=false;phase='start';
 $('decisionText').hidden=$('decision').hidden=$('prompt').hidden=true;
 $('choices').hidden=$('checkAnswer').hidden=$('clue').hidden=false;
 $('checkAnswer').textContent='Перевірити';
 $('again').textContent='Новий зразок';$('why').hidden=true;$('purpose').textContent='';$('how').open=false;game=code;round++;used=[];tips=0;
 $('play').hidden=false;$('difficulty').hidden=$('bench').hidden=!game;
 $('labLink').hidden=$('again').hidden=true;$('clue').disabled=false;$('checkAnswer').disabled=code;
 $('clue').textContent='Підказка 1 з 2';say('');
 let choices;
 if(game){
 level=levels[$('level').selectedIndex];choices=level[0];if(!keep)answer=level===previousLevel?(previousAnswer+1+pick(choices.length-1))%choices.length:pick(choices.length);
 $('tag').textContent='Дослідження зразка';
 $('question').textContent=['Загублена етикетка','Невідома сіль','Дві проби на вибір'][$('level').selectedIndex];
 $('story').textContent=['З флакона відклеїлася етикетка. Визначте, яку з трьох етикеток повернути на місце.','У лабораторію надійшов розчин однієї з трьох солей. Визначте аніон за тим, чи утворюється осад.','Є три реактиви, а зразка вистачить лише на дві проби. Оберіть реактиви, які допоможуть розрізнити солі.'][$('level').selectedIndex];
 $('instruction').textContent='Можливі речовини - '+choices.join(', ')+'.';plan();
 $('conditions').textContent=level===levels[0]?'Індикатори змінюють забарвлення залежно від кислотності. Порівнюйте колір після перемішування.':level[4];
 running=false;selected=-1;draw();$('dose').hidden=false;$('dose').disabled=true;$('dose').textContent='Оберіть реактив';$('near').textContent='Оберіть флакон, щоб набрати реактив у піпетку.';$('log').replaceChildren();$('tools').replaceChildren();
 level[1].forEach((name,i)=>{const b=document.createElement('button');b.className='puzzle-button secondary';b.textContent=name;b.onclick=()=>choose(i);$('tools').append(b)});
 }
 let order=choices.map((_,i)=>i);
 for(let i=order.length-1;i>0;i--){const j=pick(i+1);[order[i],order[j]]=[order[j],order[i]]}
 $('choices').innerHTML=order.map(i=>'<label><input type="radio" name="choice" value="'+i+'"> '+choices[i]+'</label>').join('');
 if(game)stage('pick');
 if(previousLevel)$('challenge').scrollIntoView({block:'start'});
}
function test(i){
 const token=round,r=level[2][i][answer];
 running=true;$('checkAnswer').disabled=$('dose').disabled=true;$('near').textContent='Стежте за пробою '+(used.length+1);$('dose').textContent='Спостерігайте…';$('rack').scrollIntoView({block:'center',behavior:'instant'});
 for(const b of $('tools').children)b.disabled=true;
 say('Додаємо '+level[1][i]+'…');
 const start=performance.now(),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function frame(now){
 if(token!==round)return;
 const t=still?3000:now-start;
 draw(t);
 if(t<2950){requestAnimationFrame(frame);return}
 if(round!==token)return;
 used.push(i);running=false;selected=-1;draw();
 observe(i,r);
 } requestAnimationFrame(frame);
}
function ambiguousFeedback(){
 const candidates=remaining().map(i=>level[0][i]);
 return 'Правильно. За результатами цих проб можливі '+candidates.join(' або ')+'. Даних недостатньо для однозначного висновку. Повторіть дослідження того самого розчину з іншим набором реактивів.';
}
function remaining(){return level[0].map((_,i)=>i).filter(i=>used.every(j=>level[2][j][i]===level[2][j][answer]))}
$('checkAnswer').onclick=()=>{
 if(game&&phase==='guess')return hypothesis();
 const c=$('choices').querySelector(':checked');
 if(!c)return say('Спочатку оберіть відповідь.');
 if(Number(c.value)!==evidence)return say(uncertain?'Зіставте результати для обох можливих солей у довіднику.':'Звірте кожен реактив і результат із записами проб.');
 $('checkAnswer').disabled=$('clue').disabled=true;
 if(uncertain){
  say(ambiguousFeedback(),true);
  $('again').textContent='Змінити план для цього зразка';$('again').hidden=false;
  for(const input of $('choices').querySelectorAll('input'))input.disabled=true;
  return;
 }
 $('again').textContent='Новий зразок';
 for(const b of $('play').querySelectorAll('#tools button,input'))b.disabled=true;
 $('again').hidden=!game;
 say('Правильно! '+(level[0][answer]+'. '+conclusions[$('level').selectedIndex][answer]),true);
 if(game){reasoning();$('feedback').scrollIntoView({block:'center'})}
 $('labLink').href='../../virtual-lab/'+lab[level[6]]+'/index.html';$('labLink').hidden=false;
};
$('clue').onclick=()=>{const hints=[guide(used.at(-1))[1],level[5]];say(hints[tips++]);$('clue').disabled=tips===2;$('clue').textContent=tips===2?'Підказки використано':'Підказка 2 з 2'};

$('again').onclick=()=>show(true,uncertain);
$('level').onchange=()=>show(true);
const task=Number(new URLSearchParams(location.search).get('task'));
if([0,1,2].includes(task))$('level').selectedIndex=task;
show(true);
})();
