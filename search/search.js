(() => {
  const data=window.CHL_SEARCH_INDEX;
  const query=document.getElementById('chl-search-query');
  const filter=document.getElementById('chl-search-category');
  const results=document.getElementById('chl-search-results');
  const status=document.getElementById('chl-search-status');
  const more=document.getElementById('chl-search-more');
  if(!data?.entries || !data?.categories){status.textContent='Не вдалося завантажити каталог. Оновіть сторінку.';return;}
  const root=new URL('../',location.href);
  const validUrl=value=>{
    try{
      const url=new URL(value,root);
      if(url.origin===root.origin && url.pathname.startsWith(root.pathname))return url.href;
      if(url.protocol==='https:'&&url.hostname==='learn4life-ua.github.io'&&url.pathname.startsWith('/chemistry-quest/'))return url.href;
    }catch(_){}
    return null;
  };
  const normalize=s=>String(s||'').normalize('NFKC').toLocaleLowerCase('uk-UA').replace(/[’ʼ'\u0060´]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const tokens=s=>normalize(s).split(/\s+/).filter(Boolean).map(x=>x==='рн'?'ph':x.replace(/^іон/u,'йон'));
  const stem=w=>/^[а-яіїєґ]{5,}$/u.test(w)?w.replace(/(ями|ами|ою|ею|ові|еві|ого|ому|їх|ої|ий|ій|им|их|ах|ях|ів|їв|у|ю|а|я|и|і|ї|е|є|о)$/u,''):w;
  const includes=(terms,q)=>terms.some(t=>t===q||(q.length>=3&&t.startsWith(q))||(q.length>=5&&t.startsWith(stem(q)))||(q.length>=5&&t.length>=5&&stem(t)===stem(q)));
  const searchable=data.entries.map((entry,i)=>{
    const {title,description,keywords}=entry;
    return {...entry,i,href:validUrl(entry.url),t:tokens(title),d:tokens(description),k:tokens(keywords),c:tokens(data.categories[entry.category])};
  }).filter(e=>e.href&&data.categories[e.category]);
  for(const [key,value] of Object.entries(data.categories)){
    const opt=document.createElement('option');opt.value=key;opt.textContent=value;filter.append(opt);
  }
  const featured=['nmk/','topic-map/','virtual-lab/','calculations/','ionic-reactions/','periodic-table/','trainers/','formula-to-life/','final-tests/','resources/','puzzles/','https://learn4life-ua.github.io/chemistry-quest/#missions'];
  const priority=e=>{const p=featured.indexOf(e.url);return p>=0?p:1000+(e.primary?0:100)+e.i;};
  function score(e,q){
    const all=[...e.t,...e.d,...e.k,...e.c];
    if(!q.every(x=>includes(all,x)))return -1;
    let points=q.reduce((sum,x)=>sum+(e.t.includes(x)?12:includes(e.t,x)?7:e.d.includes(x)?5:includes(e.d,x)?3:includes(e.k,x)?2:1),e.primary?1:0);
    if(e.category==='elements' && q.length===1 && (e.t.includes(q[0])||e.k.includes(q[0])||e.url.endsWith('='+q[0]))) points+=20;
    if(q.length>1&&e.t.join(' ').includes(q.join(' ')))points+=6;
    return points;
  }
  const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
  let limit=16;
  function render(){
    const q=tokens(query.value);
    const list=searchable.filter(e=>filter.value==='all'||e.category===filter.value).map(e=>({e,score:q.length?score(e,q):0})).filter(x=>x.score>=0).sort((a,b)=>q.length?b.score-a.score||priority(a.e)-priority(b.e):priority(a.e)-priority(b.e)).map(x=>x.e);
    results.replaceChildren();
    const n=list.length;
    const noun=n%10===1&&n%100!==11?'позиція':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'позиції':'позицій';
    status.textContent=(q.length?'Знайдено: ':'Доступно: ')+n+' '+noun;
    if(!n)results.append(make('p','chl-search-empty','Нічого не знайдено. Спробуйте коротшу назву, формулу або виберіть «Усі напрями».'));
    for(const e of list.slice(0,limit)){
      const article=make('article','chl-search-item');
      const tag=make('span','chl-search-tag',data.categories[e.category]+' · '+e.kind);
      const h=make('h3'),a=make('a','',e.title);a.href=e.href;h.append(a);
      article.append(tag,h,make('p','',e.description));results.append(article);
    }
    more.hidden=limit>=n;
  }
  function resetLimit(){limit=16;render();}
  document.getElementById('chl-search-form').addEventListener('submit',e=>{e.preventDefault();resetLimit();});
  query.addEventListener('input',resetLimit);
  filter.addEventListener('change',resetLimit);
  document.querySelectorAll('[data-example]').forEach(b=>b.addEventListener('click',()=>{query.value=b.dataset.example;filter.value='all';resetLimit();query.focus();}));
  document.getElementById('chl-search-reset').addEventListener('click',()=>{query.value='';filter.value='all';resetLimit();query.focus();});
  more.addEventListener('click',()=>{limit+=16;render();});
  render();
})();
