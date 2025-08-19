document.addEventListener("DOMContentLoaded", function () {
  const container = document.getElementById("doa-container");
  const searchInput = document.getElementById("searchDoa");
  const doaForm = document.getElementById("doa-form");
  let doaList = []; // Simpan semua doa dari API

  // Ambil doa harian dari API
  fetch("https://islamic-api-zhirrr.vercel.app/api/doaharian")
    .then(res => res.json())
    .then(result => {
      doaList = result.data;
      renderDoa(doaList);
    })
    .catch(error => {
      container.innerHTML = `<p style="color: red;">Gagal memuat doa. Periksa koneksi internet.</p>`;
      console.error(error);
    });

  // Fungsi untuk render doa ke halaman
  function renderDoa(list) {
    container.innerHTML = "";
    if (list.length === 0) {
      container.innerHTML = `<p style="color: orange;">Doa tidak ditemukan.</p>`;
      return;
    }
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

  // Event pencarian (real-time filter)
  if (searchInput) {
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

  //  Event submit form kirim doa
  if (doaForm) {
    doaForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const nama = document.getElementById("nama").value;
      const doa = document.getElementById("doa").value;

      // Tampilkan alert konfirmasi
      alert(`Terima kasih ${nama}, doa Anda: "${doa}" telah dikirim.`);

      // Reset form setelah submit
      doaForm.reset();
    });
  }
});
