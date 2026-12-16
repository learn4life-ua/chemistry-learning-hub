const labDraft = (() => {
  const legacyKey = 'chemistry-learning-hub.journal.v1';
  const profileKey = legacyKey + '.profile';
  const ids = ["precipitation","ph","neutralization","reaction-signs"];
  const requested = new URLSearchParams(location.search).get('experiment');
  const pathId = location.pathname.split('/').filter(Boolean).findLast(x=>ids.includes(x));
  const id = ids.includes(requested) ? requested : (pathId || 'precipitation');
  const key = legacyKey + '.' + id;
  const strings = (a,n) => Array.isArray(a) && a.length === n && a.every(x => typeof x === 'string');
  function validate(raw, format) {
    const data = JSON.parse(raw);
    if (data?.format !== format || !strings(data.meta,4) || !Array.isArray(data.rows)
        || data.rows.length > 500 || !data.rows.every(row => strings(row,5))) throw Error('format');
    return data;
  }
  function parse(raw) {
    const data = JSON.parse(raw);
    if (id === 'precipitation' && data?.format === legacyKey) return {...validate(raw,legacyKey),format:key};
    return validate(raw,key);
  }
  function profile() {
    const raw = localStorage.getItem(profileKey);
    if (raw !== null) { const p=JSON.parse(raw); if(strings(p,2))return p; }
    const old=localStorage.getItem(legacyKey);
    if(old!==null) { try{return validate(old,legacyKey).meta.slice(0,2);}catch{} }
    return ['',''];
  }
  function migrate() {
    if(id!=='precipitation'||localStorage.getItem(key)!==null||localStorage.getItem(key+'.migrated')!==null)return;
    const raw=localStorage.getItem(legacyKey);
    if(raw!==null){
      const old=validate(raw,legacyKey);
      localStorage.setItem(key,JSON.stringify({...old,format:key}));
    }
    localStorage.setItem(key+'.migrated','1');
  }
  function read() {
    migrate();
    const raw=localStorage.getItem(key);
    const data=raw===null?{format:key,meta:['','','',''],rows:[]}:parse(raw);
    const p=profile();
    if(localStorage.getItem(profileKey)!==null || raw===null) data.meta.splice(0,2,...p);
    return data;
  }
  function write(data) {
    const raw=JSON.stringify(data);
    validate(raw,key);
    localStorage.setItem(key,raw);
    localStorage.setItem(profileKey,JSON.stringify(data.meta.slice(0,2)));
  }
  function clear() {
    localStorage.setItem(key+'.migrated','1');
    localStorage.removeItem(key);
  }
  function today(){
    const date=new Date();
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  }
  return {id,key,profileKey,parse,read,write,clear,today};
})();
