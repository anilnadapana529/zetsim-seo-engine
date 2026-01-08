async function loadKeywords() {
  const res = await fetch("/admin/api/keywords");
  const keywords = await res.json();

  const tbody = document.getElementById("keywordsTable");
  tbody.innerHTML = "";

  keywords.forEach(k => {
    tbody.innerHTML += `
      <tr>
        <td>${k.keyword}</td>
        <td class="status-${k.status}">${k.status}</td>
      </tr>
    `;
  });
}

loadKeywords();
