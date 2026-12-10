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
