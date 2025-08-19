// Theme toggle: 🌞 ↔ 🌙
const toggleBtn = document.getElementById('toggle-theme');

//  Auto Theme Based on Time + Simpan Preferensi
function applyAutoTheme() {
  const now = new Date();
  const hour = now.getHours();
  const userPreference = localStorage.getItem('theme');

  if (userPreference) {
    // Jika user punya preferensi manual, gunakan itu
    if (userPreference === 'light') {
      document.body.classList.add('light-mode');
      toggleBtn.textContent = '🌙';
    } else {
      document.body.classList.remove('light-mode');
      toggleBtn.textContent = '🌞';
    }
    return;
  }

  // Auto theme by time
  if (hour >= 19 || hour < 5) {
    document.body.classList.remove('light-mode'); // Dark Mode
    toggleBtn.textContent = '🌞';
  } else {
    document.body.classList.add('light-mode'); // Light Mode
    toggleBtn.textContent = '🌙';
  }
}

applyAutoTheme();

//  Event Toggle Mode + Simpan Preferensi
toggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('light-mode');

  if (document.body.classList.contains('light-mode')) {
    toggleBtn.textContent = '🌙';
    localStorage.setItem('theme', 'light');
  } else {
    toggleBtn.textContent = '🌞';
    localStorage.setItem('theme', 'dark');
  }
});

//  Jam & Tanggal Realtime
const footerDate = document.createElement("p");
footerDate.id = "datetime";
document.querySelector("footer").appendChild(footerDate);

setInterval(() => {
  const now = new Date();
  const dt = now.toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  const time = now.toLocaleTimeString('id-ID');
  document.getElementById("datetime").textContent = `📅 ${dt} | ⏰ ${time}`;
}, 1000);

//  Loader Animasi
window.addEventListener("load", function () {
  const loader = document.getElementById("loader-wrapper");
  if (loader) {
    loader.style.opacity = "0";
    loader.style.visibility = "hidden";
    loader.style.transition = "opacity 0.5s ease";
  }
});

/*  Fitur Pencarian Doa */
document.addEventListener("DOMContentLoaded", function () {
  const container = document.getElementById("doa-container");
  const searchInput = document.getElementById("searchDoa");
  let doaList = [];

  if (container && searchInput) {
    fetch("https://islamic-api-zhirrr.vercel.app/api/doaharian")
      .then(res => res.json())
      .then(result => {
        doaList = result.data;
        renderDoa(doaList);
      })
      .catch(error => {
        container.innerHTML = `<p style="color: red;">Gagal memuat doa. Periksa koneksi.</p>`;
        console.error(error);
      });

    function renderDoa(list) {
      container.innerHTML = "";
      list.forEach(doa => {
        const div = document.createElement("div");
        div.className = "doa-card";
        div.innerHTML = `
          <h3>${doa.title}</h3>
          <p class="doa-arab">${doa.arabic}</p>
          <p class="doa-latin">${doa.latin}</p>
          <p>${doa.translation}</p>
        `;
        container.appendChild(div);
      });
    }

    searchInput.addEventListener("input", function () {
      const keyword = this.value.toLowerCase();
      const filtered = doaList.filter(doa =>
        doa.title.toLowerCase().includes(keyword) ||
        doa.latin.toLowerCase().includes(keyword) ||
        doa.translation.toLowerCase().includes(keyword)
      );
      renderDoa(filtered);
    });
  }
});
