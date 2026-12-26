import { elements as source, categoryLabels } from '../data/elements.js?v=20261226a';
import { elementDetails } from '../data/details.js?v=20261226e';

export { categoryLabels };

const plural = new Intl.PluralRules('uk');
export function particleCount(n, stem = 'електрон') {
  const ending = {one:'', few:'и', many:'ів'}[plural.select(n)];
  return n + ' ' + stem + ending;
}

export function electronegativity(d) {
  if (!Number.isFinite(d.en)) return 'Немає даних у таблиці';
  return d.en.toFixed(2).replace('.', ',') + (d.enEstimated ? ' (оцінка)' : '');
}

export function oxidationInCompounds(d) {
  if (!d.ox) return d.n === 2 || d.n === 10 || d.n === 18
    ? 'Немає типових прикладів' : 'Недостатньо даних';
  return d.ox + (d.oxPredicted ? ' (прогноз)' : '');
}

export function configurationNote(d) {
  if (!d.configurationPredicted) return '';
  if (!d.alternativeCfg) return 'Конфігурація та розподіл за рівнями є розрахунковими.';
  const [main, other] = d.n === 110 ? ['PubChem', 'RSC'] : ['RSC', 'PubChem'];
  return 'Прогнози різняться. У картці й моделі використано варіант ' + main +
    '. Інший варіант (' + other + ') ' + d.alternativeCfg + '.';
}
export const detailsByNumber = new Map(elementDetails.map(item => [item.n, item]));
export const elements = source;
export function fullConfiguration(cfg) {
  return cfg.replace(/^\[(\w+)\]/, (_, symbol) => fullConfiguration(detailsByNumber.get(elements.find(e => e.symbol === symbol).number).cfg));
}
export const byNumber = new Map(elements.map(element => [element.number, element]));
export const topics = {
  mixed: 'Змішане тренування', identity: 'Упізнай елемент', position: 'Знайди місце',
  families: 'Родини й блоки', atom: 'Будова атома', trends: 'Порівняй властивості'
};
export const trends = {
  nonmetallic: {
    title: 'Неметалічний характер', direction: '→ у періоді · ↑ у групі',
    text: 'У головних групах неметалічні властивості загалом посилюються зліва направо в періоді та знизу вгору у групі.',
    example: [14,15,16,17], exampleText: 'Від Si до Cl неметалічний характер посилюється.',
    note: 'Благородні гази в цьому порівнянні не враховуємо.'
  },
  ionisation: {
    title: 'Перша енергія йонізації', direction: '→ у періоді · ↑ у групі',
    text: 'Це найменша енергія, потрібна для відриву одного електрона від ізольованого атома в основному стані в газовій фазі.',
    example: [3,11,19], exampleText: 'Від Li до Na і K перша енергія йонізації зменшується.',
    note: 'У періоді є винятки. Наприклад, у Al електрон 3p відірвати легше, ніж електрон 3s у Mg.'
  },
  radius: {
    title: 'Атомний радіус', direction: '← у періоді · ↓ у групі',
    text: 'Зазвичай радіус зростає вниз у групі та зменшується зліва направо в періоді. Нові енергетичні рівні збільшують розмір атома; у межах періоду посилюється притягання електронів до ядра.',
    example: [3, 11, 19], exampleText: 'Li → Na → K: радіус зростає вниз у групі.',
    note: 'Це якісна тенденція, а не числова шкала. Радіус залежить від способу визначення; для перехідних елементів зміни складніші.'
  },
  en: {
    title: 'Електронегативність', direction: '→ у періоді · ↑ у групі',
    text: 'Здатність атома притягувати спільні електрони в хімічному зв’язку загалом зростає вправо в періоді та вгору в групі. Флуор має найбільше значення за шкалою Полінга.',
    example: [11, 12, 13, 14, 15, 16, 17], exampleText: 'Na → Cl: електронегативність зростає в третьому періоді.',
    note: 'Загальна тенденція має винятки. Для частини елементів значення не визначене; відсутність даних не означає нуль.'
  },
  metallic: {
    title: 'Металічний характер', direction: '← у періоді · ↓ у групі',
    text: 'Для елементів головних груп металічний характер загалом посилюється вниз у групі та вліво в періоді. Метали схильні віддавати електрони й утворювати катіони.',
    example: [3, 11, 19], exampleText: 'Li → Na → K: металічний характер посилюється.',
    note: 'Це загальна закономірність, а не універсальна числова характеристика. Гідроген у першій групі є неметалом.'
  }
};

export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function questionBank(limit=20) {
  const pool=elements.filter(e=>e.number<=limit), bank=[];
  const advanced=limit===118, applied=limit>20;
  const range=n=>Array.from({length:n},(_,i)=>String(i+1));
  function add(topic,id,prompt,answer,others,explanation,hint){
    const options=[...new Set([answer,...others])].slice(0,4);
    if(options.length!==4) throw Error(id);
    bank.push({topic,id,prompt,answer,options,explanation,hint,kind:id.split('-')[0]});
  }
  function numbers(n,common=[]){
    return [...common,...shuffle([-1,1,-2,2,-3,3,4,5].map(k=>n+k))].filter(x=>x>=0&&x<=118).map(String);
  }
  const families={
    alkali:'Це метал першої групи. У його атома один електрон на зовнішньому рівні.',
    alkaline:'Це метал другої групи. Зовнішня електронна конфігурація його атома має вигляд ns².',
    halogen:'До галогенів належать елементи групи 17.',
    noble:'Це елемент групи 18. У таблиці цю родину позначено як благородні гази.',
    transition:'Ця позиція розташована в центральній частині таблиці між s- та p-блоками.',
    lanthanide:'Елементи з номерами 57–71 утворюють ряд лантаноїдів шостого періоду.',
    actinide:'Елементи з номерами 89–103 утворюють ряд актиноїдів сьомого періоду.',
    metalloid:'У цій таблиці до металоїдів віднесено B, Si, Ge, As, Sb і Te. Межі цієї категорії в різних джерелах можуть відрізнятися.',
    nonmetal:'У легенді неметали поза родинами галогенів і благородних газів виділено окремо.',
    'post-transition':'У цій легенді метали p-блоку виділено в категорію «Інші метали».'
  };
  for(const e of pool){
    const {number:z,symbol:s,name,period:p,group:g,block:b,category:c}=e;
    const d=detailsByNumber.get(z), label=`${name} (${s})`, pos=`${p}-й період`+(g?`, група ${g}`:'');
    const others=shuffle(pool.filter(o=>o!==e));
    if(applied) others.sort((a,b)=>Number(b.period===p||b.group===g)-Number(a.period===p||a.group===g));
    const clue=`Знайдіть елемент за його місцем у таблиці (${pos}).`;
    const desc=`${label} має атомний номер ${z}. Це означає, що в ядрі ${particleCount(z,'протон')}.`;
    const nucleus=`Ядро містить ${particleCount(z,'протон')}. Кожний протон має заряд +e, тому заряд ядра дорівнює +${z}e.`;
    const neutral=`У нейтральному атомі ${s} заряди протонів та електронів компенсуються. Кількість електронів дорівнює атомному номеру ${z}.`;
    const notation=`Символ ${s} позначає елемент ${name}. ${pos}.`;
    add('identity',`symbol-${z}`,`Який хімічний символ має ${name}?`,s,others.map(o=>o.symbol),notation,clue);
    add('identity',`name-${z}`,`Яка українська назва елемента ${s}?`,name,others.map(o=>o.name),notation,`Знайдіть у таблиці клітинку з атомним номером ${z}.`);
    add('identity',`number-${z}`,applied?`Який елемент має заряд ядра +${z}e?`:`Який елемент має атомний номер ${z}?`,label,others.map(o=>`${o.name} (${o.symbol})`),desc,applied?'Число елементарних позитивних зарядів дорівнює атомному номеру.':`Шукайте в межах періоду ${p}.`);
    const target=advanced?`елемент із зарядом ядра +${z}e`:applied?`елемент з атомним номером ${z}`:label;
    if(g) add('position',`group-${z}`,`У якій групі розташований ${target}?`,String(g),shuffle(range(18)),
      `${label} належить до групи ${g}. Простежте вертикальний стовпець від ${s} до його номера.`+(z===2?' Гелій має завершений перший рівень 1s² і належить до благородних газів.':''),
      'Групи пронумеровано від 1 до 18. Знайдіть номер над вертикальним стовпцем елемента.');
    const periodWhy=!g?`Винесений ряд є продовженням періоду ${p} після ${p===6?'Ba':'Ra'}.`:z===46?'Паладій стоїть між Rh та Ag у п’ятому періоді, хоча в основному стані має лише чотири зайняті рівні.':z>=103?'Від клітинки елемента простежте горизонтальний ряд до номера періоду зліва.':`Розподіл електронів за рівнями (${d.shells.join(', ')}) показує, що найвищий зайнятий рівень цього атома має номер ${p}.`;
    add('position',`period-${z}`,`У якому періоді розташований ${target}?`,String(p),shuffle(range(7)),`${label} належить до періоду ${p}. ${periodWhy}`,'Період визначають за горизонтальним рядом. Два винесені ряди продовжують основні періоди.');
    const cfgHint=d.cfg.includes('[')?'До кількості електронів благородного газу у квадратних дужках додайте суму верхніх індексів.':'Додайте верхні індекси. У нейтральному атомі сума дорівнює атомному номеру.';
    const cfgTarget=applied&&z<103?`елемент з електронною конфігурацією нейтрального атома ${d.cfg}`:label;
    if(b!=='f'&&z<103) add('families',`block-${z}`,`До якого електронного блоку належить ${cfgTarget}?`,b,['s','p','d','f'],
      `${label} належить до ${b}-блоку. `+(z===2?'У конфігурації 1s² зайнятий лише s-підрівень, хоча Гелій належить до групи 18.':b==='d'?`У цій частині періоду заповнюється ${p-1}d-підрівень. Порядок запису підрівнів сам по собі не визначає блок.`:`У цій частині періоду заповнюється ${p}${b}-підрівень.`),
      z===2?'Які підрівні може містити перший енергетичний рівень?':'З’ясуйте, який підрівень заповнюється в цій частині періоду.');
    add('families',`family-${z}`,`До якої категорії за легендою таблиці належить ${advanced&&z<103?cfgTarget:target}?`,categoryLabels[c],shuffle(Object.values(categoryLabels)),
      `${name} (${s}, ${pos}) належить до категорії «${categoryLabels[c]}». ${z===1?'Гідроген є неметалічним елементом, хоча розташований у першій групі.':families[c]}`,advanced&&z<103?cfgHint:'Знайдіть клітинку елемента й зіставте її колір із легендою.');
    add('atom',`protons-${z}`,advanced?`Скільки протонів містить ядро ізотопу елемента ${s} незалежно від числа нейтронів?`:`Скільки протонів містить ядро атома ${s}?`,String(z),numbers(z),desc,'Атомний номер показує кількість протонів. Зміна числа нейтронів його не змінює.');
    add('atom',`electrons-${z}`,`Скільки електронів містить нейтральний атом ${s}?`,String(z),numbers(z),neutral,'Знайдіть число протонів і врахуйте, що сумарний заряд атома дорівнює нулю.');
    if(z>=103) continue;
    const core=d.cfg.match(/^\[(\w+)\]/)?.[1];
    const terms=[...(core?[elements.find(o=>o.symbol===core).number]:[]),...Array.from(d.cfg.matchAll(/[spdf]([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g),m=>Number([...m[1]].map(v=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(v)).join('')))];
    add('identity',`cfg-${z}`,`Нейтральний атом якого елемента в основному стані має електронну конфігурацію ${d.cfg}?`,s,others.map(o=>o.symbol),
      (core?`Запис [${core}] позначає ${particleCount(terms[0])}. `:'')+(terms.length>1?`${terms.join(' + ')} = ${z}. `:'')+`У нейтральному атомі ${particleCount(z)}, отже Z = ${z}. Це ${label}.`,cfgHint);
    add('atom',`charge-${z}`,`Який заряд ядра атома ${s} в одиницях елементарного заряду?`,'+'+z,shuffle(['−'+z,'0',...numbers(z).map(v=>'+'+v).filter(v=>v!=='+0')]),nucleus,'Урахуйте знак заряду протона. Електрони до складу ядра не входять.');
    const shells=d.shells, wrong=[];
    for(let i=shells.length-2;i>=0;i--)for(let k=1;k<=Math.min(shells[i]-1,3);k++){
      const v=[...shells];v[i]-=k;v[i+1]+=k;
      if(v[i+1]<=2*(i+2)**2)wrong.push(v.join(' · '));
    }
    const shellText=shells.join(' · ');
    add('atom',`shells-${z}`,`Як розподілені електрони за енергетичними рівнями нейтрального атома ${s} в основному стані?`,shellText,
      [...wrong,...others.filter(o=>o.number<103).map(o=>detailsByNumber.get(o.number).shells.join(' · '))],
      `Згрупуйте підрівні конфігурації ${d.cfg} за номером рівня та додайте кількості електронів у кожній групі.`+(core?` Внутрішні рівні [${core}] мають такий розподіл електронів (${detailsByNumber.get(terms[0]).shells.join(', ')}).`:'')+` Розподіл за рівнями від першого до останнього зайнятого становить ${shellText}. Разом ${particleCount(z)}.`+(z===46?' У Pd підрівень 4d заповнений, а 5s порожній.':''),
      'Перевірте суму електронів і порядок заповнення підрівнів. Однакова сума ще не гарантує правильного розподілу.');
  }
  for(const [z,ion,k] of [[3,'Li⁺',1],[8,'O²⁻',-2],[9,'F⁻',-1],[11,'Na⁺',1],[12,'Mg²⁺',2],[13,'Al³⁺',3],[16,'S²⁻',-2],[17,'Cl⁻',-1],[19,'K⁺',1],[20,'Ca²⁺',2],[26,'Fe³⁺',3],[29,'Cu²⁺',2]]){
    if(z>limit)continue;
    const n=z-k, change=k>0?'втрачає':'приєднує', calculation=`${z} ${k>0?'−':'+'} ${Math.abs(k)} = ${n}`;
    add('atom','ion-'+z,`Скільки електронів містить йон ${ion}?`,String(n),numbers(n,[z,z+k,Math.abs(k)]),
      `Нейтральний атом ${byNumber.get(z).symbol} містить ${particleCount(z)}. Під час утворення йона ${ion} атом ${change} ${particleCount(Math.abs(k))}. Отже, ${calculation}. Кількість протонів залишається незмінною.`,
      'Почніть з атомного номера. Додатний заряд означає втрату електронів, від’ємний означає їх приєднання.');
    if(advanced) add('atom','inverse-'+z,`Йон містить ${particleCount(n)} і має заряд ${k>0?'+':'−'}${Math.abs(k)} в одиницях e. Скільки протонів у його ядрі?`,String(z),numbers(z,[n,n-k,Math.abs(k)]),
      `Заряд йона в одиницях e дорівнює різниці між числом протонів і числом електронів. Тому ${n} ${k>0?'+':'−'} ${Math.abs(k)} = ${z}. Це йон ${ion}.`,'Виразіть кількість протонів через заряд йона та кількість електронів.');
  }
  const substances=[
    [1,'H₂','водень','азот','кисень'],[6,'C','вуглець','кремній','сірка'],[7,'N₂','азот','кисень','водень'],
    [8,'O₂','кисень','озон','азот'],[9,'F₂','фтор','хлор','водень'],[14,'Si','кремній','вуглець','сірка'],
    [16,'S','сірка','фосфор','вуглець'],[26,'Fe','залізо','мідь','цинк'],[29,'Cu','мідь','залізо','цинк'],
    [47,'Ag','срібло','золото','мідь'],[79,'Au','золото','срібло','мідь']
  ];
  for(const [z,formula,answer,a,b] of substances){
    if(z>limit)continue;
    const {name,symbol}=byNumber.get(z);
    const prompt=z===6?'Яка спільна назва простих речовин, до яких належать алмаз і графіт?':z===16?'Як називається проста речовина, поширена молекулярна форма якої має формулу S₈?':`Як називається проста речовина з формулою ${formula}?`;
    add('identity','simple-'+z,prompt,answer,[name.toLowerCase(),a,b],
      `${name} (${symbol}) позначає хімічний елемент. У цьому завданні проста речовина має назву «${answer}». `+(z===8?'Молекула кисню O₂ містить два атоми, а молекула озону O₃ містить три атоми того самого елемента.':z===6?'Алмаз і графіт є алотропними модифікаціями вуглецю. Їхні кристалічні структури різні.':z===16?'Молекула S₈ містить вісім атомів одного елемента.':formula.includes('₂')?'Нижній індекс 2 вказує на два атоми в молекулі.':'У формулі цієї простої речовини використовують символ відповідного елемента.'),
      z===8?'Зверніть увагу на число атомів у молекулі.':z===6?'Визначте, атоми якого елемента утворюють обидві кристалічні структури.':'Назва хімічного елемента й назва його простої речовини можуть відрізнятися.');
  }
  for(const [z,formula,answer,why,eq] of [
    [6,'CO₂','+4','Ступінь окиснення Оксигену тут дорівнює −2.','x + 2 · (−2) = 0, звідси x = +4'],
    [7,'NH₃','−3','Ступінь окиснення Гідрогену тут дорівнює +1.','x + 3 · (+1) = 0, звідси x = −3'],
    [8,'H₂O₂','−1','Ступінь окиснення Гідрогену дорівнює +1. У пероксидах два атоми Оксигену сполучені між собою.','2 · (+1) + 2x = 0, тому 2x = −2 і x = −1'],
    [16,'SO₂','+4','Ступінь окиснення Оксигену тут дорівнює −2.','x + 2 · (−2) = 0, звідси x = +4'],
    [17,'NaCl','−1','Ступінь окиснення Натрію в цій солі дорівнює +1.','(+1) + x = 0, звідси x = −1'],
    [26,'Fe₂O₃','+3','Ступінь окиснення Оксигену в цьому оксиді дорівнює −2.','2x + 3 · (−2) = 0, тому 2x = 6 і x = +3']
  ]){
    if(z>limit)continue;
    const s=byNumber.get(z).symbol;
    add('atom','ox-'+z,`Який ступінь окиснення має ${s} у сполуці ${formula}?`,answer,[answer.replace(/[+−]/,v=>v==='+'?'−':'+'),...shuffle(['+1','−1','−2','+2','+3','−3','+4','0'])],
      `${why} Позначимо ступінь окиснення ${s} через x. Сума з урахуванням індексів дорівнює нулю. ${eq}.`,
      'Складіть рівняння, врахувавши кількість атомів кожного елемента. Сума ступенів окиснення всіх атомів у формульній одиниці нейтральної сполуки дорівнює нулю.'+(z===8?' Почніть із Гідрогену.':''));
  }
  const pairs=[[3,11],[11,19],[4,12],[12,20],[9,17],[3,9],[11,17],[12,16],[13,17],[6,9],[14,17],[8,9],[19,37],[20,38],[17,35],[35,53],[11,35],[12,34]];
  for(const [a,b] of pairs){
    if(b>limit)continue;
    const x=byNumber.get(a),y=byNumber.get(b),u=x.symbol,v=y.symbol;
    const dx=detailsByNumber.get(a),dy=detailsByNumber.get(b);
    const group=x.group===y.group, period=x.period===y.period;
    const reason=group?`${u} розташований вище за ${v} у групі ${x.group}.`:period?`${v} розташований праворуч від ${u} у періоді ${x.period}.`:`${v} розташований правіше, але нижче за ${u}. Напрями тенденцій суперечать один одному, тому порівнюємо табличні значення.`;
    if(dx.en!==dy.en)add('trends',`en-${a}-${b}`,`Який із двох елементів, ${u} чи ${v}, має вищу електронегативність за шкалою Полінга?`,dx.en>dy.en?u:v,
      [dx.en>dy.en?v:u,'Значення однакові','Для обох немає даних'],
      `${reason} За шкалою Полінга ${u} має значення ${electronegativity(dx)}, а ${v} має ${electronegativity(dy)}. Спільні електрони сильніше притягує ${dx.en>dy.en?u:v}.`,
      group||period?'Електронегативність загалом зростає вправо в періоді та вгору в групі.':'Зіставте значення за шкалою Полінга в картках обох елементів.');
    if(!group&&!period)continue;
    const larger=group?v:u;
    add('trends',`radius-${a}-${b}`,`Який із двох атомів, ${u} чи ${v}, за загальною тенденцією має більший радіус?`,larger,[group?u:v,'Радіуси однакові','Потрібно знати масові числа ізотопів'],
      `${reason} `+(group?`Кількість зайнятих рівнів в атомі ${u} становить ${x.period}, а в атомі ${v} становить ${y.period}. Додатковий рівень збільшує радіус атома ${v}.`:`Обидва атоми мають однакову кількість зайнятих рівнів. У ${v} більший ефективний заряд ядра для зовнішніх електронів, тому його радіус зазвичай менший. Більший радіус має ${u}.`),
      group?'Порівняйте кількість зайнятих енергетичних рівнів.':'З’ясуйте, як змінюється притягання зовнішніх електронів до ядра вздовж періоду.');
  }
  if(advanced)for(const row of [[3,11,19],[4,12,20],[9,17,35],[17,35,53],[3,6,9],[11,14,17],[12,13,16],[19,20,35]]){
    const symbols=row.map(z=>byNumber.get(z).symbol);
    for(const property of ['en','radius']){
      const en=property==='en', group=byNumber.get(row[0]).group===byNumber.get(row[1]).group;
      const [a,b,c]=(en===group?[...symbols].reverse():symbols);
      const correct=[a,b,c].join(' → '), direction=group?(en?'угору в групі':'вниз у групі'):(en?'праворуч у періоді':'ліворуч у періоді');
      add('trends',`${en?'orderEN':'orderRadius'}-${row.join('-')}`,`У якому ряду ${en?'електронегативність за шкалою Полінга':'атомний радіус за загальною тенденцією'} зростає від першого елемента до останнього (${[...symbols].sort().join(', ')})?`,correct,
        shuffle([[c,b,a],[a,c,b],[b,a,c],[b,c,a],[c,a,b]]).map(v=>v.join(' → ')),
        `Для цих елементів ${en?'електронегативність':'радіус'} зростає ${direction}. Отже, ${correct}. `+(en?row.map(z=>`${byNumber.get(z).symbol} (${electronegativity(detailsByNumber.get(z))})`).join(', ')+'.':group?'Кожний наступний атом має більше зайнятих рівнів.':'У напрямку до початку періоду притягання зовнішніх електронів до ядра загалом слабшає.'),
        'Визначте, чи належать усі три елементи до одного періоду або однієї групи. Почніть із найменшого значення.');
    }
  }
  return bank;
}

export function makeRound(topic='mixed',limit=20){
  const bank=questionBank(limit);
  function select(key,count){
    const buckets=new Map();
    for(const q of shuffle(bank.filter(item=>item.topic===key))){
      if(!buckets.has(q.kind))buckets.set(q.kind,[]);
      buckets.get(q.kind).push(q);
    }
    const chosen=[];
    const used=new Set();
    while(chosen.length<count){
      const active=shuffle([...buckets.values()].filter(list=>list.length));
      if(!active.length)break;
      for(const list of active){
        const unused=list.findIndex(q=>!used.has(q.id.split('-')[1]));
        const [q]=list.splice(Math.max(0,unused),1);
        chosen.push(q);
        used.add(q.id.split('-')[1]);
        if(chosen.length===count)break;
      }
    }
    return chosen;
  }
  const chosen=topic==='mixed'?Object.keys(topics).filter(t=>t!=='mixed').flatMap(t=>select(t,2)):select(topic,10);
  return shuffle(chosen).map(q=>({...q,options:shuffle(q.options)}));
}
