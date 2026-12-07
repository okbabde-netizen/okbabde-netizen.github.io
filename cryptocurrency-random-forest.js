(() => {
  const tool = document.getElementById('metric-tool');
  const select = document.getElementById('metric');
  const output = document.getElementById('comparison');
  const rows = document.querySelectorAll('#findings tbody tr');
  const arabic = document.documentElement.lang === 'ar';
  function compare() {
    const col = select.selectedIndex + 1;
    const values = Array.from(rows, row => row.cells[col].textContent);
    const difference = (Number(values[1]) - Number(values[0])).toFixed(col === 3 ? 3 : 4);
    const names = arabic ? ['بيتكوين', 'إيثريوم', 'الفارق (إيثريوم ناقص بيتكوين)'] :
      ['Bitcoin', 'Ethereum', 'Difference (Ethereum minus Bitcoin)'];
    output.textContent = names.map((name, i) => name + ' ' + [...values, difference][i]).join(' · ');
  }
  select.addEventListener('change', compare);
  compare();
  tool.hidden = false;
})();
