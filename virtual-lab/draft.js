const labDraft = (() => {
  const key = 'chemistry-learning-hub.journal.v1';
  function parse(raw) {
    const data = JSON.parse(raw);
    const strings = (a,n) => Array.isArray(a) && a.length === n && a.every(x => typeof x === 'string');
    if (data?.format !== key || !strings(data.meta,4) || !Array.isArray(data.rows)
        || data.rows.length > 500 || !data.rows.every(row => strings(row,5))) throw Error('format');
    return data;
  }
  function read() {
    const raw = localStorage.getItem(key);
    return raw === null ? { format:key, meta:['','','',''], rows:[] } : parse(raw);
  }
  function write(data) {
    const raw = JSON.stringify(data);
    parse(raw);
    localStorage.setItem(key,raw);
  }
  return {key,parse,read,write};
})();
