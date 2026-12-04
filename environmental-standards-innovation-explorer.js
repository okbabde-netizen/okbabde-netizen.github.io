(() => {
  "use strict";
const ar=document.documentElement.lang==="ar", T=(e,a)=>ar?a:e;

  const controls = document.getElementById("porter-controls");
  const outcome = document.getElementById("porter-outcome");
  const term = document.getElementById("porter-term");
  const method = document.getElementById("porter-method");
  const profile = document.getElementById("porter-profile");
  const status = document.getElementById("porter-status");

  function renderChart(records) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 550 210");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", T("Reported point estimates. Exact values follow in the table.","التقديرات النقطية المنشورة، والقيم الدقيقة في الجدول."));
    const lower = Math.min(0, ...records.map(row => row.value));
    const upper = Math.max(0, ...records.map(row => row.value));
    const height = value => 165 - 140 * (value - lower) / (upper - lower || 1);
    const zero = height(0);

    function mark(tag, attrs, label = "") {
      const node = document.createElementNS(svg.namespaceURI, tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      node.textContent = label;
      svg.append(node);
    }

    mark("line", { x1: 36, y1: zero, x2: 523, y2: zero, stroke: "#586c76" });
    mark("text", { x: 18, y: zero + 4, fill: "currentColor", "font-size": 14 }, "0");
    records.forEach((row, i) => {
      const x = 75 + i * 100;
      const y = height(row.value);
      mark("line", { x1: x, y1: zero, x2: x, y2: y, stroke: "#08776b", "stroke-width": 3 });
      mark("circle", { cx: x, cy: y, r: 6, fill: "#08776b" });
      mark("text", { x, y: 195, fill: "currentColor", "font-size": 16, "text-anchor": "middle" }, row.column);
    });
    return svg;
  }

  function renderTable(records) {
    const table = document.createElement("table");
    table.createCaption().textContent = T("Reported values for the selected profile","القيم المنشورة للمواصفة المختارة");
    const heading = table.createTHead().insertRow();
    for (const label of [T("Quantile","الكمية"), T("Coefficient and printed stars","المعامل ونجوم الدلالة المطبوعة"), T("Reported p-value","القيمة الاحتمالية المنشورة")]) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = label;
      heading.append(th);
    }
    const body = table.createTBody();
    for (const row of records) {
      const tr = body.insertRow();
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = row.column;
      tr.append(th);
      tr.insertCell().textContent = row.reported_value;
      tr.insertCell().textContent = row.p_reported;
    }
    return table;
  }

  async function initialize() {
    const evidenceUrl = new URL("environmental-standards-innovation-evidence.json", document.baseURI);
    const response = await fetch(evidenceUrl);
    if (!response.ok) throw new Error("Evidence download failed");
    const { records } = await response.json();
    const uqr = records.filter(row => row.model === "UQR" && row.p_reported);
    const rdOption = term.querySelector('option[value="RDE"]');

    function render() {
      const patents = outcome.value === "PAR";
      if (!patents && term.value === "RDE") term.value = "EPS";
      rdOption.hidden = rdOption.disabled = !patents;
      const selected = uqr.filter(row =>
        row.outcome === outcome.value && row.term === term.value && row.inference === method.value
      );
      profile.replaceChildren(renderChart(selected), renderTable(selected));
      const significant = selected.filter(row => Number(row.p_reported) < 0.05).length;
      status.textContent = T(`${significant} of ${selected.length} quantiles have a reported p-value below 0.05.`, `${significant} من ${selected.length} كميات لها قيمة احتمالية منشورة دون 0.05.`);
    }

    for (const control of [outcome, term, method]) control.addEventListener("change", render);
    render();
    controls.hidden = false;
  }

  initialize().catch(() => {
    status.textContent = T("The interactive profile could not load. Tables 4–5 below provide all estimates.","تعذر تحميل الرسم التفاعلي. يعرض الجدولان 4 و5 أدناه جميع التقديرات.");
  });
})();
