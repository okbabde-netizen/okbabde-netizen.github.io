/* Progressive enhancement for the full guide reference list.
   All 22 citations remain in the HTML when JavaScript is unavailable. */
(function () {
  "use strict";
  function initialize() {
    const input = document.getElementById("reference-search");
    const list = document.getElementById("reference-list");
    const details = document.getElementById("reference-disclosure");
    if (!input || !list || !details) return;
    const rows = Array.from(list.querySelectorAll(":scope > li"));
    const counter = document.getElementById("reference-count");
    const empty = document.getElementById("reference-empty");
    const normalize = value => String(value || "").normalize("NFKD")
      .replace(/[\\u0300-\\u036f]/g, "").toLocaleLowerCase().trim();
    const corpus = rows.map(row => normalize(row.textContent));
    function filter() {
      const q = normalize(input.value);
      let matches = 0;
      rows.forEach((row, i) => {
        const found = !q || corpus[i].includes(q);
        row.hidden = !found;
        if (found) matches += 1;
      });
      if (counter) counter.textContent = matches + " / " + rows.length;
      if (empty) empty.hidden = matches !== 0;
    }
    function openOnFragment() {
      if (["#references", "#reference-list", "#reference-disclosure"].includes(window.location.hash)) {
        details.open = true;
      }
    }
    input.addEventListener("input", filter);
    window.addEventListener("hashchange", openOnFragment);
    openOnFragment();
    filter();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
