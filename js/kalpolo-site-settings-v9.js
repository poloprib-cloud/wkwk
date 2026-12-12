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
  // Contact page editable texts
  document.querySelectorAll("h4").forEach(function(h){
    var t=h.textContent.trim().toLowerCase();
    if(t.indexOf("contact information")===0&&s.contact_heading)h.textContent=s.contact_heading;
    if(t.indexOf("get in touch")===0&&s.contact_form_heading)h.textContent=s.contact_form_heading;
  });
  var form=document.querySelector('form[action*="formsubmit"]');
  if(form){
    // Pesan dikirim ke email tujuan + salinan dashboard + notif push.
    var dest=(s.contact_destination_email&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.contact_destination_email))?s.contact_destination_email:"haikal@kallpolo.xyz";
    form.action="https://formsubmit.co/"+encodeURIComponent(dest);
    var next=form.querySelector('[name="_next"]');
    if(next)next.value=((s.site_url||"https://haikalylstnsyh.xyz").replace(/\/+$/,""))+"/berhasil.html";
    form.addEventListener("submit",function(e){
      e.preventDefault();
      var vals=["name","email","subject","message"].map(function(n){
        var f=form.querySelector('[name="'+n+'"]');return f?(f.value||"").trim():"";
      });
      var btn2=form.querySelector('button[type="submit"],input[type="submit"],button');
      var status=document.getElementById("kp-contact-status");
      if(!status){status=document.createElement("div");status.id="kp-contact-status";status.style.cssText="margin-top:14px;color:#ffc107;font-size:14px";form.appendChild(status);}
      if(btn2)btn2.disabled=true;
      status.textContent="Mengirim pesan...";
      fetch(SUPABASE_URL+"/rest/v1/rpc/contact_submit",{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,"Content-Type":"application/json"},
        body:JSON.stringify({p_name:vals[0]||"",p_email:vals[1]||"",p_subject:vals[2]||"",p_message:vals[3]||""})})
      .then(function(r){if(!r.ok)throw new Error("gagal");return r.json();})
      .then(function(){
        status.textContent=s.contact_success_text||"Pesan terkirim. Makasih, nanti gua balas secepatnya ya.";
        return fetch(SUPABASE_URL+"/functions/v1/notify-admin",{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,"Content-Type":"application/json"},
          body:JSON.stringify({title:"Pesan Contact baru",body:(vals[0]||"Pengunjung")+": "+(vals[2]||vals[3]||"").slice(0,90)})}).catch(function(){});
      })
      .then(function(){ form.submit(); })
      .catch(function(){status.textContent="Pesan gagal terkirim. Cek email lu dan coba lagi ya.";})
      .finally(function(){if(btn2)btn2.disabled=false;});
    });
    var byName={name:form.querySelector('[name="name"]'),email:form.querySelector('[name="email"]'),subject:form.querySelector('[name="subject"]'),message:form.querySelector('[name="message"]')};
    if(byName.name&&s.contact_ph_name)byName.name.placeholder=s.contact_ph_name;
    if(byName.email&&s.contact_ph_email)byName.email.placeholder=s.contact_ph_email;
    if(byName.subject&&s.contact_ph_subject)byName.subject.placeholder=s.contact_ph_subject;
    if(byName.message&&s.contact_ph_message)byName.message.placeholder=s.contact_ph_message;
    var btn=form.querySelector('button[type="submit"],input[type="submit"],button');
    if(btn&&s.contact_button)btn.textContent=s.contact_button;
  }
  if(s.contact_whatsapp){
    var info=document.querySelector(".art-contact-info")||document.querySelector("h4");
    var wa=s.contact_whatsapp.replace(/[^0-9]/g,"");
    var href=s.contact_whatsapp.indexOf("http")===0?s.contact_whatsapp:("https://wa.me/"+wa);
    var row=document.createElement("div");
    row.innerHTML='<h6>WhatsApp:</h6><span><a href="'+href+'" target="_blank" rel="noopener" style="color:#ffc107">'+s.contact_whatsapp.replace(/</g,"&lt;")+'</a></span>';
    row.style.cssText="display:flex;justify-content:space-between;padding:6px 0";
    var anchor=document.querySelectorAll("h6");
    var last=anchor.length?anchor[anchor.length-1].parentElement:null;
    if(last&&last.parentElement)last.parentElement.appendChild(row);
  }
}).catch(function(){});
})();
