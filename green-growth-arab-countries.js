(() => {
  const select = document.getElementById("predictor");
  const output = document.getElementById("rank-result");
  const arabic = document.documentElement.lang === "ar";
  function showRank() {
    const rank = Number(select.value) + 1;
    const textRank = [2, 1, 3][rank - 1];
    const summary = textRank
      ? (arabic ? `المرتبة في الملخص: ${textRank}.` : `Abstract rank: ${textRank}.`)
      : (arabic ? "لم يحدد الملخص مرتبة رقمية لهذا المؤشر." : "The abstract gives no numeric rank for this predictor.");
    output.textContent = (arabic ? `المرتبة في الشكل 1: ${rank}. ` : `Figure 1 rank: ${rank}. `) + summary;
  }
  select.addEventListener("change", showRank);
  showRank();
  select.closest(".rank-control").hidden = false;
})();
