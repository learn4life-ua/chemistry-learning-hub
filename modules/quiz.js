(() => {
 const quiz = JSON.parse(document.getElementById('quiz-data').textContent);
 const letters=['А','Б','В','Г','Д'];
 // МОН, наказ № 373: додаток 5, таблиця 7 (хімія, 2026). Індекс 0 відповідає 5 балам.
 const nmtChemistry2026=[100,109,118,125,131,134,137,140,143,145,147,148,149,150,151,152,156,160,164,166,169,173,176,179,184,189,194,200];
 const form=document.getElementById('mod-form'), area=document.getElementById('mod-questions');
 const result=document.getElementById('mod-result'), submit=document.getElementById('mod-submit');
 function format(e, raw){
 const text=String(raw);
 const re=/\[\[([^\[\]|]+)\|([^\[\]|]+)\]\]/g;
 if(!re.test(text)){e.textContent=text;return;}
 re.lastIndex=0;e.textContent='';
 let cursor=0,m;
 while((m=re.exec(text))){
  e.append(document.createTextNode(text.slice(cursor,m.index)));
  const ns='http://www.w3.org/1998/Math/MathML', math=document.createElementNS(ns,'math'), f=document.createElementNS(ns,'mfrac');
  math.setAttribute('class','mod-frac');math.setAttribute('aria-label',m[1]+' поділити на '+m[2]);
  for(const value of [m[1],m[2]]){const part=document.createElementNS(ns,'mtext');part.textContent=value;f.append(part);}
  math.append(f);e.append(math);cursor=re.lastIndex;
 }
 e.append(document.createTextNode(text.slice(cursor)));
}
function plain(text){return String(text).replace(/\[\[([^\[\]|]+)\|([^\[\]|]+)\]\]/g,'$1 поділити на $2');}
 const node=(tag,text,klass) => {const e=document.createElement(tag);if(text!==undefined)format(e,text);if(klass)e.className=klass;return e;};
 const radio=(name,value,label) => {const input=node('input');input.type='radio';input.name=name;input.value=String(value);if(label)input.setAttribute('aria-label',label);return input;};
 const max=q=>q.t==='match'?q.a.length:q.t==='single'?1:2;
 function numericCorrect(value, target){
   return typeof value==='string'&&/^\s*[+−-]?\d+(?:[.,]\d+)?\s*$/.test(value)&&Math.abs(Number(value.trim().replace(',', '.').replace('−','-'))-target)<1e-9;
 }
 function gradeQuestion(q,value){
   if(q.t==='split')return q.a.filter((correct,i)=>numericCorrect(value[i],correct)).length;
   if(q.t==='match')return q.a.filter((correct,i)=>value[i]===String(correct)).length;
   if(q.t==='single')return value===String(q.a)?1:0;
   return numericCorrect(value,q.a)?2:0;
 }
 function correctText(q){
   if(q.t==='match')return q.a.map((x,i)=>(i+1)+' - '+letters[x]).join(', ');
   if(q.t==='single')return letters[q.a]+': '+q.opts[q.a];
   if(q.t==='split')return q.a.map((x,i)=>(i+1)+') '+String(x).replace('.',',')).join('; ');
   return String(q.a).replace('.',',');
 }
 const feedback=[];
 quiz.forEach((q,i)=>{
   const n=i+1, name='q'+n, field=node('fieldset',undefined,'mod-question');
   field.append(node('legend',n+'. '+q.q));
   if(q.t==='single'){
     const grid=node('div',undefined,'mod-options');
     q.opts.forEach((opt,j)=>{const label=node('label',undefined,'mod-choice');label.append(radio(name,j),node('strong',letters[j]),node('span',opt));grid.append(label);});
     field.append(grid);
   }else if(q.t==='match'){
     const table=node('table',undefined,'mod-match'), head=node('thead'), tr=node('tr'), body=node('tbody');
     const mark=(text,scope)=>{const e=node('th',text);e.scope=scope;return e;};
     tr.append(mark('Позиція','col'));
     const bank=node('ul',undefined,'mod-match-bank');q.opts.forEach((o,j)=>{bank.append(node('li',letters[j]+': '+o));tr.append(mark(letters[j],'col'));});field.append(bank);
     head.append(tr);
     q.rows.forEach((row,k)=>{const line=node('tr');line.append(mark((k+1)+'. '+row,'row'));q.opts.forEach((o,j)=>{
        const cell=node('td'), label=node('label');
        label.append(radio(name+'-'+k,j,plain(row+': '+letters[j]+': '+o)));cell.append(label);line.append(cell);
     });body.append(line);});
     table.append(head,body);field.append(table);
   }else{
     const addNumber=(prompt,inputName)=>{
       const label=node('label',prompt,'mod-numeric'), input=node('input');
       input.type='text';input.inputMode='decimal';input.autocomplete='off';input.name=inputName;input.maxLength=8;
       label.append(input);field.append(label);
     };
     if(q.t==='split')q.parts.forEach((part,k)=>addNumber((k+1)+'. '+part,name+'-'+k));
     else addNumber('Відповідь',name);
   }
   const p=node('p',undefined,'mod-feedback');p.hidden=true;field.append(p);feedback.push(p);area.append(field);
 });
 form.hidden=false;
 form.addEventListener('submit',event=>{
   event.preventDefault();
   const values=new FormData(form);
   if(!Array.from(values.values()).some(v=>String(v).trim())){
     result.textContent='Виконай хоча б одне завдання, а тоді натисни «Перевірити».';
     result.hidden=false;result.focus();return;
   }
   let score=0;
   quiz.forEach((q,i)=>{
     const name='q'+(i+1);
     const value=(q.t==='match'||q.t==='split')?q.a.map((_,j)=>values.get(name+'-'+j)):values.get(name);
     const points=gradeQuestion(q,value), total=max(q);score+=points;
     const p=feedback[i];p.dataset.state=points===total?'ok':'retry';
     format(p,points+' із '+total+' б. '+(q.t==='split'?'Правильні відповіді: ':'Правильна відповідь: ')+correctText(q)+'. '+q.why);if(points<total && q.topic && q.review && /^\.\.\/\.\.\/modules\/[a-z0-9-]+\/$/.test(q.review)){const a=node('a','Повторити тему: '+q.topic);a.href=q.review;p.append(document.createTextNode(' '),a);}p.hidden=false;
   });
   area.querySelectorAll('input').forEach(e=>{e.disabled=true;});submit.disabled=true;
   const maximum=quiz.reduce((sum,q)=>sum+max(q),0);
   result.textContent='Результат: '+score+' із '+maximum+' тестових балів.';
   if(form.dataset.gradeScale==='12'){
     const grade=Math.max(1,Math.round(score*12/maximum));
     result.textContent+=' Оцінка за 12-бальною шкалою: '+grade+' із 12.';
   }
   if(form.dataset.nmtChemistryScale==='2026' && maximum===32){
     const converted=nmtChemistry2026[score-5];
     result.append(node('br'),node('span','Орієнтир за шкалою НМТ-2026 (100–200): '+(converted===undefined?'поріг не подолано (потрібно щонайменше 5 тестових балів).':converted+' балів.')));
   }
   result.hidden=false;result.focus();
 });
 form.addEventListener('reset',()=>{
   area.querySelectorAll('input').forEach(e=>{e.disabled=false;});submit.disabled=false;
   feedback.forEach(p=>{p.hidden=true;p.textContent='';});
   result.hidden=true;result.textContent='';
   document.getElementById('test-title').scrollIntoView({block:'center',behavior:'instant'});
 });
})();