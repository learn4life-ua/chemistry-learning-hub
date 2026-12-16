'use strict';
const labComparison=(()=>{
  const panel=document.createElement('section');
  panel.className='lab-comparison';
  panel.hidden=true;
  panel.setAttribute('aria-label','Порівняння результатів');
  document.getElementById('predictionResult').parentElement.after(panel);
  const verdict=ok=>ok?'Підтвердився':'Не підтвердився';
  function display(rows,question){
    panel.replaceChildren();
    panel.hidden=!rows.length;
    if(!rows.length)return;
    function add(parent,tag,text){
      const el=document.createElement(tag);
      el.textContent=text;
      parent.append(el);
      return el;
    }
    add(panel,'h3','Порівняння прогнозу та результатів');
    const list=add(panel,'div','');
    list.className='comparison-list';
    for(const [label,value,result,state] of rows){
      const line=add(list,'div','');
      add(line,'strong',label);
      add(line,'span',value);
      if(result)add(line,'b',result).dataset.kind=state===true?'match':state===false?'review':'fact';
    }
    add(panel,'p',question);
  }
  return {display,verdict};
})();

// Keep the example closed until a student has made an independent attempt.
const reflectionGuide=(()=>{
  const ref=document.querySelector('#resultReference,#neutralReference');
  const id=s=>document.getElementById(s);
  const kind=id('labScene')?'precipitation':id('litmusForm')?'ph':id('neutralReference')?'neutralization':'signs';
  const [fields,tip]={
    precipitation:[['studentObservation','studentEquations','studentReason'],'Опишіть зміни в пробірці. За допомогою «Погляду на йони» порівняйте частинки до й після змішування. Якщо осаду немає, поясніть це замість рівняння.'],
    ph:[['studentIndicators','studentObservation','studentReason'],'Зіставте колір кожного індикатора з довідником. Чи можна розрізнити колір індикатора на тлі самого зразка? Порівняйте свою оцінку з показом приладу.'],
    neutralization:[['studentEquation','studentReason'],'Порівняйте кількості кислоти й лугу до та після кожної порції. Чи завжди однаковий колір означає однаковий pH?'],
    signs:[['studentObservation','studentExplanation','studentEquation'],'Порівняйте початковий стан і результат. Відокремте те, що бачите, від припущення про склад продуктів. Перевірте баланс атомів.']
  }[kind];
  const inputs=fields.map(id);
  const hint=document.createElement('details');
  hint.className='work-tip';
  hint.innerHTML='<summary>Підказка для самостійної роботи</summary><p></p>';
  hint.lastElementChild.textContent=tip;
  const note=document.createElement('p');
  note.className='sample-status';note.setAttribute('role','status');
  const summary=ref.querySelector('summary');
  if(kind==='ph')id('studentReason').after(ref);
  inputs[0].closest('label')?.before(hint);
  const label=document.querySelector('label[for="'+fields[0]+'"]');
  (label||inputs[0]).before(hint);
  ref.before(note);
  let ready=kind!=='neutralization';
  function refresh(){
    const missing=inputs.find(f=>!f.value.trim());
    const locked=!ready||!!missing;
    summary.setAttribute('aria-disabled',String(locked));
    if(locked)ref.open=false;
    const title=missing&&document.querySelector('label[for="'+missing.id+'"]')?.textContent;
    const msg=!ready?'Для звірки зафіксуйте всі три стани розчину.':missing?'Щоб відкрити зразок, заповніть поле «'+title+'».':'Вашу спробу зафіксовано на сторінці. Тепер можна звірити відповідь.';
    if(note.textContent!==msg)note.textContent=msg;
    return locked;
  }
  summary.addEventListener('click',e=>{
    if(!refresh())return;
    e.preventDefault();
    const target=ready?inputs.find(f=>!f.value.trim()):id('controlTitle');
    target?.focus({preventScroll:true});target?.scrollIntoView({block:'center',behavior:'instant'});
  });
  for(const f of inputs)f.addEventListener('input',refresh);
  ref.addEventListener('toggle',()=>{if(ref.open)refresh()});
  function reset(){hint.open=false;ref.open=false;refresh()}
  refresh();
  return {reset,refresh,setReady(value){ready=value;refresh()}};
})();
const studyMode=(()=>{
  const root=document.createElement('section');
  root.className='shell study-options';
  root.innerHTML='<label for="studyMode">Режим роботи</label><select id="studyMode"><option value="learn">Навчальний</option><option value="explore">Дослідницький</option><option value="check">Контрольний</option></select><p role="status"></p>';
  const style=document.createElement('style');
  style.textContent=`
  .study-options{display:flex;align-items:center;flex-wrap:wrap;gap:10px 18px;padding-block:18px;color:var(--ink);border-bottom:1px solid var(--line)}
  .study-options label{font-weight:700}
  .study-options select{max-width:100%;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:9px 13px}
  .study-options p{flex:1 1 360px;font-size:.94rem;line-height:1.5;margin:0}
  body:not([data-study=learn]) :is(.work-tip:not(#trialHistory),#phSteps,#benchPrompt,#nextAction,#pipetteHint,#continueBench){display:none!important}
  body[data-study=check] :is(#neutralReference,#resultReference,.sample-status,.lab-comparison,#predictionResult,#predictionFeedback,#chemistryExplanation,.ph-indicator-guide,.signs-extension,#comparisonFeedback,#trialHistory){display:none!important}
  `;
  document.head.append(style);
  document.querySelector('main').prepend(root);
  const select=root.querySelector('select');
  const questions=document.getElementById('labScene')?
    ['Як відрізнити осад від забарвлення розчину? Обґрунтуйте відповідь спостереженнями.','Які йони залишилися в розчині після змішування? Поясніть на прикладі обраної пари.','Зіставте стан розчину після першої й останньої крапель. Що пояснює відмінності або їх відсутність?']:
    document.getElementById('neutralReference')?
    ['Для яких двох вимірювань колір однаковий, а pH різний? Чому?','Між якими вимірюваннями зміна pH була найбільшою? Наведіть значення.','Який реагент був у надлишку до і після точки еквівалентності? Доведіть обчисленням.']:
    document.getElementById('litmusForm')?
    ['Який індикатор дав найменше інформації про зразок? Поясніть.','Порівняйте оцінку за папером з показом приладу. Чим обмежена точність оцінки?','Чи вистачило б самого лакмусу для визначення pH? Обґрунтуйте за результатами.']:
    ['Що ви побачили безпосередньо, а про що зробили висновок?','Яку додаткову перевірку ви запропонували б для ідентифікації продукту?','Яка ознака є найпереконливішою для обраної реакції? Обґрунтуйте рівнянням.'];
  const status=root.querySelector('p');
  const labels={learn:'Навчальний',explore:'Дослідницький',check:'Контрольний'};
  let mode=select.value, attempt=null, task='';
  function chooseTask(){
    const n=Math.floor(Math.random()*questions.length);
    task='Варіант '+(n+1)+'. '+questions[n];
  }
  function update(){
    const active=attempt?.mode??mode;
    document.body.dataset.study=active;
    select.value=active;
    select.disabled=!!attempt;
    const instructions=active==='learn'?'Працюйте за підказками. Зразок відкриється після власної спроби.':active==='explore'?'Оберіть, що дослідити. Самостійно сплануйте дії та поясніть, як ви перевірили прогноз.':(attempt?.task??task)+' Додайте відповідь до висновку. Це режим самоперевірки, не оцінювання.';
    status.textContent=instructions+(attempt?' Щоб змінити режим, почніть новий дослід.':' Режим можна змінювати до початку спроби.');
  }
  function begin(){
    if(!attempt){attempt={mode,task};update();}
    return attempt;
  }
  function reset(){
    if(attempt)chooseTask();
    attempt=null;
    update();
  }
  select.onchange=()=>{
    if(!attempt && Object.hasOwn(labels,select.value)){
      if(select.value==='check'&&mode!=='check')chooseTask();
      mode=select.value;
    }
    update();
  };
  chooseTask();update();
  return {begin,reset,stamp(data){
    const row=data.rows[data.rows.length-1];
    if(!attempt)throw new Error('No active lab attempt');
    if(!data.meta[2])data.meta[2]=labDraft.today();
    row[0]=labels[attempt.mode]+' режим'+(attempt.mode==='check'?' · '+attempt.task:'')+'\n'+row[0];
  }};
})();
