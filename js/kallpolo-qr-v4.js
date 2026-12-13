/* Kallpolo QR v4 - chip jenis QR bisa digeser */
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var fields={
 text:[["content","Teks atau URL","https://haikalylstnsyh.xyz","textarea"]],
 wifi:[["ssid","Nama WiFi","NamaWiFi","text"],["pass","Kata sandi","kata sandi wifi","text"],["enc","Keamanan","WPA","select:WPA,WEP,nopass"],["hidden","Tersembunyi","false","select:false,true"]],
 whatsapp:[["phone","Nomor WhatsApp","6281234567890","tel"],["msg","Pesan awal","Halo, saya mau tanya...","textarea"]],
 email:[["to","Email","nama@email.com","email"],["subject","Subjek","Halo","text"],["body","Isi pesan","Tulis pesan...","textarea"]],
 phone:[["phone","Nomor telepon","+6281234567890","tel"]],
 sms:[["phone","Nomor HP","+6281234567890","tel"],["msg","Isi SMS","Halo...","textarea"]],
 vcard:[["name","Nama","Haikal Yulistiansyah","text"],["org","Usaha","kallpolo","text"],["title","Jabatan","Web Developer","text"],["phone","Telepon","+6281234567890","tel"],["email","Email","nama@email.com","email"],["url","Website","https://haikalylstnsyh.xyz","text"],["addr","Alamat","Jakarta, Indonesia","text"]],
 geo:[["lat","Latitude","-6.200000","text"],["lng","Longitude","106.816666","text"],["label","Nama tempat","Jakarta","text"]],
 pay:[["content","Teks pembayaran","Tempel teks di sini","textarea"]]
};
var templates={
 text:{content:"https://haikalylstnsyh.xyz"},wifi:{ssid:"WiFi Saya",pass:"12345678",enc:"WPA",hidden:"false"},
 whatsapp:{phone:"6281234567890",msg:"Halo, saya mau tanya tentang website."},
 email:{to:"haikal@kallpolo.xyz",subject:"Halo kallpolo",body:"Halo, saya mau tanya..."},
 phone:{phone:"+6281234567890"},sms:{phone:"+6281234567890",msg:"Halo..."},
 vcard:{name:"Haikal Yulistiansyah",org:"kallpolo",title:"Web Developer",phone:"+6281234567890",email:"haikal@kallpolo.xyz",url:"https://haikalylstnsyh.xyz",addr:"Jakarta, Indonesia"},
 geo:{lat:"-6.200000",lng:"106.816666",label:"Jakarta"},pay:{content:"Pembayaran kallpolo"}
};
var logoData="",qr=null,currentData="",currentType="text";
function setType(t,scroll){currentType=t;document.querySelectorAll("[data-kpqr-type]").forEach(function(b){var on=b.getAttribute("data-kpqr-type")===t;b.classList.toggle("kpqr-active",on);b.setAttribute("aria-selected",on?"true":"false");if(on&&scroll)b.scrollIntoView({behavior:"smooth",block:"nearest",inline:"center"})});renderFields()}
function esc(s){return String(s||"").replace(/[\\;,":]/g,function(c){return "\\"+c})}
function val(id){var e=$("kpqr-f-"+id);return e?e.value.trim():""}
function buildData(type){
 if(type==="text"||type==="pay")return val("content");
 if(type==="wifi")return "WIFI:T:"+val("enc")+";S:"+esc(val("ssid"))+";P:"+esc(val("pass"))+";H:"+val("hidden")+";;";
 if(type==="whatsapp"){var p=val("phone").replace(/[^0-9]/g,"");return "https://wa.me/"+p+(val("msg")?"?text="+encodeURIComponent(val("msg")):"")}
 if(type==="email")return "mailto:"+val("to")+"?subject="+encodeURIComponent(val("subject"))+"&body="+encodeURIComponent(val("body"));
 if(type==="phone")return "tel:"+val("phone").replace(/\s/g,"");
 if(type==="sms")return "SMSTO:"+val("phone").replace(/\s/g,"")+":"+val("msg");
 if(type==="vcard")return ["BEGIN:VCARD","VERSION:3.0","FN:"+val("name"),"ORG:"+val("org"),"TITLE:"+val("title"),"TEL:"+val("phone"),"EMAIL:"+val("email"),"URL:"+val("url"),"ADR:;;"+val("addr"),"END:VCARD"].join("\n");
 if(type==="geo")return "geo:"+val("lat")+","+val("lng")+"?q="+encodeURIComponent(val("lat")+","+val("lng")+"("+val("label")+")");
 return "";
}
function renderFields(){
 var type=currentType,box=$("kpqr-fields");box.innerHTML="";
 fields[type].forEach(function(f){
  var wrap=document.createElement("label");wrap.className="kpqr-field";
  var span=document.createElement("span");span.textContent=f[1];wrap.appendChild(span);
  var input;
  if(f[3]==="textarea"){input=document.createElement("textarea");input.rows=3}
  else if(f[3].indexOf("select:")===0){input=document.createElement("select");f[3].slice(7).split(",").forEach(function(o){var op=document.createElement("option");op.value=o;op.textContent=o==="false"?"Tidak":o==="true"?"Ya":o;input.appendChild(op)})}
  else{input=document.createElement("input");input.type=f[3]}
  input.id="kpqr-f-"+f[0];input.placeholder=f[2];input.value=(templates[type]&&templates[type][f[0]])||"";
  input.addEventListener("input",generate);input.addEventListener("change",generate);
  wrap.appendChild(input);box.appendChild(wrap);
 });
 generate();
}
function generate(){
 var data=buildData(currentType);currentData=data;
 $("kpqr-data").value=data;
 var box=$("kpqr-preview");box.innerHTML="";
 if(!data){box.innerHTML="<p class='kpqr-empty'>Isi data dulu.</p>";return}
 try{
  qr=new QRCodeStyling({
   width:Number($("kpqr-size").value),height:Number($("kpqr-size").value),type:"canvas",data:data,
   margin:Number($("kpqr-margin").value),image:logoData||undefined,
   imageOptions:{saveAsBlob:true,crossOrigin:"anonymous",margin:8,imageSize:0.32},
   qrOptions:{errorCorrectionLevel:$("kpqr-ecc").value},
   dotsOptions:{color:$("kpqr-fg").value,type:$("kpqr-dots").value},
   backgroundOptions:{color:$("kpqr-bg").value},
   cornersSquareOptions:{color:$("kpqr-corner").value,type:$("kpqr-csq").value},
   cornersDotOptions:{color:$("kpqr-corner").value,type:$("kpqr-cdot").value}
  });
  qr.append(box);
  $("kpqr-status").textContent="QR siap.";
 }catch(e){$("kpqr-status").textContent="Data kepanjangan. Pendekkan isi atau turunkan koreksi."}
}
function saveHistory(){
 if(!currentData)return;
 var h=[];try{h=JSON.parse(localStorage.getItem("kallpolo-qr-history")||"[]")}catch(e){}
 h.unshift({type:currentType,data:currentData,at:new Date().toISOString()});
 h=h.slice(0,12);localStorage.setItem("kallpolo-qr-history",JSON.stringify(h));renderHistory();
 $("kpqr-status").textContent="Tersimpan.";
}
function renderHistory(){
 var box=$("kpqr-history");var h=[];try{h=JSON.parse(localStorage.getItem("kallpolo-qr-history")||"[]")}catch(e){}
 box.innerHTML=h.length?"":"<p class='kpqr-empty'>Belum ada riwayat.</p>";
 h.forEach(function(item,i){
  var row=document.createElement("div");row.className="kpqr-hist";
  var txt=document.createElement("button");txt.type="button";txt.className="kpqr-hist-main";
  txt.textContent=item.type.toUpperCase()+" · "+item.data.slice(0,60);
  txt.title=item.data;
  txt.addEventListener("click",function(){setType("text",true);$("kpqr-f-content").value=item.data;generate()});
  var del=document.createElement("button");del.type="button";del.textContent="Hapus";del.className="kpqr-mini";
  del.addEventListener("click",function(){h.splice(i,1);localStorage.setItem("kallpolo-qr-history",JSON.stringify(h));renderHistory()});
  row.appendChild(txt);row.appendChild(del);box.appendChild(row);
 });
}
function download(ext){if(qr)qr.download({name:"kallpolo-qr",extension:ext})}
document.addEventListener("DOMContentLoaded",function(){
 if(!$("kpqr-types"))return;
 document.querySelectorAll("[data-kpqr-type]").forEach(function(btn){btn.addEventListener("click",function(){setType(btn.getAttribute("data-kpqr-type"),true)})});
 ["kpqr-fg","kpqr-bg","kpqr-corner","kpqr-size","kpqr-margin","kpqr-ecc","kpqr-dots","kpqr-csq","kpqr-cdot"].forEach(function(id){
  $(id).addEventListener("input",function(){$("kpqr-size-label").textContent=$("kpqr-size").value+" x "+$("kpqr-size").value;generate()});
  $(id).addEventListener("change",generate);
 });
 $("kpqr-logo").addEventListener("change",function(e){
  var f=e.target.files[0];if(!f)return;
  var r=new FileReader();r.onload=function(){logoData=r.result;$("kpqr-logo-name").textContent=f.name;generate()};r.readAsDataURL(f);
 });
 $("kpqr-logo-clear").addEventListener("click",function(){logoData="";$("kpqr-logo").value="";$("kpqr-logo-name").textContent="Tanpa logo";generate()});
 document.querySelectorAll("[data-kpqr-template]").forEach(function(btn){
  btn.addEventListener("click",function(){setType(btn.getAttribute("data-kpqr-template"),true)});
 });
 $("kpqr-dl-png").addEventListener("click",function(){download("png");saveHistory()});
 $("kpqr-dl-jpg").addEventListener("click",function(){download("jpeg");saveHistory()});
 $("kpqr-dl-svg").addEventListener("click",function(){download("svg");saveHistory()});
 $("kpqr-save").addEventListener("click",saveHistory);
 $("kpqr-copy-text").addEventListener("click",function(){
  if(navigator.clipboard)navigator.clipboard.writeText(currentData).then(function(){$("kpqr-status").textContent="Teks QR tersalin."});
 });
 $("kpqr-copy-img").addEventListener("click",function(){
  var canvas=document.querySelector("#kpqr-preview canvas");
  if(!canvas||!navigator.clipboard||!window.ClipboardItem){$("kpqr-status").textContent="Browser ini tidak bisa salin gambar. Pakai Unduh PNG.";return}
  canvas.toBlob(function(blob){
   navigator.clipboard.write([new ClipboardItem({"image/png":blob})]).then(function(){$("kpqr-status").textContent="Gambar QR tersalin."});
  });
 });
 renderFields();renderHistory();
});
})();
