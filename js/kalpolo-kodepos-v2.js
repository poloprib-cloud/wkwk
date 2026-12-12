/* Kodepos Kalpolo: data 38 provinsi via API publik kodepos.api.hizb.or.id */
(function () {
  "use strict";
  var API = "https://kodepos.api.hizb.or.id/api/v1";
  var provSel = document.querySelector("#select-provinsi select");
  var kotaSel = document.querySelector("#select-kotakab select");
  var input = document.getElementById("search-key-input");
  var button = document.getElementById("button-search");
  var list = document.querySelector("list-kodepos");
  if (!provSel || !kotaSel || !input || !button || !list) return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function get(path) {
    return fetch(API + path).then(function (r) {
      if (!r.ok) throw new Error("API " + r.status);
      return r.json();
    });
  }
  function message(text) {
    list.innerHTML = '<div class="notification" style="background:#20202A;color:#FAF9F6;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:16px">' + esc(text) + "</div>";
  }

  get("/provinces?limit=100").then(function (res) {
    var provinces = (res.data || []).slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    provSel.innerHTML = '<option value="" selected disabled>Pilih Provinsi di Indonesia (' + provinces.length + ' provinsi)</option>' +
      provinces.map(function (p) { return '<option value="' + esc(p.name) + '">' + esc(p.name) + "</option>"; }).join("");
  }).catch(function () { message("Gagal memuat daftar provinsi. Coba refresh halaman."); });

  provSel.addEventListener("change", function () {
    kotaSel.innerHTML = '<option value="" selected disabled>Memuat kota/kabupaten...</option>';
    input.disabled = true;
    get("/regencies?limit=100&province=" + encodeURIComponent(provSel.value)).then(function (res) {
      var regencies = (res.data || []).slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
      kotaSel.innerHTML = '<option value="" selected disabled>Pilih Kota/Kabupaten</option>' +
        regencies.map(function (r) { return '<option value="' + esc(r.name) + '">' + esc(r.name) + "</option>"; }).join("");
    }).catch(function () { message("Gagal memuat kota/kabupaten. Coba lagi."); });
  });

  kotaSel.addEventListener("change", function () {
    input.disabled = false;
    input.focus();
  });

  function search() {
    var keyword = input.value.trim();
    if (!provSel.value || !kotaSel.value) { message("Pilih provinsi dan kota/kabupaten dulu ya."); return; }
    if (!keyword) { message("Masukkan kata kunci, misalnya nama kelurahan atau kecamatan."); return; }
    button.classList.add("is-loading");
    var path = /^\d{5}$/.test(keyword)
      ? "/villages?limit=50&postal_code=" + encodeURIComponent(keyword)
      : "/villages?limit=50&province=" + encodeURIComponent(provSel.value) +
        "&regency=" + encodeURIComponent(kotaSel.value) + "&q=" + encodeURIComponent(keyword);
    get(path).then(function (res) {
      var rows = res.data || [];
      if (!rows.length) {
        // Coba cari sebagai nama kecamatan kalau kelurahan tidak ketemu.
        return get("/villages?limit=50&province=" + encodeURIComponent(provSel.value) +
          "&regency=" + encodeURIComponent(kotaSel.value) + "&district=" + encodeURIComponent(keyword))
          .then(function (res2) { render(res2.data || [], keyword); });
      }
      render(rows, keyword);
    }).catch(function () {
      message("Pencarian gagal, server data lagi tidak bisa dihubungi. Coba lagi sebentar.");
    }).finally(function () { button.classList.remove("is-loading"); });
  }

  function render(rows, keyword) {
    if (!rows.length) {
      message('Tidak ada hasil untuk "' + keyword + '" di ' + kotaSel.value + ", " + provSel.value + ". Coba kata kunci lain.");
      return;
    }
    list.innerHTML =
      '<style>@media(max-width:640px){.kp-kodepos-table thead{display:none}.kp-kodepos-table,.kp-kodepos-table tbody,.kp-kodepos-table tr,.kp-kodepos-table td{display:block;width:100%}.kp-kodepos-table tr{padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.08)}.kp-kodepos-table td{border:0!important;padding:3px 0!important;display:flex;justify-content:space-between;gap:16px;text-align:right}.kp-kodepos-table td::before{content:attr(data-label);color:#8B8B9E;font-weight:600;text-align:left}}</style>' +
      '<div style="background:#20202A;border:1px solid rgba(255,255,255,.08);border-radius:12px;overflow:auto">' +
      '<table class="table is-fullwidth kp-kodepos-table" style="background:transparent;color:#FAF9F6;margin:0">' +
      "<thead><tr>" +
      ["Kelurahan/Desa", "Kecamatan", "Kota/Kabupaten", "Provinsi", "Kode Pos"].map(function (h) {
        return '<th style="color:#FFC107;border-color:rgba(255,255,255,.08)">' + h + "</th>";
      }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) {
        return "<tr>" +
          [[r.name,"Kelurahan/Desa"],[r.district,"Kecamatan"],[r.regency,"Kota/Kabupaten"],[r.province,"Provinsi"]].map(function (pair) {
            return '<td data-label="' + pair[1] + '" style="color:#FAF9F6;border-color:rgba(255,255,255,.08)">' + esc(pair[0]) + "</td>";
          }).join("") +
          '<td data-label="Kode Pos" style="color:#FFC107;font-weight:700;border-color:rgba(255,255,255,.08)">' + esc(r.postal_code) + "</td></tr>";
      }).join("") +
      "</tbody></table></div>" +
      '<p style="color:#8B8B9E;font-size:13px;margin-top:8px">Data 38 provinsi, 514 kabupaten/kota. Sumber: API publik kode pos Indonesia.</p>';
  }

  button.addEventListener("click", search);
  input.addEventListener("keydown", function (e) { if (e.key === "Enter") search(); });
})();
