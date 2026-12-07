var FB="https://imo-topup-94f1b-default-rtdb.asia-southeast1.firebasedatabase.app";
var SK="imo_sys_v6";
var st={
  settings:{siteName:"IMO Top-Up",adminPass:"admin123",adminEmail:"",unitPrice:1,payInfo:"bKash/Nagad: 01700-000000"},
  users:{reseller1_gmail_com:{key:"reseller1_gmail_com",name:"Demo Reseller",email:"reseller1@gmail.com",phone:"",password:"123456",balance:1000,status:"active",createdAt:Date.now()}},
  packages:{p1:{id:"p1",name:"10 Top-Up",diamonds:10,price:10},p2:{id:"p2",name:"50 Top-Up",diamonds:50,price:50},p3:{id:"p3",name:"100 Top-Up",diamonds:100,price:100},p4:{id:"p4",name:"500 Top-Up",diamonds:500,price:500},p5:{id:"p5",name:"1000 Top-Up",diamonds:1000,price:1000},p6:{id:"p6",name:"5000 Top-Up",diamonds:5000,price:5000},p7:{id:"p7",name:"10000 Top-Up",diamonds:10000,price:10000}},
  orders:{},deposits:{}
};
var sess=null;try{sess=JSON.parse(localStorage.getItem("imo_s6")||"null");}catch(e){}
var selP=null,mode="c",flt="all",lastP=null;
function $(i){return document.getElementById(i);}
function sKey(v){return String(v||"").trim().toLowerCase().replace(/[^a-z0-9]/g,"_");}
function esc(s){return String(s===undefined||s===null?"":s).replace(/[&<>"']/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m];});}
function fTime(t){return new Date(t).toLocaleString("bn-BD",{dateStyle:"short",timeStyle:"short"});}
function toast(m,e){var x=$("tst");x.textContent=m;x.className="toast "+(e?"err":"ok");clearTimeout(x._t);x._t=setTimeout(function(){x.classList.add("hide");},3000);}
function openM(h){$("mCnt").innerHTML=h;$("mBg").classList.remove("hide");}
function closeM(){$("mBg").classList.add("hide");}
function beep(){try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;var c=new C(),o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.setValueAtTime(880,c.currentTime);o.frequency.setValueAtTime(1174,c.currentTime+.12);g.gain.setValueAtTime(.25,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.35);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.36);}catch(e){}}
function askNotif(){if(!("Notification"in window))return toast("সাপোর্ট নেই",1);Notification.requestPermission().then(function(p){if(p==="granted"){toast("চালু হয়েছে!");beep();renderAll();}else toast("অনুমতি দেয়নি",1);});}
function fireAlert(n){beep();try{if(navigator.vibrate)navigator.vibrate([250,100,250]);}catch(e){}toast("🔔 নতুন রিকোয়েস্ট! ("+n+"টি)");try{if("Notification"in window&&Notification.permission==="granted")new Notification("IMO Top-Up!",{body:n+"টি নতুন রিকোয়েস্ট এসেছে।"});}catch(e){}}
function fastFetch(u,o){return new Promise(function(res,rej){var d=0,tm=setTimeout(function(){if(!d){d=1;rej(new Error());}},4000);fetch(u,o).then(function(r){if(!d){d=1;clearTimeout(tm);res(r);}}).catch(function(e){if(!d){d=1;clearTimeout(tm);rej(e);}});});}
function swAuth(t){$("tL").classList.toggle("on",t==="l");$("tS").classList.toggle("on",t==="s");$("fL").classList.toggle("hide",t!=="l");$("fS").classList.toggle("hide",t!=="s");}
function setMode(m){mode=m;$("mC").classList.toggle("on",m==="c");$("mP").classList.toggle("on",m==="p");$("bCust").classList.toggle("hide",m!=="c");$("bPkg").classList.toggle("hide",m!=="p");}
function qAmt(v){$("cAmt").value=v;calcCost();}
function addAmt(s){var e=$("cAmt"),v=(Number(e.value)||0)+s;if(v>10000){v=10000;toast("সর্বোচ্চ ১০,০০০",1);}if(v<10)v=10;e.value=v;calcCost();}
function dblAmt(){var e=$("cAmt"),v=(Number(e.value)||10)*2;if(v>10000){v=10000;toast("সর্বোচ্চ ১০,০০০");}e.value=v;calcCost();}
function calcCost(){var a=Number($("cAmt").value||0),r=Number(st.settings.unitPrice||1);$("cCost").textContent="৳"+(a>0?Math.round(a*r*100)/100:0);document.querySelectorAll("#qGrid .qb").forEach(function(b){b.classList.toggle("on",Number(b.textContent.replace(/,/g,""))===a);});}
async function loadState(s){
  var sv=localStorage.getItem(SK);if(sv){try{st=JSON.parse(sv);}catch(e){}}
  try{
    var r=await fastFetch(FB+"/imoTopupData.json",{});if(!r.ok)throw 1;var d=await r.json();
    if(d&&d.settings){st={settings:Object.assign({unitPrice:1},d.settings),users:d.users||{},packages:d.packages||st.packages,orders:d.orders||{},deposits:d.deposits||{}};localStorage.setItem(SK,JSON.stringify(st));}
    else await fastFetch(FB+"/imoTopupData.json",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(st)});
    $("sBdg").textContent="Cloud Live";$("sBdg").classList.add("ok");
  }catch(e){$("sBdg").textContent="Offline Mode";$("sBdg").classList.remove("ok");if(!s)toast("ইন্টারনেট দেখুন",1);}
  renderAll();
}
async function saveP(p,v,m){localStorage.setItem(SK,JSON.stringify(st));try{var r=await fastFetch(FB+"/imoTopupData/"+p+".json",{method:m||"PUT",headers:{"Content-Type":"application/json"},body:m==="DELETE"?undefined:JSON.stringify(v)});if(!r.ok)toast("ক্লাউডে সেভ হয়নি",1);}catch(e){toast("নেট স্লো",1);}}
async function doLogin(){
  var raw=$("lu").value.trim().toLowerCase(),p=$("lp").value;if(!raw||!p)return toast("Gmail ও পাসওয়ার্ড দিন",1);
  $("bL").disabled=true;await loadState(1);$("bL").disabled=false;
  var ae=(st.settings.adminEmail||"").trim().toLowerCase();
  if(raw==="admin"||(ae&&raw===ae)){if(p!==st.settings.adminPass)return toast("পাসওয়ার্ড ভুল!",1);sess={role:"admin",k:"admin"};lastP=null;}
  else{var k=sKey(raw),u=st.users[k]||Object.values(st.users).find(function(x){return(x.email||"").toLowerCase()===raw;});if(!u||u.password!==p)return toast("ভুল তথ্য!",1);if(u.status==="pending")return toast("Approve বাকি",1);if(u.status==="blocked")return toast("ব্লক করা হয়েছে",1);sess={role:"res",k:u.key||k};}
  localStorage.setItem("imo_s6",JSON.stringify(sess));toast("লগইন সফল!");renderAll();
}
async function doSignup(){
  var n=$("rn").value.trim(),e=$("re").value.trim().toLowerCase(),ph=$("rph").value.trim(),p=$("rp").value.trim();
  if(!n||e.indexOf("@")<1||e.indexOf(".")<1)return toast("সঠিক নাম ও Gmail দিন",1);if(p.length<4)return toast("৪+ সংখ্যার পাসওয়ার্ড দিন",1);
  var k=sKey(e);if(k==="admin")return toast("এই নাম নেওয়া যাবে না",1);
  $("bS").disabled=true;await loadState(1);if(st.users[k]){$("bS").disabled=false;return toast("আগেই আছে!",1);}
  st.users[k]={key:k,name:n,email:e,phone:ph,password:p,balance:0,status:"pending",createdAt:Date.now()};
  await saveP("users/"+k,st.users[k]);$("bS").disabled=false;$("rn").value="";$("re").value="";$("rph").value="";$("rp").value="";
  swAuth("l");toast("অ্যাকাউন্ট তৈরি! অ্যাডমিন Approve করলে ঢুকতে পারবেন।");
}
function logout(){sess=null;lastP=null;localStorage.removeItem("imo_s6");document.title="IMO Top-Up";renderAll();}
function admTab(t){["Dash","Ord","Dep","Res","Set"].forEach(function(x){$("a"+x).classList.toggle("hide",x.toLowerCase()!==t);});document.querySelectorAll("#nAdm .nb").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-t")===t);});}
function resTab(t){$("rTop").classList.toggle("hide",t!=="top");$("rOrd").classList.toggle("hide",t!=="ord");$("rBalView").classList.toggle("hide",t!=="bal");document.querySelectorAll("#nRes .nb").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-t")===t);});}
function setFlt(f,b){flt=f;document.querySelectorAll("#aChp .chip").forEach(function(c){c.classList.remove("on");});if(b)b.classList.add("on");renderAdm();}
async function ordSt(id,s){await loadState(1);var o=st.orders[id];if(!o||o.status!=="pending")return;o.status=s;if(s==="rejected"&&st.users[o.resellerKey]){st.users[o.resellerKey].balance=Math.round((Number(st.users[o.resellerKey].balance||0)+Number(o.price))*100)/100;await saveP("users/"+o.resellerKey,st.users[o.resellerKey]);}await saveP("orders/"+id,o);toast(s==="completed"?"কমপ্লিট!":"বাতিল ও রিফান্ড");renderAll();}
async function depSt(id,s){await loadState(1);var d=st.deposits[id];if(!d||d.status!=="pending")return;d.status=s;if(s==="approved"&&st.users[d.resellerKey]){st.users[d.resellerKey].balance=Math.round((Number(st.users[d.resellerKey].balance||0)+Number(d.amount))*100)/100;await saveP("users/"+d.resellerKey,st.users[d.resellerKey]);}await saveP("deposits/"+id,d);toast(s==="approved"?"ব্যালেন্স যোগ হয়েছে!":"বাতিল হয়েছে");renderAll();}
async function delOrd(id){delete st.orders[id];await saveP("orders/"+id,null,"DELETE");toast("মুছে ফেলা হয়েছে");renderAll();}
async function delDep(id){delete st.deposits[id];await saveP("deposits/"+id,null,"DELETE");toast("মুছে ফেলা হয়েছে");renderAll();}
function askClr(t){openM('<div class="ct">🗑️ পুরনো ডাটা মুছুন</div><p class="meta" style="margin-bottom:14px">Pending গুলো রেখে সব পুরনো ডাটা মুছবেন?</p><div style="display:flex;gap:8px"><button class="btn brr" onclick="runClr(\''+t+'\')">হ্যাঁ, মুছুন</button><button class="btn bgh" onclick="closeM()">না</button></div>');}
async function runClr(t){closeM();await loadState(1);var src=t==="o"?st.orders:st.deposits,kept={},cnt=0;Object.keys(src||{}).forEach(function(k){if(src[k].status==="pending")kept[k]=src[k];else cnt++;});if(!cnt)return toast("পুরনো ডাটা নেই",1);if(t==="o"){st.orders=kept;await saveP("orders",st.orders);}else{st.deposits=kept;await saveP("deposits",st.deposits);}toast(cnt+"টি মুছে ফেলা হয়েছে!");renderAll();}
async function createRes(){var n=$("nrN").value.trim(),e=$("nrE").value.trim().toLowerCase(),p=$("nrP").value.trim(),b=Number($("nrB").value||0),k=sKey(e);if(!n||!k||p.length<4)return toast("সঠিক তথ্য দিন",1);if(k==="admin"||st.users[k])return toast("আগেই আছে",1);st.users[k]={key:k,name:n,email:e,phone:"",password:p,balance:b,status:"active",createdAt:Date.now()};await saveP("users/"+k,st.users[k]);$("nrN").value="";$("nrE").value="";$("nrP").value="";$("nrB").value="0";toast("তৈরি হয়েছে!");renderAll();}
async function appRes(k){await loadState(1);if(!st.users[k])return;st.users[k].status="active";await saveP("users/"+k,st.users[k]);toast("Approve হয়েছে!");renderAll();}
function balM(k,m){var u=st.users[k];if(!u)return;openM('<div class="ct">'+(m==="add"?"➕ যোগ":"➖ কাটা")+'</div><p class="meta" style="margin-bottom:10px">'+esc(u.name)+' (৳'+u.balance+')</p><input id="mBA" type="number" placeholder="পরিমাণ"/><div style="display:flex;gap:8px"><button class="btn bp" onclick="applyBal(\''+esc(k)+'\',\''+m+'\')">নিশ্চিত</button><button class="btn bgh" onclick="closeM()">বাতিল</button></div>');}
async function applyBal(k,m){var a=Number($("mBA").value);if(!a||a<=0)return toast("সঠিক সংখ্যা দিন",1);await loadState(1);var u=st.users[k];if(!u)return closeM();if(m==="sub"&&u.balance<a)return toast("ব্যালেন্স কম!",1);u.balance=m==="add"?Number(u.balance)+a:Number(u.balance)-a;await saveP("users/"+k,u);closeM();toast("আপডেট হয়েছে!");renderAll();}
async function togRes(k){var u=st.users[k];if(!u)return;u.status=u.status==="blocked"?"active":"blocked";await saveP("users/"+k,u);toast("আপডেট হয়েছে");renderAll();}
async function delRes(k){delete st.users[k];await saveP("users/"+k,null,"DELETE");toast("ডিলিট হয়েছে");renderAll();}
async function addPkg(){var d=Number($("npD").value),p=Number($("npP").value),n=$("npN").value.trim()||(d+" Top-Up");if(!d||!p)return toast("পরিমাণ ও মূল্য দিন",1);var id="pkg_"+Date.now();st.packages[id]={id:id,name:n,diamonds:d,price:p};await saveP("packages/"+id,st.packages[id]);$("npD").value="";$("npP").value="";$("npN").value="";toast("যোগ হয়েছে!");renderAll();}
async function delPkg(id){delete st.packages[id];await saveP("packages/"+id,null,"DELETE");toast("মুছে ফেলা হয়েছে");renderAll();}
async function saveSet(){st.settings.siteName=$("sName").value.trim()||"IMO Top-Up";var up=Number($("sRate").value||1);st.settings.unitPrice=up>0?up:1;st.settings.payInfo=$("sPay").value.trim();st.settings.adminEmail=$("sMail").value.trim().toLowerCase();var np=$("sPass").value.trim();if(np)st.settings.adminPass=np;await saveP("settings",st.settings);$("sPass").value="";toast("সেভ হয়েছে!");renderAll();}
function selPkg(id){selP=id;renderRes();}
async function doOrder(){
  var t=$("oTgt").value.trim(),n=$("oNote").value.trim();if(!t)return toast("IMO ID বা নম্বর দিন",1);var oN="",oD=0,oP=0;
  if(mode==="c"){var a=Number($("cAmt").value);if(!a||a<10||a>10000||Math.floor(a)!==a)return toast("১০–১০,০০০ দিন",1);$("bOrd").disabled=true;await loadState(1);oD=a;oP=Math.round(a*Number(st.settings.unitPrice||1)*100)/100;oN=a+" Top-Up";}
  else{if(!selP||!st.packages[selP])return toast("প্যাকেজ সিলেক্ট করুন",1);$("bOrd").disabled=true;await loadState(1);var pk=st.packages[selP];oN=pk.name;oD=pk.diamonds;oP=Number(pk.price);}
  var u=st.users[sess.k];if(!u||u.status!=="active"){$("bOrd").disabled=false;return toast("অ্যাকাউন্ট সক্রিয় নয়",1);}
  if(Number(u.balance)<oP){$("bOrd").disabled=false;return toast("ব্যালেন্স পর্যাপ্ত নয়!",1);}
  u.balance=Math.round((Number(u.balance)-oP)*100)/100;var id="ord_"+Date.now()+"_"+Math.floor(Math.random()*999);
  var obj={id:id,resellerKey:u.key,resellerEmail:u.email,resellerName:u.name,packageName:oN,diamonds:oD,price:oP,imoTarget:t,note:n,status:"pending",createdAt:Date.now()};
  st.orders[id]=obj;await saveP("users/"+u.key,u);await saveP("orders/"+id,obj);$("oTgt").value="";$("oNote").value="";$("bOrd").disabled=false;toast("অর্ডার পাঠানো হয়েছে!");renderAll();
}
async function doDep(){var a=Number($("dAmt").value),m=$("dMth").value,x=$("dTrx").value.trim();if(!a||a<=0||!x)return toast("টাকা ও TrxID দিন",1);var u=st.users[sess.k],id="dep_"+Date.now();st.deposits[id]={id:id,resellerKey:u.key,resellerEmail:u.email,resellerName:u.name,amount:a,method:m,trxId:x,status:"pending",createdAt:Date.now()};await saveP("deposits/"+id,st.deposits[id]);$("dAmt").value="";$("dTrx").value="";toast("রিকোয়েস্ট পাঠানো হয়েছে!");renderAll();}
function renderAll(){
  $("hName").textContent=st.settings.siteName||"IMO Top-Up";var ok=!!sess;$("btnOut").classList.toggle("hide",!ok);$("vLog").classList.toggle("hide",ok);
  if(!ok){["vAdm","vRes","nAdm","nRes"].forEach(function(i){$(i).classList.add("hide");});$("hSub").textContent="Admin & Reseller";return;}
  if(sess.role==="admin"){$("vAdm").classList.remove("hide");$("nAdm").classList.remove("hide");$("vRes").classList.add("hide");$("nRes").classList.add("hide");$("hSub").textContent="Admin Panel";renderAdm();}
  else{var u=st.users[sess.k];if(!u||u.status!=="active"){logout();return;}$("vRes").classList.remove("hide");$("nRes").classList.remove("hide");$("vAdm").classList.add("hide");$("nAdm").classList.add("hide");$("hSub").textContent="Reseller: "+u.name;renderRes();}
}
function oHtml(o,isA){
  var b=isA?(o.status==="pending"?'<button class="btn bg bsm" onclick="ordSt(\''+o.id+'\',\'completed\')">✓ Complete</button><button class="btn brr bsm" onclick="ordSt(\''+o.id+'\',\'rejected\')">✕ Reject</button>':'<button class="btn bgh bsm" onclick="delOrd(\''+o.id+'\')">🗑️ Delete</button>'):'';
  return '<div class="item"><div class="row"><strong>💎 '+esc(o.packageName)+' — ৳'+o.price+'</strong><span class="bdg b-'+o.status+'">'+o.status.toUpperCase()+'</span></div><div class="meta">IMO: <strong style="color:#fff">'+esc(o.imoTarget)+'</strong><br>'+(isA?'রিসেলার: <strong>'+esc(o.resellerName)+'</strong> ('+esc(o.resellerEmail)+')<br>':'')+(o.note?'নোট: '+esc(o.note)+'<br>':'')+fTime(o.createdAt)+'</div>'+(b?'<div class="acts">'+b+'</div>':'')+'</div>';
}
function dHtml(d){
  var b=d.status==="pending"?'<button class="btn bg bsm" onclick="depSt(\''+d.id+'\',\'approved\')">✓ Approve</button><button class="btn brr bsm" onclick="depSt(\''+d.id+'\',\'rejected\')">✕ Reject</button>':'<button class="btn bgh bsm" onclick="delDep(\''+d.id+'\')">🗑️ Delete</button>';
  return '<div class="item"><div class="row"><strong>💳 ৳'+d.amount+' ('+esc(d.method)+')</strong><span class="bdg b-'+d.status+'">'+d.status.toUpperCase()+'</span></div><div class="meta">'+esc(d.resellerName)+' | TrxID: <strong style="color:#fff">'+esc(d.trxId)+'</strong><br>'+fTime(d.createdAt)+'</div><div class="acts">'+b+'</div></div>';
}
function renderAdm(){
  var ords=Object.values(st.orders||{}).sort(function(a,b){return b.createdAt-a.createdAt;}),deps=Object.values(st.deposits||{}).sort(function(a,b){return b.createdAt-a.createdAt;}),usrs=Object.values(st.users||{}).sort(function(a,b){return a.status==="pending"?-1:1;}),pkgs=Object.values(st.packages||{}).sort(function(a,b){return a.price-b.price;});
  var pO=ords.filter(function(o){return o.status==="pending";}),pD=deps.filter(function(d){return d.status==="pending";}),pU=usrs.filter(function(u){return u.status==="pending";}),totP=pO.length+pD.length+pU.length;
  document.title=(totP>0?"("+totP+") ":"")+(st.settings.siteName||"IMO Top-Up");
  if(lastP!==null&&totP>lastP)fireAlert(totP);lastP=totP;
  $("stP").textContent=pO.length;$("stC").textContent=ords.filter(function(o){return o.status==="completed";}).length;$("stR").textContent=usrs.filter(function(u){return u.status==="active";}).length;$("stB").textContent="৳"+usrs.reduce(function(s,u){return s+Number(u.balance||0);},0);
  [["bO",pO.length],["bD",pD.length],["bR",pU.length]].forEach(function(x){$(x[0]).textContent=x[1];$(x[0]).classList.toggle("hide",x[1]===0);});
  var th="";if("Notification"in window&&Notification.permission==="default")th+='<button class="btn bbl bsm" style="width:100%;margin-bottom:10px" onclick="askNotif()">🔔 নোটিফিকেশন ও সাউন্ড চালু করুন</button>';
  if(totP>0)th+='<div style="background:rgba(239,68,68,.18);border:1px solid var(--r);color:#fecaca;padding:10px;border-radius:11px;font-size:13px;font-weight:700;margin-bottom:10px">🔔 নতুন রিকোয়েস্ট! ('+pU.length+' অ্যাকাউন্ট, '+pD.length+' ডিপোজিট, '+pO.length+' অর্ডার)</div>';
  th+=pU.map(function(u){return'<div class="item" style="border-color:var(--y)"><div class="row"><strong>👤 নতুন: '+esc(u.name)+'</strong><span class="bdg b-pending">APPROVE বাকি</span></div><div class="meta">Gmail: '+esc(u.email)+'</div><div class="acts"><button class="btn bg bsm" onclick="appRes(\''+esc(u.key)+'\')">✓ Approve</button><button class="btn brr bsm" onclick="delRes(\''+esc(u.key)+'\')">✕ বাতিল</button></div></div>';}).join("");
  th+=pD.map(dHtml).join("")+pO.slice(0,8).map(function(o){return oHtml(o,1);}).join("");
  $("aQO").innerHTML=th||'<p class="meta">নতুন কোনো রিকোয়েস্ট নেই।</p>';
  var fl=flt==="all"?ords:ords.filter(function(o){return o.status===flt;});
  $("aOL").innerHTML='<button class="btn brr bsm" style="width:100%;margin-bottom:10px" onclick="askClr(\'o\')">🗑️ সব পুরনো অর্ডার মুছুন</button>'+(fl.length?fl.map(function(o){return oHtml(o,1);}).join(""):'<div class="card"><p class="meta">অর্ডার নেই।</p></div>');
  $("aDL").innerHTML='<button class="btn brr bsm" style="width:100%;margin-bottom:10px" onclick="askClr(\'d\')">🗑️ সব পুরনো ডিপোজিট মুছুন</button>'+(deps.length?deps.map(dHtml).join(""):'<p class="meta">রিকোয়েস্ট নেই।</p>');
  $("aRL").innerHTML=usrs.length?usrs.map(function(u){return'<div class="item"><div class="row"><strong>'+esc(u.name)+'</strong><span class="bdg b-'+(u.status||"active")+'">'+(u.status||"active").toUpperCase()+'</span></div><div class="meta">Gmail: <strong style="color:#fff">'+esc(u.email)+'</strong><br>ব্যালেন্স: <strong style="color:var(--p)">৳'+u.balance+'</strong> | পাস: <code>'+esc(u.password)+'</code></div><div class="acts">'+(u.status==="pending"?'<button class="btn bg bsm" onclick="appRes(\''+esc(u.key)+'\')">✓ Approve</button>':'<button class="btn bg bsm" onclick="balM(\''+esc(u.key)+'\',\'add\')">+ টাকা</button><button class="btn bgh bsm" onclick="balM(\''+esc(u.key)+'\',\'sub\')">- টাকা</button><button class="btn bbl bsm" onclick="togRes(\''+esc(u.key)+'\')">'+(u.status==="blocked"?"Unblock":"Block")+'</button>')+'<button class="btn brr bsm" onclick="delRes(\''+esc(u.key)+'\')">Delete</button></div></div>';}).join(""):'<p class="meta">রিসেলার নেই।</p>';
  $("aPL").innerHTML=pkgs.map(function(p){return'<div class="item row"><div><strong>💎 '+esc(p.name)+'</strong><div class="meta">৳'+p.price+'</div></div><button class="btn brr bsm" onclick="delPkg(\''+p.id+'\')">মুছুন</button></div>';}).join("");
  var ae=document.activeElement?document.activeElement.id:"";if(ae!=="sName")$("sName").value=st.settings.siteName||"";if(ae!=="sRate")$("sRate").value=st.settings.unitPrice||1;if(ae!=="sPay")$("sPay").value=st.settings.payInfo||"";if(ae!=="sMail")$("sMail").value=st.settings.adminEmail||"";
}
function renderRes(){
  var u=st.users[sess.k];$("rGr").textContent=u.name;$("rEm").textContent=u.email;$("rBal").textContent="৳"+u.balance;$("rPay").textContent=st.settings.payInfo||"অ্যাডমিনের সাথে যোগাযোগ করুন";calcCost();
  var pkgs=Object.values(st.packages||{}).sort(function(a,b){return a.price-b.price;});if(!selP&&pkgs.length)selP=pkgs[0].id;
  $("rPkg").innerHTML=pkgs.map(function(p){return'<div class="pkg '+(selP===p.id?"on":"")+'" onclick="selPkg(\''+p.id+'\')"><div style="font-size:14px;font-weight:800;color:#38bdf8">💎 '+p.diamonds+'</div><div style="font-size:11px;color:var(--m)">'+esc(p.name)+'</div><div style="font-size:14px;font-weight:800">৳'+p.price+'</div></div>';}).join("");
  var mo=Object.values(st.orders||{}).filter(function(o){return o.resellerKey===u.key;}).sort(function(a,b){return b.createdAt-a.createdAt;});
  $("rOL").innerHTML=mo.length?mo.map(function(o){return oHtml(o,0);}).join(""):'<p class="meta">অর্ডার নেই।</p>';
  var md=Object.values(st.deposits||{}).filter(function(d){return d.resellerKey===u.key;}).sort(function(a,b){return b.createdAt-a.createdAt;});
  $("rDL").innerHTML=md.length?md.map(function(d){return'<div class="item"><div class="row"><strong>৳'+d.amount+' ('+esc(d.method)+')</strong><span class="bdg b-'+d.status+'">'+d.status.toUpperCase()+'</span></div><div class="meta">TrxID: '+esc(d.trxId)+' | '+fTime(d.createdAt)+'</div></div>';}).join(""):'<p class="meta">রিকোয়েস্ট নেই।</p>';
}
loadState();
setInterval(function(){if(!sess)return;var tg=document.activeElement?document.activeElement.tagName:"";if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT")return;loadState(1);},5000);
