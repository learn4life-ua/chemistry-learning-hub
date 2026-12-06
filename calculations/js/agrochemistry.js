(() => {
  const parseNumber = value => {
    const cleaned = String(value ?? '').trim().replace(',', '.');
    if (cleaned === '') return NaN;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : NaN;
  };
  const fmt = (value, digits = 2) => {
    const rounded = Number(value).toLocaleString('uk-UA', { maximumFractionDigits: digits });
    if (!Number.isFinite(value) || value === 0 || rounded !== '0') return rounded;
    const [mantissa, exponent] = value.toExponential(2).split('e');
    const power = String(Number(exponent)).replace(/[-0-9]/g, ch => ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)]);
    return `${Number(mantissa).toLocaleString('uk-UA', { maximumFractionDigits: 2 })} × 10${power}`;
  };
  const showError = (el, message = '') => { if (!el) return; el.textContent = message; el.hidden = !message; };

  function resetResultOnSubmit(form, empty, output, error) {
    const reset = () => { output.hidden = true; empty.hidden = false; };
    form.addEventListener('input', () => { reset(); showError(error); });
    form.addEventListener('submit', reset);
  }

  const CROP_REMOVAL = [
    { id:'wheat', name:'Пшениця озима', n:22.44, p:10.22, k:23.67, source:true },
    { id:'corn', name:'Кукурудза на зерно', n:27.32, p:11.25, k:22.95, source:true },
    { id:'sunflower', name:'Соняшник', n:37.25, p:12.75, k:19.25, source:true },
    { id:'soybean', name:'Соя', n:65, p:16, k:24 },
    { id:'rapeseed', name:'Ріпак озимий', n:55, p:28, k:52 },
    { id:'sugarbeet', name:'Цукровий буряк', n:5, p:1.8, k:6.8 },
    { id:'tomato', name:'Томати (відкритий ґрунт)', n:3, p:1, k:5 }
  ];

  const FERTILIZERS = [
    { name:'Карбамід (сечовина)', formula:'CO(NH₂)₂', n:46, p:0, k:0, mg:0, s:0, ca:0 },
    { name:'Аміачна селітра', formula:'NH₄NO₃', n:34.4, p:0, k:0, mg:0, s:0, ca:0 },
    { name:'КАС-32 (карбамідно-аміачна суміш)', formula:'суміш карбаміду та амонійної селітри', n:32, p:0, k:0, mg:0, s:0, ca:0 },
    { name:'Сульфат амонію', formula:'(NH₄)₂SO₄', n:21, p:0, k:0, mg:0, s:24, ca:0 },
    { name:'Кальцієва селітра', formula:'на основі Ca(NO₃)₂', n:15.5, p:0, k:0, mg:0, s:0, ca:19 },
    { name:'Амофос', formula:'на основі NH₄H₂PO₄', n:12, p:52, k:0, mg:0, s:0, ca:0 },
    { name:'Діамофос', formula:'на основі (NH₄)₂HPO₄', n:18, p:46, k:0, mg:0, s:0, ca:0 },
    { name:'Суперфосфат подвійний', formula:'на основі Ca(H₂PO₄)₂', n:0, p:46, k:0, mg:0, s:0, ca:12 },
    { name:'Монокалійфосфат', formula:'KH₂PO₄', n:0, p:52, k:34, mg:0, s:0, ca:0 },
    { name:'Калій хлористий', formula:'на основі KCl', n:0, p:0, k:60, mg:0, s:0, ca:0 },
    { name:'Сульфат калію', formula:'на основі K₂SO₄', n:0, p:0, k:50, mg:0, s:18, ca:0 },
    { name:'Калімагнезія', formula:'сульфати K і Mg', n:0, p:0, k:28, mg:9, s:15, ca:0 },
    { name:'Нітроамофоска (16:16:16)', formula:'комплексне добриво з азотом, фосфором і калієм (NPK)', n:16, p:16, k:16, mg:0, s:0, ca:0 }
  ];
  const nutrientLabels = { n:'N', p:'P₂O₅', k:'K₂O', mg:'Mg', s:'S', ca:'Ca' };

  function initSoilAcidity() {
    const form = document.querySelector('#soilPhForm');
    if (!form) return;
    const input = form.querySelector('#soilPhInput');
    const error = form.querySelector('.agro-error');
    const result = document.querySelector('#soilPhResult');
    const empty = document.querySelector('#soilPhEmpty');
    const label = document.querySelector('#soilPhClass');
    const range = document.querySelector('#soilPhRange');
    const note = document.querySelector('#soilPhNote');
    const classify = pH => {
      if (pH < 3.5) return ['Ультракислий', 'pH < 3,5'];
      if (pH <= 4.4) return ['Надзвичайно кислий', 'pH 3,5–4,4'];
      if (pH <= 5.0) return ['Дуже сильнокислий', 'pH 4,5–5,0'];
      if (pH <= 5.5) return ['Сильнокислий', 'pH 5,1–5,5'];
      if (pH <= 6.0) return ['Середньокислий', 'pH 5,6–6,0'];
      if (pH <= 6.5) return ['Слабокислий', 'pH 6,1–6,5'];
      if (pH <= 7.3) return ['Нейтральний', 'pH 6,6–7,3'];
      if (pH <= 7.8) return ['Слабколужний', 'pH 7,4–7,8'];
      if (pH <= 8.4) return ['Середньолужний', 'pH 7,9–8,4'];
      if (pH <= 9.0) return ['Сильнолужний', 'pH 8,5–9,0'];
      return ['Дуже сильнолужний', 'pH ≥ 9,1'];
    };
    resetResultOnSubmit(form, empty, result, error);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const measured = parseNumber(input.value);
      if (!Number.isFinite(measured) || measured < 0 || measured > 14) { showError(error, 'Введіть pH у межах від 0 до 14.'); return; }
      showError(error);
      const rounded = measured.toLocaleString('uk-UA', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      const pH = parseNumber(rounded);
      const [name, band] = classify(pH);
      label.textContent = name;
      range.textContent = `${band} · введено ${String(measured).replace('.', ',')}; для класифікації: ${rounded}`;
      if (pH <= 6.5) {
        note.textContent = 'Кисла реакція ґрунтового середовища може впливати на доступність поживних елементів. Для визначення потреби у вапнуванні одного значення pH недостатньо.';
      } else if (pH <= 7.3) {
        note.textContent = 'Нейтральна реакція ґрунтового середовища. Оцінювання живлення рослин потребує й інших показників агрохімічного аналізу.';
      } else {
        note.textContent = 'Лужна реакція ґрунтового середовища. Причини та способи коригування оцінюють разом з іншими показниками агрохімічного аналізу.';
      }
      empty.hidden = true; result.hidden = false;
    });
    document.querySelectorAll('[data-ph-preset]').forEach(btn => btn.addEventListener('click', () => { input.value = btn.dataset.phPreset; form.requestSubmit(); }));
  }

  function initLiming() {
    const form = document.querySelector('#limingForm');
    if (!form) return;
    const error = form.querySelector('.agro-error');
    const output = document.querySelector('#limingOutput');
    const empty = document.querySelector('#limingEmpty');
    resetResultOnSubmit(form, empty, output, error);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const hg = parseNumber(form.hg.value);
      const depthCm = parseNumber(form.depth.value);
      const density = parseNumber(form.density.value);
      const neutralizing = parseNumber(form.neutralizing.value);
      if (![hg, depthCm, density, neutralizing].every(Number.isFinite) || hg < 0 || depthCm <= 0 || density <= 0 || neutralizing <= 0) {
        showError(error, 'Заповніть усі поля. Нг має бути не меншою за 0, а глибина, щільність і нейтралізувальна здатність — більшими за 0.'); return;
      }
      showError(error);
      const depth = depthCm / 100;
      const soilMass = 10000 * depth * density;
      // 1 meq/100 g = 0.01 eq/kg; CaCO₃ consumes 2 equivalents per mole.
      const gramsPerEquivalent = 50;
      const mgPerKgPerHg = (0.01 * gramsPerEquivalent) * 1000;
      const factor = mgPerKgPerHg * soilMass / 1e9;
      const pureRate = hg * factor;
      const materialRate = pureRate / (neutralizing / 100);
      document.querySelector('#limingPure').textContent = `${fmt(pureRate, 2)} т/га`;
      document.querySelector('#limingMaterial').textContent = `${fmt(materialRate, 2)} т/га`;
      document.querySelector('#limingFactor').textContent = `${fmt(factor, 3)} × Нг`;
      document.querySelector('#limingStep').textContent = `Маса шару: 10 000 м²/га × ${fmt(depth,4)} м × ${fmt(density,2)} кг/м³ ≈ ${fmt(soilMass,2)} кг/га. Кожен 1 мг-екв/100 г Нг відповідає ≈ 500 мг CaCO₃ на 1 кг ґрунту: 0,01 екв/кг × ≈ 50 г/екв. Тому розрахункова повна норма чистого CaCO₃ ≈ ${fmt(factor,4)} × ${fmt(hg,4)} = ${fmt(pureRate,2)} т/га. Норма матеріалу ≈ ${fmt(pureRate,4)} т/га ÷ (${fmt(neutralizing,3)} % ÷ 100 %) ≈ ${fmt(materialRate,2)} т/га.`;
      empty.hidden = true; output.hidden = false;
    });
    document.querySelectorAll('[data-hg-preset]').forEach(btn => btn.addEventListener('click', () => { form.hg.value = btn.dataset.hgPreset; form.requestSubmit(); }));
  }

  function initBalance() {
    const form = document.querySelector('#balanceForm');
    if (!form) return;
    const cropSelect = form.querySelector('#cropSelect');
    const hint = document.querySelector('#cropHint');
    CROP_REMOVAL.forEach(c => cropSelect.add(new Option(c.name, c.id)));
    const removalFields = { n: form.removalN, p: form.removalP, k: form.removalK };
    const updateCrop = () => {
      const crop = CROP_REMOVAL.find(c => c.id === cropSelect.value);
      if (!crop) return;
      hint.textContent = crop.source
        ? 'Початкові значення: середини діапазонів загального поглинання з таблиці 1 Manitoba Soil Fertility Guide, перераховані на 1 т основної продукції. Враховано також поживні речовини в побічній продукції. За потреби замініть даними задачі.'
        : 'Початкові значення виносу для цієї культури умовні. Для реальних даних уведіть свої коефіцієнти з зазначенням, чи враховано побічну продукцію.';
      Object.keys(removalFields).forEach(key => { removalFields[key].value = fmt(crop[key], 3); });
    };
    cropSelect.addEventListener('change', updateCrop); updateCrop();
    const error = form.querySelector('.agro-error');
    const empty = document.querySelector('#balanceEmpty');
    const output = document.querySelector('#balanceOutput');
    resetResultOnSubmit(form, empty, output, error);
    cropSelect.addEventListener('change', () => { output.hidden = true; empty.hidden = false; showError(error); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const crop = CROP_REMOVAL.find(c => c.id === cropSelect.value);
      const y = parseNumber(form.yield.value);
      const soil = { n:parseNumber(form.soilN.value), p:parseNumber(form.soilP.value), k:parseNumber(form.soilK.value) };
      const ks = { n:parseNumber(form.kSoilN.value)/100, p:parseNumber(form.kSoilP.value)/100, k:parseNumber(form.kSoilK.value)/100 };
      const kf = { n:parseNumber(form.kFertN.value)/100, p:parseNumber(form.kFertP.value)/100, k:parseNumber(form.kFertK.value)/100 };
      const removal = Object.fromEntries(Object.entries(removalFields).map(([key, input]) => [key, parseNumber(input.value)]));
      const vals = [y,...Object.values(soil),...Object.values(ks),...Object.values(kf),...Object.values(removal)];
      const invalidSoil = [...Object.values(soil), ...Object.values(removal)].some(v => v < 0);
      const invalidCoefficients = [...Object.values(ks),...Object.values(kf)].some(v => v < 0 || v > 1) || Object.values(kf).some(v => v <= 0);
      if (!crop || !vals.every(Number.isFinite) || y <= 0 || invalidSoil || invalidCoefficients) {
        showError(error, 'Заповніть усі поля. Урожайність має бути більшою за 0. Запаси й показники виносу не можуть бути від’ємними; коефіцієнти мають бути в межах 0–100%, а коефіцієнти використання з добрив - понад 0%.'); return;
      }
      showError(error);
      const total = { n:removal.n*y, p:removal.p*y, k:removal.k*y };
      const dose = {
        n:Math.max(0,(total.n-soil.n*ks.n)/kf.n),
        p:Math.max(0,(total.p-soil.p*ks.p)/kf.p),
        k:Math.max(0,(total.k-soil.k*ks.k)/kf.k)
      };
      ['n','p','k'].forEach(key => {
        document.querySelector(`#removal-${key}`).textContent = `${fmt(total[key],1)} кг/га`;
        document.querySelector(`#dose-${key}`).textContent = `${fmt(dose[key],1)} кг/га`;
      });
      document.querySelector('#balanceStep').textContent = `Для кожного компонента визначено винос урожаєм, віднято частину запасу ґрунту, що може бути використана рослинами, а залишок скориговано на коефіцієнт використання з добрив. Якщо різниця від’ємна, у цій моделі потреба дорівнює нулю. Культура: ${crop.name}; урожайність: ${fmt(y,2)} т/га.`;
      empty.hidden = true; output.hidden = false;
    });
  }

  function initFertilizer() {
    const select = document.querySelector('#fertilizerSelect');
    if (!select) return;
    const formula = document.querySelector('#fertilizerFormula');
    const tableBody = document.querySelector('#fertilizerTableBody');
    const targetSelect = document.querySelector('#targetNutrient');
    FERTILIZERS.forEach((f,i) => select.add(new Option(f.name, String(i))));
    const renderTable = () => {
      tableBody.innerHTML = FERTILIZERS.map(f => `<tr><td><strong>${f.name}</strong><br><span>${f.formula}</span></td><td>${f.n ? fmt(f.n) : '—'}</td><td>${f.p ? fmt(f.p) : '—'}</td><td>${f.k ? fmt(f.k) : '—'}</td><td>${f.s ? fmt(f.s) : '—'}</td><td>${f.mg ? fmt(f.mg) : '—'}</td><td>${f.ca ? fmt(f.ca) : '—'}</td></tr>`).join('');
    };
    renderTable();
    select.add(new Option('За моєю етикеткою', 'custom'));
    const customFields = document.querySelector('#fertilizerCustom');
    const customNutrient = document.querySelector('#fertilizerCustomNutrient');
    const customPercent = document.querySelector('#fertilizerCustomPercent');
    const targetNutrientField = document.querySelector('#targetNutrientField');
    const customLabels = { ...nutrientLabels, mgo:'MgO', cao:'CaO', so3:'SO₃' };
    Object.entries(customLabels).forEach(([key, label]) => customNutrient.add(new Option(label, key)));

    function getComponents() {
      if (select.value === 'custom') {
        const percent = parseNumber(customPercent.value);
        return Number.isFinite(percent) && percent >= 0 && percent <= 100
          ? [[customNutrient.value, percent]] : null;
      }
      const f = FERTILIZERS[Number(select.value)] || FERTILIZERS[0];
      return Object.keys(nutrientLabels).filter(key => f[key] > 0).map(key => [key, f[key]]);
    }

    const updateFertilizer = () => {
      const custom = select.value === 'custom';
      customFields.hidden = !custom;
      targetNutrientField.hidden = custom;
      if (custom) {
        formula.textContent = 'Розрахунок для одного компонента у формі, зазначеній на етикетці.';
      } else {
        const f = FERTILIZERS[Number(select.value)] || FERTILIZERS[0];
        formula.textContent = `Основна хімічна форма: ${f.formula}. Уміст компонентів наведено для довідки.`;
        targetSelect.innerHTML = '';
        getComponents().forEach(([key, pct]) => targetSelect.add(new Option(`${nutrientLabels[key]} (${fmt(pct,2)} %)`, key)));
      }
      updateForward(); updateReverse();
    };

    const forwardMass = document.querySelector('#fertilizerMass');
    const forwardResult = document.querySelector('#fertilizerContentResult');
    function updateForward() {
      const components = getComponents();
      const mass = parseNumber(forwardMass.value);
      if (!components) { forwardResult.textContent = 'Введіть масову частку з етикетки від 0 до 100 %.'; return; }
      if (!Number.isFinite(mass) || mass < 0) { forwardResult.textContent = 'Введіть коректну масу добрива.'; return; }
      const items = components.map(([key, pct]) => `<div class="agro-metric"><span>${customLabels[key]}</span><strong>${fmt(mass*(pct/100),2)} кг</strong></div>`).join('');
      forwardResult.innerHTML = `<div class="agro-result-grid">${items}</div>`;
    }

    const targetAmount = document.querySelector('#targetAmount');
    const reverseResult = document.querySelector('#fertilizerMassResult');
    function updateReverse() {
      const components = getComponents();
      const key = select.value === 'custom' ? customNutrient.value : targetSelect.value;
      const need = parseNumber(targetAmount.value);
      if (!components) { reverseResult.textContent = 'Введіть масову частку з етикетки від 0 до 100 %.'; return; }
      if (!key || !Number.isFinite(need) || need < 0) { reverseResult.textContent = 'Введіть потрібну кількість поживного компонента.'; return; }
      const pct = components.find(([component]) => component === key)?.[1] ?? 0;
      if (pct === 0) { reverseResult.textContent = 'За нульового вмісту компонента зворотний розрахунок не виконується.'; return; }
      const mass = need/(pct/100);
      reverseResult.innerHTML = `<div class="agro-result-main"><span>Потрібна маса добрива для ${customLabels[key]}</span><strong>${fmt(mass,2)} кг</strong></div><div class="agro-steps"><p>Уміст ${customLabels[key]} у добриві: ${fmt(pct,4)} %.</p><p>Маса добрива ≈ ${fmt(need,4)} кг ÷ (${fmt(pct,4)} % ÷ 100 %) ≈ ${fmt(mass,2)} кг.</p></div>`;
    }
    select.addEventListener('change', updateFertilizer);
    const updateLabel = () => { updateForward(); updateReverse(); };
    customNutrient.addEventListener('change', updateLabel);
    customPercent.addEventListener('input', updateLabel);
    forwardMass.addEventListener('input', updateForward);
    targetSelect.addEventListener('change', updateReverse);
    targetAmount.addEventListener('input', updateReverse);
    updateFertilizer();
  }

  function initFertigation() {
    const form = document.querySelector('#fertigationForm');
    if (!form) return;
    const error = form.querySelector('.agro-error');
    const empty = document.querySelector('#fertigationEmpty');
    const output = document.querySelector('#fertigationOutput');
    resetResultOnSubmit(form, empty, output, error);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const stock = parseNumber(form.stock.value);
      const ratio = parseNumber(form.ratio.value);
      if (!Number.isFinite(stock) || !Number.isFinite(ratio) || stock < 0 || ratio < 1) { showError(error, 'Введіть невід’ємну концентрацію маточного розчину та коефіцієнт розведення не менше 1.'); return; }
      showError(error);
      const stockGL = stock * 10;
      const irrigationGL = stockGL / ratio;
      const mgL = irrigationGL * 1000;
      document.querySelector('#fertStock').textContent = `${fmt(stockGL,2)} г/л`;
      document.querySelector('#fertFinal').textContent = `${fmt(irrigationGL,3)} г/л`;
      document.querySelector('#fertMg').textContent = `${fmt(mgL,0)} мг/л`;
      document.querySelector('#fertigationStep').textContent = `Маточний розчин: ${fmt(stock,4)} кг/100 л ≈ ${fmt(stockGL,4)} г/л. Розведення 1:${String(ratio).replace('.', ',')} означає, що відношення кінцевого об’єму до об’єму узятого маточного розчину дорівнює ${String(ratio).replace('.', ',')} (X = V(кінцевий) / V(маточного розчину)). Концентрація внесених солей: ${fmt(stockGL,4)} г/л ÷ ${String(ratio).replace('.', ',')} ≈ ${fmt(irrigationGL,3)} г/л.`;
      empty.hidden = true; output.hidden = false;
    });
  }

  initSoilAcidity();
  initLiming();
  initBalance();
  initFertilizer();
  initFertigation();
})();