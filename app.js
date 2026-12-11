var FB="https://imo-topup-94f1b-default-rtdb.asia-southeast1.firebasedatabase.app";
var SK="dp_sys_v1";
var st={
  settings:{siteName:"Diamond Portal",adminPass:"admin123",adminEmail:"",unitPrice:2.23,bkash:"bKash Personal: 01700-000000",nagad:"Nagad Personal: 01700-000000",rocket:"Rocket: 01700-000000",bank:"Bank: Contact Owner",notice:"",noticeId:""},
  users:{},orders:{},deposits:{}
};
var sess=null;try{sess=JSON.parse(localStorage.getItem("dp_s1")||"null");}catch(e){}
var curResPg="dash",ordStep=10,showMore=false,payMode="now",shotData="",flt="all",lastP=null;
var AMTS=[10,50,100,200,500,1000,2000,5000],EAMTS=[10000,15000,20000,30000,40000];

function $(i){return document.getElementById(i);}
function sKey(v){return String(v||"").trim().toLowerCase().replace(/[^a-z0-9]/g,"_");}
function esc(s){return String(s===undefined||s===null?"":s).replace(/[&<>"']/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m];});}
function fNum(n){return Number(n||0).toLocaleString("en-US");}
function fTime(t){return new Date(t).toLocaleString("en-GB",{dateStyle:"short",timeStyle:"short"});}
function toast(m,e){var x=$("tst");x.textContent=m;x.className="toast "+(e?"err":"ok");clearTimeout(x._t);x._t=setTimeout(function(){x.classList.add("hide");},3000);}
function openM(h){$("mCnt").innerHTML=h;$("mBg").classList.remove("hide");}
function closeM(){$("mBg").classList.add("hide");}
function togDrw(o){$("drwBg").classList.toggle("hide",!o);$("drw").classList.toggle("hide",!o);}
function cpTxt(t){
  var ok=0;
  try{var ta=document.createElement("textarea");ta.value=t;ta.style.cssText="position:fixed;opacity:0";document.body.appendChild(ta);ta.focus();ta.select();ok=document.execCommand("copy");document.body.removeChild(ta);}catch(e){}
  if(!ok&&navigator.clipboard){try{navigator.clipboard.writeText(t);}catch(e){}}
  toast("📋 Copied: "+t);
}
function cpOrd(id){if(st.orders[id])cpTxt(st.orders[id].imoTarget);}
function cpDep(id){if(st.deposits[id])cpTxt(st.deposits[id].ref);}
function beep(){try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;var c=new C(),o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(880,c.currentTime);o.frequency.setValueAtTime(1174,c.currentTime+.12);g.gain.setValueAtTime(.25,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.35);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.36);}catch(e){}}
function askNotif(){if(!("Notification"in window))return toast("Not supported",1);Notification.requestPermission().then(function(p){if(p==="granted"){toast("Notifications enabled!");beep();renderAll();}else toast("Permission denied",1);});}
function fireAlert(n){beep();try{if(navigator.vibrate)navigator.vibrate([250,100,250]);}catch(e){}toast("🔔 New request received! ("+n+")");try{if("Notification"in window&&Notification.permission==="granted")new Notification("Diamond Portal",{body:n+" pending request(s) waiting."});}catch(e){}}
function fastFetch(u,o){return new Promise(function(res,rej){var d=0,tm=setTimeout(function(){if(!d){d=1;rej(new Error());}},4000);fetch(u,o).then(function(r){if(!d){d=1;clearTimeout(tm);res(r);}}).catch(function(e){if(!d){d=1;clearTimeout(tm);rej(e);}});});}

async function loadState(s){
  var sv=localStorage.getItem(SK);if(sv){try{st=JSON.parse(sv);}catch(e){}}
  try{
    var r=await fastFetch(FB+"/dpData.json",{});if(!r.ok)throw 1;var d=await r.json();
    if(d&&d.settings){st={settings:Object.assign({unitPrice:2.23,notice:"",noticeId:""},d.settings),users:d.users||{},orders:d.orders||{},deposits:d.deposits||{}};localStorage.setItem(SK,JSON.stringify(st));}
    else await fastFetch(FB+"/dpData.json",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(st)});
    $("sBdg").textContent="Cloud Live";$("sBdg").classList.add("ok");
  }catch(e){$("sBdg").textContent="Offline";$("sBdg").classList.remove("ok");if(!s)toast("Check internet connection",1);}
  renderAll();
}
async function saveP(p,v,m){localStorage.setItem(SK,JSON.stringify(st));try{var r=await fastFetch(FB+"/dpData/"+p+".json",{method:m||"PUT",headers:{"Content-Type":"application/json"},body:m==="DELETE"?undefined:JSON.stringify(v)});if(!r.ok)toast("Cloud save failed",1);}catch(e){toast("Slow network",1);}}

async function doLogin(){
  var raw=$("lu").value.trim().toLowerCase(),p=$("lp").value.trim();
  if(!raw||!p)return toast("Enter Email and Password",1);
  if(raw==="admin"&&p===(st.settings.adminPass||"admin123")){
    sess={role:"admin",k:"admin"};lastP=null;localStorage.setItem("dp_s1",JSON.stringify(sess));
    toast("Login successful!");renderAll();loadState(1);return;
  }
  $("bL").disabled=true;try{await loadState(1);}finally{$("bL").disabled=false;}
  var ae=(st.settings.adminEmail||"").trim().toLowerCase();
  if(raw==="admin"||(ae&&raw===ae)){
    if(p!==st.settings.adminPass)return toast("Wrong admin password!",1);
    sess={role:"admin",k:"admin"};lastP=null;
  }else{
    var k=sKey(raw),u=st.users[k]||Object.values(st.users).find(function(x){return(x.email||"").toLowerCase()===raw;});
    if(!u||u.password!==p)return toast("Invalid email or password!",1);
    if(u.status==="blocked")return toast("Account blocked by admin!",1);
    sess={role:"res",k:u.key||k};curResPg="dash";
  }
  localStorage.setItem("dp_s1",JSON.stringify(sess));toast("Login successful!");renderAll();
}
function logout(){sess=null;lastP=null;togDrw(0);localStorage.removeItem("dp_s1");document.title="Diamond Portal";renderAll();}

function renderDrw(){
  var items=[["dash","◔","Dashboard"],["prof","👤","Profile"],["req","📥","All Requests"],["trans","↑","All Transfers"],["hist","🕒","History"],["due","💳","Due"],["rew","🎁","Rewards"],["div"],["sales","📊","Sales"]];
  $("drwNav").innerHTML=items.map(function(x){
    if(x[0]==="div")return'<hr style="border:none;border-top:1px solid var(--b);margin:8px 0"/>';
    return'<button class="drw-item '+(curResPg===x[0]?"on":"")+'" onclick="goRes(\''+x[0]+'\')"><span>'+x[1]+'</span><span>'+x[2]+'</span></button>';
  }).join("")+'<button class="drw-item" onclick="logout()"><span>ⓘ</span><span>Logout</span></button>';
}
function goRes(pg){
  curResPg=pg;togDrw(0);
  var titles={dash:"Dashboard",order:"New order",add:"Add balance",hist:"History",trans:"All Transfers",req:"All Requests",uhist:"User History",due:"Due",rew:"Rewards",sales:"Sales",prof:"Profile"};
  $("hTitle").textContent=titles[pg]||"Dashboard";
  ["pgDash","pgOrder","pgAdd","pgList","pgProf"].forEach(function(id){$(id).classList.add("hide");});
  if(pg==="dash")$("pgDash").classList.remove("hide");
  else if(pg==="order"){$("pgOrder").classList.remove("hide");renderOrdPg();}
  else if(pg==="add"){$("pgAdd").classList.remove("hide");renderAddPg();}
  else if(pg==="prof"){$("pgProf").classList.remove("hide");renderProf();}
  else{$("pgList").classList.remove("hide");$("srchInp").value="";renderList();}
  renderDrw();
}

function renderOrdPg(){
  var u=st.users[sess.k],cur=Number($("oAmt").value||10);
  $("amtGrid").innerHTML=AMTS.map(function(v){return'<div class="amt-box '+(cur===v?"on":"")+'" onclick="pickAmt('+v+')"><div>💎</div><div class="amt-num">'+fNum(v)+'</div><div class="amt-sub">Price 💎 '+fNum(v)+'</div></div>';}).join("");
  $("moreAmts").innerHTML=EAMTS.map(function(v){return'<div class="amt-box '+(cur===v?"on":"")+'" onclick="pickAmt('+v+')"><div>💎</div><div class="amt-num">'+fNum(v)+'</div><div class="amt-sub">Price 💎 '+fNum(v)+'</div></div>';}).join("");
  $("oPrice").textContent=fNum(cur);$("oBal").textContent=fNum(u.balance);
}
function pickAmt(v){ordStep=v;$("oAmt").value=v;renderOrdPg();}
function onTypeAmt(){ordStep=10;var v=Number($("oAmt").value||0);$("oPrice").textContent=fNum(v>0?v:0);renderOrdPg();}
function stepOrd(d){var v=Number($("oAmt").value||0)+(d*(ordStep||10));if(v<10)v=10;if(v>40000)v=40000;$("oAmt").value=v;renderOrdPg();}
function togMore(){showMore=!showMore;$("moreAmts").classList.toggle("hide",!showMore);$("btnMore").textContent=showMore?"Less ⌃":"More ⌄";}

async function submitOrd(){
  var imo=$("oImo").value.trim(),amt=Number($("oAmt").value);
  if(!imo)return toast("Enter imo ID or phone number",1);
  if(!amt||amt<10||amt>40000||Math.floor(amt)!==amt)return toast("Amount must be 10 to 40,000",1);
  $("bConfOrd").disabled=true;try{await loadState(1);}finally{$("bConfOrd").disabled=false;}
  var u=st.users[sess.k];if(!u||u.status==="blocked")return toast("Account blocked",1);
  if(Number(u.balance)<amt)return toast("Insufficient Diamond Balance!",1);
  u.balance=Number(u.balance)-amt;
  var id="ord_"+Date.now()+"_"+Math.floor(Math.random()*999);
  var obj={id:id,resellerKey:u.key,resellerEmail:u.email,resellerName:u.name,diamonds:amt,imoTarget:imo,status:"pending",createdAt:Date.now()};
  st.orders[id]=obj;await saveP("users/"+u.key,u);await saveP("orders/"+id,obj);
  $("oImo").value="";toast("Order submitted!");goRes("uhist");
}

function setPayMode(m){
  payMode=m;$("btnPayNow").classList.toggle("on",m==="now");$("btnPayDue").classList.toggle("on",m==="due");
  $("payNowBox").classList.toggle("hide",m!=="now");$("payRefBox").classList.toggle("hide",m!=="now");$("dueNoteBox").classList.toggle("hide",m!=="due");
}
function updPayInfo(){
  var m=$("pMeth").value,mp={bKash:st.settings.bkash,Nagad:st.settings.nagad,Rocket:st.settings.rocket,Bank:st.settings.bank};
  $("pInfoBox").textContent=m?(m+": "+(mp[m]||"Contact owner")):"Payment Method: not chosen yet";
}
function calcAdd(){
  var a=Number($("addAmt").value||0),r=Number(st.settings.unitPrice||2.23),tot=Math.round(a*r*100)/100;
  $("addRateTxt").textContent=r;$("addTotal").textContent="Total to pay: "+fNum(tot)+" BDT";
}
function readShot(inp){
  var f=inp.files&&inp.files[0];if(!f){shotData="";return;}
  var rd=new FileReader();
  rd.onload=function(e){
    var img=new Image();
    img.onload=function(){
      var cv=document.createElement("canvas"),w=Math.min(500,img.width),h=Math.round(img.height*(w/img.width));
      cv.width=w;cv.height=h;cv.getContext("2d").drawImage(img,0,0,w,h);
      shotData=cv.toDataURL("image/jpeg",0.55);toast("Screenshot attached!");
    };img.src=e.target.result;
  };rd.readAsDataURL(f);
}
function renderAddPg(){
  var u=st.users[sess.k],rem=Math.max(0,Number(u.dueLimit||0)-Number(u.dueOwed||0));
  $("dueInfo").textContent="You owe "+fNum(u.dueOwed||0)+" BDT now. You can still take up to "+fNum(rem)+" BDT on Due (bank price).";
  updPayInfo();calcAdd();
}
async function submitAdd(){
  var amt=Number($("addAmt").value);if(!amt||amt<10)return toast("Minimum 10 diamonds",1);
  var r=Number(st.settings.unitPrice||2.23),bdt=Math.round(amt*r*100)/100;
  var u=st.users[sess.k],m=$("pMeth").value,ref=$("pRef").value.trim(),note=$("addNote").value.trim();
  if(payMode==="now"){if(!m||!ref)return toast("Choose method and enter TrxID",1);}
  else{var rem=Math.max(0,Number(u.dueLimit||0)-Number(u.dueOwed||0));if(bdt>rem)return toast("Exceeds your Due limit ("+fNum(rem)+" BDT left)!",1);}
  $("bConfAdd").disabled=true;
  var id="dep_"+Date.now();
  st.deposits[id]={id:id,resellerKey:u.key,resellerEmail:u.email,resellerName:u.name,mode:payMode,method:payMode==="due"?"Due":m,ref:payMode==="due"?(note||"Due"):ref,shot:payMode==="now"?shotData:"",diamonds:amt,bdt:bdt,status:"pending",createdAt:Date.now()};
  await saveP("deposits/"+id,st.deposits[id]);
  $("pRef").value="";$("pImg").value="";$("addNote").value="";shotData="";$("bConfAdd").disabled=false;
  toast("Request sent to owner!");goRes("req");
}

function viewItem(type,id){
  var o=type==="o"?st.orders[id]:st.deposits[id];if(!o)return;
  var h='<div class="ct">'+(type==="o"?"Order Details":"Transfer / Request Details")+'</div>';
  if(type==="o"){h+='<p class="meta">IMO ID: <strong>'+esc(o.imoTarget)+'</strong><br>Diamonds: <strong>💎 '+fNum(o.diamonds)+'</strong><br>Status: <strong>'+o.status.toUpperCase()+'</strong><br>Time: '+fTime(o.createdAt)+'</p>';}
  else{h+='<p class="meta">Diamonds: <strong>💎 '+fNum(o.diamonds)+'</strong><br>Total BDT: <strong>'+fNum(o.bdt)+' BDT</strong><br>Method: <strong>'+esc(o.method)+'</strong><br>Ref/Note: <strong>'+esc(o.ref)+'</strong><br>Status: <strong>'+o.status.toUpperCase()+'</strong><br>Time: '+fTime(o.createdAt)+'</p>'+(o.shot?'<img src="'+o.shot+'" style="width:100%;border-radius:10px;margin-top:10px"/>':'');}
  openM(h+'<button class="btn bgh" style="margin-top:12px" onclick="closeM()">Close</button>');
}

function renderList(){
  var u=st.users[sess.k],q=($("srchInp").value||"").trim().toLowerCase();
  var myO=Object.values(st.orders||{}).filter(function(o){return o.resellerKey===u.key;}).sort(function(a,b){return b.createdAt-a.createdAt;});
  var myD=Object.values(st.deposits||{}).filter(function(d){return d.resellerKey===u.key;}).sort(function(a,b){return b.createdAt-a.createdAt;});
  var pg=curResPg,h="";
  $("srchRow").classList.toggle("hide",pg==="rew"||pg==="sales");
  if(pg==="uhist"){
    var fl=myO.filter(function(o){return!q||o.imoTarget.toLowerCase().indexOf(q)>-1;});
    h=fl.map(function(o){return'<div class="item row"><div><strong>'+esc(o.imoTarget)+'</strong><div class="meta">💎 '+fNum(o.diamonds)+' • '+fTime(o.createdAt)+'</div></div><div style="text-align:right"><span class="bdg b-'+o.status+'">'+o.status.toUpperCase()+'</span><br><button class="btn bgh bsm" style="margin-top:5px" onclick="viewItem(\'o\',\''+o.id+'\')">View</button></div></div>';}).join("");
  }else if(pg==="hist"||pg==="trans"||pg==="req"||pg==="due"){
    var arr=pg==="req"?myD:(pg==="due"?myD.filter(function(d){return d.mode==="due";}):myD.filter(function(d){return d.status==="approved";}));
    if(pg==="due")h+='<div class="item"><strong>Current Due: '+fNum(u.dueOwed||0)+' BDT</strong><div class="meta">Due Limit: '+fNum(u.dueLimit||0)+' BDT</div></div>';
    arr=arr.filter(function(d){return!q||(d.ref||"").toLowerCase().indexOf(q)>-1||(d.method||"").toLowerCase().indexOf(q)>-1;});
    h+=arr.map(function(d){return'<div class="item row"><div><strong>💎 '+fNum(d.diamonds)+' ('+fNum(d.bdt)+' BDT)</strong><div class="meta">'+esc(d.method)+' • '+esc(d.ref)+'<br>'+fTime(d.createdAt)+'</div></div><div style="text-align:right"><span class="bdg b-'+d.status+'">'+d.status.toUpperCase()+'</span><br><button class="btn bgh bsm" style="margin-top:5px" onclick="viewItem(\'d\',\''+d.id+'\')">View</button></div></div>';}).join("");
  }else if(pg==="sales"||pg==="rew"){
    var td=new Date().toDateString(),tS=0,allS=0;
    myO.forEach(function(o){if(o.status!=="rejected"){allS+=Number(o.diamonds);if(new Date(o.createdAt).toDateString()===td)tS+=Number(o.diamonds);}});
    h='<div class="item"><strong>Today Sales: 💎 '+fNum(tS)+'</strong><div class="meta">Total Sales: 💎 '+fNum(allS)+'<br>Total Orders: '+myO.length+'<br>Reward Points: '+Math.floor(allS/10)+' pts</div></div>';
  }
  $("listBody").innerHTML=h||'<p class="meta">No records found.</p>';
}
function renderProf(){
  var u=st.users[sess.k];
  $("profBody").innerHTML='<div class="item"><strong>'+esc(u.name)+'</strong><div class="meta">Email: '+esc(u.email)+'<br>Role: SELLER<br>Balance: 💎 '+fNum(u.balance)+'<br>Due Owed: '+fNum(u.dueOwed||0)+' BDT (Limit: '+fNum(u.dueLimit||0)+' BDT)</div></div>';
}
async function chgMyPass(){
  var p=$("newPPass").value.trim();if(p.length<4)return toast("Min 4 chars",1);
  st.users[sess.k].password=p;await saveP("users/"+sess.k,st.users[sess.k]);$("newPPass").value="";toast("Password updated!");
}

function admTab(t){["Dash","Ord","Dep","Res","Set"].forEach(function(x){$("a"+x).classList.toggle("hide",x.toLowerCase()!==t);});document.querySelectorAll("#nAdm .nb").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-t")===t);});}
function setFlt(f,b){flt=f;document.querySelectorAll("#aChp .chip").forEach(function(c){c.classList.remove("on");});if(b)b.classList.add("on");renderAdm();}
async function ordSt(id,s){
  await loadState(1);var o=st.orders[id];if(!o||o.status!=="pending")return;o.status=s;
  if(s==="rejected"&&st.users[o.resellerKey]){st.users[o.resellerKey].balance=Number(st.users[o.resellerKey].balance||0)+Number(o.diamonds);await saveP("users/"+o.resellerKey,st.users[o.resellerKey]);}
  await saveP("orders/"+id,o);toast(s==="completed"?"Completed!":"Rejected & refunded");renderAll();
}
async function depSt(id,s){
  await loadState(1);var d=st.deposits[id];if(!d||d.status!=="pending")return;d.status=s;
  if(s==="approved"&&st.users[d.resellerKey]){
    var u=st.users[d.resellerKey];u.balance=Number(u.balance||0)+Number(d.diamonds);
    if(d.mode==="due")u.dueOwed=Math.round((Number(u.dueOwed||0)+Number(d.bdt))*100)/100;
    await saveP("users/"+u.key,u);
  }
  await saveP("deposits/"+id,d);toast(s==="approved"?"Approved & Diamonds added!":"Rejected");renderAll();
}
async function delOrd(id){delete st.orders[id];await saveP("orders/"+id,null,"DELETE");toast("Deleted");renderAll();}
async function delDep(id){delete st.deposits[id];await saveP("deposits/"+id,null,"DELETE");toast("Deleted");renderAll();}
function askClr(t){openM('<div class="ct">Clear Old Data</div><p class="meta" style="margin-bottom:14px">Delete all non-pending records?</p><div style="display:flex;gap:8px"><button class="btn brr" onclick="runClr(\''+t+'\')">Delete</button><button class="btn bgh" onclick="closeM()">Cancel</button></div>');}
async function runClr(t){closeM();await loadState(1);var src=t==="o"?st.orders:st.deposits,kept={},cnt=0;Object.keys(src||{}).forEach(function(k){if(src[k].status==="pending")kept[k]=src[k];else cnt++;});if(!cnt)return toast("Nothing to clear",1);if(t==="o"){st.orders=kept;await saveP("orders",st.orders);}else{st.deposits=kept;await saveP("deposits",st.deposits);}toast(cnt+" cleared!");renderAll();}

async function saveNotice(){
  var txt=$("nTxt").value.trim();if(!txt)return toast("Write a notice first!",1);
  st.settings.notice=txt;st.settings.noticeId=String(Date.now());
  await saveP("settings",st.settings);toast("Notice sent to all sellers!");renderAll();
}
async function clearNotice(){
  st.settings.notice="";st.settings.noticeId="";
  await saveP("settings",st.settings);if($("nTxt"))$("nTxt").value="";toast("Notice cleared!");renderAll();
}

async function createRes(){
  var n=$("nrN").value.trim(),e=$("nrE").value.trim().toLowerCase(),p=$("nrP").value.trim(),b=Number($("nrB").value||0),dl=Number($("nrDL").value||0),k=sKey(e);
  if(!n||!k||p.length<4)return toast("Enter name, email & 4+ char password",1);
  if(k==="admin"||st.users[k])return toast("Seller already exists",1);
  st.users[k]={key:k,name:n,email:e,password:p,balance:b,dueLimit:dl,dueOwed:0,status:"active",createdAt:Date.now()};
  await saveP("users/"+k,st.users[k]);$("nrN").value="";$("nrE").value="";$("nrP").value="";$("nrB").value="0";$("nrDL").value="0";
  toast("Seller created!");renderAll();
}
function balM(k,m){var u=st.users[k];if(!u)return;openM('<div class="ct">'+(m==="add"?"+ Add Diamonds":"- Deduct Diamonds")+'</div><p class="meta" style="margin-bottom:10px">'+esc(u.name)+' (💎 '+fNum(u.balance)+')</p><input id="mBA" type="number" placeholder="Diamonds"/><div style="display:flex;gap:8px"><button class="btn bp" onclick="applyBal(\''+esc(k)+'\',\''+m+'\')">Confirm</button><button class="btn bgh" onclick="closeM()">Cancel</button></div>');}
async function applyBal(k,m){var a=Number($("mBA").value);if(!a||a<=0)return toast("Invalid amount",1);await loadState(1);var u=st.users[k];if(!u)return closeM();if(m==="sub"&&u.balance<a)return toast("Low balance!",1);u.balance=m==="add"?Number(u.balance)+a:Number(u.balance)-a;await saveP("users/"+k,u);closeM();toast("Updated!");renderAll();}
function dueM(k){var u=st.users[k];if(!u)return;openM('<div class="ct">Due Settings: '+esc(u.name)+'</div><label>Due Limit (BDT)</label><input id="mDL" type="number" value="'+(u.dueLimit||0)+'"/><label>Due Owed Now (BDT)</label><input id="mDO" type="number" value="'+(u.dueOwed||0)+'"/><div style="display:flex;gap:8px"><button class="btn bp" onclick="saveDue(\''+esc(k)+'\')">Save</button><button class="btn bgh" onclick="closeM()">Cancel</button></div>');}
async function saveDue(k){await loadState(1);var u=st.users[k];if(!u)return closeM();u.dueLimit=Number($("mDL").value||0);u.dueOwed=Number($("mDO").value||0);await saveP("users/"+k,u);closeM();toast("Due updated!");renderAll();}
async function togRes(k){var u=st.users[k];if(!u)return;u.status=u.status==="blocked"?"active":"blocked";await saveP("users/"+k,u);toast("Updated");renderAll();}
async function delRes(k){delete st.users[k];await saveP("users/"+k,null,"DELETE");toast("Deleted");renderAll();}
async function saveSet(){
  st.settings.siteName=$("sName").value.trim()||"Diamond Portal";var up=Number($("sRate").value||2.23);st.settings.unitPrice=up>0?up:2.23;
  st.settings.bkash=$("sBkash").value.trim();st.settings.nagad=$("sNagad").value.trim();st.settings.rocket=$("sRocket").value.trim();st.settings.bank=$("sBank").value.trim();
  st.settings.adminEmail=$("sMail").value.trim().toLowerCase();var np=$("sPass").value.trim();if(np)st.settings.adminPass=np;
  await saveP("settings",st.settings);$("sPass").value="";toast("Settings saved!");renderAll();
}

function oHtml(o,isA){
  var b=isA?(o.status==="pending"?'<button class="btn bgh bsm" onclick="cpOrd(\''+o.id+'\')">📋 Copy ID</button><button class="btn bg bsm" onclick="ordSt(\''+o.id+'\',\'completed\')">✓ Complete</button><button class="btn brr bsm" onclick="ordSt(\''+o.id+'\',\'rejected\')">✕ Reject</button>':'<button class="btn bgh bsm" onclick="cpOrd(\''+o.id+'\')">📋 Copy ID</button><button class="btn bgh bsm" onclick="delOrd(\''+o.id+'\')">🗑️ Delete</button>'):'';
  return'<div class="item"><div class="row"><strong>💎 '+fNum(o.diamonds)+' → <span onclick="cpOrd(\''+o.id+'\')" style="color:#2563eb;cursor:pointer;text-decoration:underline">'+esc(o.imoTarget)+'</span></strong><span class="bdg b-'+o.status+'">'+o.status.toUpperCase()+'</span></div><div class="meta">'+(isA?'Seller: <strong>'+esc(o.resellerName)+'</strong> ('+esc(o.resellerEmail)+')<br>':'')+fTime(o.createdAt)+'</div>'+(b?'<div class="acts">'+b+'</div>':'')+'</div>';
}
function dHtml(d){
  var b=d.status==="pending"?'<button class="btn bg bsm" onclick="depSt(\''+d.id+'\',\'approved\')">✓ Approve</button><button class="btn brr bsm" onclick="depSt(\''+d.id+'\',\'rejected\')">✕ Reject</button>':'<button class="btn bgh bsm" onclick="delDep(\''+d.id+'\')">🗑️ Delete</button>';
  if(d.shot)b+='<button class="btn bgh bsm" onclick="viewItem(\'d\',\''+d.id+'\')">🖼️ Photo</button>';
  return'<div class="item"><div class="row"><strong>💳 💎 '+fNum(d.diamonds)+' ('+fNum(d.bdt)+' BDT)</strong><span class="bdg b-'+d.status+'">'+d.status.toUpperCase()+'</span></div><div class="meta">'+esc(d.resellerName)+' • <strong>'+esc(d.method)+'</strong> • <span onclick="cpDep(\''+d.id+'\')" style="color:#2563eb;cursor:pointer">Ref: '+esc(d.ref)+' 📋</span><br>'+fTime(d.createdAt)+'</div><div class="acts">'+b+'</div></div>';
}

function renderAll(){
  $("topBrand").textContent=st.settings.siteName||"Diamond Portal";
  var ok=!!sess;$("btnOut").classList.toggle("hide",!ok);$("vLog").classList.toggle("hide",ok);
  if(!ok){["vAdm","vRes","nAdm","hdrCard","btnMenu","fabOrd"].forEach(function(i){$(i).classList.add("hide");});return;}
  if(sess.role==="admin"){
    $("vAdm").classList.remove("hide");$("nAdm").classList.remove("hide");$("hdrCard").classList.remove("hide");$("hTitle").textContent="Admin Panel";
    ["vRes","btnMenu","fabOrd"].forEach(function(i){$(i).classList.add("hide");});renderAdm();
  }else{
    var u=st.users[sess.k];if(!u||u.status==="blocked"){logout();return;}
    $("vRes").classList.remove("hide");$("hdrCard").classList.remove("hide");$("btnMenu").classList.remove("hide");$("fabOrd").classList.remove("hide");
    $("vAdm").classList.add("hide");$("nAdm").classList.add("hide");renderRes();
  }
}
function renderRes(){
  var u=st.users[sess.k],td=new Date().toDateString(),sT=0;
  Object.values(st.orders||{}).forEach(function(o){if(o.resellerKey===u.key&&o.status!=="rejected"&&new Date(o.createdAt).toDateString()===td)sT+=Number(o.diamonds);});
  $("rAvt").innerHTML=esc((u.name||"S")[0].toUpperCase())+'<span class="avt-s">S</span>';
  $("rName").textContent=u.name;$("rSalesToday").textContent=fNum(sT);$("rBal").textContent=fNum(u.balance);
  var nb=$("resNB");
  if(!nb){nb=document.createElement("div");nb.id="resNB";nb.className="card hide";nb.style.cssText="background:#eff6ff;border:1.5px solid #93c5fd";$("pgDash").insertBefore(nb,$("pgDash").firstChild);}
  if(st.settings.notice){
    nb.classList.remove("hide");
    nb.innerHTML='<div style="font-weight:800;color:#1d4ed8;margin-bottom:4px">📢 Notice from Owner</div><div style="font-size:14px;line-height:1.5;color:#1e293b">'+esc(st.settings.notice).replace(/\n/g,"<br>")+'</div>';
    if(st.settings.noticeId&&localStorage.getItem("dp_seen_nid")!==st.settings.noticeId){
      localStorage.setItem("dp_seen_nid",st.settings.noticeId);beep();
      openM('<div class="ct">📢 Notice from Owner</div><p style="font-size:14px;line-height:1.6;margin-bottom:14px">'+esc(st.settings.notice).replace(/\n/g,"<br>")+'</p><button class="btn bp" onclick="closeM()">OK</button>');
    }
  }else{nb.classList.add("hide");}
  renderDrw();
  if(curResPg==="order")renderOrdPg();
  else if(curResPg==="add")renderAddPg();
  else if(curResPg==="prof")renderProf();
  else if(curResPg!=="dash")renderList();
}
function renderAdm(){
  var ords=Object.values(st.orders||{}).sort(function(a,b){return b.createdAt-a.createdAt;}),deps=Object.values(st.deposits||{}).sort(function(a,b){return b.createdAt-a.createdAt;}),usrs=Object.values(st.users||{});
  var pO=ords.filter(function(o){return o.status==="pending";}),pD=deps.filter(function(d){return d.status==="pending";}),totP=pO.length+pD.length;
  document.title=(totP>0?"("+totP+") ":"")+(st.settings.siteName||"Diamond Portal");
  if(lastP!==null&&totP>lastP)fireAlert(totP);lastP=totP;
  $("stP").textContent=pO.length;$("stC").textContent=ords.filter(function(o){return o.status==="completed";}).length;$("stR").textContent=usrs.filter(function(u){return u.status==="active";}).length;$("stD").textContent=fNum(usrs.reduce(function(s,u){return s+Number(u.dueOwed||0);},0))+" BDT";
  [["bO",pO.length],["bD",pD.length]].forEach(function(x){$(x[0]).textContent=x[1];$(x[0]).classList.toggle("hide",x[1]===0);});
  var an=$("admNB");
  if(!an){
    an=document.createElement("div");an.id="admNB";an.className="card";an.style.marginTop="12px";
    an.innerHTML='<div class="ct">📢 Notice for All Sellers</div><textarea id="nTxt" rows="2" placeholder="Write notice in Bangla or English..."></textarea><div style="display:flex;gap:8px"><button class="btn bp bsm" style="flex:1" onclick="saveNotice()">Publish Notice</button><button class="btn bgh bsm" onclick="clearNotice()">Clear</button></div><div id="nPrev" class="meta" style="margin-top:8px"></div>';
    $("aDash").insertBefore(an,$("aDash").children[1]);
  }
  var ae=document.activeElement?document.activeElement.id:"";
  if(ae!=="nTxt"&&$("nTxt")&&!$("nTxt").value&&st.settings.notice)$("nTxt").value=st.settings.notice;
  if($("nPrev"))$("nPrev").innerHTML=st.settings.notice?'Active: <strong>'+esc(st.settings.notice)+'</strong>':'No active notice.';
  var th="";if("Notification"in window&&Notification.permission==="default")th+='<button class="btn bp bsm" style="width:100%;margin-bottom:10px" onclick="askNotif()">🔔 Enable Sound & Notifications</button>';
  if(totP>0)th+='<div style="background:#fee2e2;color:#991b1b;padding:10px;border-radius:11px;font-size:13px;font-weight:700;margin-bottom:10px">🔔 '+pD.length+' Balance Request(s) & '+pO.length+' Order(s) pending!</div>';
  th+=pD.map(dHtml).join("")+pO.slice(0,8).map(function(o){return oHtml(o,1);}).join("");
  $("aQO").innerHTML=th||'<p class="meta">No pending requests.</p>';
  var fl=flt==="all"?ords:ords.filter(function(o){return o.status===flt;});
  $("aOL").innerHTML='<button class="btn brr bsm" style="width:100%;margin-bottom:10px" onclick="askClr(\'o\')">🗑️ Clear Old Orders</button>'+(fl.length?fl.map(function(o){return oHtml(o,1);}).join(""):'<p class="meta">No orders.</p>');
  $("aDL").innerHTML='<button class="btn brr bsm" style="width:100%;margin-bottom:10px" onclick="askClr(\'d\')">🗑️ Clear Old Requests</button>'+(deps.length?deps.map(dHtml).join(""):'<p class="meta">No requests.</p>');
  $("aRL").innerHTML=usrs.length?usrs.map(function(u){return'<div class="item"><div class="row"><strong>'+esc(u.name)+'</strong><span class="bdg b-'+(u.status||"active")+'">'+(u.status||"active").toUpperCase()+'</span></div><div class="meta">Email: <strong>'+esc(u.email)+'</strong> | Pass: <code>'+esc(u.password)+'</code><br>Diamonds: <strong>💎 '+fNum(u.balance)+'</strong> | Due: '+fNum(u.dueOwed||0)+' / '+fNum(u.dueLimit||0)+' BDT</div><div class="acts"><button class="btn bg bsm" onclick="balM(\''+esc(u.key)+'\',\'add\')">+ 💎</button><button class="btn bgh bsm" onclick="balM(\''+esc(u.key)+'\',\'sub\')">- 💎</button><button class="btn bp bsm" onclick="dueM(\''+esc(u.key)+'\')">Due</button><button class="btn bgh bsm" onclick="togRes(\''+esc(u.key)+'\')">'+(u.status==="blocked"?"Unblock":"Block")+'</button><button class="btn brr bsm" onclick="delRes(\''+esc(u.key)+'\')">Delete</button></div></div>';}).join(""):'<p class="meta">No sellers yet.</p>';
  if(ae!=="sName")$("sName").value=st.settings.siteName||"";if(ae!=="sRate")$("sRate").value=st.settings.unitPrice||2.23;
  if(ae!=="sBkash")$("sBkash").value=st.settings.bkash||"";if(ae!=="sNagad")$("sNagad").value=st.settings.nagad||"";
  if(ae!=="sRocket")$("sRocket").value=st.settings.rocket||"";if(ae!=="sBank")$("sBank").value=st.settings.bank||"";
  if(ae!=="sMail")$("sMail").value=st.settings.adminEmail||"";
}
loadState();
setInterval(function(){if(!sess)return;var tg=document.activeElement?document.activeElement.tagName:"";if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT")return;loadState(1);},5000);
