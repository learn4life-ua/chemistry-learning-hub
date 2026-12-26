import { bindSeries } from './series.js?v=20261226c';
import { elements, byNumber, detailsByNumber, categoryLabels, trends, electronegativity, oxidationInCompounds, configurationNote } from './learning-data.js?v=20261226e';

import { phaseAt20 } from '../data/study-cards.js?v=20261226a';
const sections = { structure: 'Групи й періоди', families: 'Родини та категорії', blocks: 'Електронні блоки', trends: 'Закономірності', compare: 'Порівняння' };
const series = [
  { first: 57, last: 71, period: 6, name: 'Лантаноїди' },
  { first: 89, last: 103, period: 7, name: 'Актиноїди' }
];
const familyNotes = {
  alkali: 'Лужні метали мають один електрон на зовнішньому рівні. Типовий ступінь окиснення +1. Гідроген до цієї родини не належить.',
  alkaline: 'Лужноземельні метали - елементи другої групи з двома електронами на зовнішньому рівні. Типовий ступінь окиснення +2.',
  transition: 'У центральній частині таблиці розташовані d-елементи. Для багатьох характерні кілька ступенів окиснення. Колір відтворює категорії цієї таблиці; d-блок і строгий термін «перехідний елемент» не цілком тотожні.',
  'post-transition': 'Метали, що в цій таблиці виділені в окрему категорію. Багато з них розташовані у p-блоці.',
  metalloid: 'Металоїди мають поєднання властивостей металів і неметалів. Межі цієї категорії в різних класифікаціях можуть відрізнятися.',
  nonmetal: 'До цієї категорії таблиці належать неметали, крім окремо позначених галогенів і благородних газів. Гідроген - неметал, хоча стоїть у першій групі.',
  halogen: 'Галогени - елементи 17-ї групи. Для відомих представників характерні сім електронів на зовнішньому рівні та ступінь окиснення −1 у багатьох сполуках.',
  noble: 'Благородні гази - 18-та група. Зовнішній рівень Гелію містить 2 електрони, у Ne–Rn він містить 8, для Og це прогноз. Деякі благородні гази утворюють сполуки.',
  lanthanide: 'Ряд La–Lu розташований у шостому періоді й винесений униз для компактності. У цій навчальній таблиці весь ряд умовно позначений як f-блок.',
  actinide: 'Ряд Ac–Lr розташований у сьомому періоді й винесений униз для компактності. У цій навчальній таблиці весь ряд умовно позначений як f-блок.'
};
const blockNotes = {
  s: 's-блок: групи 1–2 та Гелій. Гелій має конфігурацію 1s², хоча розташований у 18-й групі.',
  p: 'p-блок: групи 13–18, крім Гелію. Для його елементів заповнюється p-підрівень зовнішнього рівня.',
  d: 'd-блок: центральна частина таблиці, переважно групи 3–12. Будова й заповнення підрівнів мають винятки.',
  f: 'У цій таблиці ряди La–Lu та Ac–Lr умовно об’єднані у f-блок. Для окремих елементів рядів класифікація залежить від прийнятої схеми; їх не використовуємо в завданнях на визначення блоку.'
};


  const familyPrompts={
    alkali:'Чому Гідроген не виділено разом із Li та Na?',
    alkaline:'Зіставте зовнішні рівні Be та Mg. Який заряд матимуть йони після втрати цих електронів?',
    transition:'Порівняйте ступені окиснення Fe та Cu. Чому належність до d-блоку не означає єдиного ступеня окиснення?',
    'post-transition':'Знайдіть Al та Sn. Який блок їх об’єднує і чи належать вони до однієї групи?',
    metalloid:'Де розташовані B та Si відносно металів і неметалів?',
    nonmetal:'Чому до виділеної категорії входять H та O, але не Cl?',
    halogen:'Скільки електронів на зовнішньому рівні в атомів F, Cl і Br? Який заряд матиме йон після приєднання одного електрона?',
    noble:'Порівняйте зовнішні рівні He та Ne. Чому різна кількість електронів відповідає завершеним рівням?',
    lanthanide:'Між якими елементами основної частини таблиці слід розмістити La–Lu?',
    actinide:'Визначте період для Ac–Lr і знайдіть сусідів ряду за атомними номерами.'
  };
  const familyExtra={
    transition:'Для Fe характерні +2 та +3, у Cu +1 та +2. У зв’язках можуть брати участь електрони різних підрівнів.',
    'post-transition':'Al входить до групи 13, Sn до групи 14. Обидва належать до p-блоку.',
    metalloid:'B і Si розташовані поблизу умовної межі між металами та неметалами.',
    noble:'Для He завершено 1s², а для Ne зовнішній рівень має конфігурацію 2s² 2p⁶.',
    lanthanide:'Після Ba (56) йдуть La (57)–Lu (71), далі Hf (72).',
    actinide:'Після Ra (88) йдуть Ac (89)–Lr (103), далі Rf (104).',
    alkaline:'Втрата двох електронів дає Be²⁺ і Mg²⁺.',
    halogen:'Приєднання одного електрона дає F⁻, Cl⁻ або Br⁻.'
  };
  const blockPrompts={
    s:'Зіставте конфігурації He і Ne. Чому He належить до s-блоку, хоча обидва елементи в одній групі?',
    p:'Порівняйте конфігурації B та Al. Що спільного в будові їхніх атомів?',
    d:'Знайдіть Sc та Fe. Який підрівень заповнюється в цій частині четвертого періоду?',
    f:'Зіставте обидва винесені ряди. Скільки елементів у кожному і до яких періодів вони належать?'
  };
  const blockExtra={s:'У Ne заповнено також 2p-підрівень. У He немає зайнятих p-підрівнів.',p:'У B зовнішня конфігурація 2s² 2p¹, в Al вона 3s² 3p¹. Обидва мають по одному p-електрону.',d:'У Sc конфігурація [Ar] 3d¹ 4s², у Fe вона [Ar] 3d⁶ 4s². Змінюється заповнення 3d.',f:'У кожному ряду по 15 елементів. La–Lu належать до періоду 6, Ac–Lr до періоду 7.'};
  const sym=n=>byNumber.get(Number(n)).symbol;
  const detail=e=>detailsByNumber.get(e.number);
  function example(key,axis){
    const period=axis==='period';
    const rows={radius:[11,12,13,14,15,16,17],metallic:[11,12,13],nonmetallic:[14,15,16,17],en:[11,12,13,14,15,16,17],ionisation:[11,12,14,15,17]};
    const ids=period?rows[key]:['nonmetallic','en'].includes(key)?[9,17,35]:[3,11,19];
    const right=['en','ionisation','nonmetallic'].includes(key);
    const forward=period?right:!right;
    const ordered=forward?[...ids]:[...ids].reverse();
    const arrow=period?(forward?'→':'←'):(forward?'↓':'↑');
    const reason=period?'Уздовж періоду притягання зовнішніх електронів до ядра загалом посилюється.':'Униз групою додаються зайняті рівні. Внутрішні електрони екранують заряд ядра.';
    return {ids,ordered,arrow,reason};
  }
  function sameGroup(a,b){return a.group!=null&&a.group===b.group;}
  function compareText(a,b){
    const x=detail(a),y=detail(b);
    const position=sameGroup(a,b)?`Обидва елементи належать до групи ${a.group}.`:a.period===b.period?`Обидва належать до періоду ${a.period}.`:`${a.symbol} належить до періоду ${a.period}, ${b.symbol} до періоду ${b.period}.`;
    const shells=[a,b].map(e=>`${e.symbol} (${detail(e).shells.join(' · ')})`).join(' та ');
    const counts=x.shells.length===y.shells.length?'Кількість зайнятих рівнів однакова.':`Більше зайнятих рівнів має ${x.shells.length>y.shells.length?a.symbol:b.symbol}.`;
    const outer=x.shells.at(-1)===y.shells.at(-1)?`На зовнішньому рівні в обох атомів по ${x.shells.at(-1)} e⁻.`:`На зовнішньому рівні ${a.symbol} має ${x.shells.at(-1)} e⁻, а ${b.symbol} має ${y.shells.at(-1)} e⁻.`;
    const prediction=x.configurationPredicted||y.configurationPredicted?'Для позначених атомів електронна будова прогнозована. ':'';
    let extra='';
    if([a,b].some(e=>e.number===46))extra=' У Pd підрівень 5s порожній, хоча це елемент п’ятого періоду.';
    else if(a.category==='alkali'&&b.category==='alkali'&&Math.max(a.number,b.number)<=55)extra=` У цій парі більший атомний радіус має ${a.period>b.period?a.symbol:b.symbol}.`;
    else if(Number.isFinite(x.en)&&Number.isFinite(y.en)&&!x.enEstimated&&!y.enEstimated&&x.en!==y.en)extra=` За шкалою Полінга більшу електронегативність має ${x.en>y.en?a.symbol:b.symbol}.`;
    return position+' '+prediction+shells+'. '+counts+' '+outer+extra;
  }
  function study(mode,s,list){
    const first=list[0],last=list.at(-1);
    if(mode==='compare'){
      const a=byNumber.get(+s.first),b=byNumber.get(+s.second);
      return [`Порівняйте ${a.symbol} та ${b.symbol}. Скільки зайнятих рівнів має кожен атом? Чи збігається кількість електронів на зовнішньому рівні?`,compareText(a,b)];
    }
    if(mode==='families')return [familyPrompts[s.family],[familyExtra[s.family],familyNotes[s.family]].filter(Boolean).join(' ')];
    if(mode==='blocks')return [blockPrompts[s.block],blockExtra[s.block]+' '+blockNotes[s.block]];
    if(mode==='trends'){
      const {ids,ordered,reason}=example(s.trend,s.direction);
      const t=trends[s.trend];
      return [`Як змінюється властивість «${t.title}» від ${sym(ids[0])} до ${sym(ids.at(-1))}? Порівняйте крайні елементи.`,`Порядок зростання для прикладу: ${ordered.map(sym).join(' < ')}. ${reason} ${t.text} ${t.note}`];
    }
    if(s.axis==='period'){
      const p=+s.period,heavy=p>5;
      return [heavy?`Знайдіть ${p===6?'лантаноїди (La–Lu)':'актиноїди (Ac–Lr)'}. Скільки елементів у періоді ${p} разом із винесеним рядом?`:`Знайдіть початок і кінець періоду ${p}. Як за атомними номерами обчислити кількість елементів?`,
      `Період ${p} починається з ${first.symbol} і закінчується ${last.symbol}. За номерами отримуємо ${last.number} − ${first.number} + 1 = ${list.length}.`+(heavy?' '+familyExtra[p===6?'lanthanide':'actinide']+' Винесення ряду економить місце й не створює нового періоду.':' Елементи розташовані за зростанням заряду ядра.')];
    }
    const g=+s.group;
    const note=g===1?familyNotes.alkali:g===3?'У цій схемі до групи 3 віднесено Sc і Y, а обидва винесені ряди показано окремо.':g===18?familyExtra.noble:g>=4&&g<=12?'Це стовпець d-блоку. За номером цієї групи не можна напряму визначати число електронів на зовнішньому рівні.':`Для перших двох представників характерна однакова кількість електронів на зовнішньому рівні (${detail(first).shells.at(-1)}).`;
    return [`З якого періоду починається група ${g}? Зіставте положення ${first.symbol} та ${last.symbol} і порахуйте елементи в цьому стовпці.`,`Початок групи ${g} у цій схемі припадає на період ${first.period}. Від ${first.symbol} до ${last.symbol} налічуємо ${list.length} ${list.length>=2&&list.length<=4?"елементи":"елементів"}. ${note}`];
  }
  function facts(e){
    const d=detail(e),pred=d.configurationPredicted?' (прогноз)':'';
    return [
      ['Атомний номер',e.number],['Група',e.group??'Винесений ряд',e.group!=null],['Період',e.period],
      ['Категорія',categoryLabels[e.category]],['Електронний блок',e.block+(e.block==='f'?' (умовно)':'')],
      ['Зайняті рівні',d.shells.length+pred],['Електрони на зовнішньому рівні',d.shells.at(-1)+pred],
      ['Розподіл за рівнями',d.shells.join(' · ')+pred],['Електронна конфігурація',d.cfg+pred],
      ['Електронегативність за Полінгом',electronegativity(d),Number.isFinite(d.en)],
      ['Ступені окиснення у сполуках (приклади)',oxidationInCompounds(d),!!d.ox],
      ['Ступінь окиснення у простій речовині','0',false],
      ['Проста речовина за 20 °C і 101,325 кПа',phaseAt20(e.number)||'Недостатньо даних',!!phaseAt20(e.number)],
      ['Заряд ядра',`+${e.number}e`],['Протони / електрони нейтрального атома',`${e.number} / ${e.number}`],
      ['Відносна атомна маса або [масове число ізотопу]',e.mass,false]
    ];
  }
  const notes=e=>detail(e).configurationPredicted?`<p>${e.symbol} · ${configurationNote(detail(e))}</p>`:'';
  function comparisonHTML(a,b){
    const other=facts(b);
    return `<div class="ex-result-head"><h2>Порівняння ${a.symbol} і ${b.symbol}</h2><button type="button" data-return>↑ До вибору</button></div>
      <p>Позначка = і фон виділяють однакові наведені значення. У d- та f-елементів зовнішні електрони не завжди охоплюють усі валентні електрони.</p>
      <table class="ex-pair" aria-label="Порівняння властивостей ${a.symbol} і ${b.symbol}"><thead><tr><th scope="col">Ознака</th>${[a,b].map(e=>`<th scope="col"><strong>${e.symbol}</strong> ${e.name}</th>`).join('')}</tr></thead>
      <tbody>${facts(a).map(([name,value,ok=true],i)=>{
        const [,second,valid=true]=other[i];
        const equal=ok&&valid&&value===second;
        return `<tr class="${equal?'same-value':''}"><th scope="row">${name}${equal?' <span aria-label="Однаково">=</span>':''}</th><td>${value}</td><td>${second}</td></tr>`;
      }).join('')}</tbody></table>${notes(a)}${notes(b)}
      <details><summary>Зіставити з висновком</summary><p>${compareText(a,b)}</p></details>`;
  }
export function initExplore(){
  const root=document.querySelector('#exploreApp');
  if(!root)return;
  const get=id=>root.querySelector('#'+id);
  const defaults={axis:'group',group:'1',period:'3',family:'alkali',block:'s',trend:'radius',direction:'group',first:'3',second:'11'};
  const state={...defaults};
  let mode='structure',slot='first',inspected=null,active=[],zoom='fit';
  const btn=(key,text)=>`<button type="button" ${key}>${text}</button>`;
  root.innerHTML=`
    <div class="learning-tabs ex-tabs" role="group" aria-label="Напрями дослідження">${Object.entries(sections).map(([key,label])=>btn('data-mode="'+key+'"',label)).join('')}</div>
    <div class="ex-toolbar learning-card">
      <div id="exploreControls"></div>
      <div class="ex-actions">
        <label class="learning-field">Масштаб<select id="exZoom"><option value="fit">Авто</option><option value="large">Збільшений</option><option value="xl">Великий</option></select></label>
        ${btn('id="exReset"','↻ Скинути вибір')}${btn('id="exWide"','На весь екран')}
      </div>
    </div>
    <div class="ex-layout">
      <section class="learning-card ex-map">
        <div id="exCaption" role="status"></div>
        <div id="exPan" hidden>${btn('id="exLeft" aria-label="Ліворуч"','←')}<input type="range" min="0" value="0" aria-label="Прокручування таблиці" id="exRange">${btn('id="exRight" aria-label="Праворуч"','→')}${btn('id="exFit"','Авто')}</div>
        <div class="periodic-scroll" id="exScroll" tabindex="0" role="region" aria-label="Таблиця дослідження з горизонтальним прокручуванням"><div class="explore-table" id="exploreTable"></div></div>
        <div id="exLegend"></div>
      </section>
      <aside class="ex-side" aria-label="Пояснення дослідження">
        <div id="exStudy" class="learning-card"></div>
        <div id="exCard" class="learning-card" hidden></div>
      </aside>
    </div>
    <section class="learning-card" id="exploreComparison" hidden></section>`;
  const table=get('exploreTable'),controls=get('exploreControls'),port=get('exScroll'),pan=get('exPan'),slider=get('exRange'),comparison=get('exploreComparison'),card=get('exCard');
  const option=(v,label,selected,off)=>`<option value="${v}"${String(v)===selected?' selected':''}${String(v)===off?' disabled':''}>${label}</option>`;
  const select=(key,label,values,off)=>`<label class="learning-field">${label}<select data-key="${key}">${values.map(([v,text])=>option(v,text,state[key],off)).join('')}</select></label>`;
  function renderControls(){
    root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.mode)));
    root.dataset.mode=mode;
    let html='';
    if(mode==='structure')html=select('axis','Дослідити',[['group','Групу'],['period','Період']])+select(state.axis,state.axis==='group'?'Номер групи':'Номер періоду',Array.from({length:state.axis==='group'?18:7},(_,i)=>[i+1,i+1]));
    if(mode==='families')html=select('family','Родина або категорія',Object.entries(categoryLabels));
    if(mode==='blocks')html=select('block','Електронний блок',['s','p','d','f'].map(k=>[k,k+'-блок']));
    if(mode==='trends')html=select('trend','Властивість',Object.entries(trends).map(([k,t])=>[k,t.title]))+select('direction','Приклад',[['group','У групі'],['period','У періоді']]);
    if(mode==='compare'){
      const all=elements.map(e=>[e.number,`${e.symbol} · ${e.name}`]);
      html=select('first','Перший елемент',all,state.second)+select('second','Другий елемент',all,state.first)+btn('data-result','До порівняння ↓');
    }
    controls.innerHTML=html;
  }
  function drawTable() {
    table.innerHTML = Array.from({length:18}, (_, i) => `<button type="button" data-axis="group" data-index="${i + 1}" aria-label="Група ${i + 1}" class="explore-axis" style="grid-column:${i + 2};grid-row:1">${i + 1}</button>`).join('')
      + Array.from({length:7}, (_, i) => `<button type="button" data-axis="period" data-index="${i + 1}" aria-label="Період ${i + 1}" class="explore-axis" style="grid-column:1;grid-row:${i + 2}">${i + 1}</button>`).join('')
      + '<span class="explore-series" style="grid-column:1 / span 3;grid-row:10">Лантаноїди</span><span class="explore-series" style="grid-column:1 / span 3;grid-row:11">Актиноїди</span>'
      + series.map(({ first, last, period, name }) => `<button type="button" class="explore-series-link" data-explore-series="${first}" style="grid-column:4;grid-row:${period + 1}" aria-label="${name}, елементи від ${first} до ${last}. Перейти до ряду нижче"><span>${first}–${last}</span><span aria-hidden="true">↓</span></button>`).join('')
      + elements.map(e => {
        const f = e.category === 'lanthanide' || e.category === 'actinide';
        const row = f ? (e.period === 6 ? 10 : 11) : e.period + 1;
        const col = f ? 4 + e.number - (e.period === 6 ? 57 : 89) : e.group + 1;
        return `<button type="button" class="explore-element cat-${e.category}" data-explore-element="${e.number}" style="grid-column:${col};grid-row:${row}" aria-label="${e.name}, ${e.symbol}, номер ${e.number}"><small>${e.number}</small><strong>${e.symbol}</strong></button>`;
      }).join('');
  }

  function matches(e) {
    if (mode === 'structure') return state.axis === 'period' ? e.period === Number(state.period) : e.group === Number(state.group) && e.block !== 'f';
    if (mode === 'families') return e.category === state.family;
    if (mode === 'blocks') return e.block === state.block;
    if (mode === 'trends') return example(state.trend,state.direction).ids.includes(e.number);
    return [state.first, state.second].includes(String(e.number));
  }

  drawTable();
  const syncSeries=bindSeries(table);
  const cells=[...table.querySelectorAll('[data-explore-element]')];
  const cell=n=>table.querySelector(`[data-explore-element="${n}"]`);
  function panState(){
    const limit=port.scrollWidth-port.clientWidth;
    pan.hidden=limit<2;
    slider.max=limit;
    slider.value=port.scrollLeft;
    get('exLeft').disabled=port.scrollLeft<1;
    get('exRight').disabled=port.scrollLeft>=limit-1;
  }
  function locate(n){
    const target=cell(n);
    if(!target||!port.clientWidth)return;
    const r=target.getBoundingClientRect();
    port.scrollLeft+=r.left-port.getBoundingClientRect().left+(r.width-port.clientWidth)/2;
    panState();
  }
  function align(){
    const ordered=active.map(e=>cell(e.number)).sort((a,b)=>a.offsetLeft-b.offsetLeft);
    if(!ordered.length)return;
    const a=ordered[0],b=ordered.at(-1);
    if(b.offsetLeft-a.offsetLeft+b.offsetWidth+10>port.clientWidth)locate(mode==='compare'?state[slot]:a.dataset.exploreElement);
    else{
      port.scrollLeft+=(a.getBoundingClientRect().left+b.getBoundingClientRect().right-port.clientWidth)/2-port.getBoundingClientRect().left;
      panState();
    }
  }
  function jump(el){
    el.tabIndex=-1;
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'start'});
  }
  function closeCard(){
    if(inspected)cell(inspected).classList.remove('ex-inspected');
    inspected=null;
    card.hidden=true;
    card.replaceChildren();
  }
  function inspect(e){
    closeCard();
    inspected=e.number;
    cell(inspected).classList.add('ex-inspected');
    card.innerHTML=`<h2>${e.symbol} · ${e.name}</h2><b>${matches(e)?'У поточній добірці':'Поза поточною добіркою'}</b>
      ${btn('data-close','Закрити картку')}<dl>${facts(e).map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>${notes(e)}`;
    card.hidden=false;
    const r=card.getBoundingClientRect();
    if(r.top<145||r.top>innerHeight-140)jump(card);
  }
  function refresh(focusNumber){
    closeCard();
    renderControls();
    active=elements.filter(matches);
    const trend=mode==='trends'?example(state.trend,state.direction):null;
    const pair=mode==='compare';
    const title={structure:(state.axis==='group'?'Група ':'Період ')+state[state.axis],families:categoryLabels[state.family],blocks:state.block+'-блок',trends:trends[state.trend].title,compare:'Порівняння'}[mode];
    for(const b of cells){
      const e=byNumber.get(+b.dataset.exploreElement),on=matches(e);
      b.dataset.block=e.block;
      b.classList.toggle('is-highlighted',on);
      b.classList.toggle('is-muted',!on);
      const rank=trend?trend.ordered.indexOf(e.number):-1;
      const en=rank>=0&&state.trend==='en'?electronegativity(detail(e)):'';
      b.querySelector('small').textContent=e.number;
      b.querySelector('strong').textContent=e.symbol;
      b.querySelector('span')?.remove();
      if(rank>=0){
        b.style.setProperty('--shade',Math.round(12+70*rank/(trend.ids.length-1))+'%');
        b.insertAdjacentHTML('beforeend',`<span>${en||trend.arrow}</span>`);
      }
      b.setAttribute('aria-label',`${e.name}, ${e.symbol}, номер ${e.number}${on?', виділено':''}${en?', електронегативність '+en:''}`);
    }
    table.querySelectorAll('[data-axis]').forEach(b=>b.setAttribute('aria-pressed',String(mode==='structure'&&b.dataset.axis===state.axis&&b.dataset.index===state[state.axis])));
    syncSeries();
    get('exCaption').innerHTML=pair?'Оберіть позицію, потім елемент у таблиці. '+['first','second'].map((k,i)=>btn(`data-slot="${k}" aria-pressed="${slot===k}"`,`${i+1} · ${sym(state[k])}`)).join(' ')+`<span id="exWarn"></span>`:
      `<strong>${title}</strong> · Виділено ${active.length}`+(trend?` · ${trend.arrow} зростання`:'');
    get('exLegend').innerHTML=(mode==='blocks'?['s','p','d','f'].map(k=>btn(`data-color="${k}" aria-pressed="${state.block===k}"`,k+'-блок')).join(' ')+'<br>Обидва винесені ряди умовно віднесено до f-блоку. ':trend?`Менше <i></i> більше · ${trend.arrow} напрям зростання. Колір показує порядок, без числового масштабу. ${state.trend==='en'?'Числа під символами за шкалою Полінга. ':''}`:'Колір позначає категорію. ')+`Суцільна рамка позначає вибір. ${pair?'Натисніть номер позиції, щоб знайти елемент і вибрати йому заміну.':'Пунктир позначає відкриту картку. Номери стовпців і рядків відкривають групу або період.'}`;
    const [q,answer]=study(mode,state,active);
    get('exStudy').innerHTML=`<h2>Спрогнозуйте</h2><p>${q}</p><b>Дослідіть і порівняйте</b><p>${pair?'Зіставте дані в таблиці нижче.': 'Відкрийте картки елементів, натискаючи їхні символи.'} Сформулюйте висновок.</p>
      ${pair?btn('data-result','До порівняння ↓'):`<details><summary>Виділені елементи (${active.length})</summary>${active.map(e=>btn(`data-find="${e.number}"`,e.symbol)).join(' ')}</details>`}
      <details><summary>Перевірте свій висновок</summary><p>${answer}</p></details>`;
    comparison.hidden=!pair;
    comparison.innerHTML=pair?comparisonHTML(byNumber.get(+state.first),byNumber.get(+state.second)):'';
    if(focusNumber)locate(focusNumber);else align();
  }
  function scale(v){
    zoom=v;
    root.dataset.zoom=zoom;
    get('exZoom').value=zoom;
    if(inspected)locate(inspected);else align();
  }
  root.addEventListener('change',({target:t})=>{
    if(t===get('exZoom'))return scale(t.value);
    const k=t.dataset.key;
    if(!k)return;
    state[k]=t.value;
    if(mode==='compare')slot=k==='first'?'second':'first';
    refresh(mode==='compare'?t.value:null);
    controls.querySelector(`[data-key="${k}"]`).focus({preventScroll:true});
  });
  port.addEventListener('scroll',panState);
  slider.oninput=()=>port.scrollLeft=+slider.value;
  get('exLeft').onclick=()=>port.scrollLeft-=port.clientWidth*.7;
  get('exRight').onclick=()=>port.scrollLeft+=port.clientWidth*.7;
  get('exFit').onclick=()=>scale('fit');
  get('exReset').onclick=()=>{
    Object.assign(state,defaults);
    slot='first';
    refresh();
    scale('fit');
    port.scrollLeft=0;
    panState();
  };
  function screen(){
    const wide=document.fullscreenElement===root||root.classList.contains('ex-wide');
    get('exWide').textContent=wide?'Вийти з повного екрана':'На весь екран';
    document.documentElement.classList.toggle('ex-lock',root.classList.contains('ex-wide'));
    requestAnimationFrame(align);
  }
  document.addEventListener('fullscreenchange',screen);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&root.classList.contains('ex-wide')){root.classList.remove('ex-wide');screen();}
  });
  get('exWide').onclick=async()=>{
    if(document.fullscreenElement===root)return document.exitFullscreen();
    if(!root.classList.contains('ex-wide')){
      try{await root.requestFullscreen();return;}catch{}
    }
    root.classList.toggle('ex-wide');
    screen();
  };
  root.addEventListener('click',event=>{
    const b=event.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if(d.mode){mode=d.mode;slot='first';refresh();}
    if(d.axis){mode='structure';state.axis=d.axis;state[d.axis]=d.index;refresh();}
    if(d.color){state.block=d.color;refresh();}
    if(d.slot){slot=d.slot;locate(state[slot]);root.querySelectorAll('[data-slot]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));get('exWarn').textContent='';}
    if('result' in d)jump(comparison);
    if('return' in d)jump(controls);
    if('close' in d){const old=cell(inspected);closeCard();old.focus();old.scrollIntoView({block:'nearest'});}
    if(d.find){locate(d.find);cell(d.find).focus();cell(d.find).scrollIntoView({block:'nearest'});}
    if(d.exploreElement){
      const n=d.exploreElement;
      if(mode!=='compare')return inspect(byNumber.get(+n));
      const other=slot==='first'?'second':'first';
      if(n===state[other]){get('exWarn').textContent='Цей елемент уже є в парі. Оберіть інший.';return;}
      state[slot]=n;
      slot=other;
      refresh(n);
    }
  });
  refresh();
  new ResizeObserver(()=>inspected?locate(inspected):align()).observe(port);
}