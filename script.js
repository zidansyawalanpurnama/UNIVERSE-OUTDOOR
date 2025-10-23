/* === UNIVERSAL NAVBAR & SCROLL === */
window.addEventListener("scroll", () => {
  const nav = document.querySelector("nav");
  if (window.scrollY > 50) {
    nav.classList.add("sticky");
  } else {
    nav.classList.remove("sticky");
  }
});

// Smooth scroll ke section
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      window.scrollTo({
        top: target.offsetTop - 70,
        behavior: "smooth"
      });
    }
  });
});

/* === POPUP / NOTIFIKASI UMUM === */
function showPopup(message, type = "info") {
  const popup = document.createElement("div");
  popup.className = `popup-message ${type}`;
  popup.textContent = message;
  document.body.appendChild(popup);
  setTimeout(() => popup.classList.add("show"), 100);
  setTimeout(() => {
    popup.classList.remove("show");
    setTimeout(() => popup.remove(), 500);
  }, 2500);
}

/* === HALAMAN BERANDA === */
const lihatProdukBtn = document.getElementById("lihat-produk");
if (lihatProdukBtn) {
  lihatProdukBtn.addEventListener("click", () => {
    window.location.href = "produk.html";
  });
}

/* === HALAMAN PRODUK === */
const kategoriFilter = document.getElementById("filter-kategori");
if (kategoriFilter) {
  kategoriFilter.addEventListener("change", (e) => {
    const kategori = e.target.value;
    document.querySelectorAll(".produk-card").forEach(card => {
      if (kategori === "semua" || card.dataset.kategori === kategori) {
        card.style.display = "block";
      } else {
        card.style.display = "none";
      }
    });
  });
}

// Efek hover produk
document.querySelectorAll(".produk-card").forEach(card => {
  card.addEventListener("mouseenter", () => card.classList.add("hover"));
  card.addEventListener("mouseleave", () => card.classList.remove("hover"));
});

/* === HALAMAN PEMESANAN === */
const form = document.getElementById("addToCartForm");
const cartContainer = document.getElementById("cart-container");
const cartTotalBox = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");
const nomorAdmin = "6288210854812"; // Nomor WA penjual
let cart = JSON.parse(localStorage.getItem("keranjang")) || [];

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = document.getElementById("nama").value;
    const telepon = document.getElementById("telepon").value.replace(/^0/, "62");
    const produk = document.getElementById("produk");
    const harga = parseInt(produk.options[produk.selectedIndex].dataset.harga);
    const namaProduk = produk.value;
    const jumlah = parseInt(document.getElementById("jumlah").value);
    const durasi = parseInt(document.getElementById("durasi").value);

    if (!nama || !telepon || !namaProduk || !jumlah || !durasi) {
      showPopup("⚠️ Mohon isi semua data!", "error");
      return;
    }

    const total = harga * jumlah * durasi;
    const item = { id: Date.now(), nama, telepon, produk: namaProduk, harga, jumlah, durasi, total };
    cart.push(item);
    localStorage.setItem("keranjang", JSON.stringify(cart));

    tampilkanKeranjang();
    form.reset();
    showPopup("✅ Barang ditambahkan ke keranjang!", "success");
  });
}

function tampilkanKeranjang() {
  if (!cartContainer) return;
  if (cart.length === 0) {
    cartContainer.innerHTML = "<p>Keranjang masih kosong.</p>";
    cartTotalBox.textContent = "Total: Rp0";
    return;
  }

  let totalSemua = 0;
  let html = "<table class='riwayat-table'><tr><th>Produk</th><th>Jumlah</th><th>Durasi</th><th>Total</th><th>Aksi</th></tr>";
  cart.forEach((item) => {
    totalSemua += item.total;
    html += `
      <tr>
        <td>${item.produk}</td>
        <td>${item.jumlah}</td>
        <td>${item.durasi} hari</td>
        <td>Rp${item.total.toLocaleString("id-ID")}</td>
        <td><button class="hapus-btn" data-id="${item.id}">Hapus</button></td>
      </tr>`;
  });
  html += "</table>";

  cartContainer.innerHTML = html;
  cartTotalBox.textContent = `Total: Rp${totalSemua.toLocaleString("id-ID")}`;

  document.querySelectorAll(".hapus-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = e.target.dataset.id;
      cart = cart.filter((item) => item.id != id);
      localStorage.setItem("keranjang", JSON.stringify(cart));
      tampilkanKeranjang();
      showPopup("🗑️ Barang dihapus dari keranjang.", "info");
    });
  });
}

// Checkout ke WhatsApp
if (checkoutBtn) {
  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
      showPopup("Keranjang masih kosong!", "error");
      return;
    }

    const pembeli = cart[0].nama;
    const telepon = cart[0].telepon;
    let pesan = `*Pesanan Baru dari ${pembeli}*%0A--------------------------------%0A`;

    let totalKeseluruhan = 0;
    cart.forEach((item, i) => {
      pesan += `${i + 1}. ${item.produk} (${item.jumlah}x, ${item.durasi} hari)%0A→ Rp${item.total.toLocaleString("id-ID")}%0A`;
      totalKeseluruhan += item.total;
    });

    pesan += `--------------------------------%0A*Total:* Rp${totalKeseluruhan.toLocaleString("id-ID")}%0A📱 Kontak: ${telepon}`;

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const encodedMessage = encodeURIComponent(pesan);
    const urlAdmin = isMobile
      ? `whatsapp://send?phone=${nomorAdmin}&text=${encodedMessage}`
      : `https://web.whatsapp.com/send?phone=${nomorAdmin}&text=${encodedMessage}`;

    showPopup("📦 Mengirim pesanan ke WhatsApp...", "info");

    setTimeout(() => {
      window.open(urlAdmin, "_blank");
      const pesanPembeli = 
`Halo ${pembeli}! 👋
Terima kasih sudah memesan di *Universe Outdoor*.
Total sewa kamu Rp${totalKeseluruhan.toLocaleString("id-ID")} untuk ${cart.length} item.
Kami akan segera menghubungi kamu.`;

      const urlPembeli = isMobile
        ? `whatsapp://send?phone=${telepon}&text=${encodeURIComponent(pesanPembeli)}`
        : `https://web.whatsapp.com/send?phone=${telepon}&text=${encodeURIComponent(pesanPembeli)}`;

      setTimeout(() => window.open(urlPembeli, "_blank"), 1500);
      setTimeout(() => {
        cart = [];
        localStorage.removeItem("keranjang");
        tampilkanKeranjang();
        showPopup("✅ Pesanan berhasil dikirim!", "success");
      }, 2500);
    }, 1000);
  });
}

tampilkanKeranjang();

/* === HALAMAN KONTAK === */
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = document.getElementById("nama").value.trim();
    const email = document.getElementById("email").value.trim();
    const pesan = document.getElementById("pesan").value.trim();

    if (!nama || !email || !pesan) {
      showPopup("⚠️ Lengkapi semua kolom sebelum kirim!", "error");
      return;
    }

    showPopup("✅ Pesan kamu berhasil dikirim!", "success");
    contactForm.reset();
  });
}
