(() => {
  const get = id => document.getElementById(id);
  const arabic = document.documentElement.lang === 'ar';
  const models = Array.from(document.querySelectorAll('#findings tbody tr'));
  const ranks = Array.from(document.querySelectorAll('#rank-table tbody tr'));
  const metric = get('metric');
  const predictor = get('rank-choice');
  const value = (row, column) => row.cells[column].textContent.trim();
  const assets = models.map(row => value(row, 0));

  function bar(label, fraction, number) {
    const row = document.createElement('div');
    row.className = 'lab-bar';
    const caption = document.createElement('span');
    caption.textContent = label;
    const track = document.createElement('span');
    track.className = 'lab-track';
    const fill = document.createElement('span');
    fill.style.width = (fraction * 100) + '%';
    track.append(fill);
    const annotation = document.createElement('bdi');
    annotation.textContent = number;
    row.append(caption, track, annotation);
    return row;
  }

  function compare() {
    const column = metric.selectedIndex + 1;
    const values = models.map(row => value(row, column));
    const difference = (Number(values[1]) - Number(values[0])).toFixed(column === 3 ? 3 : 4);
    const max = column === 3 ? 1 : Math.max(...values.map(Number));
    get('metric-view').replaceChildren(...values.map((v, i) => bar(assets[i], Number(v) / max, v)));
    const differenceLabel = arabic ? 'الفارق (إيثريوم ناقص بيتكوين)' : 'Difference (Ethereum minus Bitcoin)';
    get('comparison').textContent = assets.map((n,i) => n + ' ' + values[i]).join(' · ') + ' · ' + differenceLabel + ' ' + difference;
  }

  function traceRank() {
    const row = ranks[Number(predictor.value)];
    const values = [Number(value(row, 1)), Number(value(row, 2))];
    const bars = values.map((rank, i) => {
      const line = document.createElement('div');
      line.className = 'lab-bar';
      const name = document.createElement('span');
      name.textContent = assets[i];
      const scale = document.createElement('span');
      scale.className = 'rank-scale';
      for (let n = 1; n <= ranks.length; n++) {
        const mark = document.createElement('span');
        mark.textContent = n;
        if (n === rank) mark.className = 'current';
        scale.append(mark);
      }
      line.append(name, scale);
      return line;
    });
    get('rank-view').replaceChildren(...bars);
    get('rank-reading').textContent = predictor.selectedOptions[0].textContent + ' · ' + assets.map((n,i) =>
      n + (arabic ? ' في المرتبة ' : ' ranks ') + values[i]).join(' · ') + (arabic ? ' (من أصل 9).' : ' (out of 9).');
  }

  function benchmark() {
    const index = Number(get('benchmark-asset').value);
    const error = Number(value(models[index], 1));
    const reference = get('benchmark').valueAsNumber;
    const change = 100 * (1 - error / reference);
    const out = get('benchmark-reading');
    if (!(reference > 0) || !Number.isFinite(change)) {
      out.textContent = arabic ? 'أدخل خطأ مرجعيا موجبا.' : 'Enter a positive benchmark error.';
      return;
    }
    if (reference === error) {
      out.textContent = arabic ? 'يتساوى الخطآن عند هذه القيمة.' : 'The two errors are equal at this value.';
      return;
    }
    const pct = Math.abs(change).toFixed(2) + '%';
    const lower = change > 0;
    out.textContent = arabic
      ? 'خطأ نموذج ' + assets[index] + (lower ? ' أقل' : ' أعلى') + ' من خطأ المرجع الافتراضي بنسبة ' + pct + '.'
      : assets[index] + ' model RMSE is ' + pct + (lower ? ' lower' : ' higher') + ' than the hypothetical benchmark RMSE.';
  }

  ranks.forEach((row, i) => predictor.add(new Option(value(row, 0), i)));
  metric.addEventListener('change', compare);
  predictor.addEventListener('change', traceRank);
  get('benchmark-asset').addEventListener('change', benchmark);
  get('benchmark').addEventListener('input', benchmark);
  compare();
  traceRank();
  benchmark();
  for (const id of ['metric-tool', 'rank-lab', 'benchmark-lab']) get(id).hidden = false;
})();
