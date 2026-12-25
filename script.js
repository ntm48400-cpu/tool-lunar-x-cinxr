
"use strict";

/* LUNAR X × CINXR — CORE ENGINE */

const $ = id => document.getElementById(id);

const categories = [
 "Cryptography","Analysis & Development","Network & Security","Learning"
];

const tools = [
["sha256","SHA-256 Generator","Cryptography","Generate a SHA-256 digest.","#"],
["sha512","SHA-512 Generator","Cryptography","Generate a SHA-512 digest.","#"],
["b64e","Base64 Encoder","Cryptography","Encode text into Base64.","#"],
["b64d","Base64 Decoder","Cryptography","Decode Base64 text.","#"],
["rot13","ROT13","Cryptography","Rotate letters by 13 positions.","#"],
["caesar","Caesar Cipher","Cryptography","Encode or decode a Caesar cipher.","#"],
["morse","Morse Translator","Cryptography","Translate text and Morse code.","#"],
["urlenc","URL Encoder","Cryptography","Encode URL components.","#"],
["urldec","URL Decoder","Cryptography","Decode URL components.","#"],
["jwt","JWT Decoder","Cryptography","Inspect a JWT header and payload locally.","#"],

["json","JSON Formatter","Analysis & Development","Format and validate JSON.","#"],
["jsonval","JSON Validator","Analysis & Development","Validate JSON syntax.","#"],
["regex","Regex Tester","Analysis & Development","Test a regular expression against text.","#"],
["html","HTML Inspector","Analysis & Development","Inspect HTML structure safely.","#"],
["jscheck","JavaScript Code Inspector","Analysis & Development","Find selected risky JavaScript patterns.","#"],
["strength","Password Strength Analyzer","Analysis & Development","Evaluate basic password characteristics locally.","#"],
["generator","Password Generator","Analysis & Development","Generate a random password locally.","#"],
["filehash","File Hash Calculator","Analysis & Development","Calculate SHA-256 or SHA-512 of a file.","#"],
["compare","Text Comparator","Analysis & Development","Compare two text passages.","#"],
["unicode","Unicode Inspector","Analysis & Development","Inspect Unicode code points.","#"],

["ip","IP Address Learning Tool","Network & Security","Learn about IPv4 addresses.","#"],
["subnet","IPv4 Subnet Calculator","Network & Security","Calculate IPv4 network information.","#"],
["dns","DNS Concepts Explorer","Network & Security","Learn how DNS works.","#"],
["headers","HTTP Headers Analyzer","Network & Security","Analyze pasted HTTP response headers.","#"],
["security","Security Headers Checker","Network & Security","Check pasted security header values.","#"],
["ports","Port Knowledge Database","Network & Security","Explore common network ports.","#"],
["ssl","SSL/TLS Learning Center","Network & Security","Learn about secure connections.","#"],
["protocols","Network Protocol Explorer","Network & Security","Explore network protocols.","#"],

["linux","Linux Command Reference","Learning","Learn common Linux commands.","#"],
["ctf","CTF Challenge Center","Learning","Solve beginner cybersecurity challenges.","#"],
["dictionary","Cybersecurity Dictionary","Learning","Explore cybersecurity terminology.","#"],
["owasp","OWASP Learning Center","Learning","Learn common web application risks.","#"],
["phishing","Phishing Awareness Trainer","Learning","Practice recognizing suspicious messages.","#"],
["secure","Secure Coding Guide","Learning","Explore secure programming principles.","#"],
["playground","Web Security Playground","Learning","Practice safe HTML escaping and validation.","#"]
];

let activeTool = null;
let favorites = JSON.parse(localStorage.getItem("lx_favorites") || "[]");
let history = JSON.parse(localStorage.getItem("lx_history") || "[]");
let runs = Number(localStorage.getItem("lx_runs") || 0);
let toastTimer;

const descriptions = {
ip:"An IPv4 address contains four decimal octets. Private ranges include 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.",
dns:"DNS translates domain names into records such as A, AAAA, MX, CNAME and TXT. Recursive resolvers query DNS infrastructure to find answers.",
ssl:"TLS protects data in transit using encryption, authentication and integrity. Modern deployments should use TLS 1.2 or TLS 1.3.",
protocols:"HTTP is used for web communication, DNS for name resolution, TCP for reliable transport, UDP for datagrams, and ICMP for network diagnostics.",
linux:"Common commands:\nls — list files\npwd — current directory\ncd — change directory\nmkdir — create directory\ncat — read a file\ncp — copy files\nmv — move files\nfind — locate files\ngrep — search text\nchmod — change permissions\nDo not run commands you do not understand.",
dictionary:"Encryption: transforming data to protect confidentiality.\nHash: fixed-length digest of data.\nMFA: multi-factor authentication.\nFirewall: network traffic filtering.\nPhishing: deceptive messages designed to trick users.\nVulnerability: a weakness that could be exploited.\nPatch: an update that fixes a flaw.\nZero-day: a vulnerability without an available fix at disclosure.",
owasp:"OWASP Top 10 is a learning resource about common web application security risks. Study access control, cryptographic failures, injection, insecure design, misconfiguration, vulnerable components, authentication failures, integrity failures, logging failures and SSRF.",
secure:"Secure coding principles:\n1. Validate input on the server.\n2. Encode output for its context.\n3. Use parameterized database queries.\n4. Store passwords using dedicated password hashing algorithms.\n5. Keep dependencies updated.\n6. Apply least privilege.\n7. Avoid exposing secrets.\n8. Handle errors without leaking sensitive information.",
ports:"Common ports:\n20/21 FTP\n22 SSH\n25 SMTP\n53 DNS\n80 HTTP\n110 POP3\n143 IMAP\n443 HTTPS\n445 SMB\n3306 MySQL\n5432 PostgreSQL\n8080 Alternative HTTP\nPort numbers alone do not prove which service is running."
};

const icons = ["⌘","◇","⌁","▣","⌬","⌖","⊞","⌕"];

function toast(message){
 const el=$("toast");
 el.textContent=message;
 el.classList.add("show");
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>el.classList.remove("show"),2200);
}

function save(){
 localStorage.setItem("lx_favorites",JSON.stringify(favorites));
 localStorage.setItem("lx_history",JSON.stringify(history));
 localStorage.setItem("lx_runs",String(runs));
 updateStats();
}

function updateStats(){
 $("toolCount").textContent=tools.length;
 $("favCount").textContent=favorites.length;
 $("runCount").textContent=runs;
}

function record(name,result){
 history.unshift({
  name,
  result:String(result).slice(0,250),
  date:new Date().toLocaleString()
 });
 history=history.slice(0,100);
 runs++;
 save();
 renderHistory();
 renderRecent();
}

function card(tool,index){
 const [id,name,category,description]=tool;
 const el=document.createElement("article");
 el.className="tool-card";
 el.innerHTML=`
 <button class="card-star" aria-label="Favorite">${favorites.includes(id)?"★":"☆"}</button>
 <div class="symbol">${icons[index%icons.length]}</div>
 <h3></h3><p></p><span class="tag"></span>`;
 el.querySelector("h3").textContent=name;
 el.querySelector("p").textContent=description;
 el.querySelector(".tag").textContent=category.toUpperCase();
 el.querySelector(".card-star").onclick=e=>{
  e.stopPropagation();
  toggleFavorite(id);
  renderAll();
 };
 el.onclick=()=>openTool(id);
 return el;
}

function renderGrid(target,list){
 const el=$(target);
 el.innerHTML="";
 if(!list.length){
  el.textContent="No tools found.";
  return;
 }
 list.forEach(t=>el.appendChild(card(t,tools.indexOf(t))));
}

function renderAll(){
 renderGrid("toolGrid",tools);
 renderGrid("featured",tools.slice(0,6));
 renderGrid("favoriteGrid",tools.filter(t=>favorites.includes(t[0])));
 renderCategories();
 updateStats();
 renderHistory();
 renderRecent();
}

function renderCategories(){
 const nav=$("categoryNav");
 nav.innerHTML="";
 categories.forEach(cat=>{
  const b=document.createElement("button");
  b.className="nav";
  b.textContent="▸ "+cat;
  b.onclick=()=>{
   showPage("tools");
   $("search").value="";
   renderGrid("toolGrid",tools.filter(t=>t[2]===cat));
  };
  nav.appendChild(b);
 });
}

function toggleFavorite(id){
 favorites=favorites.includes(id)
  ?favorites.filter(x=>x!==id):[...favorites,id];
 save();
 toast(favorites.includes(id)?"Added to favorites":"Removed from favorites");
}

function showPage(id){
 document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));
 $(id).classList.remove("hidden");
 document.querySelectorAll(".nav[data-page]").forEach(b=>{
  b.classList.toggle("active",b.dataset.page===id);
 });
 $("sidebar").classList.remove("open");
}

document.querySelectorAll(".nav[data-page]").forEach(b=>{
 b.onclick=()=>showPage(b.dataset.page);
});

document.querySelectorAll("[data-goto]").forEach(b=>{
 b.onclick=()=>showPage(b.dataset.goto);
});

$("menuBtn").onclick=()=>$("sidebar").classList.toggle("open");

$("search").addEventListener("input",()=>{
 const q=$("search").value.toLowerCase();
 renderGrid("toolGrid",tools.filter(t=>
  t.join(" ").toLowerCase().includes(q)
 ));
});

$("backTools").onclick=()=>showPage("tools");

/* TOOL INTERFACE */

function openTool(id){
 activeTool=tools.find(t=>t[0]===id);
 if(!activeTool)return;
 const [key,name,category,description]=activeTool;
 $("toolTitle").textContent=name;
 $("toolCategory").textContent=category.toUpperCase();
 $("toolDescription").textContent=description;
 $("toolInput").value="";
 $("toolOutput").textContent="Waiting for execution...";
 $("favoriteBtn").textContent=favorites.includes(id)?"★ SAVED":"☆ SAVE";
 $("extraControls").innerHTML="";
 $("inputLabel").textContent="INPUT";

 if(["generator","ports","linux","dictionary","owasp","secure","ssl","protocols","dns"].includes(id)){
  $("inputLabel").textContent="REFERENCE / OPTIONS";
 }

 if(id==="filehash"){
  $("extraControls").innerHTML='<input type="file" id="fileInput">';
 }

 if(id==="generator"){
  $("extraControls").innerHTML=`
   <label>Password length (8–128)</label>
   <input type="number" id="passLength" min="8" max="128" value="20">
   <label><input type="checkbox" id="passSymbols" checked> Include symbols</label>`;
 }

 if(id==="caesar"){
  $("extraControls").innerHTML='<label>Shift (0–25)</label><input type="number" id="shift" min="0" max="25" value="3"><label>Mode</label><select id="cipherMode"><option value="encode">Encode</option><option value="decode">Decode</option></select>';
 }

 if(id==="morse"){
  $("extraControls").innerHTML='<label>Direction</label><select id="morseMode"><option value="encode">Text → Morse</option><option value="decode">Morse → Text</option></select>';
 }

 if(id==="subnet"){
  $("extraControls").innerHTML='<label>Prefix length (0–32)</label><input type="number" id="prefix" min="0" max="32" value="24">';
 }

 if(id==="regex"){
  $("extraControls").innerHTML='<label>Regular expression</label><input id="regexPattern" placeholder="Example: [a-z]+"><label>Flags</label><input id="regexFlags" value="gi">';
 }

 if(id==="compare"){
  $("extraControls").innerHTML='<label>Second text</label><textarea id="secondText" rows="5"></textarea>';
 }

 if(id==="headers"||id==="security"){
  $("inputLabel").textContent="PASTE HTTP RESPONSE HEADERS";
  $("toolInput").placeholder="HTTP/1.1 200 OK\nContent-Type: text/html\nStrict-Transport-Security: ...";
 }

 if(id==="jwt"){
  $("toolInput").placeholder="Paste a JWT token...";
 }

 if(id==="ip"){
  $("toolInput").placeholder="Example: 192.168.1.10";
 }

 if(id==="phishing"||id==="ctf"){
  $("toolInput").placeholder="Enter your answer...";
 }

 showPage("toolPage");
 $("favoriteBtn").onclick=()=>{
  toggleFavorite(id);
  $("favoriteBtn").textContent=favorites.includes(id)?"★ SAVED":"☆ SAVE";
 };
}

$("clearInput").onclick=()=>{
 $("toolInput").value="";
 $("toolOutput").textContent="Waiting for execution...";
};

$("copyOutput").onclick=async()=>{
 try{
  await navigator.clipboard.writeText($("toolOutput").textContent);
  toast("Result copied");
 }catch(e){toast("Clipboard unavailable");}
};

/* HELPERS */

const encoder=new TextEncoder();
const decoder=new TextDecoder();

async function digest(text,algorithm){
 const data=await crypto.subtle.digest(algorithm,encoder.encode(text));
 return [...new Uint8Array(data)].map(b=>b.toString(16).padStart(2,"0")).join("");
}

function b64encode(s){
 const bytes=encoder.encode(s);
 let binary="";
 bytes.forEach(b=>binary+=String.fromCharCode(b));
 return btoa(binary);
}

function b64decode(s){
 const binary=atob(s.trim());
 const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
 return decoder.decode(bytes);
}

function rot(s,shift){
 return s.replace(/[a-z]/gi,c=>{
  const base=c<="Z"?65:97;
  return String.fromCharCode((c.charCodeAt(0)-base+shift+26)%26+base);
 });
}

const morseMap={
 A:".-",B:"-...",C:"-.-.",D:"-..",E:".",F:"..-.",
 G:"--.",H:"....",I:"..",J:".---",K:"-.-",L:".-..",
 M:"--",N:"-.",O:"---",P:".--.",Q:"--.-",R:".-.",
 S:"...",T:"-",U:"..-",V:"...-",W:".--",X:"-..-",
 Y:"-.--",Z:"--..",0:"-----",1:".----",2:"..---",
 3:"...--",4:"....-",5:".....",6:"-....",7:"--...",
 8:"---..",9:"----."
};

function morseEncode(s){
 return s.toUpperCase().split(" ").map(word=>
  word.split("").map(c=>morseMap[c]||"?").join(" ")
 ).join(" / ");
}

function morseDecode(s){
 const reverse=Object.fromEntries(Object.entries(morseMap).map(([k,v])=>[v,k]));
 return s.trim().split(" / ").map(word=>
  word.split(" ").map(c=>reverse[c]||"?").join("")
 ).join(" ");
}

function parseHeaders(text){
 const result={};
 text.split(/\r?\n/).forEach(line=>{
  const i=line.indexOf(":");
  if(i>0)result[line.slice(0,i).trim().toLowerCase()]=line.slice(i+1).trim();
 });
 return result;
}

function ipv4(s){
 const p=s.trim().split(".");
 if(p.length!==4||p.some(x=>!/^\d+$/.test(x)||Number(x)>255||Number(x)<0))throw Error("Invalid IPv4 address");
 return p.map(Number);
}

function ipNumber(p){
 return p.reduce((n,x)=>((n*256)+x)>>>0,0)>>>0;
}

function ipString(n){
 return [n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join(".");
}

function escapeHTML(s){
 return s.replace(/[&<>"']/g,c=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
 })[c]);
}

function output(s){
 $("toolOutput").textContent=String(s);
}

/* TOOL EXECUTION */

async function executeTool(){
 if(!activeTool)return;
 const id=activeTool[0];
 const input=$("toolInput").value;
 let result="";

 try{
  switch(id){

  case "sha256":
   result=await digest(input,"SHA-256");break;

  case "sha512":
   result=await digest(input,"SHA-512");break;

  case "b64e":
   result=b64encode(input);break;

  case "b64d":
   result=b64decode(input);break;

  case "rot13":
   result=rot(input,13);break;

  case "caesar":{
   const shift=Number($("shift").value);
   if(!Number.isInteger(shift)||shift<0||shift>25)throw Error("Shift must be 0–25");
   result=rot(input,$("cipherMode").value==="decode"?-shift:shift);
   break;
  }

  case "morse":
   result=$("morseMode").value==="encode"?morseEncode(input):morseDecode(input);
   break;

  case "urlenc":
   result=encodeURIComponent(input);break;

  case "urldec":
   result=decodeURIComponent(input);break;

  case "jwt":{
   const parts=input.trim().split(".");
   if(parts.length!==3)throw Error("JWT must have three sections");
   const decodePart=s=>{
    const normalized=s.replace(/-/g,"+").replace(/_/g,"/");
    return JSON.parse(b64decode(normalized+"=".repeat((4-normalized.length%4)%4)));
   };
   result="HEADER\n"+JSON.stringify(decodePart(parts[0]),null,2)+
    "\n\nPAYLOAD\n"+JSON.stringify(decodePart(parts[1]),null,2)+
    "\n\nWARNING: This only decodes data. It does NOT verify the signature.";
   break;
  }

  case "json":
  case "jsonval":{
   const parsed=JSON.parse(input);
   result=id==="json"?JSON.stringify(parsed,null,2):"VALID JSON ✓";
   break;
  }

  case "regex":{
   const pattern=$("regexPattern").value;
   const flags=$("regexFlags").value;
   const re=new RegExp(pattern,flags);
   const matches=[...input.matchAll(new RegExp(re.source,re.flags.includes("g")?re.flags:re.flags+"g"))];
   result=matches.length+" match(es)\n\n"+matches.map(m=>
    `Match: ${m[0]} | Index: ${m.index}`
   ).join("\n");
   break;
  }

  case "html":{
   const doc=new DOMParser().parseFromString(input,"text/html");
   const tags=[...doc.querySelectorAll("*")].map(e=>e.tagName.toLowerCase());
   const scripts=doc.querySelectorAll("script").length;
   const events=[...doc.querySelectorAll("*")].flatMap(e=>
    [...e.attributes].filter(a=>a.name.startsWith("on")).map(a=>a.name)
   );
   result=`Elements: ${tags.length}\nScripts: ${scripts}\nInline event attributes: ${events.length}\n\nTags:\n${tags.join(", ")||"None"}\n\nReview inline scripts and event handlers manually.`;
   break;
  }

  case "jscheck":{
   const checks=[
    ["eval(","Dynamic code evaluation"],
    ["innerHTML","HTML insertion requiring careful sanitization"],
    ["document.write","Unsafe document writing pattern"],
    ["localStorage","Browser storage usage"],
    ["http://","Unencrypted HTTP URL"],
    ["Math.random","Not suitable for security-sensitive randomness"],
    ["target='_blank'","Check for rel=noopener"]
   ];
   const found=checks.filter(([pattern])=>input.toLowerCase().includes(pattern.toLowerCase()));
   result=found.length?found.map(x=>"REVIEW: "+x[1]).join("\n"):"No selected patterns detected.\nThis is a basic heuristic, not a full security audit.";
   break;
  }

  case "strength":{
   const s=input;
   if(!s)throw Error("Enter a password to analyze");
   const tests=[
    ["At least 12 characters",s.length>=12],
    ["Uppercase letters",/[A-Z]/.test(s)],
    ["Lowercase letters",/[a-z]/.test(s)],
    ["Numbers",/[0-9]/.test(s)],
    ["Symbols",/[^a-zA-Z0-9]/.test(s)]
   ];
   result=tests.map(([name,ok])=>(ok?"✓ ":"✗ ")+name).join("\n")+
    "\n\nLength: "+s.length+" characters\n"+
    "This simple checklist does not estimate real-world cracking time.";
   break;
  }

  case "generator":{
   const length=Number($("passLength").value);
   if(!Number.isInteger(length)||length<8||length>128)throw Error("Length must be 8–128");
   let chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
   if($("passSymbols").checked)chars+="!@#$%&*_-+=";
   const bytes=crypto.getRandomValues(new Uint8Array(length));
   result=Array.from(bytes,b=>chars[b%chars.length]).join("");
   break;
  }

  case "filehash":{
   const file=$("fileInput").files[0];
   if(!file)throw Error("Choose a file first");
   const buffer=await file.arrayBuffer();
   const hash=await crypto.subtle.digest("SHA-256",buffer);
   result=`File: ${file.name}\nSize: ${file.size} bytes\nSHA-256: ${[...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,"0")).join("")}`;
   break;
  }

  case "compare":{
   const second=$("secondText").value;
   const a=input.split("\n"),b=second.split("\n");
   result="FIRST TEXT: "+a.length+" lines\nSECOND TEXT: "+b.length+" lines\n\n";
   const max=Math.max(a.length,b.length);
   for(let i=0;i<max;i++){
    if(a[i]===b[i])result+="  "+(a[i]||"")+"\n";
    else{
     if(a[i]!==undefined)result+="- "+a[i]+"\n";
     if(b[i]!==undefined)result+="+ "+b[i]+"\n";
    }
   }
   break;
  }

  case "unicode":{
   result=[...input].map(c=>
    `${c}  U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4,"0")}  ${c.codePointAt(0)}`
   ).join("\n");
   break;
  }

  case "ip":{
   const p=ipv4(input);
   const n=ipNumber(p);
   const first=p[0];
   let type="Public or unclassified range";
   if(first===10||(first===172&&p[1]>=16&&p[1]<=31)||(first===192&&p[1]===168))type="Private IPv4 range";
   if(first===127)type="Loopback range";
   if(first===169&&p[1]===254)type="Link-local range";
   result=`IPv4: ${p.join(".")}\nBinary: ${p.map(x=>x.toString(2).padStart(8,"0")).join(".")}\nClassification: ${type}\nNumeric representation: ${n}`;
   break;
  }

  case "subnet":{
   const p=ipv4(input);
   const prefix=Number($("prefix").value);
   if(!Number.isInteger(prefix)||prefix<0||prefix>32)throw Error("Prefix must be 0–32");
   const mask=prefix===0?0:(0xffffffff<<(32-prefix))>>>0;
   const address=ipNumber(p);
   const network=(address&mask)>>>0;
   const broadcast=(network|(~mask>>>0))>>>0;
   const hosts=prefix>=31?Math.pow(2,32-prefix):Math.pow(2,32-prefix)-2;
   result=`Network: ${ipString(network)}\nBroadcast: ${ipString(broadcast)}\nSubnet mask: ${ipString(mask)}\nPrefix: /${prefix}\nAddress range: ${ipString(network)} – ${ipString(broadcast)}\nUsable host count (conventional): ${hosts}`;
   break;
  }

  case "headers":
  case "security":{
   const h=parseHeaders(input);
   const keys=Object.keys(h);
   if(!keys.length)throw Error("No headers found. Paste header lines in Name: Value format.");
   const securityNames=[
    "strict-transport-security","content-security-policy",
    "x-content-type-options","x-frame-options",
    "referrer-policy","permissions-policy"
   ];
   result=keys.map(k=>k+": "+h[k]).join("\n");
   if(id==="security"){
    result+="\n\nSECURITY HEADER REVIEW\n";
    securityNames.forEach(k=>result+=(h[k]?"✓ ":"✗ ")+k+"\n");
    result+="\nThis checks pasted text only. It does not contact a website.";
   }
   break;
  }

  case "ports":{
   const data=descriptions.ports;
   result=data+"\n\nUse these references for learning. No network scan is performed.";
   break;
  }

  case "dns":
  case "ssl":
  case "protocols":
  case "linux":
  case "dictionary":
  case "owasp":
  case "secure":{
   result=descriptions[id];
   break;
  }

  case "ctf":{
   const answer=input.trim().toLowerCase();
   result=answer==="lunar"?
    "CORRECT! ✓\nThe hidden word was LUNAR.":
    "CHALLENGE 01\n\nDecode this Base64 string:\nTHVOQVI=\n\nEnter the decoded word to validate your answer.";
   break;
  }

  case "phishing":{
   const answer=input.trim().toLowerCase();
   result=answer==="suspicious"||answer==="phishing"?
    "CORRECT ✓\nSuspicious messages should be verified through an independent trusted channel.":
    "TRAINING SCENARIO\n\nYou receive an unexpected message claiming your account will be closed unless you click an unfamiliar link and enter your password.\n\nQuestion: Is this suspicious?\n\nAnswer: suspicious or safe";
   break;
  }

  case "playground":{
   result="SAFE HTML PREVIEW\n\nEscaped text:\n"+escapeHTML(input)+
    "\n\nThe content is displayed as text, not executed as HTML.";
   break;
  }

  default:
   throw Error("Tool not implemented");
  }

  output(result);
  record(activeTool[1],result);
  toast("Operation completed");

 }catch(error){
  output("ERROR: "+error.message);
  toast("Operation failed");
 }
}

$("runTool").onclick=executeTool;

/* HISTORY */

function renderHistory(){
 const el=$("historyList");
 if(!history.length){el.textContent="No history available.";return;}
 el.innerHTML="";
 history.forEach(item=>{
  const row=document.createElement("div");
  row.style.cssText="padding:12px;border-bottom:1px solid #292929";
  const name=document.createElement("strong");
  name.textContent=item.name;
  const date=document.createElement("small");
  date.style.cssText="display:block;color:#777;margin:5px 0";
  date.textContent=item.date;
  const result=document.createElement("div");
  result.style.cssText="font:11px monospace;color:#aaa;overflow-wrap:anywhere";
  result.textContent=item.result;
  row.append(name,date,result);
  el.appendChild(row);
 });
}

function renderRecent(){
 const el=$("recent");
 el.innerHTML="";
 if(!history.length){el.textContent="No operations yet.";return;}
 history.slice(0,4).forEach(item=>{
  const p=document.createElement("p");
  p.style.cssText="font:12px monospace;color:#aaa";
  p.textContent=item.date+" — "+item.name;
  el.appendChild(p);
 });
}

$("clearHistory").onclick=()=>{
 if(!confirm("Delete local history?"))return;
 history=[];
 save();
 renderAll();
 toast("History cleared");
};

/* TERMINAL */

const commands={
 help:()=>`Available commands:
help       Show commands
clear      Clear terminal
tools      List available tools
status     Show local status
about      About LUNAR X × CINXR
version    Show version
history    Show recent operations
lunar      LUNAR X information
cinxr      CINXR information`,
 about:()=>"LUNAR X × CINXR\nEducational Cybersecurity Lab.\nBrowser-based tools.",
 version:()=>"LUNAR X × CINXR v1.0.0",
 status:()=>"SYSTEM: ONLINE\nRUNTIME: BROWSER\nSTORAGE: LOCAL STORAGE\nTOOLS: "+tools.length,
 lunar:()=>"LUNAR X — CYBERSECURITY TOOLKIT",
 cinxr:()=>"CINXR — SECURITY LEARNING ENVIRONMENT",
 tools:()=>tools.map(t=>t[1]).join("\n"),
 history:()=>history.slice(0,10).map(h=>h.date+" | "+h.name).join("\n")||"No history."
};

function terminalWrite(text){
 const out=$("terminalOutput");
 out.textContent+="\n"+text;
 out.scrollTop=out.scrollHeight;
}

$("terminalForm").onsubmit=e=>{
 e.preventDefault();
 const command=$("terminalInput").value.trim().toLowerCase();
 if(!command)return;
 terminalWrite("lunar@cinxr:~$ "+command);
 $("terminalInput").value="";
 if(command==="clear"){$("terminalOutput").textContent="Terminal cleared.";return;}
 if(commands[command])terminalWrite(commands[command]());
 else terminalWrite("Command not found. Type help.");
};

$("clearTerminal").onclick=()=>$("terminalOutput").textContent="Terminal cleared.";

/* INITIALIZATION */

renderAll();
updateStats();
showPage("dashboard");

