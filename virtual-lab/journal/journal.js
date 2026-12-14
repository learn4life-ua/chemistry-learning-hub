const journalConfigs={"precipitation":{"title":"Утворення осаду","labels":["Реактиви, прогноз","Хімізм / рівняння","Спостереження та пояснення","Висновок"]},"ph":{"title":"Індикатори та pH","labels":["Розчин / прогноз","Індикатори та їх забарвлення","pH, середовище та пояснення","Висновок"]},"neutralization":{"title":"Кислота + луг","labels":["Реактиви / прогноз","Об’єм HCl та рівняння","pH, забарвлення та пояснення","Висновок"]},"reaction-signs":{"title":"Ознаки хімічних реакцій","labels":["Назва досліду / прогноз","Хімізм / рівняння","Ознаки та пояснення","Висновок"]}};
const selectedJournal=new URLSearchParams(location.search).get('experiment');
if(Object.hasOwn(journalConfigs,selectedJournal)) {
const config=journalConfigs[selectedJournal];
document.getElementById('journalEditor').hidden=false;
document.querySelector('.journal-chooser').hidden=true;
document.getElementById('journalWorkTitle').textContent='Лабораторний журнал. '+config.title;
document.querySelector('.journal-hero h1').textContent=config.title;
document.getElementById('journalHeroKicker').textContent='Лабораторний журнал · Дослід 0'+(Object.keys(journalConfigs).indexOf(selectedJournal)+1);
document.body.classList.add('journal-detail-page');
document.querySelector('.journal-hero').classList.remove('cashbrain-hero');
document.getElementById('journalHeroLead').textContent='Записуйте спостереження, пояснення та висновки за результатами цього досліду.';
document.getElementById('journalHeroDescription').hidden=true;
const currentCrumb=document.querySelector('.hub-breadcrumbs [aria-current="page"]');
const previous=document.createElement('a');
previous.href='./';previous.textContent='Лабораторний журнал';
currentCrumb.replaceWith(previous);
const crumb=document.createElement('li');
const crumbText=document.createElement('span');crumbText.setAttribute('aria-current','page');crumbText.textContent=config.title;crumb.append(crumbText);
previous.closest('ol').append(crumb);
document.title=config.title+' | Лабораторний журнал';
document.getElementById('backToExperiment').href='../'+selectedJournal+'/';
const heads=document.querySelectorAll('.journal-table th');
config.labels.forEach((label,i)=>heads[i+1].textContent=label);
const printButton = document.getElementById('printJournal');
const clearButton = document.getElementById('clearJournal');
const copyButton = document.getElementById('copyJournal');
const addRowButton = document.getElementById('addJournalRow');
const tableBody = document.getElementById('journalTableBody');
const emptyNote = document.getElementById('journalEmptyNote');
const copyNote = document.getElementById('copyNote');
const studentName = document.getElementById('studentName');
const studentGroup = document.getElementById('studentGroup');
const journalDate = document.getElementById('journalDate');
const conclusion = document.getElementById('conclusionJournal');

function hasContent(values) {
  return values.some(value => value.trim() !== '');
}

function isBlank(row) {
  return !hasContent(Array.from(row.querySelectorAll('textarea'), field => field.value));
}

function removeBlankRows() {
  for (const row of [...tableBody.rows]) {
    if (isBlank(row)) row.remove();
  }
  updateRowNumbers();
}

function updateRowNumbers() {
  [...tableBody.rows].forEach((row, index) => {
    row.querySelector('.journal-row-number').textContent = String(index + 1);
  });
  emptyNote.hidden = tableBody.rows.length > 0;
}

function createJournalRow() {
  const row = document.createElement('tr');
  row.setAttribute('role','row');
  row.innerHTML = `
    <td class="journal-row-number"></td>
    <td><textarea class="journal-cell-input journal-topic" rows="3" aria-label="Тема досліду" placeholder="Назва або тема"></textarea></td>
    <td><textarea class="journal-cell-input equation-input journal-equation" rows="3" aria-label="Хімізм або рівняння" placeholder="Рівняння реакції"></textarea></td>
    <td><textarea class="journal-cell-input journal-observation" rows="3" aria-label="Спостереження" placeholder="Колір, осад, газ, зміна температури тощо"></textarea><textarea class="journal-cell-input journal-reason" rows="3" aria-label="Пояснення" placeholder="Поясніть результат"></textarea></td>
    <td><textarea class="journal-cell-input journal-row-conclusion" rows="3" aria-label="Висновок до досліду" placeholder="Короткий висновок за результатами досліду"></textarea></td>
    <td class="no-print"><button class="journal-remove-row" type="button" aria-label="Видалити рядок" title="Видалити рядок">×</button></td>
  `;
  [...row.cells].forEach(cell=>cell.setAttribute('role','cell'));
  const fields=row.querySelectorAll('textarea');
  const hints={
    precipitation:['Реактиви та прогноз','Молекулярне та йонне рівняння','Колір, осад, прозорість','Які йони взаємодіють?','Висновок'],
    ph:['Назва розчину та прогноз','Індикатори та їх забарвлення','pH і характер середовища','Поясніть результат','Висновок'],
    neutralization:['Реактиви та прогноз','Об’єм HCl, рівняння реакції','pH, середовище, фенолфталеїн','Поясніть зміни','Висновок'],
    'reaction-signs':['Назва досліду та прогноз','Рівняння за наявності','Спостережувані ознаки','Поясніть зміни','Висновок']
  }[selectedJournal];
  fields.forEach((field,i)=>{
    field.placeholder=hints[i];field.setAttribute('aria-label',hints[i]);
    const label=document.createElement('label');
    label.className='journal-field-wrapper';const labelText=document.createElement('span');labelText.className='journal-mobile-label';labelText.textContent=hints[i];label.append(labelText);
    const cell=field.parentElement;
    cell.insertBefore(label,field);label.append(field);
  });
  row.querySelector('.journal-remove-row').addEventListener('click', () => {
    row.remove();
    saveDraft();
    updateRowNumbers();
  });
  tableBody.appendChild(row);
  updateRowNumbers();
  return row;
}

function clearJournal() {
  studentName.value = '';
  studentGroup.value = '';
  journalDate.value = '';
  conclusion.value = '';
  tableBody.innerHTML = '';
  copyNote.textContent = '';
  createJournalRow();
}

function buildJournalText() {
  const name = studentName.value.trim() || 'Не вказано';
  const group = studentGroup.value.trim() || 'Не вказано';
  const date = journalDate.value || 'Не вказано';
  const lines = [
    'ЛАБОРАТОРНИЙ ЖУРНАЛ - CHEMISTRY LEARNING HUB',
    config.title,
    `Здобувач освіти: ${name}`,
    `Група / клас: ${group}`,
    `Дата: ${date}`,
    '',
    'ДОСЛІДИ:'
  ];

  const rows = [...tableBody.rows].filter(row => !isBlank(row));
  if (!rows.length) {
    lines.push('Записів немає.');
  } else {
    rows.forEach((row, index) => {
      const topic = row.querySelector('.journal-topic').value.trim() || 'Без назви';
      const equation = row.querySelector('.journal-equation').value.trim() || '—';
      const observation = row.querySelector('.journal-observation').value.trim() || '—';
      const rowConclusion = row.querySelector('.journal-row-conclusion').value.trim() || '—';
      lines.push(`${index + 1}. ${topic}`);
      lines.push(`   ${config.labels[1]}: ${equation}`);
      lines.push(`   Спостереження: ${observation}`);
      lines.push(`   Пояснення: ${row.querySelector('.journal-reason').value.trim()}`);
      lines.push(`   Висновок: ${rowConclusion}`);
    });
  }

  lines.push('', 'ЗАГАЛЬНИЙ ВИСНОВОК ЗА РОБОТОЮ:', conclusion.value.trim() || '—');
  return lines.join('\n');
}

async function copyJournal() {
  const text = buildJournalText();
  try {
    await navigator.clipboard.writeText(text);
    copyNote.textContent = 'Текст журналу скопійовано.';
  } catch {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    document.execCommand('copy');
    helper.remove();
    copyNote.textContent = 'Текст журналу скопійовано.';
  }
}

window.addEventListener('beforeprint', () => {
  removeBlankRows();
  document.querySelectorAll('.journal-sheet textarea').forEach(area => {
    const text = document.createElement('div');
    text.className = 'printed-answer';
    text.textContent = area.value;
    area.after(text);
  });
});
window.addEventListener('afterprint', () => {
  if (!tableBody.rows.length) createJournalRow();
  document.querySelectorAll('.printed-answer').forEach(node => node.remove());
});

addRowButton.addEventListener('click', () => {
  const row = [...tableBody.rows].find(isBlank) || createJournalRow();
  row.querySelector('.journal-topic').focus();
});

clearButton.addEventListener('click', () => {
  if (!confirm('Очистити записи лише цього журналу?')) return;
  const sharedName=studentName.value, sharedGroup=studentGroup.value;
  clearJournal();
  studentName.value=sharedName; studentGroup.value=sharedGroup;
  try {
    labDraft.clear();
    statusNote.textContent = 'Журнал очищено.';
    blocked = false;
  } catch { statusNote.textContent = 'Не вдалося видалити локальні дані. Очистьте дані сайту в браузері.'; }
});
copyButton.addEventListener('click', copyJournal);
printButton.addEventListener('click', () => window.print());

const statusNote = document.getElementById('draftStatus');
const meta = [studentName,studentGroup,journalDate,conclusion];
const fileInput = document.getElementById('draftFile');
let blocked = false;
function snapshot() {
  return {
    format:labDraft.key,
    meta:meta.map(field => field.value),
    rows:Array.from(tableBody.rows,row => Array.from(row.querySelectorAll('textarea'),field => field.value)).filter(hasContent)
  };
}
function renderDraft(data) {
  meta.forEach((field,i) => field.value = data.meta[i]);
  tableBody.replaceChildren();
  for (const values of data.rows.filter(hasContent)) {
    createJournalRow().querySelectorAll('textarea').forEach((field,i) => field.value = values[i]);
  }
  if (!tableBody.rows.length) createJournalRow();
  copyNote.textContent = '';
}
function saveDraft() {
  if (blocked) return;
  try {
    labDraft.write(snapshot());
    statusNote.textContent = 'Чернетку збережено в цьому браузері.';
  } catch {
    statusNote.textContent = 'Автозбереження недоступне. Збережіть чернетку файлом.';
  }
}
function restoreDraft() {
  try {
    renderDraft(labDraft.read());
    statusNote.textContent = 'Автозбереження ввімкнено.';
    blocked = false;
  } catch {
    blocked = true;
    if (!tableBody.rows.length) createJournalRow();
    statusNote.textContent = 'Не вдалося прочитати чернетку. Автозбереження вимкнено. Збережіть роботу файлом.';
  }
}
tableBody.addEventListener('input', event => {
  const row = event.target.closest('tr');
  if (row && !isBlank(row) && tableBody.rows.length > 1) removeBlankRows();
});
restoreDraft();
window.addEventListener('storage',e => {
  if (e.key === labDraft.key || e.key === labDraft.profileKey || e.key === null) restoreDraft();
});
window.addEventListener('pageshow',e => { if (e.persisted) restoreDraft(); });
document.querySelector('.journal-sheet').addEventListener('input',saveDraft);
document.getElementById('downloadDraft').onclick = () => {
  const link = document.createElement('a');
  link.download = 'Chemistry-journal-'+selectedJournal+'.json';
  link.href = URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),30000);
};
document.getElementById('openDraft').onclick = () => fileInput.click();
fileInput.onchange = async () => {
  const file = fileInput.files[0];
  fileInput.value = '';
  if (!file) return;
  try {
    if (file.size > 16000000) throw Error('size');
    const data = labDraft.parse(await file.text());
    if (!confirm('Замінити поточний журнал записами з файлу?')) return;
    renderDraft(data);
    blocked = false;
    saveDraft();
  } catch {
    statusNote.textContent = 'Файл не розпізнано. Виберіть чернетку JSON саме цього досліду.';
  }
};

}
