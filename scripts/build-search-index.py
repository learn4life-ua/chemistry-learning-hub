#!/usr/bin/env python3
"""Build public navigation metadata only. Requires Python 3 and lxml (pip install lxml).
Run from the repository: python scripts/build-search-index.py
No network, PDF reading, test answers, private material or analytics."""
from pathlib import Path
from lxml import html
import json, re, unicodedata
from urllib.parse import quote

ROOT=Path(__file__).resolve().parents[1]
CATEGORIES={
 'nmk':'course','topic-map':'topics','modules':'topics',
 'virtual-lab':'lab','ionic-reactions':'lab','calculations':'calc',
 'trainers':'practice','final-tests':'practice','puzzles':'practice',
 'formula-to-life':'life','periodic-table':'reference','resources':'reference',
 'academic-integrity':'reference','presentation':'service','feedback':'service','changelog':'service'
}
LABELS={'course':'НМК','topics':'Теми й уміння','lab':'Досліди й реакції','calc':'Розрахунки',
'practice':'Тренажери й тести','life':'Від формули до життя','reference':'Довідники й ресурси',
'elements':'Хімічні елементи','quest':'Хімічні квести','service':'Про хаб'}
ORDER={k:i for i,k in enumerate(LABELS)}
ALIASES={
'':'Chemistry Learning Hub хімія навчання хаб',
'nmk/':'НМК природничі науки курс лекції семінари лабораторні практичні роботи навчально методичний комплекс Орихівська',
'nmk/workbook.html':'електронний робочий зошит записи завдання',
'nmk/safety.html':'техніка безпеки інструктаж',
'topic-map/':'карта тем умінь НМТ 37 модулів',
'periodic-table/':'періодична система елементи таблиця Менделєєва атом порядковий номер електронна оболонка',
'virtual-lab/':'віртуальна лабораторія досліди експеримент симуляція',
'virtual-lab/precipitation/':'AgCl AgNO₃ NaCl BaSO₄ BaCl₂ Fe(OH)₃ осад реакція розчинність хлорид срібла аргентум хлорид ферум гідроксид',
'virtual-lab/ph/':'pH рН кислотність індикатори лакмус фенолфталеїн метилоранж',
'virtual-lab/neutralization/':'нейтралізація HCl NaOH кислота луг сіль вода титрування',
'virtual-lab/reaction-signs/':'ознаки реакцій газ осад колір тепловий ефект CO₂',
'virtual-lab/journal/':'лабораторний журнал звіт PDF друк спостереження висновок',
'ionic-reactions/solubility/':'таблиця розчинності осад AgCl BaSO₄ Fe(OH)₃ CaCO₃ йони іони',
'ionic-reactions/ions/':'катіони аніони заряди електроліти іони йони',
'ionic-reactions/exchange/':'йонний обмін іонний обмін якісні реакції осад газ вода',
'ionic-reactions/equations/':'молекулярне повне скорочене йонне іонне рівняння',
'calculations/molar-mass/':'молярна маса Mr M масова частка формула речовини',
'calculations/substance-amount/':'кількість речовини n моль маса молярна маса число Авогадро',
'calculations/gases/':'гази об’єм молярний об’єм газу V Vm',
'calculations/solutions/':'розчини масова частка концентрація розчинена речовина відсоток',
'calculations/stoichiometry/':'стехіометрія рівняння реакції розрахункова задача',
'calculations/formulas/':'визначення формули речовини склад масові частки',
'calculations/agrochemistry/soil-acidity/':'pH рН кислотність ґрунту агрохімія',
'calculations/agrochemistry/liming/':'вапнування ґрунтів кислотність вапно CaCO₃',
'calculations/agrochemistry/fertilizer-mass/':'добрива маса NPK етикетка азот фосфор калій',
'calculations/agrochemistry/nutrient-balance/':'баланс поживних речовин NPK удобрення',
'calculations/agrochemistry/fertigation/':'фертигація розчин добрив концентрація полив',
'trainers/equation-coefficients/':'коефіцієнти урівнювання рівнянь реакцій',
'trainers/oxidation-states/':'ступінь окиснення валентність ОВР',
'trainers/names-formulas/':'назви формули речовин',
'trainers/inorganic-classes/':'оксиди кислоти основи солі',
'trainers/ionic-equations/':'йонні іонні рівняння',
'final-tests/':'НМТ тематичні підсумкові тести самоперевірка варіанти',
'final-tests/nmt-a/':'НМТ варіант А тренувальний тест',
'final-tests/nmt-b/':'НМТ варіант Б тренувальний тест',
'resources/safety/':'хімічна безпека лабораторія інструктаж маркування GHS перша допомога',
'resources/guides/':'алгоритми пам’ятки PDF формули',
'puzzles/':'головоломки кросворди ребуси загадки код речовини',
'formula-to-life/':'від формули до життя застосування хімії кейси природа побут професія',
'feedback/':'зворотний зв’язок відгук запитання пропозиція',
'changelog/':'журнал оновлень що нового',
}
LESSON_ALIASES={'z6':'NH₃ HCl амоніак аміак гідроген хлорид','z9':'H₂SO₄ HNO₃ сірчана азотна кислоти','z10':'H₂SO₄ HNO₃ сірчана азотна кислоти','z13':'Al Fe ферум алюміній','z14':'Al Fe ферум','z15':'NaOH KOH луги','z16':'солі NaCl','z17':'Ca Mg жорсткість води накип','z19':'органічні класи','z20':'полімери полімеризація пластмаси','z25':'мило мийні засоби ПАР'}
QUESTS=[
('Хімічні квести','Усі місії Chemistry Quest.','https://learn4life-ua.github.io/chemistry-quest/#missions','хімія квест місії гра дослідження'),
('Код реактиву','П’ять лабораторних станцій: безпека, якісні реакції, полум’я, гази, нейтралізація.','https://learn4life-ua.github.io/chemistry-quest/#code','квест реактив лабораторія код'),
('Екодетектив: Таємниця річкової води','Дослідження невідомих проб води та хімічних доказів.','https://learn4life-ua.github.io/chemistry-quest/#eco','квест вода довкілля екологія'),
('Хімія на кухні: Експертиза білих порошків','Розпізнавання порошків за спостереженнями, два рівні.','https://learn4life-ua.github.io/chemistry-quest/#kitchen','квест кухня харчова хімія речовини'),
('Код металу: 5 невідомих зразків','Ознаки реакцій, густина і розпізнавання металів.','https://learn4life-ua.github.io/chemistry-quest/#metals','квест метали зразки'),
('Агрохімічна експедиція','Аналіз ґрунту й поливної води, розрахунки та обґрунтування рішень.','https://learn4life-ua.github.io/chemistry-quest/#agro','квест агрохімія ґрунт pH добрива'),
('Мікроскоп хіміка','Кристали, діагностичні проби та визначення невідомих речовин.','https://learn4life-ua.github.io/chemistry-quest/microscope/','квест мікроскоп кристали'),
]
def clean(x):return ' '.join(str(x or '').split())
def brief(x,n=190):
 x=clean(x);return x[:n-1].rsplit(' ',1)[0]+'…' if len(x)>n else x
def txt(x):return clean(x.text_content()) if x is not None else ''
def first(x,sel):
 m=x.xpath(sel);return m[0] if m else None
def route(p):
 rel=p.relative_to(ROOT).as_posix()
 return rel[:-10] if rel.endswith('index.html') else rel
def meta(doc):
 m=doc.xpath('//meta[@name="description"]/@content')
 return clean(m[0]) if m else ''
def title(doc,rel):
 h=first(doc,'//main//h1')
 if h is None:h=first(doc,'//h1')
 if h is not None and txt(h):return txt(h)
 s=doc.xpath('//title/text()');return clean(s[0].split('|')[0]) if s else rel
def parse_elements():
 s=(ROOT/'periodic-table/data/elements.js').read_text()
 return json.loads(s[s.index('['):s.rindex(']')+1])
elements=parse_elements()
detail_source=(ROOT/'periodic-table/data/details.js').read_text()
details_by_n={x['n']:x for x in json.loads(detail_source[detail_source.index('['):detail_source.rindex(']')+1])}
symbols={e['symbol'] for e in elements}
def formula_tokens(s):
 s=unicodedata.normalize('NFKC',s)
 pat=r'(?<![A-Za-z0-9])(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*){1,}(?![A-Za-z0-9])'
 vals=[]
 for m in re.finditer(pat,s):
  v=m.group();parts=re.findall(r'[A-Z][a-z]?',v)
  if (len(parts)>1 or re.search(r'\d',v)) and all(x in symbols for x in parts) and v not in vals:
   vals.append(v)
 return ' '.join(vals[:35])
entries=[];seen=set()
def add(url,category,t,d='',keywords='',kind='Розділ',primary=False):
 t=clean(t)
 if not t or (url, t) in seen:return
 seen.add((url,t))
 entries.append({'url':url,'category':category,'title':brief(t,160),'description':brief(d or LABELS[category]),'keywords':brief(keywords,900),'kind':kind,'primary':primary})
# Static pages: index title + description only; no test questions or answer banks.
pages=[ROOT/'index.html']
for top in CATEGORIES:
 folder=ROOT/top
 if folder.exists():pages.extend(sorted(folder.rglob('*.html')))
for p in pages:
 url=route(p);top=p.relative_to(ROOT).parts[0]
 category=CATEGORIES.get(top,'service')
 doc=html.fromstring(p.read_bytes())
 t='Chemistry Learning Hub' if url=='' else title(doc,url)
 desc=meta(doc)
 if not desc:
  hero=first(doc,'//main//*[contains(@class,"section-lead") or contains(@class,"hero-lead") or contains(@class,"cashbrain-description")]')
  desc=txt(hero) or ('Навчальні матеріали та інтерактиви розділу.' if category!='service' else 'Інформація про Chemistry Learning Hub.')
 kw=ALIASES.get(url,'')
 if top=='modules':
  theory=first(doc,'//*[@id="theory"]')
  if theory is not None:
   hs=' '.join(txt(x) for x in theory.xpath('.//h3|.//h4'))
   # Only compact chemical formula tokens from the public theory block, not tests.
   kw+=' '+hs+' '+formula_tokens(theory.text_content())
  kw+=' навчальний модуль теорія пам’ятка практика тематичний тест'
 if top=='nmk' and url=='nmk/':
  for el in doc.xpath('//details[contains(concat(" ",normalize-space(@class)," ")," lesson ") and @id]'):
   sm=first(el,'./summary');sp=sm.xpath('./span')
   if len(sp)<2:continue
   name=clean(sp[1].text or '');typ=txt(first(sp[1],'./small'))
   add(url+'#'+el.get('id'),'course',name,'НМК · '+typ+' · заняття '+txt(sp[0]),'НМК '+typ+' '+LESSON_ALIASES.get(el.get('id'),''),'Заняття')
 if url=='topic-map/':
  for id in ['general','inorganic','organic','calculations']:
   sec=first(doc,'//*[@id="'+id+'"]');head=first(sec,'.//h2') if sec is not None else None
   if head is not None:add(url+'#'+id,'topics',re.sub(r'^\d+\s*','',txt(head)),'Блок карти тем і вмінь.','НМТ карта тем','Тематичний блок')
 if top=='formula-to-life' and url!='formula-to-life/':
  for el in doc.xpath('//*[contains(@class,"accordion-title") and @id]'):
   intro=first(el.getparent(),'./*[contains(@class,"accordion-intro")]')
   add(url+'#'+el.get('id'),'life',txt(el),txt(intro) or 'Практичний кейс напряму «'+t+'».','від формули до життя кейс '+t,'Кейс')
  for el in doc.xpath('//main//h3[@id]'):
   add(url+'#'+el.get('id'),'life',txt(el),'Інтерактивне дослідження напряму «'+t+'».','від формули до життя модель '+t,'Інтерактивна модель')
 if url=='resources/guides/':
  for el in doc.xpath('//li[contains(@class,"guide-pdf-card")]'):
   add(url+'#'+(el.get('id') or 'pdf-handouts'),'reference',txt(first(el,'.//h3')),txt(first(el,'.//p')),'пам’ятка PDF A4','Пам’ятка')
  for el in doc.xpath('//details[contains(@class,"guide-lesson") and @id]'):
   sm=first(el,'./summary')
   add(url+'#'+el.get('id'),'reference',txt(first(sm,'.//*[contains(@class,"guide-panel-title")]')),txt(first(sm,'.//*[contains(@class,"guide-panel-desc")]')) or 'Алгоритм із прикладами для навчання.','алгоритм пам’ятка','Алгоритм')
 if url=='resources/safety/':
  for id,label in [('rules','Правила хімічної безпеки'),('ghs','Піктограми небезпеки GHS'),('labels','Маркування хімічних речовин'),('aid','Домедична допомога'),('quiz','Самоперевірка з хімічної безпеки')]:
   if doc.xpath('//*[@id="'+id+'"]'):add(url+'#'+id,'reference',label,'Матеріали розділу «Хімічна безпека».','інструктаж лабораторія безпека','Тема')
 if url=='ionic-reactions/solubility/' and doc.xpath('//*[@id="solubility-table"]'):
  add(url+'#solubility-table','lab','Таблиця розчинності речовин у воді','Інтерактивна таблиця розчинності за катіонами й аніонами.','осад AgCl BaSO₄ CaCO₃ NaCl Fe(OH)₃','Таблиця')
 if url=='periodic-table/':
  for el in doc.xpath('//details[contains(@class,"guide-card") and @id]'):
   sm=first(el,'./summary')
   add(url+'#'+el.get('id'),'reference',re.sub(r'^\d+\s*','',txt(sm)),'Тема довідника Періодичної системи.','періодична система '+txt(sm),'Довідник')
 if url=='nmk/':desc='Курс «Природничі науки. Хімія»: 27 занять, авторські матеріали та електронний робочий зошит.'
 add(url or './',category,t,desc,kw,'Модуль' if top=='modules' else 'Розділ',True)
# Exact public elements are based only on their published names and symbols.
for e in elements:
 add('periodic-table/?element='+str(e['number']),'elements',e['name']+' ('+e['symbol']+')','Періодична система · Порядковий номер '+str(e['number']),e['name']+' '+e['symbol']+' '+details_by_n.get(e['number'],{}).get('alt','')+' хімічний елемент','Елемент')
for t,d,u,k in QUESTS:add(u,'quest',t,d,k,'Квест',u.endswith('#missions'))
entries.sort(key=lambda x:(ORDER[x['category']],not x['primary'],x['title'].casefold(),x['url']))
# Every local destination and its fragment are checked against repo files.
for e in entries:
 u=e['url']
 if u.startswith('https://'):continue
 path=u.split('#')[0].split('?')[0]
 local=ROOT/path
 if path.endswith('/') or path=='./':local/= 'index.html'
 if not local.is_file():raise ValueError(f'Invalid destination: {u}')
 if '#' in u:
  id=u.split('#',1)[1];doc=html.fromstring(local.read_bytes())
  if not doc.xpath('//*[@id=$id]',id=id):raise ValueError(f'Invalid fragment: {u}')
output=ROOT/'search/index-data.js';output.parent.mkdir(exist_ok=True)
output.write_text('window.CHL_SEARCH_INDEX = '+json.dumps({'categories':LABELS,'entries':entries},ensure_ascii=False,separators=(',',':'))+';\n')
print('Indexed',len(entries),'entries; categories:',{c:sum(e['category']==c for e in entries) for c in LABELS})
