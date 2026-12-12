/* Chat CS bawaan Kalpolo — tanpa pihak ketiga.
   Pengunjung chat dari website, admin balas dari dashboard. */
(function () {
  "use strict";
  var SUPABASE_URL = "https://zawtjwmjbyuoauxqescl.supabase.co";
  var SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inphd3Rqd21qYnl1b2F1eHFlc2NsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwMjc3MDYsImV4cCI6MjExMjYwMzcwNn0.GaH1vfTaOUyK-OJXnAtm4_Em-UFKaCaQKwkMeOPq6mU";
  var AVATAR = "img/cs-avatar.svg";

  function token() {
    var t = null;
    try { t = localStorage.getItem("kalpolo-chat-token"); } catch (e) {}
    if (!t) {
      try {
        t = "kp-" + Array.from(crypto.getRandomValues(new Uint8Array(24)))
          .map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
      } catch (e) {
        t = "kp-" + Date.now().toString(16) + Math.random().toString(16).slice(2) + Math.random().toString(16).slice(2);
      }
      try { localStorage.setItem("kalpolo-chat-token", t); } catch (e) {}
    }
    return t;
  }
  var TOKEN = token();
  var open = false;
  var lastCount = 0;

  var style = document.createElement("style");
  style.textContent =
    "#kp-chat-btn{position:fixed;right:18px;bottom:18px;z-index:99990;width:60px;height:60px;border-radius:50%;border:2px solid #ffc107;background:#20202a;cursor:pointer;padding:0;box-shadow:0 6px 20px rgba(0,0,0,.45)}" +
    "#kp-chat-btn img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}" +
    "#kp-chat-badge{position:absolute;top:-4px;right:-4px;background:#e63946;color:#fff;font-size:11px;font-weight:700;min-width:20px;height:20px;border-radius:10px;display:none;align-items:center;justify-content:center;padding:0 5px}" +
    "#kp-chat-box{position:fixed;right:18px;bottom:90px;z-index:99991;width:min(360px,calc(100vw - 24px));height:min(520px,calc(100dvh - 120px));background:#20202a;border:1px solid rgba(255,255,255,.1);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.55);display:none;flex-direction:column;overflow:hidden;font-family:inherit}" +
    "#kp-chat-box.open{display:flex}" +
    ".kp-chat-head{background:#242430;padding:14px 16px;display:flex;gap:12px;align-items:center;color:#fafafc}" +
    ".kp-chat-head img{width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid #ffc107}" +
    ".kp-chat-head b{display:block;font-size:15px}.kp-chat-head span{font-size:12px;color:#8c8c8e}" +
    "#kp-chat-close{margin-left:auto;background:none;border:0;color:#fafafc;font-size:22px;cursor:pointer;line-height:1}" +
    "#kp-chat-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}" +
    ".kp-msg{max-width:82%;padding:10px 13px;border-radius:14px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-break:break-word}" +
    ".kp-msg.visitor{align-self:flex-end;background:#ffc107;color:#20202a;border-bottom-right-radius:4px}" +
    ".kp-msg.admin{align-self:flex-start;background:#2b2b35;color:#fafafc;border-bottom-left-radius:4px}" +
    ".kp-msg.sys{align-self:center;background:transparent;color:#8c8c8e;font-size:12px;text-align:center}" +
    ".kp-chat-foot{display:flex;gap:8px;padding:12px;background:#242430}" +
    "#kp-chat-input{flex:1;background:#20202a;border:1px solid rgba(255,255,255,.12);border-radius:10px;color:#fafafc;padding:11px 12px;font-size:14px;outline:none;resize:none;max-height:90px}" +
    "#kp-chat-input:focus{border-color:#ffc107}" +
    "#kp-chat-send{background:#ffc107;color:#20202a;border:0;border-radius:10px;padding:0 18px;font-weight:700;cursor:pointer}" +
    "#kp-chat-send:disabled{opacity:.5}";
  document.head.appendChild(style);

  var btn = document.createElement("button");
  btn.id = "kp-chat-btn";
  btn.setAttribute("aria-label", "Chat dengan admin");
  btn.innerHTML = '<img src="' + AVATAR + '" alt="Admin Kalpolo"><span id="kp-chat-badge"></span>';

  var box = document.createElement("div");
  box.id = "kp-chat-box";
  box.innerHTML =
    '<div class="kp-chat-head"><img src="' + AVATAR + '" alt="">' +
    "<div><b>Haikal — Admin Kalpolo</b><span>Biasanya dibalas secepatnya</span></div>" +
    '<button id="kp-chat-close" aria-label="Tutup chat">&times;</button></div>' +
    '<div id="kp-chat-msgs"><div class="kp-msg sys">Halo! Ada yang bisa gua bantu? Tulis pesan lu di bawah ya.</div></div>' +
    '<div class="kp-chat-foot"><textarea id="kp-chat-input" rows="1" maxlength="2000" placeholder="Tulis pesan..."></textarea>' +
    '<button id="kp-chat-send">Kirim</button></div>';

  btn.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:999990;width:60px;height:60px;border-radius:50%;border:2px solid #ffc107;background:#20202a;cursor:pointer;padding:0;box-shadow:0 6px 20px rgba(0,0,0,.45)";
  function mount() {
    if (!document.getElementById("kp-chat-btn")) document.body.appendChild(btn);
    if (!document.getElementById("kp-chat-box")) document.body.appendChild(box);
  }
  if (document.body) mount();
  document.addEventListener("DOMContentLoaded", mount);
  window.addEventListener("load", mount);

  var msgsEl = box.querySelector("#kp-chat-msgs");
  var inputEl = box.querySelector("#kp-chat-input");
  var sendEl = box.querySelector("#kp-chat-send");
  var badgeEl = btn.querySelector("#kp-chat-badge");

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function rpc(name, payload) {
    return fetch(SUPABASE_URL + "/rest/v1/rpc/" + name, {
      method: "POST",
      headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error(t); });
      return r.text().then(function (t) { return t ? JSON.parse(t) : null; });
    });
  }
  function render(messages) {
    var html = '<div class="kp-msg sys">' + esc(window.__kpChatGreeting || 'Halo! Ada yang bisa gua bantu? Tulis pesan lu di bawah ya.') + '</div>';
    (messages || []).forEach(function (m) {
      html += '<div class="kp-msg ' + (m.sender === "admin" ? "admin" : "visitor") + '">' + esc(m.body) + "</div>";
    });
    var nearBottom = msgsEl.scrollHeight - msgsEl.scrollTop - msgsEl.clientHeight < 120;
    msgsEl.innerHTML = html;
    if (nearBottom || open) msgsEl.scrollTop = msgsEl.scrollHeight;
  }
  function refresh() {
    return rpc("chat_get_visitor", { p_token: TOKEN }).then(function (data) {
      if (!data) return;
      render(data.messages || []);
      var unread = data.unread || 0;
      if (unread > 0 && !open) {
        badgeEl.textContent = unread;
        badgeEl.style.display = "flex";
      } else {
        badgeEl.style.display = "none";
      }
      if (open && unread > 0) rpc("chat_mark_visitor_read", { p_token: TOKEN }).catch(function () {});
      lastCount = (data.messages || []).length;
    }).catch(function () {});
  }
  function toggle(force) {
    open = typeof force === "boolean" ? force : !open;
    box.classList.toggle("open", open);
    if (open) { badgeEl.style.display = "none"; refresh().then(function () { inputEl.focus(); }); }
  }
  btn.addEventListener("click", function () { toggle(); });
  box.querySelector("#kp-chat-close").addEventListener("click", function () { toggle(false); });

  function send() {
    var body = inputEl.value.trim();
    if (!body) return;
    sendEl.disabled = true;
    rpc("chat_send_visitor", { p_token: TOKEN, p_body: body, p_page: location.href })
      .then(function () {
        inputEl.value = "";
        // Minta server kirim Web Push ke HP admin (kalau admin sudah aktifkan).
        fetch(SUPABASE_URL + "/functions/v1/notify-admin", {
          method: "POST",
          headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" },
          body: JSON.stringify({ title: "Chat baru di Kalpolo", body: body.slice(0, 120) })
        }).catch(function () {});
        return refresh();
      })
      .catch(function () {
        msgsEl.innerHTML += '<div class="kp-msg sys">Pesan gagal terkirim. Coba lagi ya.</div>';
      })
      .finally(function () { sendEl.disabled = false; inputEl.focus(); });
  }
  sendEl.addEventListener("click", send);
  inputEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  });

  fetch(SUPABASE_URL + "/rest/v1/site_settings?key=eq.chat_settings&select=value", {headers:{apikey:SUPABASE_ANON_KEY}})
    .then(function(r){return r.ok?r.json():[];})
    .then(function(rows){
      var v=rows&&rows[0]&&rows[0].value;
      if(v){
        if(v.greeting){window.__kpChatGreeting=v.greeting;refresh();}
        var color=/^#[0-9a-fA-F]{6}$/.test(v.bubble_color||"")?v.bubble_color:"#ffc107";
        var size=Math.max(44,Math.min(84,parseInt(v.bubble_size,10)||60));
        var left=v.bubble_position==="left";
        btn.style.width=size+"px";btn.style.height=size+"px";
        btn.style.borderColor=color;
        btn.style.right=left?"auto":"18px";btn.style.left=left?"18px":"auto";
        box.style.right=left?"auto":"18px";box.style.left=left?"18px":"auto";
        box.style.bottom=(size+30)+"px";
        var headImg=box.querySelector(".kp-chat-head img");if(headImg)headImg.style.borderColor=color;
        var titleEl=box.querySelector(".kp-chat-head b");if(titleEl&&v.chat_title)titleEl.textContent=v.chat_title;
        var statusEl=box.querySelector(".kp-chat-head span");if(statusEl&&v.status_text)statusEl.textContent=v.status_text;
        if(v.bubble_label){
          var label=document.createElement("span");
          label.id="kp-chat-label";label.textContent=v.bubble_label;
          label.style.cssText="position:fixed;bottom:"+(18+size/2-17)+"px;"+(left?"left":"right")+":"+(size+30)+"px;z-index:999990;background:#20202a;color:#fafafc;border:1px solid "+color+";border-radius:999px;padding:8px 16px;font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.45);font-family:inherit";
          label.addEventListener("click",function(){btn.click();});
          document.body.appendChild(label);
        }
      }
    }).catch(function(){});
  refresh();
  setInterval(refresh, 5000);
})();
