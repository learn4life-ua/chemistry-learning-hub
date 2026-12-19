
(() => {
"use strict";
const $=(root,s)=>root.querySelector(s);
const $$=(root,s)=>Array.from(root.querySelectorAll(s));
const particle=(label,type)=>{const node=document.createElement("span");node.className="ir-particle ir-"+type;node.textContent=label;return node;};
const populate=(host,items)=>{host.replaceChildren(...items.map(([label,type])=>particle(label,type)));};
const put=(root,selector,content)=>{$(root,selector).textContent=content;};
const ions=[
{formula:"NaCl",ions:[["Na⁺","cation"],["Cl⁻","anion"]],equation:"NaCl → Na⁺ + Cl⁻",charge:"+1 − 1 = 0",description:"Один катіон натрію та один хлорид-іон."},
{formula:"CaCl₂",ions:[["Ca²⁺","cation"],["Cl⁻","anion"],["Cl⁻","anion"]],equation:"CaCl₂ → Ca²⁺ + 2Cl⁻",charge:"+2 + 2 · (−1) = 0",description:"Один катіон кальцію та два хлорид-іони."},
{formula:"Na₂SO₄",ions:[["Na⁺","cation"],["Na⁺","cation"],["SO₄²⁻","anion"]],equation:"Na₂SO₄ → 2Na⁺ + SO₄²⁻",charge:"2 · (+1) − 2 = 0",description:"Два катіони натрію та один сульфат-іон."},
{formula:"AlCl₃",ions:[["Al³⁺","cation"],["Cl⁻","anion"],["Cl⁻","anion"],["Cl⁻","anion"]],equation:"AlCl₃ → Al³⁺ + 3Cl⁻",charge:"+3 + 3 · (−1) = 0",description:"Один катіон алюмінію та три хлорид-іони (у спрощеному записі без урахування гідролізу)."}
];
const d=document.querySelector("[data-ir-dissociation]");
if(d){
const select=$(d,"select");const draw=()=>{const x=ions[Number(select.value)];populate($(d,"[data-formula]"),[[x.formula,"neutral"]]);populate($(d,"[data-particles]"),x.ions);put(d,"[data-equation]",x.equation);put(d,"[data-charge]",x.charge);put(d,"[data-description]",x.description);};select.addEventListener("change",draw);draw();
}
const s=document.querySelector("[data-ir-solubility]");
if(s){
const table=document.querySelector(".sol-data"), rows=$$(table,"tbody tr"),cols=$$(table,"thead th").slice(1),cat=$(s,"[data-cation]"),ani=$(s,"[data-anion]");
cols.forEach((th,i)=>cat.add(new Option($(th,".sol-ion").textContent,i)));
rows.forEach((tr,i)=>ani.add(new Option($(tr,".sol-ion").textContent,i)));
cat.value="7";ani.value="1";
function draw(scroll=false){
const r=Number(ani.value),c=Number(cat.value),cell=rows[r].cells[c+1],formula=$(cell,".sol-formula")?.textContent,state=$(cell,".sol-state"),sym=state.querySelector("[aria-hidden]")?.textContent;
$$ (table,".ir-axis,.ir-selected").forEach(el=>el.classList.remove("ir-axis","ir-selected"));
rows[r].cells[0].classList.add("ir-axis");cols[c].classList.add("ir-axis");cell.classList.add("ir-selected");
const name=state.querySelector(".sol-visually-hidden")?.textContent||"особливий випадок";
put(s,"[data-found]",(formula||cat.selectedOptions[0].text+" + "+ani.selectedOptions[0].text)+" · "+name);
put(s,"[data-detail]",sym==="Р"?"Сполука розчинна у воді за умов навчальної таблиці. Саме по собі поєднання цих йонів не означає появу осаду.":sym==="М"?"Малорозчинна сполука. Осад можливий за достатньої концентрації йонів.":sym==="Н"?"Практично нерозчинна сполука. Утворення осаду можливе, якщо добуток концентрацій йонів з урахуванням стехіометрії перевищує добуток розчинності.":"Особливий випадок: просту формулу й прогноз осаду за таблицею не визначаємо. Дивіться пояснення під таблицею.");
if(scroll){const wrap=table.closest(".sol-table-scroll");wrap.scrollLeft+=cell.getBoundingClientRect().left-wrap.getBoundingClientRect().left-wrap.clientWidth/2+cell.clientWidth/2;wrap.focus({preventScroll:true});}
}
cat.addEventListener("change",()=>draw());ani.addEventListener("change",()=>draw());$(s,"button").addEventListener("click",()=>{draw(true);table.closest(".sol-table-scroll").scrollIntoView({block:"nearest"});});draw();
}
const c=(v)=>[v,"cation"],a=(v)=>[v,"anion"],n=(v)=>[v,"neutral"];
const cases=[
{title:"AgNO₃ + NaCl",kind:"precip",before:[c("Ag⁺"),a("NO₃⁻"),c("Na⁺"),a("Cl⁻")],after:[c("Na⁺"),a("NO₃⁻")],products:[n("AgCl")],phase:"Тверда фаза · білий осад",eq:"Ag⁺ + Cl⁻ → AgCl↓",obs:"За достатньої концентрації йонів утворюється білий осад AgCl. Na⁺ і NO₃⁻ залишаються в розчині.",spectators:["Na⁺","NO₃⁻"],active:["Ag⁺","Cl⁻"],full:"Ag⁺ + NO₃⁻ + Na⁺ + Cl⁻ → AgCl↓ + Na⁺ + NO₃⁻"},
{title:"Na₂CO₃ + 2HCl",kind:"gas",before:[c("Na⁺"),c("Na⁺"),a("CO₃²⁻"),c("H⁺"),c("H⁺"),a("Cl⁻"),a("Cl⁻")],after:[c("Na⁺"),c("Na⁺"),a("Cl⁻"),a("Cl⁻"),n("H₂O")],products:[n("CO₂")],phase:"Газова фаза · CO₂",eq:"CO₃²⁻ + 2H⁺ → H₂O + CO₂↑",obs:"За достатньої кількості кислоти виділяється вуглекислий газ. Утворюється також вода.",spectators:["Na⁺","Cl⁻"],active:["CO₃²⁻","H⁺"],full:"2Na⁺ + CO₃²⁻ + 2H⁺ + 2Cl⁻ → 2Na⁺ + 2Cl⁻ + H₂O + CO₂↑"},
{title:"HCl + NaOH",kind:"water",before:[c("H⁺"),a("Cl⁻"),c("Na⁺"),a("OH⁻")],after:[c("Na⁺"),a("Cl⁻"),n("H₂O")],products:[],phase:"",eq:"H⁺ + OH⁻ → H₂O",obs:"Утворюється вода. Осаду й газу немає; зміни pH і температури можуть бути ознаками нейтралізації. Без індикатора видимих змін може не бути.",spectators:["Na⁺","Cl⁻"],active:["H⁺","OH⁻"],full:"H⁺ + Cl⁻ + Na⁺ + OH⁻ → Na⁺ + Cl⁻ + H₂O"},
{title:"NaCl + KNO₃",kind:"none",before:[c("Na⁺"),a("Cl⁻"),c("K⁺"),a("NO₃⁻")],after:[c("Na⁺"),a("Cl⁻"),c("K⁺"),a("NO₃⁻")],products:[],phase:"",eq:"Скорочене йонне рівняння відсутнє",obs:"Усі чотири йони залишаються в розчині. Немає рушійної сили реакції обміну в межах цієї моделі.",spectators:["Na⁺","Cl⁻","K⁺","NO₃⁻"],active:[],full:"Na⁺ + Cl⁻ + K⁺ + NO₃⁻ → Na⁺ + Cl⁻ + K⁺ + NO₃⁻ (умовний запис незмінного складу)"}
];
const ex=document.querySelector("[data-ir-exchange]");
if(ex){
const select=$(ex,"select"),check=$(ex,"button"),out=$(ex,"[data-outcome]"),choices=$$(ex,"input[type=radio]");
const reset=()=>{const x=cases[Number(select.value)];choices.forEach(i=>i.checked=false);check.disabled=true;out.hidden=true;out.classList.remove("ir-good","ir-retry");populate($(ex,"[data-before]"),x.before);};
select.addEventListener("change",reset);choices.forEach(i=>i.addEventListener("change",()=>{check.disabled=false;out.hidden=true;}));
check.addEventListener("click",()=>{const x=cases[Number(select.value)],answer=choices.find(i=>i.checked)?.value;if(!answer)return;out.hidden=false;out.classList.toggle("ir-good",answer===x.kind);out.classList.toggle("ir-retry",answer!==x.kind);put(ex,"[data-feedback]",answer===x.kind?"Правильний прогноз!":"Порівняйте свій прогноз з результатом моделі.");put(ex,"[data-equation]",x.eq);put(ex,"[data-observation]",x.obs);populate($(ex,"[data-after]"),x.after);const phase=$(ex,"[data-phase]");phase.hidden=!x.products.length;phase.classList.toggle("ir-phase--gas",x.kind==="gas");phase.replaceChildren();if(x.products.length){const heading=document.createElement("span");heading.textContent=x.phase;phase.append(heading,...x.products.map(([v,t])=>particle(v,t)));}});reset();
}
const eq=document.querySelector("[data-ir-equations]");
if(eq){
const select=$(eq,"select"),button=$(eq,"button"),choices=$(eq,"[data-options]"),out=$(eq,"[data-result]");
function reset(){const x=cases[Number(select.value)];put(eq,"[data-full]",x.full);out.hidden=true;out.classList.remove("ir-good","ir-retry");choices.replaceChildren();const unique=[...new Set(x.before.map(i=>i[0]))];unique.forEach(v=>{const label=document.createElement("label"),input=document.createElement("input");input.type="checkbox";input.value=v;label.append(input,document.createTextNode(v));choices.append(label);input.addEventListener("change",()=>{out.hidden=true;});});}
select.addEventListener("change",reset);
button.addEventListener("click",()=>{const x=cases[Number(select.value)],picked=$$(choices,"input:checked").map(i=>i.value),correct=picked.length===x.spectators.length&&x.spectators.every(v=>picked.includes(v));out.hidden=false;out.classList.toggle("ir-good",correct);out.classList.toggle("ir-retry",!correct);put(eq,"[data-feedback]",correct?"Правильно!":"Ще не зовсім. Виберіть лише йони, що залишилися незмінними з обох боків.");const solution=$(eq,"[data-solution]");solution.hidden=!correct;if(correct){put(eq,"[data-spectators]","Незмінні йони: "+x.spectators.join(", ")+".");put(eq,"[data-net]",x.eq);}});reset();
}
})();