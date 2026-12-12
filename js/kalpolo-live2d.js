/* Live2D Kalpolo: ukuran responsif + bisa diedit dari dashboard admin. */
(function () {
  "use strict";
  var SUPABASE_URL = "https://zawtjwmjbyuoauxqescl.supabase.co";
  var SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inphd3Rqd21qYnl1b2F1eHFlc2NsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwMjc3MDYsImV4cCI6MjExMjYwMzcwNn0.GaH1vfTaOUyK-OJXnAtm4_Em-UFKaCaQKwkMeOPq6mU";
  var models = ["shizuku", "miku", "koharu", "chitose", "tsumiki"];
  var idx = 0;
  try { idx = parseInt(localStorage.getItem("v18Idx"), 10) || 0; } catch (e) {}

  function clamp(v, min, max, fallback) {
    v = parseInt(v, 10);
    if (isNaN(v)) return fallback;
    return Math.max(min, Math.min(max, v));
  }

  function start(settings) {
    var s = settings || {};
    if (s.live2d_enabled === false) return;
    var isMobile = window.innerWidth <= 768;
    var width = isMobile
      ? clamp(s.live2d_mobile_width, 70, 220, 110)
      : clamp(s.live2d_width, 100, 320, 180);
    var height = Math.round(width * 1.5);
    var position = s.live2d_position === "right" ? "right" : "left";

    var controls = document.createElement("div");
    controls.id = "waifu-v18-container";
    controls.style.cssText = "position:fixed;" + position + ":12px;bottom:12px;z-index:2147483646;pointer-events:auto;display:flex;flex-direction:column-reverse;gap:8px";
    controls.innerHTML =
      '<span id="v18-x" title="Sembunyikan Live2D" style="cursor:pointer;font-size:22px;color:#ff5f6d;text-shadow:0 0 8px rgba(0,0,0,.4);user-select:none;font-weight:bold;line-height:1">x</span>' +
      '<span id="v18-s" title="Ganti model" style="cursor:pointer;font-size:20px;color:#ffc107;text-shadow:0 0 8px rgba(0,0,0,.4);user-select:none;line-height:1">&gt;</span>';
    document.body.appendChild(controls);

    var hidden = false;
    controls.querySelector("#v18-x").addEventListener("click", function () {
      var widget = document.getElementById("live2d-widget");
      hidden = !hidden;
      if (widget) widget.style.display = hidden ? "none" : "block";
      this.innerHTML = hidden ? "＋" : "x";
      this.style.color = hidden ? "#11998e" : "#ff5f6d";
      controls.querySelector("#v18-s").style.display = hidden ? "none" : "block";
    });
    controls.querySelector("#v18-s").addEventListener("click", function () {
      try { localStorage.setItem("v18Idx", String((idx + 1) % models.length)); } catch (e) {}
      window.location.reload();
    });

    function init() {
      if (typeof L2Dwidget === "undefined") return;
      L2Dwidget.init({
        model: { jsonPath: "https://unpkg.com/live2d-widget-model-" + models[idx % models.length] + "@1.0.5/assets/" + models[idx % models.length] + ".model.json" },
        display: { position: position, width: width, height: height, hOffset: 8, vOffset: -8 },
        mobile: { show: true, scale: isMobile ? width / 200 : 1 },
        react: { opacity: 1 }
      });
      // Paksa canvas widget mengikuti ukuran pilihan dashboard.
      var tries = 0;
      var timer = setInterval(function () {
        tries++;
        var widget = document.getElementById("live2d-widget");
        if (widget) {
          widget.style.width = width + "px";
          widget.style.height = height + "px";
          widget.style[position] = "0px";
          widget.style.bottom = "0px";
          widget.style.pointerEvents = "none";
          var canvas = widget.querySelector("canvas");
          if (canvas) { canvas.style.width = width + "px"; canvas.style.height = height + "px"; }
          clearInterval(timer);
        } else if (tries > 40) clearInterval(timer);
      }, 250);
    }
    setTimeout(init, 800);
  }

  fetch(SUPABASE_URL + "/rest/v1/site_settings?key=eq.frontend_settings&select=value", {
    headers: { apikey: SUPABASE_ANON_KEY }
  }).then(function (r) { return r.ok ? r.json() : []; })
    .then(function (rows) { start(rows && rows[0] && rows[0].value); })
    .catch(function () { start({}); });
})();
