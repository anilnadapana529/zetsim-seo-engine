async function loadPages() {
  const res = await fetch("/admin/api/pages");
  const pages = await res.json();

  const tbody = document.getElementById("pagesTable");
  tbody.innerHTML = "";

  pages.forEach(p => {
    tbody.innerHTML += `
      <tr>
        <td>${p.keyword}</td>
        <td>${p.slug}</td>
        <td>
          <button class="btn btn-outline">Preview</button>
          <button class="btn btn-primary">Publish</button>
        </td>
      </tr>
    `;
  });
}

loadPages();
