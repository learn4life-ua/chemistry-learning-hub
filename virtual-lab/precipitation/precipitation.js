document.addEventListener('DOMContentLoaded', () => {
      /* ========================================================================
         1. ДАНІ ХІМІЧНИХ ПАР (ТОЧНІ ВЛАСТИВОСТІ, ФАКТУРИ ТА СТЕХІОМЕТРІЯ)
         ======================================================================== */
      const CLEAR_DROP_RGB = [238, 244, 255];
      const experiments = {
        agcl: {
          title: 'AgNO₃ + NaCl',
          pipetteLabel: 'У піпетці: розчин NaCl',
          correct: 'white',
          formsPrecipitate: true,
          solutionRgb: [226, 234, 248],
          solutionAlpha: 0.16,
          dropRgb: CLEAR_DROP_RGB,
          cloudRgb: [252, 254, 255],
          sedimentRgb: [255, 255, 255],
          sedimentShadeRgb: [212, 220, 236],
          flakeStyle: 'curdy', // білі сирнисті пластівці
          observation: 'Утворився білий сирнистий осад аргентум(I) хлориду AgCl.',
          molecular: 'AgNO₃ + NaCl → AgCl↓ + NaNO₃',
          full: 'Ag⁺ + NO₃⁻ + Na⁺ + Cl⁻ → AgCl↓ + Na⁺ + NO₃⁻',
          ionic: 'Ag⁺ + Cl⁻ → AgCl↓',
          explanation: 'Під час змішування йони Ag⁺ і Cl⁻ утворюють практично нерозчинний у воді за умов досліду AgCl, який випадає у вигляді білого сирнистого осаду.',
          ions: {
            stoichiometry: 1,
            initial: [
              { label: 'Ag⁺', color: '#e2e8f0', text: '#0f172a', role: 'precipA', count: 3 },
              { label: 'NO₃⁻', color: '#818cf8', text: '#ffffff', role: 'spectator', count: 3 }
            ],
            added: [
              { label: 'Cl⁻', color: '#34d399', text: '#064e3b', role: 'precipB', count: 1 },
              { label: 'Na⁺', color: '#fbbf24', text: '#451a03', role: 'spectator', count: 1 }
            ]
          }
        },
        cuoh2: {
          title: 'CuSO₄ + NaOH',
          pipetteLabel: 'У піпетці: розчин NaOH',
          correct: 'blue',
          formsPrecipitate: true,
          solutionRgb: [112, 205, 251], // блакитний розчин CuSO₄
          solutionAlpha: 0.57,
          dropRgb: CLEAR_DROP_RGB,     // прозора безбарвна крапля NaOH
          cloudRgb: [56, 189, 248],
          sedimentRgb: [14, 165, 233],
          sedimentShadeRgb: [3, 105, 161],
          flakeStyle: 'gel', // блакитний драглистий осад
          observation: 'Утворився блакитний драглистий осад купрум(II) гідроксиду Cu(OH)₂.',
          molecular: 'CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄',
          full: 'Cu²⁺ + SO₄²⁻ + 2Na⁺ + 2OH⁻ → Cu(OH)₂↓ + 2Na⁺ + SO₄²⁻',
          ionic: 'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓',
          explanation: 'Йони Cu²⁺ і OH⁻ утворюють практично нерозчинний у воді за умов досліду Cu(OH)₂, що спостерігається як блакитний драглистий осад.',
          ions: {
            stoichiometry: 2,
            initial: [
              { label: 'Cu²⁺', color: '#38bdf8', text: '#082f49', role: 'precipA', count: 3 },
              { label: 'SO₄²⁻', color: '#a78bfa', text: '#ffffff', role: 'spectator', count: 3 }
            ],
            added: [
              { label: 'OH⁻', color: '#60a5fa', text: '#ffffff', role: 'precipB', count: 2 },
              { label: 'Na⁺', color: '#fbbf24', text: '#451a03', role: 'spectator', count: 2 }
            ]
          }
        },
        feoh3: {
          title: 'FeCl₃ + NaOH',
          pipetteLabel: 'У піпетці: розчин NaOH',
          correct: 'brown',
          formsPrecipitate: true,
          solutionRgb: [238, 178, 56], // жовто-бурштиновий розчин FeCl₃
          solutionAlpha: 0.32,
          dropRgb: CLEAR_DROP_RGB,     // прозора безбарвна крапля NaOH
          cloudRgb: [194, 88, 22],
          sedimentRgb: [154, 52, 18],
          sedimentShadeRgb: [106, 32, 10],
          flakeStyle: 'floc', // бурий драглистий осад
          observation: 'Утворився бурий драглистий осад ферум(III) гідроксиду Fe(OH)₃.',
          molecular: 'FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl',
          full: 'Fe³⁺ + 3Cl⁻ + 3Na⁺ + 3OH⁻ → Fe(OH)₃↓ + 3Na⁺ + 3Cl⁻',
          ionic: 'Fe³⁺ + 3OH⁻ → Fe(OH)₃↓',
          explanation: 'Йони Fe³⁺ і OH⁻ утворюють практично нерозчинний у воді за умов досліду Fe(OH)₃, який випадає у вигляді бурого драглистого осаду.',
          ions: {
            stoichiometry: 3,
            initial: [
              { label: 'Fe³⁺', color: '#f59e0b', text: '#451a03', role: 'precipA', count: 3 },
              { label: 'Cl⁻', color: '#34d399', text: '#064e3b', role: 'spectator', count: 9 }
            ],
            added: [
              { label: 'OH⁻', color: '#60a5fa', text: '#ffffff', role: 'precipB', count: 3 },
              { label: 'Na⁺', color: '#fbbf24', text: '#451a03', role: 'spectator', count: 3 }
            ]
          }
        },
        baso4: {
          title: 'BaCl₂ + Na₂SO₄',
          pipetteLabel: 'У піпетці: розчин Na₂SO₄',
          correct: 'white',
          formsPrecipitate: true,
          solutionRgb: [226, 234, 248],
          solutionAlpha: 0.16,
          dropRgb: CLEAR_DROP_RGB,
          cloudRgb: [246, 249, 255],
          sedimentRgb: [241, 245, 249],
          sedimentShadeRgb: [203, 213, 225],
          flakeStyle: 'fine', // біла дрібнодисперсна молочна суспензія
          observation: 'Утворилася біла дрібнодисперсна молочна суспензія барій сульфату BaSO₄.',
          molecular: 'BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl',
          full: 'Ba²⁺ + 2Cl⁻ + 2Na⁺ + SO₄²⁻ → BaSO₄↓ + 2Na⁺ + 2Cl⁻',
          ionic: 'Ba²⁺ + SO₄²⁻ → BaSO₄↓',
          explanation: 'Йони Ba²⁺ і SO₄²⁻ утворюють практично нерозчинний у воді за умов досліду BaSO₄ у вигляді білої дрібнодисперсної молочної суспензії.',
          ions: {
            stoichiometry: 1,
            initial: [
              { label: 'Ba²⁺', color: '#e2e8f0', text: '#0f172a', role: 'precipA', count: 3 },
              { label: 'Cl⁻', color: '#34d399', text: '#064e3b', role: 'spectator', count: 6 }
            ],
            added: [
              { label: 'SO₄²⁻', color: '#a78bfa', text: '#ffffff', role: 'precipB', count: 1 },
              { label: 'Na⁺', color: '#fbbf24', text: '#451a03', role: 'spectator', count: 2 }
            ]
          }
        },
        'nacl-kno3': {
          title: 'NaCl + KNO₃',
          pipetteLabel: 'У піпетці: розчин KNO₃',
          correct: 'none',
          formsPrecipitate: false,
          solutionRgb: [226, 234, 248],
          solutionAlpha: 0.16,
          dropRgb: CLEAR_DROP_RGB,
          cloudRgb: [255, 255, 255],
          sedimentRgb: [255, 255, 255],
          sedimentShadeRgb: [220, 226, 236],
          flakeStyle: 'none',
          observation: 'Видимих змін немає: розчин залишається прозорим, осад не утворюється.',
          molecular: 'NaCl(водн.) + KNO₃(водн.): усі йони залишаються у розчині.',
          ionic: 'Скорочене йонне рівняння не складають, оскільки реакція з утворенням осаду не відбувається.',
          explanation: 'Після змішування Na⁺, Cl⁻, K⁺ і NO₃⁻ залишаються у водному розчині. Малорозчинна речовина не утворюється.',
          ions: {
            stoichiometry: 0,
            initial: [
              { label: 'Na⁺', color: '#fbbf24', text: '#451a03', role: 'spectator', count: 3 },
              { label: 'Cl⁻', color: '#34d399', text: '#064e3b', role: 'spectator', count: 3 }
            ],
            added: [
              { label: 'K⁺', color: '#f472b6', text: '#500724', role: 'spectator', count: 1 },
              { label: 'NO₃⁻', color: '#818cf8', text: '#ffffff', role: 'spectator', count: 1 }
            ]
          }
        }
      };
      // Контрольні суміші для розпізнавання. Усі йони залишаються у воді.
      const base=experiments['nacl-kno3'];
      const spectators = defs => defs.map(d=>({...d,role:'spectator'}));
      function control(sample,reagent,initial,added) {
        const labels=[...new Set([...initial,...added].map(p=>p.label))].join(', ');
        return {...base,title:sample+' + '+reagent,pipetteLabel:'У піпетці: розчин '+reagent,
          molecular:sample+'(водн.) + '+reagent+'(водн.). Осад не утворюється.',
          explanation:'У розчині залишаються йони '+labels+'. За цих умов осад не утворюється.',
          ions:{stoichiometry:0,initial:spectators(initial),added:spectators(added)}};
      }
      experiments.saltBase=control('NaCl','NaOH',base.ions.initial,experiments.cuoh2.ions.added);
      experiments.nitrateSalt=control('KNO₃','NaCl',base.ions.added.map(d=>({...d,count:3})),experiments.agcl.ions.added);
      experiments.saltSulfate=control('NaCl','Na₂SO₄',base.ions.initial,experiments.baso4.ions.added);
      const names={'CuSO₄':'Купрум(II) сульфат','FeCl₃':'Ферум(III) хлорид','NaCl':'Натрій хлорид','KNO₃':'Калій нітрат','AgNO₃':'Аргентум(I) нітрат','BaCl₂':'Барій хлорид','MgCl₂':'Магній хлорид'};
      const reagents={'NaCl':'натрій хлориду','NaOH':'натрій гідроксиду','Na₂SO₄':'натрій сульфату'};
      const choices=[['CuSO₄','FeCl₃','NaCl','MgCl₂'],['AgNO₃','KNO₃','CuSO₄','FeCl₃'],['BaCl₂','NaCl','CuSO₄','FeCl₃']];
      const series=[['cuoh2','feoh3','saltBase'],['agcl','nitrateSalt'],['baso4','saltSulfate']];
      const products={agcl:'AgCl',cuoh2:'Cu(OH)₂',feoh3:'Fe(OH)₃',baso4:'BaSO₄'};
      const sampleOf=id=>experiments[id].title.split(' + ')[0];
      let seriesIndex=-1, attempts=0;
      const observedColor={white:'Білий осад',blue:'Блакитний осад',brown:'Бурий осад',none:'Видимого осаду немає'};
      const predictionLabels = {
        white: 'Утвориться білий осад',
        blue: 'Утвориться блакитний осад',
        brown: 'Утвориться бурий осад',
        none: 'Осад не утвориться'
      };
      /* ========================================================================
         2. ПОСИЛАННЯ НА DOM ТА СТАН
         ======================================================================== */
      const root = document.documentElement;
      const modeExploreBtn = document.getElementById('modeExploreBtn');
      const modeMysteryBtn = document.getElementById('modeMysteryBtn');
      const progressPill = document.getElementById('progressPill');
      const stepsBar = document.getElementById('stepsBar');
      const stepItems = [...stepsBar.querySelectorAll('span')];
      const exploreControls = document.getElementById('exploreControls');
      const mysteryControls = document.getElementById('mysteryControls');
      const pairButtons = [...document.querySelectorAll('.precip-pair')];
      const predictionSelect = document.getElementById('predictionSelect');
      const predictionFeedback = document.getElementById('predictionFeedback');
      const mysteryTubeLabel = document.getElementById('mysteryTubeLabel');
      const mysteryPipetteBadge = document.getElementById('mysteryPipetteBadge');
      const mysteryHint = document.getElementById('mysteryHint');
      const mysterySelect = document.getElementById('mysterySelect');
      const checkMysteryBtn = document.getElementById('checkMysteryBtn');
      const newMysteryBtn = document.getElementById('newMysteryBtn');
      const mysteryFeedback = document.getElementById('mysteryFeedback');
      const runButton = document.getElementById('runExperiment');
      const addDropBtn = document.getElementById('addDropBtn');
      const resetButton = document.getElementById('resetExperiment');
      const ionLensBtn = document.getElementById('ionLensBtn');
      const precipStage = document.getElementById('precipStage');
      const statusEl = document.getElementById('experimentStatus');
      const observationEl = document.getElementById('observationText');
      const labScene = document.getElementById('labScene');
      const canvas = document.getElementById('labCanvas');
      const ctx = canvas.getContext('2d');
      const resultPanel = document.getElementById('resultPanel');
      const resultObservation = document.getElementById('resultObservation');
      const resultExplanation = document.getElementById('resultExplanation');
      const molecularEquation = document.getElementById('molecularEquation');
      const ionicEquation = document.getElementById('ionicEquation');
      const molecularLabel = document.getElementById('molecularLabel');
      const ionicLabel = document.getElementById('ionicLabel');
      const predictionResult = document.getElementById('predictionResult');
      const record = document.getElementById('recordExperiment');
      const recordNote = document.getElementById('recordNote');
      record.onclick = () => {
        if (resultPanel.hidden || record.disabled) return;
        const empty = reflections.find(field => !field.value.trim());
        if (empty) {
          recordNote.textContent = 'Заповніть усі чотири поля. Якщо осаду немає, поясніть це у полі рівнянь.';
          empty.focus();
          return;
        }
        const exp = experiments[currentExperiment];
        const topic = 'Утворення осаду. ' + exp.title + (mode === 'explore'
          ? '\nМій прогноз: ' + predictionLabels[predictionSelect.value]+' — '+labComparison.verdict(predictionSelect.value===exp.correct).toLowerCase()+'\nРезультат: '+observedColor[exp.correct] : '\nНевідома пробірка. Моя відповідь: '+answers.map(f=>f.selectedOptions[0].textContent).join(', ')+'\n'+predictionResult.textContent);
        const seen = [mode === 'mystery' ? 'Обране спостереження: ' + answers[0].selectedOptions[0].textContent : '', studentObservation.value.trim()].filter(Boolean).join('\n');
        try {
          const data = labDraft.read();
          data.rows = data.rows.filter(row => row.some(value => value.trim()));
          data.rows.push([topic,studentEquations.value.trim(),seen,studentReason.value.trim(),conclusionEl.value.trim()]);
          studyMode.stamp(data);labDraft.write(data);
          record.disabled = true; reflections.forEach(f=>f.readOnly=true);
          recordNote.textContent = 'Дослід додано. Подальші зміни внесіть у журналі.';
        } catch {
          recordNote.textContent = 'Не вдалося зберегти запис у браузері. Скопіюйте результат вручну.';
        }
      };
      const conclusionEl = document.getElementById('studentConclusion');
      const studentObservation = document.getElementById('studentObservation');
      const studentEquations = document.getElementById('studentEquations');
      const studentReason = document.getElementById('studentReason');
      const resultReference = document.getElementById('resultReference');
      const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      let mode = 'explore';
      let currentExperiment = 'agcl';
      const answers=[document.getElementById('seen'),mysterySelect,document.getElementById('solidAnswer')];
      function lockAnswers(locked){
        answers.forEach(field=>field.disabled=locked);
        checkMysteryBtn.disabled=locked;
      }
      let mysteryNumber = 1;
      let ionLensOn = false;
      const testedPairs = new Set();
      const accuratePredictions = new Set();
      // Надійне скасування попередніх запусків
      let activeRunId = 0;
      const timeouts = new Set();
      let rafId = null;
      let viewW = 540;
      let viewH = 400;
      new MutationObserver(() => renderScene()).observe(root, {
        attributes: true, attributeFilter: ['data-theme']
      });
      /* ========================================================================
         4. ФІЗИЧНА МОДЕЛЬ СИМУЛЯЦІЇ
         ======================================================================== */
      const sim = {
        dropsAdded: 0,
        isAutoRunning: false,
        fallingDrop: null,
        ripple: 0,
        haze: 0,
        targetHaze: 0,
        sedimentHeight: 0,
        targetSediment: 0,
        plumes: [],
        flakes: [],
        ionParticles: [],
        tubeShift: 0,
        pipetteBox: { x: 0, y: 0, w: 0, h: 0 },
        pipetteHover: false
      };
      // Одна модель для обох режимів. Тверда фаза зберігає склад кожної порції.
      function particles(defs) {
        return defs.flatMap(d => Array.from({length:d.count}, () => ({
          label:d.label, role:d.role, color:d.color, text:d.text,
          x:Math.random()*1.2-.6, y:Math.random()*1.2-.6,
          vx:Math.random()*.3-.15,vy:Math.random()*.3-.15
        })));
      }

      // Положення у частках радіуса лінзи. Фізика відображення не змінює склад.
      function ionSize() {
        return Math.min(.137, .56/Math.sqrt(sim.ionParticles.length+(sim.merge?.group.length||0)));
      }
      function moveIons(dt,passes=5) {
        const r=ionSize(), ions=sim.ionParticles;
        for(const p of ions) {
          if(dt){
            const drag=Math.exp(-dt*1.6), noise=.54*Math.sqrt(dt);
            p.vx=p.vx*drag+(Math.random()-.5)*noise;
            p.vy=p.vy*drag+(Math.random()-.5)*noise;
            p.x+=dt*p.vx; p.y+=dt*p.vy;
          }
        }
        for(let k=0;k<passes;k++) {
          for(let i=0;i<ions.length;i++) {
            const a=ions[i];
            for(let j=0;j<i;j++){
              const b=ions[j], dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||.00001;
              const gap=2.19*r-d;
              if(gap<=0) continue;
              const nx=dx/d,ny=dy/d;
              a.x+=nx*gap/2; a.y+=ny*gap/2;
              b.x-=nx*gap/2; b.y-=ny*gap/2;
              const speed=Math.min(0,(a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*.85;
              a.vx-=nx*speed;a.vy-=ny*speed;b.vx+=nx*speed;b.vy+=ny*speed;
            }
            const d=Math.hypot(a.x,a.y), bound=.968-r;
            if(d>bound){
              const nx=a.x/d,ny=a.y/d,v=Math.max(0,a.vx*nx+a.vy*ny);
              a.x=nx*bound;a.y=ny*bound;a.vx-=1.9*v*nx;a.vy-=1.9*v*ny;
            }
            if(sim.solid.length && a.y>.685-r) {a.y=.685-r;a.vy=-Math.abs(a.vy)}
          }
        }
      }
      function applyPortion(exp) {
        const added=particles(exp.ions.added);
        added.forEach((p,i)=>{p.x=(i-(added.length-1)/2)*.21;p.y=-.68;p.vy=.29});
        const pool = sim.ionParticles.concat(added);
        const ratio = exp.ions.stoichiometry;
        if (ratio) {
          const take = role => {
            const index = pool.findIndex(p => p.role === role);
            if (index < 0) throw Error('Недостатньо йонів для утворення осаду');
            return pool.splice(index,1)[0];
          };
          sim.solid.push([take('precipA'), ...Array.from({length:ratio},()=>take('precipB'))]);
        }
        sim.entry=ionLensOn && !reducedMotionQuery.matches ? {added,t:0} : null;
        sim.ionParticles = pool;
        sim.merge=null;
        if(ratio && ionLensOn && !reducedMotionQuery.matches) {
          const group=sim.solid.at(-1);
          sim.merge={group,t:0,x:group[0].x*.55,y:group[0].y*.4-.15};
        }
        // Перемішування потоком краплі у статичному та рухомому режимах.
        if(reducedMotionQuery.matches || !ionLensOn) {
          for(const p of pool){p.x=Math.random()*1.42-.71;p.y=Math.random()*1.33-.73;}
        } else {
          sim.mix=1.25; for(const p of added) p.vy=.65+Math.random()*.28;
        }
        moveIons(0,50);
        sim.dropsAdded++;
        spawnDropImpactEffects(exp, sim.solid.length);
      }

      function resetSimState() {
        const exp = experiments[currentExperiment];
        sim.dropsAdded = 0;
        sim.isAutoRunning = false;
        sim.fallingDrop = null;
        sim.ripple = 0;
        sim.haze = 0;
        sim.targetHaze = 0;
        sim.sedimentHeight = 0;
        sim.targetSediment = 0;
        sim.plumes = [];
        sim.flakes = [];
        sim.ionParticles = particles(exp.ions.initial);
        sim.solid = []; sim.entry=null; sim.merge=null; sim.mix=0; moveIons(0,55);
        sim.complete = false;
        checkMysteryBtn.disabled = true;
        ionLensBtn.disabled = mode === 'mystery';
        if (ionLensBtn.disabled) {
          ionLensOn = false;
          ionLensBtn.classList.toggle('is-active',false);
          ionLensBtn.setAttribute('aria-pressed','false');
        }
        sim.tubeShift = ionLensOn ? 1 : 0;
        updateDropButtonLabel();
      }
      function spawnDropImpactEffects(exp, dropNum) {
        sim.ripple = 0.02;
        if (!exp.formsPrecipitate) return;
        const plumeCount = dropNum === 1 ? 7 : dropNum === 2 ? 9 : 11;
        for (let i = 0; i < plumeCount; i++) {
          const spread = (Math.random() - 0.5) * (1.05 + dropNum * 0.22);
          sim.plumes.push({
            x: (Math.random() - 0.5) * 0.14,
            y: Math.random() * 0.04,
            vx: Math.sin(spread) * (0.045 + Math.random() * 0.07),
            vy: 0.05 + Math.random() * 0.11,
            r: 0.10 + Math.random() * 0.14,
            maxR: (exp.flakeStyle === 'gel' ? 0.42 : 0.32) + Math.random() * 0.20,
            alpha: (dropNum === 1 ? 0.26 : 0.34) + Math.random() * 0.20,
            swirlPhase: Math.random() * Math.PI * 2,
            swirlSpeed: 0.8 + Math.random() * 1.0
          });
        }
        const flakeCount = exp.flakeStyle === 'fine'
          ? (dropNum === 1 ? 30 : 46)
          : (dropNum === 1 ? 20 : 34);
        for (let i = 0; i < flakeCount; i++) {
          let size = 1.7;
          if (exp.flakeStyle === 'curdy') size = 1.6 + Math.random() * 3.1;
          else if (exp.flakeStyle === 'fine') size = 0.9 + Math.random() * 1.4;
          else if (exp.flakeStyle === 'gel') size = 2.1 + Math.random() * 2.9;
          else if (exp.flakeStyle === 'floc') size = 1.9 + Math.random() * 2.7;
          const speedBase = exp.flakeStyle === 'fine' ? 0.055 : exp.flakeStyle === 'curdy' ? 0.15 : 0.11;
          sim.flakes.push({
            x: (Math.random() - 0.5) * (0.24 + dropNum * 0.08),
            y: 0.01 + Math.random() * 0.10,
            vx: (Math.random() - 0.5) * 0.18,
            vy: speedBase + Math.random() * 0.15,
            size,
            alpha: (exp.flakeStyle === 'gel' ? 0.48 : 0.62) + Math.random() * 0.34,
            swayPhase: Math.random() * Math.PI * 2,
            swayAmp: 0.04 + Math.random() * 0.06,
            settled: false,
            suspended: Math.random() < (dropNum < 3 ? 0.34 : 0.20)
          });
        }
        sim.targetHaze = dropNum === 1 ? 0.24 : dropNum === 2 ? 0.42 : 0.35;
        sim.targetSediment = dropNum === 1 ? 0.18 : dropNum === 2 ? 0.48 : 0.92;
      }
      /* ========================================================================
         5. НАДІЙНЕ СКАСУВАННЯ ТА ТАЙМЕРИ
         ======================================================================== */
      function cancelActiveRun() {
        activeRunId++;
        timeouts.forEach(id => clearTimeout(id));
        timeouts.clear();
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        resetSimState();
        renderScene();
      }
      function schedule(fn, delay, runId) {
        const id = window.setTimeout(() => {
          timeouts.delete(id);
          if (runId !== activeRunId) return;
          fn();
        }, delay);
        timeouts.add(id);
        return id;
      }
      /* ========================================================================
         6. ЦИКЛ АНІМАЦІЇ
         ======================================================================== */
      let lastFrameTime = 0;
      function ensureAnimationLoop() {
        if (rafId !== null) return;
        lastFrameTime = null;
        const runId = activeRunId;
        function tick(now) {
          if (runId !== activeRunId) {
            rafId = null;
            return;
          }
          const dt = lastFrameTime === null ? 0 : Math.max(0, Math.min(0.05, (now - lastFrameTime) / 1000));
          lastFrameTime = now;
          const exp = experiments[currentExperiment];
          const needsMore = stepPhysics(dt, now / 1000, exp, runId);
          renderScene();
          if (needsMore || (ionLensOn && !reducedMotionQuery.matches)) {
            rafId = requestAnimationFrame(tick);
          } else {
            rafId = null;
          }
        }
        rafId = requestAnimationFrame(tick);
      }
      function stepPhysics(dt, tSec, exp, runId) {
        let active = false;
        const targetShift = ionLensOn ? 1 : 0;
        if (Math.abs(targetShift - sim.tubeShift) > 0.005) {
          sim.tubeShift += (targetShift - sim.tubeShift) * Math.min(1, dt * 9);
          active = true;
        } else {
          sim.tubeShift = targetShift;
        }
        if (sim.fallingDrop) {
          active = true;
          const d = sim.fallingDrop;
          if (d.stage === 'grow') {
            d.r += dt * 18;
            if (d.r >= 4.6) {
              d.r = 4.6;
              d.stage = 'fall';
              d.vy = 0.48;
            }
          } else {
            d.vy += dt * 3.4;
            d.y += d.vy * dt;
            if (d.y >= 1) {
              sim.fallingDrop = null;
              onDropHitSurface(exp, runId);
            }
          }
        }
        if (sim.ripple > 0) {
          active = true;
          sim.ripple += dt * 1.8;
          if (sim.ripple >= 1) sim.ripple = 0;
        }
        if (exp.formsPrecipitate) {
          if (Math.abs(sim.targetHaze - sim.haze) > 0.004) {
            sim.haze += (sim.targetHaze - sim.haze) * Math.min(1, dt * 1.8);
            active = true;
          }
          if (Math.abs(sim.targetSediment - sim.sedimentHeight) > 0.004) {
            sim.sedimentHeight += (sim.targetSediment - sim.sedimentHeight) * Math.min(1, dt * (exp.flakeStyle==="fine" ? 0.50 : 0.95));
            active = true;
          }
          for (const p of sim.plumes) {
            if (p.alpha > 0.005) {
              p.x += (p.vx + Math.sin(tSec * p.swirlSpeed + p.swirlPhase) * 0.024) * dt;
              p.y += p.vy * dt;
              p.x = Math.max(-0.78, Math.min(0.78, p.x));
              p.y = Math.min(0.86, p.y);
              p.r = Math.min(p.maxR, p.r + dt * 0.13);
              p.vx *= Math.pow(0.65, dt);
              p.vy *= Math.pow(0.72, dt);
              p.alpha *= Math.exp(-dt*1.56);
              active = true;
            }
          }
          for (const f of sim.flakes) {
            if (!f.settled) {
              const drift = Math.sin(tSec * 2.0 + f.swayPhase) * f.swayAmp;
              f.x += (f.vx * 0.35 + drift) * dt;
              f.x = Math.max(-0.84, Math.min(0.84, f.x));
              const speedFactor = f.suspended ? 0.18 : 1.0;
              f.y += f.vy * speedFactor * dt;
              const floorY = 0.94 - sim.sedimentHeight * 0.22;
              if (!f.suspended && f.y >= floorY) {
                f.y = floorY;
                f.settled = true;
              } else if (f.suspended && f.y > 0.80) {
                f.vy *= 0.94;
              } else {
                active = true;
              }
            }
          }
        }
        if (ionLensOn && !reducedMotionQuery.matches) {
          moveIons(dt);
          if(sim.entry && (sim.entry.t+=dt)>=.74) sim.entry=null;
          if(sim.merge && (sim.merge.t+=dt/1.62)>=1) sim.merge=null;
          if(sim.mix>0){
            sim.mix-=dt;
            for(const p of sim.ionParticles){
              p.vx+=dt*(p.x<0?1:-1)*p.y*.76;
              p.vy+=dt*(.22-Math.abs(p.x))*2.5;
            }
          }
        }
        return active;
      }
      /* ========================================================================
         7. ВІДМАЛЬОВКА CANVAS (ІЗ ГАРАНТОВАНИМИ ВІДСТУПАМИ ЛУПИ ТА ПІДПИСУ)
         ======================================================================== */
      function resizeCanvas() {
        const rect = labScene.getBoundingClientRect();
        const w = rect.width > 10 ? rect.width : (labScene.clientWidth || 540);
        const h = rect.height > 10 ? rect.height : (labScene.clientHeight || 400);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        viewW = w;
        viewH = h;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderScene();
      }
      function rgba(rgb, a) {
        return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
      }
      function drawTestTubePath(c, cx, topY, w, h) {
        const r = w / 2;
        const bottomY = topY + h;
        c.beginPath();
        c.moveTo(cx - r, topY);
        c.lineTo(cx - r, bottomY - r);
        c.arc(cx, bottomY - r, r, Math.PI, 0, true);
        c.lineTo(cx + r, topY);
        c.closePath();
      }
      // Незмінна фактура між кадрами. Дрібні зерна BaSO₄, пластівці AgCl і гелі.
      function deposit(exp,x,y,width,height,units,bed=false){
        const fine=exp.flakeStyle==='fine',gel=['gel','floc'].includes(exp.flakeStyle);
        let seed=7163;
        const random=()=>((seed=seed*16807%2147483647)/2147483647);
        const scale=Math.min(width*.28,Math.max(1,height*(bed ? .15 : .093)));
        for(let i=0;i<(fine?165:86)*units;i++){
          const t=random()*2-1, z=random(),size=scale*(.32+random())*(fine ? .48 : gel ? 1.32 : .88);
          const rough=.84+.10*Math.cos(t*13)+.07*Math.sin(t*29);
          const top=height*rough*(1-.18*t*t);
          const rgb=z>.68?exp.cloudRgb:i%2?exp.sedimentRgb:exp.sedimentShadeRgb;
          ctx.fillStyle=rgba(rgb,(gel ? .17 : .36)+random()*.38);
          ctx.beginPath();ctx.ellipse(x+t*width,y-top*z-(bed ? width*.32*t*t : 0),size,size*(.54+random()*.55),t*2,0,Math.PI*2);ctx.fill();
        }
      }
      function renderScene() {
        const exp = experiments[currentExperiment];
        const fraction = (sim.solid?.length || 0)/3;
        const liquidColor = exp.solutionRgb.map((v,i)=>Math.round(v+([226,234,248][i]-v)*fraction));
        const liquidAlpha = exp.solutionAlpha*(1-fraction)+0.16*fraction;
        const w = viewW;
        const h = viewH;
        ctx.clearRect(0, 0, w, h);
        // 1. Глибокий сіро-фіолетовий фон (#26223e) для контрасту білих осадів
        const bgGrad = ctx.createLinearGradient(0, 0, w, h);
        bgGrad.addColorStop(0, '#322d4f');
        bgGrad.addColorStop(1, '#26223e');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);
        // М'яке бокове освітлення
        const lightGrad = ctx.createRadialGradient(w * 0.22, h * 0.22, 10, w * 0.28, h * 0.36, w * 0.72);
        lightGrad.addColorStop(0, 'rgba(176, 162, 255, 0.14)');
        lightGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = lightGrad;
        ctx.fillRect(0, 0, w, h);
        // Зміщення пробірки ліворуч при ввімкненій лупі
        const narrow = w < 520;
        const shiftedCx = narrow ? w * 0.185 : w * 0.255;
        const cx = w * 0.5 + (shiftedCx - w * 0.5) * sim.tubeShift;
        const tubeW = Math.min(86, Math.max(54, w * (narrow ? 0.155 : 0.15)));
        const tubeH = Math.min(238, h * 0.59);
        const tubeTop = h * 0.27;
        const tubeBottom = tubeTop + tubeH;
        const tubeR = tubeW / 2;
        const liquidTop = tubeTop + tubeH * 0.39 - sim.dropsAdded * 3;
        const liquidH = tubeBottom - liquidTop;
        // 2. Штатив та стіл
        const rodX = cx + tubeW * (1.28 - .32*sim.tubeShift);
        const baseY = tubeBottom + 22;
        ctx.fillStyle = 'rgba(12, 10, 24, 0.40)';
        ctx.fillRect(0, baseY - 4, w, h - baseY + 4);
        const shGrad = ctx.createRadialGradient(cx, baseY + 4, 4, cx, baseY + 4, tubeW * 0.9);
        shGrad.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
        shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shGrad;
        ctx.beginPath();
        ctx.ellipse(cx, baseY + 4, tubeW * 0.85, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4e496a';
        ctx.beginPath();
        ctx.roundRect(cx - tubeW * 0.55, baseY - 6, tubeW * 2.18, 10, 5);
        ctx.fill();
        const rodGrad = ctx.createLinearGradient(rodX - 4, 0, rodX + 4, 0);
        rodGrad.addColorStop(0, '#5a557a');
        rodGrad.addColorStop(0.5, '#8a83ad');
        rodGrad.addColorStop(1, '#3d3956');
        ctx.fillStyle = rodGrad;
        ctx.fillRect(rodX - 4, tubeTop - 26, 8, baseY - (tubeTop - 26) - 4);
        const clampY = tubeTop + 34;
        ctx.fillStyle = '#5c567a';
        ctx.fillRect(cx + tubeR - 2, clampY - 4.5, rodX - (cx + tubeR) + 6, 9);
        ctx.beginPath();
        ctx.roundRect(rodX - 7, clampY - 8, 14, 16, 4);
        ctx.fill();
        // 3. Піпетка зверху
        const pipetteTipY = tubeTop - 24;
        sim.pipetteBox = { x: cx - 44, y: 0, w: 88, h: pipetteTipY + 26 };
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx - 10, 0);
        ctx.lineTo(cx - 10, pipetteTipY - 26);
        ctx.lineTo(cx - 3.2, pipetteTipY);
        ctx.lineTo(cx + 3.2, pipetteTipY);
        ctx.lineTo(cx + 10, pipetteTipY - 26);
        ctx.lineTo(cx + 10, 0);
        ctx.closePath();
        const pipGrad = ctx.createLinearGradient(cx - 10, 0, cx + 10, 0);
        pipGrad.addColorStop(0, rgba(exp.dropRgb, 0.20));
        pipGrad.addColorStop(.14,'rgba(227,244,255,.60)');
        pipGrad.addColorStop(.36,'rgba(185,209,255,.20)');
        pipGrad.addColorStop(.67,'rgba(125,151,211,.12)');
        pipGrad.addColorStop(.91,'rgba(226,245,255,.53)');
        pipGrad.addColorStop(1, rgba(exp.dropRgb, 0.16));
        ctx.fillStyle = pipGrad;
        ctx.fill();
        if((mode==='mystery'||predictionSelect.value)&&!sim.complete&&!sim.isAutoRunning&&!sim.fallingDrop&&sim.dropsAdded<3){
          ctx.shadowColor='#b9a5ff';
          ctx.shadowBlur=13;
          ctx.lineWidth=3.4;
          ctx.strokeStyle='#c6b8ff';
          ctx.stroke();
          ctx.shadowBlur=0;
        }
        ctx.strokeStyle = sim.pipetteHover ? 'rgba(182, 164, 255, 0.96)' : 'rgba(235, 240, 255, 0.62)';
        ctx.lineWidth = sim.pipetteHover ? 2.2 : 1.5;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx - 6, 6);
        ctx.lineTo(cx - 6, pipetteTipY - 26);
        ctx.lineTo(cx - 1.8, pipetteTipY - 3);
        ctx.stroke();
        ctx.restore();
        // 4. Задня стінка пробірки
        ctx.save();
        drawTestTubePath(ctx, cx, tubeTop, tubeW, tubeH);
        const glassBg = ctx.createLinearGradient(cx - tubeR, 0, cx + tubeR, 0);
        glassBg.addColorStop(0, 'rgba(225, 232, 255, 0.16)');
        glassBg.addColorStop(.055,'rgba(101,131,187,.34)');
        glassBg.addColorStop(.115,'rgba(232,249,255,.29)');
        glassBg.addColorStop(.17,'rgba(175,209,241,.10)');
        glassBg.addColorStop(.925,'rgba(202,231,255,.20)');
        glassBg.addColorStop(.97,'rgba(240,252,255,.47)');
        glassBg.addColorStop(0.25, 'rgba(210, 220, 255, 0.05)');
        glassBg.addColorStop(0.8, 'rgba(210, 220, 255, 0.06)');
        glassBg.addColorStop(1, 'rgba(225, 232, 255, 0.18)');
        ctx.fillStyle = glassBg;
        ctx.fill();
        ctx.restore();
        // 5. Внутрішній вміст пробірки
        ctx.save();
        drawTestTubePath(ctx, cx, tubeTop + 2, tubeW - 6, tubeH - 5);
        ctx.clip();
        // 5a. Розчин
        const solGrad = ctx.createLinearGradient(cx - tubeR, liquidTop, cx + tubeR, tubeBottom);
        solGrad.addColorStop(0, rgba(liquidColor, liquidAlpha + 0.06));
        solGrad.addColorStop(0.5, rgba(liquidColor, liquidAlpha));
        solGrad.addColorStop(1, rgba(liquidColor, liquidAlpha + 0.10));
        ctx.fillStyle = solGrad;
        ctx.fillRect(cx - tubeR, liquidTop, tubeW, liquidH + 4);
        // 5b. Каламутність
        if (exp.formsPrecipitate && sim.haze > 0.005) {
          const hazeGrad = ctx.createLinearGradient(0, liquidTop, 0, tubeBottom);
          hazeGrad.addColorStop(0, rgba(exp.cloudRgb, sim.haze * 0.28));
          hazeGrad.addColorStop(0.55, rgba(exp.cloudRgb, sim.haze * 0.46));
          hazeGrad.addColorStop(1, rgba(exp.cloudRgb, sim.haze * 0.62));
          ctx.fillStyle = hazeGrad;
          ctx.fillRect(cx - tubeR, liquidTop, tubeW, liquidH + 4);
        }
        // 5c. Локальні хмаринки каламуті
        if (exp.formsPrecipitate && sim.plumes.length > 0) {
          for (const p of sim.plumes) {
            const px = cx + p.x * (tubeR * 0.85);
            const py = liquidTop + 4 + p.y * (liquidH * 0.88);
            const pr = p.r * tubeW * 0.58;
            if (pr <= 1 || p.alpha <= 0.005) continue;
            const pg = ctx.createRadialGradient(px, py, pr * 0.1, px, py, pr);
            pg.addColorStop(0, rgba(exp.cloudRgb, p.alpha*.33));
            pg.addColorStop(0.55, rgba(exp.cloudRgb, p.alpha * 0.30));
            pg.addColorStop(1, rgba(exp.cloudRgb, 0));
            ctx.fillStyle = pg;
            ctx.beginPath();
            ctx.arc(px, py, pr, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // 5d. Пластівці / частинки осаду
        if (exp.formsPrecipitate && sim.flakes.length > 0) {
          for (const f of sim.flakes) {
            const fx = cx + f.x * (tubeR * 0.84);
            const fy = liquidTop + 5 + f.y * (liquidH - 12);
            ctx.fillStyle = rgba(exp.sedimentRgb, f.alpha);
            ctx.beginPath();
            if (exp.flakeStyle === 'curdy') {
              ctx.ellipse(fx, fy, f.size * 1.25, f.size * 0.82, f.swayPhase, 0, Math.PI * 2);
            } else if (exp.flakeStyle === 'gel' || exp.flakeStyle === 'floc') {
              ctx.ellipse(fx, fy, f.size * 1.35, f.size * 0.95, f.swayPhase * 0.5, 0, Math.PI * 2);
            } else {
              ctx.arc(fx, fy, f.size, 0, Math.PI * 2);
            }
            ctx.fill();
          }
        }
        // 5e. Шар осаду на дні
        if (exp.formsPrecipitate && sim.sedimentHeight > 0.01) {
          const sedH = sim.sedimentHeight * (liquidH * 0.28);
          const sedTopY = tubeBottom - sedH;
          const sedGrad = ctx.createLinearGradient(0, sedTopY - 6, 0, tubeBottom);
          sedGrad.addColorStop(0, rgba(exp.cloudRgb, 0.01));
          sedGrad.addColorStop(0.35, rgba(exp.sedimentRgb, 0.39));
          sedGrad.addColorStop(1, rgba(exp.sedimentShadeRgb, 0.98));
          ctx.fillStyle = sedGrad;
          ctx.beginPath();
          ctx.moveTo(cx - tubeR, tubeBottom);
          ctx.lineTo(cx - tubeR, sedTopY + 3);
          const bump = exp.flakeStyle === 'fine' ? 1.5 : 4.5;
          ctx.bezierCurveTo(
            cx - tubeR * 0.45, sedTopY - bump,
            cx + tubeR * 0.45, sedTopY - bump - 1,
            cx + tubeR, sedTopY + 2
          );
          ctx.lineTo(cx + tubeR, tubeBottom);
          ctx.closePath();
          ctx.fill();
          deposit(exp,cx,tubeBottom,tubeR-3,sedH+3,sim.solid.length);
        }
        // 5f. Увігнутий меніск та хвилька
        const meniscusRy = tubeR*.126;
        ctx.strokeStyle = 'rgba(235, 242, 255, 0.42)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, liquidTop, tubeR - 3, meniscusRy, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        const menGrad = ctx.createLinearGradient(0, liquidTop - meniscusRy, 0, liquidTop + meniscusRy);
        menGrad.addColorStop(0, rgba(liquidColor, 0.22));
        menGrad.addColorStop(.42,'rgba(42,57,103,.36)');
        menGrad.addColorStop(.86,'rgba(204,236,255,.22)');
        menGrad.addColorStop(1, 'rgba(255, 255, 255, 0.36)');
        ctx.fillStyle = menGrad;
        ctx.beginPath();
        ctx.ellipse(cx, liquidTop, tubeR - 3, meniscusRy, 0, 0, Math.PI * 2);
        ctx.fill();
        if (sim.ripple > 0.01 && sim.ripple < 1) {
          const rW = (tubeR - 6) * sim.ripple;
          const rAlpha = (1 - sim.ripple) * 0.56;
          const u=sim.ripple;
          ctx.save();
          ctx.translate(cx,liquidTop);
          const d=liquidH*.31*u;
          ctx.strokeStyle=rgba(liquidColor,.44*(1-u));
          ctx.lineWidth=2+u*9;
          ctx.lineCap='round';
          ctx.beginPath();
          ctx.moveTo(0,1);
          ctx.bezierCurveTo(-3,d*.6,tubeR*.37,d,-tubeR*.22*u,d);
          ctx.stroke();
          ctx.lineWidth=1;
          ctx.strokeStyle=rgba([244,250,255],rAlpha);
          ctx.beginPath();
          ctx.ellipse(0,0,Math.max(1,rW*.58),Math.max(.6,meniscusRy*u*.45),0,0,Math.PI*2);
          ctx.stroke();
          ctx.restore();
          ctx.strokeStyle = `rgba(255, 255, 255, ${rAlpha})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(cx, liquidTop, Math.max(2, rW), Math.max(1, meniscusRy * 0.55 * sim.ripple), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(245, 248, 255, 0.80)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(cx, liquidTop, tubeR - 3, meniscusRy, 0, 0, Math.PI);
        ctx.stroke();
        ctx.restore(); // кінець clip
        // 6. Падаюча прозора крапля
        if (sim.fallingDrop && sim.fallingDrop.r > 0.5) {
          const d = sim.fallingDrop;
          const dropYPos = pipetteTipY + 4 + d.y * (liquidTop - pipetteTipY - 4);
          const dr = d.r;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(cx, dropYPos - dr * 1.45);
          ctx.bezierCurveTo(cx + dr * 1.05, dropYPos - dr * 0.15, cx + dr * 1.05, dropYPos + dr * 0.95, cx, dropYPos + dr);
          ctx.bezierCurveTo(cx - dr * 1.05, dropYPos + dr * 0.95, cx - dr * 1.05, dropYPos - dr * 0.15, cx, dropYPos - dr * 1.45);
          ctx.closePath();
          const dGrad = ctx.createRadialGradient(cx - dr * 0.3, dropYPos - dr * 0.1, 0.5, cx, dropYPos, dr * 1.4);
          dGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
          dGrad.addColorStop(0.55, rgba(exp.dropRgb, 0.62));
          dGrad.addColorStop(1, rgba(exp.dropRgb, 0.25));
          ctx.fillStyle = dGrad;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }
        // 7. Передні скляні стінки та відблиски
        ctx.save();
        drawTestTubePath(ctx, cx, tubeTop, tubeW, tubeH);
        ctx.strokeStyle = 'rgba(235, 240, 255, 0.56)';
        ctx.lineWidth = 2.1;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx, tubeTop, tubeR + 2.5, 5, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(235, 240, 255, 0.14)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(245, 248, 255, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        const leftRefGrad = ctx.createLinearGradient(cx - tubeR + 6, tubeTop, cx - tubeR + 14, tubeBottom);
        leftRefGrad.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
        leftRefGrad.addColorStop(0.75, 'rgba(255, 255, 255, 0.14)');
        leftRefGrad.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
        ctx.fillStyle = leftRefGrad;
        ctx.beginPath();
        ctx.roundRect(cx - tubeR + 7, tubeTop + 14, 3.5, tubeH - tubeR - 12, 4);
        ctx.fill();
        ctx.fillStyle = 'rgba(220, 230, 255, 0.18)';
        ctx.beginPath();
        ctx.roundRect(cx + tubeR - 10.5, tubeTop + 18, 3.2, tubeH - tubeR - 18, 2);
        ctx.fill();
        ctx.strokeStyle = '#7c759e';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, clampY, tubeR + 2.5, -0.25, 0.55);
        ctx.stroke();
        ctx.restore();
        const [sample,reagent] = exp.title.split(' + ');
        const unknown = mode==='mystery' && ionLensBtn.disabled;
        const tubeText = unknown ? 'Невідомий розчин' : (sim.dropsAdded ? 'Спочатку: ' : 'У пробірці: ') + sample;
        const pipText = 'У піпетці: '+(unknown ? 'розчин '+reagents[reagent] : reagent);
        ctx.save();
        const fs=w<400?11:13;
        ctx.font='600 '+fs+'px system-ui';
        ctx.textBaseline='middle';
        ctx.fillStyle='#faf9ff';
        function leader(x,y,elbow,endX,endY){
          ctx.save();
          ctx.strokeStyle='#dad3ff';ctx.lineWidth=1.2;
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(elbow,y);ctx.lineTo(endX,endY);ctx.stroke();
          ctx.beginPath();ctx.arc(x,y,2.6,0,Math.PI*2);ctx.fillStyle='#ddd6ff';ctx.fill();
          ctx.restore();
        }
        const px=cx+34, room=w-px-7;
        ctx.textAlign='left';
        if(unknown && ctx.measureText(pipText).width>room){
          ctx.fillText('У піпетці:',px,15,room);
          ctx.fillText('розчин '+reagents[reagent],px,32,room);
        }else ctx.fillText(pipText,px,17,room);
        leader(cx+7,29,cx+17,px-5,17);
        const edge=cx-tubeR, sy=liquidTop+liquidH*.29;
        if(edge>=104){
          const middle=(edge-18)/2, maxWidth=edge-31;
          ctx.textAlign='center';
          ctx.fillText(unknown?'Невідомий':sim.dropsAdded?'Спочатку:':'У пробірці:',middle,sy-19,maxWidth);
          ctx.fillText(unknown?'розчин':sample,middle,sy-2,maxWidth);
          leader(edge+7,sy,edge-8,edge-22,sy-10);
        }else{
          const left=Math.max(4,edge-12);
          const span=Math.min(w-left-10,ionLensOn?w*.48:175);
          ctx.textAlign='left';
          ctx.fillText(tubeText,left+6,h-12,span);
          leader(edge+6,sy,left,left,h-16);
        }
        ctx.restore();
        labScene.setAttribute('aria-label',pipText+'. '+tubeText+'. Додано крапель: '+sim.dropsAdded);
        // 8. Лупа «Погляд на йони»
        if (ionLensOn) {
          drawIonLens(cx, liquidTop + liquidH * 0.46, w, h, {...exp,solutionRgb:liquidColor,solutionAlpha:liquidAlpha});
        }
      }
      function drawIonLens(targetX, targetY, w, h, exp) {
        const safeMargin = 22; // Гарантований відступ >= 20px від правого та нижнього країв
        const line1 = 'Схематична йонна модель';
        const line2 = '(не в масштабі)';
        const captionFontSize = w < 440 ? 10 : 11;
        ctx.save();
        ctx.font = `600 ${captionFontSize}px Inter, system-ui, sans-serif`;

        // Розраховуємо радіус лінзи так, щоб вмістилися і лінза, і 2 рядки підпису
        const captionBlockH = captionFontSize * 2 + 14;
        const maxRByHeight = (h - safeMargin - 70 - captionBlockH) / 2;
        const standRight = targetX + Math.min(86, Math.max(54, w*(w<520 ? .155 : .15)))*.96 + 7;
        const maxRByWidth = (w - Math.min(22,w*.045) - standRight - 10)/2;
        const lensR = Math.max(42, Math.min(126, maxRByHeight, maxRByWidth));
        const lensX = w - lensR - Math.min(22,w*0.045);
        // Математичне обмеження центру Y: підпис гарантовано має >= 22px від нижнього краю
        const maxLensY = h - safeMargin - captionBlockH - lensR;
        const lensY = Math.max(lensR + 70, Math.min(h * 0.44, maxLensY));
        const title = !sim.dropsAdded ? ['Йони у вихідному','розчині'] :
          sim.complete ? ['Йони в розчині',exp.formsPrecipitate?'після реакції':'після змішування'] :
          [exp.formsPrecipitate?'Взаємодія йонів':'Змішування розчинів'];
        ctx.font='600 '+(w<420?11:13)+'px system-ui';
        ctx.fillStyle='#f5f3ff';
        ctx.textAlign='center';
        ctx.textBaseline='middle';
        title.forEach((part,i)=>ctx.fillText(part,lensX,lensY-lensR-14-15*(title.length-1-i),2*lensR));
        // Пунктирна лінія до розчину
        ctx.strokeStyle = 'rgba(184, 170, 255, 0.70)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(targetX + 14, targetY);
        ctx.lineTo(lensX - lensR * 0.88, lensY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(targetX + 14, targetY, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#b29fff';
        ctx.fill();
        // Фон лінзи
        ctx.beginPath();
        ctx.arc(lensX, lensY, lensR, 0, Math.PI * 2);
        const depth=ctx.createRadialGradient(lensX,lensY-lensR*.2,0,lensX,lensY,lensR);
        depth.addColorStop(0,'#272944'); depth.addColorStop(1,'#0d1126');
        ctx.fillStyle = depth;
        ctx.fill();
        // Йони всередині лінзи
        ctx.save();
        ctx.beginPath();
        ctx.arc(lensX, lensY, lensR - 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = rgba(exp.solutionRgb, exp.solutionAlpha * 0.55);
        ctx.fillRect(lensX - lensR, lensY - lensR, lensR * 2, lensR * 2);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const R=lensR, m=sim.merge;
        function sphere(p,x,y,r){
          const X=lensX+x*R,Y=lensY+y*R;
          const g=ctx.createRadialGradient(X-.33*r,Y-.42*r,0,X,Y,r);
          g.addColorStop(0,'#ffffff'); g.addColorStop(.29,p.color);
          g.addColorStop(.7,p.color); g.addColorStop(1,p.color+'99');
          ctx.beginPath();ctx.arc(X,Y,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
          ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=.7;ctx.stroke();
          ctx.fillStyle='#060c1c';
          ctx.font='bold '+Math.min(14,Math.max(9,r*.87))+'px system-ui';
          ctx.fillText(p.label,X,Y+.6,1.92*r);
        }
        const radius=ionSize()*R;
        function showIon(p,t=0){
          let x=p.x,y=p.y;
          const e=sim.entry, i=e?e.added.indexOf(p):-1;
          if(i>=0){
            const start=(i-(e.added.length-1)/2)*.292;
            const u=Math.min(1,e.t/.34), v=Math.max(0,(e.t-.44)/.30);
            x=start+(x-start)*v; y=-1.10+.55*u+(y+.55)*v;
          }
          sphere(p,x+((m?.x||0)-x)*t,y+((m?.y||0)-y)*t,radius*(1-.78*t));
        }
        for(const p of sim.ionParticles) showIon(p);
        if(m){
          const f=Math.max(0,Math.min(1,(m.t-.40)/.30)), t=f*f*(3-2*f);
          if(f<1) for(const p of m.group) showIon(p,t);
          if(m.t>.64){
            const u=Math.max(0,(m.t-.70)/.30);
            deposit(exp,lensX+m.x*R,lensY+R*(m.y+(.86-m.y)*u*u),R*.10,R*.11,1);
          }
        }
        const units=sim.solid.length-(m?1:0);
        if(units) deposit(exp,lensX,lensY+R,R*.71,R*(.073+.057*units),units,true);
        const lensGloss = ctx.createLinearGradient(lensX - lensR, lensY - lensR, lensX + lensR, lensY + lensR);
        lensGloss.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
        lensGloss.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = lensGloss;
        ctx.fillRect(lensX - lensR, lensY - lensR, lensR * 2, lensR * 2);
        ctx.restore();
        // Обід лінзи
        ctx.beginPath();
        ctx.arc(lensX, lensY, lensR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(184, 170, 255, 0.88)';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        // Завжди 2 рядки по центру під лінзою
        ctx.fillStyle = 'rgba(236, 241, 255, 0.90)';
        ctx.font = `600 ${captionFontSize}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(line1, lensX, lensY + lensR + 8, 2*lensR);
        ctx.fillText(line2, lensX, lensY + lensR + 8 + captionFontSize + 4, 2*lensR);
        ctx.restore();
      }
      /* ========================================================================
         8. НАВЧАЛЬНА ЛОГІКА
         ======================================================================== */
      function setActiveStep(index) {
        stepItems.forEach((item, i) => item.classList.toggle('is-active', i === index));
      }
      function updateProgressUI() {
        progressPill.textContent = `Перевірено ${testedPairs.size} з 5 • Влучних прогнозів: ${accuratePredictions.size}`;
        pairButtons.forEach(btn => {
          btn.classList.toggle('is-tested', testedPairs.has(btn.dataset.exp));
        });
      }
      const dropHere=document.getElementById('dropHere');
      dropHere.addEventListener('click',()=>addDropBtn.click());
      function showPipetteHint(){
        const ready=mode==='mystery'||predictionSelect.value;
        const complete=sim.dropsAdded>=3;
        const hint=document.getElementById('pipetteHint');
        dropHere.hidden=!ready||complete||sim.isAutoRunning;
        dropHere.disabled=addDropBtn.disabled;
        dropHere.textContent='Додати краплю '+Math.min(3,sim.dropsAdded+1)+' з 3';
        hint.textContent=!ready?'Оберіть прогноз перед додаванням реактиву.':complete?
          (!sim.complete?'Спостерігайте за розчином.':mode==='mystery'&&ionLensBtn.disabled?'Поверніться до вибору відповіді й визначте невідомий розчин.':'Запишіть спостереження на кроці 4. Для аналізу відкрийте «Погляд на йони».'):
          sim.isAutoRunning?'Автоматичне додавання. Стежте за змінами після кожної краплі.':
          addDropBtn.disabled?'Крапля падає в пробірку…':'Натисніть на підсвічену піпетку або кнопку під пробіркою.'+(mode==='explore'?' Кнопка «Погляд на йони» показує частинки в розчині.':'');
        ionLensBtn.classList.toggle('lens-ready',!!ready&&!ionLensBtn.disabled&&!ionLensOn);
        runButton.textContent=sim.complete?'Повторити автоматично':'Провести автоматично';
      }
      function updateDropButtonLabel() {
        addDropBtn.textContent = `По краплі (${sim.dropsAdded}/3)`;
        addDropBtn.disabled = sim.isAutoRunning || sim.dropsAdded >= 3; showPipetteHint();
      }
      function updatePredictionFeedbackIdle() {
        predictionFeedback.removeAttribute('data-state');
        predictionFeedback.innerHTML = predictionSelect.value
          ? `<strong>Прогноз зафіксовано.</strong><span>${predictionLabels[predictionSelect.value]}</span>`
          : '<strong>Прогноз ще не обрано.</strong><span>Оберіть результат, який очікуєте побачити.</span>';
      }
      function scrollToStageOnMobile() {
        if (window.innerWidth < 980) {
          labScene.scrollIntoView({behavior:'instant',block:'center'});
        }
      }
      function validateBeforeDrop() {
        if (mode === 'explore' && !predictionSelect.value) {
          statusEl.textContent = 'Спочатку зробіть прогноз';
          predictionFeedback.removeAttribute('data-state');
          predictionFeedback.innerHTML = '<strong>Оберіть прогноз.</strong><span>Перед дослідом зафіксуйте очікуваний результат.</span>';
          setActiveStep(1);
          predictionSelect.focus();
          return false;
        }
        return true;
      }
      function onDropHitSurface(exp, runId) {
        if (runId !== activeRunId) return;
        if (sim.dropsAdded>=3) return;
        applyPortion(exp);
        if(mode==="explore") describeIons();
        if (sim.dropsAdded===3) runButton.disabled=true;
        else if (sim.isAutoRunning) schedule(()=>triggerSingleDrop(true), reducedMotionQuery.matches?80:(ionLensOn?1030:300),runId);
        updateDropButtonLabel();
        if (mode === 'mystery') {
          statusEl.textContent = `Додано крапель: ${sim.dropsAdded}/3`;
          observationEl.textContent = 'Спостерігайте за вмістом пробірки.';
          if (sim.dropsAdded === 3) schedule(() => finishExperiment(exp), reducedMotionQuery.matches ? 200 : 1800, runId);
        } else if (exp.formsPrecipitate) {
          if (sim.dropsAdded === 1) {
            statusEl.textContent = 'Перша крапля (1/3)';
            observationEl.textContent = 'У місці контакту з’являється локальна каламуть, яка плавно розходиться хмаринкою.';
          } else if (sim.dropsAdded === 2) {
            statusEl.textContent = 'Друга крапля (2/3)';
            observationEl.textContent = 'Хмаринка густішає, формуються частинки осаду.';
          } else {
            statusEl.textContent = 'Осідання частинок (3/3)';
            observationEl.textContent = 'Частинки поступово опускаються й накопичуються на дні пробірки.';
            schedule(() => finishExperiment(exp), reducedMotionQuery.matches ? 200 : 1800, runId);
          }
        } else {
          if (sim.dropsAdded < 3) {
            statusEl.textContent = `Додано крапель: ${sim.dropsAdded}/3`;
            observationEl.textContent = 'Розчини змішалися. Рідина залишається прозорою, видимих змін немає.';
          } else {
            statusEl.textContent = 'Осад не утворився';
            observationEl.textContent = exp.observation;
            schedule(() => finishExperiment(exp), reducedMotionQuery.matches ? 150 : 750, runId);
          }
        }
      }
      function triggerSingleDrop(isAuto = false) {
        if (sim.dropsAdded >= 3 || sim.fallingDrop) return;
        if (!validateBeforeDrop()) return;
        studyMode.begin();
        const runId = activeRunId;
        if (!isAuto) {
          setActiveStep(2);
          scrollToStageOnMobile();
          statusEl.textContent = 'Додаємо краплю...';
        }
        if (reducedMotionQuery.matches) {
          onDropHitSurface(experiments[currentExperiment], runId);
          sim.plumes=[];
          sim.flakes=[];
          sim.haze = sim.targetHaze;
          sim.sedimentHeight = sim.targetSediment;
          sim.ripple = 0;
          renderScene();
          return;
        }
        sim.fallingDrop = { y: 0, r: 0.6, stage: 'grow', vy: 0 };
        addDropBtn.disabled=true;showPipetteHint();
        ensureAnimationLoop();
      }
      function runFullExperiment() {
        if (sim.isAutoRunning || !validateBeforeDrop()) return;

        if (sim.complete) resetExperiment(false);
        if (sim.dropsAdded>=3) return;
        studyMode.begin();
        sim.isAutoRunning = true;
        runButton.disabled = true;
        updateDropButtonLabel();
        setActiveStep(2);
        scrollToStageOnMobile();
        statusEl.textContent = 'Додаємо реактив...';
        observationEl.textContent = 'Спостерігайте за змінами в пробірці.';
        if (!sim.fallingDrop) triggerSingleDrop(true);
      }
      function finishExperiment(exp) {
        sim.isAutoRunning = false;
        sim.complete = true;
        renderScene();
        checkMysteryBtn.disabled = mode !== 'mystery';
        runButton.disabled = false;
        updateDropButtonLabel();
        if (mode === 'mystery') {
          statusEl.textContent = 'Дослід завершено';
        } else if (exp.formsPrecipitate) {
          statusEl.textContent = 'Осад утворився';
        } else {
          statusEl.textContent = 'Осад не утворився';
          molecularLabel.textContent = 'Результат змішування';
        }
        observationEl.textContent = 'Що ви спостерігаєте? Зафіксуйте зміни у власних записах.';
        if (mode === 'mystery') {
          lockAnswers(false);
          mysteryHint.textContent='Зафіксуйте спостереження, визначте речовину й оберіть результат реакції.';
          mysteryFeedback.removeAttribute('data-state');
          mysteryFeedback.innerHTML='<strong>Спроба '+(attempts+1)+' з 2</strong><span>Заповніть три поля та перевірте відповідь.</span>';
          return;
        }
        const prediction = predictionSelect.value;
        const correct = prediction === exp.correct;
        labComparison.display([
          ['Мій прогноз',predictionLabels[prediction],labComparison.verdict(correct),correct],
          ['Результат досліду',observedColor[exp.correct],'Спостереження']
        ],'Які зміни у пробірці підтверджують або спростовують ваш прогноз? Поясніть це у власних записах.');
        testedPairs.add(currentExperiment);
        if (correct) accuratePredictions.add(currentExperiment);
        updateProgressUI();
        resultObservation.textContent = exp.observation;
        resultExplanation.textContent = exp.explanation;
        molecularEquation.textContent = exp.molecular;
        ionicEquation.textContent = exp.ionic;
        document.getElementById('fullCard').hidden = !exp.full;
        document.getElementById('fullEquation').textContent = exp.full || '';
        predictionResult.textContent = correct ? 'Прогноз підтвердився' : 'Прогноз не підтвердився';
        predictionResult.dataset.state = correct ? 'correct' : 'review';
        predictionFeedback.dataset.state = correct ? 'correct' : 'review';
        predictionFeedback.innerHTML = correct
          ? `<strong>Прогноз підтвердився.</strong><span>Ваш вибір: ${predictionLabels[prediction]}.</span>`
          : `<strong>Прогноз не підтвердився.</strong><span>Ваш вибір: ${predictionLabels[prediction]}. Зіставте спостереження зі зразком після власного запису.</span>`;
        resultPanel.hidden = false;
        setActiveStep(3);
      }
      function describeIons() {
        const panel=document.getElementById('ionSummary');
        const counts=new Map();
        for(const p of sim.ionParticles) counts.set(p.label,(counts.get(p.label)||0)+1);
        const list=Array.from(counts,([label,n])=>n+' '+label).join(', ');
        panel.hidden = !ionLensOn || !sim.dropsAdded;
        panel.textContent = panel.hidden ? '' : 'Йони в розчині після додавання реагенту: ' + list + '. Порівняйте їх кількість до та після змішування.';
      }
      function resetExperiment(clearPrediction = true, newAttempt = clearPrediction) {
        if(newAttempt)studyMode.reset();
        const retry = mode==='mystery' && attempts===1 && ionLensBtn.disabled;
        document.getElementById('ionSummary').hidden=true;
        cancelActiveRun();
        const exp = experiments[currentExperiment];
        statusEl.textContent = 'Готово до досліду';
        observationEl.textContent = mode === 'explore'
          ? 'У пробірці міститься вихідний розчин. Оберіть прогноз і запустіть дослід або додайте краплю.'
          : 'У невідомій пробірці міститься вихідний розчин. Проведіть дослід, щоб побачити реакцію.';
        resultPanel.hidden = true;
        molecularLabel.textContent = 'Молекулярне рівняння';
        ionicLabel.textContent = 'Скорочене йонне рівняння';
        conclusionEl.value = '';
        studentObservation.value = '';
        studentEquations.value = '';
        studentReason.value = '';
        reflectionGuide.reset();
        record.disabled = false; reflections.forEach(f=>f.readOnly=false);
        recordNote.textContent = '';
        runButton.disabled = false;
        predictionResult.textContent = '';
        predictionResult.removeAttribute('data-state');
        if (mode === 'explore') {
          if (clearPrediction) predictionSelect.value = '';
          updatePredictionFeedbackIdle();
          setActiveStep(predictionSelect.value ? 2 : 1);
        } else {
          mysteryPipetteBadge.textContent = 'У піпетці: розчин '+reagents[exp.title.split(' + ')[1]];
          attempts=retry?1:0;
          mysterySelect.innerHTML='<option value="">Оберіть речовину</option>'+choices[seriesIndex].slice().sort((a,b)=>names[a].localeCompare(names[b],'uk')).map(x=>'<option value="'+x+'">'+names[x]+'</option>').join('');
          answers.forEach(f=>f.value='');
          lockAnswers(true);
          mysteryHint.textContent = 'Натисніть «Провести автоматично» або додайте 3 краплі вручну, а потім оберіть відповідь.';
          mysteryFeedback.removeAttribute('data-state');
          mysteryFeedback.innerHTML = '<strong>Дослід ще не завершено.</strong><span>Після досліду заповніть усі три поля.</span>';
        }
        showPipetteHint();renderScene();
        if (ionLensOn && !reducedMotionQuery.matches) ensureAnimationLoop();
      }
      function selectExperiment(id) {
        currentExperiment = id;
        pairButtons.forEach(button => {
          const selected = button.dataset.exp === id;
          button.classList.toggle('is-selected', selected);
          button.setAttribute('aria-checked', String(selected));
          button.tabIndex=selected?0:-1;
        });
        resetExperiment(true);
        setActiveStep(1);
      }
      // П'ять пробірок: чотири різні осади та одна контрольна суміш.
      const shuffled = values => {
        const result=values.slice();
        for(let i=result.length-1;i>0;i--){
          const j=Math.floor(Math.random()*(i+1));
          [result[i],result[j]]=[result[j],result[i]];
        }
        return result;
      };
      let batch=[], controls=[], previousTube=null;
      function startNewMystery() {
        attempts=0;
        if(!batch.length){
          const ids=series.flat();
          if(!controls.length) controls=shuffled(ids.filter(id=>!experiments[id].formsPrecipitate));
          batch=shuffled(ids.filter(id=>experiments[id].formsPrecipitate));
          if(batch[0]===previousTube) [batch[0],batch[1]]=[batch[1],batch[0]];
          // Контрольна пробірка на позиції 2, 3 або 4.
          batch.splice(1+Math.floor(Math.random()*3),0,controls.pop());
        }
        currentExperiment=batch.shift();
        previousTube=currentExperiment;
        seriesIndex=series.findIndex(group=>group.includes(currentExperiment));
        mysteryTubeLabel.textContent = `Пробірка №${mysteryNumber++}`;
        resetExperiment(true);
      }
      const bar=runButton.parentElement, box=mysteryControls.querySelector('.mystery-box');
      const narrow=matchMedia('(max-width:980px)');
      function arrangeLab(){
        const mystery=mode==='mystery';
        precipStage.querySelector('.eyebrow').hidden=mystery;
        if(mystery) mysteryHint.closest('.mystery-card').after(bar);
        else mysteryControls.after(bar);
        if(mystery && narrow.matches) precipStage.append(box);
        else mysteryControls.append(box);
      }
      narrow.addEventListener('change',arrangeLab);
      function setMode(nextMode) {
        if (mode === nextMode) return;
        mode = nextMode;
        const isExplore = mode === 'explore';
        modeExploreBtn.classList.toggle('is-active', isExplore);
        modeExploreBtn.setAttribute('aria-pressed', String(isExplore));
        modeMysteryBtn.classList.toggle('is-active', !isExplore);
        modeMysteryBtn.setAttribute('aria-pressed', String(!isExplore));
        exploreControls.hidden = !isExplore;
        mysteryControls.hidden = isExplore; arrangeLab();
        stepsBar.hidden = !isExplore;
        progressPill.hidden=!isExplore;
        if (isExplore) {
          const selectedBtn = pairButtons.find(b => b.classList.contains('is-selected'));
          currentExperiment = selectedBtn ? selectedBtn.dataset.exp : 'agcl';
          resetExperiment(false);
        } else {
          startNewMystery();
        }
      }
      /* ========================================================================
         9. ПОДІЇ ТА ІНІЦІАЛІЗАЦІЯ
         ======================================================================== */
      const reflections = [studentObservation,studentEquations,studentReason,conclusionEl];
      const canDiscard = () => record.disabled || !reflections.some(f=>f.value.trim()) ||
        window.confirm('Записи ще не додано до журналу. Відкинути їх і продовжити?');
      for (const control of [modeExploreBtn,modeMysteryBtn,newMysteryBtn,resetButton,runButton,...pairButtons]) {
        control.addEventListener('click',event=>{
          if (!canDiscard()) event.stopImmediatePropagation();
        },true);
      }
      pairButtons.forEach((btn,i)=>{
        btn.tabIndex=btn.getAttribute('aria-checked')==='true'?0:-1;
        btn.addEventListener('keydown',event=>{
          const delta = {ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[event.key];
          if (!delta) return;
          event.preventDefault();
          const target = pairButtons[(i+delta+pairButtons.length)%pairButtons.length];
          target.click();
          if (target.getAttribute('aria-checked')==='true') target.focus();
        });
      });
      window.addEventListener('beforeunload',event=>{
        if(!record.disabled && reflections.some(f=>f.value.trim())) {
          event.preventDefault();
          event.returnValue = true;
        }
      });
      let previousPrediction = predictionSelect.value;
      predictionSelect.addEventListener('change',event=>{
        if (!canDiscard()) {
          predictionSelect.value=previousPrediction;
          event.stopImmediatePropagation();
        } else previousPrediction=predictionSelect.value;
      },true);
      modeExploreBtn.addEventListener('click', () => setMode('explore'));
      modeMysteryBtn.addEventListener('click', () => setMode('mystery'));
      pairButtons.forEach(button => {
        button.addEventListener('click', () => selectExperiment(button.dataset.exp));
      });
      predictionSelect.addEventListener('change', () => {
        if(predictionSelect.value)studyMode.begin();
        if (!resultPanel.hidden || sim.dropsAdded > 0 || sim.fallingDrop) {
          resetExperiment(false);
        } else {
          updatePredictionFeedbackIdle();
          setActiveStep(predictionSelect.value ? 2 : 1);
        }
      });
      predictionSelect.addEventListener('change',()=>{showPipetteHint();renderScene()});
      runButton.addEventListener('click', runFullExperiment);
      addDropBtn.addEventListener('click', () => triggerSingleDrop(false));
      resetButton.addEventListener('click', () => resetExperiment(true,mode!=='mystery'));
      ionLensBtn.addEventListener('click', () => {
        if (ionLensBtn.disabled) return;
        ionLensOn = !ionLensOn; describeIons();showPipetteHint(); sim.merge=null; sim.entry=null;
        ionLensBtn.classList.toggle('is-active', ionLensOn);
        ionLensBtn.setAttribute('aria-pressed', String(ionLensOn));
        // Резервуємо місце для лінзи до першого кадру.
        if (ionLensOn || reducedMotionQuery.matches) sim.tubeShift = ionLensOn ? 1 : 0;
        renderScene();
        if (!reducedMotionQuery.matches) ensureAnimationLoop();
      });
      checkMysteryBtn.addEventListener('click', () => {
        if (!sim.complete || sim.dropsAdded!==3 || mode!=="mystery") {
          mysteryFeedback.dataset.state = 'review';
          mysteryFeedback.innerHTML = '<strong>Спочатку проведіть дослід.</strong><span>Додайте реактив у пробірку, щоб побачити результат.</span>';
          return;
        }
        if(checkMysteryBtn.disabled) return;
        const empty=answers.find(field=>!field.value);
        if(empty){
          mysteryFeedback.dataset.state='review';
          mysteryFeedback.textContent='Заповніть усі три поля. Спробу не зараховано.';
          empty.focus(); return;
        }
        const exp=experiments[currentExperiment];
        const key=[exp.flakeStyle,sampleOf(currentExperiment),products[currentExperiment]||'none'];
        const mistake=answers.findIndex((f,i)=>f.value!==key[i]);
        const correct=mistake<0;
        attempts++;
        if(!correct && attempts===1){
          const hints=['Ще раз розгляньте вміст пробірки. Зверніть увагу на колір і прозорість рідини.',
            'Скористайтеся таблицею розчинності. Перевірте, як кожна з можливих речовин взаємодіє з реактивом у піпетці.',
            'Перевірте, чи утворюється осад за умов досліду. У її формулі заряди катіонів і аніонів мають урівноважуватися.'];
          mysteryFeedback.dataset.state='review';
          mysteryFeedback.innerHTML='<strong>Залишилася одна спроба</strong><span>'+hints[mistake]+'</span>';
          mysteryHint.textContent='Перегляньте відповіді й повторіть перевірку.';
          answers[mistake].focus();return;
        }
        lockAnswers(true);
        runButton.disabled=false;
        ionLensBtn.disabled=false;showPipetteHint();
        observationEl.textContent=exp.observation;
        renderScene();
        describeIons();
        mysteryHint.textContent='Дослід завершено. Розгляньте йони в розчині або оберіть нову пробірку.';
        mysteryFeedback.dataset.state=correct?'correct':'review';
        mysteryFeedback.innerHTML='<strong>'+(correct?'Правильно з '+(attempts===1?'першої':'другої')+' спроби!':'Обидві спроби використано.')+'</strong><span>У пробірці був розчин '+key[1]+'. '+exp.observation+'</span>';
        resultObservation.textContent = exp.observation;
        resultExplanation.textContent = exp.explanation;
        molecularEquation.textContent = exp.molecular;
        ionicEquation.textContent = exp.ionic;
        document.getElementById('fullCard').hidden = !exp.full;
        document.getElementById('fullEquation').textContent = exp.full || '';
        molecularLabel.textContent = exp.formsPrecipitate ? 'Молекулярне рівняння' : 'Результат змішування';
        labComparison.display(answers.map((field,i)=>{
          const expected=[...field.options].find(o=>o.value===key[i]);
          return [['Спостереження','Розчин','Продукт'][i],field.selectedOptions[0].textContent,field.value===key[i]?'Узгоджується':'За моделлю: '+(expected?.textContent||key[i]),field.value===key[i]];
        }),'Які ознаки дозволили відрізнити цей розчин від інших запропонованих варіантів?');
        predictionResult.textContent = correct ? 'Відповідь узгоджується з дослідом' : 'Є розбіжності з дослідом';
        predictionResult.dataset.state = correct ? 'correct' : 'review';
        resultPanel.hidden = false;
      });
      newMysteryBtn.addEventListener('click',()=>{startNewMystery();mysteryControls.scrollIntoView({block:'nearest'});});
      function isPointInPipette(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const b = sim.pipetteBox;
        return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
      }
      canvas.addEventListener('mousemove', e => {
        const over = isPointInPipette(e.clientX, e.clientY) && !sim.isAutoRunning && sim.dropsAdded < 3;
        if (over !== sim.pipetteHover) {
          sim.pipetteHover = over;
          canvas.style.cursor = over ? 'pointer' : 'default';
          renderScene();
        }
      });
      canvas.addEventListener('mouseleave', () => {
        if (sim.pipetteHover) {
          sim.pipetteHover = false;
          canvas.style.cursor = 'default';
          renderScene();
        }
      });
      canvas.addEventListener('click', e => {
        if (isPointInPipette(e.clientX, e.clientY) && !sim.isAutoRunning && sim.dropsAdded < 3) {
          triggerSingleDrop(false);
        }
      });
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => resizeCanvas());
        ro.observe(labScene);
      }
      window.addEventListener('resize', resizeCanvas);
      // Ініціалізація при завантаженні
      renderScene();
      resizeCanvas();
      updateProgressUI();
      resetExperiment(false);
    });
