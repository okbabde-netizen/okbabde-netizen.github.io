(() => {
  const get = id => document.getElementById(id);
  const ar = document.documentElement.lang === 'ar';
  const rows = id => Array.from(get(id).tBodies[0].rows);
  const text = (row, index) => row.cells[index].textContent.trim();
  function showModel() {
    const table = get('coeffs').cloneNode(false);
    table.removeAttribute('id');
    const caption = table.createCaption();
    caption.textContent = get('model').value;
    table.append(get('coeffs').tHead.cloneNode(true));
    const body = table.createTBody();
    for (const row of rows('coeffs')) {
      if (text(row, 0) === get('model').value) body.append(row.cloneNode(true));
    }
    get('coef-result').replaceChildren(table);
  }
  function showCountry() {
    const row = rows('country-table')[Number(get('country').value)];
    const income = Number(text(row, 2));
    const band = income < 31602.768 ? 0 : income > 85819.368 ? 2 : 1;
    const labels = ar ? ['دون العتبة الأولى','بين العتبتين','فوق العتبة الثانية'] :
      ['below the first threshold','between the thresholds','above the second threshold'];
    get('location').textContent = text(row, 0) + ' · ' + (ar ? 'متوسط دخل الفرد ' : 'Mean GDP per capita ') +
      text(row, 2) + ' · ' + labels[band] + ' (31,602.768 / 85,819.368).';
  }
  function showTests() {
    const tests = rows('tests').filter(row => Number(text(row, 1)) < Number(get('alpha').value));
    get('reject').textContent = (ar ? 'عدد الاختبارات الدالة ' : 'Tests below the threshold ') +
      tests.length + '/4 · ' + tests.map(row => text(row, 0)).join(', ');
  }
  get('coef-result').className = 'ek-scroll';
  get('alpha').value = '.05';
  for (const [id, render] of [['model', showModel], ['country', showCountry], ['alpha', showTests]]) {
    get(id).addEventListener('change', render);
    render();
  }
  get('ek-lab').hidden = false;
})();

(() => {
  const arabic = document.documentElement.lang === 'ar';
  const select = document.getElementById('shape-model');
  const slider = document.getElementById('shape-income');
  const image = document.getElementById('shape-image');
  const source = image.getAttribute('src');
  const records = Array.from(document.querySelectorAll('#coeffs tbody tr'));
  const coefficients = new Map();
  for (const row of records) {
    const [model, term, estimate] = Array.from(row.cells, cell => cell.textContent.trim());
    if (!coefficients.has(model)) coefficients.set(model, new Map());
    coefficients.get(model).set(term, Number(estimate));
  }
  function render() {
    const model = select.selectedOptions[0].textContent;
    const terms = coefficients.get(model);
    const income = Number(slider.value);
    const x = Math.log(income);
    const slope = terms.get('LGDPpc') + 2 * terms.get('LGDPpc2') * x + 3 * terms.get('LGDPpc3') * x * x;
    const formatted = income.toLocaleString('en-US');
    image.src = source.replace('-shape-mg', '-shape-' + select.value);
    image.alt = model + (arabic ? ' · مكون الدخل المحسوب من المعاملات المطبوعة' : ' · Income component reconstructed from printed coefficients');
    const output = document.getElementById('shape-reading');
    output.textContent = arabic ? model + ' · عند دخل ' + formatted + ' تبلغ المرونة المحلية ' + '\u2066' + slope.toFixed(3) + '\u2069' + '.' :
      model + ' · At income ' + formatted + ', the local elasticity is ' + '\u2066' + slope.toFixed(3) + '\u2069' + '.';
  }
  select.addEventListener('change', render);
  slider.addEventListener('input', render);
  render();
  document.getElementById('shape-controls').hidden = false;
})();

(() => {
  const slider = document.getElementById('energy-change');
  if (!slider) return;
  const output = document.getElementById('energy-value');
  const ar = document.documentElement.lang === 'ar';
  const table = document.getElementById('energy-scenarios');
  const format = (value, digits=1) => new Intl.NumberFormat('en-US', {maximumFractionDigits:digits, minimumFractionDigits:digits, signDisplay:'exceptZero'}).format(value) + '%';
  function render() {
    const change = Number(slider.value);
    output.textContent = format(change,0);
    for (const row of table.tBodies[0].rows) {
      const beta = Number(row.cells[1].textContent);
      row.cells[2].textContent = format(100*Math.expm1(beta*Math.log1p(change/100)));
    }
  }
  slider.addEventListener('input', render);
  render();
  document.getElementById('energy-controls').hidden = false;
})();
