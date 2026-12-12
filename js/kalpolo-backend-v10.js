/*
 * kalpolo-backend.js — file BARU, mandiri, tidak mengubah script asli situs.
 *
 * Tugasnya: baca daftar item dari Supabase REST, lalu render ke container
 * yang ditandai di halaman g-r / v-r / code / code-2.
 *
 * Kalau Supabase belum dikonfigurasi, request gagal, atau tabel masih
 * kosong, script ini TIDAK menyentuh isi halaman sama sekali, jadi daftar
 * hardcoded lama (gambar 1-25, video 1-8, kartu code lama) tetap tampil
 * sebagai fallback. Konten lama sudah diimpor ke tabel items, jadi
 * kalau backend punya item untuk section itu, daftar backend yang
 * tampil penuh (bisa diedit/hapus dari dashboard admin).
 *
 * Cara pakai: lihat PATCH-GUIDE.md
 */
(function () {
  "use strict";

  // ============================================================
  // KONFIGURASI — WAJIB DIGANTI SETELAH DAFTAR SUPABASE GRATIS
  // Ambil dari: Supabase dashboard -> Project Settings -> API
  //   SUPABASE_URL      = Project URL
  //   SUPABASE_ANON_KEY = publishable key (sb_publishable_...) ATAU anon public key lama (boleh di frontend,
  //                       RLS yang jaga siapa bisa nulis)
  // JANGAN taruh secret key (sb_secret_...), service_role key, atau password apa pun di file ini.
  // ============================================================
  var SUPABASE_URL = "https://zawtjwmjbyuoauxqescl.supabase.co";
  var SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inphd3Rqd21qYnl1b2F1eHFlc2NsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwMjc3MDYsImV4cCI6MjExMjYwMzcwNn0.GaH1vfTaOUyK-OJXnAtm4_Em-UFKaCaQKwkMeOPq6mU";

  function isConfigured() {
    return (
      SUPABASE_URL.indexOf("GANTI_") !== 0 &&
      SUPABASE_ANON_KEY.indexOf("GANTI_") !== 0 &&
      SUPABASE_URL.indexOf("https://") === 0
    );
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(value) {
    var url = String(value == null ? "" : value).trim();
    if (url.indexOf("https://") === 0 || url.indexOf("http://") === 0 || url.indexOf("data:image/") === 0) return url;
    return "#";
  }

  // Ambil items satu section dari Supabase REST.
  // Urutan: sort_order naik, lalu created_at naik.
  function fetchItems(section) {
    var query =
      "/rest/v1/items" +
      "?select=id,section,title,description,media_url,thumbnail_url,demo_url,github_url,sort_order,created_at" +
      "&section=eq." + encodeURIComponent(section) +
      "&order=sort_order.asc,created_at.asc";
    return fetch(SUPABASE_URL.replace(/\/$/, "") + query, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
      }
    }).then(function (res) {
      if (!res.ok) throw new Error("Supabase REST " + res.status);
      return res.json();
    });
  }

  // --- Renderer per section, meniru markup lama situs ---
  // g-r.html lama: .swiper-wrapper berisi .swiper-slide > a[data-fancybox=gallery] > img
  function isSocialEmbed(url) {
    return /instagram\.com\/(p|reel|tv)\/[^/]+\/embed|tiktok\.com\/embed\//i.test(url || "");
  }
  function renderGRandom(container, items) {
    container.innerHTML = items
      .filter(function (item) { return item.media_url; })
      .map(function (item) {
        var url = escapeHtml(safeUrl(item.media_url));
        var imgUrl = escapeHtml(safeUrl(item.thumbnail_url || item.media_url));
        var title = escapeHtml(item.title || "item");
        return (
          '<div class="swiper-slide">' +
            '<a data-fancybox="gallery" data-kalpolo-new="true"' + (isSocialEmbed(item.media_url) ? ' data-type="iframe"' : '') + ' href="' + url + '" class="art-a art-portfolio-item-frame art-horizontal">' +
              '<img loading="lazy" decoding="async" src="' + imgUrl + '" alt="' + title + '">' +
              '<span class="art-item-hover"><i class="fas fa-expand"></i></span>' +
            "</a>" +
          "</div>"
        );
      })
      .join("");
  }

  // v-r.html lama: grid item > a[data-fancybox=gallery][href=video] > img thumbnail
  function renderVRandom(container, items) {
    container.innerHTML = items
      .filter(function (item) { return item.media_url; })
      .map(function (item) {
        var videoUrl = escapeHtml(safeUrl(item.media_url));
        var thumbUrl = escapeHtml(safeUrl(item.thumbnail_url || item.media_url));
        var title = escapeHtml(item.title || "item");
        return (
          '<div class="swiper-slide">' +
            '<a data-fancybox="gallery" data-kalpolo-new="true"' + (isSocialEmbed(item.media_url) ? ' data-type="iframe"' : '') + ' href="' + videoUrl + '" class="art-a art-portfolio-item-frame art-horizontal">' +
              '<img loading="lazy" decoding="async" src="' + thumbUrl + '" alt="' + title + '">' +
              '<span class="art-item-hover"><i class="fas fa-expand"></i></span>' +
            "</a>" +
          "</div>"
        );
      })
      .join("");
  }

  // code.html / code-2.html lama: .col-lg-6 > .art-blog-card
  // cover img, judul, deskripsi, tombol Demo + tombol GitHub
  function renderCode(container, items) {
    container.innerHTML = items
      .map(function (item) {
        var cover = escapeHtml(safeUrl(item.media_url || item.thumbnail_url));
        var demo = escapeHtml(safeUrl(item.demo_url));
        var github = escapeHtml(safeUrl(item.github_url));
        var title = escapeHtml(item.title || "Tanpa judul");
        var desc = escapeHtml(item.description || "");
        return (
          '<div class="col-lg-6">' +
            '<div class="art-a art-blog-card">' +
              '<a href="' + demo + '" class="art-port-cover">' +
                '<img loading="lazy" decoding="async" src="' + cover + '" alt="blog post">' +
              "</a>" +
              '<div class="art-post-description">' +
                '<a href="' + demo + '"><h5 class="mb-15">' + title + "</h5></a>" +
                '<div class="mb-15">' + desc + "</div>" +
                '<button class="demo"><a href="' + demo + '">Demo</a></button>' +
                "<span>" +
                  '<button class="demo2"><a href="' + github + '">&lt;<b>/</b>&gt;</a></button>' +
                "</span>" +
              "</div>" +
            "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  var RENDERERS = {
    "g-random": renderGRandom,
    "v-random": renderVRandom,
    "code": renderCode,
    "code-2": renderCode
  };

  // Item baru masuk setelah script lama (Swiper/Isotope/Fancybox) jalan,
  // jadi widget lama perlu disuruh baca ulang isi container-nya.
  function refreshWidgets(container) {
    // Smooth-scrollbar halaman lama menghitung tinggi konten sekali di
    // awal. Setelah isi backend masuk, suruh dia hitung ulang supaya
    // footer tidak menimpa kartu dan konten tidak terpotong.
    var refreshScroll = function () {
      try {
        if (window.Scrollbar && typeof window.Scrollbar.getAll === "function") {
          window.Scrollbar.getAll().forEach(function (sb) {
            if (sb && typeof sb.update === "function") sb.update();
          });
        }
      } catch (e) { /* abaikan */ }
      try { window.dispatchEvent(new Event("resize")); } catch (e) { /* abaikan */ }
    };
    refreshScroll();
    window.setTimeout(refreshScroll, 350);
    window.setTimeout(refreshScroll, 1200);
    window.setTimeout(refreshScroll, 2000);
    try {
      var slider = container.closest(
        ".art-works-slider, .art-blog-slider, .art-testimonial-slider, .swiper-container"
      );
      // Slide baru belum punya lebar inline dari Swiper. Samakan dengan
      // slide lama supaya frame gambar (padding-bottom 60%) punya tinggi.
      var slides = container.querySelectorAll(".swiper-slide");
      var refSlide = null;
      Array.prototype.forEach.call(slides, function (slide) {
        if (!refSlide && slide.style && slide.style.width) refSlide = slide;
      });
      if (refSlide) {
        Array.prototype.forEach.call(slides, function (slide) {
          if (!slide.style.width) {
            slide.style.width = refSlide.style.width;
            slide.style.marginRight = refSlide.style.marginRight;
          }
        });
      }
      if (slider && slider.swiper && typeof slider.swiper.update === "function") {
        var refreshSwiper = function () {
          try {
            if (typeof slider.swiper.updateSize === "function") slider.swiper.updateSize();
            if (typeof slider.swiper.updateSlides === "function") slider.swiper.updateSlides();
            slider.swiper.update();
            if (slider.swiper.pagination) {
              if (typeof slider.swiper.pagination.render === "function") slider.swiper.pagination.render();
              if (typeof slider.swiper.pagination.update === "function") slider.swiper.pagination.update();
            }
            // Jangan slideTo(0) / restart autoplay di sini: refresh
            // berkali-kali bikin slide mental balik ke slide pertama
            // pas user lagi geser.
          } catch (e) { /* abaikan, retry berikutnya */ }
        };
        // Update sekali sekarang, lalu ulangi setelah layout/preloader
        // benar-benar selesai. Update di tengah preloader bikin Swiper
        // menghitung lebar slide 0 dan slider-nya runtuh (gambar lama
        // ikut tidak terlihat walau masih ada di halaman).
        var reinitCount = 0;
        var reinitIfCollapsed = function () {
          try {
            if (slider.offsetHeight >= 80 || reinitCount >= 2 || !window.Swiper) return;
            reinitCount += 1;
            if (slider.swiper && typeof slider.swiper.destroy === "function") {
              slider.swiper.destroy(false, true);
            }
            new window.Swiper(slider, {
              slidesPerView: 3,
              spaceBetween: 30,
              speed: 1400,
              autoplay: { delay: 4000 },
              pagination: { el: ".swiper-pagination", clickable: true },
              navigation: {
                nextEl: ".art-works-swiper-next",
                prevEl: ".art-works-swiper-prev"
              },
              observer: true,
              observeParents: true,
              initialSlide: 0,
              breakpoints: {
                1500: { slidesPerView: 2 },
                1200: { slidesPerView: 2 },
                992: { slidesPerView: 1 }
              }
            });
          } catch (e) { /* biarkan update biasa yang bekerja */ }
        };
        refreshSwiper();
        window.requestAnimationFrame(refreshSwiper);
        window.setTimeout(refreshSwiper, 350);
        window.setTimeout(function () { refreshSwiper(); reinitIfCollapsed(); }, 1200);
        var fallbackLayout = function () {
          try {
            var firstSlide = container.querySelector(".swiper-slide");
            var collapsed = slider.offsetHeight < 80 ||
              (firstSlide && firstSlide.offsetHeight < 80);
            if (!collapsed || slider.getAttribute("data-kalpolo-fallback-layout")) return;
            slider.setAttribute("data-kalpolo-fallback-layout", "true");
            if (slider.swiper && typeof slider.swiper.destroy === "function") {
              slider.swiper.destroy(false, true);
            }
            // Swiper tetap runtuh: pakai baris geser horizontal biasa.
            // Gambar baru + lama pasti terlihat dan bisa digeser di HP.
            slider.style.overflowX = "auto";
            slider.style.overflowY = "hidden";
            slider.style.height = "auto";
            slider.style.minHeight = "220px";
            container.style.display = "flex";
            container.style.gap = "20px";
            container.style.transform = "none";
            container.style.width = "auto";
            container.style.height = "auto";
            Array.prototype.forEach.call(
              container.querySelectorAll(".swiper-slide"),
              function (slide) {
                slide.style.flex = "0 0 min(78vw, 340px)";
                slide.style.width = "min(78vw, 340px)";
                slide.style.marginRight = "0";
                slide.style.height = "auto";
              }
            );
            var nav = document.querySelector(".art-slider-navigation");
            if (nav) nav.style.display = "none";
          } catch (e) { /* abaikan */ }
        };
        window.setTimeout(function () { reinitIfCollapsed(); }, 3000);
        window.setTimeout(function () { fallbackLayout(); }, 4500);
        if (document.readyState !== "complete") {
          window.addEventListener("load", function () {
            window.setTimeout(function () { refreshSwiper(); reinitIfCollapsed(); }, 300);
          });
        }
      }
    } catch (e) { /* widget lama tidak ketemu: item tetap tampil di DOM */ }
    try {
      if (window.jQuery && window.jQuery.fn && window.jQuery.fn.isotope) {
        var grid = container.closest(".art-grid") || container;
        window.jQuery(grid).isotope("reloadItems").isotope({ sortBy: "original-order" });
      }
    } catch (e) { /* bukan grid isotope: abaikan */ }
    try {
      if (window.jQuery && window.jQuery.fn && window.jQuery.fn.fancybox) {
        window.jQuery(container).find('[data-kalpolo-new="true"]').fancybox({
          animationEffect: "zoom-in-out",
          animationDuration: 600,
          transitionDuration: 1200,
          buttons: ["zoom", "share", "slideShow", "fullScreen", "download", "thumbs", "close"]
        });
      }
    } catch (e) { /* fancybox tidak ada: link tetap bisa dibuka biasa */ }
  }

  // Container ditandai di HTML dengan atribut data-kalpolo-section.
  // Contoh: <div class="swiper-wrapper" data-kalpolo-section="g-random"> ...isi lama... </div>
  function init() {
    if (!isConfigured()) return; // belum dikonfigurasi: fallback lama tetap tampil
    var containers = document.querySelectorAll("[data-kalpolo-section]");
    Array.prototype.forEach.call(containers, function (container) {
      var section = container.getAttribute("data-kalpolo-section");
      var renderer = RENDERERS[section];
      if (!renderer) return;
      fetchItems(section)
        .then(function (items) {
          if (!Array.isArray(items) || items.length === 0) return; // kosong: fallback lama
          renderer(container, items);
          refreshWidgets(container);
          container.setAttribute("data-kalpolo-loaded", "true");
          // Beri tahu script slider/gallery lama kalau isi berubah,
          // tanpa memaksa reload. Listener boleh ada boleh tidak.
          document.dispatchEvent(
            new CustomEvent("kalpolo:items-rendered", { detail: { section: section, count: items.length } })
          );
        })
        .catch(function () {
          // Backend error/offline: diam saja, fallback hardcoded tetap tampil.
        });
    });
  }

  var started = false;
  function startOnce() {
    if (started) return;
    started = true;
    init();
  }
  // Tunggu window load (preloader + script lama selesai) sebelum
  // menyisipkan item baru. Menyisipkan di tengah preloader membuat
  // Swiper menghitung layout saat container belum tampil penuh.
  // Fallback 4 detik kalau ada aset lambat yang menahan event load.
  if (document.readyState === "complete") {
    startOnce();
  } else {
    window.addEventListener("load", startOnce);
    window.setTimeout(startOnce, 4000);
  }
})();
