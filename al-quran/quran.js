document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("ayatModal");
  const closeBtn = document.querySelector(".close-button");
  const modalTitle = document.getElementById("modal-judul-surah");
  const modalAyatList = document.getElementById("modal-ayat-list");
  const surahList = document.getElementById("surah-list");
  const selectSurah = document.getElementById("surah-select");
  const selectedTitle = document.getElementById("selected-surah-title");
  const selectedAyat = document.getElementById("selected-ayat-list");
  const focusBtn = document.getElementById("focus-mode-btn");
  const exitFocusBtn = document.getElementById("exit-focus-btn");

  let dropdownModeActive = false;
  let autoScrollInterval = null;
  let isScrolling = false;

  // ✅ Quote Islami Random
  const quotes = [
    "Sebaik-baik kalian adalah yang belajar Al-Qur'an dan mengajarkannya. (HR. Bukhari)",
    "Barangsiapa membaca satu huruf dari Al-Qur’an, maka baginya satu kebaikan. (HR. Tirmidzi)",
    "Hiasi rumahmu dengan membaca Al-Qur’an. (HR. Bukhari)",
    "Al-Qur’an adalah cahaya yang menerangi jalan hidupmu.",
    "Bacalah Al-Qur’an, karena ia akan datang memberi syafaat bagi pembacanya. (HR. Muslim)"
  ];

  const quoteElement = document.getElementById("quote-islamic");
  if (quoteElement) {
    let index = 0;
    function showQuote() {
      quoteElement.style.opacity = 0;
      setTimeout(() => {
        quoteElement.textContent = `“${quotes[index]}”`;
        quoteElement.style.opacity = 1;
        index = (index + 1) % quotes.length;
      }, 500);
    }
    showQuote();
    setInterval(showQuote, 10000);
  }

  // Awal: sembunyikan hasil dropdown
  selectedTitle.style.display = "none";
  selectedAyat.style.display = "none";

  // Ambil daftar surah dari API
  fetch("https://equran.id/api/surat")
    .then(res => res.json())
    .then(data => {
      data.forEach(surah => {
        // Tambah ke dropdown
        const option = document.createElement("option");
        option.value = surah.nomor;
        option.textContent = `${surah.nomor}. ${surah.nama_latin} (${surah.nama})`;
        selectSurah.appendChild(option);

        // Tambah card daftar surah
        const card = document.createElement("div");
        card.className = "surah-card";
        card.innerHTML = `
          <h3>${surah.nomor}. ${surah.nama_latin} (${surah.nama})</h3>
          <p>Arti: ${surah.arti}</p>
          <p>Jumlah Ayat: ${surah.jumlah_ayat}</p>
        `;

        // Tombol Favorit ❤️
        const favBtn = document.createElement("button");
        favBtn.textContent = "❤️ Favorit";
        favBtn.className = "fav-btn";

        favBtn.addEventListener("click", (event) => {
          event.stopPropagation();
          tambahFavorit(surah);
        });

        card.appendChild(favBtn);

        // Klik card → buka modal
        card.addEventListener("click", () => {
          if (dropdownModeActive) return;
          modal.style.display = "block";
          modalTitle.textContent = `Surah ${surah.nama_latin} (${surah.nama}) - ${surah.jumlah_ayat} Ayat`;
          modalAyatList.innerHTML = "<p style='color:#ccc;'>Memuat ayat...</p>";

          fetch(`https://equran.id/api/surat/${surah.nomor}`)
            .then(res => res.json())
            .then(result => {
              modalAyatList.innerHTML = "";

              // Audio
              const audio = document.createElement("audio");
              audio.controls = true;
              audio.src = result.audio;
              audio.style.width = "100%";
              audio.style.marginBottom = "20px";
              modalAyatList.appendChild(audio);

              // Ayat
              result.ayat.forEach(a => {
                const ayatDiv = document.createElement("div");
                ayatDiv.className = "ayat-item";
                ayatDiv.innerHTML = `
                  <p class="arab">${a.ar}</p>
                  <p class="latin"><em>${a.tr}</em></p>
                  <p class="terjemahan">Artinya: ${a.idn}</p>
                `;
                modalAyatList.appendChild(ayatDiv);
              });
            });
        });

        surahList.appendChild(card);
      });
    });

  // Simpan surah ke favorit (localStorage)
  function tambahFavorit(surah) {
    let favorit = JSON.parse(localStorage.getItem("favorit")) || [];
    if (!favorit.find(item => item.nomor === surah.nomor)) {
      favorit.push(surah);
      localStorage.setItem("favorit", JSON.stringify(favorit));
      alert(`Surah ${surah.nama_latin} ditambahkan ke Favorit ✅`);
    } else {
      alert("Surah ini sudah ada di Favorit ❗");
    }
  }

  // Event pilih surah dari dropdown
  selectSurah.addEventListener("change", () => {
    const nomor = selectSurah.value;
    selectedTitle.innerHTML = "";
    selectedAyat.innerHTML = "";

    if (!nomor) {
      selectedTitle.style.display = "none";
      selectedAyat.style.display = "none";
      dropdownModeActive = false;
      return;
    }

    dropdownModeActive = true;

    fetch(`https://equran.id/api/surat/${nomor}`)
      .then(res => res.json())
      .then(data => {
        selectedTitle.style.display = "flex";
        selectedTitle.style.justifyContent = "space-between";
        selectedTitle.style.alignItems = "center";
        selectedAyat.style.display = "block";

        const titleText = document.createElement("span");
        titleText.textContent = `Surah ${data.nama_latin} (${data.nama}) - ${data.jumlah_ayat} ayat`;

        const closeChoiceBtn = document.createElement("span");
        closeChoiceBtn.textContent = "✖";
        closeChoiceBtn.style.cursor = "pointer";
        closeChoiceBtn.style.color = "red";
        closeChoiceBtn.style.fontWeight = "bold";
        closeChoiceBtn.title = "Tutup pilihan";

        closeChoiceBtn.addEventListener("click", () => {
          selectedTitle.style.display = "none";
          selectedAyat.style.display = "none";
          selectedTitle.innerHTML = "";
          selectedAyat.innerHTML = "";
          selectSurah.value = "";
          dropdownModeActive = false;
        });

        selectedTitle.appendChild(titleText);
        selectedTitle.appendChild(closeChoiceBtn);

        // Audio
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.src = data.audio;
        audio.style.width = "100%";
        audio.style.marginBottom = "20px";
        selectedAyat.appendChild(audio);

        // Ayat
        data.ayat.forEach(a => {
          const item = document.createElement("div");
          item.className = "ayat-item";
          item.innerHTML = `
            <p class="arab">${a.ar}</p>
            <p class="latin"><em>${a.tr}</em></p>
            <p class="terjemahan">Artinya: ${a.idn}</p>
          `;
          selectedAyat.appendChild(item);
        });
      });
  });

  // ✅ Mode Baca Fokus + Fullscreen + Auto Scroll
  if (focusBtn && exitFocusBtn) {
    focusBtn.addEventListener("click", () => {
      document.body.classList.add("focus-mode");
      focusBtn.style.display = "none";
      exitFocusBtn.style.display = "inline-block";

      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      }

      if (!document.getElementById("autoScrollBtn")) {
        const autoScrollBtn = document.createElement("button");
        autoScrollBtn.id = "autoScrollBtn";
        autoScrollBtn.textContent = "▶ Auto Scroll";
        autoScrollBtn.style.cssText = "position:fixed;bottom:20px;left:20px;padding:10px 15px;background:#ff8c42;color:white;border:none;border-radius:8px;cursor:pointer;font-weight:bold;z-index:9999;";
        document.body.appendChild(autoScrollBtn);

        autoScrollBtn.addEventListener("click", () => {
          if (!isScrolling) {
            autoScrollBtn.textContent = "⏸ Pause Scroll";
            isScrolling = true;
            autoScrollInterval = setInterval(() => {
              window.scrollBy(0, 1);
            }, 30);
          } else {
            autoScrollBtn.textContent = "▶ Auto Scroll";
            isScrolling = false;
            clearInterval(autoScrollInterval);
          }
        });
      }
    });

    exitFocusBtn.addEventListener("click", () => {
      document.body.classList.remove("focus-mode");
      focusBtn.style.display = "inline-block";
      exitFocusBtn.style.display = "none";

      if (isScrolling) {
        clearInterval(autoScrollInterval);
        isScrolling = false;
      }

      if (document.fullscreenElement) {
        document.exitFullscreen();
      }

      const autoScrollBtn = document.getElementById("autoScrollBtn");
      if (autoScrollBtn) autoScrollBtn.remove();
    });
  }

  // Tutup modal
  closeBtn.addEventListener("click", () => {
    modal.style.display = "none";
    modalAyatList.innerHTML = "";
  });

  window.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.style.display = "none";
      modalAyatList.innerHTML = "";
    }
  });

  // Scroll Progress Indicator
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollTop / docHeight) * 100;

    const progressBar = document.getElementById("progress-bar");
    const progressText = document.getElementById("progress-text");

    if (progressBar) progressBar.style.width = progress + "%";
    if (progressText) progressText.textContent = Math.floor(progress) + "%";
  });
});

// Tombol Back to Top
const backToTopBtn = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  if (window.scrollY > 300) {
    backToTopBtn.style.display = "block";
  } else {
    backToTopBtn.style.display = "none";
  }
});

backToTopBtn.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});
