async function loadStats() {
  const res = await fetch("/admin/api/stats");
  const data = await res.json();

  new Chart(document.getElementById("statsChart"), {
    type: "bar",
    data: {
      labels: ["Keywords", "Generated Pages", "Pending"],
      datasets: [{
        data: [
          data.totalKeywords,
          data.generatedPages,
          data.pendingKeywords
        ],
        backgroundColor: ["#2563eb", "#16a34a", "#f97316"]
      }]
    }
  });
}

loadStats();
