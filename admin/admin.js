async function loadStats() {
  const res = await fetch("/admin/api/stats");
  const data = await res.json();

  document.getElementById("totalKeywords").innerText = data.totalKeywords;
  document.getElementById("generatedPages").innerText = data.generatedPages;
  document.getElementById("pendingKeywords").innerText = data.pendingKeywords;

  new Chart(document.getElementById("statsChart"), {
    type: "bar",
    data: {
      labels: ["Keywords", "Pages", "Pending"],
      datasets: [{
        label: "Stats",
        data: [
          data.totalKeywords,
          data.generatedPages,
          data.pendingKeywords
        ],
        backgroundColor: ["#0d6efd", "#198754", "#ffc107"]
      }]
    }
  });
}

loadStats();
