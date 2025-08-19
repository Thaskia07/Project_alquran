document.addEventListener("DOMContentLoaded", () => {
  const favoritList = document.getElementById("favorit-list");

  let favorit = JSON.parse(localStorage.getItem("favorit")) || [];

  if (favorit.length === 0) {
    favoritList.textContent = "Belum ada surah favorit.";
  } else {
    favorit.forEach(surah => {
      const card = document.createElement("div");
      card.className = "surah-card";
      card.innerHTML = `
        <h3>${surah.nomor}. ${surah.nama_latin} (${surah.nama})</h3>
        <p>Arti: ${surah.arti}</p>
        <p>Jumlah Ayat: ${surah.jumlah_ayat}</p>
      `;

      // Tombol hapus favorit
      const hapusBtn = document.createElement("button");
      hapusBtn.textContent = "Hapus";
      hapusBtn.className = "hapus-btn";

      hapusBtn.addEventListener("click", () => {
        hapusFavorit(surah.nomor);
      });

      card.appendChild(hapusBtn);
      favoritList.appendChild(card);
    });
  }

  function hapusFavorit(nomor) {
    let favorit = JSON.parse(localStorage.getItem("favorit")) || [];
    favorit = favorit.filter(item => item.nomor !== nomor);
    localStorage.setItem("favorit", JSON.stringify(favorit));
    location.reload();
  }
});
