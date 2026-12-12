/* Pengaturan frontend dari dashboard admin: nama, label, banner, sosmed, kontak. */
(function(){
"use strict";
var SUPABASE_URL="https://zawtjwmjbyuoauxqescl.supabase.co";
var SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inphd3Rqd21qYnl1b2F1eHFlc2NsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwMjc3MDYsImV4cCI6MjExMjYwMzcwNn0.GaH1vfTaOUyK-OJXnAtm4_Em-UFKaCaQKwkMeOPq6mU";
fetch(SUPABASE_URL+"/rest/v1/site_settings?key=eq.frontend_settings&select=value",{headers:{apikey:SUPABASE_ANON_KEY}})
.then(function(r){return r.ok?r.json():[];})
.then(function(rows){
  var s=rows&&rows[0]&&rows[0].value; if(!s)return;
  function setText(sel,val){if(!val)return;document.querySelectorAll(sel).forEach(function(el){el.textContent=val;});}
  function setHref(sel,val){if(!val)return;document.querySelectorAll(sel).forEach(function(el){el.href=val;});}
  setText(".art-name a",s.site_name);
  document.querySelectorAll(".art-sm-text").forEach(function(el){
    if(s.site_label)el.innerHTML=s.site_label.replace(" ","<br>");
  });
  setText(".art-banner-title h1",s.banner_title);
  var rotate=document.querySelector(".txt-rotate");
  if(rotate){
    var words=(Array.isArray(s.banner_quote_words)&&s.banner_quote_words.length)?s.banner_quote_words:["1.kerja.","2.mati."];
    if(words.join(",")==="belajar,berkarya,konsisten")words=["1.kerja.","2.mati."];
    rotate.setAttribute("data-rotate",JSON.stringify(words));
    // Animasi ketik sendiri biar teks banner pasti gerak walau plugin lama
    // sudah jalan sebelum pengaturan dari dashboard selesai dimuat.
    var wi=0,ci=0,deleting=false;
    rotate.innerHTML='<span class="wrap" style="border-right:.08em solid rgba(255,193,7,.8);padding-right:5px"></span>';
    var wrap=rotate.querySelector(".wrap");
    (function tick(){
      var word=words[wi%words.length];
      ci+=deleting?-1:1;
      wrap.textContent=word.substring(0,ci);
      var delay=deleting?45:110;
      if(!deleting&&ci===word.length){delay=2000;deleting=true;}
      else if(deleting&&ci===0){deleting=false;wi++;delay=450;}
      setTimeout(tick,delay);
    })();
  }
  setHref('a[href*="instagram.com"]',s.instagram_url);
  setHref('a[href*="github.com"]',s.github_url);
  setHref('a[href*="facebook.com"]',s.facebook_url);
  setHref('a[href*="youtube.com"]',s.youtube_url);
  // Contact page values by label text
  document.querySelectorAll("h6").forEach(function(h){
    var label=h.textContent.trim().toLowerCase();
    var span=h.parentElement&&h.parentElement.querySelector("span");
    if(!span)return;
    if(label.indexOf("country")===0&&s.contact_country)span.textContent=s.contact_country;
    if(label.indexOf("city")===0&&s.contact_city)span.textContent=s.contact_city;
    if(label.indexOf("email")===0&&s.contact_email)span.textContent=s.contact_email;
    if(label.indexOf("instagram")===0&&s.instagram_label)span.textContent=s.instagram_label;
    if(label.indexOf("github")===0&&s.github_label)span.textContent=s.github_label;
  });
}).catch(function(){});
})();
